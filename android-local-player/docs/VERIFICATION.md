# Verification record — Zicmu for Android 1.9.3

## Common ripple and release build — 1.9.3 / code 18

Recorded 22 November 2026. Existing package and pinned upload/app-signing certificates retained. Android 13 minimum, Android 17 target, ARM64 and 16 KiB alignment.

| Area | Completed result |
| --- | --- |
| Common interaction module | 38 checks: nested icons, real bounds/radius and tap origin, inverse foreground, unchanged children/layout, release/fade/cleanup, disabled/hidden/inert/secondary input, field/label/link/summary/custom controls, keyboard/assistive input, drag/scroll/cancellation, detach/navigation, bounded allocation, reduced motion, background/focus, passive listeners and shared native resources |
| Existing interface/search | All 30 standard-search/worker and 17 identification/album/playlist/Settings VM checks pass |
| Production build | Java/resources/R8 build succeeds; signed AAB validates; universal APK generation, APK signature and 16 KiB alignment pass |
| Artifact boundaries | 22 checks pass, including DEX/assets equality across direct and generated artifacts, real mapping, Android/JNI/WebView names and inclusion of ripple CSS, JS and native drawable |

No new browser animation capture or Android runtime execution. The 85 UI/event checks use isolated VMs and simulated DOM/timers. Appearance and native touch behavior remain for device/internal testing. No live identification request or Play upload/publication. Historical records below apply to their indicated builds.

Evidence: test-evidence/release-1.9.3-ripple.json, release-1.9.3-ui-vm.json, release-1.9.3-ui-templates.json, release-1.9.3-artifacts.json and logs. New runner: tests/ui-ripple193.cjs.


## Standard search and store mockups — 1.9.2 / code 17

Recorded 22 November 2026. Existing com.zicmu.app upload/app-signing identities retained.

| Area | Result |
| --- | --- |
| Standard search | 30 VM checks cover removed panels/handlers, clear query, retained scopes, worker behavior, ignored old criteria/order preferences, manual playlist order, native query allowlist and source spacing |
| Previous workflows | 17 existing VM checks retain immediate identification, compilation associations, Settings Import/Export and playlist empty-state behavior |
| Native models/storage | All nine existing Java model/storage suites pass; no Android runtime is implied by JVM model tests |
| Final artifacts | 19 checks pass for AAB/APK ZIPs, identical optimized DEX/assets in direct and generated universal APKs, embedded mapping, Android/JNI/WebView boundaries, native libraries and code 17 |
| Signatures | bundletool validation/generation, upload and APK signature checks, 16 KiB alignment checks pass |
| Store package | Six 1080×1920 RGB PNG mockups; title/short/full copy within 30/80/4000 characters; editable SVGs, provenance and image hashes included |

No browser or Android runtime test completed in this revision. Chrome launch failed, and automatic approval review rejected sandbox escalation. UI checks use production functions/templates and the worker in isolated VMs. Mockups are source-based illustrations rather than device captures. No Play Console upload, publication or live identification request. Device/internal testing and confirmation of store visuals remain outstanding.

See test-evidence/release-1.9.2-*.json and suite logs. Historical records below apply to their own builds.


## Immediate identification, album association and R8 — 1.9.1 / code 16

Recorded on 21 November 2026. Package com.zicmu.app; existing pinned certificates; Android 13 minimum/API 33, Android 17 target/API 37; ARM64; 16 KiB alignment.

| Area | Completed result |
| --- | --- |
| New identity cases | 9 model checks cover filename/metadata OR duplicates, transitive groups, chosen-copy preservation, stale/different-artist exclusions, compilation release/cover association, unrelated same-title albums, manual overrides and embedded-album choice |
| Production interface templates | 17 isolated-VM checks cover immediate track/group requests, deduped IDs, force/cache behavior, no start confirmation or render-triggered requests, Pause, album grouping/count labels, playlist empty/nonempty actions, Import/Export grouping, common explanation CSS and retained App logo |
| Existing model/storage tests | Metadata, artwork, release 1.4/1.5/1.6, saved-state, active-identification, payload retention and scanner tests rerun; per-suite logs saved in test-evidence/release-1.9.1-*.log |
| Optimized artifacts | R8 release optimization/shrinking/obfuscation enabled; 19 artifact checks pass, including matching DEX/assets across AAB, APK and generated universal APK, mapping inclusion, all annotated WebView methods, Android/JNI entry names and native libraries |
| Signatures and bundle | Existing pinned keys checked; upload-signed AAB validated by bundletool; universal APK generated, signature verified, ZIP/native alignment checked |

