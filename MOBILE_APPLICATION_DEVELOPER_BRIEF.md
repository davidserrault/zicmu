# Zicmu for Android — functional developer brief

The current 1.9.1–1.9.3 update sections at the end supersede earlier conflicting requirements, including configurable sorting and advanced filters.

## 1. Product definition and authority

The Android application is named **Zicmu**. Its current Android release is 1.9.3 (version code 18), with publication package com.zicmu.app and dedicated publication keys. Earlier com.dse.localplayer builds remain separate applications; section 28 describes migration and signing.

Build an Android mobile application that plays music files already stored on the device or on connected local removable storage. The user selects one or more folders. The application browses those folders and their subfolders, identifies supported music files, and builds a persistent collection of local file references. Unidentified tracks use their complete filenames; valid identified tracks use their track titles.

**The selected folders are the complete source of playable content. Browsing, search, organization, and playback work offline. Online identification is enabled by default: an unidentified song is looked up with AcoustID when playback starts, and available artwork is retrieved through Cover Art Archive. Both services can be disabled with the identification setting.**

This document replaces the earlier catalog-based developer brief. The [reference screen analysis](UX_SCREEN_ANALYSIS.md) remains a historical description of the supplied screenshots; its online features are not requirements for this version. Reuse the relevant interaction patterns: collections, detail views, playback, a compact player, liking, playlists, song actions, sorting, filtering, and clear empty states. Folder selection, indexing, local search, and optional metadata identification are requirements introduced by this adaptation. Section 18 defines the identification feature and its bounded networking exception.

This brief defines functionality, information architecture, content hierarchy, state, and navigation. It includes no visual-design specification. The rules below are the target behavior, including decisions made to complete the local-file experience.

Version 1.9.0 retains identity-based generated fallback artwork and the Settings App logo chooser, and refines Now playing, album identity and Android launcher-icon presentation. Section 22 defines generated artwork and logo behavior. Sections 23–25 define stability recovery, playlist visuals, expanded selection/sorting actions, native search and live player feedback for 1.9.0. The screen redesign follows the separate [Zicmu design-system implementation](android-local-player/docs/DESIGN_SYSTEM.md). Its seven supplied mockups may change the placement and grouping of existing controls, while this document remains the authority for their behavior. Decorative examples in the visual reference do not add online catalogs, replace thumbs with hearts, remove a tab, or change any supported action.

### 1.1 Mandatory boundaries

- Read only the selected folder trees. Do not scan the rest of the device's music library automatically.
- Include subfolders recursively. The initial version has no recursion toggle or exclusion-rule editor.
- Build an index of references to the existing files. Do not copy, move, rename, modify, upload, or delete the original files.
- Use the accepted track title as the primary label after identification. Before identification, or when an identification is stale or has no title, use the exact complete filename. Retain the original filename in file details and export associations. Never rename the source file.
- Store the collection index, track votes, user playlists, queue, preferences, and accepted song metadata locally.
- Require no end-user account, authentication, subscription, cloud synchronization, or application-operated backend. Core functions need no web request; optional identification contacts only the service defined in section 18.
- Permit internet access only for enabled automatic/manual AcoustID identification and associated Cover Art Archive artwork. Do not fetch audio, lyrics, recommendations, analytics, or advertising. Scanning and browsing do not initiate lookups; actual playback starts do, as defined in section 18.
- Accept supported local storage sources only. A cloud document provider or a remotely backed folder is outside scope even if the system folder picker exposes it.

### 1.2 Disposition of the reference features

| Reference feature | Android local-file specification |
| --- | --- |
| Home recommendations and music exploration | Replace with the indexed Collection and folder browsing |
| Personal station | Replace with Play all and Shuffle all over local results; no generated station |
| Trending, popularity rankings, editorial collections, similar music, listener-based recommendations | Remove |
| Artist and album discovery, following, biographies, related listeners | Remove external destinations. Add local Albums built exclusively from valid identified tracks; no remote album catalog |
| Song metadata identification | Add automatic AcoustID identification, optional manual correction, cached artwork and separate JSON/ZIP import/export; see section 18 |
| Catalog song collections | Replace with All tracks, folder collections, and Favorites |
| Playlist collection and detail | Retain for user-created local playlists |
| Votes | Replace hearts with mutually exclusive thumbs up/down on PLAYER only; Favorites and Thumbs down are automatic collection views |
| Save to library | Remove; indexing an authorized file already puts it in the collection |
| Download and Downloaded filter | Remove; all playable music is already local |
| Lyrics, lyric lookup, and lyric filter | Remove from this version, including a separate lyrics screen |
| Remote audio-quality and spatial-format selection | Remove; playback uses the local file's supported encoding |
| Expanded player, compact player, queue, transport controls | Retain for the same local playback session |
| Song options | Replace with local queue, liking, playlist, folder, and file-detail actions |
| Voice assistant | Remove |
| Casting, remote output selection, promotional sharing | Remove; playback can use the audio output selected by Android |
| Empty-state Explore action | Replace with an action appropriate to the cause: Add folder, Clear filters, Refresh, or Grant access |

## 2. User goals

1. Select exactly which local folders the application may read.
2. Build one combined collection from the music files found within those folders, displaying identified titles when available.
3. Browse the original folder structure, search the combined collection, or open an identified album.
4. Start playback from a track, folder, search result, vote collection, or playlist.
5. Continue listening while browsing, using another application, or locking the device.
6. Vote on tracks and organize them into local playlists without modifying source files.
7. Refresh the collection when files change and recover clearly when storage or access becomes unavailable.
8. Identify songs automatically when playback begins; correct them manually, display available artwork, and import/export metadata JSON and artwork ZIP separately.

## 3. Information architecture and navigation

### 3.1 Primary destinations

| Destination | Purpose | Main content/actions |
| --- | --- | --- |
| Zicmu | Browse non-rejected tracks and the two automatic vote collections | Track count with Select tracks, search, All tracks, Favorites, Thumbs down, Play all, Shuffle all; no filter/sort controls |
| Albums | Browse albums represented by identified local tracks | Album title, artist/group, album search, identified-track count, optional cached cover, ordered album playback |
| Playlists | Organize local track references into named personal collections | Playlist list, create, open, rename, duplicate, delete |
| Folders | Manage selected sources and browse their original hierarchy | Selected folders, access/indexing status, add, refresh, grant access, remove source, browse folders |

Tab order is **Zicmu, Albums, Playlists, Folders**. The default destination after setup is the Zicmu collection tab. The interface is English; original filenames, folder names and song metadata retain their original text. Settings is an auxiliary destination reached from the primary destinations. The compact player is available while navigating the application whenever a playback session exists.

### 3.2 Screen and state inventory

| ID | Screen/state | Hierarchy and purpose |
| --- | --- | --- |
| FIRST_USE | Initial empty collection | Explain folder-based access, then offer Add folder |
| SOURCES | Selected folders | Page identity; Add folder/Refresh all; source names, locations, counts, and status; source actions |
| SYSTEM_FOLDER_PICKER | Android directory selection | Choose and authorize one local folder tree; cancel returns without change |
| SCAN_STATUS | Initial scan or refresh state | Source context; progress; cancel; completion or failure summary |
| COLLECTION | Zicmu collection | App identity and counts; All tracks/Favorites/Thumbs down; count with Select tracks on its right; simple search; playback actions; continuous track list; no filters or sorting |
| FOLDER_DETAIL | A selected root or one of its child folders | Folder identity/location; child folders; recursive track collection and counts; search/refinements; playback actions |
| SEARCH | Local collection search | Native Android query field; result count directly below; asynchronous scoped results; identified title or filename fallback; playback/actions; advanced search panel; no Scope or explanation block |
| SEARCH_FILTER_PANEL | Separate advanced search and filters | Pending simple query, advanced field criteria and local filters; Apply; Clear; Cancel; return to previous results |
| ALBUMS | Identified album collection | Albums grouped by album title and group/artist; cached cover when available; track counts; open album |
| ALBUM_DETAIL | Local album | Album page heading; cover and one album title/artist identity block; Play album/Shuffle; Tracks/Similar albums(count); inline order controls or related-album merge/search results; Album options |
| LIKED_TRACKS | Favorites | Positive-voted tracks; count, search, playback and continuous scrolling |
| THUMBS_DOWN | Rejected tracks | Negative-voted tracks; manual playback and player access for changing a vote |
| PLAYLISTS | User playlist list | Create action; generated/custom playlist artwork; names, counts and management actions |
| PLAYLIST_EDITOR | Create or edit a user playlist | Name; ordered track references; add/remove/reorder actions; save/cancel |
| PLAYLIST_DETAIL | User playlist content | Name and aggregate information; management/playback actions; refinements; ordered track list |
| SORT_SELECTION | Pending order selection | Criterion/direction; Reset; Apply; Dismiss |
| FILTER_SELECTION | Pending local constraints | Applicable folder/liked/availability constraints; Clear; Apply; Dismiss |
| PLAYER | Expanded local player | Cover with live identification spinner when active; bold identified title or filename fallback, artist/folder context and album; adjacent thumbs; reserved bottom area for progress/times, Shuffle/Previous/Play-Pause/Next/Repeat and Queue; boundary-disabled Previous/Next; single top-right track action |
| COMPACT_PLAYER | Shared-session summary | Current identified title or filename fallback, folder context, play/pause, next; open PLAYER |
| QUEUE | Current playback sequence | Current track and upcoming track references; play/remove/reorder; return |
| TRACK_ACTIONS | Actions on a specific track | Queue actions; add to playlist; open folder; file details; Dismiss |
| FILE_DETAILS | Local file information | Filename; source/path; availability; technical information; the seven permitted descriptive fields and optional cached art; relaunch/correct/undo |
| SETTINGS | Application settings | Folder management, Refresh collection, default-on automatic identification, separate metadata JSON and artwork ZIP export/import, cached-data management, and App logo generation/preview/apply/default restoration |
| APP_LOGO_PANEL | App logo section within Settings | Current applied launcher logo, generated candidate preview, generate another, explicit apply, restore default; no metadata or playback changes |
| METADATA_LOOKUP | Single-track identification | Filename and source; what will be sent; start/cancel; fingerprinting/request state |
| METADATA_BATCH | Manual identification of selected tracks | Scope and track count; progress; automatic application; pause/resume/cancel; optional correction |
| MATCH_REVIEW | Simplified correction | Filename/context; native Recording selector; native Album selector; Apply metadata; Keep current values |
| SYSTEM_DOCUMENT_PICKER | Android backup document selection | Choose the destination for metadata JSON/artwork ZIP, or select a document to import |
| METADATA_IMPORT_PREVIEW | Confirm matched JSON entries | Matched/skipped counts; Import replaces matched metadata; Cancel retains current values |
| EMPTY_OR_ERROR | Context-specific state | Preserve context; explain the cause; offer the relevant local recovery action |

Source scanning and empty/error states can be contained within the relevant destination; they do not require independent navigation pages.

### 3.3 Main journeys and screen connections

