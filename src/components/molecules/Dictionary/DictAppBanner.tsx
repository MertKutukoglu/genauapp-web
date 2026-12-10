"use client";

import * as React from "react";
import { clsx } from "@/lib/utils/clsx";
import { Icon } from "@/components/atoms/Icon/Icon";
import type { DictLocale } from "./types";
import { trackDict } from "@/lib/analytics/dict";

/* eslint-disable @next/next/no-img-element -- plain <img> here
   avoids pulling next/image into a client banner that renders
   a 56px icon on every dictionary surface; the PNG ships from
   public/ and the browser caches it after the first fetch. */

/**
 * DictAppBanner, cross-sell for the GenauApp Dictionary iOS app
 * from every substantial Dictionary surface on the web (word
 * pages, hub pages, landing).
 *
 * The web dictionary is the top of the funnel; the iOS app is one
 * of the places a visitor who liked the data can land. The banner
 * is quiet: card surface, hairline border, same design language
 * as the rest of the Dictionary module. Not dismissable (one
 * banner, one page, never flicker). Click goes straight to the
 * App Store listing in a new tab and emits a PostHog event so we
 * can see which surface drives installs.
 */

const APP_STORE_URL = "https://apps.apple.com/app/id6838062430";

export interface DictAppBannerProps {
  locale: DictLocale;
  /** Where on the site this banner was shown. Travels with the
   *  click event into PostHog so a Word page install reads
   *  differently from a Hub page install. */
  surface:
    | "word-page"
    | "hub"
    | "exam-hub"
    | "landing";
  className?: string;
}

export function DictAppBanner({
  locale,
  surface,
  className,
}: DictAppBannerProps) {
  const copy = locale === "tr" ? COPY_TR : COPY_EN;

  const onClick = React.useCallback(() => {
    trackDict("dict_app_banner_clicked", {
      locale,
      surface,
    });
  }, [locale, surface]);

  return (
    <aside
      aria-label={copy.aria}
      className={clsx(
        "flex items-center gap-4 rounded-2xl p-4 sm:p-5",
        className,
      )}
      style={{
        background: "var(--surface-card)",
        border: "1px solid var(--border)",
      }}
    >
      <img
        src="/images/dict-ios-icon.png"
        alt={copy.iconAlt}
        width={56}
        height={56}
        className="shrink-0 rounded-2xl"
        style={{
          border: "1px solid var(--border)",
        }}
      />

      <div className="flex flex-col min-w-0 flex-1">
        <span className="font-sans font-bold text-[15px] sm:text-[16px] text-fg leading-snug">
          {copy.title}
        </span>
        <span className="font-sans text-[13px] text-fg-muted leading-snug">
          {copy.subtitle}
        </span>
      </div>

      <a
        href={APP_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={clsx(
          "shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-full no-underline transition-colors",
          "font-sans font-semibold text-[13px]",
          "hover:opacity-90",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--surface-card)]",
        )}
        style={{
          background: "var(--fg)",
          color: "var(--surface-card)",
          border: "1px solid var(--fg)",
        }}
      >
        <Icon name="apple" className="w-4 h-4" />
        <span>{copy.cta}</span>
      </a>
    </aside>
  );
}

const COPY_TR = {
  aria: "GenauApp Sözlük iOS uygulaması",
  iconAlt: "GenauApp Sözlük uygulama ikonu",
  title: "GenauApp Sözlük iOS'ta",
  subtitle:
    "Kendi koleksiyonlarını oluştur, sesli telaffuz dinle, kamerayla Almanca metin tara. Ücretsiz, hesap yok.",
  cta: "App Store",
};

const COPY_EN = {
  aria: "GenauApp Dictionary iOS app",
  iconAlt: "GenauApp Dictionary app icon",
  title: "GenauApp Dictionary on iOS",
  subtitle:
    "Build your own collections, listen to native pronunciation, scan German text with your camera. Free, no sign-up.",
  cta: "App Store",
};
