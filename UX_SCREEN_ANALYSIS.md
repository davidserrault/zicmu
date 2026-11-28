# Music application — reference UX analysis

> **Status:** Historical analysis of the supplied reference screens. The current application specification is the [Zicmu Android developer brief](MOBILE_APPLICATION_DEVELOPER_BRIEF.md). It replaces online discovery with user-selected local folders, recursive indexing, and local collections with identified titles or filename fallback, Albums, default-on identification at playback, manual correction, cached artwork, and separate minimal metadata JSON/artwork ZIP interchange. The current interface is in English, its first tab is Zicmu, and it adds album search, default-on duplicate skipping for new queues, and search across all returned identification album options with preference for already identified albums. Player-only thumbs up/down now replace hearts, with three vote-based collection views, negative-vote exclusion from shuffle, continuous bounded track scrolling and Folders last in navigation. The current release also adds local album merging/order, similar-album search and two-selector identification correction. Features documented here are not current requirements where that brief removes or replaces them.

## Scope and evidence

This analysis covers the music-related content of all **44 screenshots in nine folders** under `Reference`. It describes purpose, information architecture, content hierarchy, actions, states, and relationships between screens. It excludes non-music content, appearance, colors, typography, decorative content, and visual assets.

The references are still images, not an interactive recording. Numbered images establish a useful sequence, but do not prove every intervening tap, gesture, or state transition. Some sequences contain playback times or playback states that are not continuous. They must not be interpreted as a precise event log.

Evidence terms used below:

- **Observed:** content, control, or state is directly visible.
- **Inferred connection:** a destination is supported by matching content and the adjacent screenshots, but the actual interaction is not recorded.
- **Unspecified:** the action is present but its outcome, destination, or detailed behavior is absent.

Application and provider names are generalized in the analysis. Original directory names are retained only in source-link targets so that the evidence can be located. The separate developer brief uses neutral terminology throughout.

## Source inventory and notation

An ID combines the feature code below with the numeric suffix of its source image. For example, `S10` means image 10 in the sorting folder. Read the files in numeric order rather than alphabetical order.

| Code | Reference folder | Image numbers | Count |
| --- | --- | --- | ---: |
| H | [Home](<Reference/Amazon Music iOS Home>) | 0–7 | 8 |
| E | [Explore music](<Reference/Amazon Music iOS Explore music>) | 0–4 | 5 |
| B | [Browse a song collection](<Reference/Amazon Music iOS Browse a song collection>) | 0–1 | 2 |
| P | [Playlist detail](<Reference/Amazon Music iOS Playlist detail>) | 0–5 | 6 |
| R | [Playing a personal station](<Reference/Amazon Music iOS Playing songs from My Soundtrack>) | 0–3 | 4 |
| L | [Liking a song](<Reference/Amazon Music iOS Liking a song>) | 0–2 | 3 |
| O | [More song options](<Reference/Amazon Music iOS More song options>) | 0–1 | 2 |
| Y | [View song lyrics](<Reference/Amazon Music iOS View song lyrics>) | 0–2 | 3 |
| S | [Sorting songs](<Reference/Amazon Music iOS Sorting songs>) | 0–10 | 11 |
| **Total** | | | **44** |

## Shared information architecture

### Global destinations and navigation depth

The browsing screens provide four persistent destinations: **Home**, **Find**, **Library**, and **Voice assistant**. Home remains the active destination throughout the supplied browsing examples, including nested discovery and playlist pages. This indicates that Explore, collection listings, and the shown playlist detail belong to the Home navigation branch rather than additional global destinations.

Only Home and its descendants are shown. Find, Library, and the assistant have entry points but no destination screens. Likewise, settings actions appear on Home without their subsequent flows.

Home includes a Music content selector. Its effect on the music feed is not shown.

Nested browsing pages have a page title and a back action. Playlist detail retains playlist context while its content is scrolled. The full player and the lyrics experience are playback-focused views rather than additional global tabs. The player has a collapse action. The lyrics view has a return/collapse affordance associated with the current-track summary.

### Primary content entities

