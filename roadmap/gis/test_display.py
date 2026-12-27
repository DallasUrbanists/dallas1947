"""Check the reviewed drawing against the archived Dallas_1947_GIS_13 inputs."""
from pathlib import Path
import sys
import gzip
import json
import hashlib
import shapely as sh
from pyproj import Transformer
from build import limits, polygon
from display import PLACES, screen_geometry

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
print('Original clip, known exclusions, seam, label positions and analysis checks passed.')
