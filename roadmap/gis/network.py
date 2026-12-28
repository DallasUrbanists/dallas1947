"""Reconcile D301 printed street corridors against the Dallas March 2 mask.

Run from repo root. Private arrays are from census_city.py mosaic.
The only public output is the derived network, without images.
"""
import sys, csv, math, json
from pathlib import Path
from collections import defaultdict,Counter
import numpy as np
import cv2 as cv
import shapely as sh
from surface import get, dump, line, project, ROOT
from census_city import X,Y,STEP

# D444/D457 geometry is a search template, not a period observation.
# Exclude ramps, recent streets and modern access infrastructure before fitting.
def candidates():
    review=get('road-review')
    later=set(review['removed'])|set(get('surface')['later'])
    pending=set(review['pending'])
    ban={'ACRD','EXPY','RAMP','FWY','SERV','CONN','FREEWAY','TOLLWAY','TOLL','UNNAMED','DART','HOSPITAL','PRIVATE','STATION','STA','PLZ'}
    result=[]
    for r in get('phase0')['roads']+review['extra']:
        oid,seg,name,kind,fcc,park=r[:6]
        if str(oid) in later or oid in pending or not name or ban.intersection(name.split()):continue
        if kind not in ('MINOR ARTERIAL','MAJOR ARTERIAL','SECONDARY','WALKWAY') or fcc in ('A60','A61','A63','A64','A65'):continue
        for part,path in enumerate(line(r).geoms):
            length=path.length
            if length<3:continue
            n=max(1,round(length/240))
            result.append((oid,name,park,part,kind,path,n))
    return result

def chunks(rows):
    # Each slice is independently compared to both printed edges.
    paths=sh.segmentize([r[-2] for r in rows],12)
    n=np.array([r[-1] for r in rows])
    owner=np.repeat(np.arange(len(n)),n)
    along=np.arange(len(owner))-np.repeat(n.cumsum()-n,n)
    frac=(along[:,None]+np.linspace(.06,.94,13))/n[owner,None]
    xy=sh.get_coordinates(sh.line_interpolate_point(paths[owner,None],frac,normalized=True)).reshape(-1,13,2)
    u=np.gradient(xy,axis=1)
    normal=np.stack([-u[:,:,1],u[:,:,0]],axis=2)/np.linalg.norm(u,axis=2).clip(.1)[:,:,None]
    return owner,along,xy,normal

def vicinity(out):
    # D300 second print pass. A second Census sheet is not an independent date.
    ink=np.lib.format.open_memmap(out/'ink.npy',mode='w+',dtype='uint8',shape=(15360,15360))
    for j in range(1,10):
        for i in range(0,9):
            tile=cv.imread(str(ROOT/'tiles'/f'1-{i}-{j}.webp'),0)
            u,v=i*2048-1152,j*2048-3700
            l,r=max(0,u),min(15360,u+2048)
            a,b=max(0,v),min(15360,v+2048)
            if a<b and l<r:ink[a:b,l:r]=tile[a-v:b-v,l-u:r-u]
    # Origin -64,512, -48,000. Missing edges lie beyond study.
    np.save(out/'sheet.npy',np.ones(ink.shape,'uint8'))

def measure(data,out,wide=False):
    rows=candidates()
    owner,along,xy,normal=chunks(rows)
    print(len(rows),len(owner),flush=True)
    ink=np.load(data/'ink.npy',mmap_mode='r')
    plate=np.load(data/'sheet.npy',mmap_mode='r')
    response=[];pages=[]
    for i in range(0,len(owner),200):
        # Examine perpendicular sections every ~18 feet. Score persistent
        # opposed strokes, tolerating interrupted ink under street names.
        p=xy[i:i+200];v=normal[i:i+200]
        coords=np.rint((p[:,:,None]-([-64512,-48000] if wide else [X,Y])+6*v[:,:,None]*np.arange(-152,153)[:,None])/(8 if wide else STEP)).astype(int)
        x,y=coords.transpose(3,0,1,2)
        x=x.clip(0,ink.shape[1]-1);y=y.clip(0,ink.shape[0]-1)
        z=ink[y,x].astype('f')
        page=plate[y,x]
        # Local paper brightness handles different printing, shade and folds.
        paper=np.percentile(z[:,:,::7],75,axis=2,keepdims=True).astype('f').clip(155,228)
        dark=((paper-z-21)/57).clip(0,1)*(page>0)
        broad=np.maximum.reduce([dark[:,:,:303],dark[:,:,1:304],dark[:,:,2:]])
        broad=np.maximum.reduce([broad[:,:,:301],broad[:,:,1:302],broad[:,:,2:]])
        scores=[]
        for j in (6,8,10,12,14):
            a=broad[:,:,16-j:285-j]
            b=broad[:,:,16+j:285+j]
            # Penalize multiple solid lines in the center of the street.
            c=dark[:,:,18:287]
            scores.append(.56*(a*b).mean(1)+.44*np.minimum(a.mean(1),b.mean(1))-.16*c.mean(1))
        score=np.maximum.reduce(scores)
        pg=page[:,6,18:287]
        score*=((page[:,:,18:287]==pg[:,None]).mean(1)>.85)&(pg>0)
        response.append(np.rint(100*score.clip(0,1)).astype('uint8'))
        pages.append(pg)
    np.savez(out/'profiles.npz',score=np.vstack(response),plate=np.vstack(pages))
    print('Finished profiles',flush=True)

