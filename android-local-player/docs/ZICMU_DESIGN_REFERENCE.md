> Supplied visual reference, retained for reproducible implementation. The current user instruction limits this revision to UX/UI changes. Generic feature examples below do not override the application [functional specification](FUNCTIONAL_SPECIFICATION.md); see [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) for the screen-specific mappings and preserved behavior.

# Zicmu mobile design system

Version 1.0 · November 3, 2026 · Light theme and yellow Playback screen · Design and implementation reference

## 1. Art direction and scope

Zicmu is a music app inspired by the ZICMU mood board. It combines 1990s Memphis graphics, bold pop colors, geometric cover art and cues from 2000s MP3 players. Home, Playback and Collection are the reference screens.

The palette below proposes standardized hex values based on the mood board. Use these values as the product reference. Archivo brings the lettering direction into a typeface available for implementation.

- Ivory backgrounds, ink text and solid yellow, pink and turquoise accents.
- Strong outlines, moderately rounded corners and crisp offset shadows.
- Memphis patterns in cover art and editorial accents. Use solid surfaces behind text and controls.
- Expressive headings and readable upright body text. Keep navigation labels visible.
- The system covers light backgrounds, the yellow player background and individual inverse surfaces. A full dark theme would need its own token mapping and contrast checks.

## 2. Token architecture

**Primitive → semantic role → component**

The Play button background uses `color.action.primary.background.default`, which resolves to `ref.color.yellow-500`.

The documentation uses dotted identifiers. The corresponding CSS properties use hyphens, so `color.text.primary` becomes `--color-text-primary`. Components use semantic roles even when several roles share the same value. Keep primitives in the theme definition. Use opaque colors for functional elements and recalculate contrast after compositing any transparency or overlays.

### 2.1 Primitive palette

| Token | sRGB value | Purpose |
| --- | --- | --- |
| `ref.color.ivory` | `#FFFAF0` | Ivory background |
| `ref.color.white` | `#FFFFFF` | White surface |
| `ref.color.ink` | `#191525` | Near-black ink |
| `ref.color.yellow-500` | `#FFED00` | Acid yellow |
| `ref.color.yellow-600` | `#F0DA00` | Yellow on hover |
| `ref.color.yellow-700` | `#DDC600` | Yellow while pressed |
| `ref.color.pink-500` | `#F66CAF` | Pop pink |
| `ref.color.teal-500` | `#48D6CE` | Turquoise |
| `ref.color.teal-600` | `#36BDB5` | Turquoise while pressed |
| `ref.color.neutral-700` | `#514B5E` | Secondary text |
| `ref.color.neutral-600` | `#686171` | Readable muted text |
| `ref.color.neutral-300` | `#D7D2DD` | Decorative divider |
| `ref.color.neutral-200` | `#E3DEE5` | Disabled background |
| `ref.color.neutral-disabled` | `#61596C` | Disabled text |
| `ref.color.error-700` | `#A61D3D` | Error |
| `ref.color.error-050` | `#FFF0F4` | Error background |
| `ref.color.success-700` | `#12634A` | Success |
| `ref.color.success-050` | `#EAF9F1` | Success background |
| `ref.color.warning-800` | `#7A4700` | Warning |
| `ref.color.warning-050` | `#FFF4D6` | Warning background |
| `ref.color.info-700` | `#2446A8` | Information |
| `ref.color.info-050` | `#EEF2FF` | Information background |

Use darker feedback colors for status messages. Keep the pop palette for branding and atmosphere. Pair error, selection and success states with a shape, icon or text.

### 2.2 Semantic color tokens

