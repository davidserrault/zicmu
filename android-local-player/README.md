# Zicmu for Android — version 1.9.3

Current update: **1.9.3 / code 18**. Subtle common ripple feedback across interactive controls, with matching native Android press feedback. [Release notes](docs/RELEASE_NOTES_1.9.3.md).


Search’s underlined available-result count now opens the same multi-selection actions as Select tracks. Version 1.9.3 retains simplified track rows: plain artist/album credits, no duration labels, and square thumbnails with rounded corners.

Zicmu plays local music from user-selected folders. A restricted bundled WebView presents the interface; native Android code handles folder permissions, scanning, playback, fingerprinting, online identification, artwork and transfers. The app requires no hosted website or application server.

## Delivery

- Play Store bundle: `../output/android/Zicmu-1.9.3.aab`.
- Publication/signing setup: [docs/PLAY_STORE_PUBLICATION.md](docs/PLAY_STORE_PUBLICATION.md).

- Signed APK: `../output/android/Zicmu-1.9.3-arm64.apk`.
- Source archive: `../output/android/Zicmu-1.9.3-source.zip`.
- Installation and use: [docs/INSTALLATION.md](docs/INSTALLATION.md).
- Functional specification: [docs/FUNCTIONAL_SPECIFICATION.md](docs/FUNCTIONAL_SPECIFICATION.md).
- JSON and artwork ZIP: [docs/JSON_IDENTIFICATIONS.md](docs/JSON_IDENTIFICATIONS.md), with an example and schema in the same directory.
- Verification record: [docs/VERIFICATION.md](docs/VERIFICATION.md).
- Third-party notices: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Minimum Android 13; target Android 17 / API 37; ARM64; native libraries aligned for 16 KiB pages. Android version **1.9.3**, version code **18**. The publication package is `com.zicmu.app`. It is a separate application from earlier `com.dse.localplayer` builds; private data and folder grants do not migrate automatically. Separate app-signing and upload keys are generated and pinned for this publication identity.

## Artwork and search refinements

Version 1.9.3 corrects artwork clipping and retains decoded player images during identification. List labels use two-line ellipses, all search contexts use the shared native editor, and the compact player/navigation hide while the keyboard is open. It refines the [Zicmu design system](docs/DESIGN_SYSTEM.md) across application pages, menus, forms, empty states and the compact player. It also adds native Android query editing, live in-memory identification feedback, queue-boundary button states, playlist visuals/multi-selection and explicit saved-data recovery. The full player reserves its bottom area for progress, transport and Queue; album details uses the page heading Album and one identity block; Android launcher artwork fills its adaptive shape. The seven supplied mockups define first use, the Zicmu collection, album browsing, album detail, Now playing, identification correction and playlists. Archivo typography, semantic ivory/ink/yellow/pink/turquoise tokens, outlined controls and crisp offset shadows replace the earlier presentation.

The release retains locally generated fallback artwork per file and an App logo chooser in Settings while improving layout, icon presentation and efficiency. Existing folder permissions, playback, thumbs up/down, four-tab navigation, queues, album organization, asynchronous search, metadata selection and compatible JSON/ZIP transfers remain the baseline for regression. The visual reference is not authorization to add its generic catalog/discovery examples or replace an existing action.

### Generated artwork and launcher logo

The user-supplied `zicmu-covers.js` engine supplies deterministic local patterns while a file has no available official cover. Seeds use stable file identity, rather than mutable accepted title/artist/album fields, so metadata correction does not change a file's fallback. Generate only when artwork is needed and bound the rendered-art LRU cache to 64 entries. An available official image always wins. These are decorative fallbacks, not accepted metadata; they do not enter the identification index, JSON or artwork ZIP. The generator requires no network service.