| Entity | Information exposed | Role in the experience |
| --- | --- | --- |
| Song | Title, artist or artists, explicit-content status when applicable, available audio formats, sometimes lyrics availability | Playable item; can also be saved, liked, downloaded, or used for related discovery through separate actions |
| Playlist | Title, representative artists in discovery listings; curator/update text, description, song count, total duration, and songs in detail | Finite collection with collection-wide playback and management actions |
| Station | Title, station classification, sometimes an explanation based on artists | Continuous or generated listening entry point; personal station playback is demonstrated |
| Album | Title, artist, audio-format information in discovery modules | Discovery destination; album detail is absent |
| Artist | Name in recommendation modules and a song-options destination | Discovery destination; artist detail and following are absent |
| Recommendation section | Heading, optional reason for recommendation, subset of items, sometimes “See more” | Groups related content and provides access to a broader collection |

Song title is the primary identifying information; artist attribution follows it. Explicit-content and format information supplement identification. Playlist detail prioritizes identity and editorial context, then collection-wide actions, then individual songs. Discovery prioritizes a section's reason or theme before individual entries.

### Repeated interaction patterns

- A vertically browsed feed contains independently browsable horizontal sections. Song sections often expose several songs together before the next horizontal group.
- “See more” changes from a section preview to a dedicated collection page. The song example becomes a vertical song list; the playlist example becomes a multi-column playlist collection.
- Song entries expose a direct add action on many, but not all, rows and a separate more-options action. An absent add action does not prove the song is already saved.
- Audio quality, spatial-format availability, explicit status, and lyrics availability are metadata rather than separate content entities.
- Full player, compact player, and lyrics share the identity and playback state of the current song. Their captured states support this shared context, although every synchronization rule is not demonstrated.
- Sort and audio-quality choices are staged before an explicit Apply action. Their selection screens also expose Reset and Dismiss.
- Liking and saving to the library are separate actions. Downloading and adding to a playlist are separate again.

## Screen-by-screen analysis

### H — Home: broad discovery and quick listening

**Purpose:** let the listener begin a personal station immediately or discover music through themed, popular, and personalized sections.

**Hierarchy:** global utilities and content selectors; featured personal station with its recommendation explanation and play action; recommendation sections; persistent global destinations. The feed can be explored vertically, while individual sections can be explored horizontally.

| Screen | Observed content and hierarchy | State, purpose, and links |
| --- | --- | --- |
| H0 | Settings action and a Music selector; personal station classified as a station, its title, artist-based explanation, and play action; stations for fans of a named artist with “See more.” | Initial Home position. Personal station offers immediate listening. The fan-based section offers alternate station choices. The later personal-station flow demonstrates the corresponding playback template. |
| H1 | Popular playlists with “See more,” playlist names, and representative artists; personalized albums with album title, artist, and format metadata. | Later vertical position in the same feed. Playlist and album entries are discovery links; only playlist detail is subsequently represented. |
| H2 | Trending songs with ranking numbers and “See more”; personalized songs with “See more.” Song entries include title, artist, applicable explicit/format metadata, add action when present, and more options. | Supports choosing or acting on a song directly from discovery. The song-collection flow shows the full-list pattern for a different song section. |
| H3 | The same trending and personalized-song sections after horizontal movement. A trending item numbered 49 and later recommended songs are visible. | A section-pagination/browsing state, not a new destination. Strong evidence that horizontal browsing exposes more items while keeping the feed context. It does not establish the collection's total size. |
| H4 | Popular songs with “See more” and the standard song actions/metadata. | A deeper Home position supporting direct song discovery. |
| H5 | Popular stations with “See more” and station names. | A later Home position exposing additional music-station choices. |
| H6 | The same popular-stations section remains visible. | Another capture of the same Home context; no new music destination is demonstrated. |
| H7 | Albums recommended by similarity to a named artist, with “See more”; mood-based playlists with “See more,” titles, and representative artists. | Another vertical feed position, emphasizing recommendation reasons and listening intent. |

### E — Explore music: focused music recommendations

**Purpose:** provide a music-focused discovery feed combining personal listening, curated collections, song recommendations, and artist recommendations.

**Hierarchy:** page identity/back navigation; personal station; sections grouped by relevance, popularity, prior likes, followed artists, or audio-format availability; persistent global destinations.

