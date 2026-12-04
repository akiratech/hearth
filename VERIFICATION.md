# Verification boundaries

Source recovered through the authorized Base44 Code tab. All 143 original files are preserved in `archive/base44-original` on GitHub; archive commit `e923e236ee9ecb3bb8125bb03248ccb964ee0971` was read back file-by-file and matched recovered contents. Database rows and uploaded images were not exported.

This standalone reconstruction replaces Base44 auth, telemetry, data and photo services with browser-local storage. It contains fictional floor plans and sensor readings. No HomeKit, Matter, GPS, weather API or device-control integration exists. The colored field is an illustrative same-room estimate, requires two fresh temperature sensors, and does not infer temperatures across walls or floors. Individual sensor values remain available; room summaries report a mean and range.

The original recovery baseline passed 14 automated tests, build, lint and typecheck. Any historical vulnerability scan describes that run only. Build success does not establish usability, Safari behavior, or WCAG conformance.

The web resilience checks below are independent of the private native Apple Home app. In a fresh browser profile, verify that malformed demo data shows a recovery choice, not a loading skeleton. Check a failed save and retry without losing the draft; window state and its timeline event must save together. With two tabs, save or delete in one, then confirm the older tab refuses to overwrite it and a fresh tab sees the newer state. This check covers sequential stale writes, not a transactional guarantee for exactly simultaneous tabs. In both default and solid-surfaces themes, confirm the photo dialog takes modal focus, blocks background actions, closes via Escape, and restores focus. Use desktop and narrow layouts.

## Five-minute manual test
1. Open Map, select Main level, then select each living-room temperature sensor. Confirm distinct readings and an estimated gradient.
2. Select the room and compare the mean/range with individual sensors.
3. Switch floors. Unknown rooms should not acquire a fabricated heat field.
4. Enable Edit plan, move an object, then reload. Confirm the position persists in this browser.
5. Log an observation in Timeline; check Diagnostics. Comparisons describe changes, not causes.
6. Test system/light/dark, solid surfaces and strong contrast; navigate with keyboard.
7. Optionally attach a non-private test photo and confirm its room/object. No upload should occur.
8. Use Reset fictional demo and cancel once, then confirm. Confirm only browser-local demo edits/photos reset and simulated timestamps refresh.

Use fictional test data. Browser storage is neither encrypted nor synchronized, and may be cleared by browser settings or quota limits.
