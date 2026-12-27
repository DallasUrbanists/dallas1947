# Player interface consolidation
**Status:** proposal for review (no gameplay or release changes) · 2026-12-26  
**Branch:** `feature/player-interface` · based on main `1e30e98a2a3b2a4766e556414b9c1777161a8f53` (Building Sync 005 / Transportation 01).

## 1. Intent and boundaries

Make Dallas 1947 first and foremost an explorable historical city, not a dashboard of every implemented feature. A first-time visitor should enter the city after one intentional action (plus a control-mode choice only when needed), learn how to walk/look/interact in context, find the map, and recover from any screen. Keep popular experiences discoverable without permanent controls for each destination. The interface must scale as buildings, transit modes, interiors, businesses and systems are added.

Do not remove experiences, rewrite historical content, reclassify evidence, change world coordinates, surveyed buildings, collision boundaries, transit schedules or transport functionality. Retain the February 28–March 2 weekend and separate Typical Dallas illustrative mode. No raw scans or private notes belong in public source. The existing separate development-roadmap feature should be discoverable under Project when merged; do not import or overwrite its parallel work in this branch.

## 2. Current-state audit (main, not a local roadmap preview)

Source: `src/frame.html`, `src/play.ts`, `src/controls.ts`, `tests/standalone.cjs` at the baseline commit above.

- Landing has ten action buttons: Explore city lines, Choose day & time, Explore St. Paul, Ride all 14 stops, Field guide, Explore Ervay, Neiman Marcus, Explore Akard, Commerce & Record and Visit Skillern’s. The footer has About. “Explore city lines” actually starts a session and opens Lines; “Commerce & Record” is the direct free-walk entry. No single unmistakable start action.
- HUD has eight permanent tool buttons: clock landmark, Pegasus, mouse look, sound, Lines, time, route map, help. Additional journey strip, location/stop guide, compass, center reticle, contextual E prompt, notifications, diagnostics, exit vehicle and window-touring controls appear as state dictates. The bottom keyboard legend lists seven groups, mixing core controls with specialist shortcuts.
- Responsive CSS wraps/shrinks controls; the mobile layout adds a five-button directional pad (W/A/S/D/Run) and existing drag-to-look. Desktop capture is based on a fine-pointer query; CSS also changes for coarse pointers or width. That is layout adaptation, not a stable input preference. Hybrid laptops/tablets can disagree about mode. Browser zoom is disabled by the viewport tag.
- `play.ts` owns scene state, movement/collision, action detection, navigation, panels, and rendering/HUD updates. `controls.ts` owns pointer-lock/hover fallback and audio controls; many DOM IDs and shortcuts are directly coupled. Preserve behavioral contracts while extracting input and UI policy.

## 3. Information architecture

### Landing: two prominent choices, not a catalogue

```
 DALLAS 1947                         [Controls / settings]
 Feb 28 – Mar 2, 1947
 Explore a living reconstruction of downtown Dallas.

 [ Explore Dallas  → ]     PRIMARY
 [ Choose an experience ]  SECONDARY

 About the project · Development roadmap    (quiet links)
```

- Explore Dallas: immediately enter the existing safe free-walk start at Commerce & Record, on the default/recommended historical day and time (retain current baseline start behavior until separately changed). No day picker, tour list, permission request, or mandatory questionnaire for a confidently identified desktop or touch session. Show date and time once inside. If a real session-resume feature is added later, “Continue exploring” can become the primary action during a current session; never imply persistence now.
- Choose an experience: a single, scrollable selector with **Explore places** (St. Paul, Ervay, Akard, Commerce & Record, Skillern’s, Neiman Marcus windows), **Ride transit** (existing 14-stop demonstration, city lines and terminals, regional board/Union Terminal destinations), and **Choose day & time**. Use existing destinations/entry handlers; short descriptions and current uncertainty labels where meaningful. Advanced navigation should be available without walking through the tutorial. Route selection opens the actual timetable/boarding workflow, not a new fake preview.
- Field guide can be opened through the shared menu/map or from the landing Project/guide access (one quiet secondary link if testing shows demand, not an equal-ranking start button). Project offers About, field guide reference and roadmap (when available). Avoid prominent build labels; retain build/provenance and historical limitations under About.

### During play: location + Map + Menu, with context

```
 [Main & Ervay]                       [Map] [Menu]
 Sun, Mar 2  ·  4:20 PM      (compact, read-only)

                     ·           (optional reticle)

          [ E  Browse the windows ]  (only when actionable)
        (short, dismissible hints only during learning)
```

