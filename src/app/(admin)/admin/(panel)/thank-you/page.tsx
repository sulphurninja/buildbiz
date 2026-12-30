"use client";

import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, PageHeader, Section } from "@/components/admin/kit";
import { useAdmin } from "@/components/admin/shell";
import { VideoField } from "@/components/admin/video-field";
import { thankYouPixel } from "@/lib/site-config";

export default function ThankYouSettings() {
  const { draft, update } = useAdmin();
  const t = draft.thankYou;
  const effective = thankYouPixel(draft, null);

  return (
    <>
      <PageHeader
        title="Thank-you page"
        description="What people see right after paying. Its main job is to get them into the WhatsApp group."
        actions={
          <Button variant="outline" size="sm" asChild>
            <a href="/thank-you" target="_blank" rel="noopener noreferrer">
              Preview <ExternalLink className="size-3.5" />
            </a>
          </Button>
        }
      />

      <Section title="WhatsApp groups" description="Each one becomes a green Join button. Add more than one if a group fills up or you run separate batches.">
        <div className="space-y-3">
          {t.whatsappGroups.map((g, i) => (
            <div key={i} className="grid gap-2 rounded-lg border bg-muted/30 p-3 sm:grid-cols-[1fr_1.4fr_auto]">
              <Input aria-label="Button text" placeholder="Button text" value={g.label} onChange={(e) => update((d) => void (d.thankYou.whatsappGroups[i].label = e.target.value))} />
              <Input aria-label="Group invite link" placeholder="https://chat.whatsapp.com/…" className="font-mono text-[13px]" value={g.url} onChange={(e) => update((d) => void (d.thankYou.whatsappGroups[i].url = e.target.value.trim()))} />
              <Button variant="ghost" size="icon" aria-label="Remove group" onClick={() => update((d) => void d.thankYou.whatsappGroups.splice(i, 1))}>
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" disabled={t.whatsappGroups.length >= 8} onClick={() => update((d) => void d.thankYou.whatsappGroups.push({ label: "Join the workshop WhatsApp group", url: "" }))}>
            <Plus className="size-3.5" /> Add a group
          </Button>
          {!t.whatsappGroups.some((g) => g.url) && <p className="text-xs text-[var(--ad-warn)]">No group link yet, so the thank-you page shows no Join button.</p>}
        </div>
      </Section>

      <Section title="Message" description="The heading and the line under it.">
        <div className="space-y-5">
          <Field label="Heading" htmlFor="ty-heading">
            <Input id="ty-heading" value={t.heading} onChange={(e) => update((d) => void (d.thankYou.heading = e.target.value))} />
          </Field>
          <Field label="Message" htmlFor="ty-message">
            <Textarea id="ty-message" rows={3} value={t.message} onChange={(e) => update((d) => void (d.thankYou.message = e.target.value))} />
          </Field>
        </div>
      </Section>

      <Section title="Meta Pixel" description="The Purchase event is sent from this page after a payment.">
        <Field
          label="Pixel ID for the thank-you page"
          htmlFor="ty-pixel"
          hint={t.pixelId ? "Every purchase reports to this pixel." : effective ? `Blank: each purchase reports to the pixel of the landing page the buyer came from. Opened directly, it uses ${effective}.` : "No pixel is set anywhere yet, so purchases aren't reported to Meta."}
        >
          <Input id="ty-pixel" inputMode="numeric" placeholder="Use the landing page's pixel" className="tabular max-w-sm font-mono" value={t.pixelId} onChange={(e) => update((d) => void (d.thankYou.pixelId = e.target.value.replace(/\D/g, "")))} />
        </Field>
      </Section>

      <Section title="Video" description="A short welcome video shown above the Join button.">
        <VideoField id="ty-video" label="Thank-you video" value={t.videoUrl} onChange={(v) => update((d) => void (d.thankYou.videoUrl = v))} emptyHint="Leave blank for no video." />
      </Section>

      <Section title="What to do next" description="A short numbered list under the main card. One step per line.">
        <Textarea
          aria-label="Next steps, one per line"
          rows={5}
          value={t.steps.join("\n")}
          onChange={(e) => update((d) => void (d.thankYou.steps = e.target.value.split("\n").slice(0, 8)))}
          onBlur={() => update((d) => void (d.thankYou.steps = d.thankYou.steps.map((s) => s.trim()).filter(Boolean)))}
        />
      </Section>

      <Section title="Help" description="A WhatsApp number people can message if something went wrong with their payment.">
        <Field label="Support WhatsApp number" htmlFor="ty-support" hint="With country code, digits only. For example 919876543210. Leave blank to hide.">
          <Input id="ty-support" inputMode="numeric" className="tabular max-w-xs font-mono" value={t.supportWhatsapp} onChange={(e) => update((d) => void (d.thankYou.supportWhatsapp = e.target.value.replace(/\D/g, "")))} />
        </Field>
      </Section>
    </>
  );
}
