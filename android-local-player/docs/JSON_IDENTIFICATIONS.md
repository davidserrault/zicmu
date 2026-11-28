# Zicmu 1.9.3 — compact metadata and separate artwork

A complete backup consists of two independent files:

- **Identification JSON:** the exact music filenames, information needed to match them, and a small set of descriptive metadata. Images are represented only by references.
- **Artwork ZIP:** actual JPEG files, stored once even when several tracks share the same cover.

Settings provides separate export and import actions for each file. Keep both files together. Their names can be changed because matching uses image hashes, not the ZIP filename. The app interface and this guide use English. User metadata and filenames are not translated.

## Retained and exported metadata

Version 1.9.3 retains only these descriptive fields, when known:

| Field | Meaning |
| --- | --- |
| `title` | Track name; replaces the filename as the displayed song name after identification |
| `artist` | Performing artist or credited artists |
| `album` | Selected album name |
| `trackNumber` | Positive integer position within the selected album/edition, when supplied |
| `group` | Band/group name, only when explicitly available |
| `genre` | Available genre text; omitted when unknown |
| `artwork` | A reference to an image in the separate cache/ZIP |

The app does not invent a group or genre. AcoustID does not reliably supply either field; imports and locally available tags can provide useful information. An unknown album track number is omitted rather than written as zero. The original music filename remains unchanged and is always included in exports.

Full AcoustID responses, recording/release objects, dates, countries, identifiers unrelated to cover retrieval, ISRCs, source counts, unknown metadata fields and `releaseevents` are discarded. They are not retained in new identifications or exported. This substantially reduces the work and memory required for large collections.

Private records additionally contain a small set of operational values for content-revision checks, automatic/manual status, import status, timing, provenance and undo. Compact album IDs can be kept solely to retrieve a missing cover. These private operational fields never appear inside exported `metadata` objects.

## Private storage and lazy images

Text and image references stay in the local index. Deduplicated JPEG files occupy a separate private disk cache. No image bytes or base64 are stored in current metadata records. Existing images are reused during an update.

Images are decoded only when required for display or Android media controls. The native decoded-image cache is bounded to 2 MiB. Metadata export does not open or load image files. Artwork export streams JPEG bytes separately without decoding every cover. ZIP import validates paths, image headers, dimensions and content hashes; it does not retain a collection of decoded bitmaps in memory.

Recent correction results and fingerprints are limited to 64 files. Each lookup retains at most 12 compact candidate recordings, with at most 12 compact album alternatives per candidate. The preferred candidate/album survive this reduction. Before reducing the shortlist, every response option is checked against other identified albums; a matching album has priority over unrelated higher-scoring alternatives. Otherwise the normal score/frequency ranking applies. The title/artist frequency tie rule still considers every returned proposal. Cover-request status caching is limited to 512 entries. Complete compact choices are stored separately on disk for album search (64 files / 32 MiB total,16 MiB per file), read only when needed, and displayed at 100 results per page. They do not enter the library index or exports. Earlier or expired choice caches require re-identification for every option. These cache limits do not remove accepted identifications or their image files.

## Exported JSON — format version 3

```json
{
  "format": "zicmu-identifications",
  "version": 3,
  "application": "Zicmu",
  "applicationVersion": "1.9.3",
  "artworkStorage": "separate-zip",
  "tracks": [
    {
      "fileName": "My song.flac",
      "relativePath": "My folder",
      "metadata": {
        "title": "Track title",
        "artist": "Artist or band",
        "album": "Album name",
        "trackNumber": 3,
        "group": "Band name",
        "genre": "Ambient"
      }
    }
  ]
}
```

Actual exports can also include `source`, `documentKey`, and an export timestamp. Track metadata contains only the seven supported fields above. A present image is represented by:

```json
{
  "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "file": "covers/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.jpg"
}
```

The illustrative `aaaa…` value must be replaced by the real SHA-256 of the JPEG bytes. Put this object in `metadata.artwork` and place the matching file in the ZIP. Base64 data, private paths, `cacheKey`, availability flags, service payloads and operational fields are excluded from JSON exports.

The [schema](zicmu-identifications.schema.json) describes canonical version 3 exports. The [example](zicmu-identifications-example.json) can be adapted to your own exact filenames. The importer also accepts older formats and simpler custom JSON.

## Artwork ZIP

```text
covers/
  <first-image-sha256>.jpg
  <second-image-sha256>.jpg
```

