# Street register · downtown coverage

March 2, 1947 · Phase 09 · Register version 1

These are bounded audits of downtown survey coverage. The endpoints do not assert historical street termini. Geometry remains in the survey and game sources. For surveyed blocks, directions follow the fixed west-to-east reference. F1 is north and F2 is south.

**Main Street, Market to Austin, both sides** — RD-001-S003, IN-003 to IN-004. Select RD-001-S003-F1 or RD-001-S003-F2 for a single face. See the [usage guide](street-register.md) for queries and validation rules.

## Coverage

| Street | Street ID | Named sections | Segments | Junctions | Grid pieces |
|---|---|---|---:|---:|---:|
| Main Street | RD-001 | None | 15 | 16 | 14 |
| Commerce Street | RD-002 | None | 18 | 19 | 14 |
| Elm Street | RD-003 | None | 17 | 18 | 14 |
| Jackson Street | RD-004 | None | 15 | 16 | 14 |
| Clover Alley | AL-001 | None | 1 | 0 | 0 |
| Taylor Alley | AL-002 | None | 1 | 0 | 0 |
| Unnamed alley | AL-003 | None | 0 | 0 | 0 |
| Unnamed alley | AL-004 | None | 0 | 0 | 0 |
| Unnamed alley | AL-005 | None | 0 | 0 | 0 |

The complete game grid has 246 pieces, including 43 synthetic perimeter links and 194 active interior pieces. The remaining 9 are inactive interior slots. Reviewed but missing: none. Disputed alignments: H/12/-2, V/12/-3.

The graph contains 9389 nodes and 10996 edges. There are 194 downtown observations and 3722 graph feature IDs outside that observation set. These include 17 source rows in outlying.json counted separately in the inventory. Counts describe different source layers and should not be added together.

## Discrepancies and dependencies

A shared grid piece cannot be modified in isolation. Check all associated segments before editing. Multiple-piece matches are source associations, not exact curb positions.

- **H/10/-1** — Shared grid piece: RD-004-S012, RD-004-S013
- **H/10/0** — Shared grid piece: RD-002-S015, RD-002-S016
- **H/12/2** — Shared grid piece: RD-003-S015, RD-003-S016, RD-003-S017
- **H/5/2** — Shared grid piece: RD-003-S006, RD-003-S007
- **H/6/0** — Shared grid piece: RD-002-S008, RD-002-S009
- **H/7/0** — Shared grid piece: RD-002-S010, RD-002-S011
- **H/7/1** — Shared grid piece: RD-001-S009, RD-001-S010
- **H/7/2** — Shared grid piece: RD-003-S009, RD-003-S010
- **H/8/0** — Shared grid piece: RD-002-S011, RD-002-S012
- **H/9/-1** — Shared grid piece: RD-004-S010, RD-004-S011
- **H/9/0** — Shared grid piece: RD-002-S013, RD-002-S014
- **RD-002-S011** — Multiple grid pieces: H/7/0, H/8/0
- **RD-003-S006** — Multiple grid pieces: H/4/2, H/5/2
- **RD-004-S006** — Multiple grid pieces: H/4/-1, H/5/-1

## Main Street

| Segment | From | To | Survey | Grid | D08 sheets | Survey evidence |
|---|---|---|---|---|---|---|
| RD-001-S001 | IN-001 Houston | IN-002 Record | dt-main-houston-record | H/-1/1 | 1 | Probable |
| RD-001-S002 | IN-002 Record | IN-003 Market | dt-main-record-market | H/0/1 | 2 | Probable |
| RD-001-S003 | IN-003 Market | IN-004 Austin | dt-main-market-austin | H/1/1 | 2 | Probable |
| RD-001-S004 | IN-004 Austin | IN-005 Lamar | dt-main-austin-lamar | H/2/1 | 2 | Probable |
| RD-001-S005 | IN-005 Lamar | IN-006 Poydras | dt-main-lamar-poydras | H/3/1 | 3 | Probable |
| RD-001-S006 | IN-006 Poydras | IN-007 Martin | dt-main-poydras-martin | H/4/1 | 3 | Probable |
| RD-001-S007 | IN-007 Martin | IN-008 Murphy | dt-main-martin-murphy | H/5/1 | 3 | Probable |
| RD-001-S008 | IN-008 Murphy | IN-009 Field | dt-main-murphy-field | H/6/1 | 4, 7 | Probable |
| RD-001-S009 | IN-009 Field | IN-010 Exchange Place | dt-main-field-exchangeplace | H/7/1 | 4, 7 | Probable |
| RD-001-S010 | IN-010 Exchange Place | IN-011 Akard (north leg) | dt-main-exchangeplace-akardn | H/7/1 | 4, 7 | Probable |
| RD-001-S011 | IN-011 Akard (north leg) | IN-012 Stone | dt-main-akardn-stone | H/8/1 | 8 | Probable |
| RD-001-S012 | IN-012 Stone | IN-013 Ervay | dt-main-stone-ervay | H/9/1 | 8 | Probable |
| RD-001-S013 | IN-013 Ervay | IN-014 St. Paul | dt-main-ervay-stpaul | H/10/1 | 11 | Probable |
| RD-001-S014 | IN-014 St. Paul | IN-015 Harwood | dt-main-stpaul-harwood | H/11/1 | 11 | Probable |
| RD-001-S015 | IN-015 Harwood | IN-016 Pearl | dt-main-harwood-pearl | H/12/1 | 12 | Probable |

