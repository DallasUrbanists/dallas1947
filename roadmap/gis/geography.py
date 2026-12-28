"""Prototype 23. Generate the Game map's derived observations, without source scans.

Run python roadmap/gis/geography.py from the repository root (Python 3, Shapely).
The resource IDs resolve in the private research register. Local feet east and
south of the atlas origin, same projection as gis/build.py. Do not feed these
generalized observations into routing, service or construction progress.
"""
import json
import math
from pathlib import Path

from shapely.geometry import Point, Polygon, LineString

ROOT = Path(__file__).resolve().parents[1]
features = []


def read(picks, origin=(0, 0), step=1):
    values = list(map(float, picks.split()))
    assert values and len(values) % 2 == 0
    return [[round(origin[0] + step * x), round(origin[1] + step * y)]
            for x, y in zip(values[::2], values[1::2])]


def add(key, name, kind, shape, coords, refs, note, aliases=(), grade="unknown", probable=False):
    points = read(coords) if isinstance(coords, str) else coords
    features.append(dict(id="geo-" + key, name=name, kind=kind, shape=shape, points=points,
                         sources=refs.split(), note=note, aliases=list(aliases), grade=grade,
                         confidence="Probable" if probable else "Inferred"))


# D300, north sheet. Local reproduction at 18 feet per sample. D301 sheet 3
# carries a broad diagonal fold. Use D300 for the uninterrupted reservoir,
# keeping the 1950 generalization distinct from a measured 1947 water level.
add("white-rock", "White Rock Lake", "water", "polygon", read("""
    310 89 322 93 341 88 366 76 390 61 411 64 434 58 454 80 460 90
    430 110 413 129 398 164 382 190 377 211 381 227 398 237 430 247
    445 261 445 282 429 329 412 373 411 390 422 405 454 424 470 445
    476 474 480 519 486 541 498 550 512 549 526 539 558 530 586 511
    598 480 606 474 619 478 613 513 604 537 575 564 545 566 530 575
    518 594 492 592 474 597 462 614 457 637 461 658 477 671 493 681
    495 702 485 724 458 752 416 796 395 816 394 839 410 882 424 891
    416 913 388 941 363 950 335 958 314 968 308 979 314 958 338 935
    322 894 293 835 272 816 272 793 253 760 231 741 233 734 247 743
    268 760 282 762 293 754 299 724 284 700 269 647 259 631 244 644
    231 654 217 644 224 635 243 636 250 617 228 538 239 566 249 588
    262 599 279 598 299 578 325 550 335 519 332 503 320 494 289 482
    268 456 260 423 259 376 274 352 292 325 290 303 276 289 257 278
    248 259 252 241 272 210 280 189 275 169 257 143 256 126 269 116
    """, (16800, -30000), 18), "D300 D301 D325",
    "The reservoir predates 1947. Estimated shore from the 1950 vicinity north sheet, checked against city sheet 3. Water level and coves remain provisional.",
    ("White Rock Reservoir",), probable=True)

# D301 sheet 6. Terminate at the roadway. Do not make a cross-road connection.
add("bachman", "Bachman Lake", "water", "polygon", read("""
    143 608 165 578 203 550 246 546 295 533 321 527 355 526 368 517
    383 494 410 472 441 455 459 429 491 407 523 395 540 378 553 355
    583 338 608 321 639 311 662 333 634 347 607 371 593 394 586 419
    571 440 544 465 530 493 521 519 508 532 480 536 456 546 435 576
    417 614 403 646 393 657 365 673 326 676 286 686 270 700 264 735
    256 790 252 790 252 749 245 730 229 725 211 722 196 709 179 674
    164 652
    """, (-24000, -32400), 10), "D301 D300",
    "1950 sheet 6 shows the lake beside Love Field. The vicinity print is torn here. This estimate stops at the roadway on the east and the dam on the west.")
