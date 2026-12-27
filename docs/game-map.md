# Game map · Prototype 12

March 2, 1947 is the reference date. Open the R&D roadmap and choose **Game map** or **Photo catalog**. The standalone roadmap supports #game-map and #photos. Run `npm test` on Node 24 or later to rebuild both pages and exercise the map, research inventory and gameplay.

## Scope of this milestone

The SVG is a separate illustration. It never changes the simulation or its saved state. The District map remains the place for comparing Census plates. Its evidence checks, percentages and geographic memberships are unchanged.

- Sanborn D08 and survey 26 supply 847 shown footprint sections. The game also has one earlier building whose replacement outline would misrepresent it. Its record stays in the district survey alongside held and excluded sections.
- Downtown has 194 observed street reaches. Widths use the existing paving check in feet when one width is available. The display defaults are 16 ft for Lane, Prather and Exchange Place and 32 ft otherwise. No display width implies an ordinance, sidewalk or field measurement. The inspector keeps existence, alignment, right of way, pavement and sidewalk checks distinct.
- D290 supplies 363 regional street observations and 31 water features from 1934. Continued presence in 1947 is provisional. Each reach is independent. No gap is bridged.
- Transportation 01 supplies 18 modeled fragments, including the route 16 demonstration. The build runs the game's own route, stop and corridor calculations. The illustration rotates these about Record and Commerce. Offsets and stop positions on the display lanes are schematic. Numbered circles mark model limits. They cannot establish service terminals, exact boarding locations, or Sunday operation. Inspect a service for dated checks.
- The next geographic work is the municipal outline and adjacent-city context, then the GIS inventory, freeway removal and evidence-based street restoration. Preserve service lanes, alleys, pedestrian passages and lost streets. Register parks, streetcar track and rail geometry independently. Use Sanborn and dated aerials for additional outlines. No simulated grid extension or contemporary administrative polygon is drawn here.

## Review records

`roadmap/game-review.json` is keyed by section ID, street observation ID, water observation ID or service key. Example keys include C8-P16, dt-main-houston-record and transit/local/16. Store only public evidence identifiers. Keep private material in the research archive.

The seven colors summarize work under the new criteria. They do not replace the roadmap's individual checks. A shown section with a recorded height or probable or confirmed presence, a street with additional reviewed dimensions and a researched transit fragment begin as research underway. Model geometry alone is Phase 0. Review data may override the starting flags. No current record claims final approval.

Each assertion has a value and written basis. Distinguish direct evidence from estimates in the basis and retain conflicting observations in the survey. The gates in `roadmap/game-status.js` require searchLog and archive entries, then the applicable fields. Record both sidewalk sides separately in the underlying survey. For remodeled buildings prefer evidence of the earlier facade. When that fails, use the recognizable surviving appearance and flag modern features individually.

Images use unique source IDs. Record exact, photo, representative, modern and streetView flags as applicable, with sides for street views. Document visibleSides independently. A comparison links a source to a sheet with sideBySide or a count of angles for representative views. Only an explicit review with approvedBy on the approvers list, reviewed and refined can reach green. These are maintainer assertions in version control. There is no public approval form.

## Photo credits

The catalog includes unchanged previews from the research archive with their original license terms. Select a card for attribution and a map link.

- D421, [Dallas Kirby Building 1](https://commons.wikimedia.org/wiki/File:Dallas_Kirby_Building_1.jpg), Andreas Praefcke, October 2009, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- D422, [Dallas, Kirby Building detail 01](https://commons.wikimedia.org/wiki/File:Dallas_-_Kirby_Building_detail_01.jpg), Joe Mabel, May 9, 2011, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

D400, D412 and D420 are external references only. Preserve their dates and limitations in `roadmap/photos.json`. Include no raw archival scans in the distribution.
