# Player Experience 07 · HUD simplification, notifications and contextual controls

Private cumulative review, December 30, 2026. Continues `068dbb4` on `feature/player-experience`. [Sequence](player-experience.md) · [Route coverage](expansion-coverage.md) · [Automated checks](player-experience-07-qa.txt)

## Review

While riding, compare the compact progress line with the Current journey sheet. Under Settings → Heads-up display, switch Travel notices off to suppress routine arrivals and boarding notices. Boundary, historical and other gameplay messages remain available. Within 30 feet the waypoint reads Here instead of changing bearing with every step.

## Integration and checks

Travel feedback uses the existing HUD preference store. Repeated notices no longer extend their own timeout. Longer text gets additional reading time. Boarding pointer actions also compare the vehicle identity on release. The route strip retains the progress bead, count and journey control.

The same in-app browser showed the saved Belmont ride with the existing 63% opacity, labels off and idle hiding enabled. Toggled Travel notices off and back on, resumed and inspected the HUD. Focused simulated tests exercised duplicate suppression, notice preferences, changed commands, touch boarding, sitting, alighting, neighborhood starts, journey details and map synchronization. No hardware phone checks.

## Archive

The rolling review HTML keeps the filename `Dallas_1947_Player_Experience_03.html` and matches both generated game files. 74886445 bytes. SHA-256 `27d1dc15f7f346679cb817ded82bf8b54990e8dc0a265c83eb46a68585d6305b`. The feature commit preserves this build. No changes to historical confidence or the prior physical clearance limitations.
