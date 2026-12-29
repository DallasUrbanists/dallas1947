"""Cartographic generalization only. Never feed this drawing back into the clip."""
import hashlib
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

# Fixed to the reviewed D291 extract. IDs are descending area in the 13.1
# drawing, followed by the single detached strip. Fail closed on input drift.
REVIEW_SHA = '97fa7333f772b19e30c2746d66bdba73bf1bd8bebf86d4b44ee4ea179b66234b'
NAMED = {0: 'Park Cities', 1: 'Fruitdale', 3: 'Cockrell Hill',
         6: 'Fresh Water Supply District No. 7'}
UNNAMED = {4: 'add 508 / 4389 tract 2', 13: 'add 488 / 4025',
           32: 'add 742 / 5857, Census sheet 8',
           11: 'remove 29 / 2446', 15: 'remove 29 / 2446', 23: 'remove 29 / 2446'}

def inventory(cleaned):
    parts = list(sh.get_parts(cleaned))
    outer = max(parts, key=lambda p: p.area)
    holes = [Polygon(r) for p in parts for r in p.interiors if not Polygon(r).buffer(-.5).is_empty]
    islands = [p for p in parts if p != outer and not p.buffer(-.5).is_empty]
    candidates = sorted(holes,key=lambda p:-p.area) + islands
    flat = [local(p.exterior.coords) for p in candidates]
    if (len(holes),len(islands)) != (49,1) or hashlib.sha256(json.dumps(flat).encode()).hexdigest()!=REVIEW_SHA:
        raise ValueError('D291 geometry changed. Review the exclusions before rebuilding.')
    return Polygon(outer.exterior), candidates

def trim(ring):
    # Remove near-coincident out-and-back edges before rounding to game feet.
    # Only affect sub-foot joins, never apply a general polygon simplification.
    p = ring
    for sign in (1,-1):
        test = p.buffer(sign*2,join_style=2).buffer(-sign*2,join_style=2)
        for d in sh.get_parts(test.symmetric_difference(p)):
            if d.length>100 and 2*d.area/d.length<1 and d.buffer(-.5).is_empty:
                q = p.union(d) if sign==1 else p.difference(d)
                if q.geom_type=='Polygon' and not q.interiors and q.is_valid:
                    p = q
    assert p.symmetric_difference(ring).area < 1000
    coords = local(p.exterior.coords)
    rounded = Polygon(list(zip(coords[::2],coords[1::2])))
    if rounded.is_valid:
        return coords
    # A join can collapse when projected to whole feet. Keep only the body
    # and require that the repair is under 500 square feet.
    repaired = sh.set_precision(sh.make_valid(rounded, method='structure'),1)
    body = max(sh.get_parts(repaired),key=lambda part:part.area)
    assert body.is_valid and not body.interiors and abs(body.area-rounded.area)<500
    return [int(v) for xy in body.exterior.coords for v in xy]

def cutoff(outer):
    # Extend only the two ends of the 1946 Fort Worth Cut-Off road strips.
    # The western join of tract 3 was already closed in screen_geometry.
    # D291 additions 482/383 and 479/392, checked against D166 and D301/7.
    points = list(zip(outer[::2],outer[1::2]))
    original = Polygon(points)
    pockets = []
    for start, end, mouth, inside in [
        ((-10687,2295),(-10703,4071),(-10708,2295),(-10707,2470)),
        ((-21776,8623),(-21780,8066),(-21772,8066),(-21773,8196)),
    ]:
        i,j = points.index(start), points.index(end)
        if i>=j:
            raise ValueError('Fort Worth Cut-Off geometry needs review')
        if start[0] == -10687:
            pocket = [inside,*points[i+1:j+1],inside]
            points[i+1:j+1] = [mouth]
        else:
            pocket = [inside,*points[i:j],inside]
            points[i:j] = [mouth]
        pockets.append(pocket)
    result = Polygon(points,pockets)
    assert result.is_valid and result.covers(original.representative_point())
    assert original.difference(result).area<1000 and 3000<result.area-original.area<5000
    return [[v for xy in seq for v in xy] for seq in [points,*pockets]]

def reviewed(cleaned):
    outer, candidates = inventory(cleaned)
    return dict(places=PLACES,
                districts=[[NAMED[6],-96.83563,32.82268]],
                outline=[*cutoff(trim(outer)),*(trim(candidates[i]) for i in NAMED)],
                unnamed=[local(candidates[i].exterior.coords) for i in UNNAMED])

def main(folder):
    events=json.loads(gzip.decompress((folder/'events.json.gz').read_bytes()))
    city,_=limits(events)
    cleaned=screen_geometry(city,events)
    data=reviewed(cleaned)
    print("Source acres",city.area/43560,"named exclusions",len(NAMED),"unnamed",len(UNNAMED))
    (folder/'display.wkb').write_bytes(cleaned.wkb)
    path=Path(__file__).resolve().parents[1]/'display.json'
    path.write_bytes((json.dumps(data,separators=(',',':'))+'\n').encode())

if __name__=='__main__':
    main(Path(sys.argv[1]))
