"""Build the map overlay and recompute its spatial index from the frozen survey.
python -B roadmap/gis/phase_index.py STUDY WORK
"""
import csv,hashlib,json,sys
from collections import Counter,defaultdict
from pathlib import Path
import numpy as np
import shapely as sh
from coverage import make_grid
from street_graph import review as edit_roads, inventory, compile_graph, local_joins
from network import sources,exact
from street_reach import replay
from surface import get,dump,ROOT

def token(prefix,data):
    return prefix+'-'+hashlib.sha256(json.dumps(data,sort_keys=True).encode()).hexdigest()[:14]

def main(study,out):
    grid,tree=make_grid(study)
    ids=list(grid)
    baseline=get('coverage')
    assert ids==[v['id'] for v in baseline['cells']]
    changes=defaultdict(lambda:defaultdict(list))
    taken=set()
    def associate(k,key,geom):
        assert k not in taken,k
        taken.add(k)
        for i in sorted(tree.query(geom,predicate='intersects')):
            changes[ids[i]][key].append(k)
    plan=get('plan-buildings')
    network=json.loads((out/'plan-network.json').read_bytes())
    saved=get('restored')+get('outlying')
    places=get('landscape')
    roofs=get('period-buildings')
    holds=get('restored-holds')
    holds.update(plan['holds'])
    extra=get('infill')
    plan['updates'].update(extra['updates'])
    plan['additional'].extend(extra['plans'])
    for cell,keys in extra['cells'].items():plan['cells'].setdefault(cell,[]).extend(keys)
    roofs['additional'].extend(extra['additional'])
    places[places.index(next(row for row in places if row[0]=='Cole Park'))]=extra['park']
    existing,buildings,water=sources(plan)
    buildings.extend(sh.Polygon(list(map(exact,r['rings'][0]))) for r in extra['additional'])
    for k,row in plan['updates'].items():
        associate(k,'streets',sh.LineString(row['points']))
    for j,row in enumerate(plan['extras']):
        associate('plan-street-'+str(j),'streets',sh.LineString(row[1]))
    for c in baseline['cells']:
        c['streets']=[k for k in c['streets'] if k not in plan['updates']]
    feet=Counter()
    nkeys=[];skeys=[];gkeys=[]
    new=[];allnames=[];provisional=[]
    edits=get('street-edits')
    original=network
    network=[]
    for k,row in edit_roads(original, token, edits):
        name,park,width,plates,oids,pts,gap=row
        network.append(row)
        assert plates and oids and all(1<=p<=18 for p in plates)
        g=sh.LineString(pts)
        assert g.is_valid and g.length>=103
        feet[park]+=g.length
        nkeys.append(k)
        if not park:
            new.append(g);allnames.append(k);provisional.append(width)
    for name,pts,note in saved:
        k=token('restore',[name,pts]);skeys.append(k)
        associate(k,'streets',sh.LineString(pts))
    for name,kind,pts,note in places:
        k=token('terrain',[name,pts]);gkeys.append(k)
        shape=sh.Point(pts[0]) if kind=='park-point' else sh.Polygon(pts) if kind in ('park','water') else sh.LineString(pts)
        assert shape.is_valid,k
        associate(k,'geo',shape)
    for r in roofs['additional']:
        associate(r['id'],'roofs',sh.Polygon(list(map(exact,r['rings'][0]))))
    air=len(roofs['additional'])+baseline['summary']['aerials']
    assert len(set(nkeys+skeys+gkeys))==len(nkeys+skeys+gkeys)
    assert not any(str(i) in get_excluded for row in network for i in row[4])
    shapes=sh.STRtree(buildings)
    lake=sh.STRtree(water)
    assert not len(lake.query(new,predicate='intersects')[0])
    # Endpoint coincidence reports geometric proximity only, not grade or routing.
    originals=inventory(plan,baseline,holds,saved,skeys)
    assert len(originals)==len(existing)
    for key,change in edits['trim'].items():
        anchor=change.get('startAt') or change['endAt']
        assert originals[change['keep']].distance(sh.Point(anchor))<.01
    for key,change in edits['retire'].items():
        assert change['keep'] in originals
    total=sh.union_all(tree.geometries)
    active_lines={**originals,**dict(zip(allnames,new,strict=True))}
    obstacles=list(buildings)+list(water)
    for r in get('geo-study')['features']:
        if r['kind'] in ('rail','water') and r['shape']=='line':
            obstacles.append(sh.LineString(r['points']))
        if r['kind']=='crossing':
            obstacles.append(sh.Point(r['points'][0]).buffer(100))
    fixes=[]; log=[]
    for r,g in local_joins(active_lines,total,obstacles,get('street-joins'),log):
        key=token('join',[r['ids'],r['from'],r['to']])
        associate(key,'streets',g)
        fixes.append(dict(id=key,name=r['name'],width=r['width'],points=list(g.coords),
                          parents=r['ids'],kind=r['type']))
        originals[key]=g
    with (out/'join-review.csv').open('w',newline='') as handle:
        writer=csv.writer(handle)
        writer.writerow(['from','to','feet','decision'])
        writer.writerows(log)
    # Freeze earlier joins first. Apply reviewed repairs before spatial indexing.
    rows={k:r for k,r in zip(nkeys,network,strict=True) if not r[1]}
    current={**originals,**dict(zip(allnames,new,strict=True))}
    for _,kind,pts,_ in places:
        if kind not in ('park','park-point','water'):
            obstacles.append(sh.LineString(pts))
    reach=replay(current,rows,total,obstacles,edits,get('street-repairs'),out)
    new=[current[k] for k in allnames]
    for k,g in zip(allnames,new,strict=True):
        associate(k,'streets',g)
    # Keep the mileage-ranked replay reproducible. These are additional
    # approaches to a model edge, not new links across rail or water.
    approaches=get('streetcar-streets')
    barriers=sh.STRtree(obstacles)
    for row in approaches:
        k=row['id']
        origin=current[row['from']].coords[row['at']]
        g=sh.LineString([origin,row['end']])
        assert k not in current and total.covers(g) and g.length>0,k
        # The separately drawn Record rail evidence ends at Young within
        # survey rounding. Permit only that contact, never an onward crossing.
        for i in barriers.query(g,predicate='dwithin',distance=row['width']/2):
            other=barriers.geometries[i]
            rail=next(r for r in get('geo-study')['features'] if r['id']==row['meetingRail'])
            assert rail['kind']=='rail' and other.equals(sh.LineString(rail['points'])),k
            assert other.boundary.distance(sh.Point(origin))<1 and not other.crosses(g),k
            assert g.buffer(row['width']/2).intersection(other).within(sh.Point(origin).buffer(row['width']/2+1)),k
        assert all(g.intersection(line).equals(sh.Point(origin)) for line in current.values() if g.intersects(line)),k
        current[k]=originals[k]=g
        row['points']=list(g.coords)
        associate(k,'streets',g)
    # Additional streetcar corridors. The private viaduct is only in
    # the rail graph. Do not join road traffic across the river or yards.
    ext=get('streetcar-extensions')
    bus=get('bus-extensions')
    for row in ext['roads']+bus['roads']:
        k=row['id']
        g=sh.LineString(row['points'])
        assert k not in current and g.is_simple and g.length>0,k
        assert not len(shapes.query(g,predicate='intersects')),k
        if row.get('rail'):
            associate(k,'geo',g)
            continue
        assert not len(lake.query(g,predicate='intersects')),k
        current[k]=originals[k]=g
        associate(k,'streets',g)
    for span in [*ext['spans'].values(),*bus['spans'].values()]:
        for k,a,b in span:
            if k in current:
                assert all(current[k].distance(sh.Point(p))<.01 for p in [a,b]),k
    lines=list(originals.values())+new
    labels=list(originals)+allnames
    building=active=road=0
    for c in baseline['cells']:
        d=changes[c['id']]
        b=c['id'] in plan['cells'] or c['blocks'] or c['air'] or d['roofs']
        streets=set(c['streets']).difference(holds) or d['streets']
        building+=int(bool(b))
        road+=int(bool(streets))
        active+=int(bool(b or c['geo'] or streets or d['geo']))
    topology=sh.STRtree(lines)
    ends=[];risk=[];warnings=Counter()
    for j,g in enumerate(lines):
        k=j-len(originals)
        label=labels[j]
        if k>=0:
            for h in shapes.query(g,predicate='dwithin',distance=provisional[k]*.5):
                d=buildings[h].distance(g)
                assert d>0,(label,h)
                risk.append([label,int(h),round(d,2),provisional[k]])
                warnings[label]+=1
        for p in [g.coords[0],g.coords[-1]]:
            pt=sh.Point(p)
            if tree.query(pt,predicate='intersects').size==0:continue
            ids_near=topology.query(pt,predicate='dwithin',distance=80)
            dist=min((pt.distance(lines[m]) for m in ids_near if m!=j),default=None)
            if dist is not None and dist<=1:continue
            ends.append([label,*p,None if dist is None else round(dist,2)])
            i=min(tree.query(pt,predicate='intersects'))
            changes[ids[i]]['ends'].append(label)
    for file,head,data in [('width-risk','chain footprint_index clearance_ft nominal_ft',risk),
                           ('open-ends','chain x_ft y_ft nearest_within_80_ft',ends)]:
        with (out/(file+'.csv')).open('w',newline='',encoding='utf-8') as handle:
            w=csv.writer(handle);w.writerow(head.split());w.writerows(data)
    assert all(total.covers(sh.LineString(r[1])) and not len(shapes.query(sh.LineString(r[1]),predicate='intersects')) for r in get('outlying'))
    assert len(labels)==len(set(labels))
    for k in edits['corrections']:
        assert total.buffer(.01).covers(lines[labels.index(k)]), k
    feet[0]=sum(g.length for g in new)
    graph=compile_graph(dict(zip(labels,lines)),total,edits,out)
    # Preserve the clipped municipal graph above. Test full road corridors
    # separately, including approaches beyond the statutory city polygon.
    coach_ids={k for rows in bus['spans'].values() for k,a,b in rows}
    coach_ids.update(k for k in current if k.startswith('dt-'))
    coach_ids.update(['return-commerce','return-lamar','return-elm','trace-harwood','bus-elmWest-1'])
    corridors={k:current[k] for k in coach_ids}
    assert not coach_ids.intersection(reach['restricted'])
    graph['coaches']=compile_graph(corridors,sh.box(*sh.total_bounds(list(corridors.values()))),edits,None)
    inputs = ['downtown','regional','coverage','trace-recovery','recovery','plan-buildings',
              'infill','restored','outlying','restored-holds','street-edits','street-joins','street-repairs','streetcar-streets','streetcar-extensions','bus-extensions','geo-study']
    graph['inputs']={name:hashlib.sha256((ROOT/(name+'.json')).read_bytes().replace(b'\r\n',b'\n')).hexdigest()
                     for name in inputs}
    print(graph['stats'])
    city=round(sum(total.intersection(g).length for g in lines)/5280,2)
    audit=dict(localJoins=len(fixes),planOutlines=len(plan['additional']),activeCells=active,buildingCells=building,streetCells=road,streets=len(lines),aerials=air,
               cityMi=city,estimatedMi=round(feet[0]/5280,2),parkMi=round(feet[1]/5280,2),
               estimated=len(new),restorations=len(saved),additionalPlaces=len(places),
               openEnds=len(ends),nearEnds=sum(r[-1]!=None for r in ends),widthWarnings=len(risk),
               unobserved=len(grid)-active,missingBuildings=len(grid)-building)
    # Public summary counts records. Private review queue includes all
    # municipal slivers, including those with no usable observation.
    with (out/'next-cells.csv').open('w',newline='',encoding='utf8') as handle:
        w=csv.writer(handle)
        w.writerow('cell acres available_city_print_pct historic_and_estimated_lines open_ends survey_parts aerials places original_gis_count freeway_checks next'.split())
        for c in sorted(baseline['cells'],key=lambda v:-v['area']):
            d=changes[c['id']]
            a=c['air']+len(d['roofs'])
            s=c['sections']+c['parts']+len(plan['cells'].get(c['id'],[]))
            g=len(c['geo'])+len(d['geo'])
            roads=len(set(c['streets']).difference(holds))+len(d['streets'])
            need='locate period evidence' if not a+s+g+roads else 'check period street and land cover' if not roads else 'check freeway approaches' if c['freewayWindows'] else 'classify street ends and crossing levels' if d['ends'] else 'test through routes and walking access'
            w.writerow([c['id'],round(c['area']/43560,2),c['print'],roads,len(d['ends']),s,a,g,c['ids'],c['freewayWindows'],need])
    print(audit)
    dump(out/'phase-summary.json',audit)
    prior={token('estimate',[n,p,pts]):pts for n,p,_,_,_,pts,_ in original
           if token('estimate',[n,p,pts]) in edits['retire']}
    dump(ROOT/'network.json',dict(audit=audit,roads=network,ids=nkeys,restored=skeys,landscape=gkeys,
        edits=edits,prior=prior,joins=fixes,
        approaches=approaches,reach=reach,graph=graph,widths=warnings,cells={i:{k:(len(v) if k=='ends' else v) for k,v in d.items() if v} for i,d in changes.items() if any(d.values())}))
if __name__=='__main__':
    review=get('road-review')
    get_excluded=set(review['removed'])|set(get('surface')['later'])|set(map(str,review['pending']))
    main(*map(Path,sys.argv[1:]))

