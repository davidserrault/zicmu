// Zicmu's local, code-drawn icon set. Icons inherit their control's text color.
// The enclosing control supplies its accessible name; these vectors are decorative.
const ZICMU_ICON_SHAPES = Object.freeze({
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
  find: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  folder: '<path d="M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7Z"/>',
  folder_open: '<path d="M3 9V5a1 1 0 0 1 1-1h5l2 3h8a1 1 0 0 1 1 1v2M3 10h18l-3 10H3V10Z"/>',
  folder_add: '<path d="M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7Z"/><path d="M9 13h6m-3-3v6"/>',
  folder_refresh: '<path d="M3 8V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v3M3 8v11a1 1 0 0 0 1 1h5m12-7a5 5 0 1 0 0 6m0-6v4h-4"/>',
  file_doc: '<path d="M14 3H5a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9l-6-6Zm0 0v6h6M10 17v-5l5-1v5"/><ellipse cx="8.5" cy="17" rx="1.5" ry="1"/><ellipse cx="13.5" cy="16" rx="1.5" ry="1"/>',
  music: '<path d="M9 18V5l11-2v13M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="16" rx="3" ry="2"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  collection: '<path d="M7 3h14v17H7V3ZM3 7v15h14M12 14V8l5-1v6"/><ellipse cx="10.5" cy="14" rx="1.5" ry="1"/><ellipse cx="15.5" cy="13" rx="1.5" ry="1"/>',
  playlist: '<path d="M3 5h12M3 10h12M3 15h7M17 18V8l5-1v9"/><ellipse cx="14.5" cy="18" rx="2.5" ry="2"/><ellipse cx="19.5" cy="16" rx="2.5" ry="2"/>',
  album: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1"/>',
  disc: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M6 9a7 7 0 0 1 3-3m6 12a7 7 0 0 0 3-3"/>',
  media_play: '<path d="m8 4 13 8-13 8Z" fill="currentColor" stroke-linejoin="round"/>',
  media_pause: '<path d="M7 4h3v16H7zm7 0h3v16h-3Z" fill="currentColor"/>',
  reach_the_start: '<path d="M5 4v16m14-16L8 12l11 8Z"/>',
  reach_the_end: '<path d="M19 4v16M5 4l11 8-11 8Z"/>',
  more: '<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
  cogwheel: '<path d="m10 3-.6 2.2-2 .9L5.3 5.4 3.5 8.6l1.6 1.6v2.4l-1.6 1.6 1.8 3.2 2.1-.7 2 .9.6 2.4h4l.6-2.4 2-.9 2.1.7 1.8-3.2-1.6-1.6v-2.4l1.6-1.6-1.8-3.2-2.1.7-2-.9L14 3Z"/><circle cx="12" cy="11.5" r="3"/>',
  add: '<path d="M12 4v16M4 12h16"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  check_circle: '<circle cx="12" cy="12" r="9"/><path d="m7 12 3 3 7-7"/>',
  chevron_left: '<path d="m15 4-8 8 8 8"/>',
  chevron_right: '<path d="m9 4 8 8-8 8"/>',
  chevron_down: '<path d="m4 8 8 8 8-8"/>',
  chevron_up: '<path d="m4 16 8-8 8 8"/>',
  arrow_left: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  arrow_right: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  arrow_up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  arrow_down: '<path d="M12 4v16m-7-7 7 7 7-7"/>',
  arrow_up_arrow_down: '<path d="M8 20V4m-4 4 4-4 4 4m4-4v16m-4-4 4 4 4-4"/>',
  exchange: '<path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c1.5 0 2.8-1.2 4-3m4-6c1.2-1.8 2.5-3 4-3h3m-4-4 4 4-4 4"/>',
  repeat: '<path d="m17 2 4 4-4 4M3 11V8a2 2 0 0 1 2-2h16M7 22l-4-4 4-4m14-3v5a2 2 0 0 1-2 2H3"/>',
  refresh: '<path d="M20 10a8 8 0 0 0-14-5L3 8m0-5v5h5M4 14a8 8 0 0 0 14 5l3-3m0 5v-5h-5"/>',
  filter: '<path d="M3 4h18l-7 8v7l-4 2v-9L3 4Z"/>',
  information: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.01"/>',
  alert: '<path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v5m0 3v.01"/>',
  edit: '<path d="m16 3 5 5-12 12-6 1 1-6L16 3Zm-2 2 5 5"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
  delete: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
  drag: '<path d="M4 8h16M4 16h16"/>',
  heart: '<path d="M12 21 3.5 12.5a5.3 5.3 0 0 1 7.5-7.5l1 1 1-1a5.3 5.3 0 0 1 7.5 7.5L12 21Z"/>',
  heart_active: '<path d="M12 21 3.5 12.5a5.3 5.3 0 0 1 7.5-7.5l1 1 1-1a5.3 5.3 0 0 1 7.5 7.5L12 21Z" fill="currentColor"/>',
  thumb_up: '<path d="M7 10H3v11h4V10Zm0 10h11a2 2 0 0 0 2-1.6l1.5-7A2 2 0 0 0 19.5 9H14l1-4a3 3 0 0 0-3-3l-5 8v10Z"/>',
  thumb_down: '<g transform="rotate(180 12 12)"><path d="M7 10H3v11h4V10Zm0 10h11a2 2 0 0 0 2-1.6l1.5-7A2 2 0 0 0 19.5 9H14l1-4a3 3 0 0 0-3-3l-5 8v10Z"/></g>',
  download: '<path d="M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
  moon: '<path d="M20.5 13.5A8.5 8.5 0 0 1 10.5 3a9 9 0 1 0 10 10.5Z"/>',
  volume: '<path d="m11 4-6 5H2v6h3l6 5V4Zm4 4a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  equalizer: '<path d="M3 10v10m6-16v16m6-12v12m6-15v15"/>'
});

const ZICMU_ICON_ALIASES = Object.freeze({
  search:'find', settings:'cogwheel', play:'media_play', pause:'media_pause',
  previous:'reach_the_start', next:'reach_the_end', shuffle:'exchange',
  back:'chevron_left', file:'file_doc', albums:'album', folders:'folder',
  playlists:'playlist', sort:'arrow_up_arrow_down', menu:'list',
  thumbs_up:'thumb_up', thumbs_down:'thumb_down', warning:'alert'
});

function icon(name, extra='') {
  const key = ZICMU_ICON_ALIASES[name] || name;
  const shape = ZICMU_ICON_SHAPES[key] || ZICMU_ICON_SHAPES.file_doc;
  const classes = ('zicmu-icon '+String(extra)).trim().replace(/[&"<>]/g, value=>({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;'}[value]));
  return `<svg class="${classes}" data-icon="${key}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${shape}</svg>`;
}
