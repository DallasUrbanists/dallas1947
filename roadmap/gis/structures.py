"""Rebuild the Phase 0 plan index, width diagnostics and aerial pilot.

    python -B roadmap/gis/structures.py PATH_TO_MATCHING_TRANSPORT_EXPORT PATH_TO_E6-E8_GIS_ZIP

Requires numpy, shapely 2 and pyproj. The survey manifest and flight derivatives
remain private. Output includes control picks and estimated geometry only.
"""
import hashlib
import json
from collections import Counter, defaultdict
from pathlib import Path
import sys
import zipfile

import numpy as np
import shapely as sh
from fit_survey import feet, polygon
from surface import ROOT, dump, get

# D08 volume 1. Distinguish registration, centerline and provisional pavement
# width. These instructions are for review, never automatic width overrides.
REVIEW = {
    "field-young-wood": ("Two paper warehouse sections at 413–421 Field.", "Check the west/east frontage offset on sheet 51."),
    "field-wood-jackson": ("The garage spans Jackson to Wood.", "Compare its long side with Field and both corners."),
    "field-commerce-main": ("The corner stores at 108–112 S Field reach the paving band.", "Check Commerce corner geometry before changing Field."),
    "browder-young-wood": ("Small encroachment at the garage corner on Young.", "Check line placement and rounding before interpreting a width."),
    "ervay-elm-pacific": ("The restaurant at 1636–38 Pacific sits close to Ervay.", "Check the Pacific corner and Ervay curb separately."),
    "stpaul-young-wood": ("The 1734 Wood restaurant, its rear bay and a shop on Young are affected.", "Check the date of the St Paul extension and register both ends of F6."),
    "stpaul-wood-jackson": ("The Fox exchange and opposite restaurant corner use separate sheets.", "Check the join of sheets 11 and 60 at Wood."),
    "harwood-wood-jackson": ("Two sections of the exchange frontage have nearly equal clearance.", "Compare the Harwood line against the entire west wall of E8."),
    "harwood-jackson-commerce": ("The 200 Harwood corner also constrains the adjoining segment.", "Register D8 and E8 together at Jackson before revising Harwood."),
    "parkavenue-young-wood": ("Both the educational wing and insurance building constrain the road.", "Check sheet 15 against 60 and independently recover both curbs."),
    "marilla-young-wood": ("Two Young storefronts and an iron shed behind 1202 Wood flank the bend.", "Review the bend against the Santa Fe blocks. Keep the rail tunnel separate."),
    "young-parkavenue-harwood": ("The filling station corner at Harwood reaches the paving band.", "Distinguish the station footprint and apron before moving the curb."),
    "wood-ervay-stpaul": ("Two shop sections near St Paul are close to the line.", "Check the shared F6 corner against the St Paul fit."),
    "wood-stpaul-parkavenue": ("The Columbia Pictures frontage is close to the provisional curb.", "Recheck the sheet 60 registration along Wood."),
    "wood-harwood-pearl": ("The screen catches both E8 and F8 on the same sheet.", "Check the opposing walls at corresponding points along Wood. A shift alone may not resolve both sides."),
    "jackson-poydras-kendall": ("A restaurant and two garage sections have similar clearances.", "Compare Jackson with the whole E4C frontage and Poydras."),
    "elm-olive-pearl": ("Four successive A11E sections show a gradual change in clearance.", "Recheck the orientation of sheet 12 against the Pearl corner."),
    "elm-pearl-pearln": ("The A11E hotel corner is also involved on the adjoining Elm section.", "Review both Elm segments together before using the 52 ft default."),
}

def geometry(r):
    outer, *holes = [[feet(p) for p in ring] for ring in r["rings"]]
    return sh.Polygon(outer, holes)


