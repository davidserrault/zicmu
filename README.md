# Zicmu for Android

Zicmu plays and organizes music files from folders selected on an Android device. Native Java handles storage permissions, scanning, playback, audio fingerprinting and transfers. A bundled local WebView provides the interface; no hosted application server is required.

The latest source is **1.9.3**, version code **18**, package `com.zicmu.app`: Android 13/API 33 minimum, Android 17/API 37 target, ARM64, with 16 KiB native-library alignment.

## Current behavior

- Local collection, folders, identified albums, playlists, Favorites, Thumbs down, queues, shuffle and background playback.
- Standard track and album search, with compact results and no configurable sorting or advanced filter panels. Manual playlist and album organization remains available.
- Automatic identification after an unidentified track starts playing; explicit track or group identification starts immediately. Album association recognizes shared releases and compilations.
- Duplicate skipping matches filenames or identified title/artist values while retaining source files and playlist entries.
- Separate metadata JSON and artwork ZIP imports/exports, grouped in Settings; local generated cover and launcher artwork.
- Subtle common ripple feedback across enabled interactive elements, including matching native Android press feedback.

See the [1.9.3 release notes](android-local-player/docs/RELEASE_NOTES_1.9.3.md) and earlier [1.9.2](android-local-player/docs/RELEASE_NOTES_1.9.2.md) and [1.9.1](android-local-player/docs/RELEASE_NOTES_1.9.1.md) updates.

## Specifications

| Document | Contents |
| --- | --- |
| [Functional developer brief](MOBILE_APPLICATION_DEVELOPER_BRIEF.md) | Screens, navigation, native boundaries, persistence and acceptance scenarios |
| [Functional specification](android-local-player/docs/FUNCTIONAL_SPECIFICATION.md) | Application-local copy of the requirements |
| [Design system](android-local-player/docs/DESIGN_SYSTEM.md) | Typography, colors, layout, controls and interaction feedback |
| [Installation and use](android-local-player/docs/INSTALLATION.md) | Folder selection, playback, identification and backups |
| [Metadata transfers](android-local-player/docs/JSON_IDENTIFICATIONS.md) | JSON and artwork ZIP formats, compatibility and import limits |
| [JSON schema](android-local-player/docs/zicmu-identifications.schema.json) and [example](android-local-player/docs/zicmu-identifications-example.json) | Compact version 3 metadata format |
| [Build configuration](android-local-player/docs/BUILD_CONFIGURATION.md) | Tools, local service configuration, signing and source checks |
| [Publication guide](android-local-player/docs/PLAY_STORE_PUBLICATION.md) | Android bundle and Google Play signing roles |
| [Verification record](android-local-player/docs/VERIFICATION.md) | Completed checks, historical evidence and coverage limits |
| [Android project README](android-local-player/README.md) | Detailed architecture, implementation and development notes |
| [Third-party notices](android-local-player/THIRD_PARTY_NOTICES.md) | Bundled component sources and licenses |

The 1.9.1–1.9.3 updates at the end of the functional specifications supersede earlier conflicting requirements, particularly configurable sorting and advanced filters. Historical screen analyses describe earlier references and do not introduce online music catalogs.

## Build

The current bootstrap/build scripts support macOS on Apple Silicon. Install Python 3.12+ and curl, then run:

```sh
cd android-local-player
python3 tools/bootstrap.py
export ZICMU_ACOUSTID_CLIENT_KEY="your-registered-application-key"
# Restore the owner's original private signing backup before building.
python3 tools/build.py --bundle
```

The bootstrap downloads Android/JDK tools into an ignored local cache. The identification application key is supplied through the environment or ignored local configuration. Both the current release and development signing paths require the owner's original private keys, verified against checked-in public fingerprints. See [build configuration](android-local-player/docs/BUILD_CONFIGURATION.md) for details.

Build outputs go to `output/android/`. Signed binaries, build caches, private keys/passwords, local configuration, personal music and previous prototype workspaces are excluded from this repository. Existing release artifacts remain separate from this source publication.

## Source checks

With Node.js installed, run these commands from the repository root:

```sh
python3 android-local-player/tools/prepare_ui.py
mkdir -p output/android/test-evidence
ZICMU_TEST_RELEASE=1.9.3 node android-local-player/tests/ui-ripple193.cjs
ZICMU_TEST_RELEASE=1.9.3 node android-local-player/tests/ui-release192-vm.cjs
ZICMU_TEST_RELEASE=1.9.3 node android-local-player/tests/ui-release191.cjs
```

These are 85 focused VM/template checks; they do not replace Android device testing. Native and historical test prerequisites are documented in the Android README and verification record.

Third-party code and assets retain their own bundled licenses and notices. No additional open-source license is granted for the application by this source publication.
