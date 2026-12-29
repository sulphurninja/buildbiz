"use client";

import * as React from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Field, PageHeader, Section, StatusPill } from "@/components/admin/kit";
import { VideoField } from "@/components/admin/video-field";
import { useAdmin } from "@/components/admin/shell";
import { PAGE_KEYS, paymentUrlFor, pixelFor, type PageKey } from "@/lib/site-config";

/** Shows a headline with its *marked* words highlighted, the way the page will. */
function HeadlinePreview({ text }: { text: string }) {
  return (
    <p className="rounded-lg border border-dashed bg-muted/40 px-4 py-3 text-lg font-semibold leading-snug tracking-tight">
      {text.split(/\*([^*]+)\*/g).map((part, i) => (i % 2 ? <span key={i} className="text-[var(--ad-gold)]">{part}</span> : part))}
    </p>
  );
}

export default function LandingPages() {
  const { draft, update } = useAdmin();
  const [tab, setTab] = React.useState<PageKey>("v1");

  return (
    <>
      <PageHeader title="Landing pages" description="Each page has its own headline, search title, Meta Pixel and payment link. The workshop date and price come from the Workshop page." />
      <Tabs value={tab} onValueChange={(v) => setTab(v as PageKey)}>
        <TabsList>
          {PAGE_KEYS.map((k) => (
            <TabsTrigger key={k} value={k}>
              {draft.pages[k].name}
            </TabsTrigger>
          ))}
        </TabsList>
        {PAGE_KEYS.map((k) => {
          const p = draft.pages[k];
          const set = (patch: Partial<typeof p>) => update((d) => void Object.assign(d.pages[k], patch));
          return (
            <TabsContent key={k} value={k} className="mt-6">
              <div className="mb-8 flex flex-wrap items-center gap-3 rounded-xl border bg-card px-5 py-4 shadow-xs">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{p.name}</p>
                  <p className="truncate font-mono text-xs text-muted-foreground">{p.path}</p>
                </div>
                <StatusPill tone={pixelFor(draft, k) ? "good" : "warn"}>{pixelFor(draft, k) ? `Pixel ${pixelFor(draft, k)}` : "No pixel"}</StatusPill>
                <Button variant="outline" size="sm" asChild>
                  <a href={p.path} target="_blank" rel="noopener noreferrer">
                    Open page <ExternalLink className="size-3.5" />
                  </a>
                </Button>
              </div>

              <Section title="Hero" description="The first thing visitors read. Put *asterisks* around words to highlight them. Write {nights}, {live_nights}, {days}, {date} or {time} and they fill in from the Workshop page.">
                <div className="space-y-5">
                  {k !== "v2" && (
                    <Field label="Small label above the headline" htmlFor={`badge-${k}`}>
                      <Input id={`badge-${k}`} value={p.badge} onChange={(e) => set({ badge: e.target.value })} />
                    </Field>
                  )}
                  <Field label="Headline" htmlFor={`headline-${k}`}>
                    <Textarea id={`headline-${k}`} rows={3} value={p.headline} onChange={(e) => set({ headline: e.target.value })} />
                  </Field>
                  <HeadlinePreview text={p.headline} />
                  <Field label="Sub-headline" htmlFor={`sub-${k}`}>
                    <Textarea id={`sub-${k}`} rows={3} value={p.subheadline} onChange={(e) => set({ subheadline: e.target.value })} />
                  </Field>
                  <VideoField id={`video-${k}`} label="Hero video" value={p.videoUrl} onChange={(v) => set({ videoUrl: v })} emptyHint="Leave blank to show the hero image." />
                </div>
              </Section>

              <Section title="Search & sharing" description="The title and description shown in Google results and when the link is shared on WhatsApp.">
                <div className="space-y-5">
                  <Field label="Page title" htmlFor={`seo-${k}`} hint={`${p.seoTitle.length} characters. Around 60 shows fully in Google.`}>
                    <Input id={`seo-${k}`} value={p.seoTitle} onChange={(e) => set({ seoTitle: e.target.value })} />
                  </Field>
                  <Field label="Description" htmlFor={`desc-${k}`} hint={`${p.seoDescription.length} characters. Around 155 shows fully.`}>
                    <Textarea id={`desc-${k}`} rows={3} value={p.seoDescription} onChange={(e) => set({ seoDescription: e.target.value })} />
                  </Field>
                </div>
              </Section>

              <Section title="Tracking & payment" description="Leave either blank to use the defaults from Tracking & payment.">
                <div className="space-y-5">
                  <Field label="Meta Pixel ID for this page" htmlFor={`pixel-${k}`} hint={p.pixelId ? "This page uses its own pixel." : draft.tracking.defaultPixelId ? `Using the default pixel ${draft.tracking.defaultPixelId}.` : "No pixel set for this page yet."}>
                    <Input id={`pixel-${k}`} inputMode="numeric" placeholder="e.g. 1234567890123456" className="tabular font-mono" value={p.pixelId} onChange={(e) => set({ pixelId: e.target.value.replace(/\D/g, "") })} />
                  </Field>
                  <Field label="Payment link for this page" htmlFor={`pay-${k}`} hint={`Register buttons on this page go to ${paymentUrlFor(draft, k)}`}>
                    <Input id={`pay-${k}`} placeholder={draft.payment.url} className="font-mono text-[13px]" value={p.paymentUrl} onChange={(e) => set({ paymentUrl: e.target.value.trim() })} />
                  </Field>
                </div>
              </Section>
            </TabsContent>
          );
        })}
      </Tabs>
    </>
  );
}