DEX uncompressed: **254,560 → 175,596 bytes**, **31.02% smaller**. **93/98 mapped class names renamed (94.90%)**. This ratio is not Google Play's score; that score has not been measured. AAB 5,308,681 bytes; APK 6,085,730 bytes.

Runtime limits: No new browser-rendered, emulator or physical-device execution in this revision. Chrome launch exited; ADB daemon startup was denied by the sandbox; in-app browser policy rejected local-file URLs. UI checks run production templates and functions with a synthetic bridge, not real Android views or computed browser layout. No live AcoustID query or Play Console upload. Older runtime results below belong to the indicated historical builds, not 1.9.1. Perform internal testing on an Android device before production rollout.

Evidence: test-evidence/release-1.9.1-artifacts.json, release-1.9.1-ui-templates.json and suite logs. Runners: tests/test_release191.py, tests/ui-release191.cjs, tools/verify_release.py. The optional ui-release191-browser.js harness was prepared but was not executed in a browser.


## Search selection and Play bundle — 1.9.0 / code 15

Recorded during 12–13 November 2026. Publication package and Java/JNI namespace **com.zicmu.app**. Android 13/API 33 minimum, Android 17/API 37 target, ARM64, 16 KiB alignment. Earlier com.dse.localplayer builds are separate applications; this is not an in-place package/signature update.

| Area | Completed result |
| --- | --- |
| Search-selection workflow | 21 browser checks: correct available count, underline, keyboard activation, shared four-action block, no initial selection, preserved query/scope, full-result Select all, bounded virtual rows, all four actions, cancel, zero-result behavior and 360/412px at 100%/200% text |
| Actual Android Search selection | Nine checks with real local audio: native count action, shared selection operations, ordered playback subset, identification screen IDs, native playlist creation/addition, cancel and no JavaScript errors |
| Interface regression | 59 existing interface checks plus 41 playlist/selection/order/save checks pass |
| Metadata and image imports | 35 metadata and 16 artwork checks pass after the namespace migration, retaining legacy JSON and separate-image compatibility |
| Native music regression | 28 real Android playback/seek/vote/shuffle/repeat, album organization, cached correction, metadata undo, playlist and settings checks pass under the new package |
| Local fingerprint binding | An isolated Android instrumentation probe invokes the renamed com.zicmu.app.Fingerprint implementation with an authorized synthetic WAV, producing a 1,014-character fingerprint. No online identification request is made |
| Bundle and signatures | Non-debuggable AAB validates with bundletool 1.18.3. Maven AAPT2 9.5.1-16666295 generates protobuf resources using stable IDs verified against compiled R constants. AAB and APK contain the same DEX/assets. AAB signature matches the upload certificate; APK signature matches the distinct local app-signing certificate |
| Device APK generation | Universal and Android 17/ARM64 device-specific APKs generated from the final AAB pass signature/alignment checks. Device set consists of base-master and base-arm64_v8a splits with 16 KiB native ZIP alignment |
| Production split journey | Ten checks: one default launcher alias, non-debuggable APKs, launcher-to-native-search startup, available-count action and four operations, selecting both matching files, real playback of only the pair, pause and no fatal app crash |
| Private material | Separate RSA-4096 app-signing/upload keys, pinned public fingerprints, owner-only private directory/files, no password content in AAB and no private keystores/passwords in source/public archives |

Final artifact sizes: AAB **5,300,066 bytes**; directly installable APK **6,118,498 bytes**. Public checksums and certificates are in `output/android/`; signing/publication roles and the remaining Play Console setup are in [PLAY_STORE_PUBLICATION.md](PLAY_STORE_PUBLICATION.md). Private keys remain in `.signing/zicmu/`, outside the source archive. The AAB uses an upload signature, not a claim that Google Play already enrolled the supplied local app-signing key.

Evidence is `output/android/test-evidence/release-1.9.0-*.json`. New runnable cases are `tests/ui-search-selection19.cjs` and `tests/native-search-selection19.cjs`; native cases require the controlled synthetic library. The review gallery contains actual Android screenshots at `output/zicmu-1.9.0-review/index.html`.

