# Zicmu 1.9.1 (version code 16)

Built on 21 November 2026 from the latest local Zicmu 1.9.0 source release. Package `com.zicmu.app`, Android 13 minimum / Android 17 target, ARM64, 16 KiB native alignment. Existing pinned upload and app-signing certificates are retained.

## Changes

- Choosing Identify for a track or selection starts immediately, with no second start button. Re-identify requests fresh matches; selected groups may reuse current cached choices. Pause, resume and cancel remain available. Opening/restoring a progress page never starts a new job by itself.
- Embedded album tags help choose among returned options for the leading recording. Other cases retain collection-aware album ranking. Shared release/release-group IDs join compilation tracks across different artists. Matching normalized album title plus a shared official cover also joins compact imported identifications. Unrelated same-title albums with different artists and covers remain separate. Compilations display Various artists. Explicit album assignments, merges and custom ordering take precedence.
- New playback queues treat equal normalized filenames OR equal identified title/artist values as duplicates, including transitive matches. Size and duration may differ. The chosen copy is retained. Stale identifications do not supply recording identity. The setting remains available; explicit queue additions remain intentional repeats. Source files and playlists are preserved.
- Album rows show track counts without an available count.
- Empty Playlists has one Create playlist action. The toolbar action appears when playlists exist.
- Settings groups JSON/artwork actions under Import and Export. Explanation text uses a common 14px role. The App logo chooser is retained.
- Release builds now use R8 shrinking, optimization and obfuscation. Narrow rules retain manifest components, WebView JavaScript methods and JNI names. Debug builds retain D8. The real R8 mapping is embedded in the AAB and supplied separately for crash analysis.

## Validation

Native model and storage checks, production JavaScript/template checks, signed bundle validation, signature verification, universal APK generation, DEX/asset consistency and 16 KiB alignment checks completed locally. See VERIFICATION.md and test-evidence/release-1.9.1-* for exact results.

DEX: 254,560 → 175,596 bytes (31.02% smaller). 93 of 98 mapped class names renamed (94.90%).

The mapped-class rename ratio is a local measurement, distinct from Google Play's optimization/obfuscation score. This custom R8 build includes its genuine mapping for Play analysis. The final Play score requires processing the upload; no r8.json statistics are fabricated.

Browser rendering and Android runtime testing could not be completed in this session: headless Chrome exited at launch, ADB could not start in the sandbox, and browser policy rejected file URLs. The 17 targeted UI checks execute production JavaScript/templates in an isolated VM, with synthetic Android bridge responses. No new live AcoustID query, physical-device run, Play upload or publication was performed. A signed internal-testing run on a phone remains recommended before production rollout.

## Upload

Upload `Zicmu-1.9.1.aab` to the existing `com.zicmu.app` Play Console app. It uses version code 16, superseding the local 1.9.0/code 15 build. If the Console already has a higher version code, rebuild with a higher code first. The pinned upload certificate is in play-store/signing-certificates.json. Keep mapping.txt with this release. Refer to PLAY_STORE_PUBLICATION.md for existing signing enrollment details.

Official optimization guidance: https://developer.android.com/google/play/vitals/code-optimization and https://developer.android.com/topic/performance/app-optimization/keep-rule-examples .
