# Zicmu for Android — installation and use

Version **1.9.3**, version code **18**, for Android 13 or later, ARM64, targeting Android 17. Pixel 9 uses this architecture. The app interface and the control names below are English. Track metadata, filenames and folder names keep their original text.

## Install or update

1. Transfer **Zicmu-1.9.3-arm64.apk** to the phone.
2. Open it in Files and choose Install. Allow installation from that source if Android asks.
3. This publication package is **com.zicmu.app**. Earlier builds used **com.dse.localplayer** and remain a separate application. Before moving, export identification JSON and artwork ZIP from the earlier app, then import both after selecting folders in the new app. Playlists, votes, launcher choice and source grants do not move through those metadata backups. Keep the earlier app until you have verified your new collection.
4. Open Zicmu and use **Add folder** to select local music folders. Their subfolders are included. No demonstration tracks are supplied.

Audio stays in its original location. Zicmu does not rename files, edit tags or change audio contents. Use **Folders → Refresh** after changing files outside the app. Refreshing unchanged files reuses their saved inspection results. The first refresh of records from an older release also reads the current lightweight track-number and genre tags.

Version 1.9.3 refines the Zicmu design system: light ivory pages, a yellow full player, Archivo type, ink outlines and pink/turquoise accents. Playback controls stay at the bottom of Now playing, album details has one identity block, and launcher icons fill Android’s adaptive shape. The main screens follow the supplied mockups. Existing features and saved data keep their behavior; every action described below remains available. See the [design-system implementation](DESIGN_SYSTEM.md) for visual specifications.

## Browse tracks and albums

The first tab is **Zicmu**. Choose **All tracks**, **Favorites** or **Thumbs down**. All tracks hides rejected tracks; Favorites contains thumbs-up tracks. The current count has **Select tracks** immediately to its right, with no available-count label. Track rows have no voting controls, filters or sorting controls. A redundant location segment named “Music” is omitted; details retain the original location. Identified titles replace filenames on screen while details keep the originals.

Scroll continuously through tracks; there are no Previous/Next track-list pages. Only nearby rows and visible artwork load. Playback and Select all still use every matching track. Letter/number names come before names starting with punctuation or symbols. The bottom tabs are **Zicmu, Albums, Playlists, Folders**.

Open **Albums** to browse identified albums. Use its **Search albums** field to match album names and artists/groups. Search runs asynchronously and results are paged. Tracks are grouped by album name and artist or group. Open an album: its page heading is **Album**, with the album title and artist/group shown once below the cover. Choose **Tracks** or **Similar albums**. Play album and Shuffle remain available. Album detail has no Search this album, track filters or Select controls. Normal album playback follows ascending track numbers. Tracks without numbers follow numbered tracks; equal or missing numbers use track-title order. Only tracks already in your collection are included. Unavailable files remain visible and are skipped when building playback.

Identification changes and imported metadata update album grouping automatically. Tracks whose file contents changed need a current identification before joining an album again.

## Arrange and combine albums

In album detail, **Change order** shows up/down arrows beside tracks; use **Done** to return to normal browsing. The displayed order is saved and used next time you start Play album. Customized lists show their current sequence positions; original track numbers remain in file details. Album options offers **Restore track-number order** and **Undo last album change**. Editing an album does not reorder a queue already playing.

Switch to **Similar albums (count)** for albums sharing an artist/group or at least 50% normalized name similarity. Each suggestion has **Play album** and **Merge albums**. Confirming a merge adds its tracks to the current album, appending them in displayed order, and removes that source as a separate album entry. No audio files or recording metadata change.

Use **Find an album or track to merge** to search beyond the suggestions. Choose Merge albums for an album or Add to album for a track; unidentified local files can be added too. Tracks already in the destination are excluded. A broad track query shows the first 50 matches; refine it to locate another track. **Open album** in track options opens the organized album.

Merges/order persist across restarts and compatible app upgrades. Identification JSON/artwork ZIP does not back up album organization. Undo restores the last organization change independently of Undo last identification in track details.

## Thumbs up and thumbs down

Open **Now playing** to vote. **Thumbs up** adds the track to Favorites. **Thumbs down** moves it out of All tracks into Thumbs down and excludes it from Shuffle. Select the active vote again to clear it, or the opposite vote to replace it. Existing favorites become thumbs-up tracks automatically. Voting is available only in Now playing, including when paused. Thumbs sit beside track identity. Shuffle, Previous, Play/Pause, Next and Repeat share the transport row; active states and accessibility labels identify each control. Repeat one shows a small 1 marker.

Rejected files and playlist entries stay intact. You can deliberately play a rejected track normally from Thumbs down, a folder, album or playlist, then change its vote. Search from a segment keeps that scope. Shuffle excludes negative votes even when enabled on an existing queue or using repeat. Voting down the currently shuffled track advances to an eligible track; if none remain, playback pauses. A queue containing only rejected tracks cannot resume in Shuffle until a vote changes. Metadata/artwork backups do not contain votes.

## Standard search