def audit_widths(entries):
    shapes = [geometry(f) for f in entries]
    tree = sh.STRtree(shapes)
    report = {}
    fits = get("recovery-fit")
    for street in get("downtown"):
        key = street["id"]
        if key not in fits or not fits[key][-1]:
            continue
        line = sh.LineString([feet(pt) for pt in street["points"]])
        # The reviewed width is frozen alongside the 19 study. Fail on drift.
        width = WIDTHS[key[3:]]
        candidates = tree.query(line, predicate="dwithin", distance=65)
        close = sorted((line.distance(shapes[j]), entries[j]["id"], entries[j]["sheet"])
                       for j in candidates if line.distance(shapes[j]) < width / 2)
        assert all(c > 0 for c, _, _ in close)
        nearest, section, sheet = close[0]
        assert fits[key] == [len(candidates), round(nearest, 1), section, sheet, len(close)], key
        note, action = REVIEW[key[3:]]
        report[key] = dict(widthFt=width, clearanceFt=round(nearest, 2),
                           overlapFt=round(width / 2 - nearest, 2),
                           sections=[x[1] for x in close],
                           sheets=sorted({x[2] for x in close}, key=int),
                           note=note, next=action,
                           gapsFt=[round(c, 2) for c, _, _ in close])
    assert len(report) == len(REVIEW)
    return report


WIDTHS = dict(zip(REVIEW, [36,36,36,32,40,40,40,42,40,32,32,42,36,36,36,36,52,52], strict=True))

# SMU Foscue collection, 1945 USAAF, compiled 1946. D01 and D104 share
# a flight. The USAAF prints supply roof envelopes, not wall or curb surveys.
# Each set of controls uses a separate 2x viewing crop. Numbers are
# (view x, view y, local east ft, local south ft) at D444/D457 crossings.
# Do not extrapolate the solution to an entire mosaic.
CALIBRATION = {
    "lagoon": ("D01", (1900, 50), [
        (415,196,9857,-382), (265,242,9214,-179), (85,427,8494,605),
        (544,515,10397,931), (632,431,10742,579), (655,218,10883,-239),
        (747,136,11258,-604), (971,393,12172,456), (1017,611,12357,1294),
        (894,714,11882,1761), (886,480,11846,775), (1195,802,13110,2083)
    ], [(599,565,10615,1139), (681,479,10948,789), (533,675,10340,1601)]),
    "exposition": ("D104", (1880, 2220), [
        (16,554,8290,-2300), (62,625,8507,-2010), (309,653,9527,-1897),
        (234,720,9213,-1633), (211,795,9111,-1317), (281,898,9438,-862),
        (385,1021,9857,-382), (580,828,10649,-1196), (626,1048,10883,-239),
        (720,965,11258,-604), (636,627,10837,-2063), (848,700,11710,-1782)
    ], [(333,751,9637,-1501), (184,867,9005,-998), (792,912,11522,-861)]),
    "oak": ("D01", (125, 1000), [
        (167,371,-10488,10419), (276,436,-9931,10744), (390,496,-9352,11052),
        (502,437,-8768,10746), (615,373,-8208,10435), (829,438,-7088,10756),
        (613,499,-8205,11056), (275,555,-9934,11355), (609,796,-8202,12542),
        (721,795,-7614,12542), (501,795,-8762,12540), (831,770,-7082,12415)
    ], [(166,553,-10494,11352), (276,497,-9933,11049), (830,499,-7088,11061)])
}
# Derivatives in Dallas_1947_E6-E8_GIS.zip, evidence/. D02 and D03 are
# perspective views and never used as independent plan control.
IMAGES = {
    "D01": ("d01", "70022aed027efd724b55da8e74be53a4e8be51d55906fce6109c074088cfc933"),
    "D104": ("n29", "afa376594d7799e521cc31a40eef6da6b0af1e197aec0e89dffbe1fbfc2faa21"),
    "D02": ("D02", "5408e9e0d13a582d1daf4682a89604e1342226e6ed9b6fa046c393b95f2b4944"),
    "D03": ("D03", "698b2b9372fafde30009a3d1afa7a33b79ecb6ae25991ab984142fa2d898655d"),
}

