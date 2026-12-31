# Street register · Atlas coverage

March 2, 1947 · Phase 09 · Register version 1

Main, Commerce, Elm and Jackson extend beyond the downtown grid. See [Main Street](main-street.md), [Commerce Street](commerce-street.md), [Elm Street](elm-street.md) and [Jackson Street](jackson-street.md) for sources and assumptions. The [Wood Street assessment](wood-street.md) explains the conflicting endpoint accounts. See [Young Street](young-street.md) for the lost Preston block. [Pacific Avenue](pacific-street.md) separates the Hawkins ties and the South Pacific listings. The endpoints do not assert historical street termini. Geometry remains in the survey and game sources. For surveyed blocks, directions follow the fixed west-to-east reference. F1 is north and F2 is south.

**Main Street, Market to Austin, both sides** — RD-001-S003, IN-003 to IN-004. Select RD-001-S003-F1 or RD-001-S003-F2 for a single face. See the [usage guide](street-register.md) for queries and validation rules.

## Coverage

| Street | Street ID | Named sections | Segments | Junctions | Grid pieces |
|---|---|---|---:|---:|---:|
| Main Street | RD-001 | None | 35 | 36 | 14 |
| Commerce Street | RD-002 | None | 71 | 72 | 14 |
| Elm Street | RD-003 | None | 40 | 42 | 14 |
| Jackson Street | RD-004 | None | 16 | 18 | 14 |
| Wood Street | RD-005 | None | 14 | 15 | 14 |
| Young Street | RD-006 | None | 16 | 17 | 14 |
| Pacific Avenue | RD-007 | None | 24 | 26 | 14 |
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
- **H/11/-2** — Shared grid piece: RD-005-S012, RD-005-S013
- **H/11/-3** — Shared grid piece: RD-006-S012, RD-006-S013
- **H/12/-2** — Disputed alignment
- **H/12/2** — Shared grid piece: RD-003-S015, RD-003-S016, RD-003-S017
- **H/12/3** — Shared grid piece: RD-007-S012, RD-007-S013
- **H/4/-2** — Shared grid piece: RD-005-S006, RD-005-S007
- **H/5/2** — Shared grid piece: RD-003-S006, RD-003-S007
- **H/5/3** — Shared grid piece: RD-007-S006, RD-007-S007
- **H/6/-3** — Shared grid piece: RD-006-S006, RD-006-S007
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
- **RD-005-S007** — Multiple grid pieces: H/4/-2, H/5/-2, H/6/-2
- **RD-006-S006** — Multiple grid pieces: H/4/-3, H/5/-3, H/6/-3
- **RD-007-S006** — Multiple grid pieces: H/4/3, H/5/3
- **RD-007-S007** — Multiple grid pieces: H/5/3, H/6/3
- **RD-007-S009** — Multiple grid pieces: H/8/3, H/9/3

## Main Street

| Segment | From | To | Survey | Grid | D08 sheets | Survey evidence |
|---|---|---|---|---|---|---|
| RD-001-S000 | IN-070 Commerce fork | IN-001 Houston | plaza |  |  | Inferred |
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
| RD-001-S016 | IN-016 Pearl | IN-071 Preston | approach |  |  | Inferred |
| RD-001-S017 | IN-071 Preston | IN-072 Hawkins | approach |  |  | Inferred |
| RD-001-S018 | IN-072 Hawkins | IN-073 Crossing near Good | approach |  |  | Inferred |
| RD-001-S019 | IN-073 Crossing near Good | IN-074 Good | approach |  |  | Inferred |
| RD-001-S020 | IN-074 Good | IN-075 Pryor | ellum |  |  | Inferred |
| RD-001-S021 | IN-075 Pryor | IN-076 Crowdus | ellum |  |  | Inferred |
| RD-001-S022 | IN-076 Crowdus | IN-077 Oakland | ellum |  |  | Inferred |
| RD-001-S023 | IN-077 Oakland | IN-078 Walton | ellum |  |  | Inferred |
| RD-001-S024 | IN-078 Walton | IN-079 Bopp | ellum |  |  | Inferred |
| RD-001-S025 | IN-079 Bopp | IN-080 Murray | ellum |  |  | Inferred |
| RD-001-S026 | IN-080 Murray | IN-081 Trunk | ellum |  |  | Inferred |
| RD-001-S027 | IN-081 Trunk | IN-082 Second | ellum |  |  | Inferred |
| RD-001-S028 | IN-082 Second | IN-083 Exposition | ellum |  |  | Inferred |
| RD-001-S029 | IN-083 Exposition | IN-084 City Lane | east |  |  | Inferred |
| RD-001-S030 | IN-084 City Lane | IN-085 Washington | east |  |  | Inferred |
| RD-001-S031 | IN-085 Washington | IN-086 Hill | east |  |  | Inferred |
| RD-001-S032 | IN-086 Hill | IN-087 Haskell | east |  |  | Inferred |
| RD-001-S033 | IN-087 Haskell | IN-088 Peak | east |  |  | Inferred |
| RD-001-S034 | IN-088 Peak | IN-089 Columbia | east |  |  | Inferred |