add("bachman-inlet", "Bachman Lake inlet", "water", "line", read("""
    683 315 711 306 732 305 759 312 771 313 796 309 821 320
    """, (-24000, -32400), 10), "D301",
    "1950 sheet 6, east of the Bachman Lake crossing. Only the narrow reach with printed banks is traced.")

# The 1934 municipal sheets and D300 show the same meandering valley.
# The grade or engineering of an intersection is never inferred from ink.
for key, picks, detail in [
    ("dam", "310 1006 315 1019 308 1032 313 1040 325 1050 331 1062 326 1074 327 1089 314 1108 307 1120 304 1151 308 1168",
     "Reach below Grand, south of the dam. The next stretch is faint."),
    ("tenison", "353 219 358 230 354 236 367 249 363 259 337 268 332 278 332 284 320 290 320 300",
     "Reach east of Tenison, above the corporate line."),
    ("tenison-s", "314 335 320 355 317 372 294 397 287 414",
     "Reach east of Tenison. No join under the highlighted municipal line.")
]:
    coords = read(picks, (16800, -30000), 18) if key == "dam" else read(picks, (16200, -12000), 17)
    add("creek-" + key, "White Rock Creek", "water", "line", coords, "D300 D290",
        "Vicinity north sheet. " + detail + " Earlier course on D290 sheets 9 and 15 is generalized.")

for key, picks, detail in [
    ("north", "373 66 363 85 364 109 374 130 370 138 360 139 353 135 345 140 350 163 346 191 348 205 328 234 326 244 333 249 347 244 351 273 360 299 361 312 350 332 352 342 363 348 372 360",
     "Above Forney."),
    ("central", "386 383 388 397 370 419 366 438 374 459 386 465 395 455 401 459 392 481 400 491 419 490 430 496 436 511 430 536 435 557 436 568",
     "Forney to the Pacific railroad approach."),
    ("south", "434 589 429 600 419 606 397 605 393 612 394 620 409 629 404 638 393 633 386 636 389 660 377 682 380 703 382 712 375 746",
     "Below the railway to the sheet fold."),
    ("parkdale", "363 766 361 779 366 789 363 804 352 823 360 840 352 847 333 854 326 869 332 878 344 882 347 898 333 910 335 931 344 939 345 966 354 984 358 997",
     "Parkdale reach, ending at the rail crossing.")
]:
    add("creek-" + key, "White Rock Creek", "water", "line",
        read(picks, (17400, -5400), 10), "D301 D300 D290",
        "1950 city sheet 9, checked against the vicinity print and 1934 valley, sheets 9 and 15. " + detail)

for key, picks in [
    ("north", "24 774 29 765 41 765 53 772 73 771 88 778 96 792 84 807 82 820 74 825 64 822 56 810 40 801 32 789"),
    ("south", "140 976 149 966 157 965 165 950 183 949 201 956 207 966 216 966 227 960 242 964 255 959 243 973 230 976 221 984 201 985 188 994 172 988 164 980 148 983")
]:
    add("parkdale-" + key, "Parkdale pond", "water", "polygon",
        read(picks, (17400, -5400), 10), "D301",
        "Unlabeled pond on 1950 sheet 9 west of White Rock Creek. Descriptive locator only. Check pre-1947 aerial coverage.")

# The mosaics carry only year-level observations.
# D01, 3000 px copy. Local scale from E Fifth at Crawford and Blaylock.
# Blaylock at Comal and Sabine provide checks on the vertical registration.
def cliff(picks):
    return read(picks, (-5216 - 725 * 10.5, 8290 - 976 * 10.5), 10.5)


add("lake-cliff-park", "Lake Cliff Park", "park", "polygon",
    cliff("582 969 582 908 630 850 719 837 719 969"), "D01 D290 D301 D444",
    "1945 aerial, west of Blaylock and north of Fifth. D290 sheet 11 and D301 sheet 8 name the park. The outline estimates the grounds, including the lake.",
    probable=True)