def register(rows,owner,xy,normal,z,out):
    # Every node votes for a local map translation using independent
    # directions of the grid, never warping the actual historic scans.
    score=z['score'].astype('f')
    plates=z['plate']
    centers=xy[:,6]
    u=normal.mean(axis=1)
    length=np.array([r[-2].length/r[-1] for r in rows])[owner]
    straight=np.linalg.norm(u,axis=1)>.985
    use=np.flatnonzero(straight&(length>=132)&(score.max(1)>39))
    pts=sh.points(centers[use])
    tree=sh.STRtree(pts)
    vote=(np.maximum(0,score-38)/51)**1.6
    # Smoothed over +/- 30 ft for registration only.
    vote=cv.GaussianBlur(vote,(13,1),2.9)
    tiles=defaultdict(list)
    for j,p in enumerate(centers):tiles[tuple(np.round(p/1440).astype(int))].append(j)
    points=np.mgrid[-30:31,-30:31].reshape(2,-1).T*18
    dist=np.linalg.norm(points,axis=1)
    prior=1/(1+(dist/740)**2)
    result=[]
    for (gx,gy),js in sorted(tiles.items()):
        center=np.array([gx,gy])*1440
        idx=use[tree.query(sh.Point(center),predicate='dwithin',distance=2090)]
        if len(idx)<6:continue
        # Split at sheet joins. One plate's registration does not transfer.
        samples=plates[idx,134]
        for pg in np.unique(plates[js,::40]):
            if not pg:continue
            k=idx[(samples==pg)|(plates[idx,70]==pg)|(plates[idx,198]==pg)]
            if len(k)<6:continue
            wt=(1.15-np.linalg.norm(centers[k]-center,axis=1)/2160)*np.minimum(length[k]/195,1)
            px=np.rint((u[k,0,None]*points[:,0]+u[k,1,None]*points[:,1])/6).astype(int)+134
            same=plates[k[:,None],px]==pg
            vals=vote[k[:,None],px]*same*wt[:,None]
            total=vals.sum(axis=0)
            # Penalize one-direction and periodic aliases.
            xx=(vals*(u[k,0]**2)[:,None]).sum(0)
            yy=(vals*(u[k,1]**2)[:,None]).sum(0)
            ab=(vals*(u[k,0]*u[k,1])[:,None]).sum(0)
            fit=(total*.3+np.sqrt(np.maximum(xx*yy-ab**2,0))*1.4)*prior
            best=np.argmax(fit)
            dx,dy=points[best]
            second=fit[np.linalg.norm(points-points[best],axis=1)>140].max()
            support=np.count_nonzero(vals[:,best]>.085)
            result.append([int(gx),int(gy),int(pg),int(dx),int(dy),round(float(fit[best]),3),round(float(second),3),int(support),len(k)])
    dump(out/'offsets.json',result)
    print('Registered',len(result),'tiles',flush=True)

