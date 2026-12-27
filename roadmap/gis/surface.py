"""Phase 0, steps 5–9. Rebuild with python -B roadmap/gis/surface.py WORK_DIR."""
from print_study import ROOT, X,Y,STEP
import csv, json, sys, hashlib, math
from pathlib import Path
from collections import Counter
import numpy as np
import shapely as sh

def get(name): return json.loads((ROOT/(name+'.json')).read_bytes())
def dump(p,x):p.write_bytes((json.dumps(x,separators=(',',':'),ensure_ascii=False)+'\n').encode())
def project(ll):return [round((ll[0]+96.7998)*93684/.3048),round((32.7776-ll[1])*110906/.3048)]
def line(r):return sh.MultiLineString([list(zip(a[::2],a[1::2])) for a in r[6]])

# The exact name + reviewed window restrict the change to the frozen site.
# No substring matches for similar historical names or for the entire district.
sites=[
 ('D460','Jefferson Viaduct',[-3800,1580,-1500,5160],['JEFFERSON BLVD VIADUCT']),
 ('D461','Cityplace West',[800,-11100,1900,-10200],['CITYPLACE WEST BLVD']),
 ('D462','Victory rail yards',[-4600,-6100,-2900,-2400],['VICTORY AVE','VICTORY AVE W','VICTORY PARK LN']),
 ('D463','Fair Park Link',[4800,-3750,6300,-3400],['CBD FAIR PARK LINK']),
 ('D205','City Hall drives',[800,-100,1400,800],['CITY HALL PRIVATE DR']),
 ('D301','Reunion approaches',[-4300,0,-2100,1250],['REUNION BLVD','REUNION BLVD W'])]
def change(r,g):
    if ' DART STATION' in r[2] or r[2] in ('TYLER VERNON DART STA','LEDBETTER STATION','MOCKINGBIRD STATION'):
        return 'D464'
    for src,label,box,names in sites:
        if r[2] in names and sh.box(*box).covers(g):return src
    return ''

def screen(g,ink,sheets):
    # Screen both sides along the original tangent. A line of printing alone,
    # a railway, a sheet join or an isolated street crossing is insufficient.
    # Scores prioritize manual review only. They never authorize geometry.
    n=0; hits=[]; ids=[]; coverage=0
    for part in g.geoms:
        ds=np.linspace(0,part.length,max(4,math.ceil(part.length/25)+1))
        p=sh.get_coordinates(sh.line_interpolate_point(part,ds))
        d=np.gradient(p,axis=0)
        normal=np.column_stack([-d[:,1],d[:,0]])/np.hypot(*d.T).clip(.01)[:,None]
        normal*=np.sign(normal[:,0]+.001*normal[:,1])[:,None]
        n+=len(p)
        offsets=np.arange(-180,181,6)
        xy=np.rint((p[:,None]+normal[:,None]*offsets[:,None]-[X,Y])/STEP).astype(int)
        x,y=xy.transpose(2,0,1)
        valid=(x>=0)&(x<ink.shape[1])&(y>=0)&(y<ink.shape[0])
        x=x.clip(0,ink.shape[1]-1);y=y.clip(0,ink.shape[0]-1)
        plate=sheets[y,x]*valid
        ids.extend(plate[:,30].tolist())
        coverage+=int((plate[:,30]>0).sum())
        v=((ink[y,x]<152)&(plate!=0))
        edge=np.logical_or.reduce([v[:,i:i+55] for i in range(7)])
        pair=edge[:,:45]&edge[:,10:]&~v[:,8:53]
        hits.append(pair)
    pairs=np.vstack(hits)
    rating=pairs.mean(axis=0)
    i=np.argmax(rating-.00045*np.abs(np.arange(-132,133,6)))
    page=Counter(j for j in ids if j).most_common(1)
    score=round(100*rating[i])
    status='coverage' if coverage<.85*n else 'short' if g.length<170 else 'parallel' if score>=52 else 'weak' if score<=18 else 'ambiguous'
    return [status,page[0][0] if page else 0,score,6*int(i)-132,round(coverage*100/n)]

def main(tmp):
    base=get('phase0');prev=get('road-review')
    assert hashlib.sha256((ROOT/'phase0.json').read_bytes()).hexdigest()==prev['baseSHA256']
    rows=base['roads']+prev['extra']
    sheets=np.load(tmp/'sheet.npy',mmap_mode='r')
    ink=np.load(tmp/'ink.npy',mmap_mode='r')
    pending=set(prev['pending'])
    records=[];groups={}; later={}; anchors={}
    history=get('downtown')+get('regional')
    hist=[sh.LineString(list(map(project,r['points']))) for r in history]
    tree=sh.STRtree(hist)
    for r in rows:
        oid=r[0]
        if str(oid) in prev['removed']:continue
        g=line(r)
        site=change(r,g)
        if site:later[oid]=site
        status,page,score,offset,coverage=screen(g,ink,sheets)
        links=[]
        for j in sorted(tree.query(g,predicate='dwithin',distance=45)):
            target=hist[j]
            if min(target.length,g.length)<80:continue
            if g.intersection(target.buffer(45)).length>=.75*g.length and g.intersection(target.buffer(20)).length>=.45*g.length:
                links.append(history[j]['id'])
        if links:anchors[str(oid)+('/park' if r[5] else '')]=links
        group='later' if site else 'anchor' if links else status
        groups.setdefault(group,[]).append(oid)
        records.append([oid,r[1],r[5],r[2],r[7] if len(r)>7 else 2,round(g.length),oid in pending,site,group,page,status,score,offset,coverage,' '.join(links)])
    with (tmp/'surface-audit.csv').open('w',newline='',encoding='utf8') as f:
        w=csv.writer(f)
        w.writerow(['object','segment','park','modern_name','layer','feet','step4_connector','set_aside_reference','display_group','plate','print_screen','paired_pct','offset_ft','print_pct','earlier_candidates'])
        w.writerows(records)
    summary={k:len(v) for k,v in groups.items()}
    print(summary,Counter(later.values()),len(records),len(set(r[0] for r in records)))
    # Keep compact keys in the app. The CSV retains fragment-specific findings.
    study=dict(later=later,anchors=anchors,summary=summary,
        screen={str(r[0])+('/park' if r[2] else ''):str(('coverage','ambiguous','short','weak','parallel').index(r[10]))+'.'+str(r[9]) for r in records})
    dump(ROOT/'surface.json',study)

if __name__=='__main__':main(Path(sys.argv[1]))
