"""Check the reviewed drawing against the archived Dallas_1947_GIS_13 inputs."""
from pathlib import Path
import sys
import gzip
import json
import hashlib
import shapely as sh
from pyproj import Transformer
from build import limits, polygon
from display import PLACES, screen_geometry, inventory, reviewed, NAMED, UNNAMED

folder = Path(sys.argv[1])
events = json.loads(gzip.decompress((folder/'events.json.gz').read_bytes()))
city, _ = limits(events)
drawing = screen_geometry(city,events)
assert city.equals(sh.from_wkb((folder/'limits.wkb').read_bytes()))
assert drawing.equals(sh.from_wkb((folder/'display.wkb').read_bytes()))
assert drawing.is_valid and city.symmetric_difference(drawing).area < city.area*.001
ref = Path(__file__).resolve().parents[1]/'phase0.json'
assert hashlib.sha256(ref.read_bytes()).hexdigest()==json.loads((folder/'audit.json').read_bytes())["sha256"]
project = Transformer.from_crs(4326,2276,always_xy=True)
for name,lon,lat in PLACES:
    point = sh.Point(*project.transform(lon,lat))
    assert not drawing.covers(point) and not city.covers(point),name

# Protected holes and the long seam at the 2005 / 3626 ordinance join.
for oid in (527,771):
    event = polygon(next(r for r in events if r[0]=='add' and r[1]==oid))
    assert event.difference(city).area>40*43560
    assert event.intersection(drawing.difference(city)).area<1
holes=[sh.Polygon(r) for p in city.geoms for r in p.interiors]
def adjacent(oid):
    return polygon(next(r for r in events if r[0]=='add' and r[1]==oid))
a,b=adjacent(65),adjacent(241)
assert any(50000<g.area<60000 and g.dwithin(a,.2) and g.dwithin(b,.2)
           and g.difference(drawing).area<1 for g in holes)
outer, cases = inventory(drawing)
data = reviewed(drawing)
assert data == json.loads((ref.parent/'display.json').read_bytes())
assert len(cases)==50 and len(NAMED)==4 and len(UNNAMED)==6
assert set(NAMED).isdisjoint(UNNAMED)
assert cases[6].contains(sh.Point(*project.transform(*data['districts'][0][1:])))
for i,oid in [(1,527),(4,508),(6,771),(13,488),(32,742)]:
    # The 13.1 join cleanup adds small edge patches to cases 4 and 13.
    assert adjacent(oid).intersection(cases[i]).area > .998*cases[i].area
withdrawal = polygon(next(r for r in events if r[0]=='remove' and r[1]==29))
for i in (11,15,23):
    assert withdrawal.intersection(cases[i]).area > .999*cases[i].area

def ring(r):
    assert r[:2]==r[-2:]
    p = sh.Polygon(list(zip(r[::2],r[1::2])))
    assert p.is_valid and p.area>0
    return p
edge, *red = map(ring,data['outline'])
orange = list(map(ring,data['unnamed']))
assert len(red)==6 and len(orange)==6
big,small = red[:2]
assert 238 < big.area/43560 < 240 and 3.5 < small.area/43560 < 3.7
# Both joins are now solid. Keep both pockets unshaded by the orange overlay.
mask = sh.Polygon(edge.exterior,[p.exterior for p in red])
for pt in [(-10700,2370),(-21776,8120),(-22600,8627)]:
    assert mask.covers(sh.Point(pt)),pt
for pt in [(-22018,8480),(-8640,3050),(-9045,4447)]:
    assert not mask.covers(sh.Point(pt)),pt
assert sh.Polygon(edge.exterior,[p.exterior for p in red+orange]).is_valid
assert sh.union_all(red).disjoint(sh.union_all(orange))
print('Source clip unchanged. Reviewed 49 gaps and 1 island. Four named exclusions, two Cut-Off pockets, six optional tracts.')
