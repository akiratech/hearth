# Verification boundaries

Source recovered through the authorized Base44 Code tab. All 143 original files are preserved in `archive/base44-original` on GitHub; archive commit `e923e236ee9ecb3bb8125bb03248ccb964ee0971` was read back file-by-file and matched recovered contents. Database rows and uploaded images were not exported.

This standalone reconstruction replaces Base44 auth, telemetry, data and photo services with browser-local storage. It contains fictional floor plans and sensor readings. No HomeKit, Matter, GPS, weather API or device-control integration exists. The colored field is an illustrative same-room estimate, requires two fresh temperature sensors, and does not infer temperatures across walls or floors. Individual sensor values remain available; room summaries report a mean and range.

Production build, ESLint, typecheck and 14/14 automated tests passed on the final reconstruction. Full npm audit reported zero known vulnerabilities at check time (not a security guarantee). No interactive browser, phone, Safari, photo-flow or screen-reader audit has been performed on this reconstruction. Do not interpret build success as full usability or WCAG certification. The build has a 759 kB JavaScript bundle warning (217 kB gzip).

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
