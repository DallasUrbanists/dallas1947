"""Process D301 plate cutlines in atlas feet. Private rasters stay outside git."""
from pathlib import Path
import sys, math, csv
import cv2 as cv
import numpy as np
import shapely as sh
import print_study as atlas
from surface import get, dump, line

X,Y=-64800,-48000
STEP=6
def mosaic(folder):
    # Older in-city cache clips sheet 13 and pieces of 3, 14 and 15.
    atlas.X,atlas.Y,atlas.W,atlas.H=X,Y,18600,16400
    cv.setNumThreads(2)
    atlas.mosaic(folder)

if __name__=='__main__' and sys.argv[1]=='mosaic':
    mosaic(Path(sys.argv[2]))

def detect(folder):
    cv.setNumThreads(1)
    detector=cv.createLineSegmentDetector(cv.LSD_REFINE_STD,.8)
    ink=np.load(folder/'ink.npy',mmap_mode='r')
    plate=np.load(folder/'sheet.npy',mmap_mode='r')
    assert set(np.unique(plate[::12,::12]))==set(range(18))
    height,width=ink.shape
    stride=620
    rows=[]
    for top in range(0,height,stride):
        for left in range(0,width,stride):
            if not plate[top:top+stride,left:left+stride].any():continue
            x=max(0,left-110);y=max(0,top-110)
            tile=ink[y:top+stride+110,x:left+stride+110]
            ls=detector.detect(tile)[0]
            if ls is None:continue
            a=ls.reshape(-1,2,2)
            v=a[:,1]-a[:,0]
            size=np.linalg.norm(v,axis=1)
            keep=size>=25
            c=a[keep].mean(axis=1)
            length=size[keep];v=v[keep]/length[:,None]
            for i,t in enumerate(v):
                n=np.array([-t[1],t[0]])
                d=c-c[i];u=d@t;b=d@n
                start=np.maximum(-length[i]/2,u-length/2)
                overlap=np.minimum(length[i]/2,u+length/2)-start
                pairs=(v@t<-.997)&(abs(b)>=7)&(abs(b)<=23)&(overlap>=24)
                for j in np.flatnonzero(pairs):
                    if j<=i:continue
                    p=c[i]+n*b[j]/2+t*(start[j]+overlap[j]/2)+[x,y]
                    if not(left<=p[0]<left+stride and top<=p[1]<top+stride):continue
                    half=overlap[j]*.5
                    samples=p+np.linspace(-half,half,max(13,int(half)))[:,None]*t
                    coords=np.rint(samples[:,None,:]+np.linspace(-.63,.63,15)[:,None]*b[j]*n).astype(int)
                    xx,yy=coords.transpose(2,0,1)
                    if xx.min()<0 or yy.min()<0 or xx.max()>=width or yy.max()>=height:continue
                    ids=plate[yy,xx]
                    if ids.min()==0 or ids.min()!=ids.max():continue
                    z=ink[yy,xx]
                    # Opposed ink bordering a light channel. Reject double strokes
                    # with a black center and dense type filling a text box.
                    dark=np.maximum(z[:,:4].min(axis=1),z[:,-4:].min(axis=1))
                    base=np.median(z[:,5:10],axis=1)
                    score=np.mean((base-dark>=37)&(dark<160))
                    if score<.56 or (z[:,5:10]>152).mean()<.69:continue
                    ends=np.rint(np.array([p-half*t,p+half*t])*STEP+[X,Y]).astype(int)
                    rows.append([int(ids.min()),round(score*100),*sorted(ends.tolist())])
        print(top,len(rows),flush=True)
    dump(folder/'paired.json',rows)

if __name__=='__main__' and sys.argv[1]=='detect':
    detect(Path(sys.argv[2]))