if __name__=='__main__':
    mode,data,out=sys.argv[1:4]
    data,out=Path(data),Path(out)
    if mode=='wide':
        out=out/'vicinity'
        out.mkdir(exist_ok=True)
        vicinity(out)
        measure(out,out,True)
        rows=candidates()
        owner,_,xy,norm=chunks(rows)
        register(rows,owner,xy,norm,np.load(out/'profiles.npz'),out)
    if mode=='profiles':
        measure(data,out)
    if mode=='fit':
        rows=candidates()
        owner,_,xy,norm=chunks(rows)
        register(rows,owner,xy,norm,np.load(out/'profiles.npz'),out)

def align(rows,owner,xy,normal,out):
    z=np.load(out/'profiles.npz')
    score=z['score'];pg=z['plate']
    offsets=json.loads((out/'offsets.json').read_bytes())
    centers=xy[:,6]
    nodes=defaultdict(list)
    for x,y,plate,dx,dy,strength,second,votes,possible in offsets:
        if votes>=7 and strength>.98:
            nodes[plate].append([x*1440,y*1440,dx,dy,min(1,strength/6),strength/(second+.01)])
    shifts=np.zeros((len(owner),2))
    conf=np.zeros(len(owner))
    sheets=np.zeros(len(owner),int)
    for key,features in nodes.items():
        t=np.array(features)
        # Compare translations only within one plate. Favor smooth nearby
        # solutions over jumps of one whole printed block.
        delta=t[:,None]-t
        neighbors=(np.linalg.norm(delta[:,:,:2],axis=2)<2340)&(np.linalg.norm(delta[:,:,2:4],axis=2)<137)
        coherent=(neighbors*t[:,4]).sum(1)
        weight=t[:,4]*(.5+.5*np.minimum(1,coherent/3))*np.minimum(1,.55+2.4*(t[:,5]-1))
        for ix in np.array_split(np.flatnonzero((pg[:,::20]==key).any(1)),8):
            if not len(ix):continue
            d=np.linalg.norm(centers[ix,None]-t[:,:2],axis=2)
            a=weight*np.maximum(0,1-d/2450)**2
            j=np.argmax(a*(1+np.minimum(coherent,5)*.32),axis=1)
            same=neighbors[j]
            w=a*same
            delta=(w@t[:,2:4])/w.sum(axis=1).clip(.01)[:,None]
            registered=np.rint(np.sum(delta*normal[ix,6],axis=1)/6).astype(int)+134
            reliability=np.minimum(1,w.sum(1)*1.7)*(pg[ix,registered]==key)
            winners=ix[reliability>conf[ix]]
            shifts[winners]=delta[reliability>conf[ix]]
            sheets[winners]=key
            conf[ix]=np.maximum(conf[ix],reliability)
    center=134+np.rint((normal[:,6]*shifts).sum(1)/6).astype(int)
    def sample(offset):
        ix=(center[:,None]+np.arange(-8,9)+offset).clip(0,268)
        r=np.arange(len(owner))[:,None]
        levels=score[r,ix]*(pg[r,ix]==sheets[:,None])
        a=levels-np.abs(np.arange(-8,9))*1.8
        return np.rint(a.max(1)).astype(int),6*(a.argmax(1)-8)
    quality,error=sample(0)
    contrast=np.maximum(sample(-26)[0],sample(26)[0])
    length=np.array([r[-2].length/r[-1] for r in rows])[owner]
    for lng in (0,80,150):
        select=(conf>.42)&(length>=lng)&(length<(80 if lng==0 else 150 if lng==80 else 10000))
        print(lng,select.sum(),*[np.percentile(sample(o)[0][select],[10,25,50,75,90,95,99]) for o in (0,26,-26)],flush=True)
    np.savez(out/'aligned.npz',q=quality,e=error,conf=conf,sheet=sheets,shift=shifts,control=contrast)

if __name__=='__main__' and mode=='align':
    rows=candidates()
    owner,_,xy,norm=chunks(rows)
    align(rows,owner,xy,norm,out)

