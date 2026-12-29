"""D301 corridor recoveries for Phase 0, in atlas feet east and south.

Run python -B roadmap/gis/restore.py [--check] [--audit PRIVATE_DIRECTORY].
Interpret the historical block faces and the order of crossings first.
D444/D457 supply surviving intersection controls only. Named ties are
locators in the frozen phase0 / road-review files, not rename dates.
Never connect severed rail crossings or imply grade or navigability.
"""
import argparse
import json

from surface import get, project, dump, ROOT, line
import numpy as np
import shapely as sh
from pathlib import Path
import math

def existing():
    coverage = get('coverage')
    rec = get('recovery') + get('trace-recovery')
    skip = set(coverage['holds'])
    for r in rec:
        skip.update(r.get('supersedes', []))
        if 'replacePoints' in r:
            replacement = r['replacePoints']
            next(h for h in rec if h['id'] == replacement['id']).update(replacement)
    for r in get('downtown') + get('regional'):
        if r['id'] not in skip:
            yield r.get('name') or '', [project(p) for p in r['points']]
    for r in rec + coverage['pilots']:
        yield r['name'], r['points']

# These earlier regional readings have nearby, more specific replacements.
# They remain visible as recorded in the archival district atlas.
HOLDS = {
    'R8-017': 'D301/4 Buena Vista, west side of Travis. Use the fitted row.',
    'R8-022': 'D301/4 Fitzhugh crossing Travis and Cole.',
    'R8-023': 'D301/4 Elizabeth between Fitzhugh and Cambrick.',
    'R8-024': 'D301/4 Cambrick north of Haskell.',
    'R8-025': 'D301/4 Haskell approach north of Blackburn.',
    'R8-031': 'D301/4 Cole from north of Fitzhugh to Haskell.',
    'R14-081': 'D301/8 Latimer estimated from Eakins to Hickory, then existing South Dallas pilot.',
    'R14-084': 'D301/8 Eakins between Central and Chestnut, shifted at the railway.',
    'R8-103': 'D301/8 Munger toward the Central Track from Pearl.',
    'R8-277': 'D301/8 Bank between Carroll and Caldwell. End the new reading at Gurley.',
    'R14-116': 'D301/8 Holmes frontage across the South Dallas grid.',
}