Two permanent navigation buttons on both platforms, clearly labelled. A compact location/date/time status block, optionally incorporating compass/direction; no route number on foot unless relevant. Date/time may open the Time panel if desired, but it is not a competing toolbar button. Use a true accessible Map button to open a unified navigation panel. Menu is the single hub for secondary actions. Core keyboard shortcuts stay available and are documented, not permanently printed on screen. Reticle is subtle, configurable; hide it in modal, landmarks, and non-look modes. No persistent on-screen clock/Pegasus, sound, mouse-capture, help, Lines, roadmap, or diagnostics buttons.

### Shared Menu (pause overlay: desktop; full-height scrollable sheet: mobile)

1. **Resume exploration** (only during play; otherwise Start)
2. **Map & transit** — Places, Transit, and relevant route/boarding details.
3. **Day & time** — Fri Feb 28, Sat Mar 1, Sun Mar 2, and explicitly labelled Typical Dallas; preserve time-change warnings when aboard and all current operations.
4. **Field guide** — historical detail, evidence/confidence, landmarks and building/tenant information. Contextual links deep-link here.
5. **Settings & controls** — input choice, camera/sensitivity, sound, accessibility, controls help, reset preferences; advanced diagnostics hidden here or developer key P.
6. **About the project** — research/provenance, roadmap when integrated, version, limits; on active session include Return to title as a separate confirmable action.

Resume/close always return to the context they came from, never silently restart or teleport. Nested panels get Back and Close; no modal stacking. Map and Menu use the same panel router and shared key/action registry. Opening from title preserves title; opening from play pauses input and simulation under the existing panel policy. The Map & transit hub is one presentation shell with Places (landmarks, interior, nearby stops), Transit (local service fragments and regional connections), and Route (selected car/stop/direction/schedule details when relevant); preserve existing M/N destinations as shortcuts into appropriate subviews. Keep detailed historical caution and operational limitations visible wherever those schedules are shown.

## 4. Every existing control has a home

| Existing action | Proposed home |
|---|---|
| Commerce & Record / direct start | Explore Dallas; also a Places destination |
| Explore St. Paul, Ervay, Akard | Choose an experience → Places; in-game Map → Places / Field guide |
| Neiman Marcus windows, Skillern’s | Choose an experience → Places; map and nearby interaction |
| Explore city lines / local lines, regional departures | Choose an experience → Transit; Map → Transit (N) |
| 14-stop ride, car 620 route map, station and direction selectors | Choose an experience → Transit; Map → Route (M), in-context ride strip |
| Choose day & time | Choose an experience or Menu → Day & time (T) |
| Field guide / building guide | Menu → Field guide (B), contextual landmark links |
| About, roadmap | Project section, not duplicated in HUD |
| Pegasus view (G), Mercantile clock (C) | Map → Places / Field guide quick actions; contextual view action where applicable; preserve keys |
| Mouse-look toggle (L), cursor release (Esc), audio (V) | Settings; desktop start/recapture affordance; keyboard shortcuts |
| Controls (H), diagnostics (P) | Settings & controls; diagnostics advanced only |
| Store guide and location/stop panel | Compact location status and map/nearby prompt |
| Boarding, step off (X), sit/stand, speak, leave display (E) | One state-driven contextual action; preserve legal boarding/alighting behavior, explicit Exit when allowed |
| Window previous/next and exit | Dedicated contextual window/tour control strip; keyboard arrows remain |
| Walking, running, looking | Mode-specific input layer, core onboarding only |

Where there are genuinely two valid actions at once (e.g. sit and safely exit), show a small contextual action stack, not a permanent second exit button. Retain the active route, destination, next stop and relevant stop/departure countdown while aboard; no standalone journey panel while walking. In quiet walking state, the one interaction button appears only when valid. Passenger/car movement, coach/terminal, bench, shop conversation and fixed camera views retain their different restrictions.

## 5. Desktop and mobile input

Separate input profile (keyboard/mouse or touch) from presentation size. Narrow desktop stays keyboard-capable; wide tablet can remain touch-controlled. Do not infer OS or use user-agent locking as the sole signal.