def network(out):
    rows=candidates()
    owner,along,xy,n=chunks(rows)
    z=np.load(out/'aligned.npz')
    quality=z['q']; conf=z['conf'];sheet=z['sheet'];control=z['control']
    other=np.load(out/'vicinity'/'aligned.npz')
    wide=(other['q']*np.minimum(other['conf']*3,1)>quality*np.minimum(conf*3,1))
    # A zero plate is missing, 18 is the second (vicinity) printing.
    sheet=np.where(wide,18,sheet)
    quality,control,conf,shift,errors=[np.where(wide[:,None] if k=='shift' else wide,other[k],z[k]) for k in ['q','control','conf','shift','e']]
    lengths=sh.length([r[-2] for r in rows])[owner]/np.array([r[-1] for r in rows])[owner]
    points=sh.get_coordinates(sh.line_interpolate_point(
        np.array([r[-2] for r in rows])[owner,None],
        (along[:,None]+np.arange(2))/np.array([r[-1] for r in rows])[owner,None],normalized=True)).reshape(-1,2,2)
    coords=np.rint(points).astype(int)
    # Exact shared GIS ends only. Preserve split roads and all grade uncertainty.
    ends=defaultdict(list)
    for j,(a,b) in enumerate(coords):
        ends[tuple(a)].append((j,0));ends[tuple(b)].append((j,1))
    def key(j):
        name=rows[owner[j]][1].split()
        if len(name)>2 and name[0] in ('N','S','E','W'):name=name[1:]
        return ' '.join(name)
    keys=[key(j) for j in range(len(owner))]
    nbr=[[],[]]
    for j,ab in enumerate(coords):
        for end,p in enumerate(ab):
            nbr[end].append([k for k,_ in ends[tuple(p)] if k!=j and keys[j]==keys[k] and abs(n[j,6]@n[k,6])>.80])
    def walk(j,end,limit=540):
        last=j;visited={j};d=0
        while d<limit:
            options=[k for k in nbr[end][last] if k not in visited]
            if len(options)!=1:return
            k=options[0]
            if rows[owner[k]][2]!=rows[owner[j]][2]:return
            p=coords[last,end]
            end=int(np.all(coords[k,0]==p));last=k;visited.add(k)
            d+=lengths[k]
            yield k,d
    paths=[list(map(lambda e:list(walk(j,e)),range(2))) for j in range(len(owner))]
    selected={}
    for j,q in enumerate(quality):
        if not sheet[j] or conf[j]<.14:continue
        # A short modern connector cannot be its own anchor.
        near=[k for chain in paths[j] for k,d in chain if d-lengths[k]<410 and conf[k]>=.20 and lengths[k]>=85]
        support=sum(min(240,lengths[k]) for k in near if quality[k]>=51)
        if lengths[j]>=120 and q>=65 and conf[j]>=.44 and (support>=150 or (q>=78 and control[j]+18<q)):
            selected[j]='pair'
        elif lengths[j]>=91 and q>=47 and support>=320 and conf[j]>=.28:
            selected[j]='corridor'
    seeds=set(selected)
    for j,q in enumerate(quality):
        if j in seeds or not sheet[j] or conf[j]<.14:continue
        # Infer across an interrupted annotation or the center of a junction
        # only on a continuous named template with printed evidence on both sides.
        gaps=[]
        for path in paths[j]:
            gaps.append(next((d-lengths[k] for k,d in path if k in seeds ),10000))
        total=sum(gaps)+lengths[j]
        if total<=540 and (q>=21 or (total<=260 and q>=9) or (total<=112 and q>=4)):
            selected[j]='bracket'
        elif min(gaps)<2 and ((lengths[j]>=95 and q>=44) or (q>=32 and 35<=lengths[j]<=112)):
            selected[j]='continuation'
        elif min(gaps)<300 and q>=42 and min(other['q'][j],z['q'][j])>=36 and min(other['conf'][j],z['conf'][j])>.38 and lengths[j]>=106:
            selected[j]='two-print'
    # A divided modern road frequently interrupts an older cross street at
    # each carriageway. Keep the actual survey path between them only when
    # the same name and same tangent continue on both sides, with print
    # support on both approaches and no known post-date construction.
    for j in range(len(owner)):
        if j in selected or lengths[j]>92 or not sheet[j] or conf[j]<.22:continue
        if all(any(k in seeds and quality[k]>=54 and lengths[k]>100 for k in nbr[e][j]) for e in [0,1]):
            selected[j]='junction'
    # A very short missing link often represents a traffic island. If two
    # supported profiles reach the street, allow the common approach at
    # an observed junction, never a projection to the closest road.
    prior=set(selected)
    for j,q in enumerate(quality):
        if j in prior or not sheet[j] or conf[j]<.28:continue
        for e in range(2):
            if not any(k in seeds and quality[k]>=54 for k in nbr[e][j]):continue
            if not any(k in prior and abs(n[k,6]@n[j,6])<.55 for k,_ in ends[tuple(coords[j,1-e])]):continue
            if (lengths[j]<=100 and q>=12) or (lengths[j]<=230 and q>=37 and q>=control[j]+7):
                selected[j]='junction'
                break
    # Isolated full blocks on short streets need a length, contrast,
    # local fit and a tie to another mapped street at both ends.
    for j,q in enumerate(quality):
        if j in selected or not sheet[j] or conf[j]<.54 or lengths[j]<159 or q<62 or q<control[j]+15:continue
        if all(any(k in prior and abs(n[k,6]@n[j,6])<.72 for k,_ in ends[tuple(p)]) for p in coords[j]):
            selected[j]='block'
    print('selection',Counter(selected.values()),round(sum(lengths[j] for j in selected)/5280,2),flush=True)
    return rows,owner,along,quality,conf,sheet,control,lengths,selected,shift,errors

