"""Phase 0 road comparison. Supply normalized municipal GIS files in one folder."""
import gzip
import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path
import shapely as sh
from pyproj import Transformer
from build import clip, pack

ROOT = Path(__file__).resolve().parents[1]

def read(folder, layer):
    return json.loads(gzip.decompress((folder/(layer+'.json.gz')).read_bytes()))

def supplement(folder, base):
    city=sh.from_wkb((folder/'limits.wkb').read_bytes())
    seed=sh.Point(*Transformer.from_crs(4326,2276,always_xy=True).transform(-96.8001,32.849355))
    park,=[sh.Polygon(r) for p in sh.get_parts(city) for r in p.interiors if sh.Polygon(r).contains(seed)]
    masks=[city,park.difference(city)]
    by_id={(row[0],row[5]):row for row in base}
    segs={(row[1],row[5]):row for row in base}
    extra=[]
    for index,layer in enumerate(('highways','major')):
        rows=read(folder,layer)
        for context,mask in enumerate(masks):
            audit=Counter()
            for row in clip(rows,mask,context,audit):
                oid,seg=row[:2]
                match=by_id.get((oid,context)) or segs.get((seg,context))
                if match:
                    if row!=match:
                        raise ValueError(f'Conflicting municipal segment {seg} in {layer}')
                    continue
                by_id[oid,context]=segs[seg,context]=row
                extra.append([*row,index])
            print(layer,context,dict(audit))
    return extra

CORRIDOR = re.compile(r'^(?:[NSEW] )?(?:CENTRAL|R L THORNTON|JULIUS SCHEPPS|STEMMONS|DALLAS FT WORTH|DALLAS NORTH TOLLWAY|C F HAWN|MARVIN D LOVE|WOODALL RODGERS|I (?:345|45)|S M WRIGHT)\b')
def seed(row):
    oid,seg,name,kind,fcc=row[:5]
    if kind=='HIGHWAY' or fcc.startswith('A1'):
        return 'ramp' if fcc=='A63' else 'main'
    if CORRIDOR.search(name):
        if fcc=='A63':
            return 'ramp'
        if re.search(r'\b(?:FWY|EXPY|TPKE|HOV|TOLLWAY|TEXPRESS)\b',name) and not re.search(r'ACRD|SERV|RAMP',name):
            return 'main'
        if re.search(r'\b(?:RAMP|ACRD|SERV)\b',name):
            return 'frontage' if 'SERV' in name else 'ramp'
    return ''

def geometry(row):
    return sh.MultiLineString([list(zip(r[::2],r[1::2])) for r in row[6]])

def candidate(r):
    return r[3]=='RAMP' or r[4] in ('A60','A63','A65') or ' RAMP' in r[2]

def classify(rows,levels):
    # The same source segment may be cut on both sides of the municipal line.
    # Grade-separated crossings do not connect adjacent surface streets.
    removed = {}
    junctions = set()
    pending = {}
    def ends(r):
        for line in r[6]:
            for xy in (tuple(line[:2]),tuple(line[-2:])):
                if (r[0],xy) in levels:
                    yield levels[r[0],xy]
    for r in rows:
        code = seed(r)
        if code:
            removed[r[0]]=code
            junctions.update(ends(r))
        elif candidate(r):
            pending.setdefault(r[0],set()).update(ends(r))
    # A few explicitly coded ramps terminate at the clip, are closed, or
    # connect to a local street beyond the interchange. Require both a ramp
    # classification and a position within the road complex for these.
    near=sh.STRtree([geometry(r) for r in rows if r[0] in removed])
    for r in rows:
        if r[0] in pending and r[3]=='RAMP' and r[4] in ('A63','A65'):
            if near.query(geometry(r),predicate='dwithin',distance=100).size:
                removed[r[0]]='ramp'
                junctions.update(pending.pop(r[0]))
    # Follow actual ramp endpoints, respecting grade and allowing both
    # directions of travel. No proximity flood across surface streets.
    while True:
        linked = [oid for oid,nodes in pending.items() if nodes & junctions]
        if not linked:
            break
        for oid in linked:
            removed[oid]='connector'
            junctions.update(pending.pop(oid))
    return removed,sorted(pending)