Tests used the disposable Android 17/API 37 ARM64 emulator, 16 KiB pages, genuine synthetic WAVs and prepared offline metadata/cached choices. Folder permission was granted to the new package through Android’s system picker. No personal music or physical phone was accessed. A transient emulator UiAutomation inspection-process failure was retried; the application process remained alive. Synthetic fingerprint generation verifies the JNI/native binding, not commercial-track recognition or all possible codecs. No live AcoustID query was necessary. Local bundle validation/device generation does not assert Play Console acceptance, package ownership, completed signing enrollment or publication.

The new package did not exist before testing. Temporary app data and WAVs were removed afterward; a fresh non-debuggable universal APK generated from the final AAB was installed and launched into First use. The earlier package was left unchanged. Emulator writes were synchronized before closing it. Existing crash-audit limitations remain as recorded in the earlier sections below.


## Simplified track rows — 1.8.2 / code 14

Recorded on 11 November 2026. This presentation-only patch removes underlining from artist/album credits, omits duration labels from shared track rows, and makes track thumbnails square while retaining rounded container clipping. Duration data, player timing/seeking and unavailable-file explanations remain available.

- **24 layout checks** pass in the bundled browser-rendered interface: square rounded thumbnails, no credit underline or row duration labels, 360/412px widths at 100%/200% text, shared Search/folder/playlist/album rows, retained duration values, player timing and unavailable-file explanations.
- **59 existing interface regression checks** pass, including bounded 10,000-record scrolling/search, sixteen routes, accessible targets and large text. No JavaScript runtime errors were recorded.
- The signed **6,114,402-byte** APK is version 1.8.2/code 14, non-debuggable, ARM64, Android 13/API 33 minimum and Android 17/API 37 target, with 16 KiB alignment and the same certificate as 1.8.1.

Evidence is `output/android/test-evidence/release-1.8.2-*.json`; the browser-rendered preview is `output/zicmu-1.8.2-review/index.html`. This small patch was checked in Chromium and by package/signature inspection; no new emulator or physical-device run was performed. Earlier Android results below describe their original builds. No personal library or device was accessed.


## Artwork and native-search refinements — 1.8.1 / code 13

Recorded on 10 November 2026. ARM64, Android 13 minimum/API 33, Android 17 target/API 37, same package and signing identity, 16 KiB native alignment.

| Area | Completed result |
| --- | --- |
| Focused UX checks | 26 checks: hidden pending/broken image content, one rounded clipping surface, two-line labels at 360/412px and 100%/200% text, artist-first hierarchy, every search context, keyboard visibility, preserved image/spinner nodes through repeated identification updates, and decoded official-image replacement/fallback |
| Actual Android UX | 16 checks: real native editor typing in collection, Albums, merge, playlist picker and general/advanced fields; hidden/restored navigation and compact player with real audio; artist emphasis, two-line labels, stable artwork through fifty state updates and official replacement in the same image node |
| Actual advanced editing | Seven checks: title, artist, album and genre stay visible/editable through keyboard resizing; Cancel discards drafts; native clear resets album results; Search action dismisses the keyboard |
| Interface regression | 59 worker checks plus 59 asynchronous-fallback checks retain sixteen routes, bounded 10,000-record scrolling/search, accessible touch targets and large text; 41 playlist/selection/order/save-acknowledgement checks pass |
| Player and artwork regression | 27 layout checks retain bottom controls across portrait/landscape and 200% text; 27 search/spinner/queue-boundary checks and 19 generated-art/launcher-logo checks pass |
| Actual music regression | 28 real Android playback, seeking, votes, shuffle/repeat, album merge/order/play/undo, cached correction/metadata undo, album access, playlist save/delete and settings checks pass |
| Renderer recovery regression | 15 deliberate renderer-loss checks preserve the native process, audio, queue and navigation; repeated failures retain the native Reload interface action |
| Signed production APK | 6,114,402 bytes (6.11 MB / 5.83 MiB), the same byte size as 1.8.0; non-debuggable, code 13, retained signing certificate and 16 KiB alignment. Actual production launch/playback/pause, native album search and hide/restore layout with the keyboard pass |