| Token (`color.` prefix) | Primitive reference | Value | Intended use |
| --- | --- | --- | --- |
| `background.canvas` | `ivory` | `#FFFAF0` | Home and Collection backgrounds |
| `background.surface` | `white` | `#FFFFFF` | Cards, fields and mini-player |
| `background.feature` | `yellow-500` | `#FFED00` | Playback screen background |
| `background.inverse` | `ink` | `#191525` | Play button and equalizer display |
| `text.primary` | `ink` | `#191525` | Headings and body text on neutral backgrounds |
| `text.secondary` | `neutral-700` | `#514B5E` | Artist names and metadata on neutral backgrounds only |
| `text.muted` | `neutral-600` | `#686171` | Durations, help text and placeholders on neutral backgrounds only |
| `text.on-accent` | `ink` | `#191525` | All text on yellow, pink or turquoise |
| `text.inverse` | `ivory` | `#FFFAF0` | Text on inverse backgrounds |
| `text.link` | `ink` | `#191525` | Underlined links, including inline links |
| `icon.default` | `ink` | `#191525` | Functional icons on light backgrounds |
| `icon.inverse` | `ivory` | `#FFFAF0` | Icons on inverse backgrounds |
| `border.strong` | `ink` | `#191525` | Card and cover art borders |
| `border.control` | `ink` | `#191525` | Control and slider borders |
| `border.subtle` | `neutral-300` | `#D7D2DD` | Decorative divider. Use a separate functional indicator where needed. |
| `focus.ring` | `ink` | `#191525` | Outer focus ring on light backgrounds |
| `focus.ring-inverse` | `yellow-500` | `#FFED00` | Outer focus ring on inverse backgrounds |
| `focus.gap` | `ivory` | `#FFFAF0` | Inner focus gap on light backgrounds |
| `focus.gap-inverse` | `ink` | `#191525` | Inner focus gap on inverse backgrounds |
| `action.primary.background.default` | `yellow-500` | `#FFED00` | Primary action at rest |
| `action.primary.background.hover` | `yellow-600` | `#F0DA00` | Primary action on hover |
| `action.primary.background.pressed` | `yellow-700` | `#DDC600` | Primary action while pressed |
| `action.primary.foreground` | `ink` | `#191525` | Primary action label and icon |
| `action.secondary.background.default` | `white` | `#FFFFFF` | Secondary action at rest |
| `action.secondary.background.hover` | `teal-500` | `#48D6CE` | Secondary action on hover |
| `action.secondary.background.pressed` | `teal-600` | `#36BDB5` | Secondary action while pressed |
| `action.secondary.foreground` | `ink` | `#191525` | Secondary action label and icon |
| `action.play.background` | `ink` | `#191525` | Large Play/Pause button |
| `action.play.foreground` | `ivory` | `#FFFAF0` | Play/Pause icon |
| `action.destructive.background` | `error-700` | `#A61D3D` | Delete confirmation |
| `action.destructive.foreground` | `white` | `#FFFFFF` | Destructive action text |
| `selection.background` | `teal-500` | `#48D6CE` | Selected filter chip |
| `selection.foreground` | `ink` | `#191525` | Selected chip label and checkmark |
| `favorite.fill` | `pink-500` | `#F66CAF` | Selected heart fill with a required ink outline |
| `navigation.background` | `ivory` | `#FFFAF0` | Bottom navigation background |
| `navigation.foreground` | `ink` | `#191525` | Active and inactive labels and icons |
| `navigation.active-indicator` | `ink` | `#191525` | Underline or marker for the current tab |
| `progress.track` | `ivory` | `#FFFAF0` | Remaining portion of the track |
| `progress.fill` | `ink` | `#191525` | Played portion of the track |
| `progress.thumb` | `ivory` | `#FFFAF0` | Slider thumb fill with a required control border |
| `equalizer.background` | `ink` | `#191525` | Decorative equalizer display background |
| `equalizer.bar` | `teal-500` | `#48D6CE` | Decorative equalizer bars |
| `input.background` | `white` | `#FFFFFF` | Search field background |
| `input.foreground` | `ink` | `#191525` | Input text and label |
| `input.placeholder` | `neutral-600` | `#686171` | Search example. Keep the label visible. |
| `input.border` | `ink` | `#191525` | Default and focused field border |
| `input.border-error` | `error-700` | `#A61D3D` | Error border paired with a message and icon |
| `disabled.background` | `neutral-200` | `#E3DEE5` | Disabled control background |
| `disabled.foreground` | `neutral-disabled` | `#61596C` | Disabled text and icon at full opacity |
| `disabled.border` | `neutral-disabled` | `#61596C` | Disabled control border |
| `feedback.error.background` | `error-050` | `#FFF0F4` | Error message background |
| `feedback.error.foreground` | `error-700` | `#A61D3D` | Error message text, icon and border |
| `feedback.success.background` | `success-050` | `#EAF9F1` | Success message background |
| `feedback.success.foreground` | `success-700` | `#12634A` | Success message text, icon and border |
| `feedback.warning.background` | `warning-050` | `#FFF4D6` | Warning message background |
| `feedback.warning.foreground` | `warning-800` | `#7A4700` | Warning message text, icon and border |
| `feedback.info.background` | `info-050` | `#EEF2FF` | Information message background |
| `feedback.info.foreground` | `info-700` | `#2446A8` | Information message text, icon and border |
| `artwork.background.energy` | `yellow-500` | `#FFED00` | Energetic cover art and editorial badge |
| `artwork.background.pop` | `pink-500` | `#F66CAF` | Pop cover art |
| `artwork.background.fresh` | `teal-500` | `#48D6CE` | Fresh cover art |
| `artwork.stroke` | `ink` | `#191525` | Memphis pattern outlines |
| `artwork.grid` | `ink` | `#191525` | Decorative grid and checkerboard |
| `shadow.color` | `ink` | `#191525` | Crisp offset shadow |

### 2.3 Composition rules

1. On ivory and white, use `text.primary`, `text.secondary` or `text.muted` according to the information hierarchy.
2. On yellow, pink and turquoise, use `text.on-accent` and `icon.default`. Use `text.on-accent` for secondary text on these cards and distinguish it through weight, size and spacing.
3. On ink, use `text.inverse` and `icon.inverse`. Reserve turquoise bars for the equalizer.
4. Give light buttons and controls a 2 px `border.control` outline to distinguish them from the surrounding surface.
5. Underline links. Give selected items a checkmark or ink indicator and an explicit accessible state.
6. Draw the played portion in ink over an ivory track with an ink border. Keep pink as a decorative accent because the pink and yellow pair falls below the contrast target for progress indicators.
7. Keep the selected pink heart's 2 px ink outline. The filled shape and `aria-pressed` also communicate its state.
8. Place text and controls over cover art on solid panels with the appropriate surface and text tokens. The validated contrast pairs use solid surfaces.

