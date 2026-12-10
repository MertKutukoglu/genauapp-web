/**
 * Small flag SVGs used by the LanguagePicker and anywhere else
 * that needs a per-locale glyph. Kept in their own file so the
 * picker component stays focused on behavior and the flags can
 * be reused without pulling the full picker. Both rendered on a
 * 60x40 viewBox at render-size via className, rounded corners,
 * 0.5px hairline shadow so they read as physical flags over any
 * surface. Not heraldically strict at 16-20px display size.
 */

import * as React from "react";
import { clsx } from "@/lib/utils/clsx";

/** Turkish flag, simplified crescent + 5-point star on red. */
export function FlagTr({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 60 40"
      className={clsx("inline-block shrink-0 rounded-[2px]", className)}
      style={{
        boxShadow:
          "0 0 0 0.5px color-mix(in srgb, var(--fg) 20%, transparent)",
      }}
      aria-hidden
    >
      <rect width="60" height="40" fill="#E30A17" />
      <circle cx="21" cy="20" r="8.5" fill="#FFFFFF" />
      <circle cx="24" cy="20" r="6.8" fill="#E30A17" />
      <polygon
        points="34,15 35.6,18.8 39.8,18.8 36.4,21.2 37.6,25 34,22.6 30.4,25 31.6,21.2 28.2,18.8 32.4,18.8"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/** Union Jack, simplified. Reads as "UK flag" at a glance at small sizes. */
export function FlagEn({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 60 40"
      className={clsx("inline-block shrink-0 rounded-[2px]", className)}
      style={{
        boxShadow:
          "0 0 0 0.5px color-mix(in srgb, var(--fg) 20%, transparent)",
      }}
      aria-hidden
    >
      <defs>
        <clipPath id="flag-en-clip">
          <rect width="60" height="40" rx="2" ry="2" />
        </clipPath>
      </defs>
      <g clipPath="url(#flag-en-clip)">
        <rect width="60" height="40" fill="#012169" />
        <path
          d="M0 0 L60 40 M60 0 L0 40"
          stroke="#FFFFFF"
          strokeWidth="8"
        />
        <path
          d="M0 0 L60 40 M60 0 L0 40"
          stroke="#C8102E"
          strokeWidth="3.5"
        />
        <path
          d="M30 0 L30 40 M0 20 L60 20"
          stroke="#FFFFFF"
          strokeWidth="11"
        />
        <path
          d="M30 0 L30 40 M0 20 L60 20"
          stroke="#C8102E"
          strokeWidth="6"
        />
      </g>
    </svg>
  );
}

/** Dispatch by locale code so callers can just pass `locale`. */
export function LocaleFlag({
  locale,
  className,
}: {
  locale: string;
  className?: string;
}) {
  if (locale === "tr") return <FlagTr className={className} />;
  if (locale === "en") return <FlagEn className={className} />;
  return null;
}
