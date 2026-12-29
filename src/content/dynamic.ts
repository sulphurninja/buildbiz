/* Wording that follows the workshop's length and date, so changing "Runs for" or the
   date in the admin updates every sentence on the pages, not just the labels. */
import { site } from "@/content/site";

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven"];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/** Phrases for the workshop's length, e.g. for 2 days: "2 nights", "both nights", "Two days". */
export function dur() {
  const n = Math.max(1, Math.min(7, parseInt(site.event.durationLabel, 10) || 2));
  const word = WORDS[n] ?? String(n);
  return {
    n,
    nights: plural(n, "night"),
    liveNights: plural(n, "live night"),
    days: plural(n, "day"),
    evenings: plural(n, "evening"),
    wordNights: `${word} night${n === 1 ? "" : "s"}`,
    wordDays: `${word} day${n === 1 ? "" : "s"}`,
    wordEvenings: `${word} evening${n === 1 ? "" : "s"}`,
    allNights: n === 1 ? "the full night" : n === 2 ? "both nights" : `all ${n} nights`,
    allDays: n === 1 ? "the full day" : n === 2 ? "both days" : `all ${n} days`,
    nightAdj: `${n}-Night`,
    cap,
  };
}

/** Day `i` of the workshop (0 = first) as a date, read from the start date in India time. */
function dayOf(i: number) {
  const m = site.event.startsAt.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + i)) : null;
}

/** Label and date line for agenda block `i`. A one-day workshop shows its blocks as Part 1, Part 2 on the same date. */
export function agendaMeta(i: number) {
  const { n } = dur();
  const d = dayOf(n === 1 ? 0 : Math.min(i, n - 1));
  const time = site.event.timeLabel.replace(/\s*IST$/i, "");
  const date = d ? `${d.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" })} · ${d.getUTCDate()} ${d.toLocaleDateString("en-IN", { month: "long", timeZone: "UTC" })} · ${time}` : time;
  return { label: n === 1 ? `Part ${i + 1}` : `Day ${i + 1}`, date };
}

/**
 * Fills {tokens} in a piece of copy with the current workshop details:
 * {n} {nights} {live_nights} {days} {evenings} {all_nights} {all_days} {date} {weekdays} {time} {platform} {price}
 */
export function t(text: string) {
  const d = dur();
  const e = site.event;
  const map: Record<string, string> = {
    n: String(d.n), nights: d.nights, live_nights: d.liveNights, days: d.days, evenings: d.evenings,
    all_nights: d.allNights, all_days: d.allDays, date: e.dateLabel, weekdays: e.dayLabel, time: e.timeLabel,
    platform: e.platform, price: String(e.price),
  };
  return text.replace(/\{([a-z_]+)\}/g, (whole, key: string) => map[key] ?? whole);
}
