"""Build a date-filtered limits layer and a separate contemporary comparison.
python roadmap/gis/build.py <directory with the two normalized extracts>
Requires Shapely 2.x and pyproj 3.x. Source and analysis coordinates EPSG:2276.
"""
from collections import Counter
import gzip
import hashlib
import json
from pathlib import Path
import sys
import shapely as sh
from shapely.geometry import Polygon, LineString
from pyproj import Transformer

TARGET = "1947-03-02"
SQMI = 5280**2
tr = Transformer.from_crs(2276, 4326, always_xy=True)

def polygonal(g):
    if g.geom_type in ('Polygon', 'MultiPolygon') or g.is_empty:
        return g
    if not hasattr(g, "geoms"):
        return Polygon()
    return sh.union_all([polygonal(h) for h in g.geoms])

def polygon(row):
    result = Polygon()
    for ring in row[-1]:
        if len(ring) > 3:
            valid = polygonal(sh.make_valid(Polygon(ring)))
            result = polygonal(sh.symmetric_difference(result, valid, grid_size=.01))
    return result

def limits(events):
    city = Polygon()
    applied = []
    for r in sorted(events, key=lambda r: r[2] or ''):
        if not r[2] or r[2] > TARGET:
            continue
        assert not r[3] or int(r[3]) == int(r[2][:4])
        g = polygon(r)
        assert not g.is_empty, r[:6]
        op = sh.union if r[0] == "add" else sh.difference
        city = polygonal(op(city, g, grid_size=.01))
        applied.append(r[:6])
    assert city.is_valid
    for r in events:
        if not r[2] and city.intersection(polygon(r)).area:
            raise ValueError("Undated change needs review: "+str(r[:6]))
    return city, applied

def paths(g):
    if g.geom_type == 'LineString' and g.length:
        yield g
    elif hasattr(g, 'geoms'):
        for h in g.geoms:
            yield from paths(h)

def local(coords):
    lon, lat = tr.transform(*zip(*coords))
    out = []
    for x, y in zip(lon, lat):
        pt = [round((x+96.7998)*93684/.3048), round((32.7776-y)*110906/.3048)]
        if out[-2:] != pt:
            out.extend(pt)
    return out

def clip(streets, mask, context, audit):
    sh.prepare(mask)
    l,b,r,t = mask.bounds
    ids = set()
    for oid, seg, name, kind, fcc, left, right, z0, z1, highway, parts in streets:
        lines = []
        for coords in parts:
            if len(coords)<2:
                continue
            if all(x<l for x,y in coords) or all(x>r for x,y in coords) or all(y<b for x,y in coords) or all(y>t for x,y in coords):
                continue
            line = LineString(coords)
            if not sh.intersects(mask,line):
                continue
            part = line if sh.contains(mask,line) else sh.intersection(line,mask,grid_size=0)
            lines.extend(paths(part))
        if not lines:
            continue
        assert oid not in ids
        ids.add(oid)
        audit["lengthFt"] += sum(line.length for line in lines)
        audit["paths"] += len(lines)
        audit["objects"] += 1
        if kind in ("PAPER","CAD ONLY"):
            audit["nonPhysical"] += 1
            continue
        display = [local(line.coords) for line in lines]
        display = [p for p in display if len(p)>=4]
        if display:
            yield [oid,seg,name or "",kind,fcc,context,display]

def pack(data):
    return json.dumps(data,separators=(',',':'),allow_nan=False).encode()

def main(folder):
    def load(name):
        return json.loads(gzip.decompress((folder/(name+'.json.gz')).read_bytes()))
    events,streets = load("events"),load("streets")
    city, applied = limits(events)
    # Select only the enclosed Park Cities gap using an interior reference
    # point. Do not manufacture a dividing line or fill other holes.
    seed = sh.Point(*Transformer.from_crs(4326,2276,always_xy=True).transform(-96.8001,32.849355))
    parks, = [Polygon(h) for p in city.geoms for h in p.interiors if Polygon(h).contains(seed)]
    parks = parks.difference(city)
    (folder/'limits.wkb').write_bytes(city.wkb)
    outline = []
    for p in city.geoms:
        for ring in [p.exterior,*p.interiors]:
            # Discard sub-foot survey seams for display ONLY, never for clipping.
            if not Polygon(ring).buffer(-.5).is_empty:
                outline.append(local(ring.coords))
    stats = dict(date=TARGET,sqmi=round(city.area/SQMI,6),counts=dict(Counter(r[0] for r in applied)),
                 sourceObjects=len(streets),parkGapSqmi=round(parks.area/SQMI,6))
    rows = []
    for k,mask in enumerate([city,parks]):
        a = Counter()
        records = list(clip(streets,mask,k,a))
        a["display"] = len(records)
        a["miles"] = round(a.pop("lengthFt")/5280,3)
        stats["parkCities" if k else "dallas"] = dict(a)
        rows.extend(records)
    data = pack(dict(stats=stats,outline=outline,roads=rows))+b'\n'
    target = Path(__file__).resolve().parents[1]/'phase0.json'
    target.write_bytes(data)
    (folder/'audit.json').write_text(json.dumps(dict(stats=stats,events=applied,
        sha256=hashlib.sha256(data).hexdigest()),indent=2))
    print(stats,len(data),len(outline))

if __name__ == "__main__":
    main(Path(sys.argv[1]))