def calibrate():
    matrices, register = {}, {}
    for key, (source, origin, fit, test) in CALIBRATION.items():
        def controls(rows):
            p = np.asarray(rows, dtype=float)
            return np.column_stack([p[:, :2], np.ones(len(p))]), p[:, 2:]
        p, q = controls(fit)
        matrix = np.linalg.lstsq(p, q, rcond=None)[0]
        def rms(rows):
            x, y = controls(rows)
            return round(float(np.sqrt(((x @ matrix - y)**2).sum() / len(x))), 1)
        assert max(rms(fit), rms(test)) < 30
        matrices[key] = matrix
        register[key] = dict(source=source, originPx=origin, scale=2, controls=fit,
                             checks=test, fitRmsFt=rms(fit), checkRmsFt=rms(test),
                             affine=matrix.round(8).tolist())
    return matrices, register

# Traced edges in the 2x review crops. Each record is a visible envelope.
# Segmentation, uses, height and 1947 survival are deliberately unresolved.
TRACE = {
    "exposition": [
        ("bowl", "Cotton Bowl · 1945 seating envelope", "Fair Park",
         [(916,912),(920,893),(936,873),(954,862),(973,859),(993,861),
          (1015,871),(1037,887),(1062,918),(1072,939),(1074,959),
          (1070,981),(1058,1000),(1042,1012),(1022,1017),(1000,1014),
          (976,1003),(955,987),(935,965),(921,941)],
         [(954,925),(960,910),(972,902),(986,903),(1001,912),(1027,941),
          (1032,953),(1028,969),(1016,978),(1001,978),(989,971),(964,944)]),
        ("exposition-a", "Exposition · north roof group", "West of the fairgrounds",
         [(504,612),(565,629),(551,676),(532,670),(536,652),(528,650),(523,666),(490,657)]),
        ("exposition-b", "Exposition · narrow roof", "West of the fairgrounds",
         [(585,634),(600,638),(588,683),(574,679)]),
        ("exposition-c", "Exposition · eastern roof", "West of the fairgrounds",
         [(606,640),(625,646),(618,674),(599,670)]),
        ("exposition-d", "Exposition · south roof group", "West of the fairgrounds",
         [(494,677),(525,686),(517,719),(485,710)]),
        ("exposition-e", "Exposition · south roof return", "West of the fairgrounds",
         [(531,687),(587,703),(583,714),(559,708),(555,725),(521,718)]),
        ("exposition-f", "Exposition · stepped roof", "Near Ash Lane",
         [(272,586),(309,596),(304,614),(286,609),(282,627),(259,620)]),
        ("exposition-g", "Exposition · light roof", "Near Ash Lane",
         [(321,610),(361,622),(353,642),(314,630)]),
        ("exposition-h", "Exposition · western roof", "Near Oak Lane",
         [(124,629),(147,648),(126,669),(105,649)]),
        ("esplanade-a", "Fair Park · east of the entrance", "Near the Esplanade",
         [(661,678),(677,682),(666,724),(648,719)]),
        ("esplanade-b", "Fair Park · long roof", "North of the Esplanade",
         [(706,784),(810,814),(805,832),(700,801)]),
        ("esplanade-c", "Fair Park · adjoining roof group", "North of the Esplanade",
         [(737,725),(801,745),(795,768),(731,751)]),
    ],
    "lagoon": [
        ("lagoon-west", "Fair Park · west lagoon roof", "West of the lagoon",
         [(805,192),(821,192),(820,236),(804,236)]),
        ("lagoon-south", "Fair Park · south lagoon roof", "South of the lagoon",
         [(850,271),(871,292),(864,300),(873,309),(866,317),(831,284),(840,276),(843,279)]),
        ("lagoon-east", "Fair Park · east lagoon roof", "East of the lagoon",
         [(988,178),(1019,200),(1008,216),(989,202),(979,211),(967,200)]),
        ("second-a", "Second Avenue · southwest roof group", "Near Grand Avenue",
         [(625,242),(650,216),(672,238),(649,263)]),
        ("second-b", "Second Avenue · adjoining roof", "Near Grand Avenue",
         [(654,215),(682,185),(702,205),(675,235)]),
        ("second-c", "Second Avenue · southern roof", "Northwest of Pennsylvania",
         [(820,363),(838,346),(852,359),(834,376)]),
        ("trunk", "South Trunk · light roof", "Near the railway",
         [(409,294),(438,269),(452,284),(424,309)]),
    ],
    "oak": [
        ("jefferson-a", "West Jefferson · north roof group", "West of Bishop",
         [(458,771),(495,770),(496,784),(460,785)]),
        ("jefferson-b", "West Jefferson · light roof", "Bishop to Madison",
         [(510,771),(542,772),(541,786),(510,785)]),
        ("jefferson-c", "West Jefferson · adjoining roof", "Bishop to Madison",
         [(568,772),(603,772),(603,786),(567,786)]),
        ("jefferson-d", "West Jefferson · stepped roof", "East of Madison",
         [(637,754),(673,757),(672,761),(656,761),(656,776),(637,776)]),
        ("jefferson-e", "West Jefferson · broad roof", "West of Zang",
         [(682,759),(712,759),(711,785),(682,785)]),
        ("jefferson-f", "West Jefferson · south roof group", "East of Madison",
         [(618,811),(685,811),(685,831),(644,831),(644,824),(618,824)]),
        ("jefferson-g", "West Jefferson · corner roof", "West of Beckley",
         [(760,760),(785,759),(784,776),(762,782)]),
    ],
}