## Commerce Street

| Segment | From | To | Survey | Grid | D08 sheets | Survey evidence |
|---|---|---|---|---|---|---|
| RD-002-S100 | IN-113 Cement plant | IN-114 Lone Star | west |  |  | Inferred |
| RD-002-S101 | IN-114 Lone Star | IN-115 Hampton | west |  |  | Inferred |
| RD-002-S102 | IN-115 Hampton | IN-116 Ivanhoe | west |  |  | Inferred |
| RD-002-S103 | IN-116 Ivanhoe | IN-117 Brundrette | west |  |  | Inferred |
| RD-002-S104 | IN-117 Brundrette | IN-118 Darien | west |  |  | Inferred |
| RD-002-S105 | IN-118 Darien | IN-119 Hearne | west |  |  | Inferred |
| RD-002-S106 | IN-119 Hearne | IN-120 Vilbig | west |  |  | Inferred |
| RD-002-S107 | IN-120 Vilbig | IN-121 Navaro | west |  |  | Inferred |
| RD-002-S108 | IN-121 Navaro | IN-122 Neal | west |  |  | Inferred |
| RD-002-S109 | IN-122 Neal | IN-123 Edgefield | west |  |  | Inferred |
| RD-002-S110 | IN-123 Edgefield | IN-124 Ormsby | west |  |  | Inferred |
| RD-002-S111 | IN-124 Ormsby | IN-125 Obenchain | west |  |  | Inferred |
| RD-002-S112 | IN-125 Obenchain | IN-126 Sylvan | west |  |  | Inferred |
| RD-002-S113 | IN-126 Sylvan | IN-127 Evanston | shops |  |  | Inferred |
| RD-002-S114 | IN-127 Evanston | IN-128 Spencer | shops |  |  | Inferred |
| RD-002-S115 | IN-128 Spencer | IN-129 Topeka | shops |  |  | Inferred |
| RD-002-S116 | IN-129 Topeka | IN-130 Yuma | shops |  |  | Inferred |
| RD-002-S117 | IN-130 Yuma | IN-131 Beaver | shops |  |  | Inferred |
| RD-002-S118 | IN-131 Beaver | IN-132 Fort Worth | shops |  |  | Inferred |
| RD-002-S119 | IN-132 Fort Worth | IN-133 Pittman | avenue |  |  | Inferred |
| RD-002-S120 | IN-133 Pittman | IN-134 Haslett | avenue |  |  | Inferred |
| RD-002-S121 | IN-134 Haslett | IN-135 Sulphur | avenue |  |  | Inferred |
| RD-002-S122 | IN-135 Sulphur | IN-136 May | avenue |  |  | Inferred |
| RD-002-S123 | IN-136 May | IN-137 Hardwick | avenue |  |  | Inferred |
| RD-002-S124 | IN-137 Hardwick | IN-138 Wales | avenue |  |  | Inferred |
| RD-002-S125 | IN-138 Wales | IN-139 Langford | avenue |  |  | Inferred |
| RD-002-S126 | IN-139 Langford | IN-140 Republic | avenue |  |  | Inferred |
| RD-002-S127 | IN-140 Republic | IN-141 Beckley | avenue |  |  | Inferred |
| RD-002-S128 | IN-141 Beckley | IN-142 West levee | avenue |  |  | Inferred |
| RD-002-S129 | IN-142 West levee | IN-143 East levee | bridge |  |  | Inferred |
| RD-002-S130 | IN-143 East levee | IN-144 Industrial | industrial |  |  | Inferred |
| RD-002-S131 | IN-144 Industrial | IN-145 Plaza split | industrial |  |  | Inferred |
| RD-002-S000 | IN-145 Plaza split | IN-017 Houston | plaza |  |  | Inferred |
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
| RD-002-S019 | IN-035 Pearl | IN-146 Preston | approach |  |  | Inferred |
| RD-002-S020 | IN-146 Preston | IN-147 Hawkins | approach |  |  | Inferred |
| RD-002-S021 | IN-147 Hawkins | IN-148 Near Good | approach |  |  | Inferred |
| RD-002-S022 | IN-148 Near Good | IN-149 Good | approach |  |  | Inferred |
| RD-002-S023 | IN-149 Good | IN-150 Henry | ellum |  |  | Inferred |
| RD-002-S024 | IN-150 Henry | IN-151 Pryor | ellum |  |  | Inferred |
| RD-002-S025 | IN-151 Pryor | IN-152 Crowdus | ellum |  |  | Inferred |
| RD-002-S026 | IN-152 Crowdus | IN-153 Oakland | ellum |  |  | Inferred |
| RD-002-S027 | IN-153 Oakland | IN-154 Walton | ellum |  |  | Inferred |
| RD-002-S028 | IN-154 Walton | IN-155 Bopp | ellum |  |  | Inferred |
| RD-002-S029 | IN-155 Bopp | IN-156 Murray | ellum |  |  | Inferred |
| RD-002-S030 | IN-156 Murray | IN-157 Trunk | ellum |  |  | Inferred |
| RD-002-S031 | IN-157 Trunk | IN-158 Second | ellum |  |  | Inferred |
| RD-002-S032 | IN-158 Second | IN-159 Exposition | bend |  |  | Inferred |
| RD-002-S033 | IN-159 Exposition | IN-160 Canton | bend |  |  | Inferred |
| RD-002-S034 | IN-160 Canton | IN-161 East Side | fair |  |  | Inferred |
| RD-002-S035 | IN-161 East Side | IN-162 Benson | fair |  |  | Inferred |
| RD-002-S036 | IN-162 Benson | IN-163 Willow | fair |  |  | Inferred |
| RD-002-S037 | IN-163 Willow | IN-164 Ash | fair |  |  | Inferred |
| RD-002-S038 | IN-164 Ash | IN-165 Parry | fair |  |  | Inferred |

