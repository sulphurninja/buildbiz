"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/* The workshop runs on India time, so values are stored as ...T21:00:00+05:30 and
   edited as plain wall-clock date and time, whatever timezone the admin's computer is in. */
const pad = (n: number) => String(n).padStart(2, "0");
export const partsOf = (iso: string) => {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  return m ? { y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5] } : { y: 2026, mo: 1, d: 1, h: 21, mi: 0 };
};
const toIso = (p: { y: number; mo: number; d: number; h: number; mi: number }) => `${p.y}-${pad(p.mo)}-${pad(p.d)}T${pad(p.h)}:${pad(p.mi)}:00+05:30`;

export function DateTimePicker({ value, onChange }: { value: string; onChange: (iso: string) => void }) {
  const p = partsOf(value);
  const date = new Date(p.y, p.mo - 1, p.d);
  const hour12 = p.h % 12 || 12;
  const pm = p.h >= 12;
  const set = (patch: Partial<typeof p>) => onChange(toIso({ ...p, ...patch }));

  return (
    <div className="flex flex-wrap gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="h-9 min-w-52 justify-start font-normal">
            <CalendarIcon className="size-4 text-muted-foreground" />
            {date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric" })}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar mode="single" selected={date} defaultMonth={date} onSelect={(d) => d && set({ y: d.getFullYear(), mo: d.getMonth() + 1, d: d.getDate() })} />
        </PopoverContent>
      </Popover>
      <Select value={String(hour12)} onValueChange={(v) => set({ h: (+v % 12) + (pm ? 12 : 0) })}>
        <SelectTrigger className="w-20" aria-label="Hour">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
            <SelectItem key={h} value={String(h)}>
              {h}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={pad(p.mi)} onValueChange={(v) => set({ mi: +v })}>
        <SelectTrigger className="w-20" aria-label="Minute">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {["00", "15", "30", "45"].concat(["00", "15", "30", "45"].includes(pad(p.mi)) ? [] : [pad(p.mi)]).map((m) => (
            <SelectItem key={m} value={m}>
              {m}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={pm ? "PM" : "AM"} onValueChange={(v) => set({ h: (p.h % 12) + (v === "PM" ? 12 : 0) })}>
        <SelectTrigger className="w-20" aria-label="AM or PM">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="AM">AM</SelectItem>
          <SelectItem value="PM">PM</SelectItem>
        </SelectContent>
      </Select>
      <span className="self-center text-xs text-muted-foreground">India time (IST)</span>
    </div>
  );
}

const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;

/** Builds the labels shown on the pages ("13th & 14th October", "Tue & Wed", "9:00 PM IST") from the start and number of days. */
export function labelsFor(iso: string, days: number) {
  const p = partsOf(iso);
  const n = Math.max(1, Math.min(7, days));
  const all = Array.from({ length: n }, (_, i) => new Date(Date.UTC(p.y, p.mo - 1, p.d + i)));
  const month = (d: Date) => d.toLocaleDateString("en-IN", { month: "long", timeZone: "UTC" });
  const sameMonth = all.every((d) => d.getUTCMonth() === all[0].getUTCMonth());
  const join = (xs: string[]) => (xs.length <= 2 ? xs.join(" & ") : `${xs.slice(0, -1).join(", ")} & ${xs.at(-1)}`);
  const dateLabel = sameMonth ? `${join(all.map((d) => ordinal(d.getUTCDate())))} ${month(all[0])}` : join(all.map((d) => `${ordinal(d.getUTCDate())} ${month(d)}`));
  const dayLabel = join(all.map((d) => d.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" })));
  const timeLabel = `${p.h % 12 || 12}:${pad(p.mi)} ${p.h >= 12 ? "PM" : "AM"} IST`;
  return { dateLabel, dayLabel, timeLabel, durationLabel: `${n} ${n === 1 ? "Day" : "Days"}` };
}