Settings → App logo provides an uncommitted candidate, another-candidate action, explicit application to the Android launcher and default restoration. The launcher bank has 216 packaged layout/shape/palette combinations generated from the same engine; candidates are traversed without replacement until a full cycle is exhausted. The default is bank entry 000. Applied selection is persisted separately from library/UI metadata saves and used to enable the matching Android launcher alias. Package name, signing, local music data and playback remain unchanged. The generated artwork fills Android adaptive launcher shapes rather than being displayed as a square within a circle. Launcher images are opaque lossless WebP resources used as the adaptive background, with a transparent foreground. The conversion preserves decoded pixels and reduces the combined raw launcher-image resources from 8,109,805 to 3,699,218 bytes; this is an asset measurement rather than an APK-size result. Settings previews use the same resource and central adaptive crop. Android launchers may refresh the selected icon after a short delay. The 216-choice launcher bank is separate from the arbitrary identity-seeded patterns used for local files.

Generated covers use a maximum of two idle-scheduled rasterization jobs; pending requests are deduplicated independently of the 64-image LRU and obsolete offscreen requests are pruned.

## Features and navigation

The first tab is named **Zicmu** and exposes no filter or sort controls. A redundant source name “Music” is omitted from its item context, while details keep the exact location. The English interface preserves original metadata and filenames. The expanded player keeps a single top-right options action and thumbs beside a smaller bold track title below the artwork. Seek/times, Shuffle/Previous/Play-Pause/Next/Repeat and Queue form a reserved bottom area above the Android safe area. Artwork and identity use the remaining space and can scroll when needed; playback controls require no page scroll.

The app supports multiple recursive local folders, overlapping-source deduplication, folder browsing, standard local search, likes, ordered playlists, compact and expanded players, queues, shuffle, repeat, background playback and Android media controls.

A current identification makes the track title the primary label across the collection and players. The original filename remains in details and JSON file associations. Unidentified tracks, missing titles and stale identifications use the filename as fallback. Audio filenames and embedded tags remain unchanged.

**Albums** groups current identified tracks by shared release/release-group IDs or matching normalized album name and official artwork, falling back to album name and artist/group. Album pages initially order tracks by positive track number, then respect persisted merges, explicit additions and custom order. Unnumbered tracks follow numbered tracks; ties use track title and then stable local track ID. Unavailable tracks remain visible and are skipped when creating playback. Identification, correction and import changes rebuild album grouping. The Albums tab searches album titles and artist/group names asynchronously and retains bounded result pages.

Standard text search covers identified text, filenames and folders within the collection, folder, playlist or Favorites context. There are no configurable sorting or advanced filter panels. Album content retains Tracks/Similar albums and manual organization.

**Settings → Skip duplicate tracks** is enabled by default, including for upgrades. New queues remove repeated identified title/artist pairs; matching filenames also identify duplicates regardless of size or measured duration. The explicitly selected copy is retained. Source files, browsing rows and playlists remain intact. Manual Play next/Add to queue remain explicit repeats; changing this setting affects newly generated queues. Queue reduction runs off the playback thread.

## Minimum metadata and identification

Online identification is enabled by default and starts only after native playback actually begins for a track without a valid identification. Folder scanning does not start identification. The one-time policy migration introduced in 1.1.0 enables that default; subsequent user choices remain unchanged.

Before selecting an album, the app compares every compact returned recording/album option with other identified albums in the active collection. Exact album identities are preferred, then matching normalized album title and artist/group. Among matching choices, score, title–artist frequency and response order decide. With no existing match, those ranking rules choose the recording and its most frequent album title. A track alone does not reinforce its own previous album when re-identifying. Existing cached artwork for the matched album is reused.

Retained descriptive data and version 3 exports are restricted to:

| Field | Meaning |
| --- | --- |
| `title` | Track title |
| `artist` | Artist credit |
| `album` | Album name |
| `trackNumber` | Positive track number within that album |
| `group` | Group or band name when explicitly available |
| `genre` | Available genre text |
| `artwork` | Reference to a separately cached image |

Optional fields remain absent when unavailable. Embedded genre can provide a fallback. Embedded track number is used only when it belongs to the identified album. The app does not infer a band from an album-artist tag.

