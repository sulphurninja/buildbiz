import * as React from "react";
import Image from "next/image";
import { ArrowRight, Briefcase, Building2, Factory, GraduationCap, HeartPulse, Hotel, Store, Truck } from "lucide-react";
import { cn } from "cn";
import { site } from "@/content/site";
import { t } from "@/content/dynamic";
import { brands, eventVideos, industriesTransform, methodology, sixWays, useCases, whoFor, type IndustryIcon } from "@/content/showcase";
import { SxCarousel } from "@/components/showcase/carousel";
import { SxCheck, SxHeading, SxNum, SxSection, type SxTone } from "@/components/showcase/kit";

type Common = { cta?: React.ReactNode; tone?: SxTone; id?: string };

function CtaRow({ cta }: { cta?: React.ReactNode }) {
  return cta ? <div className="mt-10 flex justify-center">{cta}</div> : null;
}

/* ------------------------------------------------------------------ */
/* BUILD → AUTOMATE → SYSTEMIZE → SCALE                                */
/* ------------------------------------------------------------------ */

export function SxMethodology({ cta, tone = "plain", id = "methodology" }: Common) {
  return (
    <SxSection id={id} tone={tone}>
      <SxHeading
        eyebrow={methodology.eyebrow}
        title={
          <span className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            {site.framework.map((f, i) => (
              <span key={f.name} className="inline-flex items-center gap-3">
                <span className={i === site.framework.length - 1 ? "text-(--sx-accent)" : undefined}>{f.name}</span>
                {i < site.framework.length - 1 && <ArrowRight className="size-6 text-(--sx-accent) sm:size-8" strokeWidth={2.5} />}
              </span>
            ))}
          </span>
        }
        lead={methodology.lead}
      />
      <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {site.framework.map((f, i) => (
          <li key={f.name} className="relative rounded-2xl border border-(--sx-line) bg-(--sx-card) p-6 shadow-[0_10px_30px_-18px_rgb(0_0_0/0.25)]">
            <span className="sx-font text-[13px] font-bold tracking-[0.18em] text-(--sx-muted)">STEP {f.step}</span>
            <h3 className="sx-font mt-2 text-[26px] font-extrabold tracking-tight text-(--sx-accent)">{f.name}</h3>
            <p className="mt-2 text-[16px] font-semibold leading-snug">{f.headline}</p>
            <p className="mt-2 text-[14px] leading-snug text-(--sx-muted)">{f.body}</p>
            {i < site.framework.length - 1 && (
              <ArrowRight
                aria-hidden
                className="absolute -right-[22px] top-1/2 z-10 hidden size-7 -translate-y-1/2 rounded-full bg-(--sx-accent) p-1.5 text-white lg:block"
              />
            )}
          </li>
        ))}
      </ol>
      <CtaRow cta={cta} />
    </SxSection>
  );
}

/* ------------------------------------------------------------------ */
/* Real AI use cases table                                             */
/* ------------------------------------------------------------------ */