Evidence: `output/android/test-evidence/release-1.8.1-*.json`. New executable cases are `tests/ui-ux181.cjs`, `tests/native-ux181.cjs` and `tests/native-criteria181.cjs`; reusable regression runners use `ZICMU_TEST_RELEASE=1.8.1`. Native cases require the controlled synthetic library; they are not intended to run over personal collections. The ten-image English gallery is `output/zicmu-1.8.1-review/index.html`.

Artwork is hidden until ready and decoded before replacement. The player keeps its artwork container, loaded image and existing spinner through state refreshes for the same track. Only the container clips corners, avoiding the nested-radius sliver. Native editors use bounded, allowlisted field identities and validated geometry, keep HTML fallbacks for hosts without the bridge, and preserve the existing query/selection/filter rules. The focused editor scrolls into view during IME resizing; a brief bounded geometry grace prevents loss of editing focus between adjacent native/WebView resize frames. Inactive page/modal editors still hide immediately.

Checks used the disposable Android 17/API 37 ARM64 emulator, 16 KiB pages, 1080 × 2424 display, genuine temporary synthetic WAVs and prepared offline metadata/cached choices. No new live identification request was required. Spinner and official replacement screenshots use controlled interface state; they do not claim synthetic audio was identified as commercial recordings. Native host timings and browser scale fixtures do not prove behavior on every physical phone or every display setting. No physical device or personal music was modified.

The original emulator index was already zero bytes before testing. Valid temporary data was used for ordinary and production journeys; exact original private file bytes were restored, temporary audio removed and the signed production build reinstalled. Its final launch correctly exposes recovery for that original damaged index. Earlier crash-audit findings and their scope remain as recorded under 1.8.0 below; this UI revision does not claim to resolve other audit findings.

## Stability and workflow update — 1.8.0 / code 12

Recorded on 8 November 2026. Package `com.dse.localplayer`, version **1.8.0 / code 12**, minimum Android 13/API 33, target Android 17/API 37, ARM64. The previous signing identity is retained.

| Area | Completed result |
| --- | --- |
| Saved-state validation | 28 checks: required library/session shapes, identifiers, queue membership, invalid values and previous 1.7.1 data compatibility |
| Live identification activity | 12 checks: actual-work lifetimes, overlapping/nested operations, cancellation/failure cleanup, concurrency and immutable UI snapshots |
| Controlled Android save/data failures | 21 checks: existing zero-byte and malformed indexes open native recovery; explicit restore preserves damaged bytes; invalid session resets without losing the library; invalid prospective changes do not replace current data; failed identification/settings saves preserve the process, valid file and local audio; writes can retry |
| Interface renderer recovery | 15 checks with deliberate renderer termination: same native process/audio/queue, navigation restoration, bundled fonts, two automatic recoveries, native Reload interface fallback and recovery after returning from the background |
| New interface workflows | 41 focused checks: generated playlist visuals and explicit apply/default/cancel, failed-save rollback/retry, selection across virtual lists/search, four selection actions, saved Album/Artist ordering, title size and navigation restoration |
| Native search and player feedback | 27 checks: one field, count immediately beneath it, retained asynchronous search, modal/route visibility, no repeated keyboard reopening, queue boundaries with shuffle/repeat exceptions, live-only spinner, centered placement and reduced motion |
| Actual Android workflows | 24 checks: genuine Android EditText/keyboard search, visible count with IME, playlist seed persistence, bulk playlist actions, selected queue order, real first/middle/last queue boundaries, repeat/shuffle exceptions, matching album typography and cold-restart persistence |
| Native keyboard/vote safeguards | 5 checks: HTML playlist editing retains its keyboard, rapid failed votes do not prune the shuffled queue or close the app, and a subsequent committed vote updates that queue |
| Music regression | 28 actual Android checks retain local audio/seek/transport/votes, search, album merge/order/play/undo, cached correction/metadata undo, album access, playlist save/delete and separate transfer settings |
| Interface/scale regression | 59 checks with workers and the same 59 with asynchronous fallback; 16 routes, 10,000-record virtual scrolling/search, accessible targets and key routes at 200% text |
| Layout and generated artwork | 27 layout checks retain bottom-anchored player controls across portrait/landscape and large text; 19 artwork checks retain stable seeds, official-cover priority, lazy generation, bounded cache and launcher-logo choices |
| Metadata/model regression | 35 metadata + 16 artwork archive checks; 22 album/correction, 20 duplicate-policy and 13 vote/candidate-selection checks |
| Signed production package | **6,114,402 bytes** (about 6.11 MB / 5.83 MiB), non-debuggable, code 12, signature identical to 1.7.1, aligned for 16 KiB. Production launch, real local playback and pause verified separately from the debug test build |