HOLDS = {
    "second-a":"Roof candidate intersects Second Avenue at Grand. Check Sanborn or higher resolution.",
    "second-b":"Candidate at Grand may be a paved area rather than a roof. Check the fairground plan.",
    "exposition-d":"12 ft clearance from the Exposition centerline falls within registration uncertainty.",
    "exposition-h":"A 94 ft crossing with the Santa Fe rail study requires a local track and roof registration check.",
}

def envelopes(matrices):
    records = []
    for key, shapes in TRACE.items():
        src = CALIBRATION[key][0]
        for suffix, name, address, *parts in shapes:
            if suffix in HOLDS:
                continue
            rings = []
            for points in parts:
                ring = []
                for u, v in points:
                    x, y = [u,v,1] @ matrices[key]
                    ring.append([round(x*.3048/93684-96.7998,8),
                                 round(32.7776-y*.3048/110906,8)])
                rings.append(ring)
            note = ("Estimated from the 1945 aerial. " +
                    ("Open playing field retained. Eastern edge placement is less certain. "
                     if suffix == "bowl" else "Roof edges may combine adjacent structures. ") +
                    "Wall positions and survival to March 2, 1947 are unresolved.")
            records.append(dict(id=f"air-{src}-{suffix}", block=None,
                                sheet="07a" if src=="D104" else "11a",
                                district="oak-cliff" if key=="oak" else "fair-park",
                                name=name, address=address, source=src, confidence="inferred",
                                note=note, registration=key, rings=rings, shelter=False))
    return records


