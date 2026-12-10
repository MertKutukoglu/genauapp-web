"use client";

import * as React from "react";
import Link from "next/link";
import { trackDict } from "@/lib/analytics/dict";
import type { DictLocale } from "./types";

/**
 * Client-side Link wrapper for HubExplorer cards. Fires
 * `dict_hub_explorer_card_clicked` on click then hands off to the
 * normal Link navigation.
 *
 * HubExplorer itself stays a server component (count fetch + layout
 * are static); only this leaf is client so the rest of the landing
 * does not pull React runtime it doesn't need.
 */

export interface HubExplorerLinkProps {
  href: string;
  section: "cefr" | "exam";
  hubSlug: string;
  locale: DictLocale;
  className?: string;
  children: React.ReactNode;
}

export function HubExplorerLink({
  href,
  section,
  hubSlug,
  locale,
  className,
  children,
}: HubExplorerLinkProps) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() =>
        trackDict("dict_hub_explorer_card_clicked", {
          hub_slug: hubSlug,
          section,
          locale,
        })
      }
    >
      {children}
    </Link>
  );
}