## Commerce Street

| Segment | From | To | Survey | Grid | D08 sheets | Survey evidence |
|---|---|---|---|---|---|---|
| RD-002-S001 | IN-017 Houston | IN-018 Record | dt-commerce-houston-record | H/-1/0 | 1 | Probable |
| RD-002-S002 | IN-018 Record | IN-019 Market | dt-commerce-record-market | H/0/0 | 2 | Probable |
| RD-002-S003 | IN-019 Market | IN-020 Austin | dt-commerce-market-austin | H/1/0 | 2 | Probable |
| RD-002-S004 | IN-020 Austin | IN-021 Lamar | dt-commerce-austin-lamar | H/2/0 | 2 | Probable |
| RD-002-S005 | IN-021 Lamar | IN-022 Poydras | dt-commerce-lamar-poydras | H/3/0 | 3 | Probable |
| RD-002-S006 | IN-022 Poydras | IN-023 Martin | dt-commerce-poydras-martin | H/4/0 | 3, 7 | Probable |
| RD-002-S007 | IN-023 Martin | IN-024 Murphy | dt-commerce-martin-murphy | H/5/0 | 3, 7 | Probable |
| RD-002-S008 | IN-024 Murphy | IN-025 Kendall | dt-commerce-murphy-kendall | H/6/0 | 3, 7 | Probable |
| RD-002-S009 | IN-025 Kendall | IN-026 Field | dt-commerce-kendall-field | H/6/0 | 7 | Probable |
| RD-002-S010 | IN-026 Field | IN-027 Akard | dt-commerce-field-akard | H/7/0 | 7 | Probable |
| RD-002-S011 | IN-027 Akard | IN-028 Akard (north leg) | dt-commerce-akard-akardn | H/7/0, H/8/0 | 7, 8 | Inferred |
| RD-002-S012 | IN-028 Akard (north leg) | IN-029 Browder | dt-commerce-akardn-browder | H/8/0 | 8 | Probable |
| RD-002-S013 | IN-029 Browder | IN-030 Lane | dt-commerce-browder-lane | H/9/0 | 8 | Probable |
| RD-002-S014 | IN-030 Lane | IN-031 Ervay | dt-commerce-lane-ervay | H/9/0 | 8 | Probable |
| RD-002-S015 | IN-031 Ervay | IN-032 Prather | dt-commerce-ervay-prather | H/10/0 | 11 | Probable |
| RD-002-S016 | IN-032 Prather | IN-033 St. Paul | dt-commerce-prather-stpaul | H/10/0 | 11 | Probable |
| RD-002-S017 | IN-033 St. Paul | IN-034 Harwood | dt-commerce-stpaul-harwood | H/11/0 | 11 | Probable |
| RD-002-S018 | IN-034 Harwood | IN-035 Pearl | dt-commerce-harwood-pearl | H/12/0 | 12, 15 | Probable |

## Elm Street

