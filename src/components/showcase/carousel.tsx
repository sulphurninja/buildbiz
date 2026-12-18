"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "cn";

/**
 * Horizontal scroll-snap carousel with round arrow buttons.
 * Swipe on mobile; arrows on sm+. Each child becomes one slide.
 */
export function SxCarousel({
  children,
  slideClassName,
  className,
  label,
}: {
  children: React.ReactNode;
  /** Width of each slide, e.g. "basis-[80%] sm:basis-[45%] lg:basis-[31%]" */
  slideClassName: string;
  className?: string;
  label: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [edge, setEdge] = React.useState({ start: true, end: false });

  const update = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }, []);

  React.useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  const arrow =
    "absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-neutral-600/85 text-white shadow-lg transition hover:bg-neutral-800 disabled:pointer-events-none disabled:opacity-0 sm:flex";

  return (
    <div className={cn("relative", className)} role="region" aria-roledescription="carousel" aria-label={label}>
      <button type="button" aria-label="Previous" onClick={() => go(-1)} disabled={edge.start} className={cn(arrow, "-left-2 lg:-left-5")}>
        <ChevronLeft className="size-5" />
      </button>
      <div ref={ref} className="sx-snap -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 sm:mx-0 sm:scroll-px-0 sm:px-0 lg:gap-6">
        {React.Children.map(children, (child) => (
          <div className={cn("shrink-0 grow-0 snap-start", slideClassName)}>{child}</div>
        ))}
      </div>
      <button type="button" aria-label="Next" onClick={() => go(1)} disabled={edge.end} className={cn(arrow, "-right-2 lg:-right-5")}>
        <ChevronRight className="size-5" />
      </button>
    </div>
  );
}