Evidence is in `output/android/test-evidence/release-1.8.0-*.json`. Executable native checks are `tests/native-features18.cjs`, `tests/native-input-votes18.cjs` and `tests/native-webview-recovery18.cjs`; focused interface checks are `tests/ui-features18.cjs` and `tests/ui-search-player18.cjs`. Saved-state and activity checks are `tests/test_saved_state.py` and `tests/test_identification_activity.py`. Existing regression runners accept `ZICMU_TEST_RELEASE=1.8.0`. The English review gallery is `output/zicmu-1.8.0-review/index.html`, with twelve Android screenshots.

### Scope and limits

Tests used the disposable Android 17/API 37 ARM64 emulator, 16 KiB pages, a 1080 × 2424 display, genuine synthetic WAV audio, prepared metadata and cached correction choices. The saved index already contained zero bytes before the first 1.8.0 launch; its original files were backed up before testing. This invalid index correctly opened native recovery. Valid previous-version and fifteen-file temporary collections were used independently for ordinary journeys. Production launch/playback used that valid temporary collection before cleanup. The exact original private files were then restored, temporary test audio removed, and the signed production build reinstalled; its final launch exposes recovery for the original damaged index. No physical phone or personal music was modified.

No new live recognition request was required: prepared identification is not a claim that synthetic audio was recognized as commercial music. The spinner screenshot uses a controlled live-activity interface fixture; twelve separate lifecycle checks verify the actual in-memory activity counter and failure/cancellation behavior. UI scale fixtures do not establish scanning speed for 10,000 distinct audio files or performance on every phone. The 64 MiB saved-document cap and depth validation do not establish a complete large-library heap guarantee.

### Relationship to the earlier crash audit

The original 1.7.1 crash report remains unchanged under `output/reports/zicmu-1.7.1-crash-audit/`. This release addresses findings **1, 2 and 4**: contain persistence failures without recursive failing saves; recover from renderer loss while retaining native playback; and validate/recover private library and session data. The controlled failure checks exercise those paths. The other audit findings remain separate work; this release does not claim a complete crash or security audit resolution. Historical results below describe their original builds.

## Layout, adaptive icons and efficiency — 1.7.1 / code 11

Recorded on 8 November 2026. Version 1.7.1 / code 11 retains the package and signing identity, Android 13 minimum, Android 17 target, ARM64 architecture and 16 KiB native alignment.

| Area | Completed result |
| --- | --- |
| Player and album layout | 27 focused checks: seek/times, five transport controls and Queue remain visible and stationary on 360×640, 412×720, 412×900 and 640×360 windows at 100% and 200% text; long identity content scrolls independently; track title is 22px/weight 800 at base scale; Album header has no repeated title/artist |
| Interface regression | 59 checks with workers and the same 59 with asynchronous fallback: all 16 routes, 48px targets, 200% text, continuous 10,000-record scroll/search and the existing album, correction and vote actions |
| Artwork and logo behavior | 19 checks retain stable seeds, lazy images, official-cover priority/replacement, bounded cache and explicit logo preview/apply/default behavior |
| Artwork work scheduling | 10 checks with real rasterization: 100 requested covers generate once each, at most two PNG encodes overlap, 64 completed images remain cached, failures can retry; a 1,000-image detached-request simulation generates no obsolete artwork and leaves no queued work |
| Actual Android journeys | 28 music checks plus 13 launcher-logo checks: real local audio, seek/transport/votes, search, album organization, cached identification correction, playlists, icon persistence, exactly one launcher entry, and uninterrupted playback during apply/default |
| Actual Android layout | Four checks plus four 1080×2424 screenshots: bottom-anchored player, large-text player, Album heading and circular full-bleed Settings preview. The artwork shrinks before accessible controls; long metadata remains scrollable above them |
| Adaptive resources | All 216 choices compile and load as Android AdaptiveIconDrawable; two samples render with opaque interiors reaching Android's configured mask edge. Alias names and resource identities remain stable |
| Lossless image reduction | Combined launcher images decrease from 8,109,805 to 3,699,218 bytes; every decoded RGB pixel matches the earlier PNG |
| Signed release package | APK decreases from 10,338,202 to 6,081,634 bytes: 41.17% smaller. Signature matches 1.7.0, code 11/version 1.7.1, target 37, non-debuggable, aligned for 16 KiB; production install and launch pass |