# Ordered intersections on 1945 → 1950 streets. GIS supplies point geometry
# and comparison keys only. Do not reproduce later channelization or ramps.
RUNS = [
    ("oak", "seventh", "West Seventh", "Van Buren to Beckley",
     [91658,150931,91646,91644,180128,180127,91773,150132,91772,91777],
     [(-10488,10419),(-9351,10425),(-8769,10420),(-8208,10435),(-7090,10434)]),
    ("oak", "eighth", "West Eighth", "Van Buren to Beckley",
     [92059,92058,92051,92045,92046,92041,92039],
     [(-10491,10739),(-9931,10744),(-9354,10745),(-8768,10746),(-8206,10751),(-7088,10756)]),
    ("oak", "melba", "Melba", "Van Buren to Beckley",
     [92240,92238,92234,184668,92231,92229,92227,92228],
     [(-10495,11047),(-9933,11049),(-9352,11052),(-8765,11053),(-8205,11056),(-7088,11061)]),
    ("oak", "ninth", "West Ninth", "Van Buren to Beckley",
     [92373,92369,92364,92007,92001,92006],
     [(-10494,11352),(-9934,11355),(-9350,11357),(-8765,11359),(-8205,11362),(-7086,11347)]),
    ("oak", "van-buren", "Van Buren", "West Seventh to West Ninth",
     [159502,92060,159612,92241,159610,92374],
     [(-10488,10419),(-10491,10739),(-10495,11047),(-10494,11352)]),
    ("oak", "llewellyn", "Llewellyn", "West Eighth to West Ninth",
     [159611,92239,159609,92370], [(-9931,10744),(-9933,11049),(-9934,11355)]),
    ("oak", "adams", "Adams", "West Seventh to West Ninth",
     [159506,92052,159613,92235,159587,92363],
     [(-9351,10425),(-9354,10745),(-9352,11052),(-9350,11357)]),
    ("oak", "bishop", "Bishop", "West Seventh to West Ninth",
     [159507,92043,159578,92232,159579,92362],
     [(-8769,10420),(-8768,10746),(-8765,11053),(-8765,11359)]),
    ("oak", "madison", "Madison", "West Seventh to West Ninth",
     [159509,92044,159577,92230,159576,92008],
     [(-8208,10435),(-8206,10751),(-8205,11056),(-8205,11362)]),
    ("oak", "beckley", "Beckley", "West Seventh to West Ninth",
     [155994,92034,155995,91731,155996,92334],
     [(-7090,10434),(-7088,10756),(-7088,11061),(-7086,11347)]),
    ("oak", "tenth", "West Tenth", "Van Buren to Beckley",
     [92592,92659,92410,92655,92652,92643,92641],
     [(-10498,11820),(-9937,11823),(-9349,11827),(-8764,11832),(-8204,11835),(-7617,11834),(-7086,11837)]),
    ("oak", "jefferson", "West Jefferson", "Adams to Beckley",
     [92709,93050,114924,114925,114926,116035,116037,116039,116042,116043,156000],
     [(-9348,12540),(-8762,12540),(-8202,12542),(-7614,12542),(-7430,12530),(-7220,12462),(-7082,12400)]),
    ("oak", "zang", "Zang", "West Eighth to West Jefferson",
     [92002,92003,92186,92187,92642,92645,92883,92884,111339,111340,116040,116041,159514,
      159515,159534,159536,159537,159539,159540,159541,159542],
     [(-7621,10755),(-7619,11059),(-7619,11365),(-7617,11834),(-7614,12542)]),
    ("oak", "adams-south", "Adams", "West Ninth to West Jefferson",
     [92395,159521,92548,159586,111336,159585,116034],
     [(-9350,11357),(-9349,11827),(-9346,12167),(-9348,12540)]),
    ("oak", "bishop-south", "Bishop", "West Ninth to West Jefferson",
     [92648,159520,92672,159558,92501,111337,116036],
     [(-8765,11359),(-8764,11832),(-8760,12169),(-8762,12540)]),
    ("oak", "madison-south", "Madison", "West Ninth to West Jefferson",
     [92651,159518,92665,159557,111338,159559,116038],
     [(-8205,11362),(-8204,11835),(-8206,12173),(-8202,12542)]),
    ("oak", "beckley-south", "Beckley", "West Ninth to West Jefferson",
     [92640,155997,174838,92880,157357,111341,116294],
     [(-7086,11347),(-7086,11837),(-7080,12179),(-7082,12400)]),
    ("exposition", "exposition", "Exposition", "First to the fairgrounds",
     [35132,183419,36094,36112,35116,36071,173999,59573,59574,59577,36015,36255,59593,59595],
     [(8290,-2300),(8482,-2228),(9151,-2015),(9527,-1897),(9744,-1831),(10352,-1641)]),
    ("exposition", "first", "First Avenue", "Oak Lane to Grand",
     [36440,36471,36203,36147,168889,36560,60825,175412,168137],
     [(9213,-1633),(9637,-1501),(9814,-1438),(10649,-1196),(10960,-906),(11258,-604)]),
    ("exposition", "second-west", "Second Avenue", "Oak Lane toward Parry",
     [36591,55475], [(9111,-1317),(9539,-1185),(10023,-1037)]),
    ("exposition", "ash", "Ash Lane", "First to Third",
     [36505,154954,36489,36520,154953], [(9637,-1501),(9539,-1185),(9438,-862)]),
    ("lagoon", "second", "Second Avenue", "Grand to Pennsylvania",
     [37159,165340,165339,37323,37598],
     [(10883,-239),(11164,82),(11469,392),(11846,775),(12102,1030),(12357,1294)]),
    ("lagoon", "grand", "Grand Avenue", "Second to First",
     [131662,169284], [(10883,-239),(11123,-472),(11258,-604)]),
    ("lagoon", "park-row", "Park Row", "South Trunk to the fairgrounds approach",
     [37529], [(10397,931),(10742,579)]),
    ("lagoon", "trezevant", "Trezevant", "South Trunk to the fairgrounds approach",
     [37565], [(10615,1139),(10948,789)]),
    ("lagoon", "trunk", "South Trunk", "Park Row to Trezevant",
     [37566], [(10397,931),(10615,1139)]),
]

