import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "cn";

/**
 * Building blocks for the shared showcase sections. Colours come from the
 * --sx-* tokens set by a theme class (.sx-v1 / .sx-v2 / .sx-v3) on an ancestor.
 */

export type SxTone = "plain" | "alt" | "dark";

export function SxSection({
  id,
  tone = "plain",
  className,
  innerClassName,
  children,
}: {
  id?: string;
  tone?: SxTone;
  className?: string;
  innerClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "text-(--sx-ink)",
        tone === "plain" && "bg-(--sx-surface)",
        tone === "alt" && "bg-(--sx-surface-2)",
        tone === "dark" && "sx-circuit text-white",
        className,
      )}
    >
      <div className={cn("mx-auto max-w-6xl px-4 py-16 sm:px-8 lg:py-20", innerClassName)}>{children}</div>
    </section>
  );
}

export function SxHeading({
  eyebrow,
  title,
  lead,
  onDark,
  className,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  lead?: React.ReactNode;
  onDark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto max-w-4xl text-center", className)}>
      {eyebrow ? (
        <p className={cn("text-[12px] font-bold uppercase tracking-[0.18em]", onDark ? "text-white/60" : "text-(--sx-accent)")}>{eyebrow}</p>
      ) : null}
      <h2 className="sx-font mt-2 text-[28px] font-extrabold leading-[1.12] tracking-tight text-balance sm:text-[38px] lg:text-[44px]">{title}</h2>
      {lead ? (
        <p className={cn("mx-auto mt-4 max-w-2xl text-[16px] leading-relaxed text-pretty sm:text-[17px]", onDark ? "text-white/75" : "text-(--sx-muted)")}>
          {lead}
        </p>
      ) : null}
    </div>
  );
}

/** Green square check, like a ✅ but crisp. */
export function SxCheck({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex size-5 shrink-0 items-center justify-center rounded-[4px] bg-(--sx-check) text-white", className)}>
      <Check className="size-3.5" strokeWidth={3.5} />
    </span>
  );
}

/** Square number badge (1, 2, 3…) used in the "6 ways" cards. */
export function SxNum({ n }: { n: number }) {
  return (
    <span className="sx-font inline-flex size-7 shrink-0 items-center justify-center rounded-[5px] bg-(--sx-accent) text-[15px] font-bold text-white">
      {n}
    </span>
  );
}
