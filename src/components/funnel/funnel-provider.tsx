"use client";

import * as React from "react";
import { site } from "@/content/site";
import { MetaPixel, pixelTrack } from "@/components/funnel/meta-pixel";
import { captureAttribution, track, withUtm } from "@/lib/attribution";
import { applyConfig, defaultConfig, paymentUrlFor, pixelFor, type PageConfig, type PageKey, type SiteConfig } from "@/lib/site-config";

type FunnelContextValue = {
  seatsLeft: number;
  takeSeat: () => void;
  /** Sends the visitor to the payment page. `source` says which button was pressed. */
  openReserve: (source?: string) => void;
  /** This page's editable headings. */
  page: PageConfig;
  pageKey: PageKey;
};

const FunnelContext = React.createContext<FunnelContextValue | null>(null);

export function FunnelProvider({ children, pageKey = "v1", config = defaultConfig }: { children: React.ReactNode; pageKey?: PageKey; config?: SiteConfig }) {
  // Put the saved workshop details in place before any section below renders.
  applyConfig(config);

  const [seatsLeft, setSeatsLeft] = React.useState<number>(site.event.seatsInitial);
  const pixelId = pixelFor(config, pageKey);
  const paymentUrl = paymentUrlFor(config, pageKey);

  React.useEffect(() => {
    captureAttribution(pageKey);
  }, [pageKey]);

  const takeSeat = React.useCallback(() => {
    setSeatsLeft((s) => Math.max(3, s - 1));
  }, []);

  const openReserve = React.useCallback(
    (src?: string) => {
      const attr = captureAttribution(pageKey);
      track({ type: "click", page: pageKey, source: src ?? "", sessionId: attr.sessionId, utm: attr.utm, firstTouch: attr.firstTouch, landingUrl: attr.landingUrl, referrer: attr.referrer });
      pixelTrack("InitiateCheckout", { value: config.event.price, currency: "INR", content_name: config.event.title });
      window.location.assign(withUtm(paymentUrl, attr.utm));
    },
    [pageKey, paymentUrl, config.event.price, config.event.title],
  );

  const value = React.useMemo(
    () => ({ seatsLeft, takeSeat, openReserve, page: config.pages[pageKey], pageKey }),
    [seatsLeft, takeSeat, openReserve, config.pages, pageKey],
  );

  return (
    <FunnelContext.Provider value={value}>
      <MetaPixel pixelId={pixelId} />
      {children}
    </FunnelContext.Provider>
  );
}

export function useFunnel() {
  const ctx = React.useContext(FunnelContext);
  if (!ctx) throw new Error("useFunnel must be used inside <FunnelProvider>");
  return ctx;
}
