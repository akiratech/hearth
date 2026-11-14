# Hearth · Home comfort map
An original product concept by Nicholas Sample, developed with AI assistance. Recovered from his Base44 prototype and migrated to a standalone local-only demo.

## Run
Use Node.js 22.12+ and npm.
```
npm ci
npm run dev
npm run build
npm run lint
npm run typecheck
npm test
```
Build output is `dist/`. Relative assets and hash routing support static hosting and repository subpaths. No Base44 subscription, account, API key or backend needed. An owner-private [test deployment](https://hearth-comfort-map-test.akiratech.chatgpt.site) is available; public repository code does not grant access to that private test site.

## What works
Fictional three-floor home, distinct sensor pins and timestamped histories, room/object editing, timeline observations, per-device diagnostics, and browser-local photos after manual confirmation. All sensor readings and weather are simulated. No GPS, live weather, forecast, HomeKit, Matter, thermostat or other real-device integrations exist.

The estimated field is not a thermal camera or airflow simulation. Sensor variation is preserved; room overview averages do not replace individual readings. Comparisons around fan/window events show correlation, not causation. No insulation, leak, HVAC or health diagnosis is made.

## Storage and privacy
`hearth-demo-home-v1` holds demo data in localStorage; `hearth-appearance-v1` holds display preferences. Nothing is synced, encrypted as a vault, uploaded, or sent as analytics. Other users of the same browser profile can see edits. Clearing site storage removes local changes. Use fictional information. JPEG/PNG/WebP photos are resized and re-encoded to strip EXIF before browser-local storage; quota limits apply. This is not a guarantee that visible photo content is anonymous.

## Architecture and status
React + Vite + Tailwind; `src/api/localStore.js` provides atomic local persistence and local photo processing. Original files are preserved separately. No code license is granted by mere publication: owner should choose licensing before release. Prototype only, not certified accessible or production-secure. See verification results for tests actually run; automated builds do not establish browser usability.

The footer’s **Reset fictional demo** button asks before discarding local home edits/photos and replacing them with fresh fictional timestamps. Reloading alone never silently refreshes readings.