Complete API responses, recording/release objects, release events, ISRC lists and other unrelated service data are discarded after projection. Small private revision, provenance, undo and album-lookup fields support correctness; these are excluded from exported descriptive metadata. Old stored metadata and correction caches migrate to the current compact policy. Legacy payload support remains for reading and retiring previous private API-object files.

The routine interface cache retains at most 64 track entries, each with at most 12 compact recordings and 12 album alternatives. Complete compact response choices are stored separately in `match-options/`, bounded to 64 files / 32 MiB total and 16 MiB per file. They contain descriptive choices and the small identifiers/scores needed for selection, never raw API objects. Correction reads these files on a background worker and discards superseded requests. Only compact Recording labels and distinct Album choices for the selected recording group reach the two native selectors. Manual selection can therefore reach albums outside the shortlist. Old/pruned caches explicitly offer re-identification for complete choices. Clear lookup cache also removes these files. The fingerprint cache is also bounded to 64 entries. Eviction does not remove accepted metadata. Manual re-identification retrieves fresh proposals when needed; choosing an available cached proposal works locally. Failed requests and empty results do not erase accepted values. Missing artwork can be completed using saved album identifiers without a new fingerprint query.

## Artwork and compatible transfers

Artwork is a separate private JPEG cache keyed by SHA-256. Several tracks can share one image. Screen images use lazy loading and asynchronous decoding, with off-screen image loading deferred. Android media artwork is decoded in the background into a bounded bitmap cache. Metadata objects and search indexes contain references, not image bytes.

The **version 3 JSON** export contains only the minimum metadata, original filename and file-association context, with artwork hashes and ZIP paths. The separate ZIP streams cached JPEGs once per distinct image. JSON export streams records to a staging document instead of building one giant export object. Audio files and the client key are never exported.

JSON and artwork imports operate independently, in either order, offline. A missing image preserves its reference until the corresponding image is imported. Importing images does not replace descriptive text. A JSON document omitting `artwork` preserves the existing association; explicit `artwork: null` removes it.

Version 1 and 2 JSON backups remain readable, including their nested API data and base64 images. Imports project legacy data to the current fields, extract embedded images into the separate cache and discard unused service objects. Existing artwork ZIPs retain their format. File matching uses indexed document keys and filenames, preserves the previous disambiguation rules and skips unresolved ambiguity. JSON import previews matches before confirmation and keeps prior metadata for undo.

Limits remain JSON 64 MiB / 10,000 entries; ZIP 512 MiB of image data / 10,000 images; JPEG at most 5 MiB and 512 × 512 pixels. ZIP paths, duplicate entries, hashes, sizes and image headers are validated before installation. An export cannot replace an indexed audio file.

## Responsiveness and storage

The native store publishes immutable snapshots with indexed track and source lookups. Metadata and source updates copy only the relevant sections. File enumeration, inspection, identification, transfers and interface-state preparation run away from the Android main thread. Interface signals are coalesced and include collection or metadata data only when their revisions change.

Scanning constructs one document-key map per source scan. Unchanged readable files with reliable size and modification time reuse saved duration and tags. New, changed or unreadable files are inspected again. A one-time inspection-version refresh populates current lightweight tags for old records. Codec enumeration is reused; progress is transient rather than repeatedly persisted; issue samples are capped at 100 with a separate exact total.

The interface uses track/source maps, positive/negative vote sets and cached derived lists. A separate worker searches a compact text index; requests are debounced and superseded results discarded. A yielding asynchronous fallback handles environments without workers. Track lists use a measured-block virtual window (20 rows per block, at most three mounted blocks) and continuous bidirectional scrolling; album, queue and editor views retain bounded pages. Playback progress updates the relevant controls without rebuilding a collection list.