def pilots():
    streets = []
    known = {q[0]:q for q in get("phase0")["roads"]+get("road-review")["extra"]}
    for zone, slug, name, location, objects, points in RUNS:
        group = "oak" if zone=="oak" else "fair"
        source = CALIBRATION[zone][0]
        plates = "7 and 11" if zone=="oak" else "8 and 9"
        earlier = f"{source} · 1945 " + ("sheet 11a" if source=="D01" else "sheet 07a")
        note = (f"1945 aerial and D301 sheets {plates} support the corridor. "
                "Centerline follows surviving crossings. Exact curbs, crossings and Sunday conditions remain open.")
        if slug=="second-west":
            note += " The last 53 ft at today's Parry split remain unresolved (D444 object 56233)."
        assert len({known[oid][2].removeprefix("N ").removeprefix("S ") for oid in objects}) == 1
        source_ids = [source, "D301"]
        for oid in objects:
            ref = "D457" if len(known[oid])==8 else "D444"
            if ref not in source_ids:
                source_ids.append(ref)
        streets.append(dict(id=f"{group}-{slug}", group="oak-cliff" if zone=="oak" else "fair-park",
                            name=name, location=location, sources=source_ids,
                            confidence="Inferred", earlier=earlier, note=note, detail=note,
                            points=points, objects=objects))
    return streets

