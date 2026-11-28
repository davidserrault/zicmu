# Zicmu — Play Store publication and signing

Package **com.zicmu.app**, version **1.9.3**, version code **18**. Android 13/API 33 minimum; Android 17/API 37 target; ARM64; 16 KiB native-library alignment.

## Deliverables

- **Zicmu-1.9.3.aab**: the non-debuggable Play upload bundle, signed with the upload key.
- **Zicmu-1.9.3-arm64.apk**: a directly installable APK, signed with the local app-signing key.
- **play-store/upload-certificate.pem** and **play-store/app-signing-certificate.pem**: public certificates.
- **play-store/signing-certificates.json**: public SHA-256/SHA-1 fingerprints and aliases.
- **Zicmu-1.9.3-source.zip**: source and English documentation, without private keys/passwords.

The bundle is validated locally by bundletool. A bundle itself is not installed on a phone: Play generates signed APKs for the device. Local generated-APK tests and their limits are recorded in VERIFICATION.md. No artifact has been uploaded to Play Console or published by this task.

## The two keys

| Key | Alias | Used for |
| --- | --- | --- |
| Local app-signing key | zicmu-app-signing | Signs the directly installable APK; available to provide to Play if you choose your own app-signing key |
| Upload key | zicmu-upload | Signs the AAB submitted to Play Console |

Both are independent RSA-4096 keys, with 10,000-day certificates. Private files are protected in `android-local-player/.signing/zicmu/` with an owner-only directory and files. The encrypted keystores and their corresponding password files must be backed up securely outside the public delivery/source archive. The key password equals its keystore password; passwords are not reproduced in this document.

Restore `app-signing.jks`, `upload.jks` and their corresponding `app-signing.password` and `upload.password` files into the ignored `.signing/zicmu/` directory within the Android project. Obtain this material from the owner's separate secure backup; it is never included in GitHub or source deliveries.

## Play Console setup

1. Create or select the correct Play Console app for **com.zicmu.app** and upload **Zicmu-1.9.3.aab** to a test release. It is signed by the upload certificate supplied here. Complete the app’s normal Console setup and release workflow.
2. For a new app, Google’s current default is Play-managed, quantum-ready hybrid app-signing keys. The upload key remains yours. Those Google-managed app-signing keys are separate from the local app-signing key generated here; their final public fingerprints come from Play Console.
3. **If you want Play to use the supplied local app-signing key**, choose the Console’s Change key / provide your own key option before an open-testing or production rollout. Follow its exact PEPK encryption/export instructions, using `app-signing.jks` and alias `zicmu-app-signing`. The encryption key/command is supplied by Play Console. No PEPK export is included because that Console-specific encryption material is not available locally. Supply/register the separate upload certificate if Console requests it.

The local APK and Play-installed app can have different signing identities if you keep Google’s default keys. To preserve direct-APK-to-Play update continuity, configure the matching app-signing key first, or use Play’s signed testing artifacts instead of distributing the local APK. App-signing choices and any signing-key rotation are managed in Play Console; they are not inferred from the AAB upload signature.

References: [Google Play app-signing setup](https://support.google.com/googleplay/android-developer/answer/9842756?hl=en), [Android signing concepts](https://developer.android.com/studio/publish/app-signing), [bundletool and app bundles](https://developer.android.com/tools/bundletool). These official instructions were consulted on 12 November 2026; follow the actual options shown for your Console account/app.

## Rebuilds and key continuity

Restore the private `.signing/zicmu/` directory before a release rebuild from the source archive, then run `python3 tools/build.py --bundle`. Tool versions/checksums are pinned in `tools/bundle-tools.json`. The source also pins the public signing fingerprints; it rejects missing/different publication keys instead of silently creating another identity. Do not regenerate publication keys for an update.

## Moving from earlier local builds

Earlier releases used **com.dse.localplayer**. The requested **com.zicmu.app** package installs separately and has its own private data, signing identity and folder permissions. Keep the earlier app while migrating: export its identification JSON and artwork ZIP, select the same folders in the new app, then import both files. Playlists, votes and launcher selection are not part of those metadata backups and do not migrate automatically. No earlier app data is overwritten by this new package.
