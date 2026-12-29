"""I-45 / South Dallas. Registered D301/8 checked against D290/14 and D444/D457.
See print-windows.csv observations around Harwood, Clarence and Latimer.
The 1950 print has substantial local displacement. Tie the surviving named
corners to GIS. No straightening, access or crossing inferred beyond the runs.
"""
from math import hypot

# Registered D301 pixels (4860,540) + 6 ft per pixel. Ground matches
# are independently identified intersections on D444/D457. The offsets
# belong to this neighborhood, not the whole sheet.
TIES=[
    ('Coombs / Harwood',228,548,6094,3485),
    ('Clarence / Harwood',261,591,6271,3729),
    ('Grand / Harwood',314,689,6644,4189),
    ('Grand / Atlanta',573,411,7963,2865),
    ('Logan / Latimer',301,382,6792,2375),
    ('Corinth / Latimer',259,225,6272,1662),
    ('Hickory / Latimer',177,106,5854,1086)]
def offsets():
    return [(n,a-4860-6*x,b-540-6*y) for n,x,y,a,b in TIES]

# D301 ED 329 blocks 93-99 and ED 346 blocks 12, 20-22, 31-35.
# Centerlines at tie points approximate the earlier path. No modern highway
# surface or ramp is part of these observations.
RUNS=[
 ('Harwood',[(4863,1777),(5236,2295),(5435,2565),(5735,2985),(6094,3485),(6271,3729),(6644,4189),(6963,4506)],'Hickory through Grand to the cross street at blocks 12 and 34. D301 shows the bend at Grand.'),
 ('Latimer',[(5854,1086),(6056,1367),(6272,1662),(6669,2205),(6792,2375),(7000,2659),(7234,2984),(7445,3383)],'Hickory to Grand. The early Latimer line crosses the later highway footprint. The current expressway geometry is withheld.'),
 ('Hickory',[(4863,1777),(5854,1086)],'Harwood to Latimer. The printed street continues across rail linework. Grade and access remain unresolved.'),
 ('Corinth',[(5236,2295),(6272,1662)],'Harwood to Latimer between the printed blocks. No transfer of modern ramp geometry.'),
 ('Coombs',[(5528,4016),(5903,3642),(6094,3485),(6364,3294)],'West approach from King via Harwood. A connection across the rail corridor needs independent evidence.'),
 ('Coombs east',[(7000,2659),(7318,2549),(7647,2258),(8014,1905)],'East approach at Latimer. The short bend is shown on the print. The unverified rail crossing is left open.'),
 ('Clarence',[(5667,4160),(6098,3849),(6271,3729),(6536,3535)],'King through Harwood to the west approach. The rail crossing is unresolved.'),
 ('Clarence east',[(7234,2984),(7575,2700)],'Frontage east of Latimer, between printed blocks 33 and 37. Endpoint estimated from the print.'),
 ('Grand',[(5668,5166),(5983,4838),(6124,4697),(6389,4448),(6644,4189),(7445,3383),(7963,2865)],'Holmes to Atlanta via Harwood. The street is labeled Grand on the Census print. Grade at the railway remains open.'),
 ('South Boulevard',[(6324,5823),(6633,5517),(6785,5363),(7938,4198),(8618,3510)],'Holmes through Edgewood to Atlanta. Read from the faces south of Grand. The boulevard is a single corridor here.'),
 ('Logan',[(6792,2375),(7056,2185),(7338,1946),(7704,1581)],'Latimer to Myrtle past the Harrison intersection.'),
 ('Atlanta',[(7338,1946),(7647,2258),(7963,2865),(8276,3175),(8618,3510)],'Logan to South Boulevard. Preserve the offset between Coombs and Grand.'),
 ('Harrison',[(7056,2185),(7318,2549)],'Logan to Coombs only.'),
 ('Edgewood',[(7598,3863),(7938,4198)],'Short run north of South Boulevard. Extent beyond the selected block is open.')]
def observations():
    return [dict(id='sd-'+k.lower().replace(' ','-'),name=k.removesuffix(' east'),location='South Dallas · I-45 study',
            aliases={'Grand':['Al Lipscomb Way'],'Latimer':['S Good Latimer Expressway']}.get(k,[]),
            points=p,sources=['D290','D301','D444','D457'],confidence='Inferred',
            note=desc+' D290 sheet 14 provides earlier context. D301 sheet 8 and surviving D444/D457 crossings locate this estimated run. No 1947 dimension is confirmed.')
            for k,p,desc in RUNS]
