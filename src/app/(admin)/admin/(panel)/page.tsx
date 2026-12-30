"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, CircleDashed, IndianRupee, MousePointerClick, Percent, ShoppingBag } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Empty, PageHeader, Panel, StatCard, inr, when } from "@/components/admin/kit";
import { useAdmin } from "@/components/admin/shell";
import { campaignOf, sourceOf, useEvents } from "@/components/admin/use-events";
import { PAGE_KEYS, pixelFor, thankYouPixel } from "@/lib/site-config";

const DAYS = 14;
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export default function Dashboard() {
  const { saved, storage } = useAdmin();
  const { events, error } = useEvents();
  const [now] = React.useState(() => Date.now());
  const all = events ?? [];
  const purchases = all.filter((e) => e.type === "purchase");
  const clicks = all.filter((e) => e.type === "click");
  const revenue = purchases.reduce((t, e) => t + (e.amount ?? saved.event.price), 0);
  const rate = clicks.length ? Math.round((purchases.length / clicks.length) * 100) : 0;

  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (DAYS - 1 - i));
    const k = dayKey(d);
    const on = (list: typeof all) => list.filter((e) => dayKey(new Date(e.createdAt)) === k).length;
    return { label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }), clicks: on(clicks), purchases: on(purchases) };
  });
  const peak = Math.max(1, ...days.map((d) => d.clicks));

  const byCampaign = Object.entries(
    purchases.reduce<Record<string, number>>((m, e) => {
      const k = campaignOf(e) || `(${sourceOf(e)})`;
      m[k] = (m[k] ?? 0) + 1;
      return m;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const start = new Date(saved.event.startsAt);
  const daysToGo = Math.ceil((start.getTime() - now) / 864e5);
  const checklist = [
    { done: storage.driver === "mongodb", label: "Database connected", href: "/admin/settings" },
    { done: PAGE_KEYS.every((k) => pixelFor(saved, k)) && Boolean(thankYouPixel(saved, null)), label: "Meta Pixel on every page", href: "/admin/tracking" },
    { done: saved.thankYou.whatsappGroups.some((g) => g.url), label: "WhatsApp group link added", href: "/admin/thank-you" },
    { done: daysToGo > 0, label: daysToGo > 0 ? `Workshop date is ${daysToGo} day${daysToGo === 1 ? "" : "s"} away` : "Workshop date has passed: set the next one", href: "/admin/workshop" },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description={`${saved.event.title} · ${saved.event.dateLabel}, ${saved.event.timeLabel}`} />

      {error ? (
        <div className="rounded-xl border bg-card">
          <Empty title="Couldn't load numbers" description={error} />
        </div>
      ) : !events ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={ShoppingBag} label="Purchases" value={String(purchases.length)} sub="Buyers who reached the thank-you page" />
            <StatCard icon={MousePointerClick} label="Register clicks" value={String(clicks.length)} sub="Sent to the payment page" />
            <StatCard icon={Percent} label="Click to purchase" value={`${rate}%`} sub="Of people who clicked Register" />
            <StatCard icon={IndianRupee} label="Revenue" value={inr(revenue)} sub="Before GST and fees" />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
            <Panel title="Last 14 days" description="Register clicks, with purchases in gold">
              <div className="px-5 pb-5 pt-6">
                <div className="flex h-40 items-end gap-1.5">
                  {days.map((d) => (
                    <div key={d.label} className="group relative flex h-full flex-1 items-end" title={`${d.label}: ${d.clicks} clicks, ${d.purchases} purchases`}>
                      <div className="relative w-full rounded-t-sm bg-muted transition-colors group-hover:bg-accent" style={{ height: `${Math.max(2, (d.clicks / peak) * 100)}%` }}>
                        <div className="absolute inset-x-0 bottom-0 rounded-t-sm bg-[var(--ad-gold)]" style={{ height: d.clicks ? `${Math.min(100, (d.purchases / d.clicks) * 100)}%` : 0 }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
                  <span>{days[0].label}</span>
                  <span>{days[DAYS - 1].label}</span>
                </div>
              </div>
            </Panel>

            <Panel title="Setup" description="What's ready and what isn't">
              <ul className="divide-y">
                {checklist.map((c) => (
                  <li key={c.label}>
                    <Link href={c.href} className="flex items-center gap-3 px-5 py-3 text-sm transition-colors hover:bg-muted/50">
                      {c.done ? <CheckCircle2 className="size-4 text-[var(--ad-good)]" /> : <CircleDashed className="size-4 text-[var(--ad-warn)]" />}
                      <span className={c.done ? "text-muted-foreground" : "font-medium"}>{c.label}</span>
                      <ArrowUpRight className="ml-auto size-3.5 text-muted-foreground" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Panel title="By landing page" description="Which page design converts">
              <ul className="divide-y">
                {PAGE_KEYS.map((k) => {
                  const c = clicks.filter((e) => e.page === k).length;
                  const p = purchases.filter((e) => e.page === k).length;
                  return (
                    <li key={k} className="flex items-center gap-4 px-5 py-3 text-sm">
                      <span className="flex-1 font-medium">{saved.pages[k].name}</span>
                      <span className="tabular text-muted-foreground">{c} clicks</span>
                      <span className="tabular w-24 text-right font-medium">{p} purchases</span>
                    </li>
                  );
                })}
              </ul>
            </Panel>
            <Panel title="Top campaigns" description="By purchases">
              {byCampaign.length ? (
                <ul className="divide-y">
                  {byCampaign.map(([name, n]) => (
                    <li key={name} className="flex items-center gap-4 px-5 py-3 text-sm">
                      <span className="flex-1 truncate">{name}</span>
                      <span className="tabular font-medium">{n}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty title="No campaign data yet" description="Add UTM tags to your ad links and purchases will be grouped here." />
              )}
            </Panel>
          </div>

          <Panel
            className="mt-4"
            title="Recent purchases"
            action={
              <Link href="/admin/leads" className="text-xs font-medium text-muted-foreground hover:text-foreground">
                View all
              </Link>
            }
          >
            {purchases.length ? (
              <ul className="divide-y">
                {purchases.slice(0, 6).map((e) => (
                  <li key={e.id} className="flex items-center gap-4 px-5 py-3 text-sm">
                    <span className="tabular w-32 shrink-0 text-muted-foreground">{when(e.createdAt)}</span>
                    <span className="flex-1 truncate font-mono text-[13px]">{e.email || e.paymentId}</span>
                    <span className="truncate text-muted-foreground">{campaignOf(e) || sourceOf(e)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty title="No purchases yet" description="They appear here as soon as a buyer returns from Razorpay to the thank-you page." />
            )}
          </Panel>
        </>
      )}
    </>
  );
}