add("lake-cliff", "Lake Cliff", "water", "polygon", cliff("""
    599 903 607 892 626 887 634 882 634 873 648 860 663 855 671 849
    701 843 710 845 711 856 709 860 712 879 707 880 703 887 699 889
    700 897 686 896 692 909 688 916 699 924 708 923 718 956 718 965
    701 953 693 951 687 939 675 939 669 927 662 910 656 905 647 909
    640 910 639 927 632 928 624 922 621 902 612 901
    """), "D01 D290 D301 D444",
    "Visible water from the 1945 aerial, checked against sheets 11 and 8. Later print simplifies both lobes. This replaces the coarser LK-11-A rendering only.",
    ("Lake Cliff Park lake",), probable=True)

# D301 sheet 7 with local shift by Sylvan at Kidd Springs Drive.
def kidd(picks):
    return read(picks, (-10961 - 237 * 6, 8561 - 379 * 6), 6)


add("kidd-park", "Kidd Springs Park", "park", "polygon", kidd("""
    146 385 246 381 246 288 337 286 338 280 423 278 424 338 344 340
    346 451 150 461
    """), "D290 D301 D444",
    "Mapped grounds on sheet 7. The earlier hatch on D290 sheet 11 supports the location, but the full tract changed. Local tie at Sylvan and Kidd Springs Drive.",
    ("Kidd Springs",))
add("kidd-lake", "Kidd Springs lake", "water", "polygon", kidd("""
    276 308 280 298 288 294 307 292 321 297 332 305 338 316 332 337
    313 372 305 403 299 410 281 380 279 351
    """), "D301 D01 D444",
    "Approximate pond from sheet 7. Compare the water visible in the 1945 aerial north of Canty. The park supplies the descriptive label.")

# Fair Park shares the aerial control frames of the building audit.
def fair(picks, north=False):
    a, b, c, d, e, f = ((4.09357996, -.0938943364, .16026734, 4.26735010, 8139.72896, -4673.52896)
                         if north else (4.17764279, -.0170613272, -.00541053476, 4.05596069, 8128.37036, -1143.94380))
    return [[round(a*x+c*y+e), round(b*x+d*y+f)] for x, y in read(picks)]


add("fair-lagoon", "Fair Park lagoon", "water", "polygon", fair("""
    840 198 849 194 865 202 876 209 888 212 906 226 918 240 929 262
    932 290 929 300 920 301 903 290 899 279 887 264 875 251 853 246
    844 236 838 217
    """), "D01 D104",
    "Estimated water edge west of the stadium, visible on both 1945 mosaics. March water level unknown. The two reproductions do not establish an independent later date.")
add("fair-grounds", "Fair Park", "park", "point", fair("665 165"), "D01 D104 D290 D215 D301",
    "Texas State Fair Grounds on sheet 14. D01 and D104 show the 1945 complex. D301 sheets 8 and 9 corroborate its location. No retrospective perimeter.",
    ("Texas State Fair Grounds", "State Fair of Texas"), probable=True)
add("ferris", "Ferris Plaza", "park", "polygon",
    "-2234 378 -2012 324 -1957 552 -2179 606", "D01 D08 D275",
    "Estimate of the plaza between Wood, Young, Houston and Record from the 1945 aerial and sheet 47. The surveyed waiting station remains a separate building.",
    probable=True)

