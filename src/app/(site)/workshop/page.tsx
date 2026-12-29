import { FunnelProvider } from "@/components/funnel/funnel-provider";
import { getSiteConfig } from "@/lib/admin/config";
import { applyConfig } from "@/lib/site-config";
import { PurchaseToasts } from "@/components/funnel/purchase-toasts";
import { SiteFooter } from "@/components/funnel/site-footer";
import { SiteHeader } from "@/components/funnel/site-header";
import { StickyFooter } from "@/components/funnel/sticky-footer";
import { BeforeAfter } from "@/components/sections/before-after";
import { Bonuses } from "@/components/sections/bonuses";
import { Curriculum } from "@/components/sections/curriculum";
import { Faq } from "@/components/sections/faq";
import { FinalCta } from "@/components/sections/final-cta";
import { Framework } from "@/components/sections/framework";
import { Gallery } from "@/components/sections/gallery";
import { Hero } from "@/components/sections/hero";
import { Mentor } from "@/components/sections/mentor";
import { PainPoints } from "@/components/sections/pain-points";
import { Qualify } from "@/components/sections/qualify";
import { TechTimeline } from "@/components/sections/tech-timeline";
import { Testimonials } from "@/components/sections/testimonials";
import { TrustStrip } from "@/components/sections/trust-strip";
import { CtaButton } from "@/components/funnel/cta-button";
import { SxBrands, SxEventVideos, SxIndustries, SxSixWays, SxUseCases, SxWhoFor } from "@/components/showcase/sections";

export default async function Page() {
  const config = await getSiteConfig();
  applyConfig(config);
  return (
    <FunnelProvider pageKey="v1" config={config}>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <TrustStrip />
        <PainPoints />
        <TechTimeline />
        <BeforeAfter />
        <Framework />
        <div className="sx-v1">
          <SxUseCases />
        </div>
        <Curriculum />
        <div className="sx-v1">
          <SxSixWays tone="alt" cta={<CtaButton source="six-ways" size="xl">Yes, I want to scale my business with AI</CtaButton>} />
          <SxWhoFor tone="plain" />
          <SxIndustries />
        </div>
        <Mentor />
        <Gallery />
        <div className="sx-v1">
          <SxEventVideos hideWithoutVideos />
        </div>
        <Testimonials />
        <div className="sx-v1">
          <SxBrands />
        </div>
        <Bonuses />
        <Qualify />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
      <StickyFooter />
      <PurchaseToasts />
    </FunnelProvider>
  );
}