## Elm Street

The two Elm legs meet Carroll about 47 ft apart. Follow Carroll between them.

| Segment | From | To | Survey | Grid | D08 sheets | Survey evidence |
|---|---|---|---|---|---|---|
| RD-003-S000 | IN-070 Commerce fork | IN-036 Houston | plaza |  |  | Inferred |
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
| RD-003-S018 | IN-053 Pearl (north leg) | IN-090 Preston | approach |  |  | Inferred |
| RD-003-S019 | IN-090 Preston | IN-091 Hawkins | approach |  |  | Inferred |
| RD-003-S020 | IN-091 Hawkins | IN-092 Good | approach |  |  | Inferred |
| RD-003-S021 | IN-092 Good | IN-093 Crowdus | ellum |  |  | Inferred |
| RD-003-S022 | IN-093 Crowdus | IN-094 Oakland | ellum |  |  | Inferred |
| RD-003-S023 | IN-094 Oakland | IN-095 Walton | ellum |  |  | Inferred |
| RD-003-S024 | IN-095 Walton | IN-096 Bopp | ellum |  |  | Inferred |
| RD-003-S025 | IN-096 Bopp | IN-097 Trunk | ellum |  |  | Inferred |
| RD-003-S026 | IN-097 Trunk | IN-098 Second | ellum |  |  | Inferred |
| RD-003-S027 | IN-098 Second | IN-099 Exposition | second |  |  | Inferred |
| RD-003-S028 | IN-099 Exposition | IN-100 Washington | east |  |  | Inferred |
| RD-003-S029 | IN-100 Washington | IN-101 Hill | east |  |  | Inferred |
| RD-003-S030 | IN-101 Hill | IN-102 Haskell | east |  |  | Inferred |
| RD-003-S031 | IN-102 Haskell | IN-103 Peak | east |  |  | Inferred |
| RD-003-S032 | IN-103 Peak | IN-104 Alcalde | peak |  |  | Inferred |
| RD-003-S033 | IN-104 Alcalde | IN-105 Carroll (south) | peak |  |  | Inferred |
| RD-003-S034 | IN-106 Carroll (north) | IN-107 Colson | lane |  |  | Inferred |
| RD-003-S035 | IN-107 Colson | IN-108 Cisco | lane |  |  | Inferred |
| RD-003-S036 | IN-108 Cisco | IN-109 Prairie | lane |  |  | Inferred |
| RD-003-S037 | IN-109 Prairie | IN-110 Fitzhugh | lane |  |  | Inferred |
| RD-003-S038 | IN-110 Fitzhugh | IN-111 Barry | lane |  |  | Inferred |
| RD-003-S039 | IN-111 Barry | IN-112 Collett | lane |  |  | Inferred |