| Segment | From | To | Survey | Grid | D08 sheets | Survey evidence |
|---|---|---|---|---|---|---|
| RD-003-S001 | IN-036 Houston | IN-037 Record | dt-elm-houston-record | H/-1/2 | 1 | Probable |
| RD-003-S002 | IN-037 Record | IN-038 Market | dt-elm-record-market | H/0/2 | 2 | Probable |
| RD-003-S003 | IN-038 Market | IN-039 Austin | dt-elm-market-austin | H/1/2 | 2 | Probable |
| RD-003-S004 | IN-039 Austin | IN-040 Lamar | dt-elm-austin-lamar | H/2/2 | 2 | Probable |
| RD-003-S005 | IN-040 Lamar | IN-041 Poydras | dt-elm-lamar-poydras | H/3/2 | 3 | Probable |
| RD-003-S006 | IN-041 Poydras | IN-042 Griffin | dt-elm-poydras-griffin | H/4/2, H/5/2 | 3 | Probable |
| RD-003-S007 | IN-042 Griffin | IN-043 Murphy | dt-elm-griffin-murphy | H/5/2 | 3, 4 | Probable |
| RD-003-S008 | IN-043 Murphy | IN-044 Field | dt-elm-murphy-field | H/6/2 | 4 | Probable |
| RD-003-S009 | IN-044 Field | IN-045 Exchange Place | dt-elm-field-exchangeplace | H/7/2 | 4 | Probable |
| RD-003-S010 | IN-045 Exchange Place | IN-046 Akard (north leg) | dt-elm-exchangeplace-akardn | H/7/2 | 4 | Probable |
| RD-003-S011 | IN-046 Akard (north leg) | IN-047 Stone | dt-elm-akardn-stone | H/8/2 | 8, 9 | Probable |
| RD-003-S012 | IN-047 Stone | IN-048 Ervay | dt-elm-stone-ervay | H/9/2 | 8, 9 | Probable |
| RD-003-S013 | IN-048 Ervay | IN-049 St. Paul | dt-elm-ervay-stpaul | H/10/2 | 10, 11 | Probable |
| RD-003-S014 | IN-049 St. Paul | IN-050 Harwood | dt-elm-stpaul-harwood | H/11/2 | 10, 11 | Probable |
| RD-003-S015 | IN-050 Harwood | IN-051 Olive | dt-elm-harwood-olive | H/12/2 | 12 | Probable |
| RD-003-S016 | IN-051 Olive | IN-052 Pearl | dt-elm-olive-pearl | H/12/2 | 12 | Probable |
| RD-003-S017 | IN-052 Pearl | IN-053 Pearl (north leg) | dt-elm-pearl-pearln | H/12/2 | 12 | Inferred |

## Jackson Street

| Segment | From | To | Survey | Grid | D08 sheets | Survey evidence |
|---|---|---|---|---|---|---|
| RD-004-S001 | IN-054 Houston | IN-055 Record | dt-jackson-houston-record | H/-1/-1 | 1, 47 | Probable |
| RD-004-S002 | IN-055 Record | IN-056 Market | dt-jackson-record-market | H/0/-1 | 2, 48 | Probable |
| RD-004-S003 | IN-056 Market | IN-057 Austin | dt-jackson-market-austin | H/1/-1 | 2, 48 | Probable |
| RD-004-S004 | IN-057 Austin | IN-058 Lamar | dt-jackson-austin-lamar | H/2/-1 | 2, 48 | Probable |
| RD-004-S005 | IN-058 Lamar | IN-059 Poydras | dt-jackson-lamar-poydras | H/3/-1 | 3, 49 | Probable |
| RD-004-S006 | IN-059 Poydras | IN-060 Kendall | dt-jackson-poydras-kendall | H/4/-1, H/5/-1 | 3, 7, 49 | Probable |
| RD-004-S007 | IN-060 Kendall | IN-061 Field | dt-jackson-kendall-field | H/6/-1 | 7, 49 | Probable |
| RD-004-S008 | IN-061 Field | IN-062 Akard | dt-jackson-field-akard | H/7/-1 | 7 | Probable |
| RD-004-S009 | IN-062 Akard | IN-063 Browder | dt-jackson-akard-browder | H/8/-1 | 8, 52 | Probable |
| RD-004-S010 | IN-063 Browder | IN-064 Lane | dt-jackson-browder-lane | H/9/-1 | 8, 52 | Probable |
| RD-004-S011 | IN-064 Lane | IN-065 Ervay | dt-jackson-lane-ervay | H/9/-1 | 8, 52 | Probable |
| RD-004-S012 | IN-065 Ervay | IN-066 Prather | dt-jackson-ervay-prather | H/10/-1 | 11 | Probable |
| RD-004-S013 | IN-066 Prather | IN-067 St. Paul | dt-jackson-prather-stpaul | H/10/-1 | 11 | Probable |
| RD-004-S014 | IN-067 St. Paul | IN-068 Harwood | dt-jackson-stpaul-harwood | H/11/-1 | 11 | Probable |
| RD-004-S015 | IN-068 Harwood | IN-069 Pearl | dt-jackson-harwood-pearl | H/12/-1 | 15 | Probable |

## Clover Alley · AL-001