| Starting point | Action | Result |
| --- | --- | --- |
| FIRST_USE or SOURCES | Add folder | SYSTEM_FOLDER_PICKER |
| SYSTEM_FOLDER_PICKER | Confirm a supported local folder | SOURCES with SCAN_STATUS for that folder |
| SCAN_STATUS | Complete | Source and Collection update; View collection opens COLLECTION |
| SOURCES | Select a ready source | FOLDER_DETAIL at the selected root |
| FOLDER_DETAIL | Select child folder | FOLDER_DETAIL at that child, within the same authorized tree |
| COLLECTION | Select Favorites | LIKED_TRACKS with thumbs-up tracks |
| COLLECTION | Select Thumbs down | THUMBS_DOWN; rejected tracks remain available for manual playback |
| PLAYER | Toggle thumbs up/down | Persist a positive, negative or neutral vote; update collection membership and shuffle eligibility |
| COLLECTION or FOLDER_DETAIL | Search | SEARCH restricted to the current scope |
| Any track list | Select a playable track | Start that list's playback sequence at the track and open PLAYER; start automatic identification if enabled and not already identified |
| Any track list or PLAYER | More actions | TRACK_ACTIONS for the targeted track |
| TRACK_ACTIONS | Add to playlist | Select an existing playlist or open PLAYLIST_EDITOR for a new one |
| TRACK_ACTIONS | Open folder | FOLDER_DETAIL for the file's immediate containing folder |
| TRACK_ACTIONS | File details | FILE_DETAILS |
| TRACK_ACTIONS or FILE_DETAILS | Identify song / Correct matches | METADATA_LOOKUP applies the ranked result automatically; MATCH_REVIEW lets the user choose a cached alternative |
| Track list selection | Identify, Play, Create playlist, Add to playlist | METADATA_BATCH, PLAYER, prefilled PLAYLIST_EDITOR or existing-playlist picker; use the selected available file references |
| METADATA_BATCH | Review a completed result | MATCH_REVIEW for that track; return retains batch progress |
| MATCH_REVIEW | Apply metadata | Save chosen fields locally and return to the origin without changing playback or filenames |
| PLAYLISTS | Select a playlist | PLAYLIST_DETAIL |
| PLAYLISTS | Create | PLAYLIST_EDITOR |
| PLAYLIST_DETAIL | Edit | PLAYLIST_EDITOR with the playlist's current content |
| PLAYER | Collapse or system Back | Return to the browsing origin with COMPACT_PLAYER available |
| COMPACT_PLAYER | Select current-track summary | PLAYER with the same session |
| PLAYER | Open queue | QUEUE |
| Track collection | Sort/filter | Selection state, then updated results after Apply |
| Unavailable source | Grant access | SYSTEM_FOLDER_PICKER in a reconnection flow |
| Any primary destination | Settings | SETTINGS; folder management links to SOURCES |
| SETTINGS | Export metadata or artwork | SYSTEM_DOCUMENT_PICKER creates version 3 JSON without images, or a separate deduplicated JPEG ZIP |
| SETTINGS | Import metadata JSON | SYSTEM_DOCUMENT_PICKER, then METADATA_IMPORT_PREVIEW and a transaction for matched files |
| SETTINGS | Import artwork ZIP | SYSTEM_DOCUMENT_PICKER, then validated image-cache additions; refresh matching covers without replacing text |

### 3.4 Return and navigation rules

- Android system Back and in-application Back follow the same hierarchy. Folder Back goes to the parent until the selected source root, then returns to SOURCES; it cannot browse above the authorized root.
- Preserve list position, query, sort, filters, and folder context when returning from the player, track actions, details, or a playlist picker.
- Dismiss closes temporary actions or selection without applying pending changes.
- Switching destinations or opening details must not pause, restart, or replace playback.
- Returning from the system picker after cancellation leaves all existing sources and tracks unchanged.
- Back from an editor with unsaved changes offers Keep editing or Discard changes. Playlist save writes only application-owned records.

## 4. Folder selection and source management

### 4.1 First use

The initial collection explains that music will be read from folders chosen by the user. Its main action is Add folder. There are no sample songs, online suggestions, account steps, or requests to grant access to all device files.

The user chooses a folder through Android's directory picker. Once accepted, the source appears in SOURCES and its initial scan starts. Show the scan state there, with Add another folder still available. After a successful scan, offer View collection. Playback never starts automatically after folder selection or scanning.

### 4.2 Multiple sources and source identity

- Add one folder per selection; repeat the action to authorize additional folders.
- A selected root includes every reachable descendant folder. A source label derives from its folder name; include its local storage/location context to distinguish matching names.
- Store each selected tree's identifier and read-access authorization. Do not use its label as its identity.
- Re-selecting the same root opens its existing source record rather than creating a duplicate.
- Parent and child roots may both be selected. Retain each explicit selection but index the same underlying document once; associate it with all roots that cover it.
- Files with the same filename in different locations are separate tracks. Do not merge them by filename, tags, or audio similarity.
- Do not follow shortcuts or references outside the selected trees, even when the provider makes them accessible.

### 4.3 Source content and actions

For each source show folder name, local storage/location context, last successful scan time, indexed track count, and current status.

Statuses are Not indexed, Scanning, Ready, Refreshing, Empty, Access required, Storage unavailable, and Scan failed. Status must not be inferred from an empty result list alone.

Actions are Browse, Refresh, Grant access when applicable, Cancel scan while scanning, and Remove source. Refresh all scans the configured sources without requesting broader access.

### 4.4 Remove a selected source

Use explicit wording such as Remove folder from collection. Confirm which source is removed and state that the original files remain on storage.

On confirmation:

1. Cancel that source's indexing work.
2. Remove the source's membership from the active index.
3. Retain a track in the active collection if another selected root still covers the same document.
4. Make tracks covered only by the removed source unavailable to playback; remove their upcoming queue entries. If the current track loses its final authorized source, stop it and explain why.
5. Preserve affected user-playlist entries and vote references as unavailable records so that organization is not silently lost.
6. Release the source authorization once it is no longer needed by configured selections.

Removing a source never deletes audio files. Re-adding it reconnects matching document identities when possible; it does not match arbitrary files solely because their names are equal.

### 4.5 Access and removable-storage recovery

Permission loss, a disconnected storage card, a missing folder, and a failed scan are different conditions. Retain the last successful source snapshot and label it unavailable or stale as appropriate. Offer Grant access, Retry, or Remove source according to the cause.

A reconnection must prove the same source/document identity before restoring references. If Android exposes different identities after a move or replacement, treat them as new files and retain the old playlist entries as unavailable; do not silently attach them to same-named replacements.

## 5. Folder scanning and collection construction

### 5.1 Scan scope and inclusion

For every selected root:

1. Check that its grant and supported local storage source are valid.
2. Enumerate its descendants recursively, without leaving the authorized tree.
3. Identify candidate audio files using their locally available file type and filename extension.
4. Validate candidates using the local playback stack. Include supported audio files; ignore directories and non-audio files. Record unreadable, corrupt, or unsupported candidates in the scan summary.
5. Read filename and location. Read duration, size, modification time, and technical metadata when locally available, without making them prerequisites for a valid filename entry.
6. Commit the completed source snapshot and reconcile its memberships with the combined collection.

The release must document its tested container/codec combinations. A filename extension alone must never be a guarantee that a file can be decoded. Do not fetch codecs, decryption keys, or other resources to make a file playable.

### 5.2 Track naming and identity

- In Collection, folders, playlists, queue, expanded/compact player and Android media controls, use the valid identified title when nonempty; otherwise use the complete filename.
- For example, `01 - Evening Walk.flac` is initially listed by filename. After a valid identification with title `Evening Walk`, that title replaces the primary label; file details still show `01 - Evening Walk.flac`. Embedded tags alone do not count as an online/imported identification.
- Use the selected source label and relative folder path as disambiguating context. Do not invent an artist from a filename pattern.
- Give each distinct underlying document a stable internal track identifier. Store its provider/document identity separately from the currently usable access URI and selected-root memberships.
- Where supported, a rename that retains document identity updates the displayed filename without losing likes or playlist membership. If identity changes, do not infer continuity from the name alone.
- The aggregate Collection is the union of indexed tracks under the currently selected roots. The same document found through overlapping roots appears once.

### 5.3 Scan progress, completion, and cancellation

Scanning must not block navigation or playback. Show the source being processed, discovered-file count, supported-track count, and progress without inventing a percentage when the total is unknown.

Stage scan results per source. Keep its last complete snapshot usable during refresh; publish the replacement when that source's enumeration finishes successfully. A newly added source contributes tracks after its first successful scan. Each source commits independently, so failure in one source does not hide another's successful results.

Cancel keeps the last complete snapshot. A never-indexed source returns to Not indexed. Failed or incomplete traversal must not classify unseen files as deleted. Report the problem and allow Retry.

A completion summary reports tracks added, retained, updated, and no longer found, plus unsupported/unreadable files. Unsupported files are not playable collection entries. A previously indexed file that becomes unreadable retains its known record with an unavailable reason.

### 5.4 Refresh and changes outside the application

- Provide Refresh for a source and Refresh collection for all selected roots.
- At launch/return, validate source access and storage availability without blocking cached browsing. A full rescan is explicitly initiated by the user; automatic continuous monitoring is outside this version.
- After a successful refresh, add new files, update known metadata, and mark disappeared files unavailable. Remove disappeared files from ordinary collection results; preserve their references in vote collections and user playlists until the user removes them or they reconnect.
- Newly discovered means first successfully indexed by this application; it is not the file's creation or modification time.
- Do not alter an existing queue's order or insert newly found tracks into it automatically. A new playback command can use the refreshed results.
- Removing access or detecting a missing file updates availability immediately; stale records must not authorize new playback.

## 6. Zicmu collection and folder browsing

### 6.1 COLLECTION — Zicmu tab

Content hierarchy:

1. App identity, then the current view's large track count with **Select tracks** immediately to its right. Do not show an available-track count beside it.
2. Three mutually exclusive segments: **All tracks**, **Favorites**, **Thumbs down**.
3. Search, then playback or selection actions, then a continuous track list.
4. Track rows expose the identified title or complete filename fallback, artist/album when known, relative location, an availability reason when needed, and More actions. Rows have no heart or voting controls.

All tracks excludes negative-voted tracks. Favorites contains positive-voted tracks; Thumbs down contains negative-voted tracks. Votes never remove files from storage or delete playlist memberships. Each view reports its own exact count. Search from a segment retains that vote scope; Search all tracks searches the non-rejected collection.

The default order in all three segments is displayed title/filename ascending, with numeric-aware comparison. Names whose first non-whitespace character is not a Unicode letter or number follow all letter/number names. Resolve equal labels by complete filename and stable identity. Ignore older saved collection filter/sort settings. Keep filter/sort controls in the separate search/other list contexts.

Omit redundant location segments named Music, ignoring case and surrounding whitespace, from track rows. Preserve all original source/path text in file details and search indexing; do not alter user song titles containing that word.

Track lists use continuous scrolling with a bounded moving window. Load rows above or below as scrolling approaches them, retain total scroll space, and recycle distant rows. No Previous/Next track-list page controls appear. Playback, selection and search operate on the complete matching collection, including off-screen tracks. An empty collection offers the relevant folder or voting guidance.

### 6.2 FOLDER_DETAIL — original hierarchy and recursive collection

Content hierarchy:

1. Current folder name and location within its selected root.
2. Child folders, each with a name and known recursive track count.
3. A Tracks in this folder and subfolders collection, with known/available counts, search, refinements, and playback actions.
4. Its indexed track entries labeled by identified title or filename fallback, with relative location.

Selecting a child changes the folder context. The track collection always includes the current folder's descendants. State that scope in the collection description so a parent folder's Play all does not appear to use only its immediate files.

