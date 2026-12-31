# Dallas 1947 · Player Experience 2.0 — 03

December 30, 2026. Local continuation of [02](player-experience-2-02.md) at `fa5b6ec` on `feature/player-experience-2`. Fetched main at `6af13cd`. No change to historical data, model confidence, timetables or [route coverage](expansion-coverage.md).

## Review

- In Settings → Controls → Movement, enable **Unpause when walking**. Pause with Z and press W. A new WASD press on foot, moving the joystick beyond the dead zone, or using a directional button resumes play. Shift, looking around, held-key repeats and text entry do not resume it. The preference starts off and Reset controls clears it. The existing fast-forward preference is separate.
- Drag an in-game panel by its header or use ⇄ to switch sides. With that button focused, arrows move in 12-pixel steps. Shift increases the step to 48 pixels.
- On the game map choose **Window**, or press M from an in-game settings panel. Move the map by its header, use Size to switch presets or drag the lower-right corner. Arrows on Size or the corner resize it. Expand returns to the full map. Closing one window leaves the other available. Select the exposed street to resume scene input after interacting with a map field.
- In Settings → Heads-up display → Screen edges, leave Automatic selected for browser-provided safe areas. If a phone camera covers a control, choose Top, Left, Right or Both sides and adjust clearance. The manual minimum applies in the current orientation, including outside fullscreen. Reset display clears both orientations.

## Integration

`src/windows.ts` manages the game sheet and one companion map, with session-only window placement. It clamps bounds to the available screen and avoids placing a new map over the panel when space permits. The minimum window layout is 860 × 540 CSS pixels with at least 800 × 490 usable inside the margins. Below that threshold the map expands in place and panels revert to their compact layouts. The map and menu use the same live game clock and camera framing. Moving a panel or changing map size does not write a new camera preference.

The map keeps the original iframe when switching between a modal dialog and a nonmodal window. Small control messages handle window mode independently of the map data, selection and simulation pulses. The standalone Atlas does not expose these game controls. No duplicate transit directory or scene renderer was added. Independent settings windows, a mini-map and a new POV are outside this prototype.

## Validation

The [QA log](player-experience-2-03-qa.txt) records the packaged build and the remaining npm test steps run in groups. The movement harness covers keyboard, repeat, composition, dead zone, D-pad, blur, reset, orientation and drag bounds. The embedded map harness covers resizing, a concurrent Camera panel, compact fallback and retention of the selected directory. These use the recording renderer and mock DOM.

In the existing in-app browser tab, W kept the game paused with the preference off and resumed it with the preference on. On a 390 × 844 viewport the directional button resumed the clock from 5:08:42 PM. At 844 × 390 the left margin responded to 36 and 64 pixels. Portrait retained a separate 38-pixel top margin for both HUD and map. Returning to landscape recovered 64 pixels. Both were restored to Automatic.

The first desktop pass revealed an overlap between Zoom out and the resize grip, plus an initial placement conflict with a right-hand panel. After correction, at 1093 × 1021 the map occupied x = 12–450 and Controls x = 677–1081. Zoom out ended 2 pixels above the grip and responded to a click. Belmont stayed selected through Window and Expand. Closing Controls retained the timetable. Opening Camera alongside it and closing only the map worked at 918 × 650. The review tab returned to its original size with Auto input, walking resume off, map and Controls open, and explicit pause on. No console errors appeared on the final build.

Physical phone cutouts, simultaneous hardware touches and real-device motion sensors remain unverified. Drag and cancellation were exercised with synthetic pointer events. The in-app checks used the docking buttons, keyboard movement and resizing, map actions and viewport changes. Two panels may leave a narrow strip of street on smaller desktop displays. The map retains keyboard focus while browsing.

## Light archive

The rolling file at `Expansion-Review/04_Outputs/Technology/Dallas_1947_Player_Experience_2.0.html` matches the generated index and distribution at 75,947,092 bytes, SHA-256 `1470aae5d6dc74dfef2d17f28e6b1a3887b7d44959e62b78e727397fafad6b8a`. Local Git snapshot and private catalog addendum only. No ZIP, upload, merge or publication.
