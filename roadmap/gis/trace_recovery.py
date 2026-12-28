"""Hand readings for the March 1947 street study. Run from repo root.
python roadmap/gis/trace_recovery.py [--check] [--audit PRIVATE_DIRECTORY]

Each adjoining vertex is read from paired block faces, never extended to
meet its nearest modern line. D301 sheet 8 is viewed on the registration.json
mesh (see print_study.py) with the D290 Public Works mosaic and the existing
survey used to check displacement. In the east, the earlier sheet edge clips
the north of Deep Ellum. D444 and D457 are coordinate ties only. All coordinates
are local whole feet east and south, aligned to existing anchors where supported.
Do not infer grade, access, widths or daily service from a plan crossing.
"""
import csv
import json
from pathlib import Path
import argparse

import numpy as np
import shapely as sh

ROOT = Path(__file__).resolve().parents[1]

def load(key):
    return json.loads((ROOT / (key + '.json')).read_bytes())


def traces():
    paths = []

    def add(key, name, locator, finding, coords, *, prior=None, replaces=(), refs=()):
        sources = ['D301']
        if prior:
            sources.append('D290')
        if key in {'elm-east','main-east','commerce-east'}:
            sources.append('D104')
            finding += ' The 1945 aerial D104 also shows this corridor.'
        points = [list(map(int, p.split())) for p in coords.split(',')]
        record = dict(id='trace-' + key, group=group, name=name, location=locator,
                      earlier='D290 · sheet ' + str(prior) if prior else '',
                      sheet=8, confidence='inferred', detail=finding, points=points,
                      refs=sources + list(refs))
        if replaces:
            record['supersedes'] = list(replaces)
        paths.append(record)

    group = 'east'
    # Deep Ellum. D301, ED 234 and east, blocks 4–18, 51–65.
    # Preserve direct ties to the P17 Elm/Main/Commerce paths. Read through
    # street widths, never through block interiors on the old engraving.
    add('elm-east', 'Elm', 'Good to Second · blocks 10, 52–56',
        'The three through streets continue east from the Good approach. Elm follows the printed frontages past Crowdus and Walton. D457 provides current intersection ties.',
        '4039 -2349,4081 -2360,4623 -2490,4971 -2577,5390 -2666,5836 -2773,6359 -2897,6669 -2974,6777 -3000,7227 -3104',
        prior=14, refs=['D457'])
    add('main-east', 'Main', 'Good to Second · blocks 51–65',
        'The earlier and later grids agree on a middle street between Elm and Commerce. Replaces the coarse unnamed Main reference through these blocks. D444 supplies intersection ties.',
        '4086 -2084,4137 -2093,4811 -2256,5039 -2309,5420 -2396,5902 -2507,6426 -2635,6760 -2716,6996 -2774,7290 -2847',
        prior=14, replaces=['R14-013'], refs=['D444'])
    add('commerce-east', 'Commerce', 'Good to Second · blocks 12–18, 58–65',
        'The southern frontage bends near Exposition. Stop before the changing angle. D457 supplies intersection ties.',
        '4189 -1818,4648 -1932,4877 -1990,5096 -2042,5481 -2132,5965 -2241,6513 -2357,6830 -2431,7232 -2528',
        prior=14, refs=['D457'])
    add('good', 'Good', 'Approach west of Live Oak to Commerce · blocks 12–13, 41–44, 50–51',
        'Good crossed the railway corridor before the later expressway. D08 sheets 22 and 36, D405 p. 1106 and D47 support the cut. Carrier identification differs in D406. A crossing here does not authorize a turn onto Miranda or rail access.',
        '2430 -4000,2580 -3890,2834 -3637,3035 -3414,3316 -3137,3442 -3020,3658 -2825,3880 -2638,4039 -2349,4086 -2084,4189 -1818',
        prior='8 and 14', replaces=['R8-195'], refs=['D08','D405','D47','D406','D104'])
    add('hawkins-south', 'Unnamed street', 'Pacific to Commerce · blocks 13–14, 49–50, 67–68',
        'The cross street west of Good survives in both prints. Its old alignment is distinct from the I-345 access lanes. Check the historical name and the crossing at Pacific.',
        '3245 -2530,3362 -2177,3430 -1921,3500 -1648', prior=14)
    add('short-66', 'Unnamed street', 'Main to Commerce · blocks 66–67',
        'The short opening between the two blocks ends at Main. No corresponding opening through block 50 on the later sheet.',
        '3780 -2008,3847 -1733', prior=14)
    add('monument', 'Monument', 'Elm to the rail approach · blocks 10–12',
        'The diagonal leaves Elm at Good. Stop at the printed edge before the railway. The D444 centerline helps locate the bend.',
        '4039 -2349,4224 -2600,4330 -2705,4410 -2785', prior=14, refs=['D444'])
    add('indiana', 'Indiana', 'Monument to Bopp · blocks 4–11',
        'Indiana runs north of Elm under the railway curve on the page. The earlier print covers only the western portion clearly.',
        '4330 -2705,4905 -2840,5316 -2935,5747 -2999,6298 -3147', prior=14)
    add('crowdus', 'Crowdus', 'Indiana to Commerce · blocks 9–10, 51–52, 63–65',
        'D301 labels Crowdus. The opposite frontage is recorded separately. D09 sheet 24 and D166 refer to railway evidence nearby and do not establish vehicle movements.',
        '4905 -2840,4971 -2577,5039 -2309,5096 -2042', prior=14, refs=['D09','D166'])
    add('oakland', 'Oakland', 'Indiana to Elm · blocks 6 and 9',
        'The Indiana and Elm block faces bound a short named connection. The earlier sheet edge is indistinct. No continuation across block 52 is assumed.',
        '5316 -2935,5390 -2666')
    add('walton', 'Walton', 'Indiana to Canton · blocks 5–6, 14–15, 53–54, 61–62',
        'The same crossing pattern appears south of the old sheet edge. Service and track rights across the southern blocks need separate review.',
        '5747 -2999,5836 -2773,5902 -2507,5965 -2241,6007 -2068', prior=14)
    add('bopp', 'Bopp', 'Indiana to Canton · blocks 4–5, 13–14, 54–55',
        'Bopp is the name printed on the Census sheet. The corresponding D444 location has the modern Hall name. Confirm when the name changed. Stop short of the rail crossing.',
        '6298 -3147,6359 -2897,6426 -2635,6513 -2357,6552 -2202', prior=14, refs=['D444'])
    add('south-65', 'Unnamed street', 'Main to Commerce · block 65',
        'A narrow north–south opening separates block 65 from the small adjoining mass. The Census does not resolve its name or access.',
        '4811 -2256,4877 -1990')
    add('south-63', 'Unnamed street', 'Main to Commerce · blocks 62–63',
        'A short opening near the eastern face of block 63. Neither block 52 nor the southern block face is crossed here.',
        '5420 -2396,5481 -2132', prior=14)
    add('south-59', 'Unnamed street', 'Main to Commerce · block 59',
        'Both prints show a narrow opening west of Exposition. The connection north of Main needs confirmation.',
        '6760 -2716,6830 -2431', prior=14)
    add('henry', 'Henry', 'Commerce to Canton · blocks 17–18',
        'The street crosses the curve of Canton. The transition toward the diagonal grid below Taylor needs separate review.',
        '4648 -1932,4687 -1759,4740 -1495', prior=14)
    add('canton-east', 'Canton', 'Blocks 18, 27–28 to blocks 12–17',
        'The older curving alignment south of Commerce carries the Canton label on the Census sheet. The eastern section occupies part of the modern Clover corridor. The opposite end toward Central remains open for crossing research.',
        '3620 -1480,3760 -1550,3930 -1590,4140 -1610,4330 -1640,4500 -1700,4687 -1759,5126 -1863,5523 -1955,6007 -2068,6552 -2202,6866 -2279,7170 -2344',
        prior=14, replaces=['R14-014'], refs=['D444'])
    add('taylor', 'Taylor', 'South of Canton · blocks 31–36',
        'Taylor is printed between two rows of shallow blocks. The western tie to the bent approach and the eastern turn toward the yards are unresolved.',
        '4740 -1495,5180 -1560,5580 -1650,6089 -1719', prior=14)
    add('south-17', 'Unnamed street', 'Commerce to St. Louis · blocks 16–17 and 31–34',
        'The print suggests a short offset from northern Crowdus. Use the street gap and leave the industrial track alignment unresolved.',
        '5096 -2042,5126 -1863,5180 -1560,5240 -1280', prior=14)
    add('south-16', 'Unnamed street', 'Commerce to St. Louis · blocks 15–16 and 34–36',
        'The approaches may differ slightly at Commerce. Stop at the printed junction north of the old yard.',
        '5481 -2132,5523 -1955,5580 -1650,5650 -1370', prior=14)
    add('south-15', 'Unnamed street', 'Canton to Taylor · blocks 14–15, 35',
        'The connection continues along the eastern side of block 35. No through route southeast of Taylor is assumed.',
        '6007 -2068,6089 -1719', prior=14)
    add('st-louis', 'St. Louis', 'Blocks 32–33 and 45',
        'The named way south of Taylor reaches the diagonal at the rail corridor. The trace is limited to the two central frontages.',
        '4910 -1195,5240 -1280,5650 -1370', prior=14)
    add('eureka', 'Eureka', 'Henry vicinity to Latimer approach · blocks 28–29',
        'The short diagonal south of the Canton bend is printed between blocks 28 and 29. The name comes from the later sheet.',
        '4290 -1150,4550 -1350,4740 -1495', prior=14)
    add('pacific-east', 'Pacific', 'Pearl to the approach north of block 14',
        'The printed southern edge continues past Preston toward Swiss. The old Central corridor interrupts legibility of the north edge. Railway and road alignment are separate.',
        '2213 -2199,2486 -2279,2698 -2340,2989 -2443,3245 -2530', prior=14, refs=['D444','D104'])
    add('preston-north', 'Preston', 'Elm to Pacific · blocks 15–16',
        'The existing Preston crossing continues one block to Pacific. A continuation beyond Pacific would require a separate check.',
        '2557 -1980,2486 -2279', prior=14, refs=['D104'])
    add('swiss', 'Swiss', 'Between blocks 41 and 119 toward Liberty',
        'Both prints support the diagonal through Hawkins and Good. The westernmost end disappears into the Census sheet fold and is left open.',
        '2790 -2630,3054 -2878,3316 -3137,3710 -3486,3984 -3719,4280 -3960', prior=8, refs=['D444'])
    add('hawkins-north', 'Hawkins', 'Live Oak to the former rail approach',
        'The northwest approach reaches Miranda. D405 identifies the Hawkins access. The bend toward Pacific and rail access still need checking.',
        '2591 -3356,2782 -3164,3054 -2878,3145 -2738,3174 -2539', prior=8, refs=['D405'])
    add('miranda', 'Miranda', 'Hawkins toward the Good cut · block 41',
        'The inset street is distinct from Swiss. D405 and D08 sheet 36 support a constraint at Good. Stop short of the cut without joining it.',
        '3145 -2738,3375 -2970', refs=['D405','D08'])
    add('florence', 'Florence', 'Hawkins to Cantegral · blocks 14, 39 and 117–120',
        'The printed gap between street faces crosses Good. This trace stops at the offset south of block 14.',
        '2782 -3164,3035 -3414,3410 -3785', prior=8)
    add('cantegral', 'Cantegral', 'Near Montezuma to Floyd · blocks 14, 39, 43',
        'The angled alignment runs through Swiss. The offset at Florence follows the block edges. Its northern end at the plate border is open.',
        '2949 -4257,3201 -3998,3410 -3785,3514 -3682,3710 -3486,3916 -3276', prior=8)
    add('texas', 'Texas', 'Live Oak to Floyd · blocks 15–16, 38–39 and 44–45',
        'The short cross street is labeled on the later map. No railway continuation is assumed.',
        '3476 -4269,3797 -3960,3984 -3719,4160 -3485', prior=8)
    add('floyd', 'Floyd', 'Cantegral to Liberty · blocks 44–45 and 61–63',
        'Street gap north of Gaston. The western approach to the cut remains open.',
        '3916 -3276,4160 -3485,4437 -3717', prior=8)

    group = 'north'
    # The older trace was named from the through street in the contemporary GIS.
    # The Census shows a distinct Cochran branch beside the triangular block.
    add('cochran-east', 'Cochran', 'Field to St. Paul · blocks 12–13',
        'The Census prints Cochran on this straight branch east of Field. McKinney turns north at the narrow block. The exact historical name change point needs a directory check.',
        '-1535 -3135,-1110 -3555,-836 -3810', prior=8, refs=['D104'])
    paths[-1]['replacePoints'] = dict(
        id='return-mckinney', location='Houston to Field · blocks 12–19',
        detail='Crosses the later Woodall Rodgers site through Lamar. The earlier study continued the name east onto the separately printed Cochran branch.',
        points=[[-2817,-2053],[-2603,-2110],[-2359,-2329],[-2033,-2648],[-1704,-2970],[-1535,-3135]])
    add('mckinney-north', 'McKinney', 'Field to Pearl · blocks 12, 11, 4 and 36',
        'The 1945 aerial shows the northern bend between the street grids. The exact turn at Field and the name transition remain estimated.',
        '-1535 -3135,-1480 -3330,-1357 -4026,-1293 -4267,-1156 -4778,-1069 -5088,-947 -5540',
        prior=8, refs=['D104','D444'])
    add('ross', 'Ross', 'Houston to Hawkins · blocks 35–37, 50–52, 54–57, 87–88',
        'The alignment changes direction at Lamar, then crosses Field and the triangular Akard junction. The footprint of later downtown ramps is excluded.',
        '-2697 -1265,-2414 -1339,-2130 -1415,-1920 -1455,-1676 -1565,-1317 -1916,-836 -2397,-519 -2709,-362 -2866,-122 -3097,173 -3389,446 -3665,619 -3839,813 -4028,1090 -4300,1384 -4590',
        prior=8, refs=['D457','D104'])
    add('jacinto', 'San Jacinto', 'Lamar to Hawkins · blocks 50, 51, 55, 56, 59 and 60',
        'The streets on opposite sides of the triangular blocks follow different angles. The short west end stops at Lamar.',
        '-1575 -1373,-1198 -1688,-681 -2195,-289 -2584,-185 -2694,64 -2910,464 -3099,752 -3375,923 -3547,1231 -3853,1382 -4008,1677 -4298',
        prior=8, refs=['D444'])
    add('akard', 'Akard', 'Pacific north toward McKinney · blocks 10, 13, 28, 52, 53 and 67',
        'The street turns at Ross. The printed path north of Munger traverses the later freeway site.',
        '-48 -1624,-125 -1909,-199 -2201,-289 -2584,-362 -2866,-795 -3354,-1110 -3555,-1357 -4026', prior=8)
    add('ervay', 'Ervay', 'Pacific to Ross · blocks 54, 61, 70–72, 77 and 79',
        'Diagonal connection between the two grids. The acute angle at Akard is printed on both maps.',
        '687 -1809,466 -2031,254 -2245,51 -2450,-185 -2694,-362 -2866', prior=8)
    add('paul', 'St. Paul', 'Pacific to McKinney · blocks 9–11, 28–29, 54–55 and 80–81',
        'Follow the continuous diagonal through Ross to the northwest side of the present Woodall Rodgers corridor.',
        '1130 -1920,692 -2264,504 -2458,64 -2910,-122 -3097,-589 -3564,-836 -3810,-1293 -4267', prior=8)
    add('harwood', 'Harwood', 'Pacific to McKinney · blocks 7–9, 30, 56, 59 and 75',
        'Cross street running through the later freeway footprint. The trace stops at the McKinney junction on the outer side.',
        '1600 -2038,1389 -2203,984 -2578,833 -2720,464 -3099,173 -3389,-131 -3683,-1156 -4778', prior=8)
    add('olive', 'Olive', 'Pacific to McKinney · blocks 6–7, 30–32 and 81–82',
        'The northern part crossed the later freeway site. Width and direction of travel are unverified.',
        '1899 -2117,1628 -2438,1224 -2877,1116 -3009,752 -3375,446 -3665,83 -3894,-1069 -5088', prior=8)
    add('pearl', 'Pearl', 'Pacific to McKinney · blocks 57–58, 73, 82–84 and 104',
        'The older diagonal approaches Pacific south of Live Oak. Follow the printed crossings through Ross and the northern grid rather than the divided modern lanes.',
        '2213 -2199,1805 -2613,1440 -3035,1287 -3155,923 -3547,619 -3839,315 -4124,98 -4434,-947 -5540', prior=8)
    add('live-oak', 'Live Oak', 'Pacific to Texas · blocks 81–86 and 104–105',
        'The two prints and D104 support the diagonal through the former Central corridor. The rail crossing and joint across the sheet fold are estimated.',
        '1130 -1920,1389 -2203,1628 -2438,1805 -2613,2240 -3015,2591 -3356,2834 -3637,3201 -3998,3476 -4269',
        prior=8, refs=['D104'])
    add('bryan', 'Bryan', 'Pacific to Hawkins · blocks 75–77, 79 and 81–83',
        'The acute western end reaches Pacific between Akard and Ervay. The eastern branch stops before the old rail crossing.',
        '47 -1648,466 -2031,692 -2264,984 -2578,1224 -2877,1440 -3035,1729 -3363,1874 -3506,2181 -3716', prior=8)
    add('federal', 'Federal', 'Field to Pearl · blocks 67–68, 70–72 and 74–75',
        'The angled link east of Akard follows the block frontages north of Bryan. An offset at Akard may require refinement.',
        '-537 -1699,-125 -1909,35 -2027,254 -2245,504 -2458,833 -2720,1116 -3009,1287 -3155', prior=8)
    add('patterson', 'Patterson', 'Field to Ervay · blocks 63, 66 and 68',
        'North edge of the narrow printed blocks between Federal and San Jacinto. The edge at the triangular junction needs a parcel check.',
        '-563 -1840,-199 -2201,-155 -2242,51 -2450', prior=8)
    add('bullington', 'Bullington', 'Patterson to Federal · block 69',
        'The short diagonal is independently visible between the two streets. No southward continuation is assumed.',
        '-155 -2242,35 -2027', prior=8)
    add('freeman', 'Freeman', 'Munger to Ross · blocks 27–28 and 35',
        'The short diagonal between the two avenues is labeled. The exact place of the narrow cross lane remains open.',
        '-979 -3178,-519 -2709', prior=8)
    add('munger-east', 'Munger', 'Akard to St. Paul · blocks 10 and 28',
        'Continue from the Akard tie to the junction with St. Paul. The section east of St. Paul is omitted pending a check of the angled block face.',
        '-795 -3354,-589 -3564', prior=8)
    add('corbin-west', 'Corbin', 'Record to Griffin vicinity · blocks 21, 23–24 and 40–44',
        'Follow the earlier alignment through Lamar and Laws to the western end of the previously drawn reach.',
        '-2478 -1598,-2204 -1709,-1986 -1912,-1828 -2071,-1630 -2220', prior=8)
    add('laws', 'Laws', 'Hord to the viaduct approach · blocks 18, 23–24 and 61–62',
        'Cross the diagonal through the future freeway footprint and stop at the northwestern block face. The street name needs period confirmation.',
        '-1671 -1902,-1828 -2071,-1986 -2247,-2198 -2480,-2307 -2723', prior=8)
    add('hord', 'Hord', 'Lamar to Field · blocks 37, 39 and 42',
        'A back street between the Ross and Corbin block faces. The printed western bend is approximate.',
        '-1834 -1738,-1671 -1902,-1501 -2067,-985 -2559', prior=8)
    add('griffin-north', 'Unnamed street', 'Hord to the approach north of McKinney · blocks 24, 25 and 62',
        'The paired block faces run toward the viaduct. Verify the street name and its northwestern terminus separately.',
        '-1501 -2067,-1630 -2220,-1816 -2408,-2033 -2648,-2197 -2827', prior=8)
    group = 'south'
    # The D301 fold cuts across the east end. Respect the irregular boundary
    # of City Park and stop at the surveyed street faces before the rail yards.
    add('cadiz', 'Cadiz', 'Lamar approach to Harwood · blocks 30–32, 35–36 and 44–46',
        'A continuous diagonal through Akard, Browder and Ervay predates the I-30 interchange. D01 shows the earlier grid. The western rail crossing is open for review.',
        '79 2563,270 2220,486 1976,775 1705,1125 1370,1381 1128,1708 809,2030 492,2333 192,2525 -186',
        prior=14, replaces=['R14-035'], refs=['D01','D444'])
    add('corsicana', 'Corsicana', 'Blocks 45–53 between Cadiz and St. Louis',
        'The paired frontages continue across the later interstate site. A possible shift at Browder needs verification. End at Park Avenue.',
        '1310 1590,1595 1340,1943 1046,2263 728,2562 424',
        prior=14, replaces=['R14-036'], refs=['D01','D444'])
    add('saint-louis', 'St. Louis', 'Wall vicinity to Harwood · blocks 47–48, 51–52 and 56–59',
        'The Census shows the old straight alignment north of City Park. The earlier print and surviving eastern section support continuity across the sheet fold.',
        '1200 2250,1546 1858,1842 1605,2190 1297,2515 1012,2803 663,3090 381',
        prior=14, replaces=['R14-037'], refs=['D01','D444'])
    add('pocahontas', 'Pocahontas', 'Akard to City Park · blocks 58–60 and 67–68',
        'Pocahontas is printed between blocks 59 and 67. Do not substitute modern Powhattan or extend the trace beyond the park edge without further evidence.',
        '1779 2130,2076 1844,2407 1516,2825 1115',
        prior=14, replaces=['R14-038'], refs=['D444'])
    add('akard-south', 'Akard', 'Canton to Blakeney · blocks 35–36 and 45–47',
        'The diagonal continues through Cadiz and St. Louis independent of the later highway lanes. The southern end needs additional grading evidence.',
        '898 1136,1125 1370,1310 1590,1546 1858,1779 2130,1939 2310,1993 2373', prior=14, refs=['D01'])
    add('browder-south', 'Browder', 'Canton to Cadiz · blocks 32 and 35',
        'The short connection retains the earlier block separation. A continuous link from Cadiz south to Corsicana is not clear on the later print.',
        '1145 895,1381 1128', prior=14)
    add('browder-cedars', 'Unnamed street', 'Corsicana to Blakeney · blocks 47–49, 58–59, 67–68',
        'The old opening begins at Corsicana. Its street name south of Cadiz requires confirmation.',
        '1595 1340,1842 1605,2076 1844,2300 2073', prior=14, replaces=['R14-045'])
    add('ervay-south', 'Ervay', 'Canton to Blakeney · blocks 26, 31–33 and 49–51',
        'Follow Ervay across the future I-30 site toward City Park. D01 provides prewar context for the diagonal. Later ramp approaches are excluded.',
        '1475 571,1708 809,1943 1046,2190 1297,2407 1516,2651 1766',
        prior=14, replaces=['R14-031'], refs=['D01','D457'])
    add('blakeney', 'Blakeney', 'Akard to Ervay · blocks 66–69',
        'The frontages and crossing pattern reach the western edge of City Park. The exact spelling is unclear on the later print.',
        '1993 2373,2300 2073,2651 1766', prior=14, refs=['D444'])
    add('canton-park', 'Canton', 'Ervay to Harwood · blocks 22 and 26–31',
        'The printed street passes through narrow triangular blocks near Marilla and continues to Harwood.',
        '1475 571,1794 255,2049 7,2101 -45,2369 -342', prior=14)
    add('marilla-east', 'Marilla', 'Ervay to Harwood · blocks 1–4 and 26–28',
        'The eastern extension crosses Canton. The detailed triangular junction at Park needs its original curb plan.',
        '1206 241,1592 134,1683 109,1970 30,2049 7,2579 -131', prior=14)
    add('royal-east', 'Royal', 'Akard to Ervay · blocks 24–25 and 33–34',
        'The name is printed diagonally between the blocks immediately south of Marilla. The angled end near Ervay needs a Sanborn check.',
        '775 969,1005 666,1338 403', prior=14)
    add('paul-south', 'St. Paul', 'Young to Corsicana · blocks 2–3, 26 and 30–31',
        'The turn at Marilla and crossing of Canton are shown. Stop before the ambiguous southward extension across the larger blocks.',
        '1580 -264,1683 109,1794 255,2030 492,2263 728', prior=14)
    add('evergreen', 'Unnamed street', 'Young to Marilla · blocks 3–4',
        'This opening has the modern Evergreen location. Retain the crossing with no period name until verified.',
        '1476 -236,1592 134', prior=14, refs=['D444'])
    add('park', 'Park Avenue', 'Young to Marilla · blocks 1–2',
        'Stop before the angled junction at Marilla. A public route through block 53 toward City Park is unresolved.',
        '1863 -346,1970 30', prior=14)
    add('harwood-south', 'Harwood', 'Young to City Park · blocks 21–22, 54 and 72',
        'The earlier and later prints support the diagonal past St. Louis. The eastern Census fold limits precision. Follow the frontage along the park without modeling its gate.',
        '2128 -571,2369 -342,2525 -186,2579 -131,2911 201,3090 381,3427 717,3580 861,3793 1058,3930 1185', prior=14)
    add('lamar-south', 'Lamar', 'Young toward the freight yards · blocks 11–12',
        'The 1945 D01 aerial shows the former station and yard approaches. Stop at the rail approach rather than projecting the modern viaduct.',
        '-1114 362,-1037 651,-968 925,-922 1127,-806 1660',
        prior=14, replaces=['R14-019'], refs=['D01'])
    add('austin', 'Austin', 'Young to the rail approach · blocks 12–13',
        'The old road separates the two long terminal blocks. D08 sheet 87 shows an underground passage. No operating clearance is assigned here.',
        '-1385 430,-1230 1040,-1055 1730', prior=14, refs=['D01','D08'])
    add('field-south', 'Unnamed street', 'Young to Mason · blocks 9–10',
        'The street along the former freight terminal is distinct from the current convention center drives. The earlier print differs in its placement.',
        '-392 252,-412 545,-428 876', prior=14, replaces=['R14-020'])
    add('short', 'Short', 'West of Akard · between blocks 7 and 8',
        'The short printed connection approaches Akard. Its western tie and the historical status of the adjoining sliver remain unresolved.',
        '-44 405,404 350')
    add('wall', 'Wall', 'From Cadiz toward Peters · blocks 44–45 and 60–61',
        'Follow the former diagonal between block faces. The line near the rail approach is not evidence of a public crossing.',
        '775 1705,1200 2250,1522 2649', prior=14)
    add('park-south', 'Unnamed street', 'Canton to Cadiz · blocks 29 and 30',
        'The alignment is near modern Park Avenue. The triangle north of Canton and continuation across block 53 are not resolved.',
        '2101 -45,2333 192', prior=14)
    return paths