## Jackson Street

The east leg begins about 40 ft north along Pearl. The transfer is outside Jackson mileage.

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
| RD-004-S016 | IN-166 Pearl (east leg) | IN-167 Preston | east |  |  | Inferred |

## Wood Street

| Segment | From | To | Survey | Grid | D08 sheets | Survey evidence |
|---|---|---|---|---|---|---|
| RD-005-S001 | IN-168 Houston | IN-169 Record | dt-wood-houston-record | H/-1/-2 | 47 | Probable |
| RD-005-S002 | IN-169 Record | IN-170 Market | dt-wood-record-market | H/0/-2 | 48 | Probable |
| RD-005-S003 | IN-170 Market | IN-171 Austin | dt-wood-market-austin | H/1/-2 | 48 | Probable |
| RD-005-S004 | IN-171 Austin | IN-172 Lamar | dt-wood-austin-lamar | H/2/-2 | 48 | Probable |
| RD-005-S005 | IN-172 Lamar | IN-173 Poydras | dt-wood-lamar-poydras | H/3/-2 | 49 | Probable |
| RD-005-S006 | IN-173 Poydras | IN-174 Marilla | dt-wood-poydras-marilla | H/4/-2 | 7, 49, 51 | Probable |
| RD-005-S007 | IN-174 Marilla | IN-175 Field | dt-wood-marilla-field | H/4/-2, H/5/-2, H/6/-2 | 7, 49, 51 | Probable |
| RD-005-S008 | IN-175 Field | IN-176 Akard | dt-wood-field-akard | H/7/-2 | 7, 51 | Probable |
| RD-005-S009 | IN-176 Akard | IN-177 Browder | dt-wood-akard-browder | H/8/-2 | 52 | Probable |
| RD-005-S010 | IN-177 Browder | IN-178 Ervay | dt-wood-browder-ervay | H/9/-2 | 52 | Probable |
| RD-005-S011 | IN-178 Ervay | IN-179 St. Paul | dt-wood-ervay-stpaul | H/10/-2 | 11, 60 | Probable |
| RD-005-S012 | IN-179 St. Paul | IN-180 Park Avenue | dt-wood-stpaul-parkavenue | H/11/-2 | 11, 60 | Probable |
| RD-005-S013 | IN-180 Park Avenue | IN-181 Harwood | dt-wood-parkavenue-harwood | H/11/-2 | 11, 15 | Probable |
| RD-005-S014 | IN-181 Harwood | IN-182 Pearl | dt-wood-harwood-pearl | H/12/-2 | 15 | Probable |

## Young Street

| Segment | From | To | Survey | Grid | D08 sheets | Survey evidence |
|---|---|---|---|---|---|---|
| RD-006-S001 | IN-183 Houston | IN-184 Record | dt-young-houston-record | H/-1/-3 | 47 | Probable |
| RD-006-S002 | IN-184 Record | IN-185 Market | dt-young-record-market | H/0/-3 | 48 | Probable |
| RD-006-S003 | IN-185 Market | IN-186 Austin | dt-young-market-austin | H/1/-3 | 48 | Probable |
| RD-006-S004 | IN-186 Austin | IN-187 Lamar | dt-young-austin-lamar | H/2/-3 | 48 | Probable |
| RD-006-S005 | IN-187 Lamar | IN-188 Poydras | dt-young-lamar-poydras | H/3/-3 | 49 | Probable |
| RD-006-S006 | IN-188 Poydras | IN-189 Marilla | dt-young-poydras-marilla | H/4/-3, H/5/-3, H/6/-3 | 49, 51 | Probable |
| RD-006-S007 | IN-189 Marilla | IN-190 Field | dt-young-marilla-field | H/6/-3 | 49, 51 | Probable |
| RD-006-S008 | IN-190 Field | IN-191 Akard | dt-young-field-akard | H/7/-3 | 51 | Probable |
| RD-006-S009 | IN-191 Akard | IN-192 Browder | dt-young-akard-browder | H/8/-3 | 52 | Probable |
| RD-006-S010 | IN-192 Browder | IN-193 Ervay | dt-young-browder-ervay | H/9/-3 | 52 | Probable |
| RD-006-S011 | IN-193 Ervay | IN-194 St. Paul | dt-young-ervay-stpaul | H/10/-3 | 60 | Probable |
| RD-006-S012 | IN-194 St. Paul | IN-195 Park Avenue | dt-young-stpaul-parkavenue | H/11/-3 | 60 | Probable |
| RD-006-S013 | IN-195 Park Avenue | IN-196 Harwood | dt-young-parkavenue-harwood | H/11/-3 | 15 | Probable |
| RD-006-S014 | IN-196 Harwood | IN-197 Pearl | dt-young-harwood-pearl | H/12/-3 | 15 | Probable |
| RD-006-S015 | IN-197 Pearl | IN-198 Preston | east |  |  | Inferred |
| RD-006-S016 | IN-198 Preston | IN-147 Commerce at Hawkins | east |  |  | Inferred |