Between Commerce and Canton · Deep Ellum street plans. Continuations beyond the study remain unresolved.

AL-001-S001 · trace-canton-east

## Taylor Alley · AL-002

Deep Ellum · south of Taylor · Sanborn · 23 and 24

AL-002-S001 · Taylor Alley

## Unnamed alley · AL-003

Main and Elm · Murphy to Field · Behind 1209 Main · Sanborn sheet 4

Linked blocks · RD-001-S008, RD-003-S008

## Unnamed alley · AL-004

Commerce and Main · Lamar to Poydras · By 908 Main · Sanborn sheet 3

Linked blocks · RD-001-S005, RD-002-S005

## Unnamed alley · AL-005

Main and Elm · Akard to Stone · A. Harris annexes · National Register 96001015, pp. 6–7

Linked blocks · RD-001-S011, RD-003-S011

## Unassigned same-name features

Check continuity and period names before extending a card. Graph presence does not establish street identity.

| Source ID | Source label | Graph edges | Review |
|---|---|---:|---|
| bus-elmWest-1 | Elm | 1 | check continuity and historical identity |
| bus-west-1 | Commerce | 1 | check continuity and historical identity |
| bus-west-11 | Commerce | 0 | check absence from graph |
| bus-west-18 | West Commerce | 0 | check absence from graph |
| bus-west-3 | Commerce | 1 | check continuity and historical identity |
| bus-west-5 | Commerce | 1 | check continuity and historical identity |
| bus-west-7 | Commerce | 2 | check continuity and historical identity |
| bus-west-9 | Commerce | 1 | check continuity and historical identity |
| car-commerce-4 | Commerce | 1 | check continuity and historical identity |
| car-junius-1 | Main | 2 | check continuity and historical identity |
| estimate-079f9b69562f24 | COMMERCE ST | 4 | check continuity and historical identity |
| estimate-2436f8afacc1e6 | MAIN ST | 5 | check continuity and historical identity |
| estimate-5c72ef783534a3 | COMMERCE ST | 1 | check continuity and historical identity |
| estimate-604df11e2ed544 | MAIN ST | 2 | check continuity and historical identity |
| estimate-691e3c22a3fcb8 | JACKSON ST | 3 | check continuity and historical identity |
| estimate-6f5c4045acb3d1 | W COMMERCE ST | 1 | check continuity and historical identity |
| estimate-787f535c532fd1 | MAIN ST | 1 | check continuity and historical identity |
| estimate-96fa0d78affdcf | W COMMERCE ST | 1 | check continuity and historical identity |
| estimate-9e67657101541f | COMMERCE ST | 1 | check continuity and historical identity |
| estimate-b2d355ad276443 | W COMMERCE ST | 3 | check continuity and historical identity |
| estimate-b9fbfd89c42a4a | ELM ST | 7 | check continuity and historical identity |
| estimate-be0b0086b40be0 | COMMERCE ST | 2 | check continuity and historical identity |
| estimate-d35998dc828bc3 | ELM ST | 2 | check continuity and historical identity |
| estimate-d70db77fcec541 | W COMMERCE ST | 1 | check continuity and historical identity |
| estimate-f2c480be8a07c4 | ELM ST | 6 | check continuity and historical identity |
| estimate-f8d6a7525809d9 | MAIN ST | 1 | check continuity and historical identity |
| R11-051 | Commerce | 3 | check continuity and historical identity |
| return-commerce | Commerce | 5 | check continuity and historical identity |
| return-elm | Elm | 3 | check continuity and historical identity |
| return-main | Main | 5 | check continuity and historical identity |
| trace-commerce-east | Commerce | 8 | check continuity and historical identity |
| trace-elm-east | Elm | 6 | check continuity and historical identity |
| trace-main-east | Main | 7 | check continuity and historical identity |

## Network exceptions

Network-wide checks include 16 repair groups and 76 compiled joins from 78 source proposals. Unmatched proposals are listed for review, without inferring a missing connection.

- Join proposal — estimate-d37f7ab5edd6bf and R14-062
- Join proposal — estimate-1d2c24bdba2d1d and estimate-182f83a3b14a6f
- Retired estimate-04f60c2632fd68 → return-houston. The 113 ft offset fragment has no junctions. The period alignment already serves this block.
- Retired estimate-ce93a0fb33aefd → return-houston. Remove the repeated approach at McKinney. Preserve the lead north of McKinney for a grade check at Lamar Viaduct.

Rebuild with `npm run streets` in this checkout. The full local review data is written to `reports/street-register.json`.
