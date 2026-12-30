# Atlas 06 · Trinity River at Houston Street

## Pilot decision · 30 December 2026

The Houston Street Viaduct (BR-002) already carries playable bus services including Route 20. Use the crossing of the registered channel and bus corridor as station zero. TR-001 section S001 covers 290 m toward Oak Cliff and 640 m toward downtown. Limit reconstruction to this river reach, from 38 m upstream to 113 m downstream of the roadway axis. Preserve the neighboring alignment upstream, the existing bus paths, and the flat outlying portions of the viaduct. The limits are game transitions, not historic abutments.

* [HAER TX-33, engineering history, sheets 4–5](https://tile.loc.gov/storage-services/master/pnp/habshaer/tx/tx0700/tx0759/data/tx0759data.pdf#page=4) describes the reinforced concrete arches, trestles, changes to the river in the early 1930s, pier repairs and resurfacing. The girder over the old channel does not locate the river in 1947.
* [Dallas skyline from Oak Cliff, 1937](https://texashistory.unt.edu/ark:/67531/metapth834052/) and [Dallas Public Library, viaduct view](https://dallaslibrary.recollectcms.com/nodes/view/4222) provide period context. [SMU flood photograph](https://digitalcollections.smu.edu/digital/collection/mav/id/32) shows a different water stage.
* Use the registered Trinity centerline and width and the in-game approach alignments. Keep the road at Dallas local zero. Treat the river surface, bed, bank, levee and floodplain heights as separate design controls. There is no verified vertical datum tie. The deck envelope must accommodate the spread of existing routes. Span rhythm follows the documented 71 ft 6 in arches. Pier stations, parapets, lighting and the transitions back to flat scenery are interpretations.

## Scope and review

Catalog continuous landforms by TR id and split long corridors into named sections. Keep minor slopes in their parent section. Detail 0 is the default flat district, 1 a generalized transition or floodplain, 2 a controlled section including banks, levees, approaches or a cut. Promote only with evidence for the feature and a gameplay or visual need. Record elevations in survey metres, with feet for Atlas readers. Keep flat ties at the boundary, exclude the wet bed from pedestrian travel and verify both levels independently. Compare the same camera run with the published build before expanding the reach.

## Implemented reach

Open `atlas/index.html#terrain/TR-001` or `#bridges/BR-002`. The shared section also links TR-002 and TR-003, the two levees. In play, R opens the Atlas. On foot, select any of the five walking destinations at the bottom of the record. Use M for the in-game map.

The road runs from station −290 m to +640 m in the local grid. The channel runs obliquely across it. Within the modeled floodway the water is at −19 m, the bed at −22 m, the floodplain at −14 m and both levee crests at −4 m. The two end profiles meet flat ground. Within the detailed reach, `model/elevations.json` supplies the controls for the game and the interactive Atlas. The 3D study clips the margins to show the channel section.

A narrow continuation follows the registered river beyond the detailed patch, from 320 m upstream to 340 m downstream. Water remains level between −95 m and +199 m and eases into the legacy flat river beyond that. Adjacent crossings retain their street and streetcar grades with simple supports. These are continuity measures outside BR-002. The regional coach approach now shares the local bus alignment. The former straight shortcut missed the deck.

## Reproducing the checks

Run `npm run build` and `npm run test:terrain`. The latter checks walking in both directions, water and grade ties, support collisions, deck assignment, the neighboring streetcar crossing, mapped structures and entrances. The pilot does not intersect an authored building entrance. Run `node tests/bridge-browser.cjs` with Playwright and Chrome for both bridge pages, the terrain directory, diagrams, views, audit drawer, responsive layout, map links and in-game visits.

Preserve `index.html` from the published merge `1ef0580` as `reports/phase06-baseline.html` before building the feature. Compare the same 80 camera poses over three timed traversals after a warm-up pass.

```powershell
node tests/standalone.cjs --profile reports/phase06-baseline.html --trinity-profile
node tests/standalone.cjs --profile dist/index.html --trinity-profile
```

| Recording WebGL, 240 frames | Published | Phase 06 |
| --- | ---: | ---: |
| Median CPU frame submission | 5.418 ms | 2.179 ms |
| 95th percentile | 21.276 ms | 19.713 ms |
| Peak tracked geometry buffers | 90.56 MiB | 91.25 MiB |
| Live buffers at end | 89.63 MiB | 90.31 MiB |
| Average vertices submitted | 1,403,844 | 1,392,175 |

These are measurements from a single local comparison. The recording renderer counts buffer allocations and CPU submission time. GPU rendering, total process memory and display frame rate require separate measurements on a target machine.