def pack(folder,study):
    from pyproj import Transformer
    import json
    fwd=Transformer.from_crs(2276,4326,always_xy=True)
    def ll(x,y):
        lon,lat=fwd.transform(x,y)
        return (lon+96.7998)*93684/.3048,(32.7776-lat)*110906/.3048
    city=sh.transform(sh.segmentize(sh.from_wkb((study/'limits.wkb').read_bytes()),100),ll,interleaved=False)
    sh.prepare(city)
    blocked=get('road-review')
    removed=set(blocked['removed'])|set(get('surface')['later'])
    roads=[];meta=[]
    for r in get('phase0')['roads']+blocked['extra']:
        oid,_,name,kind=r[:4]
        if str(oid) in removed or not name or 'UNNAMED' in name or kind=='HIGHWAY':continue
        if set(name.split())&{'ACRD','EXPY','RAMP','FWY','SERV','CONN','HWY'}:continue
        for part in line(r).geoms:
            if part.length>60:
                roads.append(part);meta.append((name,oid))
    tree=sh.STRtree(roads)
    rails=sh.STRtree([sh.LineString(i['points']) for i in get('geo-study')['features'] if i['kind']=='rail'])
    image=np.load(folder/'ink.npy',mmap_mode='r')
    def closed(path):
        # A narrow printed block can resemble a roadway. Look for a
        # transverse closing stroke at both ends, including skewed caps.
        a,b=(np.asarray(path.coords)-[X,Y])/STEP
        t=(b-a)/np.linalg.norm(b-a)
        n=np.array([-t[1],t[0]])
        def cap(p):
            q=p+np.arange(-7,8)[:,None,None]*t+np.arange(-4,5)[:,None]*n
            x,y=np.rint(q).astype(int).transpose(2,0,1)
            z=image[y.clip(0,image.shape[0]-1),x.clip(0,image.shape[1]-1)]
            return np.max(np.sum(np.minimum(z[1:],z[:-1])<142,axis=1))>=8
        return cap(a) and cap(b)
    pairs=json.loads((folder/'paired.json').read_bytes())
    paths=[sh.LineString([a,b]) for _,_,a,b in pairs]
    allpaths=sh.STRtree(paths)
    # Check repeated parallel block faces independently of modern GIS.
    keep=set();out=[];audit=[]
    def repeated(i):
        l=paths[i]
        v=np.subtract(*l.coords)/l.length
        bands=[]
        for j in allpaths.query(l.centroid,predicate='dwithin',distance=720):
            if pairs[j][0]!=pairs[i][0] or pairs[j][1]<75:continue
            u=paths[j]
            if abs(v@(np.subtract(*u.coords)/u.length))<.994:continue
            offset=np.subtract(u.centroid.coords[0],l.centroid.coords[0])
            if abs(v@offset)>.5*(l.length+u.length):continue
            b=v[0]*offset[1]-v[1]*offset[0]
            if abs(b)>145 and all(abs(b-k)>140 for k in bands):bands.append(b)
            if len(bands)>=2:return True
        return False
    # Suppress duplicate observations of the same edge pair in overlapping windows.
    for i in sorted(range(len(paths)),key=lambda i:-(pairs[i][1]*paths[i].length)):
        path=paths[i]
        near=[j for j in allpaths.query(path,predicate='dwithin',distance=30) if j in keep]
        if near and any(paths[j].buffer(25).intersection(path).length>.56*path.length for j in near):continue
        keep.add(i)
        plate,score,a,b=pairs[i]
        page=13 if plate==17 else plate
        state=0;match='';oid=0;fit=[]
        reason='outside'
        if city.intersects(path):
            reason='partial clip'
            state=1
            if city.covers(path):
                reason='weak pair'
                if score>=70 and path.length>=165:
                    reason='no aligned street'
                    options={}
                    for j in tree.query(path.centroid,predicate='dwithin',distance=55):
                        r=roads[j];name,rid=meta[j]
                        p,q=[sh.Point(v) for v in (a,b)]
                        if max(r.distance(p),r.distance(q))>60:continue
                        c,d=[r.interpolate(r.project(v)) for v in (p,q)]
                        if abs(c.distance(d)-path.length)>12:continue
                        if abs((c.x-d.x)*(a[1]-b[1])-(c.y-d.y)*(a[0]-b[0]))>.095*path.length*c.distance(d):continue
                        error=max(p.distance(c),q.distance(d),r.distance(path.centroid))
                        if error>48:continue
                        ends=[round(k) for v in (c,d) for k in (v.x,v.y)]
                        fitted=sh.LineString([ends[:2],ends[2:]])
                        if not city.covers(fitted) or not r.buffer(10).covers(fitted):continue
                        options[name]=min(options.get(name,(math.inf,)),(error,rid,ends))
                    # Multiple short records may represent a single street. Require
                    # the whole observed span to stay close to that same alignment.
                    if not options:
                        candidates={}
                        for j in tree.query(path,predicate='dwithin',distance=48):
                            name,rid=meta[j]
                            candidates.setdefault(name,[]).append(j)
                        for name,js in candidates.items():
                            geom=sh.MultiLineString([roads[j] for j in js])
                            pts=[path.interpolate(t,normalized=True) for t in (0,.25,.5,.75,1)]
                            if any(geom.distance(pt)>48 for pt in pts):continue
                            c,d=[sh.Point(sh.shortest_line(pt,geom).coords[-1]) for pt in (pts[0],pts[-1])]
                            if abs(c.distance(d)-path.length)>24:continue
                            if abs((c.x-d.x)*(a[1]-b[1])-(c.y-d.y)*(a[0]-b[0]))>.095*path.length*c.distance(d):continue
                            ends=[round(k) for v in (c,d) for k in (v.x,v.y)]
                            fitted=sh.LineString([ends[:2],ends[2:]])
                            if not city.covers(fitted) or not geom.buffer(12).covers(fitted):continue
                            ids=sorted({meta[j][1] for j in js if roads[j].distance(fitted)<12})
                            options[name]=(geom.distance(path.centroid),'+'.join(map(str,ids)),ends)
                    if len(options)>1:reason='parallel alternatives'
                    if len(options)==1:
                        match,(error,oid,fit)=next(iter(options.items()))
                        reason='rail proximity'
                        if not len(rails.query(path.centroid,predicate='dwithin',distance=55)):
                            state=2;reason='paired and aligned'
                        else:fit=[];oid=0;match=''
        if reason=='no aligned street' and score>=85 and path.length>=205 and repeated(i):
            if not len(rails.query(path,predicate='dwithin',distance=45)):
                state=3;reason='repeated print'
        if state>=2 and closed(path):
            state=1;reason='possible enclosed block';fit=[];match='';oid=0
        row=[plate,state,score,*a,*b]
        if fit:row.extend([match,oid,*fit])
        out.append(row)
        audit.append([page,plate,reason,score,*a,*b,match,oid,*fit])
    out.sort()
    with (folder/'street-review.csv').open('w',newline='',encoding='utf8') as f:
        w=csv.writer(f);w.writerow('sheet plate decision ink_pct x1 y1 x2 y2 GIS_label GIS_id adjusted_x1 adjusted_y1 adjusted_x2 adjusted_y2'.split())
        for row in audit:w.writerow(row+['']*(14-len(row)))
    result=[]
    for page in range(1,17):
        group=[r for r in out if (13 if r[0]==17 else r[0])==page]
        counts=[sum(r[1]==v for r in group) for v in range(4)]
        print(page,counts,flush=True)
        assert group
        result.append(dict(sheet=page,counts=counts,rows=group))
    dump(atlas.ROOT/'census-city.json',result)

if __name__=='__main__' and sys.argv[1]=='pack':
    pack(Path(sys.argv[2]),Path(sys.argv[3]))