| Screen | Observed content and hierarchy | State, purpose, and links |
| --- | --- | --- |
| E0 | Home at its initial position, matching H0 in structure. | Establishes Home as the preceding context. The exact control used to enter Explore is not visible. |
| E1 | Explore title/back action; personal station with artist-based explanation and play action; stations for fans of a named artist with “See more.” | Explore's initial position. Same station pattern as Home but different recommendation data. R0 repeats this state before playback. |
| E2 | Personalized playlists with “See more”; popular songs with “See more,” song metadata, add actions where present, and more options. | Later Explore position. B0 repeats this position before the dedicated song collection. |
| E3 | Popular playlists with “See more”; songs recommended because the user liked a named song, also with “See more.” | Later Explore position. P0 repeats this position before the playlist collection. The reason-for-recommendation text makes the connection to a prior preference explicit. |
| E4 | The end of a hosted-station section is partially visible; artists recommended because the user follows a named artist, with “See more”; a high-resolution playlist section with titles and representative artists. | Later Explore position. Following is used as a recommendation reason; the act of following is not shown. The complete hosted-station section heading is outside the captured area. |

### B — Browse a song collection: from preview to a complete song list

**Purpose:** expand a discovery section into a list that supports browsing and acting on individual songs.

| Screen | Observed content and hierarchy | State, purpose, and links |
| --- | --- | --- |
| B0 | Explore with personalized playlists followed by the popular-songs preview and its “See more” action. | Starting context, structurally the same as E2. |
| B1 | Dedicated popular-songs title/back action; vertical list of songs. Each entry prioritizes song title and artist, followed by applicable explicit/format metadata; add and more-options actions appear where available. Global destinations remain available. | Inferred “See more” destination from B0. The list includes more songs than the preview. There are no visible sort/filter controls or collection-wide play action in this capture. |

### P — Playlist collection and playlist detail

**Purpose:** find a playlist, understand its editorial intent and size, begin listening, and reach collection or song management actions.

| Screen | Observed content and hierarchy | State, purpose, and links |
| --- | --- | --- |
| P0 | Explore with the popular-playlists preview and “See more”; preference-based song recommendations beneath it. | Starting context, matching E3's structure. |
| P1 | Dedicated popular-playlists title/back action; collection entries grouped in two columns, each with title and representative artists. | Inferred “See more” destination from P0. Selectable playlists replace the smaller feed preview. |
| P2 | Same playlist collection at a later scroll position, including the playlist opened next. | Continuation of P1. The order of the full collection differs from the preview; no fixed order equivalence should be assumed. |
| P3 | Playlist identity; curator and weekly update text; description; 50-song count and 2-hour-42-minute total duration; play, shuffle, removal, download, more-options, and filter-entry actions; individual songs begin below. An instructional message explains that a copy can be made through the playlist menu and that the copy can have songs added or removed. | First captured detail state after the collection. The copy capability is described, but the menu and copy/edit workflow are absent. The removal control's exact scope is unspecified. |
| P4 | Same playlist detail without the instructional message. Metadata is fully readable. Songs include title, artist, applicable explicit status, available formats, lyrics availability, add action, and more options. | Ordinary detail state. The disappearance of the instructional message is shown; its dismissal gesture or timing is not. S0 repeats this screen before filtering. |
| P5 | Same playlist detail farther down its song list. Playlist context and back action remain available; song-level metadata and actions repeat. | Long-list browsing state rather than another page. No active playback is demonstrated here. |

### R — Personal-station playback

**Purpose:** start the personal station, control the current song, and continue browsing without losing playback access.

**Full-player hierarchy:** session actions; lyric entry/preview; progress and time information; available audio format; song title, artist, station context, and like action; previous/play-pause/next; queue, supplemental song information, and voice-assistant entry points.

| Screen | Observed content and hierarchy | State, purpose, and links |
| --- | --- | --- |
| R0 | Explore's personal station with its explanation and play action. | Starting context, matching E1. |
| R1 | Expanded player for a song from the personal station; collapse, output selection, share, and more-options actions; a current lyric excerpt; progress with elapsed and remaining time; format metadata; song and artist/station identity; like; previous, pause, and next; queue, supplemental information, and assistant entry points. | Active playback state. The station play action is the inferred trigger for entry. Only the entry points for output/share/queue/supplemental information/assistant are supplied. |
| R2 | Same player showing a lyrics invitation instead of the excerpt; elapsed/remaining time has advanced; the central transport action is play. | Paused state. The comparison supports play/pause control and two lyric-entry content states. It does not prove how the lyric-preview state is selected. |
| R3 | Explore returns; personal station indicates an active listening session; compact player exposes current song, artist, pause, and next; global navigation remains. | Browsing while playing. Collapse from the full player is the inferred path. This screenshot is playing even though R2 is paused; an intervening resume action is not captured. |

