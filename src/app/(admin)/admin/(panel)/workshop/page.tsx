"use client";

import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DateTimePicker, labelsFor } from "@/components/admin/date-time-picker";
import { Field, PageHeader, Section } from "@/components/admin/kit";
import { useAdmin } from "@/components/admin/shell";

export default function WorkshopSettings() {
  const { draft, update } = useAdmin();
  const e = draft.event;
  const days = Math.max(1, parseInt(e.durationLabel, 10) || 2);
  const auto = labelsFor(e.startsAt, days);
  const labelsMatch = auto.dateLabel === e.dateLabel && auto.dayLabel === e.dayLabel && auto.timeLabel === e.timeLabel;
  const num = (v: string) => Math.max(0, Number(v.replace(/[^\d.]/g, "")) || 0);

  /** Changing the date or length rewrites the labels to match. */
  const setSchedule = (startsAt: string, n: number) => update((d) => Object.assign(d.event, { startsAt }, labelsFor(startsAt, n)));

  return (
    <>
      <PageHeader title="Workshop" description="One workshop, shown on all three landing pages. Change the date here and every page, countdown and the thank-you page follow." />

      <Section title="Date & time" description="The countdown on every page runs to this moment. The labels below, and every “2 nights” or “both days” on the pages, update on their own when you change it.">
        <div className="space-y-5">
          <Field label="Starts on">
            <DateTimePicker value={e.startsAt} onChange={(iso) => setSchedule(iso, days)} />
          </Field>
          <Field label="Runs for" className="max-w-40">
            <Select value={String(days)} onValueChange={(v) => setSchedule(e.startsAt, +v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5].map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n} {n === 1 ? "day" : "days"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
      </Section>

      <Section title="How the date reads" description="The exact words shown on the pages. Filled in for you; edit them if you want different wording.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Date" htmlFor="dateLabel">
            <Input id="dateLabel" value={e.dateLabel} onChange={(ev) => update((d) => void (d.event.dateLabel = ev.target.value))} />
          </Field>
          <Field label="Days of the week" htmlFor="dayLabel">
            <Input id="dayLabel" value={e.dayLabel} onChange={(ev) => update((d) => void (d.event.dayLabel = ev.target.value))} />
          </Field>
          <Field label="Time" htmlFor="timeLabel">
            <Input id="timeLabel" value={e.timeLabel} onChange={(ev) => update((d) => void (d.event.timeLabel = ev.target.value))} />
          </Field>
          <Field label="Where" htmlFor="platform" hint="Shown as “Live on …”">
            <Input id="platform" value={e.platform} onChange={(ev) => update((d) => void (d.event.platform = ev.target.value))} />
          </Field>
        </div>
        {!labelsMatch && (
          <Button variant="outline" size="sm" className="mt-5" onClick={() => update((d) => Object.assign(d.event, auto))}>
            <Sparkles className="size-3.5" /> Reset to “{auto.dateLabel} · {auto.timeLabel}”
          </Button>
        )}
      </Section>

      <Section title="Name & audience" description="The workshop's name and who it's for. Used in page headers, footers and browser titles.">
        <div className="space-y-5">
          <Field label="Workshop name" htmlFor="title">
            <Input id="title" value={e.title} onChange={(ev) => update((d) => void (d.event.title = ev.target.value))} />
          </Field>
          <Field label="Tagline" htmlFor="kicker" hint="The short line in the top strip.">
            <Input id="kicker" value={e.kicker} onChange={(ev) => update((d) => void (d.event.kicker = ev.target.value))} />
          </Field>
          <Field label="Who it's for" htmlFor="audience">
            <Input id="audience" value={e.audience} onChange={(ev) => update((d) => void (d.event.audience = ev.target.value))} />
          </Field>
        </div>
      </Section>

      <Section title="Price & seats" description="Shown on every button and pricing block. The amount people actually pay is set on your Razorpay payment page.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Price (₹)" htmlFor="price">
            <Input id="price" inputMode="numeric" className="tabular" value={e.price} onChange={(ev) => update((d) => void (d.event.price = num(ev.target.value)))} />
          </Field>
          <Field label="Original price (₹)" htmlFor="priceOriginal" hint="Shown struck through.">
            <Input id="priceOriginal" inputMode="numeric" className="tabular" value={e.priceOriginal} onChange={(ev) => update((d) => void (d.event.priceOriginal = num(ev.target.value)))} />
          </Field>
          <Field label="Tax note" htmlFor="gstNote">
            <Input id="gstNote" value={e.gstNote} onChange={(ev) => update((d) => void (d.event.gstNote = ev.target.value))} />
          </Field>
          <Field label="Bonus value (₹)" htmlFor="bonusValue">
            <Input id="bonusValue" inputMode="numeric" className="tabular" value={e.bonusValue} onChange={(ev) => update((d) => void (d.event.bonusValue = num(ev.target.value)))} />
          </Field>
          <Field label="Seats shown as left" htmlFor="seats" hint="The starting number for the “seats left” counter.">
            <Input id="seats" inputMode="numeric" className="tabular" value={e.seatsInitial} onChange={(ev) => update((d) => void (d.event.seatsInitial = Math.round(num(ev.target.value))))} />
          </Field>
        </div>
      </Section>

      <Section title="Social profiles" description="Shown as icons in the footer of every landing page and on the thank-you page. Leave one blank to hide it.">
        <div className="space-y-5">
          <Field label="Facebook" htmlFor="fb">
            <Input id="fb" className="font-mono text-[13px]" placeholder="https://www.facebook.com/…" value={draft.socials.facebook} onChange={(ev) => update((d) => void (d.socials.facebook = ev.target.value.trim()))} />
          </Field>
          <Field label="Instagram" htmlFor="ig">
            <Input id="ig" className="font-mono text-[13px]" placeholder="https://www.instagram.com/…" value={draft.socials.instagram} onChange={(ev) => update((d) => void (d.socials.instagram = ev.target.value.trim()))} />
          </Field>
        </div>
      </Section>
    </>
  );
}