- Auto suggestion: inspect primary and available pointer/hover queries, maxTouchPoints, initiating pointerType, and actual keyboard use. Confident fine pointer + hover with no touch signals → keyboard/mouse; confident coarse/touch input → touch. Mixed capabilities, no reliable evidence, or hybrid device → after Play, show a small modal: “How would you like to explore?” **Keyboard & mouse** / **Touch controls**. Prefer a recent explicit input action as recommendation; do not block entry if mode already saved. Store the explicit choice in local storage, handle disabled storage gracefully, and let players switch anytime in Settings → Controls. Changing size/rotating does not automatically change chosen mode or pop the modal again. Keyboard remains available with touch profile.
- Desktop: WASD walks (arrows for looking), Shift runs, mouse aim through existing pointer-lock with click-to-capture and drag fallback; E contextual action; M map; N transit; H help; retain other shortcuts. Escape always releases pointer lock and/or closes current modal; once cursor is free, Menu is safely clickable. Offer explicit recapture (“Click to look around”), respect a deliberate release, never recapture automatically on modal close without explicit user intent. If pointer capture is denied/unavailable, keyboard look and drag remain usable.
- Touch default: two simultaneous virtual joysticks, left analog movement (forward/back + strafe), right analog look (yaw/pitch). They start centered, have a dead zone, normalized diagonal input, maximum speed consistent with existing physics, sensitivity/invert settings; both work independently using distinct pointer IDs and pointer capture. Optional drag-to-look, as existing; optional discrete D-pad and button-based look controls for motor accessibility.
- Touch + motion: offer an explicit “Use motion to look” option after entering or in Settings, never demand it. If enabled, keep left movement stick, hide right stick only on confirmed working sensor readings. A small Recenter control replaces it. Sample relative orientation (not geolocation or magnetometer); anchor neutral to current view/screen orientation, unwrap yaw, map pitch, clamp and smooth; avoid jumps on rotate, return from panel/visibility change or recenter. Pause sensor application in overlays, during transitions and fixed views; resume only after recalibration. Keep controls usable while seated; use existing look/move restrictions.
- Sensor capability may be absent despite API presence. Feature detect DeviceOrientationEvent, call requestPermission() only if present, synchronously from the explicit enabling click; HTTPS is required where applicable. On browsers without this method, attach listener only after opt-in and require finite, varying samples/timeout; handle denied, thrown, absent, null or stalled data and policy restrictions. Never leave the player with no look control. Restore the two-stick layout immediately; give a concise notification and keep manual retry in Settings. No repeated permission prompts, no transmission/storage of raw motion data. Turn off motion at any time. Do not rely on full screen, orientation locking, or absolute compass permission.

### Touch layouts (landscape and portrait)

```
 [Main & Ervay]                       [Map] [Menu]
 Sun · 4:20 PM
                    city view
                  [context action]
    ( MOVE )                        ( LOOK )
       [optional run toggle]           [motion: recenter instead]
```

On landscape keep thumb controls in safe lower corners; portrait remains fully playable (stack header and use smaller adjustable sticks if necessary) and can suggest landscape without forcing it. Touch targets ≥44 CSS px, safe-area inset and dynamic viewport units, no overlap with map/menu/modal/interaction controls. Make positions/sizes adjustable, left-handed swap and sensitivity/dead zone settings; allow tap-to-run toggle rather than requiring another held finger. Stop motion when a finger leaves/cancels, capture is lost, a panel opens, tab blurs, orientation changes, or session ends. Never scroll-lock normal panels; disable touch scrolling only in actual game-control zones.

## 6. Onboarding and accessibility

- First entry: show core action hints progressively: move → look → nearby interaction → map. Desktop shows concrete keys; touch shows actual sticks and “Tap to interact”; show context only when interaction is valid. Mark hints completed locally on use or dismiss them; Controls has “Show tutorial again.” Do not require completion to explore.
- Menu, map, field guide and time panels keyboard-navigable with visible focus, real dialog semantics, names/labels, focus trapping and focus restoration, Escape/Back and scroll; menu does not capture gameplay keys while focus is in form fields. Screen reader announces context changes only if actionable/meaningful (not every clock tick). Use readable text and contrast, never only color or icon, no tiny keyboard labels as the only instruction.
- Remove global user-scalable=no/maximum-scale=1. Allow browser zoom/reflow and conventional panel scroll. Provide reduced camera motion (bob/camera transition), sensitivity, invert Y and separate input alternatives. Audio controls and actual text notices still convey important transit and interactions. No motion permission required. No risk of a trapped cursor, inaccessible menu, or unending movement when keys/pointers release. On screen reader/keyboard there must be navigable non-canvas access to Places, Transit/boarding information, day/time, and historical descriptions; a fully screen-reader navigable 3D world is a separate design effort, not claimed.
- Tests include 200% zoom and reduced motion, touch with sensor disabled, external keyboard, and focus management. Start from a guest session without account/personal data.

## 7. Implementation design and review gates

**Phase A — hierarchy and state shell (first reviewable prototype):** replace the title actions with primary/secondary navigation, shared Menu, experience chooser and Map hub; preserve all existing handlers via adapters. Use existing visual language (period typography, warm paper, dark green panels) and current live scene. Build a dedicated UI state router with `title | playing | overlay`, overlay subview/back path, return-focus references, and a single menu command registry. Add an explicit `InputProfile` preference, current context flags, and simple readable HUD. Keep the roadmap entry conditional on integration. Do not change world/transport modules and do not introduce motion controls yet. Screen review: desktop and mobile title, walking, boarding, onboard, interior/window, map, menu. Target title 2 primary choices, HUD 2 persistent nav buttons, 0 permanent specialist buttons.