A folder with no immediate music but music in its children is not empty. A child folder with no indexed audio can still be browsed within the authorized tree. Empty folders do not generate synthetic tracks or playlists.

### 6.3 Favorites and Thumbs down

These are automatic views of local votes, not editable playlists or remote recommendations. Existing favorites migrate to positive votes. A track is neutral, positive or negative, never both positive and negative. Each view supports search, continuous scrolling and normal track actions.

To change a vote, open the track's PLAYER. Rejected tracks can be explicitly played with normal playback from Thumbs down, an album, folder or playlist. Shuffle always excludes them. A Thumbs down view containing no eligible random tracks has its Shuffle action disabled. Unavailable references retain their stored votes until access is restored; only playable selected-source tracks enter generated playback queues.

### 6.4 SEARCH — asynchronous local search

- Search only the local index; do not send queries to any service.
- Match filenames and relative folder/source names using case-insensitive text matching. Also search accepted title, artist, and release/album text stored in the local database. Identified title is the primary result name when valid, with the filename fallback. Search never performs a web lookup. The general query also searches filenames and paths. Advanced field criteria (title, artist/group, album and genre) and filters are edited in a separate panel.
- Collection search spans all currently selected sources. Folder search is limited to the current folder and its descendants.
- Use a real Android single-line search editor with native text selection, cursor/keyboard behavior, Clear and the keyboard Search action. Put the matching/available result count directly beneath it. Omit a separate Scope block and search-explanation paragraph while retaining the originating search context. Offer Search the whole collection for non-collection contexts as an explicit context change. Keep an equivalent local field for browser-only fallback.
- An empty query restores the current scoped collection. A query with no matches offers Clear query and the appropriate source-management action; it does not recommend online content.
- Selecting a result starts the visible result sequence at that track. Editing a query after playback begins does not mutate the existing queue.
- Playlist and vote-collection search, if exposed, stays within that collection and includes its retained unavailable references.

## 7. Local playlists

### 7.1 PLAYLISTS — collection management

A playlist is an application-owned, named, ordered list of references to local tracks. It never creates a new folder or copies audio files. Show each playlist's name, total reference count, available count, and total known duration. Mark duration as incomplete when one or more durations are unknown.

Provide Create playlist and Open. A playlist's management actions are Rename, Duplicate, and Delete playlist. Delete requires confirmation and removes only the application's playlist record; its source files and track votes remain. Duplicate creates an independent playlist record referencing the same tracks, then opens its editor with a suggested unique name.

The initial empty state explains that playlists organize files already in the collection and offers Create playlist. Playlists are stored on the current device; synchronization, playlist-file import, and export are outside scope.

### 7.2 PLAYLIST_EDITOR — create and edit

Content hierarchy:

1. Creation/editing context and playlist name.
2. Ordered track references with identified title or filename fallback, location, and availability.
3. Add tracks, Remove from playlist, and Reorder actions.
4. Save and Cancel.

Name is required after trimming surrounding whitespace. Use case-insensitive unique playlist names within the application; a duplicate name produces an inline validation message. An empty playlist can be saved.

Add tracks opens a searchable selection of the indexed collection, limited to currently available files. For an existing playlist, already included tracks are identified as such and cannot be added twice. Initial version playlists contain each track identifier at most once. Removing a track from a playlist does not remove it from the Collection or storage.

Apply name, membership, and order changes together on Save. Cancel leaves the previous saved playlist intact. A file becoming unavailable while editing remains as an unavailable reference and does not silently disappear.

### 7.3 Add from TRACK_ACTIONS

Add to playlist offers the local playlist list and New playlist. Selecting an existing playlist adds the target if it is not already included and confirms the result. An already included target produces Already in playlist without duplication. New playlist opens the editor with the target preselected; creation is committed only on Save.

The target is the track whose actions were opened, which may differ from the currently playing track.

### 7.4 PLAYLIST_DETAIL

Content hierarchy:

1. Playlist name and back navigation.
2. Total references, available tracks, and total known duration.
3. Play all, Shuffle all, Edit, and management actions.
4. Search, sort, and applicable filters.
5. Track references in saved manual order by default, labeled by identified title or filename fallback, location, availability, duration when known, and More actions.

Playback uses the available tracks in the current result order. If refinements reduce results, label actions Play results and Shuffle results to make their scope clear. Total playlist information remains separate from result counts.

Browsing sort never rewrites saved manual order. Only reordering in the editor changes it. Unavailable references remain visible and removable. An empty saved playlist offers Add tracks; an all-unavailable playlist offers recovery/source management; a filtered-out result offers Clear filters.

## 8. Playback and the shared session

### 8.1 Starting a sequence

Maintain one local playback session shared by every application view and Android media controls.

- Selecting a playable track snapshots the current list's applied search/filter/sort results, excludes unavailable entries, starts at the selected track, and opens PLAYER.
- Play all starts at the first available result in that order. Shuffle all starts with a randomized permutation of those available results.
- Explicitly starting a track or a collection replaces the previous queue. Add to queue and Play next modify the current queue instead.
- Availability is checked when opening each file; a cached index entry is not proof that the file can still be read.
- An action with zero available results does not replace or stop an existing session. Explain the relevant local cause.
- A folder/collection refresh, sort change, filter change, playlist edit, or search edit does not rebuild an already running queue.
- Renaming or updating an indexed track with the same identity updates its displayed name without restarting its audio.

The session includes current track, source context, playing/paused/stopped status, position/duration, queue entries with occurrence identifiers, playback history, shuffle state, and repeat mode. Queue occurrences are separate from track identifiers because explicit queue actions may enqueue a track more than once.

### 8.1.1 Default-on duplicate skipping

Settings provides **Skip duplicate tracks**, enabled by default on new installations and upgrades. Reduce each newly generated queue by normalized identified title plus artist (group is an artist fallback). For unidentified or stale records, require equal normalized full filename, byte size and measured duration; do not infer duplicates from a similar filename alone. Prefer the explicitly selected copy as its group representative. Perform queue reduction on a background worker.

Source files, collection rows, track votes and playlist memberships remain intact. Manual Play next/Add to queue remain intentional repeats. Turning the setting off keeps all available file references in newly generated queues; it does not rebuild a current queue. The setting takes effect immediately while its durable preference write is pending.

### 8.2 PLAYER — expanded player

Content hierarchy:

1. Current identified title or filename fallback, optional artist/album, and source/relative folder context.
2. Elapsed time, total duration, and seeking when the file is seekable.
3. Thumbs up/down state and controls, exclusively here; local track actions through the single top-right options action. Remove the duplicated lower-right Options button.
4. Icon-only thumbs beside the track identity; their selected states and accessible names remain explicit.
5. One transport row: Shuffle, Previous, Play/Pause, Next and Repeat. Keep each function available once; preserve every repeat mode and the Repeat-one marker.
6. Queue access and Collapse.

Reserve the bottom of the screen for one playback area containing progress and times, the transport row and Queue, above the device safe area. These controls remain accessible without scrolling. Cover and track identity occupy the space above; adapt the artwork size and allow that upper content to scroll when long metadata or enlarged system text requires it. Do not let it overlap or displace the bottom controls. Retain a smaller bold track title below the image, with its complete value available.

A duration that is not known is described as unknown rather than zero. A valid accepted title replaces the filename as the primary identity. Keep the original filename available through file details; never modify it. Artist, album and cached cover supplement the title. Lyrics, sharing, casting, online quality selection, and a voice-assistant entry are absent. When enabled, identification runs automatically as an unidentified song starts playing. Track actions retain manual lookup and correction. Display cached album art when available; otherwise show the local generated fallback defined in section 22 until an official image becomes available.

Transport rules:

- Play resumes the current position. Pause retains the current position.
- Seek stays within the known track duration; disable seeking when the file/provider cannot support it and state why.
- Next advances to the next playable queue occurrence. A manual Next advances even when Repeat one is active. In Now playing, disable Next at the last queue entry and Previous at the first when both Shuffle and Repeat are off. Keep both controls enabled when Shuffle is on or Repeat is All/One, using the existing native playback rules.
- Previous restarts the current track after at least three seconds of playback; otherwise it returns to the prior playable history entry. With no history, restart the current track.
- Repeat cycles through Off, Repeat all, and Repeat one. Off stops at the end; Repeat all cycles the current queue; Repeat one repeats the current track on natural completion.
- Enabling Shuffle excludes negative votes and randomizes eligible upcoming entries; a negative-voted current track advances as specified in section 9. Disabling it restores the remaining entries' base sequence order; explicit queue reorder/insert actions update that base order.
- Opening, collapsing, or returning to the player does not alter transport state.

### 8.3 COMPACT_PLAYER

Whenever a session exists, browsing offers its current identified title or filename fallback, location context, Play/Pause, Next, and an action to open PLAYER. Its state and progress belong to the shared session, not a second player instance.

A paused session remains accessible through the compact player. Before any session exists, no track is fabricated. If the session ends naturally, retain the last track as a stopped, resumable context; Play restarts that track unless the user begins another collection.

### 8.4 QUEUE

Show current track and upcoming occurrences, labeled by identified title or filename fallback and folder context. The source collection is identified separately from the actual queued sequence.

- Selecting an upcoming occurrence advances to it; prior played entries remain in session history.
- Reorder and Remove from queue apply to upcoming occurrences only. The current item is controlled with transport actions.
- Play next inserts a new occurrence immediately after the current one. Add to queue appends an occurrence.
- Without a session, either insertion action creates a paused queue with the target as its current entry; the user explicitly presses Play to begin.
- Queue changes never change playlist membership or move source files.
- Unavailable upcoming entries are skipped with concise feedback. Each automatic advance examines at most one pass through the queue; stop with a recoverable explanation if none can play, including with Repeat all enabled.

### 8.5 Background and interruption behavior

- Continue user-started playback while the user browses, switches applications, or locks the device.
- Keep Android media controls and connected headset controls synchronized with the same session and displayed track title or filename fallback.
- Respect system audio-focus interruptions. Resume only when appropriate to the interruption and the previous user state; a manually paused session must not resume unexpectedly.
- Pause when the active headphones/output disconnects rather than unexpectedly playing through the device speaker.
- A device reboot or application relaunch must not start audio automatically. Restore saved session context and position in a paused state when its files remain authorized and available.
- Persist queue/context on meaningful changes and position periodically so recovery is not dependent on the browsing screen staying alive.
- If the current file becomes unavailable, stop that item, explain the cause, and offer Next when another authorized queued file is available. Do not prompt for unrelated broad storage access.

## 9. Vote on a track

Expose **Thumbs up** and **Thumbs down** only on the expanded Now playing screen. Each button has an accessible pressed state. Selecting one replaces the other vote; selecting the active vote again returns the track to neutral. Do not expose heart controls or voting actions in track rows, compact player, file details or track-action menus.

Positive votes populate Favorites. Negative votes hide the track from All tracks and its general collection search, and populate Thumbs down. Removing a negative vote returns the track to All tracks. Existing stored favorites become positive votes automatically; no negative votes are inferred during upgrade.

Votes persist by track identity across relaunches and scans that preserve that identity. Saving is optimistic in the interface, with atomic native persistence and visible failure recovery. Publish pending negative votes immediately to playback so an immediate Shuffle/Next cannot use stale eligibility.

