"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, BellRing, CalendarDays, CalendarPlus, Check, Clock, Gift, Link2, MonitorPlay } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/funnel/logo";
import { VimeoVideo } from "@/components/funnel/vimeo-video";
import { SocialLinks } from "@/components/funnel/social-links";
import { MetaPixel, pixelTrack } from "@/components/funnel/meta-pixel";
import { captureAttribution, track } from "@/lib/attribution";
import { t } from "@/content/dynamic";
import { applyConfig, PAGE_KEYS, thankYouPixel, type PageKey, type SiteConfig } from "@/lib/site-config";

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

// Fixed values (not random), so the server and the browser render the same thing.
const CONFETTI_COLORS = ["#25d366", "#e0a23a", "#f2c66d", "#0a9a6c", "#f08a5d", "#7a2e3a"];
const CONFETTI = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 6 + (i % 4) * 2,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  time: 2.4 + (i % 5) * 0.35,
  delay: (i % 7) * 0.09,
  drift: ((i % 9) - 4) * 22,
}));

export function ThankYou({ config }: { config: SiteConfig }) {
  // Workshop details in place before the copy below is filled in.
  applyConfig(config);
  // Decided in the browser: the pixel of the landing page this buyer came from, else the default.
  const [pixelId, setPixelId] = React.useState<string | null>(null);
  const [paymentId, setPaymentId] = React.useState("");
  const [joined, setJoined] = React.useState(false);
  const groups = config.thankYou.whatsappGroups.filter((g) => g.url);
  const cal = calendarUrl(config);

  React.useEffect(() => {
    const attr = captureAttribution();
    const page = (PAGE_KEYS as readonly string[]).includes(attr.page) ? (attr.page as PageKey) : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- needs the visitor's saved page, only known in the browser
    setPixelId(thankYouPixel(config, page));

    const q = new URLSearchParams(window.location.search);
    const params: Record<string, string> = {};
    q.forEach((v, k) => {
      if (k.startsWith("razorpay_") || k === "payment_id") params[k] = v.slice(0, 300);
    });
    const pid = params.razorpay_payment_id || params.payment_id || "";
    setPaymentId(pid);

    // Razorpay does not always add the payment id to the link. Reaching this page still means a
    // payment, so the purchase is counted either way: once per payment id, or once a day per browser.
    const seenKey = pid ? `bb_purchase_${pid}` : `bb_purchase_day_${new Date().toISOString().slice(0, 10)}`;
    try {
      if (localStorage.getItem(seenKey)) return;
      localStorage.setItem(seenKey, "1");
    } catch {
      /* still record it */
    }
    track({ type: "purchase", page: attr.page, paymentId: pid, sessionId: attr.sessionId, utm: attr.utm, firstTouch: attr.firstTouch, landingUrl: attr.landingUrl, referrer: attr.referrer, params });
    // The pixel script loads in MetaPixel's effect; give it a moment so Purchase follows PageView.
    window.setTimeout(() => pixelTrack("Purchase", { value: config.event.price, currency: "INR", content_name: config.event.title }, pid ? { eventID: pid } : {}), 600);
  }, [config]);

  const mainGroup = groups[0];
  const joinClick = () => {
    pixelTrack("Lead", { content_name: "WhatsApp group join" });
    setJoined(true);
    try {
      localStorage.setItem("bb_wa_joined", "1");
    } catch {
      /* not essential */
    }
  };

  return (
    <div className={cn("relative min-h-screen overflow-hidden bg-wine px-4 pt-8 text-cream sm:px-5 sm:pt-12", mainGroup && !joined ? "pb-28 sm:pb-16" : "pb-12 sm:pb-16")}>
      {pixelId && <MetaPixel pixelId={pixelId} />}

      {/* Confetti: once, on arrival */}
      <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden>
        {CONFETTI.map((c, i) => (
          <span
            key={i}
            className="bb-confetti absolute top-0 block rounded-[2px]"
            style={{ left: `${c.left}%`, width: c.size, height: c.size * 1.6, background: c.color, animation: `bb-confetti ${c.time}s cubic-bezier(0.2,0.6,0.4,1) ${c.delay}s both`, ["--drift" as string]: `${c.drift}px` }}
          />
        ))}
      </div>

      <div className="relative mx-auto max-w-xl">
        <Link href="/workshop" className="mx-auto flex w-fit items-center gap-2.5" aria-label="BuildBiz AI">
          <Logo className="size-9" />
          <span className="font-display text-[18px] font-bold">
            BuildBiz<span className="text-gold">AI</span>
          </span>
        </Link>

        {/* Where the buyer is: paid, one step left */}
        <ol className="mx-auto mt-7 flex max-w-md items-center text-[11.5px] font-semibold sm:text-[12.5px]">
          <li className="flex items-center gap-1.5 text-mint">
            <span className="flex size-6 items-center justify-center rounded-full bg-mint text-white">
              <Check className="size-3.5" strokeWidth={3.5} />
            </span>
            Payment done
          </li>
          <li className="mx-2 h-px flex-1 bg-mint/50" aria-hidden />
          <li className={cn("flex items-center gap-1.5", joined ? "text-mint" : "text-cream")}>
            <span className={cn("flex size-6 items-center justify-center rounded-full text-white", joined ? "bg-mint" : "bg-[#25d366] ring-4 ring-[#25d366]/25")}>
              {joined ? <Check className="size-3.5" strokeWidth={3.5} /> : <WhatsAppIcon className="size-3.5" />}
            </span>
            Join the group
          </li>
          <li className="mx-2 h-px flex-1 bg-line" aria-hidden />
          <li className="flex items-center gap-1.5 text-cream/45">
            <span className="flex size-6 items-center justify-center rounded-full border border-line text-[11px]">3</span>
            Attend live
          </li>
        </ol>

        <div className="mt-7 text-center animate-rise">
          <h1 className="font-display text-[30px] font-bold leading-[1.12] text-balance sm:text-[40px]">{config.thankYou.heading}</h1>
          <p className="mx-auto mt-3 max-w-md text-[15.5px] leading-relaxed text-cream/70">{t(config.thankYou.message)}</p>
        </div>

        {/* The one thing to do on this page */}
        {mainGroup && (
          <section className="relative mt-7 overflow-hidden rounded-[28px] bg-[linear-gradient(155deg,#0b5d4c_0%,#087a5f_48%,#0a9a6c_100%)] p-6 text-center text-white shadow-[0_34px_70px_-30px_rgba(8,122,95,0.75)] sm:p-9">
            <WhatsAppIcon className="pointer-events-none absolute -right-10 -top-10 size-52 text-white/[0.07]" />
            <WhatsAppIcon className="pointer-events-none absolute -bottom-14 -left-12 size-44 text-white/[0.05]" />

            <div className="relative">
              <div className="relative mx-auto flex size-[88px] items-center justify-center">
                {!joined && <span className="absolute inset-0 animate-ping rounded-full bg-[#25d366]/45 [animation-duration:1.8s]" aria-hidden />}
                <span className="relative flex size-[88px] items-center justify-center rounded-full bg-[#25d366] shadow-[0_14px_34px_-10px_rgba(0,0,0,0.5)] ring-4 ring-white/25">
                  <WhatsAppIcon className="size-12 text-white" />
                </span>
              </div>

              <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/14 px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] ring-1 ring-inset ring-white/20">
                <span className="size-1.5 rounded-full bg-[#7dffb0]" /> {joined ? "Almost there" : "Last step · takes 5 seconds"}
              </p>
              <h2 className="mt-3.5 font-display text-[26px] font-bold leading-tight text-balance sm:text-[32px]">{joined ? "Tap Join inside WhatsApp" : "Join the WhatsApp group now"}</h2>
              <p className="mx-auto mt-2.5 max-w-sm text-[15px] leading-relaxed text-white/85">
                {joined ? "WhatsApp is opening. Tap Join group there to finish. Didn't open? Use the button again." : `Your ${config.event.platform} joining link is sent only in this group. No group, no link.`}
              </p>

              <a
                href={mainGroup.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={joinClick}
                className={cn(
                  "group relative mt-6 flex h-[68px] w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-white px-5 text-[17px] font-extrabold text-[#075e54] transition-transform hover:-translate-y-0.5 active:translate-y-0 sm:text-[19px]",
                  !joined && "bb-glow [animation:bb-glow_1.9s_ease-out_infinite]",
                )}
              >
                {!joined && <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-shine bg-[linear-gradient(90deg,transparent,rgba(37,211,102,0.28),transparent)]" aria-hidden />}
                <WhatsAppIcon className="relative size-7 shrink-0 text-[#25d366]" />
                <span className="relative">{mainGroup.label || "Join the WhatsApp group"}</span>
                <ArrowRight className={cn("relative size-5 shrink-0", !joined && "bb-nudge [animation:bb-nudge_1.1s_ease-in-out_infinite]")} strokeWidth={2.75} />
              </a>

              {groups.slice(1).map((g) => (
                <a key={g.url} href={g.url} target="_blank" rel="noopener noreferrer" onClick={joinClick} className="mt-3 flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl bg-white/12 px-5 text-[15px] font-bold ring-1 ring-inset ring-white/25 transition-colors hover:bg-white/20">
                  <WhatsAppIcon className="size-5" /> {g.label || "Join the WhatsApp group"}
                </a>
              ))}

              <ul className="mt-6 grid grid-cols-3 gap-2 text-[12px] font-semibold leading-tight sm:text-[13px]">
                {[
                  { icon: Link2, label: `${config.event.platform} link` },
                  { icon: BellRing, label: "Reminders" },
                  { icon: Gift, label: "Bonuses" },
                ].map((b) => (
                  <li key={b.label} className="flex flex-col items-center gap-1.5 rounded-xl bg-white/10 px-2 py-3 ring-1 ring-inset ring-white/12">
                    <b.icon className="size-[18px] text-[#9bffc4]" /> {b.label}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <VimeoVideo url={config.thankYou.videoUrl} title="A message before the workshop" className="mt-6 rounded-[22px] border border-line shadow-[0_24px_60px_-36px_rgba(60,30,20,0.45)]" />

        <div className="mt-6 rounded-[22px] border border-line bg-wine-2 p-5 sm:p-6">
          <h2 className="font-display text-[17px] font-bold">Your workshop</h2>
          <dl className="mt-4 grid gap-px overflow-hidden rounded-2xl border border-line bg-line text-left sm:grid-cols-3">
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
          <div className="mt-6 rounded-[22px] border border-line bg-wine-2 p-5 sm:p-6">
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

      {/* Phones: the join button stays in reach while they scroll, until they tap it */}
      {mainGroup && !joined && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-wine-2/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:hidden">
          <a href={mainGroup.url} target="_blank" rel="noopener noreferrer" onClick={joinClick} className="flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-[#25d366] text-[16px] font-extrabold text-white shadow-[0_14px_30px_-12px_rgba(37,211,102,0.9)]">
            <WhatsAppIcon className="size-6" /> Join the WhatsApp group
            <ArrowRight className="size-5" strokeWidth={2.75} />
          </a>
        </div>
      )}
    </div>
  );
}