def build(export, archive):
    # Protect the canonical survey from stale private exports and analytical
    # views from silently restoring a later mass on the same parcel.
    manifest = json.loads((export/"reports/manifest.json").read_bytes())
    survey = export/"model/survey"
    ledger = json.loads((survey/"Dallas_1947_Building_Survey_Ledger.json").read_bytes())
    reg = json.loads((survey/"registration.json").read_bytes())
    assert ledger["totals"] == manifest["count"]
    with zipfile.ZipFile(archive) as z:
        for name, expected in IMAGES.values():
            assert hashlib.sha256(z.read(f"evidence/{name}.jpg")).hexdigest() == expected
    primary, secondary = get("survey")["buildings"], get("accessories")
    records = {f["id"]:f for f in primary + secondary}
    assert len(records) == len(primary) + len(secondary)
    blocks = defaultdict(lambda: dict(shown=0, held=0, secondary=0, sheets=set()))
    sheets = defaultdict(lambda: dict(shown=0, held=0, secondary=0, blocks=set()))
    disposition = {"primary mass":"shown", "excluded":"excluded",
                   "withheld":"held", "predecessor envelope":"predecessor"}
    traced = []
    for f in manifest["features"]:
        if f["role"]!="P" and f["disposition"] not in ("accessory mass","open shelter"):
            continue
        r = records[f["id"]]
        assert r["block"]==f["block"] and r["sheet"]==f["sheet"]
        if f["role"] == "P":
            assert r["status"] == disposition[f["disposition"]], f["id"]
            bucket = "shown" if r["status"]=="shown" else "held"
        else:
            assert r["shelter"] == (f["disposition"]=="open shelter")
            bucket = "secondary"
        original = polygon(f,reg[manifest["transforms"][f["block"]]["gis"]])
        shape = sh.Polygon(r["rings"][0],r["rings"][1:])
        assert original.is_valid and shape.is_valid and shape.hausdorff_distance(original)<1e-7, f["id"]
        if bucket!="held":
            traced.append(r)
        block, sheet = blocks[r["block"]], sheets[r["sheet"]]
        block["sheets"].add(r["sheet"])
        sheet["blocks"].add(r["block"])
        for index in (block, sheet):
            index[bucket] += 1
    for r in blocks.values():
        r["sheets"] = sorted(r["sheets"],key=int)
    for r in sheets.values():
        r["blocks"] = sorted(r["blocks"])
    counts = Counter(r["status"] for r in primary)
    held = {r["id"]:r["status"] for r in primary if r["status"]!="shown"}
    assert len(traced)+len(held)==len(records)
    assert len(primary)==ledger["totals"]["primary_sections"]
    assert len(blocks)==ledger["totals"]["traced_blocks"]
    widths = audit_widths(traced)
    matrices, registration = calibrate()
    added, streets = envelopes(matrices), pilots()
    shapes = [geometry(f) for f in traced + added]
    tree = sh.STRtree(shapes)
    for i, record in enumerate(added, start=len(traced)):
        assert shapes[i].is_valid and shapes[i].area>0,record["id"]
        for j in tree.query(shapes[i],predicate="intersects"):
            assert j==i or shapes[j].intersection(shapes[i]).area < .01, record["id"]
        for street in streets:
            g=sh.LineString(street["points"])
            assert not shapes[i].intersects(g), (record["id"], street["id"])
    aerials = [
        dict(id="D01", date="1945", area="Fair Park and Oak Cliff", status="Local fits",
             note="Sheet 11a, compiled 1946. Shares a flight with D104. Only selected roof edges are legible."),
        dict(id="D104", date="1945", area="Exposition and Fair Park", status="Local fit",
             note="Sheet 07a, compiled 1946. Stadium near the edge of the fit. D01 overlaps the same flight."),
        dict(id="D02", date="1946", area="Downtown", status="Perspective only",
             note="Small skyline view. Individual ground positions cannot be measured from this view."),
        dict(id="D03", date="1947", area="Downtown", status="Perspective only",
             note="Haskins aerial. Month unknown. Use for context only."),
        dict(id="D07", date="1949", area="Dallas", status="Index needed",
             note="Municipal finding aid only. Confirm coverage and exposure dates before using any frames.")
    ]
    summary = dict(primary=len(primary), shown=counts["shown"], held=len(held),
                   disposition=dict(counts), blocks=len(blocks), sheets=len(sheets),
                   secondary=len(secondary), shelters=sum(f["shelter"] for f in secondary),
                   streetFlags=len(widths), conflicts=sum(len(w["sections"]) for w in widths.values()),
                   additional=len(added), pilotStreets=len(streets),
                   pilotObjects=len({oid for r in streets for oid in r["objects"]}))
    dump(ROOT/"structure-study.json",dict(summary=summary, widths=widths, sheets=sheets,
         blocks=blocks, suppressed=held, aerials=aerials, registration=registration,
         additional=added, streets=streets, aerialHolds=HOLDS))
    print(summary)
    print("Flight controls in feet", {k:(v["fitRmsFt"],v["checkRmsFt"]) for k,v in registration.items()})

if __name__=="__main__":
    build(*map(Path,sys.argv[1:]))
