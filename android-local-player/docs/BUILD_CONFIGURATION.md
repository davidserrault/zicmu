# Build configuration

The checked-in source is Zicmu 1.9.3, version code 18. Build scripts currently support macOS on Apple Silicon and invoke Android SDK/NDK tools directly, without Gradle.

From `android-local-player/`, run `python3 tools/bootstrap.py` once to download the development tools into the ignored `.tooling/` directory. Python 3.12+, curl and internet access are required. Tool downloads are subject to their respective vendors' terms.

## Identification service

Register an application with [AcoustID](https://acoustid.org/applications), then set its application key locally:

```sh
export ZICMU_ACOUSTID_CLIENT_KEY="your-registered-application-key"
```

Alternatively, add an `acoustid_client_key` string to the generated `.tooling/config.json`. The environment variable takes precedence. This file contains local paths and configuration and must remain untracked. Running bootstrap again rewrites that configuration; the environment variable is the preferred option.

The build inserts the configured key into Android BuildConfig. A client application key is necessarily present in an installed identification client; it is not an end-user account or a server-side secret. No account credentials or application key are checked into this repository. Release builds stop if no application key is configured; a development build may omit it but online identification will be unavailable.

## Signing and outputs

Restore the owner's original `.signing/zicmu/` backup before building. The current build signs both release and development APKs with the pinned application identity; it requires the original app-signing and upload keystores and their password files. Public fingerprints in `tools/publication-certificates.json` deliberately reject replacement keys. Private signing material is never included in GitHub.

```sh
python3 tools/build.py --bundle
# Or the existing development variant:
python3 tools/build.py --debug
```

Outputs are written to the workspace's ignored `output/android/` directory. The repository contains source, bundled resources, tests and documentation; it does not contain signed binaries, private keys, local tools or personal music files. See [publication and signing](PLAY_STORE_PUBLICATION.md) for the two signing roles.

## Focused source checks

With Node.js installed, run from the workspace root:

```sh
python3 android-local-player/tools/prepare_ui.py
mkdir -p output/android/test-evidence
ZICMU_TEST_RELEASE=1.9.3 node android-local-player/tests/ui-ripple193.cjs
ZICMU_TEST_RELEASE=1.9.3 node android-local-player/tests/ui-release192-vm.cjs
ZICMU_TEST_RELEASE=1.9.3 node android-local-player/tests/ui-release191.cjs
```

These checks exercise JavaScript behavior and generated templates in a VM. They do not establish Android playback or physical-device compatibility. The historical validation record and its coverage limits are in [VERIFICATION.md](VERIFICATION.md).