export function SxUseCases({ cta, tone = "alt", id = "use-cases" }: Common) {
  return (
    <SxSection id={id} tone={tone}>
      <SxHeading title={useCases.title} lead={useCases.lead} />

      {/* Desktop / tablet: real table */}
      <div className="mt-12 hidden overflow-hidden rounded-3xl border border-(--sx-line) bg-(--sx-card) shadow-[0_20px_50px_-30px_rgb(0_0_0/0.35)] md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-(--sx-head) text-white">
              <th className="w-[24%] px-6 py-5 text-[13px] font-bold uppercase tracking-[0.12em]">Business area</th>
              <th className="w-[28%] border-l border-white/15 px-6 py-5 text-[13px] font-bold uppercase tracking-[0.12em]">Real AI use cases</th>
              <th className="border-l border-white/15 px-6 py-5 text-[13px] font-bold uppercase tracking-[0.12em]">What AI can help you do</th>
            </tr>
          </thead>
          <tbody>
            {useCases.rows.map((row, ri) =>
              row.items.map((item, ii) => (
                <tr key={item.name} className={cn("border-t border-(--sx-line)", ri % 2 === 1 && "bg-(--sx-surface-2)/60")}>
                  {ii === 0 && (
                    <th scope="rowgroup" rowSpan={row.items.length} className="sx-font border-r border-(--sx-line) px-6 align-middle text-[17px] font-bold">
                      {row.area}
                    </th>
                  )}
                  <td className="sx-font border-r border-(--sx-line) px-6 py-5 text-[16px] font-bold text-(--sx-head)">{item.name}</td>
                  <td className="px-6 py-5 text-[15.5px] text-(--sx-muted)">{item.does}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked cards */}
      <div className="mt-10 space-y-4 md:hidden">
        {useCases.rows.map((row) => (
          <div key={row.area} className="overflow-hidden rounded-2xl border border-(--sx-line) bg-(--sx-card)">
            <p className="sx-font bg-(--sx-head) px-5 py-3 text-[15px] font-bold text-white">{row.area}</p>
            <ul className="divide-y divide-(--sx-line)">
              {row.items.map((item) => (
                <li key={item.name} className="px-5 py-4">
                  <p className="sx-font text-[15.5px] font-bold text-(--sx-head)">{item.name}</p>
                  <p className="mt-1 text-[14.5px] leading-snug text-(--sx-muted)">{item.does}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <CtaRow cta={cta} />
    </SxSection>
  );
}

/* ------------------------------------------------------------------ */
/* 6 ways                                                              */
/* ------------------------------------------------------------------ */

export function SxSixWays({ cta, tone = "plain", id = "six-ways" }: Common) {
  return (
    <SxSection id={id} tone={tone}>
      <SxHeading title={t(sixWays.title)} />
      <div className="mt-12 grid gap-5 md:grid-cols-2 lg:gap-7">
        {sixWays.items.map((w, i) => (
          <article key={w.title} className="flex flex-col rounded-2xl border border-(--sx-line) bg-(--sx-card) p-6 shadow-[0_10px_34px_-20px_rgb(0_0_0/0.3)] sm:p-8">
            <h3 className="sx-font flex items-start gap-3 text-[20px] font-bold leading-snug sm:text-[22px]">
              <SxNum n={i + 1} />
              <span>{w.title}</span>
            </h3>
            <p className="mt-5 text-[16px] font-bold">{t(w.intro)}</p>
            <ul className={cn("mt-4", "inline" in w && w.inline ? "flex flex-wrap gap-x-5 gap-y-3" : "space-y-3")}>
              {w.points.map((p) => (
                <li key={p} className="flex items-center gap-3 text-[16px]">
                  <SxCheck />
                  {p}
                </li>
              ))}
            </ul>
            <p className="mt-auto pt-6 text-[15px] leading-relaxed text-(--sx-muted)">{w.outro}</p>
          </article>
        ))}
      </div>
      <CtaRow cta={cta} />
    </SxSection>
  );
}

/* ------------------------------------------------------------------ */
/* Who this is for — photo cards                                       */
/* ------------------------------------------------------------------ */

export function SxWhoFor({ cta, tone = "alt", id = "who-for" }: Common) {
  return (
    <SxSection id={id} tone={tone}>
      <SxHeading title={whoFor.title} lead={whoFor.lead} />
      <SxCarousel label="Who this is for" className="mt-12" slideClassName="basis-[82%] sm:basis-[46%] lg:basis-[31.5%]">
        {whoFor.cards.map((c) => (
          <article key={c.title} className="flex h-full flex-col rounded-3xl border border-(--sx-line) bg-(--sx-card) p-4 pb-6 text-center">
            <div className="relative aspect-[3/2] overflow-hidden rounded-2xl">
              <Image src={c.image} alt="" fill sizes="(min-width:1024px) 360px, (min-width:640px) 45vw, 80vw" className="object-cover" />
            </div>
            <h3 className="sx-font mt-5 text-[21px] font-extrabold leading-tight text-balance">{c.title}</h3>
            <p className="mt-2 text-[15.5px] leading-snug text-(--sx-muted)">{c.body}</p>
          </article>
        ))}
      </SxCarousel>
      <CtaRow cta={cta} />
    </SxSection>
  );
}

/* ------------------------------------------------------------------ */
/* Industries we transform — dark band                                 */
/* ------------------------------------------------------------------ */

const INDUSTRY_ICONS: Record<IndustryIcon, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  factory: Factory,
  truck: Truck,
  store: Store,
  briefcase: Briefcase,
  health: HeartPulse,
  building: Building2,
  school: GraduationCap,
  hotel: Hotel,
};

export function SxIndustries({ cta, id = "industries-transform" }: Omit<Common, "tone">) {
  return (
    <SxSection id={id} tone="dark">
      <SxHeading onDark title={industriesTransform.title} />
      <SxCarousel label="Industries" className="mt-12" slideClassName="basis-[70%] sm:basis-[40%] lg:basis-[23%]">
        {industriesTransform.cards.map((c) => {
          const Icon = INDUSTRY_ICONS[c.icon];
          return (
            <article key={c.title} className="flex h-full flex-col items-center rounded-2xl bg-white px-5 py-8 text-center text-neutral-900 shadow-xl">
              <span className="flex size-24 items-center justify-center rounded-3xl bg-(--sx-dark) shadow-[0_0_0_3px_color-mix(in_oklab,var(--sx-glow)_45%,transparent),0_0_30px_-4px_var(--sx-glow)]">
                <Icon className="size-11 text-(--sx-glow) drop-shadow-[0_0_8px_var(--sx-glow)]" strokeWidth={1.75} />
              </span>
              <h3 className="sx-font mt-6 text-[21px] font-bold leading-tight">{c.title}</h3>
              <p className="mt-2 text-[15px] text-neutral-600">{c.sub}</p>
            </article>
          );
        })}
      </SxCarousel>
      <CtaRow cta={cta} />
    </SxSection>
  );
}

/* ------------------------------------------------------------------ */
/* Event videos / moments                                              */
/* ------------------------------------------------------------------ */

export function SxEventVideos({
  cta,
  tone = "alt",
  id = "event-videos",
  hideWithoutVideos,
}: Common & { /** Render nothing until real videos are added (for pages that already have a photo gallery). */ hideWithoutVideos?: boolean }) {
  const hasVideos = eventVideos.some((v) => v.src);
  if (!hasVideos && hideWithoutVideos) return null;
  return (
    <SxSection id={id} tone={tone}>
      <SxHeading title={hasVideos ? "See What People Have To Say About Our Events" : "Moments From Our Events"} />
      <SxCarousel label="Event videos" className="mt-12" slideClassName="basis-[68%] sm:basis-[40%] lg:basis-[23.5%]">
        {eventVideos.map((v) => (
          <figure key={v.poster} className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-black shadow-lg">
            {v.src ? (
              <video src={v.src} poster={v.poster} controls preload="none" playsInline className="size-full object-cover" />
            ) : (
              <>
                <Image src={v.poster} alt={v.caption} fill sizes="(min-width:1024px) 270px, (min-width:640px) 40vw, 68vw" className="object-cover" />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 pb-4 pt-12 text-[15px] font-semibold text-white">
                  {v.caption}
                </figcaption>
              </>
            )}
          </figure>
        ))}
      </SxCarousel>
      <CtaRow cta={cta} />
    </SxSection>
  );
}

/* ------------------------------------------------------------------ */
/* Top brands adopting AI                                              */
/* ------------------------------------------------------------------ */

export function SxBrands({ tone = "plain", id = "brands" }: Omit<Common, "cta">) {
  return (
    <SxSection id={id} tone={tone}>
      <SxHeading title={brands.title} lead={brands.lead} />
      <div className="relative mt-10 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <div className="marquee-track flex w-max animate-marquee items-center [animation-duration:40s]">
          {[...brands.logos, ...brands.logos].map((b, i) => (
            <span key={`${b.name}-${i}`} className="flex h-16 shrink-0 items-center px-7 sm:h-20 sm:px-10" aria-hidden={i >= brands.logos.length || undefined}>
              <Image
                src={b.src}
                alt={i < brands.logos.length ? b.name : ""}
                width={160}
                height={56}
                unoptimized
                className="h-9 w-auto max-w-[150px] object-contain sm:h-11 sm:max-w-[170px]"
              />
            </span>
          ))}
        </div>
      </div>
      
    </SxSection>
  );
}
