"""Build the March 2 evidence grid, crossing queue and audit. Requires the private GIS 14 and 15â€“19 extracts."""
import csv, sys, math, json, re, hashlib
from pathlib import Path
from collections import defaultdict, Counter
import numpy as np
import cv2 as cv
import shapely as sh
from pyproj import Transformer
from surface import ROOT, get, dump, line, project
from print_study import X,Y,STEP
from reconciliation import audit
from south_dallas import observations as southern, offsets
from east_dallas import observations, calibrate

SIZE=2640
MILE=5280
sqft=MILE**2
def name(x,y):
    return ('W' if x<0 else 'E')+str(-x if x<0 else x+1).zfill(2)+('-N' if y<0 else '-S')+str(-y if y<0 else y+1).zfill(2)

def csvout(dest,fields,records):
    with dest.open('w',newline='',encoding='utf8') as f:
        w=csv.writer(f)
        w.writerow(fields.split())
        w.writerows(records)

def ll(x,y):
    return (x+96.7998)*93684/.3048,(32.7776-y)*110906/.3048

def cell_cover(g,plates):
    # 6 ft pixels sampled once per work cell. Count the clipped municipal
    # interior only. A plate index is image availability, never evidence of a street.
    x,y,a,b=g.bounds
    u=max(0,math.floor((x-X)/STEP)); v=max(0,math.floor((y-Y)/STEP))
    cut=plates[v:math.ceil((b-Y)/STEP)+1,u:math.ceil((a-X)/STEP)+1]
    if not cut.size:return 0,[]
    mask=np.zeros_like(cut)
    for p in sh.get_parts(g):
        if p.geom_type!='Polygon':continue
        for n,r in enumerate([p.exterior,*p.interiors]):
            pts=np.rint((sh.get_coordinates(r)-[X,Y])/STEP-[u,v]).astype(np.int32)
            cv.fillPoly(mask,[pts],1 if not n else 0)
    counts=np.bincount(cut[mask>0],minlength=18)
    return round(100*(1-counts[0]/max(1,counts.sum())),1),[i for i in range(1,len(counts)) if counts[i]]

def make_grid(src):
    # Preserve the effective-date polygon. Display seam adjustments are separate.
    original=sh.from_wkb((src/'limits.wkb').read_bytes())
    fwd=Transformer.from_crs(2276,4326,always_xy=True)
    rev=Transformer.from_crs(4326,2276,always_xy=True)
    city=sh.transform(sh.segmentize(original,100),lambda x,y:ll(*fwd.transform(x,y)),interleaved=False)
    plates=np.load(src/'sheet.npy',mmap_mode='r')
    grid={}; geoms=[]
    l,t,r,b=city.bounds
    for y in range(math.floor(t/SIZE),math.ceil(b/SIZE)):
        for x in range(math.floor(l/SIZE),math.ceil(r/SIZE)):
            g=sh.box(x*SIZE,y*SIZE,(x+1)*SIZE,(y+1)*SIZE).intersection(city)
            if not g.area:continue
            area=sh.transform(g,lambda x,y:rev.transform(x*.3048/93684-96.7998,32.7776-y*.3048/110906),interleaved=False).area
            pct,ids=cell_cover(g,plates)
            q=g.representative_point()
            c=dict(id=name(x,y),x=x,y=y,at=[round(q.x),round(q.y)],area=round(area,2),print=pct,plates=ids,
                ids=set(),held=set(),matched=set(),removed=set(),connectors=set(),ends=0,air=0,
                blocks=set(),sheets=set(),sections=0,parts=0,geo=[],streets=[],warnings=set())
            grid[c['id']]=c
            geoms.append(g)
    print('Area residual sq ft',sum(c['area'] for c in grid.values())-original.area,flush=True)
    assert abs(sum(c['area'] for c in grid.values())-original.area)<50
    return grid,sh.STRtree(geoms)