## Pacific Avenue

The two Hawkins controls differ by 72 ft. A street connection or registration error is possible. The transfer is outside Pacific stationing.

| Segment | From | To | Survey | Grid | D08 sheets | Survey evidence |
|---|---|---|---|---|---|---|
| RD-007-S001 | IN-199 Houston | IN-200 Record | dt-pacific-houston-record | H/-1/3 | 1 | Probable |
| RD-007-S002 | IN-200 Record | IN-201 Market | dt-pacific-record-market | H/0/3 | 2 | Probable |
| RD-007-S003 | IN-201 Market | IN-202 Austin | dt-pacific-market-austin | H/1/3 | 2 | Probable |
| RD-007-S004 | IN-202 Austin | IN-203 Lamar | dt-pacific-austin-lamar | H/2/3 | 2 | Probable |
| RD-007-S005 | IN-203 Lamar | IN-204 Poydras | dt-pacific-lamar-poydras | H/3/3 | 3 | Probable |
| RD-007-S006 | IN-204 Poydras | IN-205 Griffin | dt-pacific-poydras-griffin | H/4/3, H/5/3 | 3 | Probable |
| RD-007-S007 | IN-205 Griffin | IN-206 Field | dt-pacific-griffin-field | H/5/3, H/6/3 | 4 | Probable |
| RD-007-S008 | IN-206 Field | IN-207 Akard | dt-pacific-field-akardn | H/7/3 | 4 | Probable |
| RD-007-S009 | IN-207 Akard | IN-208 Ervay | dt-pacific-akardn-ervay | H/8/3, H/9/3 | 9 | Probable |
| RD-007-S010 | IN-208 Ervay | IN-209 St. Paul | dt-pacific-ervay-stpaul | H/10/3 | 10 | Probable |
| RD-007-S011 | IN-209 St. Paul | IN-210 Harwood | dt-pacific-stpaul-harwood | H/11/3 | 10 | Probable |
| RD-007-S012 | IN-210 Harwood | IN-211 Olive | dt-pacific-harwood-olive | H/12/3 | 12 | Probable |
| RD-007-S013 | IN-211 Olive | IN-212 Pearl | dt-pacific-olive-pearln | H/12/3 | 12 | Probable |
| RD-007-S014 | IN-212 Pearl | IN-213 Preston | east |  |  | Inferred |
| RD-007-S015 | IN-213 Preston | IN-214 Central | east |  |  | Inferred |
| RD-007-S016 | IN-214 Central | IN-215 Hawkins (south leg) | east |  |  | Inferred |
| RD-007-S017 | IN-224 Hawkins (north leg) | IN-216 Good | east |  |  | Inferred |
| RD-007-S018 | IN-216 Good | IN-217 Cantegral | east |  |  | Inferred |
| RD-007-S019 | IN-217 Cantegral | IN-218 Crowdus | east |  |  | Inferred |
| RD-007-S020 | IN-218 Crowdus | IN-219 Junius | east |  |  | Inferred |
| RD-007-S021 | IN-219 Junius | IN-220 Walton | east |  |  | Inferred |
| RD-007-S022 | IN-220 Walton | IN-221 Worth | east |  |  | Inferred |
| RD-007-S023 | IN-221 Worth | IN-222 College | east |  |  | Inferred |
| RD-007-S024 | IN-222 College | IN-223 Main | east |  |  | Inferred |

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

