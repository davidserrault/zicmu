# Zicmu design-system implementation

Application revision **1.9.3**, version code **18** · Playback layout and adaptive-icon refinements · 12 November 2026

## Authority and source references

The Android interface is based on the supplied **Zicmu mobile design system** document, version 1.0 dated 3 November 2026, and seven supplied SVG mockups. The [Zicmu design-system website](https://zicmu-design-system.davidser.chatgpt.site/) required sign-in during implementation, so its contents were not independently inspected. The user authorized continuing from the attached references; those documents and mockups are the implementation sources for this revision. A copy of the written visual reference is included as [ZICMU_DESIGN_REFERENCE.md](ZICMU_DESIGN_REFERENCE.md).

The user's current instruction preserves every application function. The [functional specification](FUNCTIONAL_SPECIFICATION.md) therefore remains authoritative for supported content, actions, data, navigation and persistence. The visual reference supplies appearance and composition. Its generic Home, genre-filter, heart-favorite and catalog examples are not additional feature requirements. Screens may regroup an existing control to match a mockup; its command and meaning must remain intact.

Use the seven mockups for screen-specific composition and the written system for shared tokens, component states, accessibility and responsive behavior. The mockups deliberately use an inverse bottom navigation and a yellow compact player. Those two compositions take precedence over the neutral examples in the generic component guide. Current-tab indicators follow the actual destination rather than a captured sample's marker. Sample track names, metadata, folder paths and covers are data, not permanent interface assets.

## Shared visual vocabulary

The theme has a light ivory canvas, ink text and outlines, white control/card surfaces, and solid yellow, pink and turquoise accents. The expanded player uses the yellow feature canvas. Album artwork remains the user's cached artwork; the system adds no remote artwork source or external discovery feed.

Primitive colors belong in the theme definition. Component rules use semantic roles so buttons, dialogs, lists and states stay consistent across all routes.

| Semantic role | Reference value | Use |
| --- | --- | --- |
| Canvas | `#FFFAF0` | Main pages, empty states and form contexts |
| Surface | `#FFFFFF` | Fields, outlined secondary actions, cards and panels |
| Ink / inverse surface | `#191525` | Text, borders, navigation, large Play/Pause control |
| Feature / primary action | `#FFED00` | Expanded player, primary buttons and compact player |
| Pop | `#F66CAF` | Selected positive vote and decorative placeholder variation |
| Fresh / selection | `#48D6CE` | Selected segments and alternate placeholder variation |
| Secondary text | `#514B5E` | Supporting metadata on neutral surfaces |
| Muted text | `#686171` | Durations and help on neutral surfaces |
| Decorative divider | `#D7D2DD` | List separators |
| Disabled surface / text | `#E3DEE5` / `#61596C` | Inactive controls, at full opacity |
| Error surface / text | `#FFF0F4` / `#A61D3D` | Errors and destructive confirmation |
| Success surface / text | `#EAF9F1` / `#12634A` | Successful operations |
| Warning surface / text | `#FFF4D6` / `#7A4700` | Warnings requiring attention |
| Information surface / text | `#EEF2FF` / `#2446A8` | Informational status |

Use ink for every text/icon tier on yellow, pink and turquoise; differentiate hierarchy by size, weight and spacing. Use ivory text/icons on ink. Functional controls have 2 px ink outlines; decorative dividers do not replace those outlines. Selected segments have a non-color marker and an explicit accessible state. Destructive actions retain their existing confirmations.

## Typography and geometry

Self-host **Archivo by Omnibus-Type**, under the SIL Open Font License 1.1, including its copyright and licence notices. The normal and true-italic variable TrueType files are bundled locally with weights 100–900 and normal width 100%; source URLs and hashes are recorded in `ui-template/fonts/archivo-source.json`. Rendering works offline. Synthetic italics/weights are disabled. Body text, metadata and controls remain upright; short editorial headings can use Black Italic where the supplied composition calls for it.

| Role | Size / minimum line height | Weight |
| --- | --- | ---: |
| Editorial display | 40 / 44 px, true italic | 900 |
| Screen heading | 28 / 34 px | 800 |
| Section heading | 22 / 28 px | 700 |
| Now playing track title and album-detail title | 22 / 28 px | 800 |
| Track or card title | 18 / 24 px | 700 |
| Body and artist | 16 / 24 px | 400 |
| Field/button label | 16 / 20 px | 600 |
| Caption and timing | 14 / 20 px | 400 |
| Bottom-navigation label | 12 / 16 px | 600 |

The web layer uses scalable units with a 16 px reference and respects Android text scaling. Durations use tabular numbers. The spacing scale is 4, 8, 12, 16, 20, 24, 32 and 40 px. Main gutters are 20 px, reducing to 16 px on narrow screens. Section gaps are 24 px. Cards, fields and artwork have 12 px corners; larger panels use 20 px; pills use a fully rounded radius. Crisp shadows offset 4 px right/down in ink. A pressed control moves 3 px and reduces the shadow to 1 px, with enough room to avoid clipping.

All interactive targets are at least 48 × 48 px. The main Play/Pause target is at least 72 px. Icons use a consistent 24 px form with a 2 px outline. The 480 × 1077 mockup coordinates are a composition reference, not a fixed device viewport: content wraps, long names remain usable, text can enlarge and screens can scroll. Shrink artwork before shrinking touch targets.

## Seven screen compositions

| Supplied mockup | Composition to implement | Existing functions retained |
| --- | --- | --- |
| `01-first-use.png.svg` | App identity and Settings at the top; a centered folder symbol and two-line introductory message; explanatory local-folder text; wide yellow Add folder pill; offline/privacy explanation; underlined Identification settings; four-tab navigation at the bottom | Native folder selection and cancellation, recursive indexing, Settings access, default-on online identification policy, all four primary destinations |
| `10-zicmu-all-tracks.png.svg` | Zicmu header; a large count with Select tracks at its right; one outlined three-option segment; white search affordance; paired Play all and Shuffle pills; rows with separate artwork/placeholder, title, plain artist/album context, location and menu target; fine separators | All tracks/Favorites/Thumbs down scopes, selection and batch identification, asynchronous search, continuous virtualized scrolling, queue creation, exact file details, per-track options; no added main-tab filter or sort controls |
| `20-albums.png.svg` | Albums heading and supporting context; labeled white Search albums field; prominent album count; spaced rows with a bordered square cover or alternating pink/turquoise placeholder, album title, artist/group, track/availability counts and a disclosure indicator | Asynchronous local album/artist search, identified-only grouping, bounded browsing, album opening and available-track counts |
| `22-album-with-artwork.png.svg` | Back, the page title Album and options in the header, with no duplicate artist subtitle; centered bordered artwork and one album-title/artist block; paired playback pills; Tracks/Similar albums segmented navigation; list guidance and underlined Change order; ordered rows using the shared track treatment | Ordered playback, Shuffle, saved order editing, reset/undo, similar album count, artist/name suggestions, search for an album or track to merge, merge/add confirmations and every track option |
| `31-now-playing-paused.png.svg` | Full yellow canvas; Back and one top-right options action; bordered square cover; smaller bold title, artist and album below, with thumbs beside the identity; a small retained identification-status caption; a reserved bottom panel containing an ink progress fill on an ivory outlined track, elapsed/total times, Shuffle/Previous/large inverse Play-Pause/Next/Repeat transport and the outlined Queue pill | Same playback session, seek, previous/next, mutually exclusive thumbs, shuffle exclusion rules, every repeat mode and active indicator, Queue, album access and track options. The change in control placement is visual only |
| `37-correct-identification.png.svg` | Back and page identity; track title and original filename; two labeled white outlined native selectors; a wide yellow Apply metadata pill; underlined Keep current values; yellow compact player above inverse navigation when a session exists | Complete cached Recording choices, dependent distinct Album choices, current selection, Apply metadata transaction, Keep without mutation, no-album choices, stale/expired result notices and previous-value protection |
| `45-playlists.png.svg` | My playlists heading and Settings; full-width yellow Create playlist action; white outlined/shadowed playlist cards; pink/turquoise bordered list-symbol tiles; name, counts, duration and separate menu target; local-storage explanation; compact player and navigation | Create/open/edit/reorder, track picker and search, rename, duplicate, delete confirmation, cancellation and playlist persistence |

The filename fallback for unidentified/stale tracks, saved track titles, artist credits, folders and artwork are unchanged. The mockups' names and counts are illustrative. A static sample count, album or current track must never replace real application state.

## Remaining screens and shared components

Apply the same vocabulary to selected folders, folder contents, local search results, playlist detail/editor, queue, file details, identification jobs, Settings, menus, confirmations, progress and empty/error states. Forms use white fields, visible labels, ink borders and readable supporting messages. Primary actions use yellow pills; secondary actions use outlined white surfaces; tertiary text actions remain underlined where appropriate. Source/playlist/track menus retain their existing action order and accessible names.

The four primary destinations remain **Zicmu, Albums, Playlists, Folders**. The inverse bottom bar uses visible labels and icons, an ink/ivory indicator with an explicit current-page state, and safe-area padding. A compact player uses a solid yellow panel, an independent Open player target, and independent playback controls. Its progress and identity cannot obscure the page or bottom navigation. The full player and queue keep their existing immersive navigation behavior. In Now playing, the progress-to-Queue area stays anchored above the bottom safe area. Artwork and identity occupy the remaining space, with internal scrolling for overflow; they cannot push playback controls beyond the viewport.

Artwork placeholders may alternate accent colors without conveying metadata or vote state. Missing covers still use the normal fallback and cached covers load on demand. Image caching, lazy decoding, asynchronous queries and measured virtual track windows remain part of the implementation rather than being replaced by static mockup lists.

Android folder/document pickers, permission prompts and standard recording/album choice lists remain native system interfaces. Their available actions, file associations and permissions are unchanged. The application theme should keep transitions to those interfaces readable, while provider-controlled layouts are not rewritten to imitate a static mockup.

## Accessibility and responsive states

- Maintain at least 4.5:1 for every text size under the design-system rule and 3:1 for functional boundaries/states. The source guide's approved pairs apply to opaque surfaces; recompute any altered pair.
- Keep labels and metadata on solid surfaces. Do not put functional text directly over artwork or a decorative pattern.
- Do not rely on color alone for votes, selected tabs/segments, progress, errors, availability or repeat modes. Preserve `aria-pressed`, selected/current states, accessible names and the Repeat-one marker.
- Use a visible 3 px focus ring with a 3 px gap. Use an inverse yellow ring on ink. Menus/dialogs keep focus management and cancel/back paths.
- Keep the seek control operable with the native range input and accessible time value. Accessible controls must remain available when labels are visually omitted in the player.
- Respect reduced motion. Decorative animation does not indicate the only playback state, and no flashing treatment is introduced.
- At narrow widths and 200% text, wrap content and allow page/panel scrolling. Do not clip actions beneath the compact player, tabs, keyboard or device safe area.

## Behavior preserved by the redesign

The design refresh and the requested generated-artwork/logo additions must preserve source files, metadata fields, identification ranking, network endpoints, automatic/manual identification, folder permissions, import/export formats and compatibility. It must also preserve duplicate skipping, vote rules, playback order, queue semantics, local playlists, album merges/order/undo, search scope, continuous collection scrolling, background playback and the required silent Android media controls. No account, streaming, podcasts, lyrics, recommendation service or new application alert is part of this revision. These are scope requirements; completed regression checks and their limits are recorded separately in the verification record.

The implementation must retain the existing native command boundary and persisted data. Install the signed update over the previous app with the same package/signing identity. New screenshots should use explicit demonstration data where necessary and distinguish prepared identification states from live service verification. Actual build, interaction, accessibility and device checks belong in [VERIFICATION.md](VERIFICATION.md); reference mockups are not test evidence.


## Generated artwork and logo additions

The supplied `zicmu-covers.js` supplies file-specific fallback artwork and the 216 packaged app-logo designs. These later requested additions replace the solid file-art placeholders in the seven reference mockups. Available official album covers remain unchanged. See functional specification section 22 for lazy generation, cache boundaries, preview/apply/default behavior and launcher alias persistence. The script is stored locally and requires no hosted generation service.

Generated track artwork is drawn from the supplied SVG engine into a bounded PNG render cache for Android display. This avoids SVG-pattern compositing differences in Android WebView while keeping the source generator and official-art priority unchanged. Raster work yields to interaction, runs at most two jobs concurrently, deduplicates pending requests and discards obsolete offscreen work before generating images. The completed image LRU remains limited to 64.

The 216 launcher choices use opaque 384 × 384 lossless WebP resources, pixel-equivalent to the earlier PNG artwork. Each adaptive icon uses the artwork as its full-bleed background and a transparent foreground, letting Android apply the launcher’s mask. There is no separate white circle or small square inset. Settings previews use the same image resource with the central 72/108 adaptive crop and a circular mask; other launchers can use a different mask. The original SVG sources and deterministic seeds remain available for regeneration.


## Android launcher implementation references

The packaged choices use [Android activity aliases](https://developer.android.com/guide/topics/manifest/activity-alias-element) and the API33+ atomic component-update method documented by [PackageManager](https://developer.android.com/reference/android/content/pm/PackageManager). The launcher choices use [Android adaptive icons](https://developer.android.com/develop/ui/views/launch/icon_design_adaptive), which let the launcher apply its own icon shape to edge-to-edge artwork. The private launcher entry forwards to the stable player activity; logo application does not change music settings or disable that activity.

## Release 1.8 interaction refinements

The Search screen uses a real Android text field with native keyboard/selection behavior. Reserve the equivalent local-page slot, hide the web fallback when the native field is present and put the result count directly below. Keep field/count visible during list scrolling. Remove the Scope line and explanatory paragraph without changing search scope, result actions or the separate advanced-search/filter panel. Native editing hides for sheets and other routes; keyboard and safe-area changes must not leave a detached field over content.

Center the compact identification overlay on the Now playing cover only during live work for the current track. Use a solid surface, a visible ring, Identifying track status and `aria-busy`; it must neither cover playback controls nor intercept taps. Reduced motion keeps the ring static. Previous/Next expose disabled states at the first/last queue entry while Shuffle and Repeat are off; those buttons remain available under Shuffle or Repeat. Track and album-detail titles share 22px/28px, weight 800 at base scale.

Playlist cards and details show generated artwork using stable playlist identity/custom seeds. Change artwork provides preview, recent tries, explicit application and default restoration with the same accessible interaction as the logo chooser. Multi-selection retains row/checkbox states and selected count, with Identify, Play, New playlist and Add to playlist actions. The Albums/Artists segment changes album-list order while its search and pages retain the selection. Identification’s introduction uses about half the former wording at readable caption/body sizing.

Native recovery screens keep clear page identity, cause and explicit actions: Restore last valid copy when available, Retry saved data, Rebuild collection and Close. Restore/rebuild keep confirmations; failed attempts retain the screen. A damaged session produces a separate queue-reset notice. A repeated renderer failure offers Reload interface while native audio can continue. These are operational recovery states, not new source-file actions.


## 1.9.2 artwork and search refinements

Apply corner rounding and the outline only on artwork containers; child album images have zero radius and are clipped by their container’s inner edge. Keep pending/failed image pixels hidden until a decoded picture is ready, retain accessible descriptions, and avoid fades or resetting loaded player images during identification updates. Keep the current decoded picture until a replacement is decoded. The existing identification spinner overlays the retained artwork surface.

Clamp list primary names and secondary artist/album credits to two lines with ellipsis, preserving their complete DOM/accessibility text. Album titles remain the primary labels.

Reuse NativeSearchField for every search entry/query . Match the existing native search geometry, icon, clear action, Archivo type, outline and corner radius. Use validated per-field slots, including within scrollable sheets. Hide HTML fallbacks only while native editors are available. Hide compact playback and bottom navigation through the authoritative Android IME visibility signal; restore each route’s normal layout after dismissal.


## 1.9.2 track-row simplification

Artist/album credits in track rows use no underline. Omit row duration labels, while retaining unavailable-file explanations. Standard track thumbnails measure 48 × 48 px; at widths up to 360 px they measure 40 × 40 px. Keep existing rounded container clipping and outlines, with images cropped using object-fit: cover. The compact-player thumbnail remains square too. Playback time labels and duration data are retained.


## Search available-result action — 1.9.2

Keep the available-result count in its existing position next to the result total. Style it as an underlined text action with a minimum 48px target and accessible pressed state. It opens the existing selected-track action block and checkbox rows, using the same components as the collection. Preserve the plain, non-underlined artist/album credits within track rows.


## 1.9.3 common interaction feedback

All enabled interface actions share subtle press feedback, including buttons, icons, tabs, menus, tracks, albums, playlists, settings, labels, links, fields and seek controls. Native query editors and Clear buttons use the common Android ripple drawable; standard native controls use the theme highlight.

The common web stylesheet is `ui-template/ripple.css`: foreground tint at 8% opacity, 420 ms expansion and a 160 ms release fade. Light text on inverse navigation produces light feedback. The effect starts at the tap point, clips to the control's bounds and corner radius, and is also available for keyboard/assistive activation. Disabled/inert controls stay quiet. Reduced-motion preference suppresses the web animation.

`tools/ui-ripple.js` delegates presentation events so newly rendered or virtualized controls need no individual initialization. The overlay does not modify control children, selected indicators, layout, focus, hit areas, click behavior or saved application state. Passive input handlers leave gestures and playback commands intact. Scroll, drag, cancellation, navigation, backgrounding and focus loss clean up feedback; overlay count and lifetimes are bounded.

Android resources: `res/drawable/zicmu_ripple.xml`, `res/values/interaction.xml` and AppTheme's `colorControlHighlight`. Native text editing, selection, Clear and IME Search behavior remain unchanged. Existing 1.9.2 standard search and all music/identification/backup features remain the baseline.

