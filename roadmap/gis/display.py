"""Cartographic generalization only. Never feed this drawing back into the clip."""
import sys
from pathlib import Path
import gzip
import json
import shapely as sh
from shapely.geometry import Polygon
from build import polygon, polygonal, local, TARGET, limits

# D300 registration, reviewed town centers (approximate label anchors only).
# Name/status cross-checks D452/D453. D291 #527 supplies Fruitdale exclusion.
PLACES = [
    ["University Park",-96.7927,32.848],
    ["Highland Park",-96.799,32.8302],
    ["Cockrell Hill",-96.8877,32.7387],
    ["Fruitdale",-96.7646,32.708],
    ["Irving",-96.9479,32.814],
    ["Grand Prairie",-97.004,32.7458],
    ["Richardson",-96.7302,32.948],
    ["Farmers Branch",-96.893,32.927],
    ["Carrollton",-96.898,32.953],
    ["Garland",-96.637,32.912],
    ["Mesquite",-96.598,32.766],
    ["Hutchins",-96.713,32.647],
    ["Lancaster",-96.759,32.591],
    ["Wilmer",-96.687,32.589],
    ["Seagoville",-96.5445,32.639],
    ["Cedar Hill",-96.957,32.588],
]

def screen_geometry(city, events):
    # Protect dated withdrawals and tracts covered by later additions.
    # Buffer tests identify possible joins, never change the evidence mask.
    support = [polygon(r) for r in events if (r[0]=='remove' and (not r[2] or r[2]<=TARGET))
               or (r[0]=='add' and r[2]>TARGET)]
    tree = sh.STRtree(support)
    def protected(p):
        return any(p.intersection(support[j]).area > .02*p.area
                   for j in tree.query(p))
    def changes(delta, width):
        for part in sh.get_parts(delta):
            if not part.area or protected(part):
                continue
            # Suppress hairlines. Keep substantial parcels and broad necks.
            if 2*part.area/part.length < width and part.buffer(-width/2).is_empty:
                yield part
    def closed(g, radius):
        return g.buffer(radius,join_style=2).buffer(-radius,join_style=2)
    # Only enclosed voids bounded by multiple additions qualify for the
    # wider test. Do not blanket-fill the holes of the city polygon.
    adds = sh.STRtree([polygon(r) for r in events if r[0]=='add' and r[2]<=TARGET])
    patches = []
    for p in sh.get_parts(city):
        for ring in p.interiors:
            gap = Polygon(ring).difference(city)
            if protected(gap) or len(adds.query(gap.buffer(.1),predicate='intersects')) < 2:
                continue
            if gap.buffer(-25).is_empty and 2*gap.area/gap.length<45:
                patches.append(gap)
    # Include sub-street-width seams connected to larger exclusions. The
    # differences keep corners and original vertices away from a mismatch.
    patches.extend(changes(closed(city,12).difference(city),24))
    solid = polygonal(sh.union_all([city,*patches],grid_size=.01))
    whiskers = list(changes(solid.difference(closed(solid,-12)),24))
    result = polygonal(solid.difference(sh.union_all(whiskers)))
    # Recheck for hairlines split off a larger void by removing a neck.
    # Do not erase specifically documented exclusions on this second pass.
    seams = []
    for part in sh.get_parts(result):
        for ring in part.interiors:
            sliver = Polygon(ring)
            if not sliver.buffer(-3).is_empty:
                continue
            for j in tree.query(sliver):
                sliver = sliver.difference(support[j])
            seams.append(sliver)
    result = polygonal(sh.union_all([result,*seams],grid_size=.01))
    assert result.is_valid
    return result

def main(folder):
    events=json.loads(gzip.decompress((folder/'events.json.gz').read_bytes()))
    city,_=limits(events)
    cleaned=screen_geometry(city,events)
    rings=[]
    for p in sh.get_parts(cleaned):
        for r in [p.exterior,*p.interiors]:
            if Polygon(r).buffer(-.5).is_empty:
                continue
            flat=local(r.coords)
            if len(flat)>=8:
                rings.append(flat)
    print("Source and display acres",city.area/43560,cleaned.area/43560,"display rings",len(rings))
    (folder/'display.wkb').write_bytes(cleaned.wkb)
    path=Path(__file__).resolve().parents[1]/'display.json'
    path.write_bytes((json.dumps(dict(places=PLACES,outline=rings),separators=(',',':'))+'\n').encode())

if __name__=='__main__':
    main(Path(sys.argv[1]))