**Phase B — unified input and touch controls:** extract semantic actions from key/button handlers (move vector, look delta or normalized rate, run, interact, map, menu, etc.), retain shortcuts, and replace fixed five-button D-pad with independent dual sticks and accessible alternate controls. Existing physics accepts normalized axes, not duplicated simulation; apply movement within `move(dt)` and look under the same bounds/mode gating. Use discrete action IDs rather than relying on localized prompt text to dispatch. Refactor current `controls.ts` pointer-lock policy and input cleanup; support explicit profile selection; test profile overrides and touch/keyboard combinations. Confirm all transit interaction sequences, store conversations, view modes.

**Phase C — optional motion look:** implement a small adapter/state machine for disabled/testing/active/denied/unavailable, explicit permission gesture, sample timeout, calibration, screen rotation, smoothing, teardown, and dual-stick fallback. Simulated sensor unit tests plus real phone testing; not browser emulation alone. No motion data sent to servers. Ship dual sticks first if hardware QA isn't possible.

**Phase D — accessibility, usability and release review:** test onboarding with new users and accessibility alternatives, performance on real mobile devices, tune touch zones. If renderer unsupported/slow, provide a truthful recovery message with access to field guide, About and map content where feasible, not a blank page. Do not change rendering quality silently; quality settings can be a separate task. Measure before/after screen counts and first-click paths.

Suggested source separation: `src/ui-state.ts`, `src/menu.ts` + shared shell in `frame.html`, `src/input.ts` + `src/touch.ts` + `src/motion-look.ts`, adapters in existing `play.ts`, `controls.ts`. Names are provisional; existing standalone build concatenates modules, so update module order and test boot. No framework/dependency migration necessary. Keep existing scene/route data and stable feature IDs intact. Prefer incremental compatible commits rather than sweeping rewrites; UI must not starve render loop or break offline standalone.

## 8. Acceptance tests and release discipline

| Area | Required check |
|---|---|
| New player | Can click/tap Explore Dallas and move/look within first 30 seconds; confident device needs one click; uncertain device no more than one choice; no forced sensor prompt |
| Reachability | Every existing entry and specialist action in mapping above reachable via logical menu or context; Map hub retains 14-stop route + local/regional service/boarding; M/N/T/B/H/G/C/V/L/P/X remain valid in appropriate modes |
| State | Opening/closing each panel on foot, aboard, seated, in shop, and fixed views retains state; back/close/Esc return safely; no key/pointer stuck, no unintentional teleport or restart; date jumps preserve warnings and existing behavior |
| Input | Mouse + pointer-lock refusal, keys-only, touch-only, simultaneous sticks, mixed/hybrid, manual override, denied/missing/stalled/rotated motion, tab blur/focus and touchcancel, portrait and landscape |
| UI/A11y | 320–430px portrait; at least 667x375 landscape; tablet; standard 1366x768 and wide desktop; safe areas, 200% page zoom, keyboard traversal, focus return, named controls, reduced motion, no obscured conditional exit |
| Simulation | npm test/standalone smoke plus real browser checks, collision paths, streetcar board/sit/stand/exit, ride and return, local service fragments, terminal train, all date modes, shops and field-guide historical details; compare world, survey, transport data unchanged |
| Browser/hardware | Current Safari on real iPhone/iPad; Chrome Android; desktop Chrome/Edge/Firefox and Safari where available. Emulation for layout only, real devices for sensors, multi-touch and permission behavior. Report device/browser gaps explicitly. |
| Usability | Ask new testers to start, move, look, locate a landmark, find transit, board/leave and recover menu without coaching. Record completion, wrong clicks, time to first movement and accessibility feedback; no analytics until agreed. |

Feature-branch only until review. Implementation must re-fetch main and inspect current source ZIP, sync ledger, outstanding outputs and roadmap branch before editing/merging. Build and test standalone, commit matching source and root index.html, retain CNAME/.nojekyll, recheck main, merge compatible changes, verify https://dallas1947.com/ after authorized merge, record version/hash/commit/sources/QA in project catalog + integration ledger. Do not publish to legacy path. This proposal intentionally changes no executable code or deployed build; no new game build/checksum/QA result applies yet.

## Technical references

- MDN DeviceOrientationEvent.requestPermission(): https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static — support is uneven and permission request needs user activation; secure contexts.
- MDN PointerEvent.pointerType: https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/pointerType — identifies initiating input, not necessarily all device capabilities.
- MDN ScreenOrientation change event: https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/change_event — use to recalibrate camera when available.
