# C/S Lab

An offline-capable C# instructional PWA for CS 26/L, Software Development Fundamentals. Designed primarily for a teacher presenting from a Predator Helios 16 through HDMI to a projector, with optional independent student review.

## Included in release 1

- Weeks 1–3: 7 OOP Concepts lessons and 4 Object-Oriented Design lessons.
- 45 syllabus routes in total; the remaining 34 topics are explicitly marked upcoming.
- Existing guided activities, C# excerpts, explanations, quizzes, and topic links.
- Focus view, adjustable lesson text/code size (100–150%), keyboard access, reduced motion, procedural play/pause/back/next/reset, and answer reveals.
- Device-only reviewed marks, bookmarks, the latest 2,000 practice attempts, presentation preferences, and the last selected lesson.
- Progress export/import, reset confirmation, and a visible session-only warning when IndexedDB cannot save.
- Offline installation/download verification, interrupted-download recovery, and explicit update/reload controls.

There are no accounts, backend, central database, synchronization, submissions, or graded records. Review marks indicate review, not mastery. Activities are guided visual simulations, not a C# compiler. Complete C# programs must be compiled separately; the .NET SDK was not available on the development machine.

## Open the production preview

From this project folder, run:

```powershell
node serve.mjs
```

Open **http://127.0.0.1:4180/**. The server is loopback-only. Use `CSLAB_PORT` to select another port if necessary, but remember that each origin/port has separate browser storage. Stop the server with Ctrl+C.

The production download contains `dist/`, `serve.mjs`, and `Start-CS-Lab.cmd`. Double-click the launcher to start the server and automatically open your default browser after it is ready. If a C/S Lab server is already running, it opens that preview. On Windows, it finds Node.js on PATH, in common installation folders, or in the existing Codex bundled runtime. It serves the already-built app; no package installation is needed for this preview. Extract the whole ZIP before launching; startup failures remain visible in the window.

**Do not double-click `dist/index.html`.** The PWA needs an HTTP origin for local preview or HTTPS hosting for distribution. Students do not need Node.js when accessing the hosted app.

## First download and installation

1. Open the production app from its stable HTTPS address (or localhost for local testing).
2. Open **Device & offline settings**, or select the offline status above the lesson.
3. Keep the app open until it reports **Weeks 1–3 ready for offline use**. This checks that the active version’s expected app/lesson files exist in its cache. It does not infer readiness from connectivity or installation alone.
4. Use the browser's **Install app** or **Add to Home Screen** option where supported. Installation is optional and varies by browser and operating system.
5. Reopen once without a connection before relying on it during class.

After a successful download, ordinary use does not require internet. External Microsoft Learn and other reference links do. On a hosted deployment, your laptop does not need to remain on for others to download the app.

If a download fails, the app reports that setup is incomplete. Reconnect and choose **Repair offline download**. Repair replaces this app's service-worker precache; it keeps IndexedDB progress. A storage clear, browser-profile change, different address, or device change can require a new download.

## Teaching controls

- Use **Focus view** or **Alt+F** for projection. Escape exits it.
- Adjust **Lesson size** for text and C# code. Verify readability on the actual projector; no physical projector was available for development testing.
- Expand week and main-topic sections to select a lesson. The menu collapses on narrow screens.
- Invite predictions before clicking an activity. Use **Reveal answer & explanation** when ready.
- Quiz choices save practice attempts; revealing the explanation alone does not create an attempt.
- Simulation state resets when switching lessons; progress, preferences, and the last lesson persist.
- The system reduced-motion preference is used initially; the device dialog lets you choose it explicitly afterward.

## Progress and backups

Records are stored in IndexedDB in the current browser profile at this origin. They do not follow students across devices or browsers. Clearing browser data can remove them; installation is not a backup. If saving fails, progress remains in memory for the session and a warning offers export.