## Same-name features

Check continuity and period names before extending a card. Graph presence does not establish street identity.

| Source ID | Source label | Graph edges | Review |
|---|---|---:|---|
| bus-elmWest-1 | Elm | 1 | Old Elm spur |
| bus-west-1 | Commerce | 1 | See Commerce controls and exclusions |
| bus-west-11 | Commerce | 0 | See Commerce controls and exclusions |
| bus-west-18 | West Commerce | 0 | See Commerce controls and exclusions |
| bus-west-3 | Commerce | 1 | See Commerce controls and exclusions |
| bus-west-5 | Commerce | 1 | See Commerce controls and exclusions |
| bus-west-7 | Commerce | 2 | See Commerce controls and exclusions |
| bus-west-9 | Commerce | 1 | See Commerce controls and exclusions |
| car-commerce-4 | Commerce | 1 | See Commerce controls and exclusions |
| car-junius-1 | Main | 2 | Main reconstruction control |
| estimate-079f9b69562f24 | COMMERCE ST | 4 | See Commerce controls and exclusions |
| estimate-1650e612be6fe0 | YOUNG ST | 7 | check continuity and historical identity |
| estimate-2436f8afacc1e6 | MAIN ST | 5 | Main reconstruction control |
| estimate-27081e144f6958 | YOUNG ST | 2 | check continuity and historical identity |
| estimate-578ce4515fc075 | PACIFIC AVE | 2 | check continuity and historical identity |
| estimate-5c72ef783534a3 | COMMERCE ST | 1 | See Commerce controls and exclusions |
| estimate-604df11e2ed544 | MAIN ST | 2 | Main reconstruction control |
| estimate-691e3c22a3fcb8 | JACKSON ST | 3 | Jackson east leg between Pearl and Preston |
| estimate-6f5c4045acb3d1 | W COMMERCE ST | 1 | See Commerce controls and exclusions |
| estimate-787f535c532fd1 | MAIN ST | 1 | Main reconstruction control |
| estimate-96fa0d78affdcf | W COMMERCE ST | 1 | See Commerce controls and exclusions |
| estimate-9e67657101541f | COMMERCE ST | 1 | See Commerce controls and exclusions |
| estimate-b2d355ad276443 | W COMMERCE ST | 3 | See Commerce controls and exclusions |
| estimate-b9fbfd89c42a4a | ELM ST | 7 | Elm reconstruction control |
| estimate-be0b0086b40be0 | COMMERCE ST | 2 | See Commerce controls and exclusions |
| estimate-d35998dc828bc3 | ELM ST | 2 | Elm reconstruction control |
| estimate-d70db77fcec541 | W COMMERCE ST | 1 | See Commerce controls and exclusions |
| estimate-f2c480be8a07c4 | ELM ST | 6 | Elm reconstruction control |
| estimate-f8d6a7525809d9 | MAIN ST | 1 | check continuity and historical identity |
| join-61c79965cac69b | Young St | 1 | check continuity and historical identity |
| R11-051 | Commerce | 3 | See Commerce controls and exclusions |
| return-commerce | Commerce | 5 | See Commerce controls and exclusions |
| return-elm | Elm | 3 | Elm reconstruction control |
| return-main | Main | 5 | Main reconstruction control |
| trace-commerce-east | Commerce | 8 | See Commerce controls and exclusions |
| trace-elm-east | Elm | 6 | Elm reconstruction control |
| trace-main-east | Main | 7 | Main reconstruction control |
| trace-pacific-east | Pacific | 2 | check continuity and historical identity |

## Network exceptions

Network-wide checks include 16 repair groups and 76 compiled joins from 78 source proposals. Unmatched proposals are listed for review, without inferring a missing connection.

- Join proposal — estimate-d37f7ab5edd6bf and R14-062
- Join proposal — estimate-1d2c24bdba2d1d and estimate-182f83a3b14a6f
- Retired estimate-04f60c2632fd68 → return-houston. The 113 ft offset fragment has no junctions. The period alignment already serves this block.
- Retired estimate-ce93a0fb33aefd → return-houston. Remove the repeated approach at McKinney. Preserve the lead north of McKinney for a grade check at Lamar Viaduct.

Rebuild with `npm run streets` in this checkout. The full local review data is written to `reports/street-register.json`.
