"""Residential control area. Observations from D290/8 and D301/4, not a street generator."""
from math import hypot
from statistics import median

# Manually checked block faces on both editions. D301 ED 97 blocks 13–20,
# ED 98 blocks 37–44, ED 95 blocks 21–24, 44–47. D290 sheet 8
# pixels x630–880 y350–570. Crossings are anchored to D444. Each row
# records a specific observed run. Divided Munger uses the midpoint of
# the two surveyed carriageway crossings, not their current median width.
RUNS = {
    'Junius': ('Carroll to Dumas',[(8394,-6628),(9265,-7475),(9680,-7879),(10195,-8384),(10725,-8906),(10909,-9087),(11151,-9324)]),
    'Worth': ('Carroll to Munger',[(8644,-6383),(9497,-7232),(9910,-7643),(10424,-8147),(10955,-8669)]),
    'Tremont': ('Prairie to Henderson',[(9750,-6965),(10167,-7376),(10681,-7882),(11213,-8406),(11394,-8582)]),
    'Victor': ('Fitzhugh to Henderson',[(10423,-7113),(10938,-7622),(11468,-8141),(11650,-8321)]),
    'Gaston': ('Carroll to Beacon',[(8079,-6949),(8891,-7740),(9363,-8199),(9880,-8708),(10410,-9230),(10835,-9648),(11589,-10388)]),
    'Fitzhugh': ('Gaston to Reiger',[(9363,-8199),(9680,-7879),(9910,-7643),(10167,-7376),(10423,-7113),(10740,-6777)]),
    'Collett': ('Gaston to Reiger',[(9880,-8708),(10195,-8384),(10424,-8147),(10681,-7882),(10938,-7622),(11259,-7287)]),
    'Munger': ('Gaston to Victor',[(10410,-9230),(10725,-8906),(10955,-8669),(11213,-8406),(11468,-8141)]),
    'Prairie': ('Junius to Tremont',[(9265,-7475),(9497,-7232),(9750,-6965)]),
    'Carroll': ('Gaston to Worth',[(8079,-6949),(8394,-6628),(8644,-6383)]),
    'Henderson': ('Junius to Victor',[(10909,-9087),(11138,-8850),(11394,-8582),(11650,-8321)]),
    'Junius east': ('Dumas to Fulton',[(11226,-9243),(11488,-9483),(11595,-9581),(11749,-9719),(12010,-9960),(12418,-10331)]),
    'Worth east': ('Augusta to Fulton',[(11849,-9319),(12266,-9698),(12679,-10077)]),
    'Tremont east': ('Augusta to Fulton',[(12109,-9054),(12524,-9434),(12937,-9812)]),
    'Victor east': ('Augusta to Fulton',[(12366,-8788),(12785,-9170),(13198,-9547)]),
    'Augusta': ('Junius to Tremont',[(11595,-9581),(11849,-9319),(12083,-9080)]),
    'Beacon': ('Gaston to Victor',[(11589,-10388),(12010,-9960),(12266,-9698),(12524,-9434),(12785,-9170)]),
    'Fulton': ('Junius to Victor',[(12418,-10331),(12679,-10077),(12937,-9812),(13198,-9547)])
}
# D301 picks from registered 6 ft raster, upper-left (7080, -9900) ft,
# rendered at 4.8 ft per pixel. First three controls, three withheld.
PICKS = [(465,340,9363,-8199),(657,145,10410,-9230),(530,394,9680,-7879),
         (580,447,9910,-7643),(637,501,10167,-7376),(690,551,10423,-7113)]

def calibrate():
    pairs=[(x-7080-u*4.8,y+9900-v*4.8) for u,v,x,y in PICKS]
    dx,dy=[median(a) for a in zip(*pairs[:3])]
    check=pairs[3:]
    return dict(sheet=4,controls=3,holdouts=len(check),shift=[round(dx),round(dy)],
                beforeFt=round((sum(x*x+y*y for x,y in check)/len(check))**.5),
                afterFt=round((sum(hypot(x-dx,y-dy)**2 for x,y in check)/len(check))**.5))

def observations():
    return [dict(id='east-'+k.lower().replace(' ','-'),name=k.split()[0],location=desc,
                 points=points,confidence='Probable corridor · inferred alignment',sources=['D290','D301','D444'],
                 note='The 1934 base on D290 sheet 8 and D301 sheet 4 show this block sequence. Modern crossings locate the estimated centerline. No 1947 curb or traffic direction is asserted.')
            for k,(desc,points) in RUNS.items()]