Playback persists to a separate small session document. During continuous listening, checkpoints occur every 15 seconds, with transport changes also requesting a checkpoint. Writes are ordered and coalesced. Frequent progress polling transfers compact position, status and queue-revision data; the full queue is requested when its revision changes. Queue construction and artwork decoding run in the background. Library transactions retain atomic persistence and do not block indexed readers.

Audio is read-only. There are no podcasts, streaming, accounts, lyrics, recommendations or application alerts. Android retains the silent media card required by the foreground playback service; no notification permission is requested.

## Network and services

The existing AcoustID registration remains application 33634, registered version 1, external label “DSE Local Music Player.” This service registration is separate from the Android name. The supplied application key is compiled through `tools/build.py`.

HTTPS POST requests to `https://api.acoustid.org/v2/lookup` contain a local Chromaprint fingerprint, full duration, client key, response format and reduced selectors `recordings releases releasegroups tracks`. Gzip is accepted. Audio bytes, filenames, paths, tags, likes and playlists are not sent. Requests have one-per-second pacing, bounded retries, timeouts and a response-size limit. The app does not use the submission API.

Artwork retrieval uses matched album IDs at `https://coverartarchive.org` and allowed Internet Archive delivery hosts. Images are validated and normalized to JPEG thumbnails no larger than 512 pixels, then served through the private local origin. Imported arbitrary image URLs do not trigger downloads.

Automatic and manual jobs have separate cancellation tokens. A manual batch yields between files and pauses when the activity leaves the foreground. Automatic identification can continue during background audio. Native metadata transactions and revision checks prevent a stale interface snapshot or older automatic job from overwriting a newer correction or import.

## Modules

| Module | Responsibility |
| --- | --- |
| `tools/ui-zicmu17.js`, `ui-template/app.css`, `ui-template/zicmu-theme.css` | Shared Zicmu presentation, anchored player layout and album-page identity |
| `tools/ui-player-search18.js`, `NativeSearchField.java` | Native Android query editor, sticky search/count layout, current-track identification overlay and queue-boundary control state |
| `tools/ui-features18.js` | Generated playlist artwork/chooser, selection actions, standard search, shortened identification copy and validated navigation snapshots |
| `IdentificationActivity.java` | In-memory reference counts for actual identification/cover work; no persisted activity flags |
| `SavedState.java`, `SafeTasks.java` | Private saved-state structural validation and background persistence-failure containment |
| `tools/ui-generated-art.js`, `ui-template/zicmu-covers.js` | Stable local generated fallback artwork, deferred rasterization and bounded image cache |
| `tools/ui-logo.js`, `LauncherLogos.java`, `LogoEntryActivity.java` | Candidate previews, atomic launcher selection and stable activity forwarding |
| `tools/prepare_logo_resources.py`, `tools/generate_logos.cjs` | Reproducible packaged artwork and adaptive launcher resources |
| `AlbumOrganization.java` | Validated local album aliases, assignments, custom order and one organization undo |
| `ReviewChoices.java` | Complete compact Recording/Album native-select models with original indices |
| `tools/ui-albums16.js`, `tools/album-worker.js`, `tools/album-logic.js` | Similarity, merge search, order editing, simple correction and accessible player options |
| `Store.java` | Atomic index, immutable published state, indexed reads, migrations, separate session checkpoints and bounded last-valid recovery snapshot |
| `LibraryScanner.java` | Folder authorization, enumeration, revision reuse, bounded scan progress and native inspection |
| `PlaybackService.java` | Native audio, ordered queues, compact session state, media controls and playback-start identification |
| `Fingerprint.java`, `jni/fingerprint.cpp` | Android decoding and native Chromaprint fingerprinting |
| `MatchOptions.java` | Bounded disk storage and paged search of complete compact response options |
| `TrackVotes.java` | Compatible positive/negative vote normalization and random-playback eligibility |
| `tools/ui-votes-scroll.js` | Three collection views, player-only votes and bounded continuous track scrolling |
| `DuplicateTracks.java` | Conservative playback-only duplicate identity and queue reduction |
| `Metadata.java` | Bounded ranking, minimum fields and legacy-data projection |
| `Identification.java` | Automatic/manual jobs, HTTPS, bounded caches and corrections |
| `CoverArt.java` | Bounded downloads, validation, separate image files and bitmap cache |
| `Payloads.java` | Compatibility reader for legacy private API payloads and cleanup |
| `MetadataDocument.java` | Version 1–3 JSON, compact validation, artwork references and indexed file matching |
| `ArtworkArchive.java` | Deduplicated JPEG ZIPs, streaming, hashes and path validation |
| `MetadataTransfer.java` | Android transfers, legacy compatibility, preview and import transaction |
| `MainActivity.java` | Restricted local interface, coalesced state bridge, document pickers and native commands |
| `tools/ui-updates.js`, `tools/translate_ui.py` | Current English navigation, album searches and inherited-template copy |
| `tools/ui-performance.js`, `tools/search-worker.js` | Interface indexes, albums, asynchronous search and deferred artwork loading |

