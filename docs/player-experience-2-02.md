# Dallas 1947 · Player Experience 2.0 — 02

December 30, 2026. Local continuation of [01](player-experience-2-01.md) at `8772b57` on `feature/player-experience-2`. Main checked at `6af13cd`. No new historical estimates or changes to [service coverage](expansion-coverage.md). The Atlas and Roadmap builds update their revision identifiers only.

## Review

1. Walk with W held and press K. Keep moving while changing perspective, dragging the scene or adjusting the slider. Scroll over the scene to zoom. Scroll over the panel to read more settings.
2. Open Game menu → Settings → Controls → Movement. Change Walk speed and Run speed. Test with WASD and Shift or choose Touch. Try the joystick edge, Always run and the directional buttons. Reset controls restores all input preferences.
3. Use Z or Pause. Turning and camera adjustments still work while footsteps and vehicles stop. Choose Play and try walking during fast-forward with the automatic return to normal speed enabled and disabled.

## Integration

The game menu, Settings, Controls, Camera, Graphics and Heads-up display share the scene during play. The exposed canvas owns look and zoom gestures. Text entry and selects retain native keys. Range controls retain their arrows and accept WASD for movement. Navigation lists keep their up and down shortcuts. A mouse click on the scene returns focus there. Pointer lock stays suspended during panel interaction. Keyboard travel continues across these panels. Changing layouts releases touch captures so a repositioned joystick cannot leave the player walking unattended.

Large layouts use a side panel opposite the touch movement control. Narrow portrait layouts use a bottom sheet with the movement control above it. Both rendering paths move the projection center into the uncovered scene. The portrait lens scales to the available height. These adjustments leave player orientation, camera preferences and the drawing buffer unchanged. Reduce motion skips the transition.

Walk speed spans 1–6 mph and Run speed spans 5–18 mph in 0.1 mph increments. The effective endpoints keep running at least 0.1 mph faster. The displayed defaults of 4.2 and 11.0 mph retain the original engine rates of 1.88 and 4.9 m/s. Faster sprints use shorter movement substeps to retain the old maximum stride per collision check. Passenger aisle movement, vehicle speeds and simulation time remain independent.

## Verification

The [QA log](player-experience-2-02-qa.txt) records all 24 steps from the npm test script, completed in groups. A final rebuild added parentheses around the speed key array to avoid trailing whitespace after type stripping. Byte comparison confirmed this was the only change to the HTML. The packaged movement suite passed again. The controlled-clock and recording-renderer checks in `tests/movement.cjs` cover walking while opening Camera, changing camera distance, turning, keyboard focus, speed persistence and reset, movement at 2 and 18 mph, manual pause, simultaneous pad and pinch, directional buttons, blur, layout calculations and modal isolation. The wheel regression now checks zoom beside Camera and blocked zoom behind Help. The mock dialog supplies full bounds for camera framing.

Browser review reused the same in-app tab on port 19473. The initial short landscape layout obscured the bus. Reframing corrected it. A startup error from an early observer was fixed before the final test pass.

- On the 19 Abrams ride, checked first and third person, camera distance, automatic and touch input, both movement sides and the directional pad. Reviewed desktop and 844 × 390, 568 × 320, 390 × 844 and 320 × 568 layouts. The final 568 × 320 layout framed the moving vehicle beside Camera. At 320 × 568 the 132-pixel pad ended 10 pixels above the sheet.
- Used 4× playback to reach a stop, paused with doors open, restored 1× and stepped off. In portrait, moved forward and backward while Camera stayed open and changed the distance slider from 6.9 to 6.8 and back. Restored Auto, the right-side joystick, default speeds and the original viewport.

## Scope and archive

The full map, directories, Help, title and other dedicated views retain their input focus. In-game time continues there under 01. Movable panels, simultaneous map movement and device cutout calibration remain separate work. The directional pad can cover part of the foreground on small displays. Resized desktop checks do not establish physical multitouch, motion sensor behavior or frame rates on phones.

The rolling file at `Expansion-Review/04_Outputs/Technology/Dallas_1947_Player_Experience_2.0.html` matches the generated index and distribution at 75,931,509 bytes, SHA-256 `d9054f2be39ba3eb34dcdc96b38b6f2c206a701e1a9ffe604d664b89a749cc60`. The local commit and private catalog addendum retain this revision. No ZIP, cloud upload, merge or publication.
