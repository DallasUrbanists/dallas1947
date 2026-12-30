# Playable coverage · Expansion 01–11

Generated with `node tests/expansion.cjs --write` after a build. 81 cards, 16 carriers, 483 direction and calendar boards, 14798 listed trips including repeated return listings.

building 1710, street 582, park 26, rail 25, water 2508. 17 places, 15 locators, 7 municipal rings.

1662 local intermediate calls and remote timetable points, 749 distinct labels, 934 local platform groups. Local endpoints are separate. Names are not unique station IDs.

Streetcar 18, Bus 15, Trolley coach 2, interurban 2, coach 21, bus 1, steam 18, streamliner 3, motor 1. Fleet column uses local mode or regional illustration family. 22 streetcar directions, 26 motor bus directions, 4 trolley coach directions and 0 Downtown fragments, four Texas Electric directions, 43 scheduled railroad directions, plus the separate PCC 620 and Track 1 demonstrations. Terminal scenes do not establish a ride.

drt = Dallas Railway & Terminal Company (DR&T)  
ter = Texas Electric Railway  
tmc = Texas Motor Coaches  
metro = Metro Bus Lines  
celina = Dallas–Celina–Sherman Bus Line  
swg = Southwestern Greyhound Lines  
ct = Continental Trailways  
sft = Santa Fe Trailways  
aa = All American Bus Lines / American–Burlington Buslines  
tp = Texas & Pacific Railway  
katy = Missouri–Kansas–Texas Railroad (Katy)  
frisco = St. Louis–San Francisco Railway (Frisco)  
sp = Southern Pacific / Texas & New Orleans Railroad  
sf = Gulf, Colorado & Santa Fe Railway  
bri = Burlington–Rock Island Railroad  
fw = Fort Worth & Denver City Railway

Calls show inside/total. Crossings are sampled at ≤100 ft on display paths and can miss narrow slivers. Trips show outbound/return by calendar in pamphlet order (normally Fri, Sat, Sun). Speed is the fastest outbound whole-trip average in mph using map length. Neither map length nor average speed certifies operability.

Expansion 11 retains the outlying building mask test and adds rigid vehicle checks against recorded trackside scenery every 2 m, including turning loops. See the QA report for exclusions and results.

Data checks cover map continuity, finite coordinates, calendar ordering and local terminal identity. Physical checks remain open for complete alignment, turns, bridges, clearance, stop access, boarding, camera, layover and schedule reconciliation. A fragment does not count as full-route validation.

