# Player Experience 02 · Settings and controls

Private cumulative review following [Player Experience 01](player-experience-01.md) with the two-section walking chooser at `669915d`. The build includes [Expansion 11](expansion-11.md), the Atlas 88 Burlington–Rock Island integration through `894a1b6` and the [81-card coverage table](expansion-coverage.md). No historical evidence, operations, geography or research register entries changed in this pass.

## Try it

1. Open Settings from the title or the paused game. Check the current input, perspective and graphics summaries.
2. Open Controls. Select Touch, move the controls to the left and turn on Directional buttons. The joystick dead zone disappears. How to play now describes left-side arrows. Back restores the Controls sheet.
3. In Heads-up display, turn off Center dot and lower HUD opacity. Reset Graphics and return to Heads-up display. Both choices should remain in effect.
4. During a trip open Camera with K or the camera button. Switch between First person and Third person to change the field of view or the camera distance. Resume returns to the same ride.
5. Toggle City sound with V or the Settings switch. The choice follows the same browser storage as the other interface settings.

## Design and compatibility

The Settings index is shared between title and play. Controls, Camera, Graphics and Heads-up display open individual sheets. City sound, Fullscreen and Reduce motion remain directly accessible. Actions apply immediately. Back follows the originating menu and restores its focus. The header returns to title or resumes play.

- Controls owns automatic detection, keyboard and mouse, touch, sensitivity, inverted look, gyroscope, side, size, directional movement, dead zone and running. Help follows the current profile. Hardware-dependent permission prompts and the hybrid-device chooser remain.
- Camera owns perspective, distance, field of view, assistance and vehicle framing. The existing live preview is preserved. The header handles dismissal. The camera still starts in third person on reload.
- Graphics owns quality, draw distance, landmark detail, individual effects and the existing benchmark. Draw distance remains in feet or miles. Wet pavement retains the Typical day rule.
- Heads-up display owns labels, location and clock, center dot, idle hiding and opacity. The in-world layout is unchanged.
- Each reset clears only the relevant section. The three quick settings are independent. Fullscreen tracks the browser. Reduce motion follows the system until explicitly changed. The saved sound preference is new. The existing preference keys and position format remain compatible.

## Source record

`src/settings.ts` contains the index, profile-specific help, input and HUD pages and shared switch and selection components. The input and sensor logic remains in `src/ui.ts`, `src/controls.ts` and `src/touch.ts`. Existing camera, audio and renderer adapters apply the choices. The generated HTML embeds the new module through `build.mjs`. The standalone Atlas and internal Roadmap remain separate. The ledger records the branch, revision and hashes.

## Verification

### Interactive browser

Served the local HTML over loopback in the in-app browser. Checked the title Settings index on desktop, touch controls, HUD, Help, Camera and Graphics at 390 × 844, and short-screen Controls at 844 × 390. Selected left-side buttons, confirmed the joystick-only setting disappeared and Help reflected the change, then used Back. Resetting Graphics preserved a hidden center dot and 99% opacity. Switching perspective exchanged the camera distance control for the field-of-view control.

On an isolated loopback origin with the rebuilt game, checked Explore on foot, started the Downtown Seventh ride and paused at 4:13 PM. Switched to touch, left-side buttons, 125% sensitivity and first person. Muted City sound, enabled Reduce motion and changed the display. The pause menu still showed 4:13 PM. After reloading, verified persistent preferences, a session reset to third person and the saved trip summary. Reset controls preserved the hidden location panel and 91% opacity. Continue restored passenger actions.

### Automated regression

The QA file records `npm test` on Node 24.22.1. The packaged-game test uses simulated DOM, WebGL calls, input events, permission results and sensor readings. It exercises menu history, settings, scoped resets, sound, gyroscope, fullscreen, camera, controls, the benchmark and transport operations. The remaining suites cover generated maps, Roadmap, buildings, title photographs, coverage, Atlas and timetable data. An initial test exposed a missing refresh of the handedness buttons after rebuilding the Controls page. The page now runs the same layout synchronization used by the HUD.

### Limits

Phone checks used viewport sizes and simulated input. Physical phone and gyroscope hardware, browser-specific fullscreen behavior, screen-reader output and audio quality remain unverified. The renderer tests do not establish device frame rates. The overall HUD, timetable designs and map widgets are outside this settings pass. Prior historical and route limitations remain as documented in Expansion 11.
