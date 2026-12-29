"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarDays, CalendarPlus, Check, Clock, MonitorPlay } from "lucide-react";
import { Logo } from "@/components/funnel/logo";
import { VimeoVideo } from "@/components/funnel/vimeo-video";
import { SocialLinks } from "@/components/funnel/social-links";
import { MetaPixel, pixelTrack } from "@/components/funnel/meta-pixel";
import { captureAttribution, track } from "@/lib/attribution";
import { t } from "@/content/dynamic";
import { applyConfig, PAGE_KEYS, pixelFor, type PageKey, type SiteConfig } from "@/lib/site-config";

const WA_PATH =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d={WA_PATH} />
    </svg>
  );
}

/** Google Calendar "add event" link for the workshop's first night (2 hours). */
function calendarUrl(config: SiteConfig) {
  const start = new Date(config.event.startsAt);
  if (Number.isNaN(start.getTime())) return "";
  const fmt = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: config.event.title,
    dates: `${fmt(start)}/${fmt(end)}`,
    details: `Live on ${config.event.platform}. The joining link is shared in the WhatsApp group.`,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function ThankYou({ config }: { config: SiteConfig }) {
  // Workshop details in place before the copy below is filled in.
  applyConfig(config);
  // Decided in the browser: the pixel of the landing page this buyer came from, else the default.
  const [pixelId, setPixelId] = React.useState<string | null>(null);
  const [paymentId, setPaymentId] = React.useState("");
  const groups = config.thankYou.whatsappGroups.filter((g) => g.url);
  const cal = calendarUrl(config);

  React.useEffect(() => {
    const attr = captureAttribution();
    const page = (PAGE_KEYS as readonly string[]).includes(attr.page) ? (attr.page as PageKey) : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- needs the visitor's saved page, only known in the browser
    setPixelId(page ? pixelFor(config, page) : config.tracking.defaultPixelId);

    const q = new URLSearchParams(window.location.search);
    const params: Record<string, string> = {};
    q.forEach((v, k) => {
      if (k.startsWith("razorpay_") || k === "payment_id") params[k] = v.slice(0, 300);
    });
    const pid = params.razorpay_payment_id || params.payment_id || "";
    setPaymentId(pid);
    if (!pid) return;

    // Record each payment once, even if the page is refreshed.
    const seenKey = `bb_purchase_${pid}`;
    try {
      if (localStorage.getItem(seenKey)) return;
      localStorage.setItem(seenKey, "1");
    } catch {
      /* still record it */
    }
    track({ type: "purchase", page: attr.page, paymentId: pid, sessionId: attr.sessionId, utm: attr.utm, firstTouch: attr.firstTouch, landingUrl: attr.landingUrl, referrer: attr.referrer, params });
    // The pixel script loads in MetaPixel's effect; give it a moment so Purchase follows PageView.
    window.setTimeout(() => pixelTrack("Purchase", { value: config.event.price, currency: "INR", content_name: config.event.title }, { eventID: pid }), 600);
  }, [config]);

  return (
    <div className="min-h-screen bg-wine px-5 py-10 text-cream sm:py-16">
      {pixelId && <MetaPixel pixelId={pixelId} />}
      <div className="mx-auto max-w-xl">
        <Link href="/workshop" className="mx-auto flex w-fit items-center gap-2.5" aria-label="BuildBiz AI">
          <Logo className="size-9" />
          <span className="font-display text-[18px] font-bold">
            BuildBiz<span className="text-gold">AI</span>
          </span>
        </Link>

        <div className="mt-8 rounded-[28px] border border-line bg-wine-2 p-6 text-center shadow-[0_30px_80px_-40px_rgba(60,30,20,0.35)] sm:p-9">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-mint/12 ring-8 ring-mint/8 animate-rise">
            <span className="flex size-10 items-center justify-center rounded-full bg-mint text-white">
              <Check className="size-6" strokeWidth={3} />
            </span>
          </div>
          <h1 className="mt-6 font-display text-[28px] font-bold leading-tight text-balance sm:text-[34px]">{config.thankYou.heading}</h1>
          <p className="mx-auto mt-3 max-w-md text-[15.5px] leading-relaxed text-cream/70">{t(config.thankYou.message)}</p>

          <VimeoVideo url={config.thankYou.videoUrl} title="A message before the workshop" className="mt-7 rounded-2xl border border-line" />

          {groups.length > 0 && (
            <div className="mt-7 flex flex-col gap-3">
              {groups.map((g) => (
                <a
                  key={g.url}
                  href={g.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => pixelTrack("Lead", { content_name: "WhatsApp group join" })}
                  className="group inline-flex h-14 items-center justify-center gap-3 rounded-full bg-[#25d366] px-6 text-[15.5px] font-bold text-[#06301a] shadow-[0_14px_30px_-12px_rgba(37,211,102,0.8)] transition-transform hover:-translate-y-0.5"
                >
                  <WhatsAppIcon className="size-6" />
                  {g.label || "Join the WhatsApp group"}
                </a>
              ))}
              <p className="text-[12.5px] text-cream/50">The Zoom link and reminders are shared only in this group.</p>
            </div>
          )}

          <dl className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line text-left sm:grid-cols-3">
            {[
              { icon: CalendarDays, label: "Date", value: `${config.event.dateLabel}` },
              { icon: Clock, label: "Time", value: config.event.timeLabel },
              { icon: MonitorPlay, label: "Where", value: `Live on ${config.event.platform}` },
            ].map((f) => (
              <div key={f.label} className="bg-wine-2 p-4">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-cream/45">
                  <f.icon className="size-3.5 text-gold" /> {f.label}
                </dt>
                <dd className="mt-1 text-[14.5px] font-semibold">{f.value}</dd>
              </div>
            ))}
          </dl>

          {cal && (
            <a href={cal} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex h-11 items-center gap-2 rounded-full border border-gold/40 px-5 text-[13.5px] font-semibold text-cream transition-colors hover:bg-gold/10">
              <CalendarPlus className="size-4 text-gold" /> Add to Google Calendar
            </a>
          )}
        </div>

        {config.thankYou.steps.length > 0 && (
          <div className="mt-6 rounded-[22px] border border-line bg-wine-2 p-6">
            <h2 className="font-display text-[17px] font-bold">What to do next</h2>
            <ol className="mt-4 space-y-3">
              {config.thankYou.steps.map((step, i) => (
                <li key={step} className="flex gap-3 text-[14.5px] text-cream/80">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/12 text-[12px] font-bold text-gold-deep">{i + 1}</span>
                  {t(step)}
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="mt-8 text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-cream/45">Follow us</p>
          <SocialLinks links={config.socials} className="mt-3 text-cream" />
        </div>

        <p className="mt-6 text-center text-[12.5px] text-cream/50">
          {paymentId && (
            <>
              Payment reference: <span className="font-mono text-cream/70">{paymentId}</span>
              <br />
            </>
          )}
          {config.thankYou.supportWhatsapp ? (
            <>
              Need help?{" "}
              <a className="font-semibold text-cream underline" href={`https://wa.me/${config.thankYou.supportWhatsapp}`} target="_blank" rel="noopener noreferrer">
                Message us on WhatsApp
              </a>
            </>
          ) : (
            "A payment receipt has been sent by Razorpay to your email."
          )}
        </p>
      </div>
    </div>
  );
}
