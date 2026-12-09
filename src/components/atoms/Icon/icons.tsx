import * as React from "react";

/**
 * SVG icon library.
 *
 * Rules:
 *   - 24×24 viewBox, stroke based, 2px stroke, round caps/joins.
 *   - stroke="currentColor" so the tint flows from the parent's text color.
 *   - fill="none" everywhere except the Apple logo and the Sparkle, which
 *     are solid shapes by design (they mirror the live site).
 *
 * Add a new icon by (a) writing the SVG children here under a new key and
 * (b) adding its name to IconName in Icon.tsx.
 */

export const ICONS = {
  // ---------- Navigation / chrome ----------
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </>
  ),
  moon: <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />,
  "chevron-right": <path d="M9 6l6 6-6 6" />,
  "chevron-left": <path d="M15 6l-6 6 6 6" />,
  "chevron-down": <path d="M6 9l6 6 6-6" />,
  "arrow-right": <path d="M5 12h14M13 6l6 6-6 6" />,
  "arrow-up-right": <path d="M7 17L17 7M9 7h8v8" />,
  "arrow-down-right": <path d="M7 7l10 10M17 9v8H9" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 12l4 4L19 7" />,

  // ---------- Actions ----------
  play: <path d="M8 5l12 7-12 7V5z" fill="currentColor" stroke="none" />,
  pause: <path d="M8 5v14M16 5v14" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </>
  ),
  bell: (
    <>
      <path d="M6 8a6 6 0 1 1 12 0c0 7 3 7 3 10H3c0-3 3-3 3-10z" />
      <path d="M10 21a2 2 0 0 0 4 0" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),

  // ---------- Content / semantic ----------
  book: <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />,
  "book-open": (
    <>
      <path d="M2 4h7a3 3 0 0 1 3 3v13" />
      <path d="M22 4h-7a3 3 0 0 0-3 3v13" />
    </>
  ),
  lightbulb: (
    <>
      {/* AppIcons.hint, ported verbatim from the iOS theme. */}
      <path d="M9.988 16.582C7.644 15.593 6 13.272 6 10.561C6 6.484 9.722 3.284 13.943 4.139C16.443 4.651 18.465 6.661 18.986 9.161C19.664 12.427 17.887 15.437 15.154 16.592L15.151 17.88C15.149 18.708 14.478 19.378 13.65 19.378H11.486C10.655 19.378 9.982 18.703 9.984 17.873L9.988 16.582Z" />
      <path d="M11.283 21.137H13.859" />
      <path d="M15.711 15.731H12.711" />
    </>
  ),
  flame: (
    <path d="M12 2s4 4 4 9a4 4 0 0 1-8 0c0-2 1-3 1-4 0 2 1 3 3 3 0-3-2-4-2-8 1 0 2 0 2 0z" />
  ),
  dumbbell: (
    <>
      <path d="M6 7v10M3 9v6M18 7v10M21 9v6" />
      <path d="M6 12h12" />
    </>
  ),
  headphones: (
    <>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <path d="M4 14v3a2 2 0 0 0 2 2h1v-7H6a2 2 0 0 0-2 2z" />
      <path d="M20 14v3a2 2 0 0 1-2 2h-1v-7h1a2 2 0 0 1 2 2z" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="3" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0" />
      <path d="M12 18v3M8 21h8" />
    </>
  ),

  // ---------- Workout chip glyphs (mirror the live Your-Workout row) ----------
  "chip-words": (
    <>
      {/* A-book: open book spine with a bold "A" in the center. */}
      <path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5z" />
      <path d="M12 3v18" />
      <path d="M9 14l1.5-5h3L15 14" stroke="currentColor" strokeWidth="2" />
      <path d="M9.6 12.5h4.8" />
    </>
  ),
  "chip-grammar": (
    <>
      {/* Paradigm: three stacked rows representing a conjugation table. */}
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M4 10h16M4 14h16" />
      <path d="M10 4v16" />
    </>
  ),
  "chip-sentence": (
    <>
      {/* Formula: 3 aligned dash-groups, subject · verb · object. */}
      <path d="M4 8h5M11 8h4M17 8h3" />
      <path d="M4 12h3M9 12h7M18 12h2" />
      <path d="M4 16h6M12 16h3M17 16h3" />
    </>
  ),
  "chip-reading": (
    <>
      {/* Open-book pages. */}
      <path d="M2 5s3-1.5 10-1.5V20S5 18.5 2 20V5z" />
      <path d="M22 5s-3-1.5-10-1.5V20s7-1.5 10 0V5z" />
    </>
  ),
  "chip-story": (
    <>
      {/* Chat bubble with ellipsis. */}
      <path d="M21 15a2 2 0 0 1-2 2H9l-4 4v-4H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <circle cx="9" cy="10" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="12" cy="10" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="15" cy="10" r="0.8" fill="currentColor" stroke="none" />
    </>
  ),
  "chip-pronunciation": (
    <>
      {/* Waveform bars. */}
      <path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" />
    </>
  ),

  // ---------- Dictionary surface ----------
  speaker: (
    <>
      <path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor" stroke="none" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </>
  ),
  bookmark: (
    <path d="M6 3h12v18l-6-4-6 4V3z" />
  ),
  "bookmark-plus": (
    <>
      <path d="M6 3h12v18l-6-4-6 4V3z" />
      <path d="M12 8v6M9 11h6" />
    </>
  ),
  flag: (
    <>
      <path d="M4 22V4" />
      <path d="M4 4h12l-2 4 2 4H4" />
    </>
  ),

  // ---------- Status / feedback ----------
  "thumbs-up": (
    <path d="M7 10v11H4V10h3zm3 0l3-7a2 2 0 0 1 2 2v5h5a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 1h-8V10z" />
  ),
  "thumbs-down": (
    <path d="M7 14V3h-3v11h3zm3 0l3 7a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2l-2-7a2 2 0 0 0-2-1h-8v10z" />
  ),

  // ---------- Brand / decorative ----------
  apple: (
    <path
      d="M17.6 13.1c0-2.8 2.3-4.2 2.4-4.2-1.3-1.9-3.4-2.2-4.1-2.2-1.7-.2-3.4 1-4.3 1-.9 0-2.3-1-3.8-1-2 .1-3.8 1.2-4.8 3-2.1 3.6-.5 8.9 1.5 11.9 1 1.4 2.1 3 3.6 2.9 1.5-.1 2-.9 3.8-.9s2.2.9 3.8.9c1.6 0 2.6-1.4 3.5-2.9.6-1 1.3-2.3 1.6-3.7-.1 0-3.2-1.2-3.2-4.8zm-2.9-8.9c.8-1 1.4-2.3 1.3-3.7-1.2.1-2.7.8-3.5 1.8-.8.8-1.5 2.2-1.3 3.5 1.4.1 2.7-.7 3.5-1.6z"
      fill="currentColor"
      stroke="none"
    />
  ),
  sparkle: (
    // 4-point sparkle star, centered in the 24x24 viewBox so it renders
    // at any size. Fill-based so parent `text-{color}` drives the tint.
    <path
      d="M12 2 L13.6 10.4 L22 12 L13.6 13.6 L12 22 L10.4 13.6 L2 12 L10.4 10.4 Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </>
  ),
  send: <path d="M22 2L2 11l9 2 2 9L22 2z" />,
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-5M12 8h.01" />
    </>
  ),
} as const;

export type IconName = keyof typeof ICONS;
