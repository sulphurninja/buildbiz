import Image from "next/image";
import { CalendarDays, Clock, MonitorPlay, X } from "lucide-react";
import { site } from "@/content/site";
import { agendaMeta, dur, t } from "@/content/dynamic";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { SxCheck, SxHeading, SxSection } from "@/components/showcase/kit";
import { inr } from "@/lib/utils";
import { SocialLinks } from "@/components/funnel/social-links";
import { VimeoVideo } from "@/components/funnel/vimeo-video";
import { Marked } from "@/components/funnel/marked";
import type { PageConfig } from "@/lib/site-config";
import { V3Cta, V3CtaMeta, V3CountdownTiles } from "@/components/v3/chrome";

const bonusTotal = site.bonuses.reduce((sum, b) => sum + b.value, 0);

/* ------------------------------------------------------------------ */

export function V3Hero({ page }: { page: PageConfig }) {
  const facts = [
    { icon: CalendarDays, label: "Date", value: `${site.event.dateLabel} (${site.event.dayLabel})` },
    { icon: Clock, label: "Time", value: `${site.event.timeLabel} · ${dur().allNights}` },
    { icon: MonitorPlay, label: "Venue", value: `Live on ${site.event.platform} — join from anywhere` },
  ];
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top,#e8edff_0%,#ffffff_60%)]">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-10 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:pb-24 lg:pt-16">
        <div className="text-center lg:text-left">
          <p className="inline-flex rounded-full bg-[#2f4ad9]/10 px-4 py-1.5 text-[13px] font-bold uppercase tracking-[0.12em] text-[#2f4ad9]">
            {t(page.badge)}
          </p>
          <h1 className="sx-font mt-5 text-[34px] font-extrabold leading-[1.08] tracking-tight text-balance sm:text-[48px] lg:text-[56px]">
            <Marked text={page.headline} mark={(s, i) => <span key={i} className="text-[#2f4ad9]">{s}</span>} />
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-neutral-600 sm:text-[19px] lg:mx-0">
            {t(page.subheadline)}
          </p>

          <ul className="mx-auto mt-7 max-w-md space-y-3 text-left lg:mx-0">
            {facts.map((f) => (
              <li key={f.label} className="flex items-center gap-3 rounded-xl border border-[#e4e7ee] bg-white px-4 py-3">
                <f.icon className="size-5 shrink-0 text-[#2f4ad9]" />
                <span className="text-[13px] font-bold uppercase tracking-wider text-neutral-400">{f.label}</span>
                <span className="text-[15.5px] font-semibold">{f.value}</span>
              </li>
            ))}
          </ul>

          <p className="mt-7 flex items-baseline justify-center gap-3 lg:justify-start">
            <span className="text-[20px] text-neutral-400 line-through">{inr(site.event.priceOriginal)}</span>
            <span className="sx-font text-[40px] font-extrabold leading-none">{inr(site.event.price)}</span>
            <span className="text-[15px] text-neutral-500">{site.event.gstNote} · {dur().allNights}</span>
          </p>
          <div className="mt-6 flex flex-col items-center gap-3 lg:items-start">
            <V3Cta source="v3-hero" />
            <V3CtaMeta className="lg:text-left" />
          </div>
        </div>

        <div className="mx-auto w-full max-w-sm lg:max-w-none">
          {page.videoUrl ? (
            <VimeoVideo url={page.videoUrl} title="About the workshop" className="rounded-[24px] shadow-[0_30px_60px_-30px_#101c4a]" />
          ) : (
            <div className="relative aspect-square overflow-hidden rounded-[32px] bg-[#101c4a] shadow-[0_30px_60px_-30px_#101c4a]">
              <Image src="/gallery/amit-portrait.png" alt={site.mentor.name} fill priority sizes="(min-width:1024px) 420px, 90vw" className="object-cover" />
            </div>
          )}
          <div className={`relative mx-6 ${page.videoUrl ? "mt-4" : "-mt-10"} rounded-2xl bg-white px-5 py-4 text-center shadow-[0_20px_40px_-20px_rgb(0_0_0/0.45)]`}>
            <p className="sx-font text-[20px] font-extrabold uppercase tracking-wide">{site.mentor.name}</p>
            <p className="text-[14px] text-neutral-500">Creator of the BUILD → AUTOMATE → SYSTEMIZE → SCALE method</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function V3Agenda() {
  return (
    <SxSection id="agenda" tone="alt">
      <SxHeading title={`${dur().nightAdj} Implementation Agenda`} lead={`${dur().cap(dur().wordEvenings)}. Six working systems. You build along with us, live.`} />
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {site.days.map((d, di) => (
          <article key={d.label} className="overflow-hidden rounded-3xl border border-[#e4e7ee] bg-white">
            <div className="bg-[#101c4a] px-6 py-5 text-white">
              <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-[#7dd3fc]">
                {agendaMeta(di).label} · {agendaMeta(di).date}
              </p>
              <h3 className="sx-font mt-1.5 text-[21px] font-bold leading-snug">{d.theme}</h3>
            </div>
            <ol className="divide-y divide-[#e4e7ee]">
              {d.modules.map((m) => (
                <li key={m.n} className="flex gap-4 px-6 py-5">
                  <span className="sx-font flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#2f4ad9] text-[15px] font-bold text-white">{m.n}</span>
                  <div>
                    <p className="sx-font text-[17px] font-bold">{m.title}</p>
                    <p className="mt-1 text-[15px] text-neutral-600">{m.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </article>
        ))}
      </div>
    </SxSection>
  );
}

/* ------------------------------------------------------------------ */

export function V3BeforeAfter() {
  return (
    <SxSection id="before-after">
      <div className="grid gap-6 md:grid-cols-2">
        <article className="rounded-3xl border border-[#fbd5d5] bg-[#fff6f6] p-7 sm:p-9">
          <h2 className="sx-font text-[28px] font-extrabold sm:text-[32px]">Before The Workshop</h2>
          <ul className="mt-6 space-y-4">
            {site.before.map((b) => (
              <li key={b} className="flex items-start gap-3 text-[16.5px]">
                <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-[4px] bg-[#e5484d] text-white">
                  <X className="size-3.5" strokeWidth={3.5} />
                </span>
                {b}
              </li>
            ))}
          </ul>
        </article>
        <article className="rounded-3xl border border-[#c9ecd6] bg-[#f3fbf6] p-7 sm:p-9">
          <h2 className="sx-font text-[28px] font-extrabold sm:text-[32px]">After The Workshop</h2>
          <ul className="mt-6 space-y-4">
            {site.after.map((a) => (
              <li key={a} className="flex items-start gap-3 text-[16.5px]">
                <SxCheck className="mt-0.5" />
                {a}
              </li>
            ))}
          </ul>
        </article>
      </div>
    </SxSection>
  );
}

/* ------------------------------------------------------------------ */

export function V3Problems() {
  return (
    <SxSection id="problems" tone="alt">
      <SxHeading eyebrow="Sound familiar?" title={`The ${site.pains.length} Business Problems This Workshop Solves`} />
      <ol className="mx-auto mt-12 grid max-w-5xl gap-4 md:grid-cols-2">
        {site.pains.map((p, i) => (
          <li key={p.title} className="flex gap-4 rounded-2xl border border-[#e4e7ee] bg-white p-6">
            <span className="sx-font text-[34px] font-extrabold leading-none text-[#2f4ad9]/25">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="sx-font text-[18px] font-bold leading-snug">{p.title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-neutral-600">{p.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </SxSection>
  );
}

/* ------------------------------------------------------------------ */

export function V3Mentor() {
  const m = site.mentor;
  return (
    <SxSection id="mentor">
      <SxHeading title="Meet Your Mentor" />
      <div className="mt-12 grid items-center gap-10 rounded-3xl border border-[#e4e7ee] bg-[#f3f5fa] p-6 sm:p-10 lg:grid-cols-[340px_1fr]">
        <div className="relative mx-auto aspect-square w-full max-w-[340px] overflow-hidden rounded-3xl bg-[#101c4a]">
          <Image src="/gallery/amit-portrait.png" alt={m.name} fill sizes="340px" className="object-cover" />
        </div>
        <div>
          <p className="sx-font text-[30px] font-extrabold">{m.name}</p>
          <p className="text-[16px] font-semibold text-[#2f4ad9]">{m.role}</p>
          {m.bio.map((b) => (
            <p key={b} className="mt-4 text-[16.5px] leading-relaxed text-neutral-700">
              {b}
            </p>
          ))}
          <ul className="mt-5 space-y-3">
            {m.credentials.map((c) => (
              <li key={c} className="flex items-center gap-3 text-[16px] font-medium">
                <SxCheck />
                {c}
              </li>
            ))}
          </ul>
          <blockquote className="mt-6 border-l-4 border-[#2f4ad9] pl-4 text-[16px] font-semibold italic leading-relaxed">“{m.quote}”</blockquote>
          <dl className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {m.stats.map((s) => (
              <div key={s.label} className="rounded-xl bg-white p-4 text-center">
                <dt className="sx-font text-[24px] font-extrabold text-[#101c4a]">{s.value}</dt>
                <dd className="mt-1 text-[12.5px] leading-tight text-neutral-500">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </SxSection>
  );
}

/* ------------------------------------------------------------------ */

export function V3Pricing() {
  const includes = [
    `${dur().cap(dur().liveNights)} — ${site.event.dateLabel}, ${site.event.timeLabel}`,
    "6 working AI systems, built with you on screen",
    "The BUILD → AUTOMATE → SYSTEMIZE → SCALE playbook",
    `${site.bonuses.length} bonuses worth ${inr(bonusTotal)}`,
    "Joining link on WhatsApp right after you register",
  ];
  return (
    <SxSection id="pricing" tone="alt">
      <SxHeading title="Reserve Your Seat" lead={`One pass. ${dur().cap(dur().allNights)}. Everything included.`} />
      <div className="mx-auto mt-12 max-w-xl overflow-hidden rounded-3xl border-2 border-[#2f4ad9] bg-white shadow-[0_30px_60px_-30px_#2f4ad9]">
        <p className="bg-[#2f4ad9] py-2.5 text-center text-[13px] font-bold uppercase tracking-[0.16em] text-white">Early bird · this batch only</p>
        <div className="p-7 sm:p-9">
          <p className="sx-font text-[24px] font-extrabold">Workshop Pass</p>
          <p className="mt-3 flex items-baseline gap-3">
            <span className="text-[22px] text-neutral-400 line-through">{inr(site.event.priceOriginal)}</span>
            <span className="sx-font text-[52px] font-extrabold leading-none">{inr(site.event.price)}</span>
            <span className="text-[16px] text-neutral-500">{site.event.gstNote}</span>
          </p>
          <ul className="mt-7 space-y-3.5">
            {includes.map((i) => (
              <li key={i} className="flex items-start gap-3 text-[16px]">
                <SxCheck className="mt-0.5" />
                {i}
              </li>
            ))}
          </ul>
          <V3Cta source="v3-pricing" className="mt-8 w-full">
            Buy My Pass @ {inr(site.event.price)}
          </V3Cta>
          <V3CtaMeta className="mt-3" />
        </div>
      </div>
    </SxSection>
  );
}

/* ------------------------------------------------------------------ */

export function V3Testimonials() {
  return (
    <SxSection id="reviews">
      <SxHeading title="What Business Owners Say" />
      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {site.testimonials.map((t) => (
          <article key={t.name} className="flex flex-col overflow-hidden rounded-3xl border border-[#e4e7ee] bg-white">
            <div className="relative aspect-[16/9]">
              <Image src={t.image} alt={t.name} fill sizes="(min-width:640px) 540px, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-[18px] text-[#f5a524]" aria-label="5 out of 5 stars">★★★★★</p>
              <h3 className="sx-font mt-2 text-[20px] font-bold leading-snug">“{t.headline}”</h3>
              <p className="mt-2 text-[15.5px] leading-relaxed text-neutral-600">{t.body}</p>
              <p className="mt-auto pt-5 text-[15px] font-bold">
                {t.name} <span className="font-normal text-neutral-500">· {t.meta}</span>
              </p>
            </div>
          </article>
        ))}
      </div>
    </SxSection>
  );
}

/* ------------------------------------------------------------------ */

export function V3Bonuses() {
  return (
    <SxSection id="bonuses" tone="alt">
      <SxHeading title="Exclusive Bonuses Included With Your Pass" />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {site.bonuses.map((b, i) => (
          <article key={b.name} className="flex flex-col overflow-hidden rounded-2xl border border-[#e4e7ee] bg-white">
            <div className="relative aspect-[4/3]">
              <Image src={b.image} alt="" fill sizes="(min-width:1024px) 270px, (min-width:640px) 45vw, 100vw" className="object-cover" />
              <span className="absolute left-3 top-3 rounded-full bg-[#101c4a] px-3 py-1 text-[12px] font-bold text-white">Bonus #{i + 1}</span>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="sx-font text-[18px] font-bold leading-snug">{b.name}</h3>
              <p className="mt-1.5 text-[15px] text-neutral-600">{b.body}</p>
              <p className="mt-auto pt-4 text-[15px] font-bold text-[#22a35a]">Worth {inr(b.value)}</p>
            </div>
          </article>
        ))}
      </div>
      <p className="sx-font mt-10 text-center text-[24px] font-extrabold sm:text-[28px]">
        Total Bonus Value: <span className="text-[#2f4ad9]">{inr(bonusTotal)}+</span>
      </p>
    </SxSection>
  );
}

/* ------------------------------------------------------------------ */

export function V3OnlyQuestion() {
  return (
    <section className="bg-[#0a1433] text-white">
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-8 lg:py-24">
        <p className="text-[13px] font-bold uppercase tracking-[0.2em] text-[#7dd3fc]">The only question that matters now</p>
        <h2 className="sx-font mt-4 text-[30px] font-extrabold leading-tight text-balance sm:text-[44px]">
          Will you build your AI systems this month — or watch a competitor do it first?
        </h2>
        <ul className="mx-auto mt-8 grid max-w-2xl gap-3 text-left sm:grid-cols-2">
          {["Every month without systems costs you leads", "Your team's repetitive work isn't going away", "Tools alone won't fix it — architecture will", `It's ${dur().evenings} and ${inr(site.event.price)}`].map((l) => (
            <li key={l} className="flex items-start gap-3 rounded-xl bg-white/5 px-4 py-3 text-[15.5px]">
              <SxCheck className="mt-0.5" />
              {l}
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-col items-center gap-3">
          <V3Cta source="v3-question" />
          <V3CtaMeta onDark />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function V3Faq() {
  return (
    <SxSection id="faq">
      <SxHeading title="Frequently Asked Questions" />
      <Accordion type="single" collapsible className="mx-auto mt-10 max-w-3xl space-y-3">
        {site.faq.map((f) => (
          <AccordionItem key={f.q} value={f.q} className="rounded-2xl border border-[#e4e7ee] bg-white px-5 last:border-b">
            <AccordionTrigger className="sx-font py-5 text-[17px] font-bold hover:no-underline">{f.q}</AccordionTrigger>
            <AccordionContent className="pb-5 text-[15.5px] leading-relaxed text-neutral-600">{t(f.a)}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </SxSection>
  );
}

/* ------------------------------------------------------------------ */

export function V3Countdown() {
  return (
    <SxSection id="countdown" tone="alt">
      <SxHeading title="Time Left Until the Workshop" />
      <div className="mx-auto mt-10 max-w-2xl">
        <V3CountdownTiles />
      </div>
      <div className="mt-10 flex flex-col items-center gap-3">
        <V3Cta source="v3-countdown" />
        <V3CtaMeta />
      </div>
    </SxSection>
  );
}

export function V3Footer() {
  return (
    <footer className="border-t border-[#e4e7ee] bg-white pb-28 pt-10">
      <div className="mx-auto max-w-6xl px-4 text-center sm:px-8">
        <p className="sx-font text-[18px] font-extrabold">{site.brand.name}</p>
        <p className="mt-1 text-[13px] font-semibold tracking-[0.12em] text-[#2f4ad9]">BUILD → AUTOMATE → SYSTEMIZE → SCALE</p>
        <SocialLinks className="mt-4 text-[#0a0a0a]" />
        <p className="mt-3 text-[12px] text-neutral-400">© {site.brand.company}. All rights reserved.</p>
      </div>
    </footer>
  );
}