Each entry must be a JPEG no larger than **512 × 512 pixels**. The filename contains the 64 lowercase hexadecimal characters of its SHA-256. A manifest is unnecessary: JSON references and JPEG filenames establish the association. The archive contains no audio or descriptive metadata documents. Export/import preserves image bytes and avoids repeated quality loss.

To prepare a custom archive, create the JPEGs, calculate their hashes, name each `<sha256>.jpg`, place them in `covers/`, and ZIP that directory. Add matching references to the JSON. Extra files are rejected, including hidden files added by some archiving tools.

## Restore metadata and images

1. Add and index the local music folders on the device.
2. In Settings, import the JSON, inspect the associated/skipped counts, and confirm.
3. Import the artwork ZIP.

**Steps 2 and 3 work in either order, offline.** Images imported first stay in the private cache for later JSON references. JSON imported first makes text usable immediately; missing covers use the normal placeholder until their images arrive. Importing artwork refreshes existing image associations without changing song metadata.

Artwork import does not replace titles, artists, albums, likes, playlists or playback. Reimporting an image creates no duplicate. The result reports imported images and currently associated tracks.

Metadata import supports **Undo last change** per track. Omitting `artwork` preserves the existing association; `"artwork": null` removes it. A reference to an image that has not yet been imported is valid.

## Previous versions and custom JSON

Canonical **version 1 and version 2** documents remain importable. When a legacy document contains full service data, Zicmu extracts the supported fields where possible, including the selected album's track position, and discards everything else. Existing private data is converted in the background after an app update. Old API payload files are pruned only after the compact replacement is committed. Existing artwork references and JPEG files are preserved.

Older version 1/custom documents can contain base64 image data. The importer decodes and validates each image into the separate disk cache, then removes its image bytes from metadata. Later exports always use version 3 JSON with a separate artwork ZIP. Imported URLs are never instructions to fetch arbitrary images.

The importer also accepts an array using `fileName` or `filename`, with nested `metadata` or flat fields, and filename-keyed objects:

```json
{
  "My song.flac": {
    "title": "My title",
    "artist": "My band",
    "album": "My album",
    "trackNumber": 3
  }
}
```

Only the seven supported metadata fields survive import. Filenames must match exactly, including extensions. An existing document identity takes precedence; otherwise `relativePath` and `source` disambiguate equal filenames. A filename alone is accepted only when unique. Missing or ambiguous entries are skipped and counted. Duplicate rows targeting the same track cause rejection.

`relativePath` is the containing directory relative to the selected source, without the filename. Use `""` for a file directly in the source root. `source` is the selected folder label. Exports provide these values and `documentKey` as matching hints.

## Limits and validation

- JSON: 64 MiB, 10,000 entries, 64 nesting levels; text fields at most 4,096 characters and filenames at most 1,024 characters. A canonical `trackNumber` is an integer from 1 to 100,000.
- ZIP: 10,000 unique images, 512 MiB of uncompressed image data and at most 5 MiB per JPEG.
- Paths, duplicate entries, image headers, dimensions and hashes are validated before image installation. An invalid archive cannot replace metadata or install unvalidated images.
- A storage failure during the final copy may leave already validated images in the cache. Reimport is safe and does not duplicate them.
- Metadata is validated before a single replacement transaction. Import previews preserve exact filename matching, and imports take precedence over pending automatic identification.
- Exports cannot overwrite indexed audio. Music files and their embedded tags remain unchanged.

Votes are application organization data. Version 1.5 uses thumbs up/down in the player, but metadata JSON and artwork ZIP do not export or import votes. Album correction options are deduplicated in the interface; this does not change the accepted metadata or backup format.

Release 1.6 album merging, manual track additions and custom order are local organization data. JSON exports keep the original accepted recording metadata; neither JSON nor artwork ZIP includes album aliases, assignments, order or organization undo. Updating the existing app preserves this organization.


Generated fallback artwork and the selected launcher-logo design are not part of identification JSON or artwork ZIP. Patterns are reproduced locally from file identity. The separate image archive continues to contain only accepted official cached covers.

## Playlist visuals and transient work

Version 1.8 playlist artwork is represented by a stable/custom seed in local playlist state, not track identification data. Playlist seeds, playlist membership, votes, selected launcher icons and live identification activity IDs are excluded from metadata JSON/artwork ZIP. The cover spinner reflects current in-memory work only. The private last-valid library recovery snapshot is separate from these exports, can lag the newest changes and is not a portable backup.