# D104, 3,000 × 2,845 derivative, upper-left origin. Pixel readings in the
# southeastern corner only. Fixed intersections in local atlas feet are
# approximate reference ties, not independent 1947 ground measurements.
CONTROLS = [
    ('Preston at Elm', 1429,2564, 2557,-1980),
    ('Good at Elm', 1573,2528, 4060,-2354),
    ('Crowdus at Elm', 1657,2505, 4971,-2577),
    ('Walton at Elm', 1738,2487, 5836,-2773),
    ('Preston at Main', 1436,2589, 2622,-1718),
    ('Good at Commerce', 1586,2578, 4189,-1818),
]
COMPARISONS = [
    ('Crowdus at Main', 1664,2531, 5039,-2309),
    ('Bopp corridor at Elm', 1789,2477, 6359,-2897),
    ('Henry at Commerce', 1630,2566, 4648,-1932),
    ('Walton at Main', 1745,2511, 5902,-2507),
]


def calibration():
    def read(rows):
        return (np.array([complex(i,j) for _,i,j,_,_ in rows]),
                np.array([complex(x,y) for _,_,_,x,y in rows]))
    scale, translation = np.polyfit(*read(CONTROLS), 1)
    for label, items in [('fit', CONTROLS), ('omitted', COMPARISONS)]:
        pixel, target = read(items)
        residual = np.abs(scale * pixel + translation - target)
        print(f'D104 local {label} RMS {np.sqrt(np.mean(residual**2)):.1f} ft')
        for item, err in zip(items, residual):
            yield [label, *item, round(err, 1)]


