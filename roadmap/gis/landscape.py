"""Phase 0 water and open ground. Run from the canonical repository root.

    python -B roadmap/gis/landscape.py
    python -B roadmap/gis/landscape.py --check

D290 is the 1934 base of the 1940 enumeration map. D300 and D301 are
1950 Census vicinity and city prints. The latter two may share underlying
cartography. Their agreement helps read the symbols but does not supply
a second date. Never use these observations for permissions, navigation,
land ownership, construction credit or municipal limits.

Trace coordinates refer to viewports in atlas feet (east, south, ft per px).
D300 registered raster origin (-57344,-61216), 8 ft/px. D301 uses the
print_study.py mosaic with the registration.json plate warps, 6 ft/px.
For reproducible viewport picks, floor the origin to a source pixel before
resampling. Hand picks refer to the displayed print, including alignment
uncertainty. Keep this table append-only. Never join disjoint observations
or infer a grade from a cartographic crossing. No imagery is embedded.
"""
import argparse
from collections import Counter
import json
from pathlib import Path
from shapely.geometry import LineString, Polygon

ROOT = Path(__file__).resolve().parents[1]
ROWS = []


def add(name, kind, frame, picks, evidence):
    x, y, step = frame
    a = list(map(int, picks.split()))
    assert len(a) % 2 == 0 and a and "D30" in evidence
    pts = [[x+i*step, y+j*step] for i, j in zip(a[::2], a[1::2])]
    if kind == "park-point":
        assert len(pts) == 1
    elif kind == "stream":
        line = LineString(pts)
        assert line.is_simple and line.length > 0, name
    else:
        assert kind in {"park", "water"}
        poly = Polygon(pts)
        assert poly.is_valid and poly.area > 0, name
    assert len(set(map(tuple, pts))) == len(pts)
    ROWS.append([name, kind, pts, evidence])


# Park blocks whose extents are legible on the print. The earlier hatching
# is used for identification, not to project an undated modern parcel.
add("Moss Park", "park", (-25602, 9798, 9), "568 295 646 291 644 360 568 362",
    "D301 sheet 12, west of Hampton between Sunset and Alden. D290 sheet 10 shows the earlier park. Approximate block edge. Parcel limits are unresolved.")
add("Garrett Park", "park", (7104, -15040, 8), "146 606 199 555 214 571 213 617 179 649",
    "D300, named block on Garrett. D290 sheets 8 and 9 show the earlier hatch. Estimated southern portion of the park block. The northern reach is unresolved.")
add("Cole Park", "park", (-3360, -14560, 8), "632 294 671 212 705 230 668 310",
    "D300, named Cole Park block between Cole and McKinney. D301 sheet 4 gives a similar block outline. Verify the extent in 1947.")
add("Grauwyler Park", "park-point", (-19680, -21744, 6), "305 408",
    "D300, near Harry Hines and the Grapevine road. D301 shows a different block layout at the sheet 6 and 16 seam. Site only, with the extent unresolved.")

# Retain points where club grounds, recreation areas or burial grounds are
# named but the block pattern or extent is ambiguous. No claim of access.
for name, x, y, note in [
    ("Marsalis Park", -5420, 13650, "D300 and D301 sheet 11, near the bend by Clarendon. The D290 sheet 11 park hatch supports the location. No zoo or enclosure limits."),
    ("Randall Park", 14850, -8650, "D300, named space near the rail alignment, checked against the D290 sheet 9 park hatch. Exact extent open."),
    ("Lakewood Country Club", 15600, -12050, "D290 sheet 9 and D300 place the course near Gaston. No clubhouse, hole layout or playing rights inferred."),
    ("Bob-O-Links Golf Club", 15340, -18800, "D301 sheet 3 and D300, east of Abrams and south of Bob-O-Links Drive. Verify March 1947 operations and limits."),
    ("Cedar Crest", 1510, 20160, "D300 and D301 sheet 10 label the country club above Illinois. The point locates the golf grounds. The prints do not settle 1947 ownership or operating name."),
    ("Woodland Cemetery", 15100, 7830, "D300 and D301 sheet 9 near the railway. Cemetery use, distinct from nearby Oakland Cemetery. No recreation or access implied."),
    ("Lagow Park", 15000, 5600, "D300, named site southeast of Oakland Cemetery. D301 sheet 9 depicts street subdivisions here. Extent and March 1947 status unresolved."),
    ("Robert E. Lee Park", -1440, -10740, "D300, Robert E. Lee Park label beside the creek at the paper fold. Historical label only. Exact grounds unresolved.")
]:
    add(name, "park-point", (0, 0, 1), f"{x} {y}", note)