## Build on macOS Apple Silicon

Python 3.12+, `curl`, Internet access for the initial tool download, and space for SDK/NDK tools are required. Run from this project directory:

```sh
python3 tools/bootstrap.py
export ZICMU_ACOUSTID_CLIENT_KEY="your-registered-application-key"
python3 tools/build.py --bundle
```

Official Temurin JDK 17, Android API 37, build-tools, platform-tools and NDK 27.2.12479018 are downloaded into `.tooling/`. The build uses Android tools directly, without Gradle or remote JavaScript dependencies. The terms accompanying those tools still apply.

Chromaprint 1.5.1 is included in `vendor/chromaprint`, and the supplied screen template is in `ui-template`. The project builds independently of the separate prototype directory. Edit the `tools/ui-*.js` files, search worker and template; `tools/prepare_ui.py` regenerates bundled assets. `tools/build.py --debug` produces a development APK. The normal build disables debugging and verifies signing and alignment.

The AcoustID application key comes from `ZICMU_ACOUSTID_CLIENT_KEY`, or the `acoustid_client_key` field in the ignored `.tooling/config.json`. Release builds require it; a development build without it cannot identify tracks online. See [build configuration](docs/BUILD_CONFIGURATION.md).

Signing material in `.signing/` is private and excluded from Git and source archives. Restore the owner's original `.signing/zicmu/` backup for both release and current development builds. The checked-in public certificate fingerprints reject missing or different publication keys; the build does not silently replace an existing application identity.

`.tooling/` is a regenerable development cache. Only the APK is required on the phone. Optional regeneration with `tools/generate_logos.cjs` additionally needs Node, Playwright/Chromium and Python 3 with Pillow built with WebP support. Normal APK builds use checked-in resources and do not require that optional image-generation toolchain.

## Developer checks and evidence

Run `python3 tests/test_release15.py` for vote migration/eligibility regressions. The reusable Zicmu interface regression is `tests/ui-release17.cjs`, with generated artwork and logo checks in `tests/ui-generated-art.cjs` and Android journeys in `tests/native-release17.cjs` and `tests/native-logo17.cjs`. Release-specific results and any additional checks are recorded in `docs/VERIFICATION.md`. Earlier `tests/ui-release16.cjs` and `tests/ui-release15.cjs` preserve their original layout assertions. `tests/native-release15.cjs` checks real local playback and native shuffle exclusion in the disposable emulator. Keep `tests/test_release14.py` for the 20 existing duplicate/album-option model checks; its old interface tests describe the previous workflow. Run `python3 tests/test_metadata.py` for the current 35 metadata and 16 artwork-archive checks. These cover minimum-field projection, ranking, legacy JSON, indexed matching and separate image archives. The JSON test library is downloaded into the local cache if absent. Run `python3 tests/test_scanner.py` for 15 checks on unchanged-file reuse, recovery and track-number parsing after building the app and running metadata tests.