Random playback must exclude negative votes when generating a queue, enabling Shuffle on an existing queue, inserting a queue occurrence, resuming, moving through history or advancing with Repeat all/one. Voting down the currently playing shuffled track advances to the next eligible track. Remove rejected occurrences from the shuffled queue; if none remain eligible, pause and keep a recoverable current-track context. Resume must not play a rejected track while Shuffle stays enabled. Reversing that vote makes the track eligible again. Normal explicit playback remains possible and voting does not interrupt a normally playing track.

Votes do not modify audio, source tags, file access or playlist membership and are never sent to identification services. Metadata JSON/artwork ZIP backups do not include votes; they remain application organization data.

## 10. TRACK_ACTIONS and FILE_DETAILS

### 10.1 Track actions

| Action | Result |
| --- | --- |
| Play next | Insert an occurrence into the current queue according to section 8 |
| Add to queue | Append an occurrence without changing current playback |
| Add to playlist | Select/create a local playlist and add a track reference |
| Open album | Open the current identified or manually organized local album, when one exists; resolve merged albums to their destination |
| Open folder | Open the immediate containing folder inside its selected tree |
| File details | Read locally stored filename, path, availability, and known metadata |
| Identify song / Review matches | Start optional fingerprint-based lookup or review previously returned candidates; see section 18 |
| Dismiss | Return to the originating context without mutation |

For an unavailable track, keep relevant playlist removal and File details available. Voting remains exclusive to PLAYER. Replace playback-dependent actions with the cause and a source recovery action. Opening its folder requires valid access. Do not offer Delete file, Rename file, Edit tags, Download, or remote discovery actions.

Remove from this playlist is contextual to PLAYLIST_DETAIL/editor. Delete playlist is contextual to a playlist record. Neither action belongs to a generic delete-original-file operation.

### 10.2 Local file details

Show complete filename; selected source membership(s); relative containing folder; availability/access reason; file type; duration; size; and last modification time when locally known. Embedded tags and accepted identification metadata are separate supplementary information, each with its source. They do not create external destinations. Valid identified album values link conceptually to the local Albums collection; no remote catalog is browsed. Offer Identify song, Review matches when cached, and Clear identified metadata when accepted data exists.

Missing metadata is omitted or explicitly unknown. Never substitute fabricated values. Automatic and manual lookup, art retrieval and JSON interchange follow section 18; an unsuccessful lookup never prevents local playback.

## 11. Sorting and filters outside the main Zicmu list

The main Zicmu collection tab has neither filter nor sort controls and ignores transient refinements inherited from other contexts. Its separate search-results screen, folder lists and playlists retain their applicable search/filter functions. Album detail has no search/filter/select controls and initially uses track-number order, then its saved manual order.

### 11.1 Sorting

Available browsing orders are:

| Order | Definition |
| --- | --- |
| Displayed title/filename ascending / descending | Locale-aware, case-insensitive natural order of the displayed title or filename fallback, including numeric sequences |
| Recently indexed | First successful indexing time, newest first; stable across ordinary refreshes |
| Folder | Source label, relative folder, then displayed title/filename ascending |
| Duration ascending / descending | Locally known duration; unknown values last in either direction |
| Manual order | User playlist's saved order; available only in user playlists |
| Recently liked | Like timestamp, newest first; available in Favorites |

Resolve equal displayed labels by complete filename, then stable track identity; Folder sort first compares source/path context. Default to displayed title/filename ascending for the three Zicmu views and folders, and manual order for user playlists. Alphabetical sorts keep names beginning with punctuation/symbols after letter/number names in either direction; explicit playlist and album order remains unchanged.

Sort changes order only. It cannot edit files, user-playlist order, or an active queue. An identified title updates the title/name browsing order. No popularity, artist-ranking, or web-derived quality sort is provided.

### 11.2 Filtering

Keep filters and advanced field search inside one separate panel opened from search/results. The separate search-results view retains a simple query, result count, sort access and a control to open the panel. These controls do not appear in the main Zicmu list. The panel contains title, artist/group, album and genre criteria, source selection, Liked only and Available only. Changes remain pending until Apply; Cancel preserves the previous results. Combine nonempty field criteria and distinct filter types by intersection.

Keep only locally meaningful constraints:

- Selected source folder(s), available in search and other applicable contexts, outside the main Zicmu list. Include all tracks covered by at least one chosen source. Do not expand a folder-scoped view beyond its existing subtree.
- Liked only, except where the entire view is already Favorites.
- Available only, excluding references whose local file or authorization is currently unavailable.

Different filter types combine by intersection. Multiple selected sources combine by union within the source constraint. All filter values come from local records; there are no Library, Downloaded, lyrics, remote format, or online entitlement filters.

### 11.3 Apply, Dismiss, and reset

- Sort and filter selection maintain pending state separately from applied results.
- Apply commits pending changes, updates result counts, and returns to the list.
- Dismiss discards pending changes.
- Sort Reset stages that collection's default order; Apply commits it.
- Clear filters removes all applied constraints in the current context while preserving its query and sort. Clear query is a separate action. In a selection view, Clear stages removal until Apply.
- Preserve query, applied sort/filter, and list position during the current navigation session; do not persist transient search queries or filters across a fresh application launch.
- Retain a collection's chosen sort locally across launches. A source constraint that becomes invalid is removed with an explanation rather than leaving an unexplained empty result.

### 11.4 Result counts and playback scope

Show total references/known tracks separately from matching results and available matches. Play results/Shuffle results use the current available matches, not hidden tracks. With no available matches, explain why playback cannot start and preserve any existing session.

## 12. Empty, unavailable, and failure states

| Condition | Information to retain/explain | Local recovery action |
| --- | --- | --- |
| No selected folder | Collection is empty because no source is configured | Add folder |
| Initial scan pending | Selected source and ongoing progress | Cancel; view previously indexed sources |
| Selected folder has no supported audio | Folder location and scan summary | Add another folder or Refresh |
| Folder contains only unsupported/corrupt candidates | Scan outcome and per-file issue information | Choose another folder or fix files externally, then Refresh |
| No search matches | Query and search scope | Clear query; Search entire collection when scoped |
| Filters exclude every track | Collection context and active constraints | Clear filters |
| No liked tracks | Purpose of the automatic collection | Browse Collection |
| No user playlists | Purpose of local playlists | Create playlist |
| Saved playlist is empty | Playlist identity | Add tracks |
| All results are unavailable | Filenames and availability reasons | Grant access, reconnect storage, or manage sources |
| Source permission revoked | Source identity and last successful snapshot | Grant access |
| Removable storage disconnected | Source identity and storage-unavailable state | Reconnect storage, then Retry |
| File removed/moved after indexing | Affected filename and former location | Refresh; remove stale playlist reference if desired |
| Scan failed or canceled | Previous complete snapshot and explicit scan status | Retry/Refresh |
| Track fails to decode | Filename and local playback error | Skip to a playable queued track; inspect File details |
| Playlist/like write fails | Intended change and last saved state | Retry without showing false success |
| Unsupported or remote folder selection | Existing collection unchanged; explain supported local sources | Choose local folder |
| System folder picker unavailable | Existing collection unchanged; explain inability to authorize a new source | Retry after restoring the system picker |
| Metadata lookup offline, rejected, or failed | Filename and existing metadata remain; distinguish connectivity, configuration, and service failures | Retry explicitly or continue using local music |
| Identification has no match | Retain existing metadata; describe the result without claiming identification | Retry manually or on a later playback |
| Identification has multiple candidates | Apply the highest-ranked result using section 18; retain up to 12 compact alternatives | Correct matches if needed |

Do not confuse zero filter matches with a failed scan, lost permission, or an unavailable storage volume. No empty state may request a login, offer a web search, or suggest downloading content.

## 13. Local data model and persistence

| Record | Minimum stored content |
| --- | --- |
| Selected source | Internal identifier; selected tree URI; supported local provider/volume identity; folder label/location; grant status; scan status; last successful scan time |
| Folder | Source relationship(s); provider/document identity; parent relationship; display name; relative location; availability |
| Track | Stable internal identifier; underlying document identity; usable access URI(s); source memberships; complete filename; relative folder; first-indexed time; availability/reason; known duration, type, size, modification time |
| Vote | Track identifier; positive/negative/neutral state; existing positive timestamp when present |
| Album organization | Version/revision; source aliases; explicit track assignments; destination identity/cover-track reference; custom ID order; one prior organization state |
| Playlist | Identifier; unique name; creation/update times |
| Playlist membership | Playlist identifier; track identifier; saved manual position; added timestamp |
| Playback session | Queue occurrence identifiers; track references; base order; current occurrence; bounded recent history; playback position; source context; shuffle/repeat |
| Local preferences | Saved collection sorts and supported local playback preferences |
| Generated fallback artwork | A deterministic file-identity seed and a transient bounded render cache; no generated image bytes in accepted metadata or portable backups |
| App logo preference | Applied packaged launcher-icon identifier, persisted separately from music metadata and interface-state saves; uncommitted previews do not change it |
| Scan staging | Source and scan generation; discovered identities; locally read metadata; progress and completion state |
| Identification fingerprint | Track/content revision; encoded fingerprint; fingerprint algorithm/version; full measured duration; generation timestamp |
| Identification result | Routine cache of 64 recent entries, 12 compact candidates and 12 album alternatives per candidate; complete compact choices stored separately on disk for the two correction selectors; matching revision and lookup/error state |
| Accepted metadata | Title, artist, album, album track number, group, genre, artwork reference; minimum private revision/status/lookup/undo bookkeeping; one prior compact version per track |
| Legacy API payload | Read only during upgrade from earlier versions; extract permitted fields and remove obsolete files after the compact migration commits. New versions never create raw API payload files |
| Artwork | Private JPEG addressed by SHA-256; metadata association and source/provenance; separate portable ZIP entry; no image bytes in the index or version 3 metadata export |
| Identification job | Automatic per-track state and manually selected track identifiers; preparation/request/application state; paused/canceled/completed manual jobs; timestamps and errors |

Use application-private persistent storage for the index and user organization. Original audio remains in its selected location. References to unavailable files retain sufficient filename/location information to explain what is missing.

Vote, playlist, and queue state must not be keyed by filename alone. Avoid filename-based relinking after moves or rescans. Use transactions for playlist edits and successful source-snapshot replacement. Repeated scans of unchanged folders must not duplicate tracks or reset track votes, first-indexed timestamps, or playlist order.

A removed source is outside the active collection even when historical playlist/vote references remain. Historical metadata does not grant permission to access that file. Playback must have a currently selected, authorized, locally available source.

The application does not implement online backup, account sync, remote logging, or network analytics. Local diagnostic information must not initiate data transmission.

## 14. Android integration requirements

This section is for the developer; platform mechanism names do not belong in normal user-facing instructions. The linked documentation is development reference material, not an application runtime dependency.

### 14.1 Selected-folder access

Use the Storage Access Framework with `ACTION_OPEN_DOCUMENT_TREE` to authorize each selected folder and its descendants. This permission model is scoped to the user's selection. Respect system restrictions: on Android 11 and later, whole-storage roots, the Download root, and protected application directories cannot be treated as freely selectable trees. Explain unavailable locations and let the user choose an allowed music subfolder. Do not bypass the picker or request broad all-files access. See [Android directory access and restrictions](https://developer.android.com/training/data-storage/shared/documents-files).

