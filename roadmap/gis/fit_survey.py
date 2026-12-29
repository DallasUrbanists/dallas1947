"""Use the private source ledger, Sanborn survey registration and source pixel rings.
Arguments: path to the matching unpacked Transportation model and private output directory.
"""
import json,sys,csv,hashlib
from pathlib import Path
import shapely as sh
from shapely.affinity import affine_transform,rotate,scale
from pyproj import Transformer
from surface import get,dump,ROOT

def feet(ll):
    lon,lat=ll
    return [(lon+96.7998)*93684/.3048,(32.7776-lat)*110906/.3048]

def polygon(f,r):
    # Match survey-sync source transformation, retaining GIS cuts and hole rings.
    k=f['id'].split('-')[0]
    fid=f['id']
    sheet=r['matrices'][f['sheet']]
    (a,b),(c,d),(e,g)=sheet['matrix']
    ox,ux,_,oy,_,uy=sheet['geo']
    px=sh.Polygon([tuple(map(float,p.split(','))) for p in f['source_polygon'].split()])
    if k in r.get('corrections',{}):
        (aa,bb),(cc,dd),(ee,gg)=r['corrections'][k]
        px=affine_transform(px,[aa,cc,bb,dd,ee,gg])
    if fid in r.get('gis_cuts',{}):px=sh.geometry.shape(r['gis_cuts'][fid][1])
    pp=sh.transform(affine_transform(px,[a*ux,c*ux,b*uy,d*uy,e*ux+ox,g*uy+oy]),utm.transform,interleaved=False)
    if fid in r.get('local',{}):
        pp=rotate(scale(sh.geometry.shape(r['local'][fid]),yfact=-1,origin=(0,0)),r['axis_deg'][k],origin=(0,0))
    return sh.transform(pp,wgs.transform,interleaved=False)

utm=Transformer.from_crs(3857,32614,always_xy=True)
wgs=Transformer.from_crs(32614,4326,always_xy=True)

def main(base,folder):
    for n in ['model/sections.json','model/parcels.json','transport/streets/street.json']:
        assert (base/n).read_bytes()==(ROOT.parent/n).read_bytes(),n
    m=json.loads((base/'reports/manifest.json').read_bytes())
    reg=json.loads((base/'model/survey/registration.json').read_bytes())
    ledger=json.loads((base/'model/survey/Dallas_1947_Building_Survey_Ledger.json').read_bytes())
    assert m['count']==ledger['totals']
    primary={r['id']:r for r in get('survey')['buildings']}
    extra=[]; verified=set()
    for f in m['features']:
        if f['role']!='P' and f['disposition'] not in ('accessory mass','open shelter'):continue
        p=polygon(f,reg[m['transforms'][f['block']]['gis']])
        if not p.is_valid or p.is_empty or p.area==0:raise ValueError(f['id'])
        if f['role']=='P':
            b=primary[f['id']]
            assert p.hausdorff_distance(sh.Polygon(b['rings'][0],b['rings'][1:]))<.0000001,f['id']
            verified.add(f['id'])
            continue
        rings=[]
        for piece in sh.get_parts(p):
            for ring in (piece.exterior,*piece.interiors):
                rings.append([[round(x,8),round(y,8)] for x,y in list(ring.coords)[:-1]])
        extra.append(dict(id=f['id'],sheet=f['sheet'],block=f['block'],address=f.get('address') or '',
            shelter=f['disposition']=='open shelter',rings=rings))
    assert verified==primary.keys()
    dump(ROOT/'accessories.json',extra)
    print('Reconciled primary sections',len(verified),'secondary',len(extra),'shelters',sum(r['shelter'] for r in extra))
    audit(folder,extra)

def audit(folder,extra,check=False):
    buildings=[r for r in get('survey')['buildings'] if r['status']=='shown']+extra
    shapes=[]
    for r in buildings:
        p=sh.Polygon([feet(q) for q in r['rings'][0]],[[feet(q) for q in ring] for ring in r['rings'][1:]])
        assert p.is_valid,r['id']
        shapes.append(p)
    tree=sh.STRtree(shapes)
    rows=[]
    widths=json.loads((folder/'widths.json').read_bytes())
    nodes=[feet(t) for r in get('downtown') for t in r['points']]
    def snap(pt):
        near=min(nodes,key=lambda q:sh.Point(pt).distance(sh.Point(q)))
        return near if sh.Point(pt).distance(sh.Point(near))<1 else pt
    report={}
    for item in get('downtown')+get('recovery'):
        recovered=item['id'].startswith('return-')
        g=sh.LineString(list(map(snap,item['points'])) if recovered else list(map(feet,item['points'])))
        passed=[]
        for j in sorted(tree.query(g,predicate='dwithin',distance=65)):
            p=shapes[j]
            clearance=g.distance(p)
            half=widths.get(item['id'],32)/2
            rows.append([item['id'],buildings[j]['id'],buildings[j]['sheet'],round(clearance,2),round(g.intersection(p).length,2),half*2,clearance<half])
            passed.append((clearance,buildings[j]['id'],buildings[j]['sheet']))
        if passed:
            nearest=min(passed)
            report[item['id']]=[len(passed),round(nearest[0],1),nearest[1],nearest[2],sum(q[0]<half for q in passed)]
    if check:assert get('recovery-fit')==report
    else:dump(ROOT/'recovery-fit.json',report)
    print('Width conflicts',sum(r[-1] for r in rows),sum(q[-1]>0 for q in report.values()))
    with (folder/'sanborn-fit.csv').open('w',encoding='utf8',newline='') as out:
        w=csv.writer(out);w.writerow(['street','section','sheet','clearance_ft','centerline_inside_ft','width_ft','review_width']);w.writerows(rows)
    conflicts=[r for r in rows if r[4]>0]
    print('Footprint checks',len(rows),'crossings',len(conflicts),conflicts[:12])
    print('Close recovery', [r for r in rows if r[0].startswith('return') and r[3]<17][:16])
    print('Blocks',len(set(r['block'] for r in buildings)),'sheets',len(set(r['sheet'] for r in buildings)))

if __name__=='__main__':main(*map(Path,sys.argv[1:]))