def optional(name,default):
    return get(name) if (ROOT/(name+'.json')).is_file() else default

def exact(p):
    return (p[0]+96.7998)*93684/.3048,(32.7776-p[1])*110906/.3048

# Investigate modern special facilities individually, even if a nearby
# historic street gives a good match.
special={'HYATT REGENCY HOTEL DR','MATILDA BRG','EMPIRE CENTRAL','MEDICAL DISTRICT DR',
         'VIA JESSE ELIAS DR','MEMORIAL DR','WELDON HOWELL PKWY','MARK TRAIL WAY',
         'SMU BLVD','GREAT TRINITY FOREST WAY','ROCKEFELLER BLVD'}
def sources(plan=None):
    coverage=get('coverage')
    existing=get('recovery')+get('trace-recovery')
    for r in existing:
        if 'replacePoints' in r:
            p=r['replacePoints']
            next(v for v in existing if v['id']==p['id']).update(p)
    holds=set(coverage['holds'])|set(optional('restored-holds',{}))|{i for r in existing for i in r.get('supersedes',[])}
    if plan:holds.update(plan['holds'])
    historic=[sh.LineString(list(map(exact,r['points']))) for r in get('downtown')+get('regional') if r['id'] not in holds]
    if plan:
        for r in existing:r.update(plan['updates'].get(r['id'],{}))
        historic.extend(sh.LineString(r[1]) for r in plan['extras'])
    historic+=[sh.LineString(r['points']) for r in existing+coverage['pilots']]
    restored=get('restored')+get('outlying')
    historic+=[sh.LineString(r[1]) for r in restored]
    structures=[r for r in get('survey')['buildings'] if r['status']=='shown']+get('accessories')+get('structure-study')['additional']+optional('period-buildings',{}).get('additional',[])
    if plan:structures+=plan['additional']
    buildings=[sh.Polygon(list(map(exact,r['rings'][0]))).buffer(0) for r in structures]
    waters=[sh.Polygon(r['points']).buffer(0) for r in get('geo-study')['features'] if r['kind']=='water' and r['shape']=='polygon']
    waters.extend(sh.Polygon(r[2]).buffer(0) for r in optional('landscape',[]) if r[1]=='water')
    return historic,buildings,waters