Evidence is in `output/android/test-evidence/release-1.7.1-*.json`. Layout checks are `tests/ui-release171.cjs`; artwork scheduling checks are `tests/ui-generated-art-scheduler.cjs`. Existing UI/artwork/native/logo regression runners accept `ZICMU_TEST_RELEASE=1.7.1` to keep this revision's evidence separate. Review images are in `output/zicmu-1.7.1-review/index.html`.

Tests use an Android 17/API 37 ARM64 emulator, temporary synthetic WAV files and prepared metadata/cached choices, with no new live identification request. The large-text capture doubles web text size; it does not establish every Android display-scaling combination. Native icon samples show the emulator's configured mask; a phone's launcher applies its own circle or other shape. Browser-scale tests do not prove physical scanning throughput for 10,000 different files or performance on every phone. No physical device or personal music was modified. Original emulator files were restored, temporary audio removed, the default logo restored, and the signed production build reinstalled and launched before closing the emulator.

These changes retain the music/data functionality. Responsiveness improvements concern generated artwork: idle scheduling, no more than two active raster jobs, deduplication independent of completed-cache eviction, pruning of obsolete offscreen work, and prompt release of image/canvas surfaces. No recognition, queue, duplicate, vote or backup rule was changed. The earlier completed results below describe their original builds.

## Design, generated artwork and app logos — 1.7.0 / code 10

Recorded on 7 November 2026. Minimum Android13/API33; target Android17/API37; ARM64; unchanged package `com.dse.localplayer` and signing identity.

The current release applies the supplied Zicmu design system and seven screen mockups, retains the existing music functions, adds deterministic generated fallback artwork, and adds explicit Android launcher-logo selection from 216 script-generated choices. The website required authentication; the user chose the supplied written reference and mockups as implementation sources.

| Area | Completed result |
| --- | --- |
| Interface and music regression | 59 checks with workers and the same59 with asynchronous fallback; all16 routes, 360/412px layouts, 48px touch targets, keyboard access, 200% text on key routes, reduced motion, native correction models, votes, album tools, playlists, 10,000-record virtual scrolling and search |
| Generated artwork and logo chooser | 19 checks: stable independent file seeds, no artwork change from title edits, official image priority, missing-image fallback, official replacement, visible-only generation, 64-entry cache, separate preview/apply/default behavior and unchanged music metadata |
| Actual Android music journeys | 28 checks with15 genuine temporary synthetic WAV files: actual play/pause/seek/next/previous, votes, shuffled exclusion, repeat, local search, merge/order/playback/undo, offline cached correction/metadata undo, album access, playlist save/delete, retained settings and loaded Archivo |
| Actual Android launcher logos | 13 checks: loaded local preview, several candidates without applying, exact icon selection, one enabled launcher alias, unchanged metadata, invalid-request rejection, cold-process restart and launch through the selected alias, default restoration and uninterrupted real audio during apply/default operations |
| Album/correction model regression | 22 checks passed; membership/order/undo and complete native-choice indices remain compatible |
| Metadata and backup regression | 35 metadata plus16 artwork-archive checks passed, including old JSON versions, separate images, minimum fields and invalid-input rejection |
| Color tokens | All72 approved solid-surface contrast pairs from the supplied reference passed against the actual theme tokens |
| Visual evidence | 23 actual 1080×2424 Android captures, including the seven compositions, auxiliary routes, native choices, generated player artwork and Settings logo previews |

The generated pattern source is the supplied `zicmu-covers.js`. Android WebView showed SVG-pattern compositing artifacts during visual checks. Final display uses asynchronously rasterized PNG fallbacks and the native packaged PNGs for logo previews; the original source generator is retained. The 64-entry render cache remains lazy. No generated artwork enters identification JSON, accepted metadata or the official artwork ZIP.

