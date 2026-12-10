import * as React from "react";
import Link from "next/link";
import { clsx } from "@/lib/utils/clsx";
import type { DictLocale } from "./types";

/**
 * LocaleToggle, the single language switch on every dictionary
 * page. The user picks the site locale here; everything else
 * (chrome labels, translation of the German word, grammar info
 * copy) follows the URL locale.
 *
 * Replaces the older TranslationLangToggle, which was a separate
 * client-state switch for translation language that lived next
 * to this one and confused users (two switches, two meanings).
 * There is one concept now: which language the dictionary is in.
 *
 * Shipped as two Link elements, so the switch is a real
 * navigation, not JS state. The active side carries
 * aria-current="page" and is rendered inert; the inactive side
 * routes to the matching slug on the other locale. Flags stay in
 * their brand colours (not tint-flipped in dark mode).
 */

export interface LocaleToggleProps {
  /** Which locale the current page is in. */
  currentLocale: DictLocale;
  /** Absolute or root-relative path to the Turkish equivalent of
   *  the current page. For the slug page this is
   *  /tr/sozluk/<slug>, for the landing /tr/sozluk, etc. */
  trHref: string;
  /** Mirror for the English equivalent (/dictionary/<slug> or
   *  /dictionary). */
  enHref: string;
  className?: string;
}

export function LocaleToggle({
  currentLocale,
  trHref,
  enHref,
  className,
}: LocaleToggleProps) {
  const trActive = currentLocale === "tr";
  const enActive = currentLocale === "en";
  return (
    <nav
      aria-label="Site language"
      className={clsx(
        "inline-grid grid-cols-2 p-1 rounded-full",
        className,
      )}
      style={{
        background: "var(--surface-sunk)",
        border: "1px solid var(--border)",
      }}
    >
      <ToggleCell
        active={trActive}
        href={trHref}
        ariaLabel="Türkçe sözlüğe geç"
      >
        <FlagTr className="w-[18px] h-[13px]" />
        <span>TR</span>
      </ToggleCell>
      <ToggleCell
        active={enActive}
        href={enHref}
        ariaLabel="Switch to English dictionary"
      >
        <FlagEn className="w-[18px] h-[13px]" />
        <span>EN</span>
      </ToggleCell>
    </nav>
  );
}

/* ---------- Cell ---------- */

function ToggleCell({
  active,
  href,
  ariaLabel,
  children,
}: {
  active: boolean;
  href: string;
  ariaLabel: string;
  children: React.ReactNode;
}) {
  const className = clsx(
    "inline-flex items-center justify-center gap-1.5",
    "px-3.5 py-1.5 rounded-full",
    "font-sans font-bold text-[12px] no-underline",
    "transition-colors duration-200",
    "outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)]",
  );
  const style: React.CSSProperties = {
    color: active ? "var(--surface-card)" : "var(--fg-muted)",
    background: active ? "var(--fg)" : "transparent",
    letterSpacing: "0.3px",
  };
  if (active) {
    // Already here, render inert so the tap is a no-op and
    // assistive tech reports this as the current page.
    return (
      <span
        aria-current="page"
        aria-label={ariaLabel}
        className={className}
        style={style}
      >
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      prefetch={false}
      className={clsx(className, "hover:opacity-90")}
      style={style}
    >
      {children}
    </Link>
  );
}

/* ---------- Flag SVGs ----------
   Ported from the original TranslationLangToggle; same artwork,
   same colours, same box-shadow hairline. Kept here so the
   toggle is self-contained. */

/** Turkish flag, simplified crescent + 5-point star on red. */
function FlagTr({ className }: { className?: string }) {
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

/** Union Jack, simplified. Reads as "UK flag" at a glance at
 *  18x13; not heraldically strict. */
function FlagEn({ className }: { className?: string }) {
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