### L — Liking a song

**Purpose:** explicitly express a positive song preference and receive immediate confirmation.

| Screen | Observed content and hierarchy | State, purpose, and links |
| --- | --- | --- |
| L0 | Paused full player with an unselected like action. | Before liking. The player is the same template as R2. |
| L1 | Like is selected; a temporary confirmation says the song was added to liked songs; the transport shows pause, meaning playback is active. | Successful preference feedback. Neither the precise tap timing nor the unrelated playback-state change can be reconstructed from the screenshots. |
| L2 | Like remains selected after the confirmation is gone; transport shows play, meaning paused. | Durable selected state during the captured session. Unlike behavior and the destination listing liked songs are absent. Liking should not be interpreted as a playback toggle. |

### O — More song options

**Purpose:** expose less frequent actions for the current song while retaining the playback context.

| Screen | Observed content and hierarchy | State, purpose, and links |
| --- | --- | --- |
| O0 | Paused full player with its more-options action. | Starting context. |
| O1 | Song action overlay. First group: Add to playlist, with New playlist as the only shown choice. Second group: add to personal music/library; standard-quality download; view album; open current artist; listener-based related recommendations; play similar music. A Dismiss action closes the menu. | Inferred result of O0's more-options action. Album, artist, related recommendations, and playlist creation are destination entry points only. No existing playlist choices are visible in this state. No successful save/download result is shown. |

### Y — Lyrics

**Purpose:** read the current song's lyrics while retaining essential playback controls and access to attribution information.

| Screen | Observed content and hierarchy | State, purpose, and links |
| --- | --- | --- |
| Y0 | Full player with an explicit invitation to view lyrics. | Starting context. |
| Y1 | Dedicated lyrics experience with current song title/artist, progress, return/collapse control, pause and next; lyrics form the primary content, with the current passage distinguished from surrounding passages. | Inferred entry from the lyrics invitation. Active and surrounding passages support a playback-following reading model, but automatic following, manual scrolling, and tap-to-seek are not proven by still images. |
| Y2 | Same lyrics experience near the end of the text; final passages followed by publisher, songwriter, and lyric-provider/licensing attribution; current-song controls remain available. | End-of-content state. It could result from scrolling or playback progression; the exact mechanism is not shown. |

### S — Playlist sorting and filtering

**Purpose:** refine the songs within the current playlist while preserving playlist context and showing whether constraints are active.

**Hierarchy:** playlist context and back action; refinement controls; resulting song list or an explanation that no songs match. Sort and audio-quality selection temporarily take focus before returning to results.

| Screen | Observed content and hierarchy | State, purpose, and links |
| --- | --- | --- |
| S0 | Ordinary playlist detail with a refinement entry action. | Starting state, structurally matching P4. |
| S1 | Playlist context; refinement controls for Sort, Library, Downloaded, and a partially exposed audio-quality control; original song list. | Inferred entry through S0's refinement action. This is a mode/state of playlist detail, not a global library screen. |
| S2 | Sort selection overlay with Artist name, Recently added, Duration, Popularity, and Title; Reset, Apply, and Dismiss. No option is selected in this capture. | Selection is staged. Apply appears inactive before a choice. No explicit ascending/descending selector is supplied. |
| S3 | Same sort choices; Recently added is selected and Apply is available. | Pending sort selection. Results behind the overlay still show the prior list. |
| S4 | Overlay closed; Sort is active; song order changes, beginning with a different song than S1. | Result consistent with applying Recently added. Other sort choices are listed but not exercised. |
| S5 | Same sorted results; refinement controls have been horizontally browsed to reveal Audio quality, Has lyrics, and Reset all filters. | Additional controls are part of the same refinement group. Sort state and result order remain. |
| S6 | Audio-quality selection overlay with three choices: high-resolution audio and two distinct spatial-audio formats; Reset, Apply, Dismiss. No selection in this capture. | Pending format-filter entry; Apply appears inactive before selection. |
| S7 | High-resolution option selected; Apply is available. | Pending quality selection. Whether multiple options can coexist is not established. |
| S8 | Overlay closed; Audio quality is active; the result list contains high-resolution songs and omits lower-resolution songs previously visible. | Result consistent with applying the quality filter while preserving the prior sort. This filters song availability metadata; it is not shown changing playback/download quality. |
| S9 | Refinement controls browsed back toward their start; Sort and Audio quality are both active; the filtered result list remains. Library and Downloaded are not selected in this capture. | Confirms simultaneous active sort and quality constraints with horizontal navigation of controls. |
| S10 | Playlist metadata, 50-song/total-duration summary, collection actions, and refinement controls remain; Downloaded is now active alongside the prior constraints; the song list is replaced by a no-matches explanation and an Explore action. | Empty intersection of current constraints. Exact Explore destination, filter-reset behavior, and whether playlist play respects the filtered subset are not shown. The full playlist's count and duration remain visible in the empty state. |