# Points are deliberately used where the perimeter or individual lots remain
# unresolved. Cemeteries describe land use, not recreation or public access.
for key, name, loc, refs, evidence, aliases in [
    ("city", "City Park", "3050 1390", "D290 D300 D301 D317",
     "D290 sheet 14 and the 1950 vicinity print identify the grounds. A fold crosses the park on sheet 8. The later museum boundary is excluded.", ("Old City Park", "Dallas Heritage Village")),
    ("reverchon", "Reverchon Park", "-4470 -8390", "D290 D300 D104",
     "The 1934 sheet 5 hatch, the 1945 aerial and the north vicinity label place the park beside the railway. Boundaries require a park plan.", ()),
    ("greenwood", "Greenwood Cemetery", "260 -8660", "D290 D300 D301",
     "Cemetery symbols on D290 sheet 8, named grounds on the vicinity print and D301 sheet 8. The point identifies the site only.", ()),
    ("oakland", "Oakland Cemetery", "12630 5520", "D290 D300",
     "Named north vicinity print and the cemetery symbols on D290 sheet 14 support the site. Parcel edges remain open.", ()),
    ("stevens", "Stevens Park", "-15600 6640", "D290 D301",
     "D290 sheets 10 and 11 show the greenspace. D301 sheet 7 identifies the park on each side of the winding drive. No golf course limits inferred.", ()),
    ("kiest", "Kiest Park", "-16820 24100", "D300",
     "1950 Dallas vicinity label south of Illinois. The bounding roads do not independently establish park limits in March 1947.", ()),
    ("tenison", "Tenison Memorial Golf Course", "19800 -6180", "D300 D290",
     "The vicinity map places the named course west of White Rock Creek. D290 sheet 9 provides earlier context. Course layout unresolved.", ("Tenison Park",)),
    ("grove-hill", "Grove Hill Cemetery", "23800 -3670", "D300",
     "Cemetery label east of White Rock Creek on the vicinity print. Corporate limits and cemetery ownership are separate questions.", ()),
    ("parkdale", "Parkdale Golf and Country Club", "22690 3540", "D301",
     "Sheet 9, east of the creek at the lower edge of the plate. Private grounds, March layout unresolved.", ()),
    ("exall", "Exall Park", "4550 -5670", "D300 D301",
     "The vicinity north print reads Exall Park. Sheet 8 places it by the Bryan frontage. Site locator only.", ()),
]:
    add(key, name, "park", "point", loc, refs, evidence, aliases)

# D290 re-reads and D301/D300 crossing checks. Lines represent only the
# location of a rail corridor, never a count of tracks, an interlocking,
# a service pattern or an entitlement to connect at an apparent intersection.
def rail(key, name, coords, refs, note, aliases=()):
    add(key, name, "rail", "line", coords, refs,
        note + " Estimated corridor. Track count and operation unresolved.", aliases)


rail("tp-west", "Texas & Pacific · west approach", """
    -16556 1203 -13746 1595 -13269 1642 -12888 1633 -12034 1518 -9044 631
    -7850 356 -5121 -277 -3757 -613 -3511 -675 -3265 -776 -3040 -915
    """, "D290 D300 D104 D95",
    "Sheet 11 shows the line over the floodway. The 1945 north mosaic and vicinity sheet support the approach to North Junction. End at the junction area.",
    ("T&P", "Texas and Pacific"))

rail("terminal-north", "Northwest rail approach", """
    -5417 -16797 -5716 -13722 -5896 -11698 -5887 -10860 -5803 -10044
    -5660 -9154 -5458 -8247 -5141 -7286 -4832 -6592 -4473 -6109
    -4055 -4980 -3622 -3395 -3477 -2467
    """, "D290 D104 D300 D301",
    "Earlier sheet 5. Compare the 1945 yard approach and the western pair of rail ticks west of Houston on 1950 sheet 8. End before the throat.",
    ("Victory Park", "North Junction"))

rail("katy-yard", "Dallas Yard approach", """
    -4473 -6109 -3620 -5052 -3361 -4699 -3156 -4268 -3046 -3833 -2983 -3074 -2916 -2200
    """, "D290 D104 D12 D98 D301",
    "Earlier sheet 5 and 1945 yard shape, checked against the eastern track ticks by Houston on sheet 8. The Katy yard and Union Terminal were distinct.",
    ("Katy", "MKT", "Victory Park", "American Airlines Center"))