The music data, queue, scan, identification, vote and transfer algorithms are unchanged, except the export's application version. New native code is confined to appearance, packaged launcher-icon selection and its launcher entry. The selected alias redirects to the stable player activity, so changing an icon does not disable the running player. The real target activity stays enabled and exactly one launcher alias is selected atomically.

### Evidence and reproducibility

Current evidence is under `output/android/test-evidence/`: `release-1.7.0-ui.json`, `release-1.7.0-ui-fallback.json`, `release-1.7.0-generated-art.json`, `release-1.7.0-native.json` and `release-1.7.0-native-logo.json`. Executable checks are included as `tests/ui-release17.cjs`, `tests/ui-generated-art.cjs`, `tests/native-release17.cjs` and `tests/native-logo17.cjs`. Native tests explicitly require the controlled demo library. The review gallery is delivered separately as `output/zicmu-1.7.0-design-review/index.html`.

The Android17 emulator uses API37, ARM64,16KiB pages and a1080×2424 display. Simulated10,000-record UI tests do not establish physical10,000-file scan performance or universal device timings. Prepared metadata and cached identification choices are demonstration data, not claimed recognition of the synthetic recordings. No new live AcoustID lookup was needed for this design/artwork revision. The final production APK is signed, aligned for16KiB pages and not debuggable. Original emulator application files are restored, temporary audio is removed, the default logo is restored and the production APK is reinstalled after checks. No physical phone or personal audio was modified.

## Earlier verified baseline — 1.6.0

Recorded on 4 November 2026. Package `com.dse.localplayer`, version code 9, minimum Android 13 / API 33, target Android 17 / API 37, ARM64. The existing signing identity is retained for compatible upgrades.

## Scope and environment

This release simplifies correction to two native selectors and two actions, adds local album merging and additions, saved track order, undo, name/artist suggestions and merge search, removes album-detail search/filter/select controls, groups four accessible option icons above transport, and adds Open album to track options.

Checks used the disposable Android 17 ARM64 emulator (`emulator-5554`), configured with 16 KiB pages, 2 GiB RAM and a 1080 × 2424 display. Three genuine synthetic local WAV files provide actual playback. A controlled complete compact response provides identification choices. The 10,000-record scale fixture reuses those three audio files; it is not a scan of 10,000 distinct files or evidence that synthetic audio was recognized as commercial music. No physical phone or personal music was modified.

## Completed checks

| Area | Result |
| --- | --- |
| Metadata and artwork regression | 35 metadata and 16 artwork-archive checks passed, including minimum fields, old JSON and separate images |
| Legacy private storage | Compatibility reader, 8 policy checks and 17 previous-release retention checks passed |
| Scanner regression | 15 file-reuse/tag checks passed |
| Prior duplicate/identification model | 20 checks passed for duplicate representatives, uncapped choices, known-album preference and cover reuse |
| Prior vote/album-option model | 13 checks passed |
| New album/correction model | 22 checks passed: portable normalization and slash keys, merge/add/order/reset/undo, stable explicit membership after re-identification, unchanged accepted metadata, stored-state round trip, stale/unauthorized edit rejection, complete selector indices, duplicate labels and no-album choices |
| Updated screens | 32 checks passed with workers and the same 32 with yielding fallbacks: two selectors/two actions, Keep sends no mutation, reduced album controls, name-or-artist suggestions, broad merge search, unidentified additions, custom playback order, sequence positions, rapid coalesced moves, undo, icon-only row, accessibility names, album links, error states and focus retention |
| Native new-feature journeys | 14 checks passed, including actual local playback in custom order, merge/add/undo, offline correction beyond both old caps, original-metadata preservation, canonical album access, and real process-restart persistence |
| Native vote/shuffle regression | 17 checks passed with the new player: migrated favorites, saved votes, explicit rejected-track playback, shuffled queues/repeat/enqueue exclusions, all-rejected pause, blocked resume and vote reversal |
| Native large collection | 16 checks passed with 10,000 simulated records: complete queue, bounded scrolling, off-screen search, saves while audio continues, all 999 related albums, 30-card related pages, distant-track merge search, saved addition and responsive coalesced order |
| Deferred artwork | 6 initial visible image requests, 15 after scrolling and 60 mounted track rows |

