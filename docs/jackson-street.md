# Jackson Street on March 2, 1947

[Open Jackson](../atlas/index.html#streets/RD-004) and turn on **Modern Jackson**. Blue dashes trace Dallas pavement records. Purple shows the two pedestrian ways mapped near Akard. A maintenance record can outlast motor access.

The reconstruction covers **5,302.33 ft (1.00 mi)** from Houston to Preston, now South Cesar Chavez Boulevard. Its 16 blocks have 18 junctions and 32 faces. At Pearl follow the cross street about 40 ft north to pick up the last block. The two Jackson runs share a station number at the transfer. Mileage excludes the distance on Pearl.

## Which Jackson?

- **Houston** is the western working limit. D08 sheets 1 and 47, the [Union Terminal map](https://dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Landmark%20Structures/Union%20Station%20Terminal%20Ord%2015382.pdf#page=6) and the Dallas street inventory support the tie. West of Houston OSM way 276439909 is a private parking aisle. The extent of public access on station land in March 1947 remains open.
- **The 2100 block** appears after South Pearl in the [1942–43 directory, p. 1185](https://texashistory.unt.edu/ark:/67531/metapth806914/m1/1193/) and after Pearl Expressway in the [1955 directory, p. 1470](https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1464/). Both continue through the 2120s. The directories bound the reach without fixing its curb line. Use the registered crossing at Preston, following the [city land record for the street name](https://citysecretary2.dallascityhall.com/resolutions/2013/05-22-13/13-0907.PDF#page=20). Its precise position in March remains approximate.
- **West Jackson** has a separate Cement City entry in the first guide and appears as renamed Pollard in the second. Exclude it and J. B. Jackson Jr. Boulevard. Neither continues this downtown road.

## Decisions by reach

All dimensions are in feet. Side order is north then south looking east. Walks are full widths. A clear pedestrian path and legal right-of-way require separate readings. The model uses two-way travel as a working assumption. The exact March traffic order is still needed.

| Blocks | Reach | Pavement | Walks | Decision |
|---|---|---:|---:|---|
| S001–004 | Houston to Lamar | 52 | 14 / 14 | Keep four lanes and parallel curb use in the inherited section. City paving gives 50. The [2005 access study](https://dallascityhall.com/departments/pnv/Documents/Comprehensive%20Transportation%20Plan%20for%20the%20Dallas%20Central%20Business%20District%202005.pdf#page=26) considered closures either side of Austin. Retain both blocks. |
| S005–007 | Lamar to Field | 36 | 5.75–8.25 | Keep two lanes, the Poydras and Kendall ties and the inherited width change at Lamar. Dallas gives 30 on the local records. The [CBD table, p. 7](https://dallascityhall.com/departments/transportation/DCH%20Documents/Transportation_Planning/pdf/2023-09_CBD_Plan_Table.pdf#page=7) extends the 50 ft section toward Griffin. Its 1971 ordinance reference establishes a later westbound plan. |
| S008–009 | Field to Browder | 36 | 6.5–7.5 | Retain the road across Akard. The [2017 ordinance](https://citysecretary2.dallascityhall.com/resolutions/2017/04-12-17/17-0644.pdf#page=2) set vehicle closure limits inside both blocks, 190 ft west of Akard to 350 ft west of Lane. A [2018 construction report](https://www.bisnow.com/news/dallas-ft-worth/mixed-use/att-pours-100m-into-downtown-campus-revamp-adds-food-and-retail-88673) describes the closure. Inventory inspections from 2017 and 2018 record a westbound pavement. The mapped pedestrian space has different access rules. |
| S010–013 | Browder to St. Paul | 36 | 6–8 | Split the two shared grid pieces at Lane and Prather. A [1947 photograph of Ross Graves’ Cafe](https://flashbackdallas.com/2021/05/03/ross-graves-cafe-1800-jackson-1947/) places 1800 Jackson on the south side at Prather. It supplies context without establishing a doorway station. |
| S014–015 | St. Paul to Pearl | 36 | 6–8 | Preserve the grid ties. Later paving gives 30 and the city plan describes 31. The two modern Pearl leads are parallel alternatives. Keep them separate. |
| S016 | Pearl east leg to Preston | 36 | 7 / 7 | Carry S015 across Pearl. The [2018 commission docket](https://dallascityhall.com/government/meetings/DCH%20Documents/plan-commission/10-4-2018_CPC%20Docket.pdf#page=103) distinguishes the previous 36 ft plan from two eastbound travel lanes in operation. The [amended plan](https://dallascityhall.com/departments/transportation/DCH%20Documents/Transportation_Planning/pdf/2023-09_CBD_Plan_Table.pdf#page=7) specifies westbound travel, parking and a bicycle facility. Later readings of 45 existing, 46 proposed and 50 in the pavement file describe different records. The earlier curb locations are open. |

The first 15 blocks retain the D08 sheet references and the working grid sections informed by D288. Poydras to Kendall measures 692 ft on the registered line and 536 ft in the game. Kendall to Field measures 112 and 259 respectively. Inspect both together. Street stations follow mapped length. The block slider uses the local game span.

The registered east leg uses the middle of estimate-691e3c22a3fcb8 with the intermediate geometry retained. Its ties lie on dt-pearl-jackson-commerce and estimate-20247409660867. Trim the 3 ft west lead and the 49.65 ft crossing past Preston. The 39.64 ft offset on Pearl could reflect alignment changes or registration error. Preserve it until a dated tie resolves the difference. Do not draw a diagonal connector.

## Three records

1. Modern observations include [Dallas layers](../atlas/jackson-dallas.json), [OSM](../atlas/jackson-osm.json) and [query URLs](../atlas/jackson-queries.json). Retrieved December 31, 2026 in WGS84. Dallas inspection dates vary. Keep original codes. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
2. The [evidence ledger](../atlas/jackson-history.json) keeps dated events, page locators, alternative interpretations and nulls for open questions. A plan date does not establish an opening date.
3. The [decision register](../atlas/jackson-model.json) gives geometry, profiles, claims, assumptions and source IDs by permanent block ID. The [adapter](../atlas/jackson-street.mjs) checks the graph ties, inherited pieces and matches. Preserve the source grid on refresh.

Dallas Area Roads layers 1 and 2 match all 24 pavement rows. Zero widths on 48161 and 67665 supply no measurement. The latter overlaps only the edge of the last block. There are 14 CBD sections, no separate named thoroughfare row, 45 lights, 13 street signs, 11 signals, 40 ramps, 40 walk rows and one missing-walk record. A null walk width does not mean a zero-width sidewalk. Twelve of 13 named OSM ways overlap Jackson. The last terrain crossing of 35 lies beyond Preston. The 34 others are modern contour intersections along the continuous Dallas alignment via 82622. They do not measure 1947 road height. Local zero is a profile assumption.

Match lines with a vertex within 100 ft and projected overlap greater than the smaller of 15 ft and half the projected span. Check split leads manually. Use 100 ft for point proximity and 130 ft for signals with 70 ft station padding. Join sidewalks and ramps by SB_ID. Repeated matches may span several blocks. Avoid adding their lengths or widths. Missing evidence includes March grades, surfacing, drainage, hardware, utilities and precise limits of road use.

## Reproduction and delivery

~~~sh
node atlas/street-audit.mjs RD-004
node tools/street-preflight.mjs jackson atlas RD-004
npm run streets
npm run coverage:review
python tools/street-package.py jackson
node tools/street-smoke.cjs jackson "reports/Jackson Street 1947 - Atlas.html" S006 S009 S013
~~~

Refresh candidates with **python tools/main-reference.py --street jackson**. Append **reports/jackson-raw** to replay the cached responses. Review **reports/jackson-review** against the saved edition before replacing any file. Coverage review is needed for inventory changes.

RD-004-DT still selects Houston through Pearl. Only these 15 blocks have linked frontage and game traversal checks. S016 has two unassigned faces. The CSV has one row per block. GIS centerlines retain the gap and signed curb offsets. Pavement and sidewalk polygons extend to crossing centers and can overlap other streets. They represent design envelopes. Profiles use local feet. Modern layers remain separate.
