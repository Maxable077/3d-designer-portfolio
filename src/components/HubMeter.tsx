"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { hubSignal } from "@/lib/hub-meter";

const PING_MS = 30_000;
const SCROLL_LEVELS = [25, 50, 75, 100] as const;

// Module state lives as long as the page: the referrer counts only for the first page
// view after a real page load, not again on every client-side navigation.
let sentFirstView = false;

/** The referrer, but only when the visitor came from another site. */
function outsideReferrer(): string | undefined {
  const referrer = document.referrer;
  if (!referrer) return undefined;
  try {
    return new URL(referrer).host === location.host ? undefined : referrer;
  } catch {
    return undefined;
  }
}

/**
 * Cookie-free visitor measuring for the Hub. Once, in the root layout.
 * Page views, a "still here" signal every 30 s while the tab is visible,
 * scroll depth on the home page and clicks on links to the contact page.
 * The forms send their own funnel steps with hubSignal().
 */
export function HubMeter(): null {
  const pathname = usePathname();

  useEffect(() => {
    const referrer = sentFirstView ? undefined : outsideReferrer();
    sentFirstView = true;
    hubSignal("pageview", referrer ? { r: referrer } : {});

    if (pathname !== "/") return;
    const reached = new Set<number>();
    const onScroll = () => {
      const depth = ((window.scrollY + window.innerHeight) / document.documentElement.scrollHeight) * 100;
      for (const level of SCROLL_LEVELS) {
        if (depth >= level - 1 && !reached.has(level)) {
          reached.add(level);
          hubSignal("scroll", { v: level });
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    const ping = window.setInterval(() => {
      if (document.visibilityState === "visible") hubSignal("ping");
    }, PING_MS);
    // Every "Start a project" button and link leads to /contact (also with ?study=…).
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      const href = link?.getAttribute("href") ?? "";
      if (href === "/contact" || href.startsWith("/contact?")) hubSignal("cta");
    };
    document.addEventListener("click", onClick);
    return () => {
      window.clearInterval(ping);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}