rail("katy-bend", "Katy · Turtle Creek bend", """
    -4473 -6109 -4430 -6529 -4365 -6855 -4184 -7147 -3703 -7562
    -3257 -7901 -2564 -8266 -1834 -8652 -1631 -8849 -1524 -9062 -1401 -9371
    """, "D290 D104 D12",
    "Track alongside the park on earlier sheet 5 and north aerial. A separate trace starts on sheet 8. No interpolation over the join.",
    ("Katy Trail", "MKT", "Missouri Kansas Texas"))

rail("katy-north", "Katy · north approach", """
    -1198 -9381 -899 -10063 -541 -10842 -245 -11289 307 -11832 642 -12239
    861 -12687 1317 -13563 2131 -15139 2328 -15411 2801 -15877 3983 -16981
    """, "D290 D104",
    "Earlier sheet 8 follows the railway by the creek and through the northern grid. D104 shows the same broad alignment. Do not substitute the modern trail.",
    ("Katy Trail", "MKT", "Missouri Kansas Texas"))

rail("central-track", "Central Track · north", """
    5175 -16972 3345 -12941 2293 -10917 2113 -10391 2012 -9884 2026 -9259
    2255 -5974 2447 -3100 2522 -2709
    """, "D290 D12 D39 D43 D104 D312",
    "D290 sheet 8 and D104 predate the expressway. D43 puts the first track removal on March 3, after construction began at Hall. The trace does not imply uninterrupted service.",
    ("H&TC", "T&NO", "Southern Pacific", "Central Expressway", "Houston and Texas Central"))

# D01 terminal crop. Similarity from the centers at Houston and Record,
# Elm through Young. This tie is local. Do not extrapolate across the city.
def terminal(picks):
    return [[round(10.090617*x + .011401*y - 12242.624),
             round(-.011401*x + 10.090617*y - 1624.869)] for x, y in read(picks)]


rail("union", "Union Terminal · station approach", terminal("""
    913 62 916 84 917 108 920 132 925 151 938 172 948 197 957 222
    965 258 971 290 983 313 1003 331 1025 349 1069 376 1118 412 1171 456
    """), "D01 D08 D95 D159 D301",
    "D01, 1945, across the Triple Underpass and past the train sheds. D95 and D159 describe separate track groups. D301 sheet 8 supports the southern bend.",
    ("Union Station", "Dallas Union Terminal", "North Junction", "Union Terminal Company"))

rail("south-trunk", "South rail approach", read("""
    158 261 185 291 209 321 238 362 276 428 328 531 354 584 375 613
    409 653 446 686 482 715 535 752 634 816 756 892 850 956 909 994
    """, (-1200, 1800), 5), "D01 D290 D301",
    "Southern branch of the track group marked on sheet 8 south of Austin. Earlier sheet 14 and D01 show a fan. The throat is not joined to individual routes.")

rail("south-yard", "South freight corridor", read("""
    455 581 527 592 599 607 669 636 686 644 720 668 773 705 845 752 942 819 1039 884
    """, (-4800, -2400), 7), "D01 D290 D301 D12",
    "Read from the rail ticks south of Canton on sheet 8. Compare earlier sheet 14 and the industrial sidings on D01. No assignment to a specific switching lead.")

rail("santa-fe", "Santa Fe · Trinity crossing", """
    -3214 12311 -597 10605 997 9711 1686 9235 2236 8740 2610 8344 2786 8107
    3041 7534 3335 7040 4002 5952 4531 5062 5099 3956 6002 2670
    """, "D290 D01 D12 D115",
    "Earlier sheet 14 and the 1945 south mosaic show the bend and crossing. D12 p. 23 supports the corridor. The later D115 does not establish spur details.",
    ("GC&SF", "Gulf Colorado and Santa Fe"))

