"use client";

import * as React from "react";

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue: unknown[]; loaded?: boolean; version?: string; push?: unknown };
declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const inited = new Set<string>();

/** Loads the Meta Pixel once, initialises this pixel id and sends PageView. Renders nothing. */
export function MetaPixel({ pixelId }: { pixelId: string }) {
  React.useEffect(() => {
    if (!/^\d{5,20}$/.test(pixelId)) return;
    if (!window.fbq) {
      const fbq = function (...args: unknown[]) {
        if (fbq.callMethod) fbq.callMethod(...args);
        else fbq.queue.push(args);
      } as Fbq;
      fbq.queue = [];
      fbq.loaded = true;
      fbq.version = "2.0";
      fbq.push = fbq;
      window.fbq = fbq;
      window._fbq = fbq;
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(script);
    }
    if (!inited.has(pixelId)) {
      inited.add(pixelId);
      window.fbq!("init", pixelId);
    }
    window.fbq!("track", "PageView");
  }, [pixelId]);
  return null;
}

/** Sends a standard pixel event, if a pixel is loaded. */
export function pixelTrack(event: string, params?: Record<string, unknown>, options?: Record<string, unknown>) {
  if (typeof window !== "undefined" && window.fbq) window.fbq("track", event, params ?? {}, options ?? {});
}