Use the standard Search tracks field to match titles, artists/groups, albums, genres, filenames or folders. Search albums matches album names and artists. Clear resets the query. Use the keyboard Search action to dismiss the keyboard and inspect results.

Queries retain the current collection, Favorites, Thumbs down, folder, playlist or album context. Search the whole collection expands the scope when offered. The underlined available count starts multi-selection. Play results and Shuffle appear directly below the count, with the track list immediately afterward.

Sorting menus, Albums/Artists ordering controls, advanced criteria and extra filters have been removed. Previous preferences no longer affect results. Standard alphabetical browsing and manual playlist/album order remain.

## Duplicate playback and player actions

**Settings → Skip duplicate tracks** is on by default. New queues play one copy of matching identified title/artist pairs. Unidentified files need the same normalized filename, size and duration to count as duplicates. If you select a particular copy, that copy is used. Files and playlist entries remain intact; explicit Play next/Add to queue additions can repeat a track. Turn the setting off to keep all files in new queues.

The player has one **Options** action at the top right. Progress and times, playback controls and Queue stay together at the bottom above the device safe area, so no page scroll is needed to use them. The track title below the image is 22px at the base text size and remains bold. Previous is disabled at the first queue entry and Next at the last when Shuffle and Repeat are off. Both stay available when Shuffle or any Repeat mode is enabled. Artwork and identity adapt to the remaining space; long names or enlarged text can scroll above the controls.

## Automatic identification and artwork

**Settings → Online identification** is enabled by default. A disabled setting from a recent installation remains disabled after this update.

When an unidentified track starts playing, Zicmu generates or reuses its fingerprint and queries AcoustID while playback continues. A spinner centered on its Now playing cover indicates active identification or missing-cover retrieval. It clears when that live work ends, including failure or cancellation; it does not depend on an old saved status. Before selecting an album, Zicmu compares every returned option with other identified albums in your collection. A matching album is preferred, using score and title–artist frequency to rank alternatives. Without a matching album, the highest score wins, then title–artist frequency and service order. Existing artwork for that album can be reused.

The retained descriptive fields are **title, artist, album, track number, group, genre and artwork**. Optional fields remain absent when the service or supported file tags do not provide them. The app does not retain complete API responses, release-event details or other unused service objects. Existing saved results are reduced automatically after updating; previous JSON backups can still be imported.

Available covers are retrieved from Cover Art Archive. Images stay in a separate cache, shared by tracks using the same image, and load only when needed on screen or for export. Previously cached metadata and covers remain usable offline.

AcoustID receives the fingerprint and full duration; Cover Art Archive receives album identifiers. Audio bytes, filenames and folder paths are not sent. Disable online identification to stop new lookups and artwork retrieval. Local playback and offline imports remain available.

A valid identification is not looked up again automatically unless the file changes. Missing artwork can be completed from saved album identifiers without another fingerprint lookup. Failed or empty results preserve an existing identification.

## Correct an identification

Open a track's actions or details:

- **Identify now / Re-identify** sends a fresh request, including for an already identified track.
- **Choose another match** uses available cached proposals to select another recording and album edition. Older proposals can leave the bounded cache; re-identify to retrieve new ones.
- **Undo last change** restores the previous identification.
- **Clear identification** removes app-owned metadata while retaining the audio file.

A selection of tracks can also be identified manually. Best results apply automatically and remain correctable. A manual correction or import takes precedence over older automatic work still in progress.

In **Choose another match**, choose a **Recording**, then an **Album**, using the standard Android choice lists. Changing the recording updates its album options. Duplicate album names appear once; current choices are preselected when available. **Apply metadata** saves the selected recording and album together. **Keep current values** returns without changes. A recording without album data remains applicable. Older/pruned caches show the saved choices and a short notice; use track details to run a fresh identification.

## Back up metadata and artwork

Settings provides two separate exports:

1. **Export identifications as JSON** writes compact version 3 metadata and image references, associated with original filenames.
2. **Export artwork as ZIP** writes cached JPEG files, with one copy per shared image.

Keep both files for a complete metadata-and-artwork backup. Neither contains audio or folder permissions. JSON contains no embedded images, client key or raw API responses. Retain an older backup separately if you need its extra historical service information.

## Restore or load your own data

Add and index your music folders first. Use **Import JSON** for identification and **Import artwork ZIP** for images, **in either order**, offline. Missing images do not prevent using the text metadata; they appear once the matching ZIP is imported.

JSON import previews associated and skipped entries before confirmation. Previous identifications remain available for undo. Artwork import adds cached images without replacing track text. A text-only JSON import preserves an existing image association when `artwork` is omitted; `artwork: null` removes the association.

Version 1 and 2 JSON backups remain compatible, including older documents containing base64 images. Images are extracted into the separate cache and unused metadata is discarded. Existing artwork ZIP files keep the same format.

A personal JSON can be as simple as:

```json
{
  "My song.flac": {
    "title": "Track title",
    "artist": "Artist name",
    "album": "Album name",
    "trackNumber": 3,
    "group": "Group name",
    "genre": "Genre"
  }
}
```

Include only fields you know. Filenames must match the collection exactly. Ambiguous names are skipped unless additional file-identity information resolves them.