# Oak Cliff. Use descriptive locators when a channel is legible but the
# historical hydronym cannot be read. Leave road and rail crossings open.
for picks, location in [
    ("302 583 317 565 332 553 340 554 355 566 366 567 393 555 416 538 440 526 457 521 482 518 500 512 516 499 524 477 534 441", "West of the Colorado crossing."),
    ("539 416 551 402 548 377 565 366 568 359 560 345 538 322 531 307 532 295 541 286 552 285 583 299 597 300 604 295 619 273 629 266 655 261 670 252 747 250", "North of Colorado toward Edgefield."),
    ("767 249 790 238 818 217 851 189", "Northeastern reach below Edgefield.")
]:
    add("Stevens Park stream", "stream", (-19680, 3800, 8), picks,
        "D300, checked against D301 sheet 7 by the park. " + location + " Descriptive locator. Name and grade unresolved.")

for picks, location in [
    ("345 416 365 377 375 360 405 334 429 319 445 304 455 270 466 260 501 239 526 217", "Northwest side of Clarendon within the park."),
    ("576 230 592 233 613 230 640 224 661 211 682 205 696 193", "East of the park crossing, below Colorado."),
    ("282 521 300 519 324 511 345 491 365 470 364 457 355 432", "Near Thomas Hill. The rail crossing is left open."),
    ("205 501 226 509 267 517", "Short stretch west of the road crossing."),
    ("12 463 46 457 78 464 104 486 151 511 164 514 184 505", "Western reach near the railroad.")
]:
    add("Marsalis Park drainage", "stream", (-10800, 10800, 12), picks,
        "D300. " + location + " Descriptive locator only. Channel engineering and the 1947 bank line are unresolved.")

# White Rock Creek above the reservoir. Match printed bends, retaining
# road cuts, rail cuts and the edge of the reservoir as separate evidence.
for picks, location in [
    ("381 4 396 33 411 43 433 52 452 68 461 83 482 126 515 167", "North of the road crossing."),
    ("525 178 542 199 565 220 578 237 597 283 617 314 622 332 620 347 608 369 600 392 603 407 612 417 631 419 639 426 640 449 647 461", "At the two tributary mouths."),
    ("654 473 662 492 690 518 700 531 715 580 724 591 742 596 763 595 771 601 778 623 786 633 796 638", "Toward the railway.")
]:
    add("White Rock Creek", "stream", (6720, -43440, 14), picks,
        "D300, labeled White Rock Creek above the lake. " + location + " Channel position estimated. No crossing grade inferred.")
for picks in [
    "86 446 98 447 100 461 100 489 106 496 119 503 124 511 142 521 146 546 158 557 169 564 180 577 183 600 193 611 222 641 226 653 235 655 252 641 260 640 260 648 256 669 259 678 264 680",
    "276 684 293 685 302 689 314 707 320 711 337 706 346 709 350 724 343 734 341 745 346 755 366 764 380 763 377 774 367 784 365 791 376 800 385 818 382 848 391 857 402 863 405 879"
]:
    add("White Rock Creek", "stream", (16800, -40800, 14), picks,
        "D300, meander above White Rock Lake. Stops short of the printed crossings. Verify the 1947 reservoir head.")

# Below Parkdale, the Census boundary is colored over the river. Trace only
# where bank or channel ink remains evident. The side loop is ambiguous.
add("White Rock Creek", "stream", (8496, 2496, 14), """
    875 182 882 194 876 201 862 204 860 214 869 238 866 248 854 253
    839 254 832 259 839 287 826 314 823 328 828 351 824 361 816 367
    776 371 750 376 734 383 716 401
    """, "D300, named lower creek south of Parkdale. The secondary loop and railroad crossing are unresolved.")
add("White Rock Creek", "stream", (8496, 2496, 14), """
    705 428 688 471 685 500 676 523 684 545 686 566 702 582 698 606
    706 614 718 614 736 606 746 614 767 641 783 659 803 661 828 670
    849 670 873 652 890 656 912 642 923 644 931 655 932 669 919 696
    914 716 908 736 899 761 905 789 898 818 906 869
    """, "D300, lower White Rock Creek south of the railroad. Census ink partly obscures the banks. Centerline inferred.")

# The lower creek and river share a confluence vertex picked from D300.
# Shared vertices are image observations, not routing or access records.
add("White Rock Creek", "stream", (0, 0, 1), """
    21180 14662 21100 14900 20940 15140 20825 15500 20790 15680
    20695 15900 20520 16160 20440 16380 20410 16640 20340 16920
    20380 17280 20270 17640 20040 18240 19980 18500 19815 18580
    19880 18760 19750 18900 19700 19080 19600 19220 19392 19872
    """, "D300, lower White Rock Creek between the Mathewson tract and its printed mouth at the Trinity. Census overprint affects position.")