def check(paths, output):
    def project(pt):
        lon,lat = pt
        return [(lon + 96.7998) * 93684 / .3048, (32.7776 - lat) * 110906 / .3048]

    changes = {r['replacePoints']['id']:r['replacePoints'] for r in paths if 'replacePoints' in r}
    original = {r['id']:r for r in load('recovery')}
    assert changes.keys() <= original.keys()
    assert all(original[k]['points'][:len(c['points'])] == c['points'] for k,c in changes.items())
    new = {r['id']:r for r in paths}
    assert len(new) == len(paths) and not (new.keys() & original.keys())
    superseded = [i for r in paths for i in r.get('supersedes', [])]
    assert len(superseded) == len(set(superseded))
    assert set(superseded) <= {r['id'] for r in load('regional')}
    for name in ['elm','main','commerce']:
        assert original['return-'+name]['points'][-1] == new['trace-'+name+'-east']['points'][0]
    assert changes['return-mckinney']['points'][-1] == new['trace-cochran-east']['points'][0]
    assert changes['return-mckinney']['points'][-1] == new['trace-mckinney-north']['points'][0]

    # Use the same even-odd display mask as Game map. Intersection measures
    # attention inside search areas, not proof of highway displacement.
    mask = sh.Polygon()
    for ring in load('road-review')['hull']:
        mask = mask.symmetric_difference(sh.Polygon(list(zip(ring[::2], ring[1::2]))))
    assert mask.is_valid
    buildings = [r for r in load('survey')['buildings'] if r['status']=='shown'] + load('accessories')
    footprints = sh.STRtree([
        sh.Polygon([project(p) for p in b['rings'][0]],
                   [[project(p) for p in ring] for ring in b['rings'][1:]]) for b in buildings])
    rows = []
    for r in paths:
        g = sh.LineString(r['points'])
        assert g.is_simple and g.length > 0 and g.is_valid, r['id']
        assert r['confidence'] == 'inferred' and 'D301' in r['refs'] and r['sheet'] == 8
        nearby = footprints.query(g, predicate='dwithin', distance=65)
        distances = [g.distance(footprints.geometries[i]) for i in nearby]
        rows.append([r['id'], r['group'], r['name'], g.length, g.intersection(mask).length,
                     len(nearby), round(min(distances), 2) if distances else '',
                     sum(d < 16 for d in distances), ' '.join(r['refs']), r['location'], r['detail']])

    print(f'{len(rows)} new paths, {sum(r[3] for r in rows)/5280:.3f} mi, '
          f'{sum(r[4]>0 for r in rows)} touching masks, {sum(r[4] for r in rows):.0f} ft within masks')
    print(sum(r[5] for r in rows), 'nearby footprint pairs,', sum(r[7] for r in rows),
          'possible overlaps at 32 ft provisional width')
    observations = list(calibration())
    if output:
        output.mkdir(exist_ok=True, parents=True)
        with (output/'east-controls.csv').open('w', newline='', encoding='utf8') as f:
            writer = csv.writer(f)
            writer.writerow(['set','junction','D104_u','D104_v','local_east_ft','local_south_ft','error_ft'])
            writer.writerows(observations)
        with (output/'corridor-checks.csv').open('w', newline='', encoding='utf8') as f:
            writer = csv.writer(f)
            writer.writerow(['id','group','name','length_ft','mask_ft','pairs','nearest_ft',
                             'width_flags','sources','locator','limits'])
            for r in rows:
                writer.writerow([*r[:3], round(r[3],2), round(r[4],2), *r[5:]])


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('--check', action='store_true')
    args.add_argument('--audit', type=Path)
    opts = args.parse_args()
    result = traces()
    check(result, opts.audit)
    out = ROOT / 'trace-recovery.json'
    data = (json.dumps(result, separators=(',', ':'), ensure_ascii=False) + '\n').encode()
    if opts.check:
        assert data == out.read_bytes(), out
    else:
        out.write_bytes(data)

if __name__ == '__main__':
    main()