def endpoints(folder, rows):
    from build import local
    wanted = {r[0] for r in rows if candidate(r) or seed(r)}
    result = {}
    for layer in ('streets','major','highways'):
        for r in read(folder,layer):
            if r[0] not in wanted:
                continue
            for part in r[-1]:
                if len(part)<2:
                    continue
                for xy,z in [(part[0],r[7]),(part[-1],r[8])]:
                    if z is not None:
                        result[r[0],tuple(local([xy]))]=(*xy,z)
    return result

# Analyst search distances in game feet. Never legal widths or a claim
# about demolition. Follow individual lines and preserve large voids.
RADII = {'main':85,'frontage':24,'ramp':38,'connector':38}

def hull(rows,removed):
    buffers=[]
    for r in rows:
        if r[0] in removed:
            buffers.append(geometry(r).buffer(RADII[removed[r[0]]],quad_segs=4))
    joined=sh.union_all(buffers).buffer(65,quad_segs=4).buffer(-65,quad_segs=4)
    parts=[sh.Polygon(p.exterior,[ring for ring in p.interiors
              if sh.Polygon(ring).area>43560]) for p in sh.get_parts(joined)]
    return sh.set_precision(sh.union_all(parts).simplify(4,preserve_topology=True),1)

def rings(mask):
    return [[int(v) for xy in r.coords for v in xy] for p in sh.get_parts(mask)
            for r in (p.exterior,*p.interiors)]

def review(rows,levels):
    removed,pending=classify(rows,levels)
    mask=hull(rows,removed)
    assert mask.is_valid and mask.covers(sh.MultiLineString(
        [line for r in rows if r[0] in removed for line in geometry(r).geoms]))
    return dict(removed=removed,pending=pending,hull=rings(mask)),mask

def archive(folder,rows,data,mask):
    # Source IDs link these research overlays back to the frozen snapshot.
    import csv
    def wgs(x,y):
        return x*.3048/93684-96.7998, 32.7776-y*.3048/110906
    m=sh.transform(mask,wgs,interleaved=False)
    (folder/'freeway-review.geojson').write_bytes(pack(dict(type='Feature',
        properties=dict(purpose='Restitch search area only',units='feet',offsets=RADII),
        geometry=sh.geometry.mapping(m))))
    with (folder/'street-review.csv').open('w',encoding='utf-8',newline='') as out:
        writer=csv.writer(out)
        writer.writerow(['layer','object','segment','mask','name','class','fcc','decision','reason','length_ft'])
        pending=set(data['pending'])
        for r in rows:
            oid=r[0]
            reason=data['removed'].get(oid)
            writer.writerow([r[7] if len(r)>7 else 2,oid,r[1],'park' if r[5] else 'dallas',
                *r[2:5],'remove' if reason else 'retain',reason or ('check connector' if oid in pending else 'unverified'),
                round(geometry(r).length,1)])

def main(folder):
    raw=(ROOT/'phase0.json').read_bytes()
    base=json.loads(raw)['roads']
    extra=supplement(folder,base)
    rows=base+extra
    data,mask=review(rows,endpoints(folder,rows))
    data.update(extra=extra,baseSHA256=hashlib.sha256(raw).hexdigest())
    archive(folder,rows,data,mask)
    (ROOT/'road-review.json').write_bytes(pack(data)+b'\n')
    print('Clipped rows',len(rows),'unique',len({r[0] for r in rows}),
          'removed',Counter(data['removed'].values()),'pending',len(data['pending']),
          'hull components',len(sh.get_parts(mask)))

if __name__=='__main__':
    main(Path(sys.argv[1]))