Persist the offered read grant with `takePersistableUriPermission`, and check stored grants when restoring sources. Persisted grants can survive reboot; they are not proof that a moved, deleted, or disconnected document is usable. Release grants no longer needed by selected sources. See [persistent URI grants](https://developer.android.com/reference/android/content/ContentResolver#takePersistableUriPermission(android.net.Uri,%20int)).

The product requires read-only use of source documents. Request and retain only the access needed for reading. No broad audio-library permission is needed for the selected-tree architecture; do not add a second whole-device discovery path.

### 14.2 Enforcing local sources

Set `Intent.EXTRA_LOCAL_ONLY` when launching the picker; Android defines this as requesting content already on the device. See [local-only content selection](https://developer.android.com/reference/android/content/Intent#EXTRA_LOCAL_ONLY).

**Application policy:** the picker can expose document providers, so selection alone does not establish trusted local provenance. Restrict accepted sources to tested on-device/removable-storage providers. Reject remote, virtual, or unverified providers rather than assuming an arbitrary document URI is local. Define that provider support list during Android integration and verify it on the supported devices.

The local-only flag is not a substitute for this validation: an external provider operates independently of the application. The metadata networking exception does not authorize remote file sources. Never open an unverified provider merely to see whether it can download a file. Play from authorized local document URIs; reject network locations and remote playlist entries at every playback entry point.

### 14.3 Background playback

Host the shared player/session in an Android media playback service, with application screens controlling that session. The platform's Media3 `MediaSessionService` model supports this separation and system media controls. Declare the required foreground-service permissions and `mediaPlayback` service type, and comply with the operating system's requirements for foreground playback on supported/targeted Android versions. See [Android background playback](https://developer.android.com/media/media3/session/background-playback).

The application must comply with the current audio-focus and service-lifecycle rules of its supported Android versions. Network permission is used solely by enabled identification and associated artwork retrieval. Audio playback itself always reads local files.

### 14.4 Operational constraints

- Perform recursive enumeration and metadata extraction away from the main interaction thread; cancel work cleanly and prevent older scans from overwriting newer source state.
- Open files through authorized document access rather than assuming a URI can be converted into a filesystem path.
- Declare Android internet permission for enabled automatic/manual AcoustID lookup and associated Cover Art Archive retrieval. Audit the final merged manifest and dependencies so no unrelated network function or endpoint is introduced. Enforce the feature's enabled state inside the application; manifest permission is not user consent to transmit data.
- Limit document read access to the selected source trees. File details, scanning, queue commands, and restored sessions follow the same boundary.
- Test local internal storage and supported removable storage, denied/revoked grants, reboot recovery, and background playback on the chosen minimum Android version and representative newer versions.
- Operating-system minimum, target SDK, and tested codec/provider matrix are release compatibility details to record during implementation; they do not expand the functional scope.

## 15. Accessibility and interaction semantics

- Expose complete filenames, folder context, availability, track vote, and playback status as accessible text/state.
- Give repeated actions the targeted filename in their accessible context. A track action must be distinguishable from a folder or playlist action.
- Support Android accessibility navigation through child folders, long track lists, refinements, queue editing, and playlist editing.
- Provide accessible alternatives for playlist/queue reordering so it is not dependent on a single gesture.
- Announce scan completion, failed operations, result changes, and vote/playlist confirmations without repeatedly interrupting music listening.
- Move interaction focus into temporary selections/editors and return it to the originating action after dismissal.
- Expose time and duration on seekable tracks with an accessible method of changing position.
- Do not rely on presentation alone to explain unavailable files, selected filters, active shuffle/repeat, or a track vote.
- Preserve Android Back behavior and explicit explanations of actions such as Remove source and Delete playlist.
- Expose identification progress, candidate choice, missing fields, field provenance, and pending/applied metadata state accessibly. Announce lookup outcomes without interrupting playback; useful best-match fields are applied automatically as defined in section 18.

## 16. Acceptance scenarios

| Scenario | Required outcome |
| --- | --- |
| First launch without sources | Empty Collection explains folder selection and offers Add folder; no sample/remote music |
| Cancel folder selection | No source, grant, index, or playback change |
| Select a local folder with nested music | Successful recursive scan produces filename-based entries from the root and all descendants |
| Add a second local folder | Combined Collection contains the union; each source is independently browsable |
| Add the same root again | Existing source is reused; no duplicate tracks |
| Select overlapping parent/child roots | Same document appears once in Collection and retains both source memberships |
| Two different files share a filename | Both remain separate and are distinguishable by location |
| Embedded title differs from filename | Embedded tags alone do not replace the label; a valid accepted identification uses its track title, preserving the filename in details |
| Encounter non-audio or unsupported files | Ignore non-audio; report unsupported candidates without blocking supported audio |
| Cancel or fail refresh | Last complete snapshot remains; unseen files are not falsely removed |
| Refresh unchanged sources repeatedly | Stable track identities, first-indexed time, likes, and playlists; no duplicates |
| Add/remove files externally, then Refresh | Collection reconciles; unavailable manual references remain understandable |
| Remove one overlapping root | Tracks covered by another selected root remain usable |
| Remove a track's final selected source | It leaves active Collection; upcoming queue occurrences are removed; current playback stops if affected; original files remain |
| Revoke access or disconnect storage | Show the specific source problem and recovery action; no unrelated permission request |
| Reconnect the same source identity | Restore matching references without resetting user organization |
| Select a remote/unverified document provider | Reject it without reading/downloading its content; existing collection remains unchanged |
| Search a filename within a folder | Results stay within that subtree; Search entire collection explicitly broadens scope |
| Sort/filter/search while a queue is playing | Visible results change; current queue remains stable |
| Play a refined collection | Queue contains only its currently available matching tracks |
| Toggle thumbs up/down while playing or paused | Mutually exclusive persisted votes; Favorites/Thumbs down update; negative votes never play in Shuffle; normal explicit playback remains available |
| Create, edit, duplicate, or delete a playlist | Only local playlist records change; original audio remains untouched |
| Add an already included track to a playlist | Report Already in playlist; do not duplicate membership |
| Open actions for a track other than the playing track | Every action targets the selected track |
| Collapse and reopen the player | Same song, position, queue, and transport state are retained |
| Use Play next/Add to queue | Only the session sequence changes; source folders/playlists remain unchanged |
| Queue contains unavailable tracks or becomes entirely unavailable | Skip at most one pass; stop clearly rather than loop forever |
| Lock the device or use another application | User-started playback and system media controls continue through the shared session |
| Disconnect headphones or receive an audio interruption | Follow section 8 interruption rules; no unexpected resume/speaker playback |
| Reboot/relaunch with valid sources | Restore index and paused session context without scanning the entire device or starting audio |
| No search/filter matches versus lost source access | Distinct explanations and relevant local recovery actions |
| Operate in airplane mode from first selection onward | Folder selection for supported local sources, scanning, search, playlists, likes, playback, and persistence all work |
| Observe traffic during scanning, search, playback, and organization | Scanning, search and organization stay local. With online identification enabled, playback can trigger AcoustID lookup and associated artwork retrieval as defined in section 18 |
| Inspect the final build | Internet permission supports only the defined metadata feature; removed web features and unrelated remote endpoints remain absent |

## 17. Delivery boundary

Deliver the Android local-folder music player described here, including local source authorization, recursive indexing, title/filename collections and identified Albums, folder navigation, local search, liking, user playlists, sorting/filtering, queue management, foreground/background playback, persistence, source recovery, and the automatic/manual identification, album artwork, and JSON interchange defined in section 18.

Do not carry forward unresolved online modules from the screenshot-based brief. The first version also excludes file deletion/renaming/tag editing, lyrics, playlist-file import/export, automatic continuous folder monitoring, and server-backed features other than enabled identification and associated artwork retrieval. Implementation choices such as local database library or application architecture must preserve the behavior and access boundaries in this document.

## 18. Automatic identification, compact metadata, and separate artwork

Current releases retain a compact metadata model instead of complete API responses. Audio remains exclusively local. Identification, image retrieval and transfers run on background workers; failure must leave local playback available.

### 18.1 Preference and automatic trigger

Online identification is enabled by default on a new installation. The first migration to the automatic-identification policy enables that default once; later choices are retained across updates. Settings explains that a local fingerprint and duration are sent to AcoustID and available associated artwork is retrieved from Cover Art Archive. Turning identification off prevents new requests immediately while the preference is being saved. Previously accepted metadata and cached covers remain usable offline.

Trigger automatic identification only after the native player actually starts an available track. Scanning, browsing, searching, restoring a paused session and opening details do not trigger a request. If the track has no valid accepted identification for its current content revision, generate or reuse a current fingerprint, make the lookup and apply the best useful result automatically. A valid existing identification is preserved. If only its image is missing, try the retained album identity without repeating fingerprint identification.

One automatic task per track can be active at a time. Avoid duplicate immediate starts/resumes with a short throttle. The manual batch yields the identification worker between files. Background audio may continue automatic identification; manual batches pause when the browsing activity leaves the foreground. Disabling the setting cancels pending identification work. A failed, empty or canceled lookup must not erase prior accepted values.

### 18.2 Minimum retained metadata

Retain, process and export only these descriptive fields when available:

| Field | Content and use |
| --- | --- |
| `title` | Track name, replacing the filename as the primary label after a valid identification |
| `artist` | Credited artist or artists |
| `album` | Selected album name; determines local Albums membership |
| `trackNumber` | Positive integer position within the selected album/edition; unknown is omitted |
| `group` | Band/group name when explicitly available; do not infer a group from an individual artist |
| `genre` | Available genre text; unknown is omitted |
| `artwork` | A hash reference to a separate cached JPEG; never image bytes in current records or exports |

AcoustID may omit group, genre, album, track position or images. Do not fabricate missing values. A matching local album tag can supply an existing embedded track number when the service omits it; a known embedded genre can supplement the genre. These local tag reads do not alter the source file.

Discard complete API responses, full recording/release objects, release dates/events, countries, ISRC lists, source counts and unrelated service information after extracting the permitted values. `releaseevents` remains excluded. Do not create new private raw-payload JSON files.

Keep only small private operational values required for revision/race checks, stale/import/automatic state, timing, provenance, cover retrieval and one prior compact version for Undo. Album IDs needed to retrieve a missing cover may remain private. These values are excluded from exported `metadata` objects. Recent fingerprints and the routine correction cache are limited to 64 files; its interface shortlist contains at most 12 compact candidates and 12 album alternatives per candidate. Complete compact choices from each fresh response are stored separately on disk, not in routine library snapshots. Bound this store to 64 files / 32 MiB total and 16 MiB per file; read only when identification/review needs it. Correction sends compact Recording/Album selector labels and original indices, never raw API bodies or image bytes. Cover-request status caching is limited to 512 entries. These limits do not remove accepted identifications.

### 18.3 Existing-album preference and result ranking

1. Extract compact choices from **all** returned recording/album proposals before reducing the interface shortlist. Compare them with other current identified albums in the selected collection. A sole previous identification of the same track does not reinforce itself on re-identification.
2. Prefer an exact known album/release/group identity. Otherwise prefer matching normalized album name plus artist/group. Do not match unrelated artists merely because an album title is equal.
3. When several options match existing albums, use highest score, then the most frequent normalized title–artist pair, then API order. An existing album match takes priority over an unrelated higher-scoring option.
4. Without an existing match, highest score wins, followed by title–artist frequency and API order. Select the most frequent associated album title for that recording.
5. Keep the winning recording/album in the small interface shortlist even when it was originally beyond 12 candidates or12 editions. Preserve all compact choices in the separate bounded disk store for the two selectors.
6. Extract the selected recording position within that album, never another track position. Reuse that album artwork reference if it already exists, without decoding/downloading it again.
7. Before applying, verify file revision and source access and protect newer manual/imported values from stale automatic work. Update labels and Albums without changing source filenames, restarting audio or rebuilding the current queue.

Frequency ranking considers every returned proposal. An identifier-only match is not a useful identification. Complete raw API objects are still discarded; only compact choices and essential private selection/retrieval fields survive.

### 18.4 Manual identification, correction and Undo

Manual identification remains available through track actions/details and selected-track batches. Fresh identification requires the online setting; cached correction works offline. Keep the result-ranking, revision and cancellation safeguards from the existing identification pipeline.

The correction page has just two standard native-choice selectors: **Recording** and **Album**, followed by **Apply metadata** and **Keep current values**. Keep the filename/context above them. Remove recording cards, scores, per-field checkboxes, album-option search and the extra Identify again action from this page. Fresh lookup remains available in track details.

Populate Recording from the complete retained compact response, grouping repeated normalized title/artist pairs into one option. Populate Album with distinct album names across the chosen recording group. Preserve the original candidate/edition indices internally so either selector can reach choices beyond the small routine cache. Initially prefer the current recording and album when present; otherwise use the first ranked choices. Changing Recording refreshes Album and disables Apply while its choices load. A recording with no album data remains selectable using a No album information option. Older/pruned caches use their saved shortlist and a concise notice.

Apply saves the selected recording/edition's supported metadata together; there are no field-by-field choices. Keep current values returns without changing accepted metadata. Validate file revision and lookup generation at commit. Keep one prior compact accepted value for Undo last change in track details. Clearing identification preserves original files, votes, playlists, source grants and explicit manual album organization. Corrections/imports invalidate conflicting older automatic work. Album organization is independent of the identification Undo value.

### 18.5 Fingerprint and service contract

Calculate the Chromaprint fingerprint locally from authorized audio, using at most the initial 120 seconds of decoding. Send the full measured track duration, not the fingerprinted excerpt's duration. Do not send audio bytes, filenames, folder paths, tags, likes or playlists. An unknown full duration must be resolved locally or reported as an identification error.

Use the configured AcoustID application client (application 33634, registered version 1) and HTTPS lookup endpoint. The application registration is retained across the Android rename. Request only `recordings releases releasegroups tracks`, accept compressed responses, pace requests to at most one per second, and bound response size, retries and timeouts. No submission, account, lyrics or other web service is introduced. The fingerprint/correction cache is content-revision aware and bounded; force re-identification bypasses a previously positive result.

### 18.6 Artwork cache and display

Use the identified album's private release/group identity for Cover Art Archive when identification is enabled. Permit only the defined HTTPS artwork service and its supported delivery hosts. Imported arbitrary URLs are never download instructions. No available image is a valid outcome and never prevents album browsing or playback.

Validate and normalize downloaded or legacy embedded images to JPEG thumbnails no larger than 512 × 512 pixels. Store the JPEG separately in the private disk cache, addressed by the SHA-256 of its bytes. Multiple tracks/album entries can refer to the same file. New metadata contains only an image reference.

Do not decode an entire library of covers. Assign local image URLs only when their screen elements enter the viewport. Decode current media-session art on a background worker and keep a bounded 2 MiB native bitmap cache. An imported image invalidates the visible artwork projection immediately so previously missing covers appear without restarting. Display the identity-based local generated fallback from section 22 while an image is absent; an available official cached/downloaded/imported cover takes priority. Exporting metadata does not read image files; artwork export streams the cached JPEG bytes separately.

### 18.7 Separate exports in Settings

Provide Export identifications as JSON and Export artwork as ZIP as independent actions using Android's document picker. Both work offline from stored values and never include audio or folder permissions.

The canonical JSON format is `zicmu-identifications`, version 3, with application version, export time, `artworkStorage: "separate-zip"` and `tracks`. Each track entry retains the exact `fileName`, optional relative folder/source/document matching hints, and a `metadata` object limited to the seven permitted descriptive fields. Unknown values are omitted. A present image reference contains only `sha256` and `file: "covers/<sha256>.jpg"`; no base64, private cache paths, scores, full responses or private operational flags are exported.

The artwork ZIP contains `covers/<sha256>.jpg` entries only. It exports accepted cached artwork, not generated fallback patterns or launcher-logo choices. Store each distinct image once, even when many tracks share it. Preserve cached JPEG bytes and report references whose image file is unavailable. An empty image export is valid. A complete backup uses both files; either filename can be changed because matching uses hashes.

### 18.8 Import, migration and limits

Add/index the selected local folders before importing identification JSON. Accept canonical versions 1, 2 and 3, arrays with nested or flat fields, and filename-keyed custom objects. Match exact filenames, including extensions. Prefer a matching existing document identity; otherwise use relative path/source hints. A filename alone matches only when unique. Skip absent/ambiguous entries and report their counts; reject multiple rows targeting one track. Show a confirmation preview before replacing matched metadata.

Extract only the seven supported descriptive fields from older rich documents. Legacy version 1/base64 artwork is validated and moved into the separate cache before compact metadata is accepted. Omitting `artwork` preserves an existing association; explicit `artwork: null` clears it. A valid image hash may be imported before its JPEG exists. Imports preserve source files, track vote, playlists and playback and take precedence over conflicting automatic identification.

Artwork ZIP import is independent of JSON and does not replace descriptive metadata. JSON-first makes text usable immediately and shows generated fallbacks until the associated official images arrive in the ZIP. ZIP-first keeps images cached for later metadata associations. Both orders work offline; reimporting an image does not duplicate it. Validate ZIP paths, uniqueness, hashes, sizes and image headers before installation. A failure during final copy may leave already validated cache images; reimport remains safe.

On application upgrade, project existing accepted and Undo records to compact fields, reduce legacy correction caches, preserve image hashes/files and commit the retention-policy migration atomically. Remove obsolete API payload files only after replacement references have committed. Retry an unsuccessful migration on a later launch. No original music file is migrated or modified.

Limits: JSON 64 MiB, 10,000 entries and 64 nesting levels; canonical text fields up to 4,096 characters, filenames up to 1,024 characters and positive integer track numbers up to 100,000. Artwork ZIP is limited to 10,000 images, 512 MiB uncompressed image data, 5 MiB per JPEG and 512 × 512 pixels. Do not overwrite indexed audio at an export destination. The accompanying JSON/ZIP guide, schema and example define the portable format in detail.

### 18.9 Acceptance scenarios

| Scenario | Expected outcome |
| --- | --- |
| Actual playback starts for an unidentified track, option enabled | Background fingerprint lookup; useful best result applied automatically; audio remains available |
| Same revision already has valid accepted metadata | Preserve it; only a missing cover may be completed from retained album identity |
| Existing album appears in any response option | Prefer that identified album using identity, then title/artist matching; retain the winner and expose all compact choices through the two selectors |
| No existing album match and equal highest scores | Most frequent normalized title–artist pair wins; remaining tie keeps API order |
| Unknown group/genre/track number | Omit the missing value; keep useful known fields |
| Identify manually or correct a wrong match | Fresh lookup or local cached correction, with one prior compact value for Undo |
| Turn identification off during a pending save | New online work is prevented immediately; local functions and cached values remain available |
| File changes while a request or import is pending | Reject stale application and retain a recoverable state |
| Export after identifying 10,000 files | Seven-field descriptive JSON with file associations, without embedded art or service payloads |
| Restore old version 1/2 JSON and its artwork | Supported descriptive values and image associations survive; unrelated rich service data is discarded |
| Import JSON and ZIP in either order | Text/image association completes when both are present, without replacing unrelated organization |
| Upgrade existing private data | Compact metadata and original artwork survive; obsolete payload files are pruned after commit |
| Restart with saved metadata and session | Browse cached data offline; restore paused context; no startup identification or autoplay |

## 19. Albums, similar albums and manual organization

Albums remains the second primary tab. Its own **Search albums** field searches album and artist/group names asynchronously, with 50 albums per page. Ordinary album membership comes from non-stale accepted track titles and album names, grouped by normalized album plus group/artist. Manual merges and track assignments override that grouping locally; an unidentified track can join an existing album through an explicit addition.

### 19.1 Album detail

Hierarchy: Back, the page heading **Album** and Album options; cached cover followed by one album-title and artist/group block; Play album and Shuffle; two segments, **Tracks (count)** and **Similar albums (count)**; then the selected content. Remove Search this album, track filters and Select tracks from album detail. Tracks uses the continuous bounded list already used elsewhere. There is no hidden inherited track filter affecting this list.

Normal playback follows the displayed album order. Initially use positive track numbers, with unknown numbers last and title/identity ties. **Change order** switches the track list into inline editing with accessible Move up/Move down controls. **Done** leaves editing. Changes are saved locally without changing source tags or original track numbers. A customized list displays its current sequence positions; file details retains the original identified track number. Existing playback queues stay stable; starting Play album again uses the new complete order, including off-screen members. Shuffle uses the same membership with existing negative-vote and duplicate policies.

Album options offers Restore track-number order and Undo last album change. Restore removes the manual ordering override. Keep one prior album-organization state for undo; it is separate from track-identification undo. A pending album save does not block playback or navigation. Show Saving album change, keep rapid order arrows usable, coalesce closely spaced moves, prevent conflicting merge/reset/undo actions until completion, and roll back to the saved state if persistence fails.

### 19.2 Similar albums

Similar albums replaces the track list rather than navigating away. Its count includes every suggestion, excluding the current canonical album. An album qualifies if it shares a known normalized artist/group credit or its normalized album-name similarity is at least 0.50. Define name similarity as the Sørensen–Dice coefficient of character bigrams, ignoring case, diacritics and punctuation spacing. Unknown artist placeholders do not count as a shared artist. These are local suggestions, never a remote recommendation request.

Each entry exposes album name, artist/group, local track count and optional cached cover, with **Play album** and **Merge albums**. Play opens that album's existing complete local sequence. Merge confirmation identifies source and destination and states how many tracks will be added. Confirming combines the source membership with the current album and keeps the current album's identity. Preserve current target order and append source tracks in their displayed order, with each file reference included once. The source disappears as a separate collection entry. Prior source links resolve to the destination.

A search field in this segment, **Find an album or track to merge**, searches all selected local albums/tracks, including items outside the similarity threshold. Matching albums keep Play/Merge actions. Matching tracks expose **Add to album**, including indexed tracks without accepted identification. Exclude tracks already in the destination. Matching album results use bounded pages; show at most 50 track-picker results with guidance to refine a broad query. Superseded queries must not overwrite newer results.

### 19.3 Persistence and boundaries

Store versioned local album aliases, explicit track assignments, destination labels, cover-track reference and custom order in application organization data keyed by stable track identity. Resolve aliases without cycles. Explicitly merged tracks stay in the chosen album after later re-identification; later indexed tracks with a previously merged source album identity follow its alias. A removed source grants no file access: preserve organization references, but playback still requires a selected and available source.

Merge/Add/Order/Reset/Undo are atomic native transactions. Validate group membership before accepting a supplied displayed order so a stale edit cannot drop tracks. Preserve original files, recording metadata, title/artist credits, votes and playlist memberships. Merging across artists is allowed because it repairs local grouping rather than replacing every track's artist credit. The collection/album display uses the organized album; file identification details retain the original accepted metadata.

Metadata JSON and artwork ZIP remain identification/image backups. They do not contain album organization, just as they do not contain playlists or votes. Album organization persists through app restarts and compatible APK upgrades. Undo restores the prior organization state without editing metadata or restarting playback. Track options offers Open album whenever the track has an identified or manually assigned active local album.

## 20. Responsiveness and memory requirements

The application must stay usable with several thousand local records. Native track and source identity maps provide constant-time record lookup; queue validation must not scan the entire collection once per queue item. Build large playback queues off the main thread. Keep Android playback callbacks and transport controls free of collection serialization, disk persistence, API parsing and image decoding.

Separate playback checkpoints from the library file. Persist context after meaningful commands and position approximately every 15 seconds while playing. Poll only compact transport state (current track ID, position, state, queue length and revision), obtaining the complete queue only when opening it or when its revision changes. Playback polling must not rebuild list rows or search indexes. History is bounded to 128 occurrences.

Prepare native interface state off the main thread, coalesce bursts of changes and send collection/accepted-metadata deltas using revision numbers. Keep API/undo bodies private; screens receive compact fields and an undo-available marker. Read complete compact identification choices from the separate disk cache only for identification/correction selectors; never attach them to routine state pushes or JSON exports. Preference changes are queued immediately and report any eventual persistence error. Playback transport commands bypass that write queue. An online-identification switch takes effect immediately while its durable save is pending. Native transactions serialize writes and publish only complete states; readers do not wait for expensive disk operations.

Search runs in a bundled Web Worker against a precomputed local index. Track query generations so older results cannot replace newer queries. If workers are unavailable, use cancellable chunks. Keep interaction controls usable while matching. Track lists use continuous virtual scrolling with three blocks of at most 20 rows (60 mounted rows), measured block heights and spacers. Recycle distant blocks in both directions, defer artwork until visible and preserve scroll anchors across window updates. Queue/editor pages remain bounded to 100 rows; album and identification-choice lists retain their own bounded pages. Report complete counts and apply Play all/Select all to all matching tracks, not just mounted rows.

Artwork stays in the private file cache, deduplicated by hash. Resolve screen image URLs only as images enter the viewport; use asynchronous image decoding. Keep the native decoded-art cache bounded to 2 MiB and decode current media-session artwork on a background worker. Metadata export must not read image files; artwork export streams their bytes separately and never decodes the whole collection.

Scan on background workers. At scan start create one document-key map; reuse verified inspection data when identity, size and nonzero modification time have not changed. Continue enumerating the authorized tree so access and additions/removals remain checked. Scan counters are transient and throttled; commit the final source snapshot atomically. Keep the first 100 issue examples with an exact issue total. Older scan records receive one inspection refresh to collect lightweight fields.

Verify at least 5,000 and 10,000 simulated records, asynchronous query replacement, bounded rendered rows, ordered album playback, real local audio during interaction, compact queue polling and old JSON/ZIP restoration. Record observed timings and device configuration. Simulated-record checks do not prove a physical 10,000-file scan or performance on every device.


## 21. Interface language and release 1.7 acceptance

Use English for application screens, controls, empty states, accessibility names, native confirmations, playback actions and app-generated errors. Generate inherited template copy through the English localization build step. Do not translate track titles, artist/album names, filenames or user folder/playlist names. Android system dialogs remain supplied by the operating system.

Verify two-selector/two-action correction including no-album choices and old caches, hidden album-detail search/filter/select controls, 50% name or same-artist suggestions, merge-search outside suggestions, album/track additions, canonical album links, persistent custom order and undo, unchanged original metadata, and accessible icon-only thumbs beside identity with Shuffle/Previous/Play-Pause/Next/Repeat in one transport row. Also verify player-only mutually exclusive voting, favorite migration, negative-vote exclusion from shuffle including repeat/history/resume and all-rejected queues, three collection views, right-aligned selection action beside the count, no available count, Folders last, continuous bidirectional scrolling through 10,000 records with at most 60 mounted rows, punctuation/symbol names last, distinct album-name options and native selected states. Also verify default-on/persisted duplicate skipping and its immediate effect on a new queue, explicit-copy selection, the Albums search and pagination, the absence of main-tab filters/sorting, the Zicmu tab name, omission of a redundant Music source label, the two correction selectors and application beyond previous caps, existing-album preference across all responses, reused cached covers, and one top-right player Options action. Retain prior import/export, local-folder and responsiveness coverage.


## 22. Generated artwork and app-logo selection

### 22.1 File-specific fallback artwork

Use the supplied `zicmu-covers.js` generator locally for every track without an available official album image. Seed the pattern from the canonical local document identity, with the canonical document URI and stable local track ID as fallbacks. The same file keeps its artwork across browsing, process restarts, rescans and identification text changes. Different file identities receive independent seeds. Display generated artwork in track lists, album representatives, album details, Now playing, the compact player and file details. Album representatives without official art use the first track's generated cover.

A valid cached, downloaded or imported official image always takes priority. If the local official image cannot be loaded, show the generated fallback without a retry loop. A later metadata/artwork update replaces that fallback through the existing state refresh. Generated images are decorative local UI artwork; they do not mean the track or album has been identified.

Generate/decode only when an image enters the viewport. Keep at most 64 generated raster data URLs in an LRU cache and retain the existing virtual list window. Start rasterization during browser idle time with a bounded deadline and permit no more than two active jobs. Deduplicate pending requests separately from completed-cache eviction. Drop unstarted requests whose image nodes are detached or offscreen, and observe connected images again when they return. Release decoded SVG and canvas surfaces after success or failure. The patterns are not written into accepted metadata, do not change audio/tags and require no network requests. Metadata JSON and artwork ZIP still contain only identification data and official cached cover images. Generated artwork is reproduced from file identity rather than exported as additional image payload.

### 22.2 Settings → App logo

Open a dedicated App logo panel from the Appearance section in Settings. Show the current applied icon and a large candidate preview. **Generate another** offers another design without applying it. Keep up to twelve recent previews so an earlier try can be selected again. Mark the current design and selected preview accessibly. **Use this logo** applies only the chosen candidate; closing the panel keeps the currently applied icon. **Restore default logo** explicitly reapplies the default generated design. While an icon is being applied, disable conflicting actions and report success or failure in the panel.

The app contains 216 designs generated from the script's six layouts × six hero shapes × six palettes, each with a reproducible seed. Generate previews without repeating choices until the set has been visited; subsequent cycles can offer them again. These are packaged choices, rather than an unlimited runtime Android-icon resource set. The preview artwork and the Android launcher artwork for each choice come from the same seed. Launcher icons use Android adaptive resources: the generated pattern fills the launcher-provided shape, with no separate white circle or inset square. Keep the main motif within the adaptive safe area.

Apply the Android launcher icon by atomically selecting one of the app's 216 activity aliases. Keep the real target activity enabled. No extra permission, shortcut installation, network request or app reinstall is needed. Android retains component enabled states across process restarts; this selection is separate from music metadata and ordinary UI preference snapshots. Keep alias names stable in later updates. The launcher can take a moment to refresh its cached icon, and launcher-specific home-screen pins may require refreshing. The package name, signing identity and all music data remain unchanged.

### 22.3 Acceptance

Verify stable file seeds, deferred generation with a large index, a 64-entry limit, official-cover priority and missing-image fallback, automatic replacement when official art arrives, no new descriptive metadata/export fields, no icon change during preview, exact candidate application, recent-preview selection, default restoration, one enabled launcher entry, process-restart persistence, edge-to-edge artwork under Android launcher masks and successful launching through the selected alias. Verify that playback controls remain visible without a page scroll at supported phone sizes, long track titles and enlarged system text, and that album details shows one album-title/artist block under the page heading Album.


## 23. Failure containment and startup recovery — 1.9.0

### 23.1 Local save failures

Use a specific persistence failure and handle it at background-task boundaries. A failed operation must keep the last committed library state, clear pending operation flags and deliver a non-persistent error to the interface. Never save an error state by repeating the same failing write. Identification, scans, source validation and playback-error bookkeeping must stop the affected operation safely; current audio and browsing remain usable. Optimistic preference changes must be reconciled with committed native state on failure. Retain serialized atomic writes and validate candidate state before committing it.

### 23.2 Interface renderer recovery

Handle Android WebView renderer termination, dispose of the lost view and create a fresh restricted local view without restarting the playback service. Reject messages from an obsolete view generation. Restore a small validated navigation snapshot and committed native state without replaying playback, save or identification commands. If the interface was hidden, defer its recreation until foreground use. Bound repeated attempts and offer an explicit Reload interface action after repeated failures. Unsaved form content may require re-entry; saved music data and current audio are preserved.

### 23.3 Saved-state validation and recovery

Validate library and playback-session structure before constructing indexes or using a restored queue. Support existing private-state versions through explicit safe defaults/migration. Read and write each private saved document with a 64 MiB limit and structural/depth validation. Maintain one separate atomic last-known-good library snapshot from committed state on a background worker, with coalesced work and ordinary refreshes rate-limited to once per minute. Startup and the first populated index can request an immediate refresh. It may lag recent committed changes; it is not an export or an unlimited history. A failed snapshot refresh must leave the active library usable.

If the primary saved collection is invalid or unavailable, preserve it and show the native **Recover your collection** screen instead of silently replacing it with an empty library. Gate ordinary writes, scanning, validation and identification while recovery is required. Offer **Restore last valid copy** when a saved copy exists, **Retry saved data**, **Rebuild collection** and **Close**. Restore requires confirmation, validates the recovery copy before committing it and preserves the damaged library/session files. Retry rereads and validates the primary file without rebuilding it. Rebuild requires confirmation, preserves the old private files and starts a new empty collection; the user selects music folders again and can then import identification JSON/artwork ZIP. A failed recovery action leaves the recovery screen available, reports the problem and does not claim success. Disable conflicting recovery actions while one is running. No action changes or deletes source audio.

A damaged playback session is isolated from the library and reset safely. Show a notice that the previous queue could not be restored and the collection is unchanged. Preserve its invalid private file before a later checkpoint replaces it. Restored valid queues remain paused; startup recovery never starts audio automatically. Ordinary metadata JSON/artwork ZIP formats remain unchanged.

### 23.4 Acceptance

Repeat the reproduced write-failure, renderer-failure and invalid-library probes. Require no unhandled persistence crash, a usable recovery state after invalid data, continued audio through renderer replacement, one active observer/bridge generation and no duplicated commands. Verify recovery after restarting, old-state compatibility, failed preference rollback and normal scan/playback/identification/backup regression. Record actual outcomes and limitations in the verification record.

## 24. Playlist artwork and list workflows — 1.9.0

### 24.1 Generated playlist visuals

Give each playlist a reproducible local generated visual derived from its stable ID unless a custom artwork seed is stored. Do not depend on its mutable name or track membership. Offer Change artwork from the playlist menu, its detail cover and its editor. Open a dedicated artwork chooser with current design, candidate preview, Generate another, up to twelve recent tries, Use this artwork and Restore default artwork. Applying an editor draft still requires saving that playlist; applying to an existing saved playlist commits the seed directly. Closing previews must preserve the saved design. Store only a short artwork seed in the playlist record, never raster data or source audio. Existing playlists gain default visuals without losing membership/order. Use the existing lazy bounded generated-artwork pipeline for list and detail images. Playlist visuals do not enter track metadata JSON or official album-art ZIPs.

### 24.2 Multi-selection

From Select tracks, toggle individual rows or checkboxes, show the selected count, select all available matches in the current result scope, or clear the selection. Retain selection through continuous virtual scrolling and query edits. Expose Identify, Play, New playlist and Add to playlist. Play starts a queue from the selected available file references; existing duplicate rules apply. Identify opens the existing explicit batch workflow. New playlist opens an editor prefilled with the selected references and requires a name/save. Add to playlist chooses an existing playlist, retains its order and appends new references without duplicating existing entries. Canceling a picker/editor must not change a saved playlist. Unavailable files cannot be selected for actions requiring readable audio. A save failure must not report success or silently discard the selection.

### 24.3 Albums and identification

Albums keeps its local search and gains **Albums / Artists** sort segments. Albums compares album title then artist/group; Artists compares artist/group then album title, using a deterministic final key. Apply the chosen ordering to search results and subsequent result pages; it does not change album track order or a playing queue. The album-detail title uses the same 22px, weight-800 text role as the Now playing track title at the base text scale. The identification introduction is shortened to roughly half its earlier wording, retaining the fingerprint/duration and local-file privacy explanation at readable text sizes. All existing automatic/manual identification and correction behavior remains intact.

## 25. Native search and live player feedback — 1.9.0

### 25.1 Search field and results

Use an Android EditText for the Search screen’s query, with the local page reserving its position and height. Provide native selection, cursor movement, keyboard editing, a Search IME action and an independently accessible Clear button. Opening a search entry preserves native editing focus; other fields receive focus when tapped. The keyboard Search action requests the current query and dismisses the keyboard; Back dismisses the focused keyboard before navigating away. Position the editor from validated viewport bounds, keep it synchronized with the active query, and hide it when it belongs to an inactive route, a page behind a modal, or a clipped reserved slot. Never leave an editor over another screen. Reuse asynchronous local query execution, supersession checks, selection and advanced filters; no query is sent to a service.

The Search page has its page heading, query field and result count directly below, then existing result actions and the continuous result list. Keep the field and count visible during result scrolling. Do not show the former Scope line or the explanatory paragraph. Context still comes from the originating collection, vote segment, folder or playlist; Search the whole collection remains an explicit available action for other contexts. Empty, pending and no-match results retain their existing meaning. The browser fallback field uses the same query and results when the Android editor bridge is absent.

### 25.2 Identification work on the cover

Center a compact identification spinner on the Now playing cover while the current track has live identification work. Derive activity from an in-memory, per-track reference count covering identification and associated missing-artwork retrieval, rather than persisted status strings. Begin/end work in a finally-safe boundary so success, empty results, cancellation and errors all release the indicator, and overlapping/nested work cannot clear it prematurely. A paused current song can still show live work. Switching tracks updates the indicator to that track’s actual activity. After interface recreation, synchronize it from the current native memory state; process restart clears transient activity.

The indicator must not block playback, cover loading or track actions. Mark the cover busy, expose Identifying track as an accessible status and retain an unanimated ring under reduced-motion preferences. Remove the overlay when no work remains. Live activity identifiers are operational interface state only: never store them in accepted metadata, saved-library backups or identification JSON/artwork ZIP exports. Previous/Next availability follows the queue-boundary rule in section 8.2 and updates with session changes.


## 26. Artwork, list readability and shared native search — 1.9.0

### 26.1 Stable, ready artwork

Keep an artwork area reserved while its image is pending, without displaying a browser broken-image marker or alternate text as page content. Accessible descriptive text remains associated with a successfully displayed image. Load and decode generated and official pictures before displaying them. If a replacement becomes available for the same playing track, retain the current decoded picture until the replacement is ready. A missing official picture uses the existing deterministic generated fallback. Retain the playing track’s artwork container, image and active identification indicator through state updates, including progress in identification. Switching tracks displays the new track’s picture rather than retaining the previous track’s identity. Keep the existing lazy loading, two-job generation limit and 64-image cache. Artwork remains separate from metadata/exports.

### 26.2 Compact names and Artist hierarchy

In track and album lists, limit primary names and artist/album credits to two lines per label, with an ellipsis on overflow. Retain the complete underlying text, accessible track action name, searchable metadata and detail content. Apply this rule to related album/track lists and the compact player credits as well. The full Now playing and Album detail identity remain readable without truncating saved data.

When Albums is selected in the Albums tab, use album name as the primary label and artist/group as the secondary label. When Artists is selected, use artist/group as the primary label and album name as the secondary label. Keep each row’s existing album destination, track count, playback actions, search results and saved ordering rule.

### 26.3 One native search editor throughout

Use the same Android search component for the collection, folder and playlist search entries, the Search page, Albums query, Similar albums merge query, playlist add-tracks picker, general filter query and each advanced title, artist/group, album and genre criterion. Typing into a search entry opens the existing scoped Search page while retaining editing focus and any selection. Search page results still appear directly beneath its query. The separate criteria preserve their labels, values, Apply/Cancel behavior, matching logic and asynchronous request supersession. Keep ordinary non-search forms, recording/album selectors and their actions unchanged.

Provide a native cursor, text selection, clear action, keyboard Search action and Back dismissal. Keep fields aligned with their own measured page/panel slots; expose only fields from the active page or active modal that fit within the visible viewport. Hidden criteria become available when expanded and scrolled into view. Bound the native editor set and layout messages, preserve existing per-field length limits, and ignore obsolete renderer callbacks. A browser fallback remains usable when the Android bridge is absent.

While the Android keyboard is visible, hide the compact player and bottom navigation to leave more room for the active form or results. Restore them when the keyboard closes, respecting the normal full-player/queue navigation rules. Do not pause playback, rebuild the queue or navigate as a side effect of this layout change.


## 27. Simplified track rows — 1.9.0

The shared track lists in Zicmu, Search, folders, playlists and album details omit per-track duration labels. Artist/album credits are plain secondary text without an underline. Thumbnails are square, cropped to fill their rounded, outlined containers. Retain the two-line name/credit limit, full searchable text, availability explanations, selection and track actions. Playback timing and seeking, file details, identification, duplicate matching and duration sorting continue to use the existing duration data.


## 28. Search selection and publication identity — 1.9.0

Make the available-result count beneath Search an underlined, accessible button. Activating it toggles the existing selection mode, beginning with no selected tracks and preserving the current query, filters, vote/folder/playlist scope and continuous list. Expose the same selected count, checkboxes, Select all, Clear, Identify, Play, New playlist and Add to playlist behaviors as the Zicmu collection. Select all includes every available match, beyond the mounted virtual window. Preserve the existing ordered-selection, unavailable exclusion, duplicate and save-acknowledgement rules. A zero-available result disables entry into selection; an active selection remains cancelable even when a later query has no matches. Hide the count action while search results are pending. Expose pressed state and restore button focus after toggling.

The publication application ID and Java/JNI namespace are **com.zicmu.app**. It is a new Android identity rather than an in-place update of com.dse.localplayer. Existing compact JSON and artwork ZIP imports remain compatible, but private app state and folder permissions do not migrate between package IDs. The new app requires its own folder selection; playlists and votes are not contained in identification backups.

Deliver a non-debuggable Android App Bundle, with an upload signature separate from the local app-signing key. Generate and retain both private keys outside the source/artifact archives, publish their public certificates/fingerprints, validate the bundle and its generated APKs, and preserve 16 KiB native-library alignment. An app-signing key choice/enrollment in Play Console is separate from local artifact creation; no store upload or publication is implied.


## Version 1.9.1 behavior update

## Changes

- Choosing Identify for a track or selection starts immediately, with no second start button. Re-identify requests fresh matches; selected groups may reuse current cached choices. Pause, resume and cancel remain available. Opening/restoring a progress page never starts a new job by itself.
- Embedded album tags help choose among returned options for the leading recording. Other cases retain collection-aware album ranking. Shared release/release-group IDs join compilation tracks across different artists. Matching normalized album title plus a shared official cover also joins compact imported identifications. Unrelated same-title albums with different artists and covers remain separate. Compilations display Various artists. Explicit album assignments, merges and custom ordering take precedence.
- New playback queues treat equal normalized filenames OR equal identified title/artist values as duplicates, including transitive matches. Size and duration may differ. The chosen copy is retained. Stale identifications do not supply recording identity. The setting remains available; explicit queue additions remain intentional repeats. Source files and playlists are preserved.
- Album rows show track counts without an available count.
- Empty Playlists has one Create playlist action. The toolbar action appears when playlists exist.
- Settings groups JSON/artwork actions under Import and Export. Explanation text uses a common 14px role. The App logo chooser is retained.
- Release builds now use R8 shrinking, optimization and obfuscation. Narrow rules retain manifest components, WebView JavaScript methods and JNI names. Debug builds retain D8. The real R8 mapping is embedded in the AAB and supplied separately for crash analysis.


These 1.9.1 rules supersede earlier start-confirmation, artist-only compilation grouping, strict filename/size/duration duplicate matching, redundant empty-playlist toolbar and mixed import/export presentation descriptions.


## Version 1.9.2 search scope update

## Changes

- Remove the entire sorting / Search and filters / Select toolbar from track search, folders and playlist content. Search selection stays accessible through the underlined available count; Zicmu retains its Select tracks action.
- Remove the configurable sorting and advanced search/filter panels, handlers, native query slots and preference use. Remove Albums/Artists ordering controls. Existing stored criteria are discarded when restoring navigation, so old hidden filters cannot suppress results.
- Keep standard text queries for local tracks and albums. Queries still match title, artist/group, album, genre, filename and folder. Preserve collection, Favorites, Thumbs down, folder, playlist and album scopes.
- Keep standard alphabetical browsing, manually arranged playlist order and album track order. The worker and asynchronous fallback share one standard-search implementation.
- Move track and album search content upward with 4px top padding. Results and playback actions follow the query/count directly, without a reserved toolbar gap.
- Retain the 1.9.1 immediate identification, compilation grouping, filename-or-metadata duplicate detection, Import/Export settings and R8 optimization.


These rules supersede earlier configurable sorting, Albums/Artists ordering and advanced filter/search requirements. Manual playlist/album track organization is retained.


## Version 1.9.3 interaction update

All enabled interface actions share subtle press feedback, including buttons, icons, tabs, menus, tracks, albums, playlists, settings, labels, links, fields and seek controls. Native query editors and Clear buttons use the common Android ripple drawable; standard native controls use the theme highlight.

The common web stylesheet is `ui-template/ripple.css`: foreground tint at 8% opacity, 420 ms expansion and a 160 ms release fade. Light text on inverse navigation produces light feedback. The effect starts at the tap point, clips to the control's bounds and corner radius, and is also available for keyboard/assistive activation. Disabled/inert controls stay quiet. Reduced-motion preference suppresses the web animation.

`tools/ui-ripple.js` delegates presentation events so newly rendered or virtualized controls need no individual initialization. The overlay does not modify control children, selected indicators, layout, focus, hit areas, click behavior or saved application state. Passive input handlers leave gestures and playback commands intact. Scroll, drag, cancellation, navigation, backgrounding and focus loss clean up feedback; overlay count and lifetimes are bounded.

Android resources: `res/drawable/zicmu_ripple.xml`, `res/values/interaction.xml` and AppTheme's `colorControlHighlight`. Native text editing, selection, Clear and IME Search behavior remain unchanged. Existing 1.9.2 standard search and all music/identification/backup features remain the baseline.

