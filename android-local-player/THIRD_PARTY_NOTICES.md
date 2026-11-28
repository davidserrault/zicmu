# Zicmu for Android — third-party notices

## Chromaprint 1.5.1

Source: https://github.com/acoustid/chromaprint/tree/v1.5.1

Chromaprint's own source is MIT licensed, Copyright (C) 2010–2016 Lukas Lalinsky. Its included FFmpeg resampling code is LGPL 2.1; the combined Chromaprint library is distributed under LGPL 2.1. The original `vendor/chromaprint/LICENSE.md`, source copyright headers, and full `licenses/LGPL-2.1.txt` are included. The JNI bridge links dynamically to the independently built `libchromaprint.so`. The corresponding source and rebuild tools are provided in this delivery. Library modifications and relinking for personal use are permitted under the library's licence; use the supplied build tools to generate and sign a modified application.

The build uses KissFFT, rather than an external FFT runtime. KissFFT is Copyright (c) 2003–2010 Mark Borgerding, BSD 3-Clause. See its original `COPYING` and `LICENSES/BSD-3-Clause`, and `licenses/KissFFT-BSD-3-Clause.txt`.

## Native compiler runtime

The shared libraries include Android NDK/LLVM C++ runtime components. Accompanying LLVM and Android NDK notices are retained in `licenses/LLVM-NOTICE.txt` and `licenses/Android-NDK-NOTICE.txt`.

## Supplied interface materials

The supplied screen mockups and Zicmu design-system reference define the current application's visual direction. Their ownership and existing terms remain with their respective owners; no broader redistribution licence is asserted here. Earlier screen templates and any retained historical interface assets remain subject to their original terms. Attribution and licence files for a component must remain included while that component is distributed.

## Archivo type family

The current Zicmu interface uses Archivo by Omnibus-Type under the SIL Open Font License 1.1. Normal and true-italic variable TrueType files are bundled locally for offline rendering. The font's copyright notices and full licence are provided in `licenses/Archivo-OFL.txt` and beside the font files as `ui-template/fonts/OFL-Archivo.txt`. Download sources and SHA-256 hashes are recorded in `ui-template/fonts/archivo-source.json`. Family source: https://github.com/Omnibus-Type/Archivo; supplied font files: https://github.com/google/fonts/tree/main/ofl/archivo.

## Current functional icons

The current interface's functional icons are inline SVG drawings defined in the project's `tools/zicmu-icons.js`. They do not require an external icon font or third-party icon library. The supplied screen mockups remain subject to the interface-material terms above.

## Historical Ubuntu font files

Any Ubuntu fonts retained in historical prototype materials remain under the Ubuntu Font Licence 1.0. Their existing copyright notices and `licenses/Ubuntu-Font-Licence.txt` must accompany those files. This notice does not require the current interface to use that type family.

## Metadata service

Enabled automatic/manual recognition uses AcoustID and metadata associated with MusicBrainz. Album artwork is obtained from Cover Art Archive and its Internet Archive delivery hosts; image provenance and source URLs are retained. The application identifies the service as the provenance of accepted fields. See https://acoustid.org/docs and https://musicbrainz.org/doc/About/Data_License for their service and data terms. The app does not bundle a remote music catalogue.


## Supplied Zicmu cover generator

`ui-template/zicmu-covers.js` is the user-supplied Zicmu Cover Generator, retained as provided. It generates local SVG patterns. `tools/generate_logos.cjs` derives the SVG source artwork and packaged lossless WebP launcher resources from reproducible seeds using that generator. Android adaptive icon resources apply the launcher-provided mask to the artwork. No hosted image-generation service or additional artwork download is involved.
