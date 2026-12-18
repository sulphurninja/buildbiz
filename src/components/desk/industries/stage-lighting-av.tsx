"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Boxes,
  CalendarDays,
  ClipboardList,
  Hammer,
  HardHat,
  IndianRupee,
  Lightbulb,
  Lock,
  Minus,
  Plus,
  Send,
  Speaker,
  Timer,
  Truck,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { HeatGrid } from "../charts";
import { ApprovalQueue, Board, DataTable } from "../data";
import { AgentsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Prabha Stagecraft, Mumbai. Fictional lighting, sound and
   LED wall rental. Dates are December; today is 18 Dec.
   ============================================================ */

type FixtureId = "beam" | "wash" | "par" | "bar" | "blinder" | "spot" | "top" | "sub" | "led" | "haze";
type Fixture = { id: FixtureId; name: string; kind: "Light" | "Sound" | "Video" | "Effects"; owned: number; rate: number; color: string; subHire: string; subRate: number };

const FIXTURES: Fixture[] = [
  { id: "beam", name: "Beam moving head 230W", kind: "Light", owned: 48, rate: 1800, color: "#a78bfa", subHire: "Lumen Rentals, Andheri", subRate: 2200 },
  { id: "wash", name: "Wash moving head 19×15W", kind: "Light", owned: 36, rate: 1600, color: "#60a5fa", subHire: "Lumen Rentals, Andheri", subRate: 1900 },
  { id: "par", name: "LED PAR 18×12W", kind: "Light", owned: 120, rate: 350, color: "#f472b6", subHire: "Shree Sai Lights, Dadar", subRate: 420 },
  { id: "bar", name: "Pixel LED bar 1 m", kind: "Light", owned: 40, rate: 900, color: "#34d399", subHire: "Lumen Rentals, Andheri", subRate: 1100 },
  { id: "blinder", name: "Blinder 4-lite", kind: "Light", owned: 16, rate: 700, color: "#fbbf24", subHire: "Shree Sai Lights, Dadar", subRate: 850 },
  { id: "spot", name: "Follow spot 1200W", kind: "Light", owned: 6, rate: 2500, color: "#fde68a", subHire: "Shree Sai Lights, Dadar", subRate: 3000 },
  { id: "top", name: "Line array box 12\"", kind: "Sound", owned: 24, rate: 4500, color: "#94a3b8", subHire: "Decibel Pro Audio, Goregaon", subRate: 5200 },
  { id: "sub", name: "Subwoofer 18\"", kind: "Sound", owned: 16, rate: 3500, color: "#64748b", subHire: "Decibel Pro Audio, Goregaon", subRate: 4000 },
  { id: "led", name: "LED wall panel P3.9", kind: "Video", owned: 240, rate: 450, color: "#22d3ee", subHire: "PixelWall India, Powai", subRate: 520 },
  { id: "haze", name: "Hazer", kind: "Effects", owned: 8, rate: 1200, color: "#cbd5e1", subHire: "Shree Sai Lights, Dadar", subRate: 1500 },
];
const F = Object.fromEntries(FIXTURES.map((f) => [f.id, f])) as Record<FixtureId, Fixture>;

type Rig = Partial<Record<FixtureId, number>>;
type EventJob = { id: string; name: string; client: string; venue: string; from: number; to: number; status: "Enquiry" | "Quoted" | "Confirmed" | "Locked"; crew: number; rig: Rig };

const seedEvents: EventJob[] = [
  { id: "EV-31", name: "Sangeet night", client: "Malhotra–Kapadia wedding", venue: "Taj Lands End ballroom", from: 20, to: 20, status: "Locked", crew: 9, rig: { beam: 12, wash: 16, par: 48, bar: 12, blinder: 4, top: 8, sub: 4, led: 96, haze: 2 } },
  { id: "EV-32", name: "Product launch", client: "Arohan Motors", venue: "Jio World Centre, Hall 2", from: 21, to: 22, status: "Confirmed", crew: 12, rig: { beam: 16, wash: 12, par: 24, bar: 16, top: 12, sub: 6, led: 144, spot: 2, haze: 2 } },
  { id: "EV-33", name: "Fest pro-night", client: "Powai Tech Fest committee", venue: "Open-air ground, Powai", from: 22, to: 24, status: "Confirmed", crew: 16, rig: { beam: 32, wash: 20, par: 40, bar: 12, blinder: 8, spot: 4, top: 12, sub: 10, led: 96, haze: 4 } },
  { id: "EV-34", name: "Christmas concert", client: "Harmony Live", venue: "NSCI Dome, Worli", from: 24, to: 25, status: "Quoted", crew: 18, rig: { beam: 28, wash: 16, par: 32, bar: 8, blinder: 8, spot: 4, top: 12, sub: 6, led: 120, haze: 4 } },
];

function overlaps(a: EventJob, b: EventJob) {
  return a.id !== b.id && a.from <= b.to && b.from <= a.to;
}
/** Free units on the busiest day of this show. Only confirmed or locked shows hold stock against others. */
function available(events: EventJob[], ev: EventJob, f: FixtureId) {
  const holders = events.filter((e) => overlaps(e, ev) && (e.status === "Confirmed" || e.status === "Locked"));
  let peak = 0;
  for (let d = ev.from; d <= ev.to; d++) {
    peak = Math.max(peak, holders.filter((e) => e.from <= d && d <= e.to).reduce((a, e) => a + (e.rig[f] ?? 0), 0));
  }
  return F[f].owned - peak;
}
function days(ev: EventJob) {
  return ev.to - ev.from + 1;
}
function rigValue(ev: EventJob) {
  return FIXTURES.reduce((a, f) => a + (ev.rig[f.id] ?? 0) * f.rate, 0) * days(ev);
}

type Kit = { id: string; event: string; what: string; crates: number; truck: string; col: "pick" | "loaded" | "venue" | "back" | "qc" };
const seedKit: Kit[] = [
  { id: "K-501", event: "Sangeet night", what: "Lights: 12 beams, 16 washes, 48 PARs", crates: 22, truck: "MH-02 FG 4410", col: "loaded" },
  { id: "K-502", event: "Sangeet night", what: "LED wall 96 panels + processor", crates: 16, truck: "MH-02 FG 4410", col: "loaded" },
  { id: "K-503", event: "Product launch", what: "Line array 12 + 6 subs, amp racks", crates: 14, truck: "MH-47 BT 2207", col: "pick" },
  { id: "K-504", event: "Product launch", what: "LED wall 144 panels", crates: 24, truck: "MH-47 BT 2207", col: "pick" },
  { id: "K-505", event: "Fest pro-night", what: "32 beams, 20 washes, ground support", crates: 36, truck: "Hired 32 ft", col: "pick" },
  { id: "K-498", event: "Corporate awards (16 Dec)", what: "Lights and sound, full rig", crates: 41, truck: "MH-02 FG 4410", col: "back" },
  { id: "K-497", event: "Corporate awards (16 Dec)", what: "4 beams flagged: 1 lens cracked, 3 dead lamps", crates: 2, truck: "—", col: "qc" },
  { id: "K-495", event: "Wedding, Alibaug (14 Dec)", what: "LED wall 72 panels", crates: 12, truck: "Barge + tempo", col: "venue" },
];

type Crew = { name: string; role: string; event: string; call: string; status: "Confirmed" | "Sent" | "Not sent"; rate: number };
const seedCrew: Crew[] = [
  { name: "Rohit Kadam", role: "Lighting designer", event: "Product launch", call: "21 Dec, 6 AM load-in", status: "Confirmed", rate: 9000 },
  { name: "Imran Sheikh", role: "Head rigger", event: "Product launch", call: "21 Dec, 5 AM", status: "Confirmed", rate: 3500 },
  { name: "Santosh Pawar", role: "Rigger", event: "Product launch", call: "21 Dec, 5 AM", status: "Sent", rate: 2200 },
  { name: "Ashwin Pillai", role: "FOH sound engineer", event: "Product launch", call: "21 Dec, 10 AM", status: "Confirmed", rate: 8000 },
  { name: "Vinod Gaikwad", role: "LED wall tech", event: "Product launch", call: "21 Dec, 6 AM", status: "Not sent", rate: 3000 },
  { name: "Rohit Kadam", role: "Lighting designer", event: "Fest pro-night", call: "22 Dec, 2 PM", status: "Sent", rate: 9000 },
  { name: "Dinesh More", role: "Rigger", event: "Fest pro-night", call: "22 Dec, 7 AM", status: "Not sent", rate: 2200 },
  { name: "Faiz Ansari", role: "Follow-spot op", event: "Fest pro-night", call: "22 Dec, 5 PM", status: "Not sent", rate: 2000 },
  { name: "Megha Rane", role: "Show caller", event: "Sangeet night", call: "20 Dec, 3 PM", status: "Confirmed", rate: 6000 },
];

const team: TeamMember[] = [
  { name: "Nikhil Sawant", role: "Owner", status: "Busy", load: 92, focus: "Harmony Live concert quote and the beam shortfall", tasks: [{ title: "Close NSCI quote", due: "12:00" }, { title: "Sub-hire beams from Lumen", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2008" },
  { name: "Rohit Kadam", role: "Lighting designer", status: "Busy", load: 86, focus: "Arohan launch cue list", tasks: [{ title: "Cue list v3", due: "4:00" }, { title: "Fest rig plot", due: "tomorrow" }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
  { name: "Imran Sheikh", role: "Head rigger", status: "In field", load: 78, focus: "Taj Lands End load-in recce", tasks: [{ title: "Ballroom rigging points", due: "1:00", done: true }], week: [1, 1, 1, 1, 0, 1], since: "2011" },
  { name: "Swati Joshi", role: "Bookings and quotes", status: "On floor", load: 80, focus: "3 enquiries for 31 Dec", tasks: [{ title: "NYE quotes", due: "5:00" }, { title: "Arohan advance", due: "11:00" }], week: [1, 1, 1, 1, 1, 0], since: "2017" },
  { name: "Ganpat Mhatre", role: "Godown in-charge", status: "On floor", load: 84, focus: "Pick lists for 21 and 22 Dec", tasks: [{ title: "Pick K-503 and K-504", due: "6:00" }, { title: "QC returned beams", due: "2:00" }], week: [1, 1, 1, 1, 1, 1], since: "2009" },
  { name: "Ashwin Pillai", role: "Sound engineer", status: "Off", load: 40, focus: "Off till the launch", tasks: [{ title: "Line array prediction for Hall 2", due: "20 Dec" }], week: [1, 0, 1, 1, 1, 1], since: "2016" },
];

const agents: WorkforceAgent[] = [
  { name: "Rig Checker", role: "Checks every rig against stock across overlapping dates", icon: Boxes, status: "Needs you", runsToday: 12, hoursSaved: 4, accuracy: 97, last: "5 min ago", skills: ["Inventory", "Dates", "Sub-hire"], schedule: "On every rig change", inbox: [{ title: "Concert is 12 beams short on 24 Dec", detail: "Fest pro-night holds 32 beams till the 24th. Lumen Rentals has 12 at ₹2,200 a day, ₹52,800 for 2 days." }], log: ["Launch rig fits", "Fest rig fits", "Concert short: 12 beams, 2 follow spots"] },
  { name: "Crew Caller", role: "Sends call sheets and collects confirmations", icon: HardHat, status: "Running", runsToday: 9, hoursSaved: 3, accuracy: 92, last: "18 min ago", skills: ["WhatsApp", "Call sheets", "Rates"], schedule: "48 h before every call", log: ["5 call sheets sent for the launch", "Santosh read, not replied"] },
  { name: "Return Inspector", role: "Matches returns to pick lists and logs damage", icon: Hammer, status: "Running", runsToday: 3, hoursSaved: 2.5, accuracy: 94, last: "1 h ago", skills: ["Barcodes", "Photos", "Repair costs"], schedule: "On every return", log: ["Awards rig back: 4 beams flagged", "1 cracked lens, photo attached"] },
  { name: "Quote Builder", role: "Turns enquiries into rig quotes from past shows", icon: Send, status: "Idle", runsToday: 4, hoursSaved: 3.5, accuracy: 88, last: "2 h ago", skills: ["Past rigs", "Venue specs", "Rates"], schedule: "On every enquiry", log: ["3 NYE enquiries drafted", "NSCI rig quote revised to ₹4.88 L"] },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "stage-lighting-av",
  company: "Prabha Stagecraft",
  brand: "Prabha",
  city: "Mumbai",
  state: "MH",
  icon: Lightbulb,
  tagline: "Lights, sound and LED walls · 4 shows this week · 2,100 sq ft godown in Andheri East · 26 crew",
  owner: { name: "Nikhil Sawant", first: "Nikhil", initials: "NS", role: "Owner" },
  theme: {
    variant: "control",
    paper: "#0b0b0f",
    panel: "#15141c",
    sunk: "#09090c",
    ink: "#ece9f5",
    mute: "#9893a8",
    line: "#27242f",
    accent: "#a78bfa",
    accentInk: "#160b2e",
    soft: "#221a35",
    ok: "#46c98b",
    warn: "#f0a43a",
    late: "#f05d6c",
    info: "#5fb3f0",
    heading: "display",
  },
  pulse: [
    { label: "Shows this week", value: "4", delta: "+1", trend: [2, 3, 2, 3, 4, 3, 4], module: "rig" },
    { label: "Kit out of godown", value: "62%", delta: "+18%", trend: [30, 38, 44, 50, 55, 58, 62], tone: "info", module: "kit" },
    { label: "Short for 24 Dec", value: "14 units", delta: "+12", good: false, trend: [0, 0, 2, 2, 2, 14, 14], tone: "late", module: "rig" },
    { label: "Crew calls unconfirmed", value: "5", delta: "-2", good: true, trend: [9, 8, 8, 7, 7, 6, 5], tone: "warn", module: "crew" },
    { label: "Damage claims open", value: "₹1.36 L", delta: "+₹38k", good: false, trend: [0.6, 0.7, 0.9, 1.0, 1.0, 1.2, 1.36], tone: "late", module: "damage" },
  ],
  agenda: [
    { at: 10, title: "Godown pick", detail: "Launch and fest kits", count: 5, tone: "accent", module: "kit" },
    { at: 12, title: "Harmony Live quote call", detail: "NSCI concert, 12 beams short", tone: "late", module: "rig" },
    { at: 14, title: "QC on returned beams", detail: "4 flagged from the awards show", count: 4, tone: "warn", module: "damage" },
    { at: 16, title: "Arohan cue list review", detail: "Rohit, v3", tone: "info", module: "rig" },
    { at: 18, title: "Crew call sheets", detail: "5 not confirmed for 21–22 Dec", count: 5, tone: "warn", module: "crew" },
  ],
  activity: [
    { time: "11:30 AM", text: "Rig Checker: Christmas concert 12 beams and 2 follow spots short", tone: "late" },
    { time: "11:02 AM", text: "Sangeet kit loaded on MH-02 FG 4410", tone: "ok" },
    { time: "10:40 AM", text: "Return Inspector flagged 4 beams from the awards show", tone: "warn" },
    { time: "10:05 AM", text: "Arohan Motors paid 50% advance, ₹4.1 L", tone: "ok" },
    { time: "9:20 AM", text: "3 NYE enquiries in from Instagram and WhatsApp", tone: "info" },
  ],
  asks: [
    { q: "Can we do the NSCI concert with what we own?", a: "Not quite. On 24 Dec the fest pro-night still holds 32 beams and 4 follow spots.\n\n• Beams: need 28, have 16 free. Short 12.\n• Follow spots: need 4, have 2 free. Short 2.\n\nSub-hire from Lumen Rentals (12 beams at ₹2,200) and Shree Sai Lights (2 spots at ₹3,000) costs ₹64,800 for 2 days. The rig quote is ₹4.88 L for 2 days, so sub-hire takes about 13% of it and the show still pays. Or ask the fest to release 12 beams on the 24th (their last night).", sources: ["Rig builder", "Stock across dates"] },
    { q: "What is going out this week?", a: "4 shows:\n• Sangeet, Taj Lands End, 20 Dec: loaded, 38 crates.\n• Arohan launch, Jio World Centre, 21–22 Dec: to pick tonight, 144 LED panels.\n• Fest pro-night, Powai, 22–24 Dec: biggest rig, 32 beams, hired 32-ft truck.\n• Christmas concert, NSCI Dome, 24–25 Dec: quoted, not locked.\n\nBy the 22nd about 62% of all kit will be out of the godown.", sources: ["Bookings", "Kit board"] },
    { q: "What damage is open and who pays?", a: "₹1.36 L across 4 claims:\n• Awards show: cracked lens and 3 dead lamps on beams, ₹38,400. Client's crew dropped a flight case; photos taken at load-out. Claim to client.\n• Alibaug wedding: 2 LED panels with water damage, ₹62,000. Claim to insurer, survey on Friday.\n• A follow spot's iris jammed, ₹14,000, wear and tear, ours.\n• A cable loom cut at a college fest, ₹21,600, claim to client.", sources: ["Return Inspector", "Damage claims"] },
    { q: "Who hasn't confirmed their call?", a: "5 crew: Santosh Pawar (rigger, launch, read but no reply), Vinod Gaikwad (LED tech, launch, sheet not sent), Rohit Kadam (fest, sent), Dinesh More and Faiz Ansari (fest, not sent). Crew Caller sends the fest sheets at 6 PM.", sources: ["Crew calls"] },
  ],
  run: {
    label: "Runs on every booking change. You can also run it now.",
    title: "Show readiness",
    steps: [
      { text: "Read 4 rigs and their dates", result: "3 overlapping days this week" },
      { text: "Check stock against every overlapping rig", result: "24 Dec short: 12 beams, 2 follow spots" },
      { text: "Price sub-hire from 3 partner rental houses", result: "₹64,800 for 2 days, Lumen and Shree Sai" },
      { text: "Check crew calls and truck slots", result: "5 calls unconfirmed, 32-ft truck booked" },
      { text: "Match returns and damage to clients", result: "₹1.36 L in 4 claims" },
    ],
    outcome: "Lock the NSCI concert rig at ₹4.88 L with ₹64,800 of sub-hire, or ask the fest to release 12 beams on the 24th. Send the 5 unconfirmed call sheets tonight and raise the ₹38,400 awards damage claim.",
    actions: ["Sub-hire 12 beams from Lumen", "Lock the NSCI rig", "Send 5 call sheets", "Raise awards damage claim"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function StageLightingDesk() {
  const [events, setEvents] = React.useState(seedEvents);
  const [subHired, setSubHired] = React.useState<Record<string, Partial<Record<FixtureId, number>>>>({});
  const short = events.reduce((a, e) => a + FIXTURES.reduce((b, f) => b + Math.max(0, (e.rig[f.id] ?? 0) - available(events, e, f.id) - (subHired[e.id]?.[f.id] ?? 0)), 0), 0);

  const modules: DeskModule[] = [
    {
      id: "rig",
      label: "Rig builder",
      count: short,
      title: "Rig builder",
      blurb: "Build each show's rig from what we own on those dates; shortfalls show up before the truck leaves",
      icon: Lightbulb,
      notes: ["Pick a show. The stage shows the rig as it will hang; beams fire in each fixture's colour.", "Plus and minus change quantities; anything another show holds on the same dates is not available.", "Red rows are short. Sub-hire fills the gap at the partner's rate, and the quote updates."],
      render: () => <RigBuilder events={events} setEvents={setEvents} subHired={subHired} setSubHired={setSubHired} />,
    },
    { id: "kit", label: "Kit out & back", count: seedKit.filter((k) => k.col === "pick").length, title: "Kit going out and coming back", blurb: "Every crate from pick to venue and back through QC", icon: Truck, render: () => <KitTab /> },
    { id: "crew", label: "Crew calls", count: seedCrew.filter((c) => c.status !== "Confirmed").length, title: "Crew calls", blurb: "Who is called where and when, and who has confirmed", icon: HardHat, render: () => <CrewTab /> },
    { id: "damage", label: "Damage claims", count: 4, title: "Damage and claims", blurb: "What came back broken, who pays, and what's been claimed", icon: Hammer, render: () => <DamageTab /> },
    { id: "team", label: "People", title: "People", blurb: "Designers, riggers, godown and bookings", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents on rigs, crew, returns and quotes", icon: Timer, render: () => <AgentsModule agents={agents} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ============================================================
   Signature: rig builder
   ============================================================ */

function RigBuilder({
  events,
  setEvents,
  subHired,
  setSubHired,
}: {
  events: EventJob[];
  setEvents: React.Dispatch<React.SetStateAction<EventJob[]>>;
  subHired: Record<string, Partial<Record<FixtureId, number>>>;
  setSubHired: React.Dispatch<React.SetStateAction<Record<string, Partial<Record<FixtureId, number>>>>>;
}) {
  const desk = useDesk();
  const [pick, setPick] = React.useState("EV-34");
  const [open, setOpen] = React.useState<FixtureId | null>(null);
  const ev = events.find((e) => e.id === pick) ?? events[0];
  const hired = subHired[ev.id] ?? {};
  const subCost = FIXTURES.reduce((a, f) => a + (hired[f.id] ?? 0) * f.subRate, 0) * days(ev);
  const shortList = FIXTURES.filter((f) => (ev.rig[f.id] ?? 0) > available(events, ev, f.id) + (hired[f.id] ?? 0));
  const locked = ev.status === "Locked";
  const power = useDrift(Math.round(FIXTURES.reduce((a, f) => a + (ev.rig[f.id] ?? 0) * (f.kind === "Video" ? 0.12 : f.kind === "Sound" ? 0.9 : 0.25), 0)), 1, 2400);

  function setQty(f: FixtureId, delta: number) {
    if (locked) {
      toast.error("This rig is locked", { description: "Unlock to change it" });
      return;
    }
    setEvents((cur) => cur.map((e) => (e.id === ev.id ? { ...e, rig: { ...e.rig, [f]: Math.max(0, (e.rig[f] ?? 0) + delta) } } : e)));
  }
  function subHire(f: Fixture) {
    const gap = (ev.rig[f.id] ?? 0) - available(events, ev, f.id) - (hired[f.id] ?? 0);
    if (gap <= 0) return;
    setSubHired((cur) => ({ ...cur, [ev.id]: { ...cur[ev.id], [f.id]: (cur[ev.id]?.[f.id] ?? 0) + gap } }));
    toast.success(`${gap} × ${f.name} sub-hired`, { description: `${f.subHire} · ${inr(gap * f.subRate * days(ev))} for ${days(ev)} days` });
    desk.log(`Sub-hired ${gap} ${f.name} from ${f.subHire} for ${ev.name}`, "info");
  }

  return (
    <div className="space-y-5">
      <Segmented
        options={events.map((e) => ({ value: e.id, label: `${e.name} · ${e.from}${e.to !== e.from ? `–${e.to}` : ""} Dec`, count: FIXTURES.filter((f) => (e.rig[f.id] ?? 0) > available(events, e, f.id) + (subHired[e.id]?.[f.id] ?? 0)).length || undefined }))}
        value={pick}
        onChange={setPick}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Rig rental" value={inr(rigValue(ev), { compact: true })} hint={`${days(ev)} day${days(ev) > 1 ? "s" : ""} · ${ev.client}`} icon={IndianRupee} />
        <Stat label="Units on the rig" value={FIXTURES.reduce((a, f) => a + (ev.rig[f.id] ?? 0), 0)} hint={ev.venue} icon={Boxes} />
        <Stat label="Short" value={shortList.reduce((a, f) => a + (ev.rig[f.id] ?? 0) - available(events, ev, f.id) - (hired[f.id] ?? 0), 0)} hint={subCost ? `sub-hire so far ${inr(subCost)}` : "units not in stock on these dates"} icon={AlertTriangle} tone={shortList.length ? "late" : "ok"} />
        <Stat label="Power draw" value={`${power} kW`} hint={`${ev.crew} crew called`} icon={Lightbulb} tone="info" />
      </div>
      <div className="grid gap-5 2xl:grid-cols-[1.25fr_1fr]">
        <Panel live title={`${ev.name} · ${ev.venue}`} sub="Front view of the rig. Click any fixture group." action={<Pill tone={ev.status === "Locked" ? "ok" : ev.status === "Confirmed" ? "accent" : "warn"}>{ev.status}</Pill>}>
          <StagePlot ev={ev} short={shortList.map((f) => f.id)} onPick={setOpen} />
        </Panel>
        <Panel title="Inventory for these dates" sub="Owned minus what overlapping shows already hold">
          <ul className="divide-y divide-d-line">
            {FIXTURES.map((f) => {
              const need = ev.rig[f.id] ?? 0;
              const free = available(events, ev, f.id) + (hired[f.id] ?? 0);
              const gap = need - free;
              return (
                <li key={f.id} className="flex items-center gap-3 py-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: f.color }} />
                  <button type="button" onClick={() => setOpen(f.id)} className="min-w-0 flex-1 text-left">
                    <p className="truncate text-[13px] font-medium">{f.name}</p>
                    <p className="text-[11px] text-d-mute">
                      {free} free{hired[f.id] ? ` (incl. ${hired[f.id]} hired)` : ""} of {f.owned} · {inr(f.rate)}/day
                    </p>
                  </button>
                  <span className="inline-flex items-center gap-1">
                    <button type="button" aria-label="Less" onClick={() => setQty(f.id, f.id === "led" || f.id === "par" ? -8 : -1)} className="flex h-7 w-7 items-center justify-center rounded-md border border-d-line hover:bg-d-sunk">
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className={`tnum w-9 text-center font-mono text-[13px] font-semibold ${gap > 0 ? "text-d-late" : ""}`}>{need}</span>
                    <button type="button" aria-label="More" onClick={() => setQty(f.id, f.id === "led" || f.id === "par" ? 8 : 1)} className="flex h-7 w-7 items-center justify-center rounded-md border border-d-line hover:bg-d-sunk">
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </span>
                  {gap > 0 ? (
                    <Btn size="sm" variant="danger" onClick={() => subHire(f)}>
                      Hire {gap}
                    </Btn>
                  ) : (
                    <span className="w-[62px] text-right text-[11px] text-d-ok">OK</span>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <Btn icon={Send} onClick={() => { toast.success(`Quote sent to ${ev.client}`, { description: `${inr(rigValue(ev))} + GST 18%` }); desk.log(`Quote ${inr(rigValue(ev), { compact: true })} sent for ${ev.name}`); }}>
              Send quote
            </Btn>
            <Btn
              variant="solid"
              icon={Lock}
              disabled={locked}
              onClick={() => {
                if (shortList.length) {
                  toast.error(`${shortList.length} items still short`, { description: "Sub-hire or reduce before locking" });
                  return;
                }
                setEvents((cur) => cur.map((e) => (e.id === ev.id ? { ...e, status: "Locked" } : e)));
                toast.success("Rig locked, pick list sent to the godown", { description: ev.name });
                desk.log(`${ev.name} rig locked and pick list created`, "ok");
              }}
            >
              {locked ? "Locked" : "Lock rig"}
            </Btn>
          </div>
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${F[open].kind} · ${ev.name}` : ""}
        title={open ? F[open].name : ""}
        sub={open ? `${ev.rig[open] ?? 0} on this rig · ${F[open].owned} owned` : ""}
        footer={
          open && (
            <>
              <Btn icon={Minus} onClick={() => setQty(open, -1)}>One less</Btn>
              <Btn icon={Plus} onClick={() => setQty(open, 1)}>One more</Btn>
              <Btn variant="solid" disabled={(ev.rig[open] ?? 0) <= available(events, ev, open) + (hired[open] ?? 0)} onClick={() => subHire(F[open])}>
                Sub-hire the gap
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV
              items={[
                { k: "Our day rate", v: inr(F[open].rate) },
                { k: "On this rig", v: inr((ev.rig[open] ?? 0) * F[open].rate * days(ev)) },
                { k: "Free on these dates", v: available(events, ev, open) },
                { k: "Sub-hire partner", v: `${F[open].subHire}, ${inr(F[open].subRate)}/day` },
              ]}
            />
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Held by other shows on these dates</p>
              {events.filter((e) => overlaps(e, ev) && (e.rig[open] ?? 0) > 0).map((e) => (
                <div key={e.id} className="mb-2">
                  <p className="flex justify-between text-[12.5px]"><span>{e.name} · {e.from}–{e.to} Dec</span><span className="font-mono">{e.rig[open]}</span></p>
                  <Meter value={e.rig[open] ?? 0} max={F[open].owned} tone="warn" />
                </div>
              ))}
              {events.filter((e) => overlaps(e, ev) && (e.rig[open] ?? 0) > 0).length === 0 && <p className="text-[12.5px] text-d-mute">No other show needs these on the same dates.</p>}
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

function StagePlot({ ev, short, onPick }: { ev: EventJob; short: FixtureId[]; onPick: (f: FixtureId) => void }) {
  const W = 720;
  const H = 340;
  const row = (f: FixtureId, y: number, x0: number, x1: number, max: number) => {
    const n = Math.min(ev.rig[f] ?? 0, max);
    return Array.from({ length: n }, (_, i) => ({ x: n === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * i) / (n - 1), y }));
  };
  const beams = row("beam", 46, 90, 630, 14);
  const washes = row("wash", 98, 110, 610, 12);
  const bars = row("bar", 150, 200, 520, 10);
  const pars = row("par", 300, 80, 640, 16);
  const blinders = row("blinder", 120, 40, 40, 1).concat(row("blinder", 120, 680, 680, 1));
  const ledN = ev.rig.led ?? 0;
  const ledW = Math.min(270, Math.sqrt(ledN) * 22);
  const ledH = ledW * 0.5;
  const tops = ev.rig.top ?? 0;
  const subs = ev.rig.sub ?? 0;
  const sh = (f: FixtureId) => short.includes(f);
  const label = (f: FixtureId, x: number, y: number) => (
    <text x={x} y={y} fill={sh(f) ? "var(--d-late)" : "var(--d-mute)"} fontSize="10" fontFamily="monospace" textAnchor="middle">
      {F[f].name.split(" ")[0].toUpperCase()} ×{ev.rig[f] ?? 0}
      {sh(f) ? " SHORT" : ""}
    </text>
  );
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-[10px] bg-[radial-gradient(ellipse_at_50%_110%,color-mix(in_oklab,var(--d-accent)_16%,transparent),transparent_60%)]">
      {/* trusses */}
      {[40, 92, 144].map((y) => (
        <g key={y}>
          <rect x={60} y={y - 4} width={600} height={8} fill="none" stroke="var(--d-line)" />
          <path d={Array.from({ length: 30 }, (_, i) => `M${60 + i * 20},${y - 4} L${70 + i * 20},${y + 4}`).join(" ")} stroke="var(--d-line)" />
        </g>
      ))}
      {/* stage deck */}
      <rect x={30} y={312} width={660} height={14} fill="color-mix(in oklab, var(--d-ink) 8%, transparent)" />
      {/* LED wall */}
      {ledN > 0 && (
        <g className="cursor-pointer" onClick={() => onPick("led")}>
          <rect x={(W - ledW) / 2} y={175} width={ledW} height={ledH} fill="color-mix(in oklab, #22d3ee 14%, transparent)" stroke="#22d3ee" strokeOpacity={0.6} />
          <rect x={(W - ledW) / 2} y={175} width={ledW} height={ledH} fill="url(#ledgrad)" className="bb-fill" opacity={0.5} />
          {label("led", W / 2, 175 + ledH / 2 + 4)}
        </g>
      )}
      <defs>
        <linearGradient id="ledgrad" x1="0" x2="1">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      {/* beams with light cones */}
      <g className="cursor-pointer" onClick={() => onPick("beam")}>
        {beams.map((p, i) => (
          <g key={i}>
            <path d={`M${p.x},${p.y + 5} L${p.x - 18 + ((i * 37) % 36)},312 L${p.x - 12 + ((i * 37) % 36)},312 Z`} fill={F.beam.color} opacity={0.14} className="bb-pulse" style={{ animationDelay: `${(i % 5) * 0.2}s` }} />
            <circle cx={p.x} cy={p.y} r={6} fill={sh("beam") ? "var(--d-late)" : F.beam.color} />
          </g>
        ))}
        {label("beam", W / 2, 28)}
      </g>
      <g className="cursor-pointer" onClick={() => onPick("wash")}>
        {washes.map((p, i) => (
          <g key={i}>
            <path d={`M${p.x},${p.y + 6} L${p.x - 30},312 L${p.x + 30},312 Z`} fill={F.wash.color} opacity={0.06} />
            <rect x={p.x - 6} y={p.y - 6} width={12} height={12} rx={3} fill={F.wash.color} />
          </g>
        ))}
      </g>
      <g className="cursor-pointer" onClick={() => onPick("bar")}>
        {bars.map((p, i) => (
          <rect key={i} x={p.x - 12} y={p.y - 3} width={24} height={6} rx={2} fill={F.bar.color} className="bb-blink" style={{ animationDelay: `${i * 0.11}s` }} />
        ))}
      </g>
      <g className="cursor-pointer" onClick={() => onPick("blinder")}>
        {(ev.rig.blinder ?? 0) > 0 && blinders.map((p, i) => <rect key={i} x={p.x - 10} y={p.y - 10} width={20} height={20} rx={3} fill={F.blinder.color} opacity={0.9} />)}
      </g>
      <g className="cursor-pointer" onClick={() => onPick("par")}>
        {pars.map((p, i) => (
          <path key={i} d={`M${p.x - 6},${p.y + 8} L${p.x},${p.y - 4} L${p.x + 6},${p.y + 8} Z`} fill={F.par.color} />
        ))}
        {pars.length > 0 && label("par", W / 2, 296)}
      </g>
      {/* speakers */}
      <g className="cursor-pointer" onClick={() => onPick("top")}>
        {[0, 1].map((side) =>
          Array.from({ length: Math.min(8, Math.ceil(tops / 2)) }, (_, i) => <rect key={`${side}-${i}`} x={side ? 668 : 22} y={150 + i * 14} width={30} height={12} rx={2} fill="color-mix(in oklab, var(--d-ink) 30%, transparent)" stroke="var(--d-line)" />),
        )}
      </g>
      <g className="cursor-pointer" onClick={() => onPick("sub")}>
        {[0, 1].map((side) =>
          Array.from({ length: Math.min(6, Math.ceil(subs / 2)) }, (_, i) => <rect key={`${side}-${i}`} x={(side ? 620 : 70) + (i % 3) * 10 * (side ? -1 : 1)} y={292 - Math.floor(i / 3) * 18} width={30} height={18} rx={2} fill="color-mix(in oklab, var(--d-ink) 18%, transparent)" stroke="var(--d-line)" />),
        )}
      </g>
      {(ev.rig.spot ?? 0) > 0 && (
        <g className="cursor-pointer" onClick={() => onPick("spot")}>
          <circle cx={570} cy={262} r={22} fill={F.spot.color} opacity={0.16} />
          {label("spot", 570, 232)}
        </g>
      )}
    </svg>
  );
}

/* ============================================================
   Kit going out and coming back
   ============================================================ */

function KitTab() {
  const desk = useDesk();
  const [kit, setKit] = React.useState(seedKit);
  const cols = [
    { id: "pick", label: "To pick", tone: "info" as Tone },
    { id: "loaded", label: "Loaded", tone: "accent" as Tone },
    { id: "venue", label: "At venue", tone: "warn" as Tone },
    { id: "back", label: "Back in godown", tone: "ok" as Tone },
    { id: "qc", label: "QC / damaged", tone: "late" as Tone, hint: "Return Inspector logs photos and repair cost" },
  ];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Crates out" value={kit.filter((k) => k.col === "loaded" || k.col === "venue").reduce((a, k) => a + k.crates, 0)} hint="2 trucks, 1 barge" icon={Truck} />
        <Stat label="To pick tonight" value={kit.filter((k) => k.col === "pick").reduce((a, k) => a + k.crates, 0)} hint="launch and fest" icon={ClipboardList} tone="warn" />
        <Stat label="Overdue back" value="1" hint="Alibaug LED wall, 4 days" icon={AlertTriangle} tone="late" />
        <Stat label="Missing items, 30 days" value="3" hint="2 clamps, 1 DMX cable" icon={Boxes} />
      </div>
      <Panel title="Kit board" sub="Drag a card as crates move. Barcodes scanned at the gate update this on their own.">
        <Board
          columns={cols}
          items={kit}
          itemKey={(k) => k.id}
          getColumn={(k) => k.col}
          minColumnWidth={200}
          onMove={(id, col) => {
            setKit((cur) => cur.map((k) => (k.id === id ? { ...k, col: col as Kit["col"] } : k)));
            toast.success(`${id} → ${cols.find((c) => c.id === col)?.label}`);
            desk.log(`${id} moved to ${cols.find((c) => c.id === col)?.label}`, col === "qc" ? "warn" : undefined);
          }}
          renderCard={(k) => (
            <div>
              <p className="font-mono text-[11px] text-d-mute">{k.id} · {k.crates} crates</p>
              <p className="mt-0.5 text-[13px] font-semibold">{k.event}</p>
              <p className="text-[12px] text-d-mute">{k.what}</p>
              <p className="mt-1 font-mono text-[11px]">{k.truck}</p>
            </div>
          )}
        />
      </Panel>
    </div>
  );
}

/* ============================================================
   Crew calls
   ============================================================ */

function CrewTab() {
  const desk = useDesk();
  const [crew, setCrew] = React.useState(seedCrew.map((c, i) => ({ ...c, key: `${c.name}-${i}` })));
  const dayCols = ["19", "20", "21", "22", "23", "24", "25"];
  const roles = ["Riggers", "Lighting", "Sound", "LED techs", "Spot ops"];
  const load = [
    [2, 6, 8, 10, 8, 12, 6],
    [1, 2, 3, 3, 2, 4, 2],
    [1, 2, 3, 2, 2, 3, 2],
    [1, 2, 3, 2, 1, 2, 2],
    [0, 0, 2, 2, 2, 4, 4],
  ];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Calls this week" value={crew.length} hint="26 crew on the books" icon={HardHat} />
        <Stat label="Not confirmed" value={crew.filter((c) => c.status !== "Confirmed").length} icon={AlertTriangle} tone="warn" />
        <Stat label="Crew cost, this week" value={inr(crew.reduce((a, c) => a + c.rate, 0) * 2.4, { compact: true })} hint="incl. freelancers" icon={IndianRupee} />
        <Stat label="Busiest day" value="24 Dec" hint="fest close + concert" icon={CalendarDays} tone="late" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <Panel title="Call sheet" sub="Select rows to send on WhatsApp">
          <DataTable
            rows={crew}
            rowKey={(c) => c.key}
            search={(c) => `${c.name} ${c.role} ${c.event}`}
            searchPlaceholder="Search crew or show"
            filter={{ get: (c) => c.status, options: ["Confirmed", "Sent", "Not sent"] }}
            dense
            bulk={[{ label: "Send call sheets", run: (keys) => { setCrew((cur) => cur.map((c) => (keys.includes(c.key) && c.status === "Not sent" ? { ...c, status: "Sent" } : c))); toast.success(`${keys.length} call sheets sent`); desk.log(`${keys.length} crew call sheets sent`); } }]}
            onRow={(c) => {
              setCrew((cur) => cur.map((x) => (x.key === c.key ? { ...x, status: "Confirmed" } : x)));
              toast.success(`${c.name} confirmed`, { description: c.call });
              desk.log(`${c.name} confirmed for ${c.event}`, "ok");
            }}
            columns={[
              { key: "n", label: "Crew", render: (c) => <span className="font-medium">{c.name}</span>, sort: (c) => c.name },
              { key: "r", label: "Role", render: (c) => <span className="text-d-mute">{c.role}</span>, wide: true },
              { key: "e", label: "Show", render: (c) => c.event },
              { key: "c", label: "Call", render: (c) => <span className="font-mono text-[11.5px]">{c.call}</span>, wide: true },
              { key: "s", label: "Status", render: (c) => <Pill tone={c.status === "Confirmed" ? "ok" : c.status === "Sent" ? "info" : "warn"}>{c.status}</Pill> },
            ]}
          />
          <p className="mt-2 text-[11.5px] text-d-mute">Click a row to mark that person confirmed.</p>
        </Panel>
        <Panel title="Crew needed by day" sub="Headcount across all shows">
          <HeatGrid rows={roles} cols={dayCols} values={load} onCell={(r, c) => toast(`${roles[r]} on ${dayCols[c]} Dec: ${load[r][c]}`, { description: load[r][c] >= 10 ? "Freelancers needed" : "Covered by our crew" })} />
        </Panel>
      </div>
    </div>
  );
}

/* ============================================================
   Damage claims
   ============================================================ */

function DamageTab() {
  const desk = useDesk();
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Open claims" value="₹1.36 L" hint="4 claims" icon={Hammer} tone="late" />
        <Stat label="Recovered this year" value="₹6.8 L" hint="71% of claimed" icon={IndianRupee} tone="ok" />
        <Stat label="Units in repair" value="7" hint="4 beams, 2 LED panels, 1 spot" icon={Boxes} tone="warn" />
        <Stat label="Damage per show" value="₹9,400" delta="-12%" deltaGood hint="since photo check at load-out" icon={Speaker} />
      </div>
      <Panel title="Claims to approve" sub="Return Inspector matched each to the show, photos and repair quote">
        <ApprovalQueue
          items={[
            { id: "dm1", title: "Awards show: 1 cracked lens, 3 dead lamps", sub: "Client's crew dropped a flight case · photos at load-out", amount: inr(38400), meta: "Bill client", tone: "late" },
            { id: "dm2", title: "Alibaug wedding: 2 LED panels, water damage", sub: "Insurer survey Friday · policy with New India Assurance", amount: inr(62000), meta: "Insurer", tone: "warn" },
            { id: "dm3", title: "College fest: cable loom cut", sub: "Student volunteers, 40 m DMX + power", amount: inr(21600), meta: "Bill client", tone: "late" },
            { id: "dm4", title: "Follow spot iris jammed", sub: "Wear and tear after 1,800 hours", amount: inr(14000), meta: "Ours", tone: "neutral" },
          ]}
          approveLabel="Raise claim"
          holdLabel="Write off"
          onDecide={(id, d) => d && desk.log(`Damage ${id}: ${d === "approved" ? "claim raised" : "written off"}`, d === "approved" ? "info" : "warn")}
        />
      </Panel>
    </div>
  );
}