Use **Export progress** to download a JSON backup. **Import progress** validates its app identifier, schema, lesson IDs, answers, and preferences, then asks before replacing the device record. Invalid files leave the record unchanged. The file limit is 2 MB. Export the current record before replacing it if needed. Reset also requires confirmation and does not delete downloaded lessons.

Existing `objectlab-reviewed` marks are imported once when they are accessible in the same origin/profile. Reset records the migration as complete so old marks do not reappear. Moving the prototype to a new origin does not automatically transfer its storage.

## Updates

Choose **Check for updates** while connected. A waiting release produces **Update & reload**, without forcing a reload in the middle of a lesson. The active version remains usable while an update waits. Applying it first flushes progress, activates the new worker, reloads, and verifies the new resources. If progress cannot be saved, export is offered before reloading.

An existing downloaded release is not a guarantee of permanent storage: browsers can clear or evict site data. The app checks cached resources on launch and provides a manual **Check saved files** action.

## Development and maintenance

Stack: React, TypeScript, Vite, CSS/SVG, Workbox, and IndexedDB. Node.js 22.12+ or a supported newer version and pnpm 11 are required for development. Dependencies are pinned through `pnpm-lock.yaml`; esbuild is explicitly allowed to run its package build script.

```powershell
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm run build
node serve.mjs
```

Development runs at port 4181 and deliberately disables service workers. Test offline behavior against the production build at port 4180. `pnpm preview` is another production-preview option.

- `src/content/lessons.json`: instructional text, questions, excerpts, and optional discussion tables/walkthroughs.
- `src/content/curriculum.json`: syllabus structure and stable routes. Preserve existing IDs.
- `src/content/design-content.json`: reusable C# excerpts for design activities.
- `src/activities/`: activity state transitions and visual models.
- `src/components.tsx`: shared instructional components.
- `src/storage.ts`: schema validation, storage, backup handling, and legacy migration.
- `src/sw.ts` and `src/pwa.ts`: offline caching, verification, repairs, and update lifecycle.

Content files are trusted authored material. Do not populate rich-text fields with unreviewed arbitrary HTML. Progress backups never provide HTML or executable code.

After revising materials: review content, run checks, build, test affected activities and offline/update behavior, then publish the complete build together. Retain the prior release and export backups before data-schema changes. `CSLAB_BUILD_ID` can supply a reproducible release identifier; otherwise builds use a timestamp.

## Hosting handoff

Publish **all contents of `dist/` at the root of a stable HTTPS origin**. The current manifest, service-worker scope, and asset paths assume root hosting, not a subfolder. Serve `.js` as JavaScript, `.webmanifest` as `application/manifest+json`, and icons with the correct MIME types.

Keep `sw.js`, `index.html`, and the manifest revalidatable (the preview uses `no-store`); hashed files under `assets/` may use long immutable caching. Host service-worker resources on the same origin. Do not add authentication redirects to cached assets without retesting installation and offline navigation. For future releases, retain old hashed assets long enough for existing tabs to finish and deploy each release coherently.

The existing `.openai/hosting.json` project identity is preserved. **No new hosted project was created and no release was published.** Select hosting under the user's/school's control before deployment. Public HTTPS installation, target browsers, and physical HDMI projection still need final checks there.

## Verification

`pnpm test` runs the 39 migrated activity, curriculum, storage, and readiness checks, followed by 5 Node launcher integration checks. `node verify-curriculum.mjs` provides a standalone outline check. `node verify-design.mjs` verifies the archived prototype baseline; the migrated implementation is covered by `pnpm test`.

The `prototype/` folder preserves the original buildless prototype. `scripts/extract-prototype.mjs` is a guarded one-time migration utility and must not be rerun. `scripts/qa-server.mjs` is an isolated port-4182 test fixture for failing an icon download and recovering; it is not used in production.

See `VALIDATION.md` for the verification performed and its limits. The original `outputs/Object_Lab_Prototype.zip` is unchanged.