def readings():
    rows = []
    def put(name, points, why):
        rows.append([name, points, why])

    # Reuse the D301 pilot junctions. Other Downtown and East Dallas runs
    # already appear on the game map. Add only the missing ends at Gaston.
    _, east, north = get('census-pilot')
    for r in east['runs']:
        if r['name'] in ('Fitzhugh','Munger','Collett'):
            put(r['name'],r['final'][:2], 'D301/4 · North approach at Gaston. D444 tie at the pilot crossing.')
    for r in north['runs']:
        if r['rail']:
            continue
        label = r['name']
        points = r['final']
        # Match the previously traced limit. Keep the break in the paper
        # at Central and omit the overlapping pilot leg on the west.
        if label == 'Ross west':
            points = [[1384,-4590]] + points[2:]
        if label == 'San Jacinto west':
            points = [[1677,-4298]] + points[1:]
        if label == 'Munger':
            points = [[98,-4434],[348,-4758],[775,-5211],[1110,-5518],[1334,-5700],[1687,-6038],[2091,-6391]]
        reason = 'D301/' + '+'.join(map(str,r['plates'])) + ' · Central pilot, local control fit.'
        if label.endswith((' east',' west')):
            reason += ' Printed approach only. The sheet break remains open.'
        if label == 'Munger':
            reason = 'D301/8 · Reread the Munger label beside blocks 76 and 77. The northern pilot end meets the neighboring Cochran line in the displaced print. Follow the southern frontage instead.'
        if label == 'Hall':
            reason += ' D43 records active underpass construction. March 2 passage unresolved.'
        put(label.split(' ')[0] if label.startswith('Ross ') else label.replace(' east','').replace(' west',''), points, reason)

    def add(name, where, coords):
        put(name, [list(map(int,p.split())) for p in coords.split(',')],
            f'D301/{sheet} · {area}. {where}. {basis}')

    basis = 'D444/D457 street ties and map labels are provisional. No crossing rights inferred.'
    # The printed streets in the Tenth Street vicinity are displaced
    # southward on the mosaic. Ewing and Eads fix the street sequence.
    sheet = 8
    area = 'Oak Cliff, east of Ewing'
    add('Comal','Blocks 31–38, across the later freeway',
        '-3970 7394,-3510 7394,-3242 7392,-3060 7392,-2922 7391,-2646 7391')
    add('Fifth','Blocks 43–48',
        '-3967 8286,-3376 8287,-3060 8290,-2662 8291,-2629 8292')
    add('Sixth','Blocks 45–61',
        '-3968 8657,-3379 8657,-3125 8655,-3060 8656,-2819 8656,-2629 8657')
    add('Church','Between Seventh and Eighth, blocks 18–24',
        '-3678 9881,-3101 9879,-3060 9879,-2807 9879,-2609 9879,-2189 9878')
    add('Eleventh','Toward blocks 39 and 47. Former approach at the bend',
        '-3928 11223,-3840 11224,-3492 11225,-3245 11222,-3063 11226')
    add('','Between blocks 32 and 3 down to 63 and 16 along the later freeway. Name unresolved',
        '-3067 6908,-3060 7392,-3060 7624,-3060 7837,-3060 8290,-3060 8656')
    add('Dodd','Blocks 5–8, one block back to Eads',
        '-3060 7624,-2642 7624')
    add('Fleming','Diagonal at block 63. Stop at the next street',
        '-3060 8656,-3390 8914')
    add('Dale','Approach between Seventh and Eighth. Eastern end at the printed block face',
        '-3523 9312,-3110 9307')
    # Southern Oak Cliff. The map y displacement reaches several blocks.
    # Do not infer that the shifted tag nearest a former road is its name.
    sheet = 11
    area = 'Oak Cliff, Zang to Beckley'
    add('Page','Blocks 49–51 at Beckley, original line east of Zang',
        '-7636 13626,-7585 13612,-7077 13630,-6681 13636')
    add('Brooklyn','Blocks 50–56, west of Rockwood',
        '-7633 13967,-7586 13963,-7076 13900,-6695 13884')
    add('Pembroke','Blocks 52–57, bend at Beckley',
        '-7634 14306,-7584 14306,-7077 14380,-6694 14384')
    add('Yarmouth','Blocks 44–45 and 57',
        '-7633 14693,-7581 14685,-7126 14690,-7074 14690')
    add('Suffolk','Blocks 44–45 and 58–59',
        '-7631 15057,-7581 15056,-7219 15055,-7074 15057')
    add('Jerden','Blocks 58–61',
        '-7629 15350,-7580 15349,-7235 15352,-7072 15351')
    area = 'Oak Cliff, Brookhaven and Toluca'
    add('Circle','North of Beckleywood, blocks 60 and 61. Stop before railway',
        '-8554 18494,-8160 18497,-7855 18497,-7738 18499')
    add('Beckleywood','Blocks 61–62, eastward to Beckley',
        '-8733 18791,-8179 18796,-7927 18797,-7251 18802,-7071 18806')
    add('Woodin','Blocks 90–93, Brookhaven to Orial',
        '-8781 20057,-8568 20082,-8184 20103,-7635 20106')
    add('Montana','Blocks 92–93 and 115–117, north of Illinois',
        '-8788 20441,-8645 20443,-8217 20445,-8192 20444,-7638 20449')
    add('Ohio','First street south of Illinois, blocks 8–12',
        '-8779 21147,-8417 21142,-8203 21143,-7648 21145')
    add('Guthrie','Second street south of Illinois, blocks 10–12 and 28–32',
        '-9348 21484,-9088 21485,-8526 21482,-8207 21485,-7654 21485')
    add('Elmore','South of the transverse fold. Only the readable approach to Toluca',
        '-9348 22120,-9031 22123,-8685 22119,-8209 22121')
    # D301 sheet 8. Tie previously surveyed endpoints to D444 crossings.
    # Kimble and the old track have different evidentiary limits.
    sheet = 8
    area = 'South Dallas, Park Row to Metropolitan'
    add('Park Row','Park Row frontage at the Harwood pilot',
        '5983 5484,6452 5026,6963 4506,7598 3863')
    add('Forest','Between South Boulevard and Peabody, across the Harwood approach',
        '6644 6141,7093 5680,7598 5176,8019 4775,8234 4525,8573 4180,8925 3821')
    add('Peabody','Blocks 11 and 47–48 extend to Edgewood',
        '6937 6433,7384 5977,7556 5837,7753 5623,7902 5456,8130 5230,8298 5050,8514 4833,8869 4473,9224 4113,9576 3754')
    add('Pennsylvania','Blocks 48–49 toward Latimer',
        '7208 6702,7660 6259,8171 5734,8539 5284,8747 5064,9102 4704,9455 4343,9809 3985')
    add('Lenway','Blocks 51–54 via Spence and Harwood',
        '7812 7447,8042 7209,8282 6963,8553 6700,8831 6419,9198 6072,9244 6025,9389 5879,9618 5660,9820 5410,10068 5025,10488 4610')
    add('Cooper','Blocks 67 and 69 through Colonial',
        '8174 7705,8344 7538,8481 7397,8596 7287,8864 7016,9179 6700,9501 6376,9699 6191,9922 5971,10151 5748,10440 5460')
    add('Metropolitan','Frontage south of Cooper via Spence and Colonial',
        '8543 8103,8778 7887,8984 7685,9257 7415,9539 7140')
    add('Harwood','Continuation of the D301 Park Row approach toward Lenway',
        '6963 4506,7189 4735,7598 5176,7902 5456,8171 5734,8578 6130,8831 6419,9179 6700,9539 7140')
    add('Colonial','Frontage at Grand, South Boulevard, the park and Lenway',
        '6124 4697,6452 5026,6785 5363,7093 5680,7384 5977,7660 6259,7765 6405,8282 6963,8596 7287,8984 7685')
    add('Holmes','Blocks 19, 24, 32 and the approach to Cooper',
        '5668 5166,5983 5484,6324 5823,6644 6141,6937 6433,7208 6702,7633 7318,7999 7577')
    add('Spence','Blocks 67 and 69 between Lenway and Metropolitan',
        '8042 7209,8288 7416,8398 7483,8614 7721,8778 7887')
    add('Edgewood','South Boulevard to Cooper on the east side of the tracks',
        '7938 4198,8234 4525,8514 4833,8747 5064,8972 5289,9155 5555,9389 5879,9699 6191')
    add('Wendelkin','Along the park edge, Lenway to Metropolitan',
        '8279 6423,8553 6700,8864 7016,9257 7415')
    add('Latimer','Approach through Forest and the eastern frontages to Cooper',
        '8573 4180,8869 4473,9102 4704,9332 4931,9561 5153,9820 5410,10151 5748')
    add('Atlanta','Continuation of the South Boulevard pilot through the Peabody intersection',
        '8618 3510,8925 3821,9224 4113,9455 4343,9685 4567,9881 4835,10068 5025,10440 5460')
    add('Myrtle','Blocks 27–29 at Pennsylvania and Birmingham',
        '9576 3754,9809 3985,10035 4211,10273 4444,10488 4610')
    add('Birmingham','Between Pennsylvania and Warren',
        '8972 5289,9332 4931,9685 4567,10035 4211')
    add('Warren','Between the park and blocks 30–34',
        '8279 6423,8578 6130,8965 5743,9155 5555,9336 5376,9561 5153,9881 4835,10273 4444')
    add('Pondrom','Short street between Warren and Cooper',
        '9336 5376,9618 5660,9922 5971')
    add('Kimble','Between the Edgewood frontage and the railway. Stop at Pennsylvania',
        '8019 4775,8298 5050,8539 5284')
    # D301 sheet break between East Dallas and South Dallas passes
    # through the railway north of Terry. No connection across the paper.
    area = 'North of Fair Park, later I-30'
    add('Terry','Blocks 12–15 through Peak, Ann, Carroll and Bank',
        '10293 -3665,10558 -3943,10799 -4183,11218 -4629,11613 -5018')
    add('Ash','Blocks 13–20 across Carroll to Caldwell',
        '10559 -3394,10830 -3668,11102 -3870,11566 -4258,11865 -4761')
    add('Garland','Blocks 17 and 18 through Bank and Caldwell to Fitzhugh',
        '11113 -3378,11354 -3618,11770 -4061,12123 -4493,12554 -4917')
    add('Ann','Short cross street, Terry to Garland',
        '10558 -3943,10830 -3668,11113 -3378')
    add('Carroll','From Terry across Ash to Garland',
        '10799 -4183,11102 -3870,11354 -3618')
    add('Bank','From Terry through Ash and Garland to Gurley',
        '11218 -4629,11566 -4258,11770 -4061,11983 -3842,12128 -3694,12516 -3296')
    add('Caldwell','Blocks 15–18 at Terry and the Ash opening',
        '11613 -5018,11865 -4761,12123 -4493,12377 -4233,12630 -3972,12884 -3710,13141 -3449')
    add('Fitzhugh','Between Garland and Philip via Lindsley, Parry and Gurley',
        '12554 -4917,12807 -4655,13059 -4390,13313 -4129,13567 -3869')
    sheet = '8+9'
    add('Lindsley','Block 29 diagonal between Bank and Fitzhugh',
        '11983 -3842,12377 -4233,12807 -4655')
    add('Parry','Through blocks 29–31 from Caldwell to Henderson',
        '12630 -3972,13059 -4390,13700 -5027,13917 -5230,14291 -5599')
    add('Gurley','Between Caldwell and Henderson via Barry',
        '12884 -3710,13313 -4129,13744 -4550,13970 -4761,14221 -5030,14555 -5326')
    add('Philip','Diagonal from Caldwell via Barry to Fairview',
        '13141 -3449,13567 -3869,13999 -4291,14423 -4704,14872 -5085,15212 -5441')
    sheet = 9
    add('Henderson','Parry through Gurley to Philip',
        '14291 -5599,14555 -5326,14872 -5085')
    add('St. Mary','Parry through Gurley to Philip',
        '13917 -5230,14164 -4971,14423 -4704')
    area = 'South of Samuell, later I-30'
    add('Owenwood','Blocks 6, 9 and 19 from Samuell to Fairview',
        '18192 -5590,18192 -5298,18186 -4836,18184 -4655,18185 -4280')
    add('Beeman','Blocks 9–12 through Culver. Stop just below Samuell at the D291 exclusion',
        '17048 -5534,17044 -4874,17039 -4520,17036 -4171')
    # North Central. D301 has a white cut between the plates. Keep both
    # approaches separate, and old transverse streets west of the track.
    sheet = 8
    area = 'Arts District and approaches to Central'
    add('Cochran','From the R8-087 reading toward blocks 62–65',
        '392 -5129,818 -5582,1088 -5856,1512 -6228,1722 -6419,2076 -6642')
    add('Munger','Continuation across the Pearl blocks from the St. Paul trace',
        '-589 -3564,-215 -3928,98 -4434')
    add('Flora','Blocks 82, 83 and 89, west of the track',
        '1233 -5035,1568 -5358,1948 -5733,2191 -5986')
    add('Allen','Southeast from Thomas and Guillot, stop before Central',
        '819 -6908,1139 -6595,1267 -6467,1512 -6228,1687 -6038,1948 -5733,2151 -5512')
    add('Boll','From Guillot to the Ross approach',
        '864 -6069,1088 -5856,1334 -5700,1568 -5358')
    # Earlier public works and later Census pages have different
    # generalization west of the terminal. Preserve the rail boundaries.
    area = 'West of Union Terminal'
    add('Simmons','D301 block 14W. Stop west of the tracks',
        '-4116 978,-3486 822,-3294 754')
    add('Rock Island','West approach between Commerce and the southern bend',
        '-4614 417,-4530 1158,-4381 1449,-4181 2103')
    add('Industrial','At Simmons, south toward the freeway crossing',
        '-4180 306,-4116 978,-4035 1302,-3873 1815,-3746 1967,-3672 2376')
    area = 'West of the Victory rail yards'
    add('Wichita','D462 context. From Dragon to the printed east end',
        '-4662 -2663,-4209 -2944,-4164 -2976')
    add('Dragon','D462 context. The short connection from Wichita to the viaduct',
        '-4662 -2663,-4506 -2424,-4439 -2296')
    area = 'West of Union Terminal'
    add('Erie','Between Rock Island and Industrial. West of the rail yard',
        '-4181 2103,-3746 1967')
    area = 'East approaches to the Farmers Market and I-30'
    add('Latimer','Between Eureka and the existing Hickory pilot. The Eakins crossing is near block 60',
        '4290 -1150,4434 -892,4767 -437,4953 -81,5128 136,5306 362,5410 496,5592 724,5854 1086')
    add('Eakins','Blocks 48 and 61, east approach only. Western rail crossing unresolved',
        '4732 140,4953 -81,5263 -385,5517 -639,5797 -978,6087 -1267,6400 -1577')
    add('Uvalde','Printed opening at blocks 60 and 61, east of the rail cut',
        '5019 248,5128 136,5293 10')
    add('Taylor','Short opening into the Bourbon frontage, south of Eureka',
        '4434 -892,4778 -1115')
    add('Paris','One short opening between blocks 48 and 49',
        '4767 -437,5190 -699')
    add('Bourbon','From near the Eakins crossing through Louise, Dawson, Hickory and Ferris',
        '5263 -385,5894 130,6064 473,6324 734,6534 1013,6700 1344')
    add('Louise','Blocks 69, 79 and 80. East end south of the short opening at block 67',
        '5410 496,5894 130,6248 -123,6502 -308')
    add('Dawson','Blocks 77–83, ends at the Bourbon opening. The diagonal east segment is separate',
        '5325 921,5592 724,6064 473')
    add('Dawson','Eastern arm beyond Louise toward the Jeffries corner. Check the bend at the freeway',
        '6502 -308,6938 -541,7072 -1030')
    add('Hickory','Hickory pilot continuation through blocks 87 and 88',
        '5854 1086,6324 734,6678 465,7044 193')
    add('Ferris','Frontage south of Hickory. End near the railroad',
        '6056 1367,6534 1013,6889 754,7243 493')
    add('Orleans','Blocks 80–83, Louise to Ferris',
        '6248 -123,6463 171,6678 465,6889 754')
    add('Jeffries','From Uvalde across the later freeway toward Dawson',
        '6361 -1034,6614 -814,6938 -541')
    add('Lincoln','Short reach at blocks 74 and 76 west of Latimer',
        '5228 781,5325 921,5595 1293')
    return rows

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check',action='store_true')
    parser.add_argument('--audit',type=Path)
    args=parser.parse_args()
    rows = readings()
    ids = {r['id'] for r in get('regional')}
    assert set(HOLDS) <= ids - set(get('coverage')['holds'])
    assert not set(HOLDS).intersection(k for r in get('trace-recovery') for k in r.get('supersedes',[]))
    held = [[project(p) for p in r['points']] for r in get('regional') if r['id'] in HOLDS]
    prior = [sh.LineString(p) for n,p in existing() if p not in held]
    features = get('survey')['buildings'] + get('accessories') + get('structure-study')['additional']
    footprints = [sh.Polygon(list(map(project,r['rings'][0]))).buffer(0) for r in features if r.get('status','shown') == 'shown']
    stacks = sh.STRtree(footprints)
    assert len({tuple(map(tuple,r[1])) for r in rows})==len(rows)
    lines = [sh.LineString(r[1]) for r in rows]
    roads = prior + lines
    tree = sh.STRtree(roads)
    for i,g in enumerate(lines):
        assert g.is_simple and g.length>50
        assert rows[i][2].startswith('D301/')
        for j in stacks.query(g,predicate='dwithin',distance=16):
            raise AssertionError(('building proximity',i,rows[i][0],round(g.distance(footprints[j]))))
        for j in tree.query(g,predicate='dwithin',distance=60):
            if j>=i+len(prior):
                continue
            old = roads[j]
            overlap=g.intersection(old.buffer(60)).length
            if overlap>240 or overlap>0.8*g.length:
                raise AssertionError(('near',i,rows[i][0],round(overlap),round(g.length),j))
    print('Restorations',len(rows),'length (ft)',round(sum(g.length for g in lines)),'D290 replaced',len(held))
    for filename,obj in [('restored.json',rows),('restored-holds.json',HOLDS)]:
        encoded=(json.dumps(obj,ensure_ascii=False,separators=(',',':'))+'\n').encode()
        if args.check:
            assert (ROOT/filename).read_bytes()==encoded
        else:
            (ROOT/filename).write_bytes(encoded)

    if args.audit:
        audit(rows,lines,args.audit)

