# C/S Lab release validation

Date: November 4, 2026 (Asia/Manila). Local release; no public deployment.

## Launcher correction — November 4, 2026

The original launcher started its server without opening a browser. The corrected launcher calls `serve.mjs --open`, which opens the default browser only after the server is listening. A second launch recognizes and reuses an existing C/S Lab preview, including the original release’s server. It reports an unrelated application occupying the port, incomplete extraction, or missing Node.js clearly and keeps startup errors visible. Browser-launch failure leaves the server running and prints the address for manual opening.

Five Node integration checks cover startup/browser-opening order, serving the app and manifest on loopback, repeated launch, original-server compatibility, unrelated port conflicts, missing files, and browser-launch failure. The browser opener is replaced with a test callback; these tests do not change the operating system's browser settings or launch an external browser. They require loopback network access outside the sandbox.

## Automated checks

- `pnpm test`: **39 tests passed** across curriculum/activity regression, local progress/backup handling, and offline-readiness decisions.
- Production build: passed; both the React application and the service worker pass their TypeScript checks.
- `node verify-curriculum.mjs`: 45 unique routes, 11 complete Weeks 1–3 lessons, 34 outlines, and retained C# terminology adaptations.
- Original design baseline verification passed against the preserved prototype.
- Browser-local CSS/activities contain no external runtime imports. Optional lesson reference links still require internet.

Coverage includes independent tank state, procedural play/pause/back/reset, private-access versus invalid-input behavior, inherited/polymorphic methods, shared behavior, procedural/OOP result equality, modeling classifications, repeated borrowing/return, missing model relationships, UML historical multiplicity, and suitable versus unsuitable inheritance choices.

Storage coverage includes persistence of all record categories, serialized rapid saves, one-time prototype migration, reset migration behavior, export/import round trips, invalid/oversized backup rejection, route restoration, and unavailable IndexedDB. Offline decision tests reject missing resources, empty/failed verification, and mismatched active builds.

## Browser checks performed

- Production app loaded through `http://127.0.0.1:4180/` in the in-app Chromium browser.
- Initial service-worker installation and complete-cache verification succeeded.
- Stopped the production HTTP server, reloaded the app, opened all **45 routes** (11 lessons / 34 outlines), and opened a fresh tab from the same address successfully. Last-topic restoration and saved progress remained available. The server was restarted afterward.
- Created disposable test records: review mark, bookmark, quiz attempt, and changed lesson size. Records survived reload and a service-worker update.
- Exported the test record, reset through the confirmation dialog, imported the export through the replacement confirmation, and verified restoration. Test-created progress was reset again before delivery.
- A new build produced an explicit update offer while the current lesson stayed open. Applying the update preserved progress and reverified the new cache.
- An isolated port-4182 server deliberately failed an icon download. The app reported incomplete setup and did **not** claim offline readiness. After restoring the resource, Repair offline download recovered to a verified ready state.
- Procedural Next, Back, Play, and Pause worked in the browser; object-state output showed tank A = 20 and tank B = 0 after one addition.
- Final build reported **7 distinct required cached resources**. All lesson data is bundled into the app asset, so resource count is not lesson count. Workbox's build log counts additional duplicate manifest entries; readiness checks distinct URLs.
- Checked all 11 lesson layouts at a 320px viewport with 150% lesson size; no document-level horizontal overflow remained after fixing the activity heading layout.
- Checked a 1366×768 viewport and focus/exit controls; no document-level horizontal overflow. Temporary viewport overrides were reset.
- Final browser console error check returned no errors.
- Preview screenshot saved to `outputs/CS_Lab_Preview.jpg` in the parent workspace.

## Preserved material

- Original buildless source remains in `prototype/`.
- The pre-existing `outputs/Object_Lab_Prototype.zip` remains unchanged at 45,581 bytes.
- Existing `.openai/hosting.json` Site identity and static directory are retained; no new hosted project was registered.

## Remaining deployment/device checks

- Select hosting under the user's/school's control, deploy at a stable HTTPS origin root, then verify headers, installation, offline navigation, and updates there.
- Native OS installation and a full browser-process restart were not exercised in the in-app browser; reload and fresh-tab reopening were exercised.
- Physical Predator Helios 16 → HDMI → projector readability/operation must be checked on the actual equipment.
- Other target browsers, iOS/Android installation behavior, actual storage eviction, and school-managed browser policies need checks on those devices if they are supported.
- A .NET SDK was unavailable, so the displayed C# programs were not compiled on this machine. The app remains a guided simulation, with intentional error examples labeled as such.
- No student accounts, production records, backend/database services, assessment submissions, synchronization, or public hosting are present.
