# Dallas 1947 website release

Release steps require separate authorization for an accepted revision. [Scheduled writers](../governance/automations.md) may build, test and submit for review only. Live verification is read-only.

The three-host package is separate from the legacy game distribution. The existing [GitHub Pages distribution](loading-pages.md) serves the optimized game publicly. A local build or a branch merge alone cannot protect that distribution. Do not point a static host at the repository, dist, the release directory or the Play folder.

## Build and check

Use Node 24 and run `npm run build` first, including on a clean checkout. The offline pair is `dist/index.html` and `dist/atlas/index.html`. Both files work independently. The site packager rejects embedded applications and writes only under dist/sites.

| Target | Build | Stage static files | Package for dedicated hosts |
| --- | --- | --- | --- |
| Game | `npm run build:game` | `npm run stage:game` | `node deploy/build.mjs --game-only` |
| Atlas | `npm run build:atlas` | `npm run stage:atlas` | `node deploy/build.mjs --atlas-only` |
| Combined | `npm run build` | `npm run stage:web` | `npm run sites:build` |

The static game and Atlas manifests in `dist/game-release.json` and `dist/atlas-release.json` enumerate the files to deploy at the current host. Each staging command checks content hashes before copying into `dist/releases/<id>`. Keep earlier immutable assets for in-flight tabs. Only a combined build updates the combined manifest. The dedicated-host packages keep the service worker and offline cache on Play. The public package also includes the brochure and the legacy redirect.

After building both, run `npm run test:isolation` with Playwright and Chrome. It serves each site from its own manifest and denies requests outside that set. Run `npm run test:sites` for authenticated browser checks.

- npm run sites:preview builds and runs the three loopback hosts. Open http://project.localhost:4710 in Chrome. Use the temporary invitation printed in the terminal. A restart resets it. Use a separate browser profile for testing offline copies.
- npm run test:sites builds a preview and starts its own servers. Stop the interactive preview first. The test needs Playwright and Chrome. Set CHROME_PATH for a different installation. It checks both public hosts, anonymous GET and HEAD requests, old links, back navigation, sign-in, offline launch, returning from the Atlas and sign-out.
- npm run sites:build produces dist/sites/release with the production origins. Keep release.json alongside the three outputs for version comparison. Archive each complete package with the matching deploy directory and package.json for rollback.
- Before cutover run npm test on the release revision and review the public outputs. Check the map attribution, source links, credits and image licenses. The embedded photograph allowlist in deploy/photos.sha256 covers the source URL, embedded data and credit for each image. Verify permissions before changing the list. External photo links still need editorial review. The Atlas uses shared geometry and vehicle illustrations. It omits the playable application and its character and title-screen payloads. Audit mode is public.
- The brochure uses the public Dallas Urbanists link for invitation inquiries. Confirm the contact channel and the short roadmap with the project team before launch. No signup database is installed.

## Hosting

Run npm run sites:serve from the release working directory behind an HTTPS reverse proxy. Forward the original Host header and route all requests for each host to its loopback listener. Keep the three origins separate. Disable upstream caching for Play and apply sign-in rate limits at the proxy. Leave cookies and status codes intact. Do not attach the private game folder as a static fallback.

| Host | Port | Contents |
| --- | --- | --- |
| dallas1947.com | 4710 | Brochure, roadmap, legacy Atlas bridge |
| atlas.dallas1947.com | 4711 | Public reader with deep links |
| play.dallas1947.com | 4712 | Session check, game, manifest and offline worker |

The old /atlas/ and /atlas/index.html addresses use a browser redirect so that the server never has to see the fragment. Try /atlas/#streets/RD-001/S003 and /#atlas/stations/ST-001. Old /roadmap/ goes to the brochure roadmap. Play forwards #atlas/... bookmarks to the public Atlas. During play, View in Atlas pauses the simulation and opens a new tab. The native map uses direct callbacks and remains available offline.

## Invitations and offline access

Generate a random invitation locally with the following Node command. Give the code privately to one tester and configure only its digest on the server.

```sh
node -e "const c=require('node:crypto'), k=c.randomBytes(32).toString('base64url'); console.log(k,c.createHash('sha256').update(k).digest('hex'))"
```

Set DALLAS_INVITE_HASHES to the comma-separated digests. An empty production list allows no sign-ins. Invitations are reusable until removed. Sessions are held in one server process for 24 hours and expire on restart. Removing a digest and restarting revokes online access. Multiple replicas would need shared session storage.

From the game title choose Offline & sign out, then Save for offline play. The worker saves only the game document, icon and manifest. A successful online response always takes precedence. Only network failure permits offline launch through the original session deadline. Offline use is shared by the browser profile. Sign out online to remove the cache. The game saves remain. Offline copies cannot be remotely recalled and previously downloaded files can be retained. Review this limitation before inviting testers.

## Cutover and rollback

Keep the existing hosts in place during testing. Stage all three HTTPS hosts, confirm anonymous links, verify that game downloads require a session, and test an installed copy online and offline. Inventory existing public game URLs, repository visibility, old Pages URLs, mirrors and CDN caches. Retire anonymous game distribution and purge old caches at cutover. Existing public copies cannot be recalled. Preserve the redirect bridge and DNS records. Recheck the same paths after cutover.

Roll back by restoring the preceding complete three-host package and server together. If Play must be suspended, remove the invitation digests and restart the server. Keep the public sites available. Rolling back to the old public game root would reopen anonymous downloads.
