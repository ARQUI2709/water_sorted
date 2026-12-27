// ============================================
// ICONS — single SVG icon set (24×24, stroke = currentColor)
// ============================================
// Use <Icon name="…" size color />. Never use emoji in the UI: they render
// differently (or not at all) depending on the device's fonts.

import React from 'react';

const solid = { fill: 'currentColor', stroke: 'none' };
const STAR = 'M12 2.6l2.9 5.9 6.5.95-4.7 4.6 1.1 6.45L12 17.45 6.2 20.5l1.1-6.45-4.7-4.6 6.5-.95z';

const ICONS = {
  // --- Navigation ---
  home:     <><path d="M3.5 11.5L12 4l8.5 7.5" /><path d="M6 10v9.5h12V10" /><path d="M10 19.5v-5h4v5" /></>,
  map:      <><path d="M3.5 6.5l5.5-2.5 6 2.5 5.5-2.5v13.5L15 20l-6-2.5L3.5 20z" /><path d="M9 4v13.5M15 6.5V20" /></>,
  trophy:   <><path d="M7.5 4h9v6a4.5 4.5 0 01-9 0z" /><path d="M7.5 5.5H4V7a3.5 3.5 0 003.7 3.5M16.5 5.5H20V7a3.5 3.5 0 01-3.7 3.5" /><path d="M12 14.5V18M8.5 20.5h7M9.5 18h5v2.5h-5z" /></>,
  gear:     <><circle cx="12" cy="12" r="9" strokeWidth="3.4" strokeDasharray="3.534 3.534" strokeDashoffset="1.767" strokeLinecap="butt" /><circle cx="12" cy="12" r="6.6" /><circle cx="12" cy="12" r="2.4" /></>,
  modes:    <><path d="M8 7h8a5.5 5.5 0 015.4 6.6l-.6 2.8a2.4 2.4 0 01-4.2 1L15 15.5H9l-1.6 1.9a2.4 2.4 0 01-4.2-1l-.6-2.8A5.5 5.5 0 018 7z" /><path d="M8.5 9.8v3.4M6.8 11.5h3.4" /><circle cx="15" cy="12.6" r=".6" /><circle cx="17.4" cy="10.4" r=".6" /></>,
  close:    <path d="M6 6l12 12M18 6L6 18" />,
  chevron:  <path d="M9 5.5l6.5 6.5L9 18.5" />,
  chevronDown: <path d="M5.5 9l6.5 6.5L18.5 9" />,
  arrow:    <path d="M4.5 12h15M13.5 6l6 6-6 6" />,

  // --- Actions ---
  undo:     <><path d="M8.5 4.5L4.5 8.5l4 4" /><path d="M4.5 8.5h10a5.3 5.3 0 010 10.6H8.5" /></>,
  hint:     <><path d="M12 3a6 6 0 00-3.7 10.7c.8.7 1.2 1.4 1.2 2.3h5c0-.9.4-1.6 1.2-2.3A6 6 0 0012 3z" /><path d="M9.7 18.7h4.6M10.7 21h2.6" /></>,
  pending:  <g {...solid}><circle cx="6" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="18" cy="12" r="2" /></g>,
  retry:    <><path d="M19 12a7 7 0 11-2.3-5.2" /><path d="M17.2 2.8v4.4h-4.4" /></>,
  skip:     <path d="M6 5l6.5 7L6 19M12.5 5l6.5 7-6.5 7" />,
  addBottle: <><path d="M9 3h6M9.3 3v3.2L6 9.5v10A1.5 1.5 0 007.5 21h9a1.5 1.5 0 001.5-1.5v-10l-3.3-3.3V3" /><path d="M12 12v5M9.5 14.5h5" /></>,

  // --- Status ---
  bottle:   <><path d="M9 3h6M9.3 3v3.2L6 9.5v10A1.5 1.5 0 007.5 21h9a1.5 1.5 0 001.5-1.5v-10l-3.3-3.3V3" /><path d="M6 13h12" /></>,
  star:     <path d={STAR} {...solid} />,
  flame:    <path d="M12.5 2c.6 3.6 5.8 6 5.8 11.6a6.3 6.3 0 01-12.6 0c0-2.4 1.1-4.1 2.5-5.4.2 1.7.9 2.6 1.8 3C9.6 7.8 10.4 4.6 12.5 2z" {...solid} />,
  lock:     <><rect x="5" y="10.5" width="14" height="10" rx="2.2" {...solid} /><path d="M8 10.5V7.8a4 4 0 018 0v2.7" /></>,
  check:    <path d="M5 12.8l4.7 4.7L19.5 7" strokeWidth="3.2" />,
  clock:    <><circle cx="12" cy="13.2" r="7.6" /><path d="M12 9v4.2l2.7 1.8M9.7 2.5h4.6" /></>,
  sound:    <><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" /><path d="M15.5 9a4.2 4.2 0 010 6M18 6.5a7.8 7.8 0 010 11" /></>,
  muted:    <><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" /><path d="M16 9.5l5 5M21 9.5l-5 5" /></>,
  palette:  <><path d="M12 3.5a8.5 8.5 0 100 17c1.5 0 2-1 1.6-2.1-.6-1.6.3-2.9 2-2.9H18c1.5 0 2.5-1.2 2.5-3 0-5-3.8-9-8.5-9z" /><circle cx="7.8" cy="11.5" r=".8" /><circle cx="11" cy="7.7" r=".8" /><circle cx="15.6" cy="8.7" r=".8" /></>,
  help:     <><circle cx="12" cy="12" r="8.8" /><path d="M9.5 9.5a2.6 2.6 0 115 .8c-.5 1.2-2.5 1.5-2.5 3.2" /><path d="M12 16.8v.1" strokeWidth="2.6" /></>,

  // --- Game modes ---
  moves:    <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.3" /><circle cx="12" cy="12" r="1" {...solid} /></>,
  zen:      <><path d="M12 19.5c-3.3-2.3-4.5-5-4.5-7.6 0-2.9 1.9-5.5 4.5-7.4 2.6 1.9 4.5 4.5 4.5 7.4 0 2.6-1.2 5.3-4.5 7.6z" /><path d="M7.6 10.6c-1.7-.7-3.3-.9-5.1-.7.3 5.6 3.9 9.3 9.5 9.6 5.6-.3 9.2-4 9.5-9.6-1.8-.2-3.4 0-5.1.7" /></>,
  calendar: <><rect x="4" y="5.5" width="16" height="15" rx="2.5" /><path d="M4 10.5h16M8.5 3v4M15.5 3v4" /><path d="M9 15.5l2.2 2 3.8-4" /></>,

  // --- Backgrounds ---
  planet:   <><circle cx="12" cy="12" r="5.2" /><path d="M16.5 8.7c3-.7 5-.6 5.3.3.5 1.5-3.5 4.2-8.9 6S2.7 16.9 2.2 15.4c-.3-.9 1.3-2.3 4-3.7" /></>,
  tree:     <><path d="M12 3L6.5 10H9l-4.5 6.5h15L15 10h2.5z" /><path d="M12 16.5V21" /></>,
  volcano:  <><path d="M2.5 20.5L9 10h6l6.5 10.5z" /><path d="M9 10c.5 2 1.5 2.5 2 1.5s1.5 3 2.3 1.5S14.7 11.5 15 10M12 7V3M8.5 6.5l-1.3-2M15.5 6.5l1.3-2" /></>,
  square:   <rect x="4.5" y="4.5" width="15" height="15" rx="3" />,
  waves:    <path d="M2.5 8c2.4-2.5 4.7-2.5 7.1 0s4.7 2.5 7.1 0 3-1.9 4.8-1.2M2.5 13c2.4-2.5 4.7-2.5 7.1 0s4.7 2.5 7.1 0 3-1.9 4.8-1.2M2.5 18c2.4-2.5 4.7-2.5 7.1 0s4.7 2.5 7.1 0 3-1.9 4.8-1.2" />,
  sparkles: <g {...solid}><path d="M10 4l1.9 5.6L17.5 11.5l-5.6 1.9L10 19l-1.9-5.6L2.5 11.5l5.6-1.9z" /><path d="M18.5 2.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6L15 6l2.6-.9zM18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" /></g>,

  // --- Achievements ---
  bolt:     <path d="M13.5 2.5L5 13.5h6l-1 8 8.5-11h-6z" {...solid} />,
  chart:    <><path d="M3.5 17.5l6-6 4 4 7-8" /><path d="M15.5 7.5h5v5" /></>,
  rocket:   <><path d="M12 2.5c3.5 2.5 4.8 6 4.3 11.5H7.7C7.2 8.5 8.5 5 12 2.5z" /><circle cx="12" cy="9" r="1.7" /><path d="M7.7 11L4.5 14.5V18l3.8-2M16.3 11l3.2 3.5V18l-3.8-2M10.5 17.5L12 21.5l1.5-4" /></>,
  crown:    <path d="M3.5 7.5l4.5 4 4-6.5 4 6.5 4.5-4-1.7 11H5.2z" />,
  dumbbell: <path d="M8 12h8M6 7v10M3 9.5v5M18 7v10M21 9.5v5" strokeWidth="2.6" />,
  medal:    <><circle cx="12" cy="15" r="5.5" /><path d="M9 10.2L5.5 3h4L12 8l2.5-5h4L15 10.2" /><circle cx="12" cy="15" r="1.5" {...solid} /></>,
};

export function Icon({ name, size = 18, color, style, strokeWidth = 2 }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: 'inline-block', flexShrink: 0, color, ...style }}
    >
      {ICONS[name]}
    </svg>
  );
}

// Row of three stars, `count` of them lit
export function StarRow({ count, size = 12, gap = 1, on, off = 'rgba(255,255,255,0.22)' }) {
  return (
    <span role="img" aria-label={`${count} of 3 stars`} style={{ display: 'inline-flex', gap, verticalAlign: 'middle' }}>
      {[1, 2, 3].map(i => <Icon key={i} name="star" size={size} color={i <= count ? on : off} />)}
    </span>
  );
}