Large-library interface checks exercise indexes, albums, asynchronous search and bounded rendering. Host-side assertions do not establish Android playback or physical-device compatibility. The current native journey covers merged membership, manual additions, custom order, undo, two-selector correction and process restart; existing vote/shuffle checks and a 10,000-record interaction journey also pass. Current execution results, timing evidence and native test coverage belong in [docs/VERIFICATION.md](docs/VERIFICATION.md); earlier release evidence retains its original scope.

Device/CDP helpers target only `emulator-5554`. `device.py fixtures` creates synthetic local audio. Legacy tests require their original fixtures and settings and may assert an older workflow. `seed-auto.py` injects a clearly labelled public API response into a development installation; it does not demonstrate recognition of synthetic audio. Generated audio, imported backups and test images are excluded from the APK and source archive. Node and Playwright are needed for interface journeys; configure `ZICMU_TEST_NODE` and `NODE_PATH` when required.

## Sources and notices

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), `licenses/` and the notices in Chromaprint's source. Chromaprint remains a dynamically linked component with source and rebuild scripts provided. Supplied interface materials and fonts retain their ownership and licence terms.

Maintained documentation is in English. Control names are English descriptions; the application interface is English; original track and folder text is preserved.

## Release 1.5 interaction changes

The full player alone exposes thumbs up/down, with toggles and mutual exclusion. Legacy `likes` IDs remain positive votes; `dislikes` stores negative IDs. Pending votes publish immediately to native shuffle eligibility before their ordered durable save. All tracks and whole-collection search exclude negative votes; Favorites and Thumbs down are scoped views. Native random queue creation, shuffle activation, enqueue, history, repeat, resume and playback preparation enforce exclusion. Voting down the current shuffled track advances; an all-rejected queue pauses. Normal explicit playback remains available. Metadata backups remain independent of votes.

The Zicmu count has Select tracks on its right and no available count. Tab order is Zicmu, Albums, Playlists, Folders. Track rows omit Music location segments and all heart/vote actions. Unicode letters/numbers sort before punctuation/symbol names. The two correction selectors use distinct recording and album labels while preserving original candidate/release indices; standard native selected states identify the choices.

## Release 1.6 album and correction model

`AlbumOrganization.java` validates and persists aliases, stable-ID additions, custom order and one undo snapshot under `ui.albumOrganization`. Original accepted metadata is unchanged. Native transactions report small organization results; the screen rejects older revisions, previews a move immediately and rolls back on error. Supplied displayed ID sequences are validated against current membership. The UI resolves canonical album links and derives a track-to-album map once per collection/metadata/organization revision.

`ReviewChoices.java` reads complete compact candidates through the existing background option worker. Repeated recording title/artist pairs share one selector option; album names are distinct within the selected group, with original candidate/edition indices retained. The correction page has two standard select controls and two actions, with no scores, field toggles or extra search.

`tools/album-logic.js`, `tools/album-worker.js` and `tools/ui-albums16.js` provide local name/artist suggestions, cancellable merge search with a yielding fallback, inline order controls, native correction selectors and the compact player icon row. Name similarity is character-bigram Dice similarity of normalized names, at least 0.50, or a shared non-placeholder artist/group. Search covers all local albums/tracks rather than only suggestions. Album results are paged at 30, track-picker results limited to 50; normal track lists keep their 60-row virtual window.

Run `tests/test_release16.py`, `tests/ui-release16.cjs` (also `--fallback`), and `tests/native-release16.cjs` for this release. Earlier interface helpers assert earlier correction layouts and remain historical; existing pure metadata/scanner/duplicate/vote tests remain regressions. Organization is local app data and excluded from identification JSON/artwork ZIP, like playlists/votes.


## Generated artwork and app logo

Tracks without an available official cover now use reproducible local artwork from the supplied Zicmu cover generator. Only visible images are generated, with a 64-entry render cache. Official downloaded/imported covers replace generated artwork when available. Generated patterns are excluded from metadata JSON and artwork ZIP exports.