See the [JSON and ZIP guide](JSON_IDENTIFICATIONS.md), [editable example](zicmu-identifications-example.json), and [version 3 export schema](zicmu-identifications.schema.json). Limits: JSON 64 MiB / 10,000 entries; ZIP 512 MiB of image data / 10,000 covers; 5 MiB per image, normalized to JPEG with sides no larger than 512 pixels.

## Responsiveness and verification

Version 1.9.3 retains compact metadata, bounded lists, asynchronous search, background scanning and images loaded on demand. Playback uses compact progress updates and separate playback checkpoints rather than rewriting the collection repeatedly.

See the [verification record](VERIFICATION.md) for the checks actually completed, evidence and device coverage. Host-side metadata, archive and scanner checks are separate from Android device journeys. A physical Pixel 9 result should only be inferred when that record explicitly includes one.

No podcast or application-alert feature is included. Android retains the silent system media controls required for background playback.


## Generated covers and a personal app logo

A track without a usable official album cover receives a stable, locally generated image. It needs no Internet connection. Once official artwork becomes available, it is displayed instead. Generated images are not added to your identification backups.

Open **Settings → App logo**. Choose **Generate another** as often as needed, or select a recent try. Choose **Use this logo** when satisfied. Close the panel to keep the applied icon, or choose **Restore default logo** to return to the default. There are 216 packaged generated designs. The artwork fills the shape chosen by Android, including circular home-screen icons, instead of appearing as a small square in a white circle. Your Android launcher can take a moment to show a changed icon; this does not interrupt music playback or modify the library.


## Multi-selection and playlist artwork

Choose **Select tracks**, then mark rows or use Select all. The selected count stays visible as you browse. Choose **Identify**, **Play**, **New playlist** or **Add to playlist**. Creating a playlist opens the editor with those tracks; adding to an existing playlist appends only references it does not already contain. No source file is copied or moved.

Each playlist has a local generated cover that stays the same when its name or tracks change. Open **Change artwork** from the playlist menu/editor, or tap the large cover in its details. The chooser provides **Generate another**, recent tries, **Use this artwork** and **Restore default artwork**. A choice in an editor draft is committed when you save the playlist. Trying or closing previews does not change the saved design. These images need no network access and are separate from identification backups.

On **Albums**, use **Albums / Artists** to change list order. Search and result pages retain that ordering. Album track order and current playback are unaffected.

## Recovery and saving problems

If a local change cannot be saved, Zicmu retains the previous committed data and shows an error; retry after resolving storage access or space. The failed operation does not need to stop current music playback. The app can rebuild its interface after a renderer failure while the native player continues. Unsaved form edits may need to be entered again.

Saved library and session files are checked at startup. If the collection cannot be opened, Zicmu preserves the saved files and opens **Recover your collection**. Choose **Restore last valid copy** when offered to restore the saved recovery copy after confirmation, **Retry saved data** to reread the primary file, or **Rebuild collection** to confirm a new empty collection. Rebuild preserves the damaged private data and never changes audio files; select folders again, then import your identification JSON and artwork ZIP from Settings if needed. **Close** leaves recovery for later. A failed action keeps recovery available and reports the error.

The private recovery copy is one bounded last-valid snapshot refreshed in the background, so it can precede your latest changes. Keep exported backups separately. An invalid playback queue is reset independently; a notice confirms the collection is unchanged, and no audio starts automatically. If repeated interface recovery fails, **Reload interface** lets you try again without restarting the player.


## Changes in 1.9.3

Search entries and query fields share a native Android editor across Zicmu, folders/playlists, Search, Albums, album merging, the add-tracks picker . Use its clear button and keyboard Search action; Back closes the keyboard. Opening the keyboard hides the compact player and navigation without interrupting music; closing it restores them. Searches keep their existing scope, filter and selection behavior.

Track and album list names and credits use at most two lines with an ellipsis. Complete text remains in details and search. In the Albums tab, Artists makes the artist/group the bold primary name and shows the album below it; Albums reverses this hierarchy.

Pending pictures leave a reserved artwork area without broken-image text. A playing track’s current image stays in place while a new official image loads, including during identification. Images use one rounded clipping container to avoid mismatched corner outlines.


## Simplified track lists

Track-row artist/album credits have no underline, per-track duration labels are omitted, and artwork thumbnails are square with rounded corners. Playback timing and seeking remain available in Now playing; file details still include duration.


## Selecting Search results

Tap the underlined **xx available** count on Search to enter the same multi-selection mode as Select tracks in Zicmu. Choose individual available tracks or Select all available matches, then Identify, Play, New playlist or Add to playlist. The query and scope stay in place. Tap the count again to cancel selection. No files are preselected when the mode opens, and unavailable files cannot be selected.

The Play Store bundle and publication keys are described in [PLAY_STORE_PUBLICATION.md](PLAY_STORE_PUBLICATION.md).


## Press feedback

Enabled controls now show a subtle ripple when pressed. Keyboard and assistive activation also receive feedback. The web animation follows the system reduced-motion preference.
