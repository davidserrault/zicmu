# Zicmu 1.9.3 — subtle shared ripple feedback

22 November 2026 · com.zicmu.app · version code 18 · Android 13/API 33 minimum · Android 17/API 37 target · ARM64 · 16 KiB native alignment.

## Changes

All enabled interface actions share subtle press feedback, including buttons, icons, tabs, menus, tracks, albums, playlists, settings, labels, links, fields and seek controls. Native query editors and Clear buttons use the common Android ripple drawable; standard native controls use the theme highlight.

The common web stylesheet is `ui-template/ripple.css`: foreground tint at 8% opacity, 420 ms expansion and a 160 ms release fade. Light text on inverse navigation produces light feedback. The effect starts at the tap point, clips to the control's bounds and corner radius, and is also available for keyboard/assistive activation. Disabled/inert controls stay quiet. Reduced-motion preference suppresses the web animation.

`tools/ui-ripple.js` delegates presentation events so newly rendered or virtualized controls need no individual initialization. The overlay does not modify control children, selected indicators, layout, focus, hit areas, click behavior or saved application state. Passive input handlers leave gestures and playback commands intact. Scroll, drag, cancellation, navigation, backgrounding and focus loss clean up feedback; overlay count and lifetimes are bounded.

Android resources: `res/drawable/zicmu_ripple.xml`, `res/values/interaction.xml` and AppTheme's `colorControlHighlight`. Native text editing, selection, Clear and IME Search behavior remain unchanged. Existing 1.9.2 standard search and all music/identification/backup features remain the baseline.

## Validation

38 common-ripple checks pass, plus all 30 standard-search and 17 identification/album/playlist/settings template regression checks (85 total). The full Java/resources/R8 build succeeds. 22 signed-artifact checks pass: bundle validation, generated universal APK, signatures, 16 KiB alignment, identical DEX/assets, exact WebView/JNI boundaries and inclusion of the common ripple module/style/native resource.

No new Android-device or browser animation run was completed. Timing, clipping appearance and system integration should still be reviewed during internal testing on a device. The event module and templates were tested with simulated DOM/timers; those results do not claim browser rendering or Android touch execution. No live identification query or Play upload/publication occurred.

## Release files

- `Zicmu-1.9.3.aab`: upload-signed, non-debuggable bundle.
- `Zicmu-1.9.3-arm64.apk`: directly installable APK signed with the existing local app-signing key.
- `Zicmu-1.9.3-source.zip`: source and documentation, excluding private keys, tool downloads and build outputs.
- `Zicmu-1.9.3-mapping.txt`: exact R8 mapping, also embedded in the bundle.
- `SHA256SUMS.txt`, verification evidence and public signing certificates.

Use the existing `com.zicmu.app` Play Console app. Code 18 supersedes local code 17; if Console already has a higher code, rebuild with a higher code first. Package and pinned signing certificates are unchanged. See PLAY_STORE_PUBLICATION.md for enrollment and signing roles.