def cluster(rows):
    # Group endpoint-connected connector candidates within 2 ft of rounding.
    # Do not convert analytic clusters into new links or inferred grades.
    parent={i:i for i in rows}
    def root(i):
        while parent[i]!=i:
            parent[i]=parent[parent[i]]
            i=parent[i]
        return i
    ends=[];owners=[]
    for i in rows:
        for p in rows[i]:
            for a in p.geoms:
                ends.extend([a.coords[0],a.coords[-1]]);owners.extend([i,i])
    pts=sh.points(ends)
    for x,y in sh.STRtree(pts).query(pts,predicate='dwithin',distance=2).T:
        a,b=sorted((root(owners[x]),root(owners[y])))
        parent[b]=a
    return {i:root(i) for i in rows}

def normalized(s):
    return re.sub(' (ST|BLVD|RD|AVE|DR|LN|PL)$','',re.sub('^[NSWE] ','',s.upper()))

def main(src,out):
    out.mkdir(exist_ok=True)
    grid,tree=make_grid(src)
    cells=list(grid.values())
    def touched(g):
        return [cells[j] for j in sorted(tree.query(g,predicate='intersects'))]
    prev=get('road-review'); study=get('surface')
    roads=get('phase0')['roads']+prev['extra']
    assert hashlib.sha256((ROOT/'phase0.json').read_bytes()).hexdigest()==prev['baseSHA256']
    pilot=observations()+southern()
    extra=get('trace-recovery')
    geo=get('geo-study')['features']
    structures=get('structure-study')
    pilot+=structures.get('streets',[])
    ambiguous={'R14-018':'D301/8 runs through blocks 10–13. Possible yard mark.',
               'R14-022':'D301/8 conflicts with printed blocks 9, 37 and 40.',
               'R14-023':'D301/8 conflicts with printed blocks 9, 37 and 40.',
               'R14-099':'Competes with offset Coombs and Clarence frontage on D301/8. Identity unresolved.'}
    # Preserve these regional observations in the district archive. Their
    # generalized alignments intersect higher resolution 1945 roof estimates.
    ambiguous.update({k:'D290 generalized line intersects '+v+' in the 1945 aerial pilot. Re-register before showing.'
        for k,v in [('R11-171','D01 West Jefferson F'),('R11-204','D01 West Jefferson D and F'),
                    ('R14-131','D01 Trunk'),('R14-133','D01 Lagoon south'),('R14-136','D104 Exposition A'),
                    ('R14-144','D01 Lagoon south')]})
    removed=set(ambiguous)|set(s for r in extra for s in r.get('supersedes',[]))
    local=get('downtown');earlier=get('regional');restored=get('recovery')+extra
    for item in extra:
        correction=item.get('replacePoints')
        if correction:next(r for r in restored if r['id']==correction['id']).update(correction)
    lines={r['id']:sh.LineString(list(map(project,r['points']))) for r in local+earlier if r['id'] not in removed}
    lines.update({r['id']:sh.LineString(r['points']) for r in restored+pilot})
    assert len(lines)==len(local+earlier+restored+pilot)-len(removed)
    # Only retain D301 windows that hit the municipal polygon. The unfiltered
    # comparison also includes surrounding communities in edge cells.
    for c in cells:c['windows']=0;c['freewayWindows']=0
    windows=[]
    if (out/'print-windows.csv').exists():
        with (out/'print-windows.csv').open() as f:
            for q in csv.DictReader(f):
                pt=sh.Point(int(q['east_ft']),int(q['south_ft']))
                if q['cell'] not in grid or not touched(pt): continue
                c=grid[q['cell']]
                c['windows']+=1
                c.setdefault('printChecks',[]).append([int(q['plate']),int(q['east_ft']),int(q['south_ft']),int(q['run_ft']),int(q['freeway_mask']=='True')])
                if q['freeway_mask']=='True':c['freewayWindows']+=1
                windows.append(list(q.values()))
    csvout(out/'municipal-print.csv','cell plate east_ft south_ft run_ft freeway_mask',windows)
    csvout(out/'south-controls.csv','crossing dx_ft dy_ft',offsets())
    width=get('recovery-fit')
    for k,g in lines.items():
        for c in touched(g):
            c['streets'].append(k)
            if width.get(k,[0])[-1]:c['warnings'].add(k)
    replaced_water=get('geo-study').get('supersedes',[])
    for r in geo+[q for q in get('nature') if q['id'] not in replaced_water]:
        if r.get('shape')=='point':g=sh.Point(r['points'][0])
        elif r.get('shape')=='polygon':g=sh.Polygon(r['points'])
        else:g=sh.LineString(r['points'] if 'shape' in r else list(map(project,r['points'])))
        assert g.is_valid,r['id']
        for c in touched(g):c['geo'].append(r['id'])
    buildings=[b for b in get('survey')['buildings'] if b['status']=='shown']
    secondary=get('accessories')
    shapes=[];shape_ids=[]
    for i,b in enumerate(buildings+secondary+structures.get('additional',[])):
        rings=[[ll(*p) for p in ring] for ring in b['rings']]
        poly=sh.make_valid(sh.Polygon(rings[0],rings[1:]))
        shapes.append(poly);shape_ids.append(b['id'])
        for c in touched(poly):
            if not b.get('block'):
                c['air']+=1
                c.setdefault('roofs',[]).append(b['id'])
                continue
            c['blocks'].add(b['block']);c['sheets'].add(str(b['sheet']))
            c['sections' if i<len(buildings) else 'parts']+=1
    close=sh.STRtree(shapes)
    flags=[]
    for k,g in lines.items():
        for j in close.query(g,predicate='dwithin',distance=16):
            if g.intersection(shapes[j]).length>.1:
                flags.append([k,shape_ids[j],round(g.intersection(shapes[j]).length,2)])
                for c in touched(shapes[j]):c['warnings'].add(k)
    csvout(out/'intrusions.csv','street feature inside_ft',sorted(flags))
    # Compare one full, named GIS fragment against observed paths. Never add the
    # GIS drawing. Require matching names, endpoints, support along the entire
    # path and a unique source corridor. A held connector cannot qualify.
    named=defaultdict(list)
    for r in local+pilot+restored:
        if r['name'] and not r['name'].startswith('Unnamed'):named[normalized(r['name'])].append(r['id'])
    corridor={n:sh.union_all([lines[k] for k in ks]) for n,ks in named.items()}
    decision_rows=[];ids=defaultdict(set);linked={};clusters=defaultdict(list)
    pending=set(prev['pending'])-set(map(int,study['later']))
    for r in roads:
        if r[0] in pending:clusters[r[0]].append(line(r))
    connected=cluster(clusters)
    groups=defaultdict(list)
    for k,v in connected.items():groups[v].append(k)
    corridors=[];in_city=set()
    mask=sh.Polygon()
    for h in prev['hull']:
        mask=mask.symmetric_difference(sh.Polygon(list(zip(h[::2],h[1::2]))))
    for row_index,r in enumerate(roads):
        oid=str(r[0]); key=oid+('/park' if r[5] else '')
        g=line(r)
        pieces=touched(g) if not r[5] else []
        if not r[5]:in_city.add(oid)
        token=normalized(r[2]); srcids=[]; cause=''
        state='held'
        if oid in prev['removed']:
            state='removed';cause='freeway-'+prev['removed'][oid]
        elif oid in study['later']:
            state='removed';cause=study['later'][oid]
        elif r[0] in pending:
            cause='connector-'+str(connected[r[0]])
        elif not r[5] and token in named and g.length>=35 and corridor[token].distance(g)<10:
            candidates=[k for k in named[token] if lines[k].distance(g)<10 and g.intersection(lines[k].buffer(12)).length>15]
            if candidates and sh.union_all([lines[k] for k in candidates]).buffer(12).covers(g):
                srcids=candidates;state='matched';linked[key]=srcids;cause='existing historical representation'
        sc=study['screen'].get(key,'').split('.')
        if not cause: cause='needs period review'
        ids[oid].add(state)
        for c in pieces:
            c['ids'].add(r[0]);c[state].add(r[0])
            c.setdefault('roadRows',[]).append(row_index)
            if r[0] in pending:c['connectors'].add(r[0])
        decision_rows.append([key,r[0],r[1],r[2],r[7] if len(r)>7 else 2,'Park Cities' if r[5] else 'Dallas',
            round(g.length,1),state,cause,' '.join(srcids),' '.join(c['id'] for c in pieces),*(sc if len(sc)==2 else ('',''))])
        if r[0] in pending:corridors.append([connected[r[0]],key,r[2],round(g.intersection(mask).length),round(g.length),*sc,' '.join(c['id'] for c in pieces)])
    csvout(out/'street-decisions.csv','fragment object segment modern_name source_layer scope length_ft decision reason alternate_lines cells signal plate',decision_rows)
    csvout(out/'connectors.csv','cluster fragment modern_name in_mask_ft length_ft signal plate cells',sorted(corridors))
    resolved={i for i,v in ids.items() if 'held' not in v}
    # Reconcile every source once. Cross-mask fragments stay independently inspectable.
    count={'objects':len(ids),'decided':len(resolved),'held':len(ids)-len(resolved),'connectors':len(clusters),'groups':len(groups),
           'covered':len(linked),'city':len(in_city),'inCityDecided':len(in_city&resolved),'setAside':len(prev['removed'])+len(study['later'])}
    assert not set(linked)&set(study['later'])
    assert count['setAside']+count['covered']==count['decided']
    assert len(ids)==41599 and len(connected)==872
    assert len(decision_rows)==len(set(row[0] for row in decision_rows))==41796
    assert set(linked).isdisjoint(map(str,connected))
    for c in cells:
        assert len(c.get('roadRows',[]))==len(c['ids'])
        for k in ['ids','held','removed','matched','connectors']:c[k]=len(c[k])
        for k in ['blocks','sheets','warnings']:c[k]=sorted(c[k])
        assert c['ids']==c['held']+c['removed']+c['matched']
        c['status']='survey' if c['blocks'] or c['air'] else 'partial' if c['streets'] or c['geo'] else 'gap' if c['print']<85 else 'indexed'
    count.update(audit(out,lines,tree,cells,structures,shapes,shape_ids,geo,get('coverage-review')))
    limits=sum(c['area'] for c in cells)
    count.update(sqmi=round(limits/sqft,5),cells=len(cells),complete=sum(c["status"]=="verified" for c in cells),
        indexedPct=round(sum(c['area']*c['print'] for c in cells)/limits,1),
        buildingCells=sum(bool(c['blocks'] or c['air']) for c in cells),streets=len(lines),
        activeCells=sum(bool(c['blocks'] or c['air'] or c['streets'] or c['geo']) for c in cells),intrusions=len(flags))
    index=[]
    for d in get('districts'):
        u,v=project((d['lon'],d['lat']))
        index.append([d['name'],name(math.floor(u/SIZE),math.floor(v/SIZE)),bool(touched(sh.Point(u,v))),u,v])
    count.update(windows=len(windows),freewayWindows=sum(c['freewayWindows'] for c in cells))
    vals=dict(holds=ambiguous,size=SIZE,asOf='1947-03-02',summary=count,cells=cells,controls=calibrate(),pilots=pilot,links=linked,
              clusters={str(v):sorted(ks) for v,ks in sorted(groups.items())},districts=index)
    dump(ROOT/'coverage.json',vals)
    print(count,calibrate(),Counter(c['status'] for c in cells))
    print('Intrusions',flags[:12])
    print('District anchors',len(index))
    return vals
if __name__=='__main__':main(*map(Path,sys.argv[1:]))