## 3. Open-source typography

**Archivo by Omnibus-Type, licensed under the SIL Open Font License 1.1.** The family includes heavy weights, true italics and French character support. [Archivo repository](https://github.com/Omnibus-Type/Archivo) · [OFL license](https://github.com/Omnibus-Type/Archivo/blob/master/OFL.txt)

Black Italic headings recall music posters. Regular and Medium give lists and controls a consistent voice. Use the normal width (100%) on all screen sizes. Reserve italics for short editorial headings and use upright type for controls and metadata.

| Style token | Size / line height | Weight | Style | Use |
| --- | --- | --- | --- | --- |
| `type.display` | 40 / 44 px | 900 | True italic | “Turn it up.”, wrapping naturally onto two lines |
| `type.heading.lg` | 28 / 34 px | 800 | Upright | Screen heading |
| `type.heading.md` | 22 / 28 px | 700 | Upright | Section heading or currently playing track |
| `type.title` | 18 / 24 px | 700 | Upright | Card or track title |
| `type.body` | 16 / 24 px | 400 | Upright | Body text and artist names |
| `type.label` | 16 / 20 px | 600 | Upright | Button, field and filter labels |
| `type.caption` | 14 / 20 px | 400 | Upright | Durations and supporting information |
| `type.navigation` | 12 / 16 px | 600 | Upright | Bottom navigation only |

Web sizes use `rem` with a 16 px root as the reference. On native platforms, use the platform's units and respect system text scaling. Treat line heights as minimums and let containers grow with the text. Use `font-variant-numeric: tabular-nums` for durations. Keep default tracking for body text and use `-0.02em` for display text only.

Self-host the selected font files with the license and copyright notices. Prefer WOFF2 on the web and embed a platform-supported format in native apps. Load a true italic and the weights in use, and keep `font-synthesis: none`. Use `system-ui, sans-serif` as the fallback. Obtain the font files from the Archivo repository linked above.

## 4. Geometry, spacing and motion

| Token | Value | Application |
| --- | --- | --- |
| `space.1` through `space.8` | 4, 8, 12, 16, 20, 24, 32, 40 px | Spacing scale |
| `layout.gutter` | 20 px | Side margins, 16 px on small screens |
| `layout.section-gap` | 24 px | Space between sections |
| `radius.card` | 12 px | Card, field or cover art |
| `radius.panel` | 20 px | Main panel |
| `radius.pill` | 999 px | Chips and pill buttons |
| `border.control.width` | 2 px | Control and icon outlines |
| `border.display.width` | 3 px | Major editorial accent |
| `shadow.card` | 4 px 4 px 0, using `shadow.color` | Default shadow |
| `shadow.pressed` | 1 px 1 px 0 | Pressed shadow |
| `size.touch-target` | At least 48 px | Target for all controls |
| `size.icon` | 24 px | Standard icon with 2 px stroke |
| `size.play` | At least 72 px | Large Play/Pause control |
| `focus.width` / `focus.offset` | 3 px / 3 px | Visible focus ring and clearance |
| `motion.fast` / `motion.standard` | 120 / 180 ms | Color, shadow and opening transitions |
| `motion.easing` | `cubic-bezier(0.2, 0, 0, 1)` | Short transitions |

On press, the button moves 3 px and its shadow drops from 4 px to 1 px. Allow room for this movement and the focus ring. With reduced motion enabled, keep the button and equalizer still. Use steady visuals without flashing. The equalizer is decorative. The Pause button and its accessible label communicate active playback.

## 5. Component contracts

| Component | Semantic composition | States and behavior |
| --- | --- | --- |
| Primary button | `action.primary.*`, `border.control`, `shadow.color` | Default, hover, pressed, focus and disabled. At least 48 px high, with a label and optional icon. |
| Secondary button | `action.secondary.*`, `border.control` | Same states and dimensions. Use a descriptive label. |
| Play/Pause | `action.play.*`, `border.control` | Target ≥ 72 px. Change the accessible label from “Play” to “Pause”. |
| Delete | `action.destructive.*` | Use a clear icon and label. Keep the same color pair on hover and press, and change the shadow. |
| Filter | Default uses `action.secondary.background.default` and `action.secondary.foreground`. Selected uses `selection.*`. | Use `aria-pressed`, a checkmark when selected, a 2 px border in all states and a 48 px target height. |
| Favorite | `icon.default` outline. Selected uses `favorite.fill` with the same outline. | Use `aria-pressed` and “Add to favorites” or “Remove from favorites”. |
| Search | `input.*` with a visible label above | Default, focused, filled, invalid and disabled. Give the clear control a 48 px target and an accessible name. |
| Playlist card | `background.surface`, `text.primary`, `text.secondary`, `border.strong` | Use `artwork.*` for the editorial area, a solid title panel and one clearly named primary action. |
| Track row | `background.canvas`, `text.primary`, `text.secondary`, `text.muted` | Title 18/24, artist 16/24 and duration 14/20. Keep the menu action separate from the track button. |
| Mini-player | `background.surface`, `border.control`, `text.primary` | Use a solid panel for the title and artist. Give Open player and Pause separate targets. |
| Bottom navigation | `navigation.*` | Icon and label. Underline the active tab in ink and apply `aria-current="page"` to its link. |
| Progress bar | `progress.*`, `border.control` | 8 px track and 20 px thumb, both with 2 px borders. The interactive area is at least 48 px high. |
| Status message | `feedback.{state}.*` | Pair clear text with a distinct icon and an appropriate accessible announcement. |
| Disabled control | `disabled.*` | Opacity 1. Explain the reason nearby when helpful. Tracks that are simply inactive retain their normal styling. |

Give sliders keyboard support and an alternative to dragging, such as “Back 10 seconds” and “Forward 10 seconds”. On the web, prefer `input[type="range"]` with an accessible name, value and human-readable time. Make all controls usable by touch without hover. Filter selection persists. The pressed state lasts only for the current press.

## 6. Screen examples

**Home.** Use `background.canvas`, the display heading “Turn it up.”, genre filters, a featured card and a cover art grid. Group the featured card's title and action on a solid turquoise panel with `text.on-accent`. Place the mini-player above the navigation.

**Playback.** Use `background.feature`, square cover art, and `text.on-accent` for the track title and artist. Use ink for durations and controls. Pair `progress.fill` with `progress.track` and use an inverse treatment for the large Play/Pause button. The ink and turquoise equalizer is decorative. On small screens, shrink the artwork before reducing touch targets and let the page scroll.

**Collection.** Use `background.canvas`, a `heading.lg` title, a labeled search field, filters with selection checkmarks and a track list. Give durations and menus their own space. Include empty (“Your collection starts here”), loading and network error states with a retry action.

Keep navigation consistent between Home and Collection. The full-screen player has a Back button to restore the previous context. Reserve bottom space for the mini-player, navigation and device safe area so they keep content and focus indicators visible.

## 7. Contrast checks

### 7.1 Standard and method

The target is **WCAG 2.2 Level AA**, with a design-system requirement of 4.5:1 for every text size. WCAG 1.4.3 requires 4.5:1 for normal text and 3:1 for large text (24 CSS px at regular weight or approximately 18.67 CSS px in bold). WCAG 1.4.11 requires 3:1 against adjacent colors for the visual information needed to identify controls and their states.

The calculations use the opaque sRGB hex values in this guide and the WCAG relative luminance formula.

```text
c = sRGB_channel / 255
linear_channel = c / 12.92 if c <= 0.04045
                 ((c + 0.055) / 1.055)^2.4 otherwise
L = 0.2126 R + 0.7152 G + 0.0722 B
contrast = (L_lighter + 0.05) / (L_darker + 0.05)
```

Compare unrounded ratios with the thresholds. The tables display two decimal places. Check control borders and fills against their actual adjacent colors. Use a functional control border separately from decorative dividers.

### 7.2 Approved pairs and calculated results

All token identifiers below have the `color.` prefix. The disabled text pair targets 4.5:1 as an internal design choice. WCAG exempts genuinely inactive components from the relevant contrast requirements.

| Use | Foreground | Background | Ratio | Threshold | Result |
| --- | --- | --- | --- | --- | --- |
| Text on neutral backgrounds | `text.primary` | `background.canvas` | 17.17:1 | 4.5:1 | Pass |
| Text on neutral backgrounds | `text.primary` | `background.surface` | 17.87:1 | 4.5:1 | Pass |
| Text on neutral backgrounds | `text.secondary` | `background.canvas` | 8.02:1 | 4.5:1 | Pass |
| Text on neutral backgrounds | `text.secondary` | `background.surface` | 8.34:1 | 4.5:1 | Pass |
| Text on neutral backgrounds | `text.muted` | `background.canvas` | 5.71:1 | 4.5:1 | Pass |
| Text on neutral backgrounds | `text.muted` | `background.surface` | 5.94:1 | 4.5:1 | Pass |
| Text on neutral backgrounds | `text.link` | `background.canvas` | 17.17:1 | 4.5:1 | Pass |
| Text on neutral backgrounds | `text.link` | `background.surface` | 17.87:1 | 4.5:1 | Pass |
| Text on accent colors | `text.on-accent` | `background.feature` | 14.78:1 | 4.5:1 | Pass |
| Text on accent colors | `text.on-accent` | `artwork.background.pop` | 6.54:1 | 4.5:1 | Pass |
| Text on accent colors | `text.on-accent` | `artwork.background.fresh` | 10.03:1 | 4.5:1 | Pass |
| Inverse text | `text.inverse` | `background.inverse` | 17.17:1 | 4.5:1 | Pass |
| Primary action / default | `action.primary.foreground` | `action.primary.background.default` | 14.78:1 | 4.5:1 | Pass |
| Primary action / hover | `action.primary.foreground` | `action.primary.background.hover` | 12.54:1 | 4.5:1 | Pass |
| Primary action / pressed | `action.primary.foreground` | `action.primary.background.pressed` | 10.34:1 | 4.5:1 | Pass |
| Secondary action / default | `action.secondary.foreground` | `action.secondary.background.default` | 17.87:1 | 4.5:1 | Pass |
| Secondary action / hover | `action.secondary.foreground` | `action.secondary.background.hover` | 10.03:1 | 4.5:1 | Pass |
| Secondary action / pressed | `action.secondary.foreground` | `action.secondary.background.pressed` | 7.75:1 | 4.5:1 | Pass |
| Play/Pause | `action.play.foreground` | `action.play.background` | 17.17:1 | 4.5:1 | Pass |
| Delete | `action.destructive.foreground` | `action.destructive.background` | 7.33:1 | 4.5:1 | Pass |
| Selected filter | `selection.foreground` | `selection.background` | 10.03:1 | 4.5:1 | Pass |
| Navigation | `navigation.foreground` | `navigation.background` | 17.17:1 | 4.5:1 | Pass |
| Search | `input.foreground` | `input.background` | 17.87:1 | 4.5:1 | Pass |
| Placeholder | `input.placeholder` | `input.background` | 5.94:1 | 4.5:1 | Pass |
| Error message | `feedback.error.foreground` | `feedback.error.background` | 6.64:1 | 4.5:1 | Pass |
| Error message outer border | `feedback.error.foreground` | `background.canvas` | 7.05:1 | 3:1 | Pass |
| Error message outer border | `feedback.error.foreground` | `background.surface` | 7.33:1 | 3:1 | Pass |
| Success message | `feedback.success.foreground` | `feedback.success.background` | 6.64:1 | 4.5:1 | Pass |
| Success message outer border | `feedback.success.foreground` | `background.canvas` | 6.94:1 | 3:1 | Pass |
| Success message outer border | `feedback.success.foreground` | `background.surface` | 7.22:1 | 3:1 | Pass |
| Warning message | `feedback.warning.foreground` | `feedback.warning.background` | 7.02:1 | 4.5:1 | Pass |
| Warning message outer border | `feedback.warning.foreground` | `background.canvas` | 7.40:1 | 3:1 | Pass |
| Warning message outer border | `feedback.warning.foreground` | `background.surface` | 7.70:1 | 3:1 | Pass |
| Information message | `feedback.info.foreground` | `feedback.info.background` | 7.46:1 | 4.5:1 | Pass |
| Information message outer border | `feedback.info.foreground` | `background.canvas` | 8.02:1 | 3:1 | Pass |
| Information message outer border | `feedback.info.foreground` | `background.surface` | 8.34:1 | 3:1 | Pass |
| Functional icon | `icon.default` | `background.canvas` | 17.17:1 | 3:1 | Pass |
| Control border | `border.control` | `background.canvas` | 17.17:1 | 3:1 | Pass |
| Focus ring | `focus.ring` | `background.canvas` | 17.17:1 | 3:1 | Pass |
| Functional icon | `icon.default` | `background.surface` | 17.87:1 | 3:1 | Pass |
| Control border | `border.control` | `background.surface` | 17.87:1 | 3:1 | Pass |
| Focus ring | `focus.ring` | `background.surface` | 17.87:1 | 3:1 | Pass |
| Functional icon | `icon.default` | `background.feature` | 14.78:1 | 3:1 | Pass |
| Control border | `border.control` | `background.feature` | 14.78:1 | 3:1 | Pass |
| Focus ring | `focus.ring` | `background.feature` | 14.78:1 | 3:1 | Pass |
| Functional icon | `icon.default` | `artwork.background.pop` | 6.54:1 | 3:1 | Pass |
| Control border | `border.control` | `artwork.background.pop` | 6.54:1 | 3:1 | Pass |
| Focus ring | `focus.ring` | `artwork.background.pop` | 6.54:1 | 3:1 | Pass |
| Functional icon | `icon.default` | `artwork.background.fresh` | 10.03:1 | 3:1 | Pass |
| Control border | `border.control` | `artwork.background.fresh` | 10.03:1 | 3:1 | Pass |
| Focus ring | `focus.ring` | `artwork.background.fresh` | 10.03:1 | 3:1 | Pass |
| Functional icon | `icon.default` | `action.primary.background.hover` | 12.54:1 | 3:1 | Pass |
| Control border | `border.control` | `action.primary.background.hover` | 12.54:1 | 3:1 | Pass |
| Focus ring | `focus.ring` | `action.primary.background.hover` | 12.54:1 | 3:1 | Pass |
| Functional icon | `icon.default` | `action.primary.background.pressed` | 10.34:1 | 3:1 | Pass |
| Control border | `border.control` | `action.primary.background.pressed` | 10.34:1 | 3:1 | Pass |
| Focus ring | `focus.ring` | `action.primary.background.pressed` | 10.34:1 | 3:1 | Pass |
| Functional icon | `icon.default` | `action.secondary.background.pressed` | 7.75:1 | 3:1 | Pass |
| Control border | `border.control` | `action.secondary.background.pressed` | 7.75:1 | 3:1 | Pass |
| Focus ring | `focus.ring` | `action.secondary.background.pressed` | 7.75:1 | 3:1 | Pass |
| Invalid field border | `input.border-error` | `input.background` | 7.33:1 | 3:1 | Pass |
| Inverse icon | `icon.inverse` | `background.inverse` | 17.17:1 | 3:1 | Pass |
| Inverse focus ring | `focus.ring-inverse` | `background.inverse` | 14.78:1 | 3:1 | Pass |
| Play button / player background | `action.play.background` | `background.feature` | 14.78:1 | 3:1 | Pass |
| Progress fill / track | `progress.fill` | `progress.track` | 17.17:1 | 3:1 | Pass |
| Track border / player background | `border.control` | `background.feature` | 14.78:1 | 3:1 | Pass |
| Thumb border / track | `border.control` | `progress.track` | 17.17:1 | 3:1 | Pass |
| Thumb fill / progress fill | `progress.thumb` | `progress.fill` | 17.17:1 | 3:1 | Pass |
| Active tab indicator | `navigation.active-indicator` | `navigation.background` | 17.17:1 | 3:1 | Pass |
| Decorative equalizer (reference) | `equalizer.bar` | `equalizer.background` | 10.03:1 | 3:1 | Pass |
| Disabled text (internal target) | `disabled.foreground` | `disabled.background` | 5.02:1 | 4.5:1 | Pass |
| Disabled border (internal target) | `disabled.border` | `background.canvas` | 6.40:1 | 3:1 | Pass |

### 7.3 Color combinations to avoid

These pairs explain the adjustments made to the original palette. Their ratios use the same calculation method.

| Combination | Ratio | Threshold | Use instead |
| --- | --- | --- | --- |
| White on yellow | 1.21:1 | 4.5:1 | Ink text on yellow |
| White on pink | 2.73:1 | 4.5:1 | Ink text on pink |
| White on turquoise | 1.78:1 | 4.5:1 | Ink text on turquoise |
| Secondary text on pink | 3.05:1 | 4.5:1 | `text.on-accent` |
| Muted text on pink | 2.17:1 | 4.5:1 | `text.on-accent` |
| Muted text on turquoise | 3.33:1 | 4.5:1 | `text.on-accent` |
| Pink progress on yellow | 2.26:1 | 3:1 | Ink progress on an ivory track |
| Pink progress on ivory | 2.63:1 | 3:1 | Ink progress on an ivory track |
| Borderless yellow button on ivory | 1.16:1 | 3:1 | Add `border.control` |
| Borderless turquoise button on white | 1.78:1 | 3:1 | Add `border.control` |
| Ink focus ring on ink | 1.00:1 | 3:1 | `focus.ring-inverse` |

### 7.4 Scope of verification

The results cover the listed token pairs on solid surfaces, calculated on November 3, 2026. Screen behavior, font rendering on devices, keyboard paths and screen reader behavior require separate checks in the implemented app.

During implementation, check the following.

- Resize text to 200% and check that it wraps without cutting off important content.
- Check reading order, accessible names, the slider, favorites, filters and navigation.
- Test focus on light and inverse backgrounds. Check that the mini-player and navigation leave the focus indicator visible.
- Check 48 × 48 px targets under the product rule. WCAG 2.5.8 AA sets a minimum of 24 × 24 CSS px, subject to its exceptions. The larger product target gives users more room.
- Handle patterns, cover art and images of text according to their role. Use real text for titles and controls.
- Communicate loading, error and disabled states with cues beyond color.
- Check reduced motion and platform accessibility settings.

## 8. CSS token definitions

Copy this standalone block into the product theme. Load the fonts separately using the paths in your project. Keep `--ref-*` properties within the theme and use `--color-*`, `--font-*`, `--space-*` and other semantic properties in components.

```css
:root {
  --ref-color-ivory: #FFFAF0;
  --ref-color-white: #FFFFFF;
  --ref-color-ink: #191525;
  --ref-color-yellow-500: #FFED00;
  --ref-color-yellow-600: #F0DA00;
  --ref-color-yellow-700: #DDC600;
  --ref-color-pink-500: #F66CAF;
  --ref-color-teal-500: #48D6CE;
  --ref-color-teal-600: #36BDB5;
  --ref-color-neutral-700: #514B5E;
  --ref-color-neutral-600: #686171;
  --ref-color-neutral-300: #D7D2DD;
  --ref-color-neutral-200: #E3DEE5;
  --ref-color-neutral-disabled: #61596C;
  --ref-color-error-700: #A61D3D;
  --ref-color-error-050: #FFF0F4;
  --ref-color-success-700: #12634A;
  --ref-color-success-050: #EAF9F1;
  --ref-color-warning-800: #7A4700;
  --ref-color-warning-050: #FFF4D6;
  --ref-color-info-700: #2446A8;
  --ref-color-info-050: #EEF2FF;

  --color-background-canvas: var(--ref-color-ivory);
  --color-background-surface: var(--ref-color-white);
  --color-background-feature: var(--ref-color-yellow-500);
  --color-background-inverse: var(--ref-color-ink);
  --color-text-primary: var(--ref-color-ink);
  --color-text-secondary: var(--ref-color-neutral-700);
  --color-text-muted: var(--ref-color-neutral-600);
  --color-text-on-accent: var(--ref-color-ink);
  --color-text-inverse: var(--ref-color-ivory);
  --color-text-link: var(--ref-color-ink);
  --color-icon-default: var(--ref-color-ink);
  --color-icon-inverse: var(--ref-color-ivory);
  --color-border-strong: var(--ref-color-ink);
  --color-border-control: var(--ref-color-ink);
  --color-border-subtle: var(--ref-color-neutral-300);
  --color-focus-ring: var(--ref-color-ink);
  --color-focus-ring-inverse: var(--ref-color-yellow-500);
  --color-focus-gap: var(--ref-color-ivory);
  --color-focus-gap-inverse: var(--ref-color-ink);
  --color-action-primary-background-default: var(--ref-color-yellow-500);
  --color-action-primary-background-hover: var(--ref-color-yellow-600);
  --color-action-primary-background-pressed: var(--ref-color-yellow-700);
  --color-action-primary-foreground: var(--ref-color-ink);
  --color-action-secondary-background-default: var(--ref-color-white);
  --color-action-secondary-background-hover: var(--ref-color-teal-500);
  --color-action-secondary-background-pressed: var(--ref-color-teal-600);
  --color-action-secondary-foreground: var(--ref-color-ink);
  --color-action-play-background: var(--ref-color-ink);
  --color-action-play-foreground: var(--ref-color-ivory);
  --color-action-destructive-background: var(--ref-color-error-700);
  --color-action-destructive-foreground: var(--ref-color-white);
  --color-selection-background: var(--ref-color-teal-500);
  --color-selection-foreground: var(--ref-color-ink);
  --color-favorite-fill: var(--ref-color-pink-500);
  --color-navigation-background: var(--ref-color-ivory);
  --color-navigation-foreground: var(--ref-color-ink);
  --color-navigation-active-indicator: var(--ref-color-ink);
  --color-progress-track: var(--ref-color-ivory);
  --color-progress-fill: var(--ref-color-ink);
  --color-progress-thumb: var(--ref-color-ivory);
  --color-equalizer-background: var(--ref-color-ink);
  --color-equalizer-bar: var(--ref-color-teal-500);
  --color-input-background: var(--ref-color-white);
  --color-input-foreground: var(--ref-color-ink);
  --color-input-placeholder: var(--ref-color-neutral-600);
  --color-input-border: var(--ref-color-ink);
  --color-input-border-error: var(--ref-color-error-700);
  --color-disabled-background: var(--ref-color-neutral-200);
  --color-disabled-foreground: var(--ref-color-neutral-disabled);
  --color-disabled-border: var(--ref-color-neutral-disabled);
  --color-feedback-error-background: var(--ref-color-error-050);
  --color-feedback-error-foreground: var(--ref-color-error-700);
  --color-feedback-success-background: var(--ref-color-success-050);
  --color-feedback-success-foreground: var(--ref-color-success-700);
  --color-feedback-warning-background: var(--ref-color-warning-050);
  --color-feedback-warning-foreground: var(--ref-color-warning-800);
  --color-feedback-info-background: var(--ref-color-info-050);
  --color-feedback-info-foreground: var(--ref-color-info-700);
  --color-artwork-background-energy: var(--ref-color-yellow-500);
  --color-artwork-background-pop: var(--ref-color-pink-500);
  --color-artwork-background-fresh: var(--ref-color-teal-500);
  --color-artwork-stroke: var(--ref-color-ink);
  --color-artwork-grid: var(--ref-color-ink);
  --color-shadow-color: var(--ref-color-ink);

  --font-family-ui: "Archivo", system-ui, sans-serif;
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-label: 600;
  --font-weight-bold: 700;
  --font-weight-heading: 800;
  --font-weight-display: 900;
  --font-size-display: 2.5rem;
  --font-line-display: 1.1;
  --font-size-heading-lg: 1.75rem;
  --font-line-heading-lg: 1.214286;
  --font-size-heading-md: 1.375rem;
  --font-line-heading-md: 1.272727;
  --font-size-title: 1.125rem;
  --font-line-title: 1.333333;
  --font-size-body: 1rem;
  --font-line-body: 1.5;
  --font-size-label: 1rem;
  --font-line-label: 1.25;
  --font-size-caption: 0.875rem;
  --font-line-caption: 1.428571;
  --font-size-navigation: 0.75rem;
  --font-line-navigation: 1.333333;
  --font-tracking-display: -0.02em;
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;
  --space-7: 2rem;
  --space-8: 2.5rem;
  --layout-gutter: var(--space-5);
  --layout-section-gap: var(--space-6);
  --radius-card: 0.75rem;
  --radius-panel: 1.25rem;
  --radius-pill: 999px;
  --border-width-control: 2px;
  --border-width-display: 3px;
  --shadow-card: 4px 4px 0 var(--color-shadow-color);
  --shadow-pressed: 1px 1px 0 var(--color-shadow-color);
  --size-touch-target: 3rem;
  --size-icon: 1.5rem;
  --size-play: 4.5rem;
  --focus-width: 3px;
  --focus-offset: 3px;
  --motion-fast: 120ms;
  --motion-standard: 180ms;
  --motion-easing: cubic-bezier(0.2, 0, 0, 1);
}
```

### 8.1 Using tokens in a component

```css
body {
  margin: 0;
  background: var(--color-background-canvas);
  color: var(--color-text-primary);
  font-family: var(--font-family-ui);
  font-size: var(--font-size-body);
  line-height: var(--font-line-body);
  font-synthesis: none;
}

.display-title {
  font-size: var(--font-size-display);
  line-height: var(--font-line-display);
  font-weight: var(--font-weight-display);
  font-style: italic;
  letter-spacing: var(--font-tracking-display);
}

.button-primary {
  box-sizing: border-box;
  min-inline-size: var(--size-touch-target);
  min-block-size: var(--size-touch-target);
  padding: var(--space-3) var(--space-5);
  font: inherit;
  font-size: var(--font-size-label);
  line-height: var(--font-line-label);
  font-weight: var(--font-weight-label);
  color: var(--color-action-primary-foreground);
  background: var(--color-action-primary-background-default);
  border: var(--border-width-control) solid var(--color-border-control);
  border-radius: var(--radius-pill);
  box-shadow: var(--shadow-card);
  cursor: pointer;
  transition: background-color var(--motion-fast) var(--motion-easing),
              box-shadow var(--motion-fast) var(--motion-easing),
              transform var(--motion-fast) var(--motion-easing);
}

@media (hover: hover) {
  .button-primary:hover:not(:disabled):not([aria-disabled="true"]) {
    background: var(--color-action-primary-background-hover);
  }
}

.button-primary:active:not(:disabled):not([aria-disabled="true"]) {
  background: var(--color-action-primary-background-pressed);
  transform: translate(3px, 3px);
  box-shadow: var(--shadow-pressed);
}

/* Apply .focusable to each custom control or link. */
.focusable:focus-visible {
  outline: var(--focus-width) solid var(--color-focus-ring);
  outline-offset: var(--focus-offset);
  box-shadow: 0 0 0 var(--focus-offset) var(--color-focus-gap);
}

/* Apply this attribute to the ink-colored container. */
[data-surface="inverse"] .focusable:focus-visible {
  outline-color: var(--color-focus-ring-inverse);
  box-shadow: 0 0 0 var(--focus-offset) var(--color-focus-gap-inverse);
}

.button-primary:disabled,
.button-primary[aria-disabled="true"] {
  color: var(--color-disabled-foreground);
  background: var(--color-disabled-background);
  border-color: var(--color-disabled-border);
  opacity: 1;
  box-shadow: none;
  cursor: default;
}

/* When using aria-disabled, also prevent activation in application code. */
@media (prefers-reduced-motion: reduce) {
  .button-primary { transition: none; }
  .button-primary:active { transform: none; }
  .equalizer-bar { animation: none; }
}

@media (max-width: 360px) {
  :root { --layout-gutter: var(--space-4); }
}
```

The focus ring temporarily takes the place of the decorative shadow. Leave at least 6 px of clearance and prevent ancestor containers from clipping it. Use a yellow ring with an ink gap on inverse surfaces, and an ink ring with an ivory gap on light surfaces.

## 9. Reproducing the contrast checks

Save the script beside `design.md` and run it with Python 3. It needs no dependencies. It reads the values from the CSS block and the pairs from section 7.2, resolves aliases and compares unrounded ratios with the thresholds. After changing tokens, recalculate the displayed ratios. The script also checks that the displayed values match the current tokens.

```python
from pathlib import Path
import re

text = Path("design.md").read_text(encoding="utf-8")
css = re.search(r"```css\n(.*?)```", text, re.S).group(1)
values = dict(re.findall(r"(--[\w-]+):\s*([^;]+);", css))

def resolve(key):
    seen = set()
    while True:
        if key in seen:
            raise ValueError("Circular alias for " + key)
        seen.add(key)
        value = values[key].strip()
        alias = re.fullmatch(r"var\((--[\w-]+)\)", value)
        if not alias:
            return value
        key = alias.group(1)

def luminance(h):
    channels = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    linear = [c / 12.92 if c <= 0.04045 else
              ((c + 0.055) / 1.055) ** 2.4 for c in channels]
    return sum(c * w for c, w in zip(linear, (0.2126, 0.7152, 0.0722)))

def contrast(a, b):
    low, high = sorted((luminance(a), luminance(b)))
    return (high + 0.05) / (low + 0.05)

section = text.split("### 7.2 ", 1)[1].split("### 7.3 ", 1)[0]
rows = re.findall(
    r"^\| [^|]+ \| `([^`]+)` \| `([^`]+)` \| ([0-9.]+):1 \| ([0-9.]+):1 \| Pass \|$",
    section, re.M,
)
if not rows:
    raise SystemExit("No contrast pairs found")
errors = []
for foreground, background, displayed, threshold in rows:
    fg = resolve("--color-" + foreground.replace(".", "-"))
    bg = resolve("--color-" + background.replace(".", "-"))
    result = contrast(fg, bg)
    if result < float(threshold):
        errors.append(f"FAIL {foreground} / {background}: {result:.6f}")
    if f"{result:.2f}" != displayed:
        errors.append(f"Update the ratio for {foreground} / {background}")
print(f"{len(rows)} pairs checked, {len(errors)} issues.")
if errors:
    raise SystemExit("\n".join(errors))
```

## 10. Sources

Accessed November 3, 2026.

- [Archivo, official Omnibus-Type repository](https://github.com/Omnibus-Type/Archivo) and [SIL OFL 1.1 license](https://github.com/Omnibus-Type/Archivo/blob/master/OFL.txt).
- [W3C, WCAG 2.2 (standard)](https://www.w3.org/TR/WCAG22/).
- [W3C, Understanding 1.4.3 — Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
- [W3C, Understanding 1.4.11 — Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).
- [W3C, Understanding 2.4.7 — Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html).
- [W3C, Understanding 2.5.8 — Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html).
