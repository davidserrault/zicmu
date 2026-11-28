# Zicmu 1.9.2 — standard search

22 November 2026 · com.zicmu.app · version code 17 · Android 13 minimum / Android 17 target · ARM64 · 16 KiB native alignment.

## Changes

- Remove the entire sorting / Search and filters / Select toolbar from track search, folders and playlist content. Search selection stays accessible through the underlined available count; Zicmu retains its Select tracks action.
- Remove the configurable sorting and advanced search/filter panels, handlers, native query slots and preference use. Remove Albums/Artists ordering controls. Existing stored criteria are discarded when restoring navigation, so old hidden filters cannot suppress results.
- Keep standard text queries for local tracks and albums. Queries still match title, artist/group, album, genre, filename and folder. Preserve collection, Favorites, Thumbs down, folder, playlist and album scopes.
- Keep standard alphabetical browsing, manually arranged playlist order and album track order. The worker and asynchronous fallback share one standard-search implementation.
- Move track and album search content upward with 4px top padding. Results and playback actions follow the query/count directly, without a reserved toolbar gap.
- Retain the 1.9.1 immediate identification, compilation grouping, filename-or-metadata duplicate detection, Import/Export settings and R8 optimization.

## Deliverables

- Zicmu-1.9.2.aab: upload-signed bundle; package/signing identity unchanged.
- Zicmu-1.9.2-arm64.apk: APK signed by the existing local app-signing key.
- Zicmu-1.9.2-source.zip and Zicmu-1.9.2-mapping.txt.
- New Google Play listing package with refreshed copy, icon, feature graphic and six editable 1080×1920 RGB mockups. All music metadata is fictional and artwork is generated locally. Mockups are source-based illustrations, not device screenshots.

## Validation and limits

30 targeted checks pass for removed controls, standard query behavior, scopes, old preference exclusion, manual order, worker generations, navigation and template spacing. The prior 17 interface-template checks pass. Nine native-model/storage suites pass. Signed AAB validation, universal APK generation, signature/alignment checks and 19 artifact checks pass. The exact WebView/JNI entry names and shared DEX/assets were inspected after R8.

DEX is 175,040 bytes (31.24% smaller than 1.9.0). 93/98 mapped class names are renamed (94.90%). These local measurements are separate from Google Play's unverified score.

Headless Chrome could not launch. Automatic approval review rejected sandbox escalation for the isolated browser test. No new browser-rendered, native-device or emulator run was completed. UI/worker checks use production code in isolated VMs; spacing is checked in the templates/CSS rather than a browser layout engine. The store graphics are explicitly illustrative mockups. Complete a device/internal-testing run and confirm store visuals against the submitted build before production rollout. No live identification request, Play upload or publication was performed.

Upload the AAB to the existing com.zicmu.app Console app. Code 17 supersedes local code 16; if Console has a higher code, rebuild with a higher value. Preserve this release's mapping for crash analysis. Consult PLAY_STORE_PUBLICATION.md for the pinned upload certificate and existing enrollment details.
