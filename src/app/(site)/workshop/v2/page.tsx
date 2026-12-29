import { FunnelProvider } from "@/components/funnel/funnel-provider";
import { getSiteConfig } from "@/lib/admin/config";
import { applyConfig } from "@/lib/site-config";
import { PurchaseToasts } from "@/components/funnel/purchase-toasts";
import { GsCta, GsFooter, GsStickyBar, GsTopStrip } from "@/components/gs/gs-chrome";
import { SxBrands, SxEventVideos, SxIndustries, SxSixWays, SxUseCases, SxWhoFor } from "@/components/showcase/sections";
import { GsChecklist } from "@/components/gs/gs-checklist";
import { GsFaq } from "@/components/gs/gs-faq";
import { GsHero } from "@/components/gs/gs-hero";
import {
  GsBonuses,
  GsFramework,
  GsMentor,
  GsPricing,
  GsSchedule,
  GsTestimonials,
  GsTimeline,
  GsWhyCheap,
} from "@/components/gs/gs-sections";

export default async function V2Page() {
  const config = await getSiteConfig();
  applyConfig(config);
  return (
    <FunnelProvider pageKey="v2" config={config}>
      <GsTopStrip />
      <main>
        <GsHero />
        <GsChecklist />
        <GsTimeline />
        <GsSchedule />
        <GsFramework />
        <div className="sx-v2">
          <SxUseCases />
          <SxSixWays
            cta={
              <GsCta source="gs-six-ways" arrow>
                Yes, I Want to Scale My Business With AI
              </GsCta>
            }
          />
          <SxWhoFor />
          <SxIndustries />
          <SxEventVideos tone="plain" />
        </div>
        <GsTestimonials />
        <div className="sx-v2">
          <SxBrands />
        </div>
        <GsMentor />
        <GsBonuses />
        <GsPricing />
        <GsWhyCheap />
        <GsFaq />
      </main>
      <GsFooter />
      <GsStickyBar />
      <PurchaseToasts />
    </FunnelProvider>
  );
}