def assemble(out,study):
    from shapely.ops import substring
    from pyproj import Transformer
    rows,owner,along,q,conf,sheet,control,lengths,selected,shift,err=network(out)
    historic,buildings,waters=sources()
    hist=sh.STRtree(historic)
    footprints=sh.STRtree(buildings)
    water=sh.STRtree(waters)
    fwd=Transformer.from_crs(2276,4326,always_xy=True)
    def ll(x,y):
        lon,lat=fwd.transform(x,y)
        return (lon+96.7998)*93684/.3048,(32.7776-lat)*110906/.3048
    city=sh.transform(sh.segmentize(sh.from_wkb((study/'limits.wkb').read_bytes()),100),ll,interleaved=False)
    sh.prepare(city)
    work=[];lines=[];reason={}
    for j in sorted(selected):
        oid,name,park,part,kind,path,count=rows[owner[j]]
        if name in special:
            reason[j]='special'
            continue
        a=int(along[j])
        segment=path if count==1 else substring(path,a/count,(a+1)/count,normalized=True)
        if not park and not city.covers(segment):
            segment=city.intersection(segment)
            if segment.geom_type!='LineString' or segment.length<.95*lengths[j]:
                reason[j]='clip'
                continue
        if len(footprints.query(segment,predicate='dwithin',distance=.025)):
            reason[j]='footprint'
            continue
        if len(water.query(segment,predicate='dwithin',distance=.025)):
            reason[j]='water'
            continue
        matches=hist.query(segment,predicate='dwithin',distance=50)
        if any(segment.intersection(historic[k].buffer(40)).length>max(96,.59*segment.length) for k in matches):
            reason[j]='prior'
            continue
        work.append(j); lines.append(segment)
    # Remove parallel modern divided duplicates. Do not claim a median
    # or collapse two separately named streets into one.
    tree=sh.STRtree(lines);keep=set()
    # Prefer one continuous carriageway to switching sides block by block.
    def priority(m):
        g=lines[m]
        dx,dy=np.subtract(g.coords[-1],g.coords[0])
        # GIS digitization direction is inconsistent. Prefer the same
        # geographical side over the whole parallel reach irrespective
        # of source direction, then favor long, high-contrast intervals.
        test=g.interpolate(.5,normalized=True)
        horizontal=abs(dx)>abs(dy)
        penalized=False
        for k in tree.query(test,predicate='dwithin',distance=74):
            if k==m or rows[owner[work[k]]][1]!=rows[owner[work[m]]][1]:continue
            peer=lines[k];loc=peer.project(test)
            if not 1<loc<peer.length-1:continue
            p=peer.interpolate(loc)
            if (p.y-test.y if horizontal else p.x-test.x)<-8:
                penalized=True
                break
        return (penalized,-(q[work[m]]+min(lengths[work[m]],260)*.1))
    for m in sorted(range(len(lines)),key=priority):
        j=work[m]
        peers=tree.query(lines[m],predicate='dwithin',distance=74)
        if any(k in keep and rows[owner[j]][1]==rows[owner[work[k]]][1]
                and lines[m].intersection(lines[k].buffer(74,cap_style='flat')).length>.54*lines[m].length for k in peers):
            reason[j]='divided'
            continue
        keep.add(m)
    grouped=defaultdict(list)
    for m in sorted(keep):
        j=work[m]
        oid,name,park,part,kind,path,count=rows[owner[j]]
        width=44 if kind in ('MAJOR ARTERIAL','MINOR ARTERIAL') else 10 if kind=='WALKWAY' else 16 if name.endswith(' ALY') else 28
        grouped[name,park,width].append((j,lines[m]))
    result=[];mileage=Counter()
    for (name,park,width),members in sorted(grouped.items()):
        # Maximal one-dimensional chains retain precise intersection vertices.
        geoms=[g for j,g in members]
        tagged=sh.STRtree(geoms)
        for g in sh.get_parts(sh.line_merge(sh.MultiLineString(geoms))):
            loc=[members[i][0] for i in sorted(tagged.query(g,predicate='intersects')) if g.intersection(geoms[i]).length>1]
            if g.length<104 or (g.length<184 and max(q[j] for j in loc)<68) or not any(selected[j] in ('pair','corridor','two-print','block') for j in loc):
                for j in loc:reason[j]='isolated'
                continue
            ids=sorted({rows[owner[j]][0] for j in loc})
            plates=sorted(set(map(int,sheet[loc])))
            pts=np.round(sh.get_coordinates(g),2).tolist()
            result.append([name,park,width,plates,ids,pts,int(any(selected[j] in ('bracket','junction') for j in loc))])
            mileage[park]+=g.length
    with (out/'alignment.csv').open('w',newline='',encoding='utf8') as f:
        w=csv.writer(f)
        w.writerow('GIS_id name park part slice slices feet plate fit_east_ft fit_south_ft lateral_ft response control reliability decision'.split())
        for j,i in enumerate(owner):
            oid,name,park,b,kind,geom,count=rows[i]
            w.writerow([oid,name,park,b,along[j],count,round(lengths[j],1),sheet[j],*np.round(shift[j]).astype(int),err[j],q[j],control[j],round(conf[j],2),reason.get(j,selected.get(j,'hold'))])
    print('filters',Counter(reason.values()),flush=True)
    print('output',len(result),{k:round(v/5280,2) for k,v in mileage.items()},flush=True)
    dump(out/'network.json',result)

if __name__=='__main__' and mode=='pack':
    assemble(out,Path(sys.argv[4]))