rail("santa-fe-east", "Santa Fe · East Dallas", read("""
    715 1255 808 1080 885 946 949 836 1016 747 1102 602 1179 464 1234 356 1288 258
    """, (1800, -4800), 6), "D301 D290 D104 D12",
    "Sheet 8 shows the line northwest of Fair Park. Earlier sheet 14 and the 1945 aerial support the diagonal. Omit unresolved continuations at the edges.",
    ("GC&SF", "Gulf Colorado and Santa Fe", "Santa Fe Trail"))

rail("beaumont", "Railroad south of Deep Ellum", read("""
    291 558 330 605 388 677 427 730 471 832 542 934 608 1036 674 1130 736 1234 778 1295
    """, (1800, -4800), 6), "D301 D104 D12",
    "Sheet 8 rail symbols east of Central at Canton continuing toward the yard. D12 identifies the T&NO presence. Do not infer a route through the crossing.",
    ("Central Track", "Beaumont line", "T&NO"))

# D104 Deep Ellum fit reuses the street pilot's local ten-intersection tie.
rail("tp-good", "Texas & Pacific · Deep Ellum", """
    2379 -2263 2953 -2511 3329 -2666 3769 -2731 4372 -2892 5155 -3150 5802 -3367
    6209 -3449 6522 -3458 6855 -3416 7292 -3289 7761 -3152
    """, "D104 D290 D301 D47 D12",
    "1945 northern mosaic near Good and the Gaston yard. The bend appears on 1934 and 1950 sheet 8. Crossings use independent evidence.",
    ("T&P", "Texas and Pacific", "Deep Elm"))

rail("tp-fair", "Texas & Pacific · Fair Park", fair("""
    63 476 178 505 326 542 477 586 617 633 731 665 884 709 1058 759
    1130 778 1246 797 1370 821 1490 849
    """, north=True), "D104 D114 D301 D290",
    "Northern 1945 image along the fairgrounds. Compare the East Grand station plan, earlier sheets 8 and 14 and the 1950 Pacific label. The western join needs a yard plan.",
    ("T&P", "Texas and Pacific", "Texas State Fair Grounds"))

rail("tp-east", "Texas & Pacific · east approach", """
    14410 -545 15430 -393 15950 -300 16840 -151 17540 13 18840 278
    19830 478 20730 449 21900 373 23200 221 24540 95
    """, "D301 D300 D290",
    "1950 sheet 9 eastward to the White Rock crossing. The track also appears on 1934 sheets 9 and 15. The western throat is left open.",
    ("Texas and Pacific", "T&P"))

rail("htc-east", "Houston & Texas Central · east belt", read("""
    355 66 337 147 319 228 300 306 283 394 251 546 244 588 225 670 215 729 212 747
    """, (17400, -5400), 10), "D301 D290 D12",
    "Houston and Texas Central lettering west of the creek on sheet 9. Compare the 1934 eastern approach and D12 belt line discussion. Junction grade open.",
    ("H&TC", "Southern Pacific", "Texas and New Orleans"))

rail("htc-south", "Houston & Texas Central · south of the fold", read("""
    202 773 193 809 166 872 140 929 114 989 82 1067 63 1114 49 1161
    """, (17400, -5400), 10), "D301 D290",
    "Printed approach south of the fold on city sheet 9 and earlier sheet 15. End at the reproduction edge.",
    ("H&TC", "East belt"))

add("triple", "Triple Underpass", "crossing", "point", terminal("925 151"), "D95 D62 D27 D01",
    "The rebuilt terminal tracks carried trains over Elm, Main and Commerce. The marker locates the structure. Portal widths and clearances remain open.",
    ("Dealey Plaza", "Elm", "Main", "Commerce"), "rail over road", True)
add("good", "Good Street underpass", "crossing", "point", "3769 -2731", "D104 D47 D405 D406 D08 D301",
    "North of Elm. The 1930 taking and later accounts support the underpass. Approximate T&P crossing on the 1945 aerial. No assignment to the disputed crossing inventory numbers.",
    ("Good Latimer", "Good-Latimer Expressway", "T&P"), "rail over road", True)
