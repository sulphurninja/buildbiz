"use client";

import * as React from "react";
import { cn } from "cn";
import { site } from "@/content/site";
import { useFunnel } from "@/components/funnel/funnel-provider";
import { pad, useCountdown } from "@/components/funnel/use-countdown";

import { inr } from "@/lib/utils";

/** Big rounded royal-blue CTA with the pointing-hand lead-in. */
export function V3Cta({
  source,
  children = "Yes, I Want to Scale My Business With AI",
  className,
  size = "lg",
}: {
  source: string;
  children?: React.ReactNode;
  className?: string;
  size?: "md" | "lg";
}) {
  const { openReserve } = useFunnel();
  return (
    <button
      type="button"
      onClick={() => openReserve(source)}
      className={cn(
        "sx-font inline-flex items-center justify-center gap-2.5 rounded-full bg-[#2f4ad9] font-bold text-white shadow-[0_14px_30px_-12px_#2f4ad9] transition hover:-translate-y-0.5 hover:bg-[#2840c4] active:translate-y-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2f4ad9]/35",
        size === "lg" ? "min-h-15 px-7 py-3 text-[17px] sm:px-12 sm:text-[20px]" : "min-h-12 px-5 text-[15px]",
        className,
      )}
    >
      <span aria-hidden>👉</span>
      <span className="text-balance">{children}</span>
    </button>
  );
}

/** Seats + date line under a CTA. */
export function V3CtaMeta({ className, onDark }: { className?: string; onDark?: boolean }) {
  const { seatsLeft } = useFunnel();
  return (
    <p className={cn("text-center text-[14px]", onDark ? "text-white/70" : "text-neutral-500", className)} suppressHydrationWarning>
      {site.event.dateLabel} · {site.event.timeLabel} · Live on {site.event.platform} ·{" "}
      <span className={cn("font-bold", onDark ? "text-white" : "text-[#e5484d]")}>only {seatsLeft} seats left</span>
    </p>
  );
}

/** Thin navy strip at the very top with a live countdown. */
export function V3TopBar() {
  const c = useCountdown(site.event.startsAt);
  const text = !c.ready ? "--d --h --m --s" : `${c.days}d ${pad(c.hours)}h ${pad(c.minutes)}m ${pad(c.seconds)}s`;
  return (
    <div className="bg-[#0a1433] px-4 py-2.5 text-center text-[13px] font-medium text-white sm:text-[14px]" suppressHydrationWarning>
      {c.done ? (
        <span className="text-white/80">Registrations open for the next batch · {inr(site.event.price)} early-bird price</span>
      ) : (
        <>
          <span className="text-white/70">Price goes up to {inr(site.event.priceOriginal)} in </span>
          <span className="font-bold tabular-nums text-[#7dd3fc]">{text}</span>
        </>
      )}
    </div>
  );
}

/** "Days left" countdown tiles. */
export function V3CountdownTiles() {
  const c = useCountdown(site.event.startsAt);
  const items = [
    { v: c.days, l: "Days" },
    { v: c.hours, l: "Hours" },
    { v: c.minutes, l: "Minutes" },
    { v: c.seconds, l: "Seconds" },
  ];
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-4">
      {items.map((it) => (
        <div key={it.l} className="rounded-2xl bg-white px-2 py-4 text-center shadow-[0_10px_30px_-18px_rgb(0_0_0/0.4)] sm:px-6 sm:py-5">
          <p className="sx-font text-[32px] font-extrabold tabular-nums leading-none text-[#101c4a] sm:text-[48px]" suppressHydrationWarning>
            {c.ready ? pad(it.v) : "--"}
          </p>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500 sm:text-[13px]">{it.l}</p>
        </div>
      ))}
    </div>
  );
}

/** Sticky bottom bar that appears after the hero. */
export function V3StickyBar() {
  const { seatsLeft } = useFunnel();
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      aria-hidden={!visible}
      className={cn(
        "fixed inset-x-0 bottom-0 z-50 border-t border-black/10 bg-white/95 shadow-[0_-12px_40px_-20px_rgb(0_0_0/0.35)] backdrop-blur transition-transform duration-500",
        visible ? "translate-y-0" : "translate-y-full",
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <div className="min-w-0 leading-tight">
          <p className="flex items-baseline gap-2">
            <span className="sx-font text-[22px] font-extrabold text-[#0a0a0a]">{inr(site.event.price)}</span>
            <span className="text-[14px] text-neutral-400 line-through">{inr(site.event.priceOriginal)}</span>
            <span className="text-[12px] text-neutral-500">{site.event.gstNote}</span>
          </p>
          <p className="truncate text-[12px] text-neutral-500" suppressHydrationWarning>
            {seatsLeft} seats left · {site.event.dateLabel}
          </p>
        </div>
        <V3Cta source="v3-sticky" size="md" className="shrink-0">
          Reserve My Seat
        </V3Cta>
      </div>
    </div>
  );
}