## Connections between the supplied screens

| Origin | Action or transition | Destination/state | Evidence and limits |
| --- | --- | --- | --- |
| H0 / E0 | Enter music exploration | E1 | Adjacent supplied states; exact initiating control unspecified |
| Home or Explore feed | Browse vertically | Later H/E images | Repeated page identity and section continuity; intermediate sections may be uncaptured |
| H2 | Browse a song section horizontally | H3 | Later ranked/recommended items in the same sections |
| E2 / B0 | Popular songs: See more | B1 | Matching section/destination title; inferred control-to-destination link |
| E3 / P0 | Popular playlists: See more | P1 | Matching section/destination title; inferred link |
| P1 | Browse playlist collection | P2 | Same page at a later scroll position |
| P2 | Select the featured playlist | P3/P4 | Matching playlist identity; inferred selection |
| P4 | Browse playlist songs | P5 | Same collection, later song entries |
| P4 / S0 | Open playlist refinements | S1 | Refinement action followed by controls; inferred link |
| S1 | Open Sort | S2 | Matching control and selection heading |
| S2 | Select Recently added | S3 | Pending selection becomes selected |
| S3 | Apply | S4 | Overlay closes and list order changes |
| S4 | Browse refinement controls | S5 | Later controls exposed, results retained |
| S5 | Open Audio quality | S6 | Matching control and selection heading |
| S6 | Select high-resolution audio | S7 | Pending selection becomes selected |
| S7 | Apply | S8 | Filter becomes active and result membership changes |
| S8 | Browse refinement controls back | S9 | Active sort and quality retained |
| S9 | Enable Downloaded | S10 | Active downloaded constraint and empty result state; inferred trigger |
| E1 / R0 | Play the personal station | R1 | Matching station context in the player; inferred trigger |
| R1 | Pause | R2 | Play/pause states differ; actual tap not recorded |
| Expanded player | Collapse; playback is active in the resulting capture | R3 | Compact player appears in Explore; intermediate resume is uncaptured |
| Full player L0 | Like song | L1 → L2 | Selected state and explicit success confirmation; confirmation later disappears |
| Full player O0 | More options | O1 | Song action overlay |
| Full player Y0 | View lyrics | Y1 | Same song identity; dedicated lyric content |
| Y1 | Continue through lyrics | Y2 | End-of-content and attribution; scroll versus timed progression unspecified |

The compact player is a natural return route to the expanded player, and nested back actions imply return to the preceding browsing page. Neither behavior is demonstrated by a complete before/after pair, so both should be specified explicitly during development rather than described as recorded interactions.

## Boundaries of the evidence

The references do not supply onboarding, authentication, local-file importing, device-library scanning, search results, library pages, account management, settings, artist/album details, a queue view, output selection, sharing, supplemental song information, or voice interactions.

They expose playlist-copy and new-playlist entry points but no editor, naming form, completion, or error states. They expose saving and downloading but no progress, success, failure, cancellation, offline listening, or removal outcome. They do not demonstrate unlike behavior, explicit-content restriction rules, unavailable-song handling, filter reset outcomes, or persistence across launches.

The folder name of the workspace does not establish that the referenced application uses local music files. The references demonstrate a catalog/discovery experience; a local-only implementation would require separate product decisions about available data and equivalent discovery behavior.

The current developer brief adapts the relevant collection, playlist, and playback patterns to an Android application playing only user-selected local files. It removes the reference application's web-dependent features, adds optional metadata identification as a specific networking exception, and defines the new folder-selection, indexing, search, and recovery flows. This analysis continues to describe the original screenshots rather than the revised product scope.