add("houston", "Houston Street Viaduct", "crossing", "point", terminal("1025 349"), "D01 D301 D290",
    "South approach to the terminal. The viaduct crosses the tracks on the 1945 aerial and both prints. No rail junction or clearance inferred.",
    ("Houston Viaduct",), "road over rail", True)


# Streetcar corridor centerlines. D08-derived street observations supply a
# local reference only. Never expand a schedule or modeled lane into rails.
def tram(name, nodes, refs, evidence, aliases):
    axes = {v["id"]: v["points"] for v in json.loads((ROOT / "downtown.json").read_text(encoding="utf-8"))}
    chain = nodes.split()
    points = []
    for start, end in zip(chain, chain[1:]):
        axis = axes[f"dt-{name.lower()}-{start}-{end}"]
        part = [[round((lon + 96.7998)*93684/.3048), round((32.7776-lat)*110906/.3048)]
                for lon, lat in axis]
        if points:
            assert points[-1] == part[0], name
            part = part[1:]
        points.extend(part)
    add("tram-" + name.lower(), name + " · streetcar corridor", "rail", "line",
        points, "D08 " + refs, evidence + " Street axis only. Track offsets, curves and Sunday service remain open.",
        aliases)


tram("Commerce", "record market", "D22 D35 D78",
     "Record to Market. A May 1946 photograph shows the turn south on Record. The 1942 and 1953 Seventh directions support that movement.",
     ("Seventh", "Commerce at Record"))
tram("Record", "young wood jackson commerce", "D22 D35 D78 D275",
     "Young to Commerce. The 1946 turning photograph and directions before and after 1947 support the corridor toward Ferris Plaza.",
     ("Jefferson Street", "Seventh", "Ferris Plaza"))
tram("Main", "austin lamar poydras martin murphy field exchangeplace akardn stone ervay",
     "D35 D78 D54 D20 D50",
     "Austin to Ervay. The 1947 Main views, the earlier reel and the later Akard photograph support rails. Both route keys show the Lamar turn.",
     ("Junius Heights", "Highland Park", "Main at Akard"))
tram("Lamar", "main elm pacific", "D35 D78",
     "Main to Pacific. The 1942 and 1953 keys agree on the Junius Heights approach to Main. These sources do not identify individual rails.",
     ("Junius Heights", "North Lamar"))
tram("Elm", "akardn stone", "D35 D81",
     "Akard to Stone. The earlier directions and the undated 1940s Trinity Heights image support the 1500 block. Exact year unresolved.",
     ("1500 Elm", "Trinity Heights", "Theater Row"))


def validate():
    assert len(features) == len({f["id"] for f in features})
    paths = set()
    for f in features:
        pts = f["points"]
        assert len(pts) == len(set(map(tuple, pts)))
        assert f["sources"] and all(r.startswith("D") and r[1:].isdigit() for r in f["sources"])
        assert all(math.isfinite(x) and abs(x) < 60000 for p in pts for x in p)
        if f["shape"] == "point":
            assert len(pts) == 1
        else:
            geom = (Polygon if f["shape"] == "polygon" else LineString)(pts)
            assert geom.is_valid and geom.is_simple and geom.length > 0, f["id"]
            assert geom.normalize().wkb not in paths
            paths.add(geom.normalize().wkb)
    parks = {f["id"]: Polygon(f["points"]) for f in features if f["shape"] == "polygon"}
    assert parks["geo-lake-cliff-park"].contains(parks["geo-lake-cliff"])
    assert parks["geo-kidd-park"].contains(parks["geo-kidd-lake"])
    for f in features:
        if f["kind"] == "crossing":
            assert any(LineString(r["points"]).distance(Point(f["points"][0])) < 1 for r in features if r["kind"] == "rail")


if __name__ == "__main__":
    validate()
    data = dict(features=features, supersedes=["LK-11-A"])
    (ROOT / "geo-study.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(len(features), "static observations checked")

