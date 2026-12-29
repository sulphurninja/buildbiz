import { FunnelProvider } from "@/components/funnel/funnel-provider";
import { getSiteConfig } from "@/lib/admin/config";
import { applyConfig } from "@/lib/site-config";
import { PurchaseToasts } from "@/components/funnel/purchase-toasts";
import {
  SxBrands,
  SxEventVideos,
  SxIndustries,
  SxMethodology,
  SxSixWays,
  SxUseCases,
  SxWhoFor,
} from "@/components/showcase/sections";
import { V3Cta, V3StickyBar, V3TopBar } from "@/components/v3/chrome";
import {
  V3Agenda,
  V3BeforeAfter,
  V3Bonuses,
  V3Countdown,
  V3Faq,
  V3Footer,
  V3Hero,
  V3Mentor,
  V3OnlyQuestion,
  V3Pricing,
  V3Problems,
  V3Testimonials,
} from "@/components/v3/sections";

/** Third landing page — long-form event-page layout (agenda, use-case table, 6 ways, pricing card). */
export default async function V3Page() {
  const config = await getSiteConfig();
  applyConfig(config);
  return (
    <FunnelProvider pageKey="v3" config={config}>
      <V3TopBar />
      <main>
        <V3Hero page={config.pages.v3} />
        <V3Agenda />
        <V3BeforeAfter />
        <SxMethodology tone="alt" cta={<V3Cta source="v3-method" />} />
        <V3Problems />
        <SxUseCases tone="plain" />
        <SxWhoFor tone="alt" />
        <V3Mentor />
        <SxIndustries />
        <SxSixWays cta={<V3Cta source="v3-six-ways" />} />
        <V3Pricing />
        <SxEventVideos tone="plain" />
        <V3Testimonials />
        <V3Bonuses />
        <SxBrands />
        <V3OnlyQuestion />
        <V3Faq />
        <V3Countdown />
      </main>
      <V3Footer />
      <V3StickyBar />
      <PurchaseToasts />
    </FunnelProvider>
  );
}