add("Trinity River", "stream", (0, 0, 1), """
    10640 15304 11240 16024 11528 16544 11920 17424 11944 17584
    11888 17704 11720 17808 11032 17936 10912 18000 10872 18104
    10888 18240 10968 18376 11120 18464 11496 18520 13460 18472
    13640 18488 13840 18592 14088 18832 14400 19080 14640 19190
    14990 19300 15170 19430 15590 20010 15700 20100 15930 20160
    16290 20120 16700 20020 17780 20040 18450 19940 18900 19850
    19120 19820 19392 19872
    """, "D300, below South Dallas to White Rock Creek. Near the north end D290 sheet 14 and D300 diverge by over 1,000 ft. The upstream join remains open pending independent control.")
add("Trinity River", "stream", (0, 0, 1), """
    19392 19872 19760 20056 19980 20280 20180 20590 20280 20990
    20310 21380 20220 21810 20060 22400 19790 23000 19110 24210
    18984 24560 18940 24940 18985 25345 19245 25860 19490 26400
    19650 26960 19680 27300 19690 28100 19770 28320 20040 28540
    20240 28600 20540 28600 20860 28740 21370 28980 22020 28930
    22260 29000 22520 29150 22770 29400 23050 29560 23640 29680 24640 29690
    """, "D300, Trinity River below the White Rock Creek confluence past the club lake. The Census boundary color obscures part of the river. Width and bank detail unresolved.")
add("Trinity Rod and Gun Club Lake", "water", (14560, 24560, 8), """
    483 319 490 301 504 285 519 284 536 291 552 309 580 360 600 405
    605 451 615 471 635 495 646 521 651 538 663 550 750 592 813 628
    870 662 911 695 943 711 956 727 961 748 957 779 945 799 933 810
    907 814 884 811 853 798 831 778 806 751 771 742 720 720 690 716
    653 694 606 654 552 588 534 555 530 530 522 519 499 511 480 493
    476 470 481 420 471 414 485 399 488 381
    """, "D300, named lake beside the Trinity southeast of Fruitdale. Approximate shoreline. No membership, access or measured water level implied.")

# Five Mile Creek. Follow visible curves separately, especially on the
# two sides of Polk, US 67 and the railway near Lisbon.
for picks, location in [
    ("393 741 421 750 443 770 453 778 484 784 499 792 511 811 522 822 545 829 561 823 570 825 585 854 596 865 615 866 620 879 638 889 638 900 660 914 681 924 686 951 691 958 714 969 726 991 744 1006", "East of Hampton."),
    ("751 1015 770 1036 780 1040 793 1037 799 1056 817 1059 824 1057", "Between the highway and Polk.")
]:
    add("Five Mile Creek", "stream", (-22800, 17880, 12), picks,
        "D300 and the corresponding meander on D301 sheet 14. " + location + " The 1947 course and crossing structures remain estimates.")
for picks in [
    "41 145 54 138 70 141 79 133 86 145 95 150 101 169 117 177 120 194 137 190 153 209 179 223 197 229 208 243 223 248 240 261 265 257 284 261 292 274 320 286 351 292",
    "362 293 393 292 410 290 420 277 427 276 435 269 442 270 449 280 480 290 482 277 496 274 505 278 513 285",
    "526 290 541 293 555 306 565 320 577 322 597 310 609 314 634 349 656 355 674 373 687 364 701 381 725 395 741 393 754 384 758 386"
]:
    add("Five Mile Creek", "stream", (-13392, 28224, 16), picks,
        "D300, Five Mile Creek above the southern corporate line. Estimated from visible bends near Lisbon. Crossing details open.")
add("Five Mile Creek tributary", "stream", (-22800, 17880, 12), """
    466 1070 473 1039 471 1022 461 1002 457 984 461 964 483 925 497 901
    481 862 485 850 493 851 504 862 510 857 509 841 515 836 527 856
    537 856 545 829
    """, "D300 and D301 sheet 14. Winding branch south of the Kiest Park area. Descriptive label, seasonal flow unknown.")
add("Five Mile Creek tributary", "stream", (0, 0, 1), """
    -12256 28768 -12424 29064 -12408 29168 -12272 29360 -12296 29632
    -12288 29688 -12128 29832 -12032 30104 -12128 30352
    """, "D300, branch below the highway east of Polk, also drawn on D301 sheet 11. Descriptive label only.")
add("Five Mile Creek tributary", "stream", (-13392, 28224, 16), """
    151 537 164 526 204 519 232 509 245 499 260 472 285 454 309 435 331 427 339 413 353 410
    """, "D300, tributary west of Polk. Only the printed bends north of the precinct line. No access or flows inferred.")
add("Five Mile Creek tributary", "stream", (-13392, 28224, 16), """
    363 408 371 403 372 389 390 348 407 320 418 299 428 290 427 276
    """, "D300, tributary east of Polk. Descriptive name. No culvert or grade implied.")