def audit(rows,lines,dest):
    """Write private row-to-control index. Requires D291 frozen GIS 13 limits.wkb."""
    from pyproj import Transformer
    import csv
    trans=Transformer.from_crs(2276,4326,always_xy=True)
    def ll(x,y):
        lon,lat=trans.transform(x,y)
        return (lon+96.7998)*93684/.3048,(32.7776-lat)*110906/.3048
    city=sh.transform(sh.segmentize(sh.from_wkb((dest/'limits.wkb').read_bytes()),100),ll,interleaved=False)
    sh.prepare(city)
    review=get('road-review')
    axes=get('phase0')['roads']+review['extra']
    ids={**review['removed'],**get('surface')['later']}
    axes=[r for r in axes if str(r[0]) not in ids]
    ties=sh.STRtree([line(r) for r in axes])
    rails={r['id']:sh.LineString(r['points']) for r in get('geo-study')['features'] if r['kind']=='rail'}
    hull=sh.Polygon()
    for f in review['hull']:
        hull=hull.symmetric_difference(sh.Polygon(np.array(f).reshape(-1,2)))
    with (dest/'corridor-evidence.csv').open('w',newline='',encoding='utf8') as f:
        w=csv.writer(f)
        w.writerow(['row','label','length_ft','freeway_mask_ft','D444_D457_near_5ft_vertices_only','rail_plan_intersections','evidence'])
        cuts=0
        for i,((name,ps,note),g) in enumerate(zip(rows,lines)):
            assert city.covers(g),(name,g.difference(city))
            hits=sorted({str(axes[j][0]) for j in ties.query(sh.points(ps),predicate='dwithin',distance=5)[1]})
            crossings=[k for k,r in rails.items() if g.intersects(r)]
            length=round(g.intersection(hull).length)
            cuts+=int(length>0)
            w.writerow([i,name,round(g.length),length,' '.join(hits),' '.join(crossings),note])
    print('Crossing removed road masks',cuts)
    (dest/'limits-of-reading.md').write_text("""# March 2, 1947 · restored street approaches

D301, the 1950 Census Dallas city maps (NARA 44271246) supply the block faces and their sequence. Use the plate, cross streets or block numbers in the CSV to inspect them. Only D301 sheet 8's eastern edge and sheet 9's western edge are used together along the Parry approaches. The other dual-plate case is the Central pilot, where Hall spans plates 4 and 8. Additional neighborhoods may still have substantial losses.

All traces are inferred. The prints support the street pattern by 1950. They do not date individual streets in 1947. D444 and D457 locate retained intersection ties where they agree with the block sequence. The proximity column lists available nearby reference IDs within five feet of any vertex, including incidental matches. It is a retrieval aid. Different spellings and dates of names and changes to curbs and bends remain open. Southern Oak Cliff has large plate displacements. Follow the labeled streets and adjacent blocks instead of using the closest printed ink. The D291 test uses the working annexation geometry. Beeman stops south of a gap rather than bridging it.

The freeway mask is the existing search buffer. Its overlap gives neither removal date nor verification. D43 puts construction at Hall in progress. The old rail route remains separate. The CSV flags plan-view intersections with the modeled rail sample only. Other crossings may exist. Openings in the Central sheets, approach grades, individual lanes, alley continuity, bridge permissions, width and exact former endpoints await research. No traffic graph or build credit follows from these rows.

D290 generalized readings temporarily replaced on the Game map remain in the district archive. See restored-holds.json. Prior Downtown survey and accessory rings remain unchanged. Checks for parallel overlaps, city containment, and footprint clearance cover the input inventory only. Further manual reading is needed around yards, outside of selected cross streets, and at interchanges not represented here.
""",encoding='utf8')

if __name__=='__main__':
    main()