The actual Recording selector was opened on Android and inspected as a native radio-choice list. The correction screen has no score cards, field checkboxes or extra identify/search action. Native selection can save original recording 17 / edition 23 beyond the routine 12 × 12 shortlist.

Manual album organization is stored separately from accepted identification data. Tests compare accepted data before/after merge/order and confirm it is unchanged. Explicit membership persists after later correction. Normal playback snapshots the complete visible order; editing organization does not rebuild an existing queue. Metadata JSON/artwork ZIP remain compatible and exclude organization, votes and playlists.

## Observed large-library timings

One debug-emulator journey measured:

| Measurement | Observed |
| --- | ---: |
| Full 10,000-track queue to audio start | 1,086 ms |
| Debounced search | 499 ms |
| Player vote interaction | 362 ms |
| Durable vote save | 4,072 ms |
| Durable album-track addition | 3,184 ms |
| Rapid album-order changes to durable save | 4,310 ms |
| Compact polling, mean of 100 calls | 0.36 ms / 156 bytes |
| Overall frame gap, 95th percentile | 66.6 ms |
| Maximum frame gap | 350.0 ms |
| Frame gaps over 100 ms | 11 of 721 |

The journey deliberately jumps between distant list positions. Raw evidence separates scrolling, search, voting and album-tool phases. Complete-library inspection calls are outside frame sampling. These are individual observations, not frame-rate or physical-device guarantees. Some long frames remain; durable writes take several seconds, while moves update immediately, rapid moves coalesce and playback/navigation remain available. A late album save does not replace a field the user is typing in on another screen.

## Release/package checks

The production APK is checked for version 1.6.0 / code 9, Zicmu label, package/signing continuity, API 33 minimum, API 37 target, ARM64, disabled debugging and 16 KiB APK/native alignment. Generated test audio, controlled identification fixtures and private signing files are excluded. Production upgrade/screens are inspected; the original three-file emulator library is restored for the final local-playback check.

The source package contains current English documentation and the full functional brief, new model/interface/native helpers, workers and build sources. It excludes private signing files, downloaded tools, generated builds and generated device fixtures. Upstream Chromaprint's original test data remains in its source. ZIP integrity, every source-manifest hash, synchronized delivery documents and delivery checksums are verified. An extracted-source build uses the external toolchain and a separate temporary signing key.

## Evidence and repeatability

Workspace evidence: `output/android/test-evidence/`.

- `release-1.6.0-ui.json`, `release-1.6.0-ui-fallback.json`.
- `release-1.6.0-native.json`, native correction/picker and album screenshots.
- `release-1.6.0-votes-native.json`.
- `performance-1.6.0-native-10000.json` and screenshot.
- `performance-1.6.0-lazy-artwork.json`.
- Production screenshots, APK checks and extracted-source verification.

Run the existing metadata, payload, scanner, release14 and release15 Python model tests after building; run `tests/test_release16.py` for the new model. Current screen checks are `tests/ui-release16.cjs` and `--fallback`, plus `tests/ui-artwork-lazy.cjs` with Node/Playwright (`NODE_PATH`, `ZICMU_TEST_BROWSER` as needed).

`tests/seed-release16.py` and `tests/native-release16.cjs` require the backed-up disposable debug emulator and its three synthetic WAV files; `--restart` checks a real relaunch. `tests/native-release16-votes.cjs` uses the earlier controlled vote baseline. Scale uses `tests/seed-performance.py 10000`, `tests/device.py connect` and `tests/native-performance16.cjs`. Helpers explicitly target only `emulator-5554`; restore the backup afterward. Earlier layout helpers describe earlier releases and are retained as historical material.

## Coverage limits

No physical Pixel 9, removable storage, Bluetooth headset or TalkBack session was available. Automated accessibility checks are not a complete screen-reader audit. One emulator System UI warning appeared during native-picker inspection; selecting Wait recovered it, and the picker and subsequent large-library journey remained usable. No equivalent app ANR was observed. A platform-specific normalization failure was corrected and the full native merge/correction journey rerun successfully.

No new live commercial-song identification claim is made. Transfer formats/services stay unchanged. No podcasts or application alerts are added; the required silent Android media card remains. Older release notes and results retain their original scope under `previous-*`, including `previous-1.5.0`.