# Northwest approaches. The D300 fold obscures part of the river. Use the
# visible banks of D301 instead, with the crossings kept independent.
add("Bachman Lake inlet", "stream", (-24480, -30480, 12), """
    724 105 740 111 768 116 790 113 817 97 838 92 856 97 879 105 902 117 917 116 940 111 963 134 983 127
    """, "D301 sheet 6, upper bend below Cochran Chapel Road. Descriptive locator, not a verified historical name.")
add("Bachman Lake drainage", "stream", (-27360, -34080, 10), """
    464 875 437 880 425 891 397 902
    """, "D301 sheet 6, narrow reach west of the dam. Connection under the road unresolved.")
add("Bachman Lake drainage", "stream", (-27360, -34080, 10), """
    376 915 351 915 333 920 314 899 302 897 289 904 282 928 248 953
    240 944 235 919 228 921 220 945 199 951 195 939 182 950
    """, "D301 sheet 6, west of the road crossing. Descriptive locator. Stop at the edge of the print.")
for picks, location in [
    ("158 560 180 568 213 587 232 604 253 633 265 662 273 692 271 735 251 784 222 849 213 890 222 931 246 962 284 978 341 991 374 1015", "Approach above the Grapevine road."),
    ("390 1042 410 1072 427 1107", "Short bend below the Grapevine road.")
]:
    add("Elm Fork of the Trinity River", "stream", (-24480, -30480, 12), picks,
        "D301 sheet 16, channel along the city limits by Love Field. " + location + " D300 places the Elm Fork here. No levee or legal boundary implied.")
add("Elm Fork of the Trinity River", "stream", (-22080, -22752, 12), """
    239 468 246 489 244 510 242 533 243 547 254 566 271 587 276 606
    270 616 259 617 219 600 201 604 176 614 158 633 151 653 156 677
    176 693 206 702 238 717 269 710 301 702 338 686 360 680 374 683 389 697 393 714
    """, "D301 sheet 16, meander north of the crossing road. Uses the printed banks where the D300 fold hides the channel.")
add("Elm Fork of the Trinity River", "stream", (-22800, -16752, 12), """
    453 236 458 263 454 280 438 290 407 295 358 294 345 300 335 326
    333 349 342 371 362 387 412 405 464 424 484 437 503 459 508 478
    """, "D301 sheet 16 with D300 Elm Fork label, from below the crossing to the plate edge. No inferred join to the abandoned course.")
for picks, location in [
    ("400 5 397 87", "Above the county road."),
    ("397 108 392 157 382 196 367 233 344 271", "Toward Grauwyler."),
    ("334 285 261 374 210 432 157 482 96 538 47 586 28 611 18 641 17 668", "Toward the southern road crossing."),
    ("16 688 14 769 18 798 35 845 71 918", "Between the two southern crossings."),
    ("78 926 109 991 130 1023 153 1053 183 1077 211 1086 327 1090 503 1099 717 1110 838 1119", "East to the paper fold.")
]:
    add("Trinity River diversion channel", "stream", (-33120, -22680, 14), picks,
        "D300, northwest diversion channel between the levees. " + location + " Centerline only. No join across damaged print.")

for picks in [
    "290 36 289 49 304 67 306 75 300 86 288 93 282 119 272 136 254 149",
    "239 165 228 197 226 218 229 252 242 296"
]:
    add("Five Mile Creek tributary", "stream", (-14208, 26240, 8), picks,
        "D300, winding branch between the park area and the highway. Visible reaches only. Name unresolved.")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Compare to the committed JSON without writing.")
    args = parser.parse_args()
    previous = json.loads((ROOT / "geo-study.json").read_bytes())
    assert not ({r[0] for r in ROWS if r[1] in {"park", "park-point"}}
                & {f["name"] for f in previous["features"] if f["kind"] == "park"})
    assert len({tuple(map(tuple, r[2])) for r in ROWS}) == len(ROWS)
    confluence = [19392, 19872]
    assert sum(confluence in r[2] for r in ROWS) == 3
    channels = [LineString(r[2]) for r in ROWS if r[1] == "stream"]
    for i, a in enumerate(channels):
        for b in channels[:i]:
            if a.intersects(b):
                hit = a.intersection(b)
                assert hit.geom_type == "Point" and hit.coords[0] in a.coords and hit.coords[0] in b.coords, hit
    target = ROOT / "landscape.json"
    data = (json.dumps(ROWS, ensure_ascii=False, separators=(",", ":")) + "\n").encode()
    if args.check:
        assert json.loads(target.read_bytes()) == ROWS
    else:
        target.write_bytes(data)
    feet = sum(LineString(r[2]).length for r in ROWS if r[1] == "stream")
    print(len(ROWS), "records", dict(Counter(r[1] for r in ROWS)), round(feet/5280, 2), "mi of traced channels")


if __name__ == "__main__":
    main()