In **Settings → App logo**, preview generated designs, try alternatives, revisit recent tries, choose **Use this logo**, or **Restore default logo**. The app includes 216 script-generated choices and updates the actual Android launcher icon through an activity alias. Adaptive icon resources fill the launcher mask with artwork. Previewing alone changes nothing. Android keeps the choice across process restarts; a launcher may need a moment to refresh its cached icon.

## Release 1.8 state, search and player feedback

All search entries and queries reuse the real Android NativeSearchField editor over validated reserved web slots, including Albums, merging and playlist picking. Native text selection, clear and IME Search feed the standard query logic. Back dismisses the keyboard first; the focused field scrolls into view throughout keyboard resizing. Only active page or modal fields appear. Android IME visibility hides the compact player and navigation without pausing audio. The Search count remains directly below the query, without the former Scope/explanation block, and Search the whole collection retains its action.

`IdentificationActivity` holds per-track reference counts only in RAM. Identification and associated missing-cover work begin/end with finally cleanup, and routine state sends only active IDs. Now playing centers an accessible spinner on its current cover while that track is active, including while paused; it removes the indicator after work or process restart. Reduced motion uses a static ring. This transient state is not accepted metadata or exported data. Previous/Next are disabled only at the corresponding queue boundary when Shuffle is false and Repeat is Off; any Shuffle or Repeat mode retains both buttons.

Persistence failures are contained at worker boundaries, leave the last committed library published, clear transient busy state and report errors without another failing save. Renderer replacement keeps the native player, uses one live view generation, restores validated navigation and never replays commands. Unsaved editor content may be lost; repeated failures expose Reload interface.

Startup validates library/session structure before indexes and queue restoration. Each private document is capped at 64 MiB. Store keeps one atomic `library.last-good.json` snapshot off the main thread, coalescing work and ordinarily rate-limiting refreshes to once per minute; startup and a first populated index can refresh immediately. The copy can lag recent changes. Invalid primary data opens the native Recover your collection screen and gates normal writes/scanning/identification. Restore last valid copy validates before replacement and requires confirmation; Retry saved data rereads the primary document; Rebuild collection confirms an empty collection. Restore/rebuild preserve damaged private files and never change source audio. An invalid session resets the queue independently, displays a notice and remains paused.

Playlist artwork stores only a stable/custom seed in a playlist, uses the bounded local generated-image pipeline and is independent of track metadata/image exports. Selection offers Identify, Play, New playlist and Add to playlist, with failure-safe saved data. Albums/Artists ordering applies to all local album results and pages independently of album-track order. Player and album-detail titles use 22px/800 at base scale, and the identification introduction keeps the privacy explanation in roughly half the earlier copy.


## Publication build and keys

`python3 tools/build.py --bundle` produces a release APK signed by the local app-signing key and a non-debuggable AAB signed by the separate upload key. The bundle uses Maven AAPT2 and bundletool versions/checksums pinned in `tools/bundle-tools.json`, protobuf resources with the same stable resource IDs as the compiled code, and explicit 16 KiB native-library alignment. Generated APKs are validated locally. `tools/publication-certificates.json` pins public certificate fingerprints; builds reject missing or different private publication keys instead of silently replacing the identity.

Private keys/password files are under `.signing/zicmu/` and excluded from the source archive and public delivery. Back up that directory separately and restore it before a release rebuild from the source archive. Public certificates are in `output/android/play-store/`. See the publication guide for the exact two key roles and Play Console enrollment; this task creates local artifacts and does not publish an app.


## Shared press feedback

`ui-template/ripple.css` contains the common web appearance; `tools/ui-ripple.js` delegates passive input feedback without per-component code. Native search widgets use the shared `zicmu_ripple` drawable and color; AppTheme supplies the same highlight to standard native controls. Reduced-motion, scroll/drag cancellation, cleanup and disabled-state behavior are covered in `tests/ui-ripple193.cjs`.