Service | Carrier | Fleet | Return | Calls | Crossings | Trips | mph | Gameplay | Data | Physical
---|---|---|---|---|---|---|---|---|---|---
1 · Belmont | drt | Streetcar | 6 | 58/58 | 0 | 92/92 · 92/92 · 74/74 | 10.0 | Through ride (60 calls) | Pass | Corridor tests · civil review open
2 · Ervay | drt | Streetcar | 16 | 40/40 | 0 | 80/80 · 76/76 · 58/58 | 10.6 | Through ride (42 calls) | Pass | Corridor tests · civil review open
3 · Junius Heights | drt | Streetcar | 4 | 52/55 | 3 | 92/92 · 92/92 · 74/74 | 10.2 | Through ride (57 calls, city limit applies) | Pass | Corridor tests · civil review open
4 · Highland Park | drt | Streetcar | 3 | 52/54 | 3 | 92/92 · 92/92 · 74/74 | 10.2 | Through ride (56 calls, city limit applies) | Pass | Corridor tests · civil review open
5 · State | drt | Streetcar | 15 | 31/32 | 2 | 80/80 · 76/76 · 58/58 | 11.1 | Through ride (34 calls, city limit applies) | Pass | Corridor tests · civil review open
6 · Myrtle | drt | Streetcar | 1 | 54/54 | 0 | 92/92 · 92/92 · 74/74 | 10.3 | Through ride (56 calls) | Pass | Corridor tests · civil review open
7 · Harwood | drt | Streetcar | 8 | 37/37 | 0 | 80/80 · 76/76 · 58/58 | 10.1 | Through ride (39 calls) | Pass | Corridor tests · civil review open
8 · Oak Lawn | drt | Streetcar | 7 | 37/37 | 0 | 80/80 · 76/76 · 58/58 | 10.1 | Through ride (39 calls) | Pass | Corridor tests · civil review open
9 · Crosstown | drt | Streetcar | 9 | 13/13 | 0 | 80/80 · 76/76 · 58/58 | 10.8 | Through ride (15 calls) | Pass | Corridor tests · civil review open
10 · Sunset | drt | Streetcar | 12 | 56/56 | 0 | 80/80 · 76/76 · 58/58 | 10.4 | Through ride (58 calls) | Pass | Corridor tests · civil review open
11 · Hampton | drt | Streetcar | 14 | 61/61 | 0 | 92/92 · 92/92 · 74/74 | 10.1 | Through ride (63 calls) | Pass | Corridor tests · civil review open
12 · Second | drt | Streetcar | 10 | 59/59 | 0 | 80/80 · 76/76 · 58/58 | 10.2 | Through ride (61 calls) | Pass | Corridor tests · civil review open
13 · Forest | drt | Streetcar | 13 | 23/23 | 0 | 53/53 · 59/59 · 43/43 | 10.1 | Through ride (25 calls) | Pass | Corridor tests · civil review open
14 · Forney | drt | Streetcar | 11 | 64/64 | 0 | 92/92 · 92/92 · 74/74 | 10.0 | Through ride (66 calls) | Pass | Corridor tests · civil review open
15 · Trinity Heights | drt | Streetcar | 5 | 31/31 | 2 | 80/80 · 76/76 · 58/58 | 11.2 | Through ride (33 calls, city limit applies) | Pass | Corridor tests · civil review open
16 · Seventh | drt | Streetcar | 2 | 54/54 | 0 | 80/80 · 76/76 · 58/58 | 9.5 | Through ride (56 calls) | Pass | Corridor tests · civil review open
17 · Mount Auburn | drt | Streetcar | 17 | 40/40 | 0 | 80/80 · 76/76 · 58/58 | 9.0 | Through ride (42 calls) | Pass | Corridor tests · civil review open
18 · Parkview | drt | Streetcar | 18 | 37/37 | 0 | 24/24 · 15/15 · 58/58 | 8.9 | Through ride (39 calls) | Pass | Corridor tests · civil review open
19 · Abrams | drt | Bus | 30 | 56/56 | 0 | 53/53 · 59/59 · 43/43 | 11.3 | Through ride (58 calls) | Pass | Corridor tests · civil review open
20 · Skillman | drt | Bus | 22 | 60/60 | 0 | 80/80 · 76/76 · 58/58 | 11.0 | Through ride (62 calls) | Pass | Corridor tests · civil review open
21 · Akard | drt | Bus | 21 | 11/11 | 0 | 53/53 · 59/59 · 43/43 | 10.1 | Through ride (13 calls) | Pass | Corridor tests · civil review open
22 · Beckley | drt | Bus | 20 | 58/58 | 0 | 80/80 · 76/76 · 58/58 | 11.1 | Through ride (60 calls) | Pass | Corridor tests · civil review open
23 · Lakewood | drt | Bus | 22 | 60/60 | 0 | 80/80 · 76/76 · 58/58 | 11.2 | Through ride (62 calls) | Pass | Corridor tests · civil review open
24 · Capitol | drt | Trolley coach | 24 | 28/28 | 0 | 80/80 · 76/76 · 58/58 | 10.7 | Through ride (30 calls) | Pass | Corridor tests · civil review open
25 · Greenway | drt | Bus | 25 | 25/33 | 2 | 53/53 · 59/59 · 43/43 | 11.6 | Through ride (35 calls, city limit applies) | Pass | Corridor tests · civil review open
26 · Lake | drt | Bus | 26 | 18/18 | 0 | 53/53 · 59/59 · 43/43 | 11.0 | Through ride (20 calls) | Pass | Corridor tests · civil review open
27 · Swiss | drt | Bus | 27 | 18/18 | 0 | 53/53 · 59/59 · 43/43 | 9.7 | Through ride (20 calls) | Pass | Corridor tests · civil review open
28 · Lemmon | drt | Bus | 28 | 27/27 | 0 | 80/80 · 76/76 · 58/58 | 11.9 | Through ride (29 calls) | Pass | Corridor tests · civil review open
29 · Love Field | drt | Bus | 29 | 21/21 | 0 | 53/53 · 59/59 · 43/43 | 12.2 | Through ride (23 calls) | Pass | Corridor tests · civil review open
30 · Marsalis | drt | Bus | 19 | 56/56 | 0 | 53/53 · 59/59 · 43/43 | 11.3 | Through ride (58 calls) | Pass | Corridor tests · civil review open
31 · Hickory | drt | Bus | 31 | 23/23 | 0 | 53/53 · 59/59 · 43/43 | 9.6 | Through ride (25 calls) | Pass | Corridor tests · civil review open
32 · University Park Express | drt | Bus | 32 | 8/15 | 1 | 24/24 · 15/15 · 43/43 | 13.8 | Through ride (17 calls, city limit applies) | Pass | Corridor tests · civil review open
33 · Kessler | drt | Bus | 33 | 21/21 | 0 | 53/53 · 59/59 · 43/43 | 11.5 | Through ride (23 calls) | Pass | Corridor tests · civil review open
34 · Vickery | drt | Trolley coach | 34 | 32/32 | 0 | 80/80 · 76/76 · 58/58 | 10.6 | Through ride (34 calls) | Pass | Corridor tests · civil review open
35 · Western Heights | drt | Bus | 35 | 9/11 | 5 | 53/53 · 59/59 · 43/43 | 13.2 | Through ride (13 calls, city limit applies) | Pass | Corridor tests · civil review open
Denison line | ter | interurban | Reverse | 3/12 | 1 | 16/16 · 16/16 · 16/16 | 23.4 | Dallas to limit · inbound ride | Pass | Intermediate calls and boundary · positions estimated
Waco line | ter | interurban | Reverse | 4/12 | 3 | 16/16 · 16/16 · 16/16 | 22.1 | Dallas to limit · inbound ride | Pass | Intermediate calls and boundary · positions estimated
Fort Worth local | tmc | coach | Reverse | 1/4 | 3 | 34/34 · 34/34 · 34/34 | 25.1 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Fort Worth express | tmc | coach | Reverse | 1/2 | 3 | 26/26 · 26/26 · 26/26 | 31.3 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Jefferson Highway · plant service | metro | bus | Reverse | 1/2 | 3 | 5/5 · 5/5 · 5/5 | 16.3 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Sherman via Celina | celina | coach | Reverse | 1/3 | 5 | 4/4 · 4/4 · 4/4 | 20.7 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Fort Worth | swg | coach | Reverse | 1/2 | 3 | 9/8 · 9/8 · 9/8 | 37.5 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Greenville via Garland | swg | coach | Reverse | 1/4 | 1 | 5/5 · 5/5 · 5/5 | 28.2 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Memphis via Texarkana | swg | coach | Reverse | 1/5 | 1 | 5/5 · 5/5 · 5/5 | 25.8 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Oklahoma City via Denton | swg | coach | Reverse | 1/7 | 3 | 4/4 · 4/4 · 4/4 | 28.3 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Tulsa via Sherman | swg | coach | Reverse | 1/7 | 3 | 3/3 · 3/3 · 3/3 | 31.9 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
McAlester | swg | coach | Reverse | 1/9 | 3 | 3/3 · 3/3 · 3/3 | 28.3 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
El Paso via Ranger | swg | coach | Reverse | 1/15 | 3 | 2/2 · 2/2 · 2/2 | 30.2 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Abilene via Breckenridge | swg | coach | Reverse | 1/7 | 3 | 2/2 · 2/2 · 2/2 | 29.2 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
San Antonio via Austin | swg | coach | Reverse | 1/16 | 1 | 4/4 · 4/4 · 4/4 | 28.6 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Houston via Waco | swg | coach | Reverse | 1/12 | 1 | 3/3 · 3/3 · 3/3 | 29.8 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Corpus Christi through service | swg | coach | Reverse | 1/10 | 1 | 2/2 · 2/2 · 2/2 | 31.1 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Houston express | ct | coach | Reverse | 1/2 | 3 | 9/9 · 9/9 · 9/9 | 40.2 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Golden Gate Limited | ct | coach | Reverse | 1/3 | 3 | 1/1 · 1/1 · 1/1 | 29.0 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Pacific Coast Limited | ct | coach | Reverse | 1/3 | 3 | 1/1 · 1/1 · 1/1 | 28.5 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Sherman–Houston connection | sft | coach | Reverse | 1/6 | 6 | 2/2 · 2/2 · 2/2 | 31.9 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Oklahoma City connection | sft | coach | Reverse | 1/3 | 3 | 2/2 · 2/2 · 2/2 | 28.3 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
El Paso via Fort Worth | aa | coach | Reverse | 1/5 | 3 | 1/1 · 1/1 · 1/1 | 33.7 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
St. Louis connection | aa | coach | Reverse | 1/2 | 3 | 1/1 · 1/1 · 1/1 | 31.0 | Dallas to limit · inbound ride | Pass | Coach tests · curb estimated
Texas Sunshine Special | tp | steam | Reverse | 1/8 | 10 | 1/1 · 1/1 · 1/1 | 33.8 | Union Terminal · both ways | Pass | Rail tests · yard inferred
California Sunshine Special | tp | steam | Reverse | 1/6 | 3 | 1/1 · 1/1 · 1/1 | 39.0 | Union Terminal · both ways | Pass | Rail tests · yard inferred
The Texan | tp | steam | Reverse | 1/7 | 10 | 1/1 · 1/1 · 1/1 | 40.1 | Union Terminal · both ways | Pass | Rail tests · yard inferred
The Southerner | tp | steam | Reverse | 1/10 | 10 | 1/1 · 1/1 · 1/1 | 36.0 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Fast Mail · No. 4 | tp | steam | — | 1/6 | 10 | 1 · 1 · 1 | 31.2 | Union Terminal · eastbound | Pass | Rail tests · yard inferred
New Orleans connection | tp | steam | Reverse | 1/7 | 10 | 1/1 · 1/1 · 1/1 | 33.2 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Texas Special | katy+frisco | steam | Reverse | 1/9 | 4 | 1/1 · 1/1 · 1/1 | 39.5 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Bluebonnet | katy+frisco | steam | Reverse | 1/9 | 4 | 1/1 · 1/1 · 1/1 | 36.0 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Oil Field Special | frisco | steam | Reverse | 1/3 | 1 | 1/1 · 1/1 · 1/1 | 28.6 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Katy Limited | katy | steam | Reverse | 1/10 | 4 | 1/1 · 1/1 · 1/1 | 38.7 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Katy Flyer | katy | steam | Reverse | 1/10 | 4 | 1/1 · 1/1 · 1/1 | 34.3 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Sunbeam | sp | steam | Reverse | 1/2 | 1 | 1/1 · 1/1 · 1/1 | 56.2 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Hustler | sp | steam | Reverse | 1/5 | 1 | 1/1 · 1/1 · 1/1 | 42.0 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Owl | sp | steam | Reverse | 1/8 | 1 | 1/1 · 1/1 · 1/1 | 35.5 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Beaumont mixed train | sp | steam | Reverse | 1/8 | 3 | 1/1 · 1/1 · 1/1 | 20.8 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Paris line | sf | steam | Reverse | 1/7 | 7 | 1/1 · 1/1 · 1/1 | 26.8 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Fort Worth connection | sf | steam | Reverse | 1/2 | 5 | 1/1 · 1/1 · 1/1 | 44.0 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Sam Houston Zephyr | bri | streamliner | Reverse | 1/6 | 4 | 1/1 · 1/1 · 1/1 | 53.7 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Twin Star Rocket | bri | streamliner | Reverse | 1/12 | 4 | 1/1 · 1/1 · 1/1 | 42.1 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Houston motor train | bri | motor | Reverse | 1/5 | 3 | 1/1 · 1/1 · 1/1 | 36.4 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Texas Zephyr | fw | streamliner | Reverse | 1/8 | 1 | 1/1 · 1/1 · 1/1 | 43.5 | Union Terminal · both ways | Pass | Rail tests · yard inferred
Gulf Coast Special | fw | steam | Reverse | 1/8 | 1 | 1/1 · 1/1 · 1/1 | 35.7 | Union Terminal · both ways | Pass | Rail tests · yard inferred
