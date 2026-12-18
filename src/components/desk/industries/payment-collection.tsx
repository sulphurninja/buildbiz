"use client";

import * as React from "react";
import { toast } from "sonner";
import { cn } from "cn";
import {
  AlertTriangle,
  Banknote,
  Bike,
  Bot,
  CalendarClock,
  CheckCheck,
  IndianRupee,
  Landmark,
  Link2,
  MapPin,
  Phone,
  QrCode,
  Route,
  Scale,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut, HBars } from "../charts";
import { DataTable } from "../data";
import { AgentsModule, PeopleModule } from "../common";
import { Btn, Field, inputClass, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import type { DeskConfig, DeskModule, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Girnar Trading Agencies, Junagadh. Fictional wholesaler of
   edible oil, sugar, pulses and spices to 340 kirana shops across
   Junagadh, Keshod, Mangrol, Vanthali, Visavadar and Bhesan.
   Three field collectors run a route every day. Map is schematic.
   ============================================================ */

type StopStatus = "Pending" | "Cash" | "UPI" | "Cheque" | "Promised" | "Not met";
type Stop = { id: string; party: string; area: string; x: number; y: number; due: number; got: number; status: StopStatus; time?: string; phone: string; note?: string };
type Collector = { id: string; name: string; bike: string; area: string; stops: Stop[] };

const C = (id: string, party: string, area: string, x: number, y: number, due: number, phone: string, status: StopStatus = "Pending", got = 0, time?: string, note?: string): Stop => ({ id, party, area, x, y, due, phone, status, got, time, note });

const seedCollectors: Collector[] = [
  {
    id: "bhavesh",
    name: "Bhavesh Chudasama",
    bike: "GJ11 BK 4417",
    area: "Junagadh city",
    stops: [
      C("J1", "Shree Khodiyar Kirana", "Joshipura", 300, 150, 18400, "98250 11873", "Cash", 18400, "9:40 AM"),
      C("J2", "Patel Provision Store", "Zanzarda Road", 340, 120, 26750, "97277 40219", "UPI", 26750, "10:05 AM"),
      C("J3", "Jalaram Traders", "Kalwa Chowk", 372, 152, 41200, "98980 66314", "Cash", 20000, "10:30 AM", "Part payment, balance Monday"),
      C("J4", "Ambika General Stores", "Motibaug", 352, 192, 12900, "94263 50177", "Promised", 0, "10:55 AM", "Promised Saturday after market"),
      C("J5", "Mahavir Kirana", "Girnar Darwaja", 312, 212, 33600, "99099 27461", "UPI", 33600, "11:20 AM"),
      C("J6", "Bhagwati Oil Depot", "Majevadi Gate", 272, 196, 58300, "98251 72940"),
      C("J7", "Gayatri Super Mart", "Timbawadi", 248, 160, 22150, "70160 31188"),
      C("J8", "Hussaini Provision", "Dhal Road", 226, 128, 15400, "98798 04412"),
      C("J9", "Shiv Shakti Stores", "Bus stand", 262, 104, 29800, "94272 61055"),
    ],
  },
  {
    id: "rafiq",
    name: "Rafiq Sumra",
    bike: "GJ11 CF 0912",
    area: "Keshod – Mangrol",
    stops: [
      C("K1", "Ram Kirana Bhandar", "Vanthali", 238, 252, 16800, "98242 50126", "Cash", 16800, "9:50 AM"),
      C("K2", "Navkar Traders", "Keshod market", 190, 300, 47500, "97249 18350", "Cheque", 47500, "10:40 AM", "Cheque dated 21 Dec"),
      C("K3", "Darshan Provision", "Keshod station", 168, 322, 21300, "99250 66071", "Not met", 0, "11:05 AM", "Shop shut, owner at a wedding"),
      C("K4", "Sagar Kirana", "Agatrai", 130, 330, 9600, "94268 22417"),
      C("K5", "Mangrol Oil Mart", "Mangrol bandar", 78, 344, 64200, "98795 31026"),
      C("K6", "Al-Madina Stores", "Mangrol town", 96, 312, 18700, "70432 51190"),
    ],
  },
  {
    id: "kishan",
    name: "Kishan Bhalala",
    bike: "GJ11 DM 7730",
    area: "Visavadar – Bhesan",
    stops: [
      C("V1", "Umiya Kirana", "Bhesan", 390, 80, 14300, "98252 47618", "UPI", 14300, "9:35 AM"),
      C("V2", "Sardar Provision", "Bhesan road", 436, 62, 27900, "97248 11063", "Cash", 27900, "10:15 AM"),
      C("V3", "Krishna Traders", "Visavadar", 498, 110, 52800, "99795 83021", "Promised", 0, "11:00 AM", "Will pay ₹30,000 on Monday by UPI"),
      C("V4", "Satymev Stores", "Moniya", 520, 160, 11200, "94290 70316"),
      C("V5", "Jay Bajrang Kirana", "Mendarda", 456, 212, 19600, "98989 32214"),
      C("V6", "Ganesh Oil & Gur", "Mendarda bazaar", 420, 236, 38400, "70690 44518"),
    ],
  },
];

const towns = [
  { name: "Junagadh", x: 300, y: 160 },
  { name: "Vanthali", x: 238, y: 262 },
  { name: "Keshod", x: 178, y: 316 },
  { name: "Mangrol", x: 86, y: 330 },
  { name: "Bhesan", x: 410, y: 70 },
  { name: "Visavadar", x: 500, y: 120 },
  { name: "Mendarda", x: 440, y: 226 },
];

const statusTone: Record<StopStatus, Tone> = { Pending: "neutral", Cash: "ok", UPI: "info", Cheque: "accent", Promised: "warn", "Not met": "late" };
const collectedVia = (s: Stop) => s.status === "Cash" || s.status === "UPI" || s.status === "Cheque";

type Credit = { id: string; time: string; from: string; amount: number; ref: string; matched?: string };
const seedCredits: Credit[] = [
  { id: "U1", time: "10:05 AM", from: "PATEL PROVISION", amount: 26750, ref: "UPI 4417·0932", matched: "Patel Provision Store" },
  { id: "U2", time: "11:20 AM", from: "MAHAVIR K", amount: 33600, ref: "UPI 5521·1103", matched: "Mahavir Kirana" },
  { id: "U3", time: "9:35 AM", from: "UMIYA KIRANA BHESAN", amount: 14300, ref: "UPI 6610·4471", matched: "Umiya Kirana" },
  { id: "U4", time: "8:12 AM", from: "RAJESH M PANCHAL", amount: 18000, ref: "UPI 7702·0019" },
  { id: "U5", time: "10:48 AM", from: "SHREE HARI ENT", amount: 9450, ref: "NEFT 0412·887" },
  { id: "U6", time: "11:31 AM", from: "9824xxxx27", amount: 12500, ref: "UPI 8810·3302" },
];

const team: TeamMember[] = [
  { name: "Dinesh Thakkar", role: "Owner", status: "Busy", load: 84, focus: "₹6.01 L due today across 21 stops", tasks: [{ title: "Approve credit hold for Darshan Provision", due: "12:00" }, { title: "Bank deposit by 3 PM", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2001" },
  { name: "Bhavesh Chudasama", role: "Field collector, Junagadh city", status: "In field", load: 78, focus: "5 of 9 stops done", tasks: [{ title: "Bhagwati Oil Depot ₹58,300", due: "12:00" }], week: [1, 1, 1, 1, 1, 1], since: "2015", phone: "98250 40021" },
  { name: "Rafiq Sumra", role: "Field collector, Keshod – Mangrol", status: "In field", load: 72, focus: "3 of 6 stops, Mangrol after lunch", tasks: [{ title: "Mangrol Oil Mart ₹64,200", due: "2:30" }], week: [1, 1, 1, 1, 1, 0], since: "2018", phone: "97249 66103" },
  { name: "Kishan Bhalala", role: "Field collector, Visavadar – Bhesan", status: "In field", load: 70, focus: "3 of 6 stops", tasks: [{ title: "Ganesh Oil & Gur ₹38,400", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2021", phone: "99099 18320" },
  { name: "Hetal Vora", role: "Accounts and reconciliation", status: "On floor", load: 80, focus: "3 UPI credits without a party", tasks: [{ title: "Match ₹39,950 of unknown UPI", due: "1:00" }, { title: "Cash handover at 6 PM", due: "6:00" }], week: [1, 1, 1, 1, 1, 1], since: "2016" },
];

const agents: WorkforceAgent[] = [
  { name: "Route Planner", role: "Builds tomorrow's route from dues, promises and shop timings", icon: Route, status: "Running", runsToday: 2, hoursSaved: 3, accuracy: 93, last: "7:30 AM", skills: ["Dues", "Shop hours", "Maps"], schedule: "Daily 7:30 AM and 7 PM", log: ["21 stops planned, ₹6.01 L due", "Mangrol after 2 PM (shop opens late)", "Darshan Provision moved to Monday"] },
  { name: "UPI Matcher", role: "Matches every UPI and NEFT credit to a party and bill", icon: QrCode, status: "Needs you", runsToday: 14, hoursSaved: 2.5, accuracy: 94, last: "3 min ago", skills: ["Bank feed", "Name match", "Tally"], schedule: "Every 10 minutes", inbox: [{ title: "3 credits, ₹39,950, no party", detail: "RAJESH M PANCHAL ₹18,000 looks like Jalaram Traders' owner. Confirm?" }], log: ["3 of 6 credits matched automatically", "Rajesh Panchal is Jalaram Traders' owner (92%)", "SHREE HARI ENT has no ledger"] },
  { name: "Cash Checker", role: "Checks the cash in each bag against the app at handover", icon: Scale, status: "Idle", runsToday: 0, hoursSaved: 1.5, accuracy: 99, last: "yesterday 6:20 PM", skills: ["Denominations", "Handover", "Receipts"], schedule: "At 6 PM handover", log: ["Yesterday: 3 bags tallied, ₹200 short with Rafiq", "Rafiq's ₹200 traced to a torn note", "Receipt book numbers continuous"] },
  { name: "Promise Chaser", role: "Turns 'come tomorrow' into a date and a reminder", icon: CalendarClock, status: "Running", runsToday: 5, hoursSaved: 2, accuracy: 90, last: "20 min ago", skills: ["Promises", "WhatsApp", "Route"], schedule: "After every visit", log: ["Ambika General Stores: Saturday", "Krishna Traders: ₹30,000 Monday by UPI", "Reminder queued for both"] },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "payment-collection",
  company: "Girnar Trading Agencies",
  brand: "Girnar",
  city: "Junagadh",
  state: "GJ",
  icon: Bike,
  tagline: "Oil, sugar and spices to 340 kirana shops · 3 field collectors · 21 stops today",
  owner: { name: "Dinesh Thakkar", first: "Dinesh", initials: "DT", role: "Owner" },
  theme: {
    variant: "atelier",
    paper: "#f7f7f0",
    panel: "#ffffff",
    sunk: "#efefe4",
    ink: "#1c2618",
    mute: "#6a7062",
    line: "#e3e3d4",
    accent: "#15803d",
    accentInk: "#ffffff",
    soft: "#e5f3e8",
    ok: "#15803d",
    warn: "#ca8a04",
    late: "#c2412f",
    info: "#2563a8",
    heading: "display",
  },
  agenda: [
    { at: 9, title: "Routes start", detail: "3 collectors, 21 stops, ₹6.01 L due", tone: "accent", module: "route" },
    { at: 12, title: "Unmatched UPI", detail: "3 credits, ₹39,950", count: 3, tone: "warn", module: "recon" },
    { at: 14.5, title: "Mangrol run", detail: "Mangrol Oil Mart ₹64,200", tone: "info", module: "route" },
    { at: 15, title: "Bank deposit", detail: "Cash from the morning bags", tone: "neutral", module: "recon" },
    { at: 18, title: "Cash handover", detail: "Count each bag against the app", tone: "ok", module: "recon" },
  ],
  activity: [
    { time: "11:31 AM", text: "UPI ₹12,500 from 9824xxxx27, no party yet", tone: "warn" },
    { time: "11:20 AM", text: "Mahavir Kirana paid ₹33,600 by UPI at the shop", tone: "ok" },
    { time: "11:05 AM", text: "Rafiq: Darshan Provision shut, owner at a wedding", tone: "late" },
    { time: "11:00 AM", text: "Krishna Traders promised ₹30,000 on Monday", tone: "warn" },
    { time: "10:40 AM", text: "Navkar Traders gave a ₹47,500 cheque dated 21 Dec", tone: "info" },
  ],
  asks: [
    { q: "How much have we collected so far today?", a: "₹2.05 L of ₹6.01 L due on today's routes.\n\n• Cash ₹83,100 (Bhavesh ₹38,400, Rafiq ₹16,800, Kishan ₹27,900)\n• UPI ₹74,650\n• Cheque ₹47,500 (Navkar Traders, dated 21 Dec)\n\nOn top of that, 3 UPI credits worth ₹39,950 came in without a party name; UPI Matcher thinks ₹18,000 is Jalaram Traders' balance.", sources: ["Collection route", "Bank feed"] },
    { q: "Who did not pay today?", a: "Three stops gave nothing:\n• Darshan Provision, Keshod: ₹21,300, shop shut (owner at a wedding)\n• Ambika General Stores, Motibaug: ₹12,900, promised Saturday\n• Krishna Traders, Visavadar: ₹52,800, promised ₹30,000 Monday by UPI\n\nJalaram Traders paid ₹20,000 of ₹41,200 in cash.", sources: ["Collection route", "Promise Chaser"] },
    { q: "What is left on the routes?", a: "10 stops, ₹2.87 L still due.\n• Bhavesh: Bhagwati Oil Depot ₹58,300, Gayatri Super Mart, Hussaini Provision, Shiv Shakti Stores\n• Rafiq: Mangrol Oil Mart ₹64,200 after 2 PM, Sagar Kirana, Al-Madina Stores\n• Kishan: Moniya and two Mendarda shops\n\nMangrol Oil Mart and Bhagwati Oil Depot are 43% of what's left.", sources: ["Collection route"] },
    { q: "Is any cash missing?", a: "Not today yet; handover is at 6 PM. Yesterday Cash Checker found ₹200 short in Rafiq's bag, traced to a torn ₹200 note the bank refused. Receipt book numbers have been continuous for 30 days.", sources: ["Cash Checker"] },
    { q: "Draft a reminder for Krishna Traders", a: "Draft (not sent):\n\n“Jai Shree Krishna Bhavinbhai, Kishan came by today. As discussed, please send ₹30,000 on Monday by UPI to Girnar Trading Agencies; the QR is attached. The balance ₹22,800 can come with next week's order. Aabhar, Dinesh Thakkar”", sources: ["Promise Chaser"] },
  ],
  run: {
    label: "Runs at 7:30 AM and 7 PM. You can run it now.",
    title: "Route Planner",
    steps: [
      { text: "Read party dues and bills from Tally", result: "340 parties, 61 due this week" },
      { text: "Add today's promises and bounced visits", result: "Ambika Saturday, Krishna Monday, Darshan Monday" },
      { text: "Check shop timings and market days", result: "Mangrol opens 2 PM, Keshod market Saturday" },
      { text: "Group stops into 3 routes", result: "22 stops tomorrow, ₹5.8 L due" },
      { text: "Send each collector their list on WhatsApp", result: "3 lists with maps and bill copies" },
    ],
    outcome: "Tomorrow's 22 stops can bring in about ₹4.9 L. Starting Rafiq at Keshod market (Saturday crowd) and moving Darshan Provision to Monday saves a wasted trip.",
    actions: ["Send 3 route lists", "Move Darshan to Monday", "Add Ambika to Saturday", "Remind Krishna on Monday"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function PaymentCollectionDesk() {
  const [collectors, setCollectors] = React.useState(seedCollectors);
  const [credits, setCredits] = React.useState(seedCredits);

  /* Collectors keep moving: one stop somewhere on the map closes every ~25 s (four times). */
  React.useEffect(() => {
    let n = 0;
    const id = window.setInterval(() => {
      if (n >= 4) return window.clearInterval(id);
      n += 1;
      setCollectors((cur) => {
        const c = cur[n % cur.length];
        const next = c.stops.find((s) => s.status === "Pending");
        if (!next) return cur;
        const status: StopStatus = n % 3 === 0 ? "Promised" : n % 2 ? "UPI" : "Cash";
        return cur.map((x) => (x.id === c.id ? { ...x, stops: x.stops.map((s) => (s.id === next.id ? { ...s, status, got: status === "Promised" ? 0 : s.due, time: "just now" } : s)) } : x));
      });
    }, 25000);
    return () => window.clearInterval(id);
  }, []);

  const pending = collectors.reduce((a, c) => a + c.stops.filter((s) => s.status === "Pending").length, 0);
  const modules: DeskModule[] = [
    {
      id: "route",
      label: "Collection route",
      count: pending,
      title: "Collection route",
      blurb: "Today's three routes on the map: every shop, what is due and what each collector got",
      icon: MapPin,
      notes: ["Each line is a collector's route; the pulsing marker is where they are now.", "Green stops paid cash, blue paid UPI, amber promised a date, red were not met. Grey is still to visit.", "Click a stop to record a payment, log a promise or send a UPI link."],
      render: () => <RouteHome collectors={collectors} setCollectors={setCollectors} />,
    },
    { id: "receipts", label: "Received today", title: "Received today", blurb: "Cash, UPI and cheques by collector and by shop", icon: Banknote, render: () => <ReceiptsTab collectors={collectors} /> },
    { id: "recon", label: "Deposit & match", count: credits.filter((c) => !c.matched).length, title: "Deposit and reconciliation", blurb: "Match bank credits to parties, check cash bags and deposit", icon: Landmark, render: () => <ReconTab collectors={collectors} credits={credits} setCredits={setCredits} /> },
    { id: "team", label: "People", title: "People", blurb: "Collectors and accounts: who is carrying what today", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents planning routes, matching UPI and checking cash", icon: Bot, render: () => <AgentsModule agents={agents} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- 01 Collection route ---------------- */

function RouteMap({ collectors, focus, onStop }: { collectors: Collector[]; focus: string; onStop: (c: Collector, s: Stop) => void }) {
  return (
    <div className="relative overflow-hidden rounded-[16px] border border-d-line" style={{ background: "radial-gradient(circle at 55% 40%, color-mix(in oklab, var(--d-accent) 7%, var(--d-panel)), var(--d-sunk))" }}>
      <svg viewBox="0 0 600 380" className="block w-full">
        <path d="M0,360 C60,350 80,372 140,366 S260,380 300,372" fill="none" stroke="color-mix(in oklab, var(--d-info) 35%, transparent)" strokeWidth="10" strokeLinecap="round" />
        <text x="22" y="350" className="fill-d-mute text-[10px] italic">Arabian Sea</text>
        <path d="M300,110 C320,60 360,40 380,90 C392,120 360,140 330,140 Z" fill="color-mix(in oklab, var(--d-warn) 12%, transparent)" />
        <text x="318" y="98" className="fill-d-mute text-[10px]">Girnar hills</text>
        {towns.map((t) => (
          <g key={t.name}>
            <circle cx={t.x} cy={t.y} r="26" fill="color-mix(in oklab, var(--d-ink) 4%, transparent)" />
            <text x={t.x} y={t.y + 40} textAnchor="middle" className="fill-d-mute text-[10.5px] font-medium uppercase tracking-wider">
              {t.name}
            </text>
          </g>
        ))}
        {collectors.map((c) => {
          const on = focus === c.id;
          const path = c.stops.map((s, i) => `${i ? "L" : "M"}${s.x},${s.y}`).join(" ");
          const at = c.stops.findIndex((s) => s.status === "Pending");
          const here = at === -1 ? c.stops[c.stops.length - 1] : at === 0 ? c.stops[0] : c.stops[at - 1];
          return (
            <g key={c.id} opacity={on ? 1 : 0.35}>
              <path d={path} fill="none" stroke="var(--d-accent)" strokeWidth={on ? 2.5 : 1.5} strokeDasharray="6 5" />
              {c.stops.map((s) => (
                <g key={s.id} className="cursor-pointer" onClick={() => onStop(c, s)}>
                  <circle cx={s.x} cy={s.y} r={on ? 9 : 6} fill={s.status === "Pending" ? "var(--d-panel)" : `var(--d-${statusTone[s.status]})`} stroke={s.status === "Pending" ? "var(--d-mute)" : "var(--d-panel)"} strokeWidth="2" />
                  {on && s.status === "Pending" && <circle cx={s.x} cy={s.y} r="3" fill="var(--d-mute)" />}
                </g>
              ))}
              {on && (
                <g style={{ transform: `translate(${here.x}px, ${here.y - 22}px)`, transition: "transform 900ms ease" }}>
                  <circle r="12" fill="var(--d-accent)" className="desk-ping" opacity="0.35" />
                  <circle r="8" fill="var(--d-accent)" />
                  <text y="3.5" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    {c.name[0]}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function RouteHome({ collectors, setCollectors }: { collectors: Collector[]; setCollectors: React.Dispatch<React.SetStateAction<Collector[]>> }) {
  const desk = useDesk();
  const [focus, setFocus] = React.useState("bhavesh");
  const [sel, setSel] = React.useState<{ c: string; s: string } | null>(null);
  const [amount, setAmount] = React.useState("");
  const col = collectors.find((c) => c.id === focus)!;
  const all = collectors.flatMap((c) => c.stops);
  const due = all.reduce((a, s) => a + s.due, 0);
  const got = all.reduce((a, s) => a + s.got, 0);
  const stop = sel ? collectors.find((c) => c.id === sel.c)?.stops.find((s) => s.id === sel.s) ?? null : null;
  const stopCol = sel ? collectors.find((c) => c.id === sel.c) ?? null : null;

  function record(status: StopStatus, value: number, msg: string, tone: Tone = "ok") {
    if (!sel || !stop) return;
    setCollectors((cur) => cur.map((c) => (c.id === sel.c ? { ...c, stops: c.stops.map((s) => (s.id === sel.s ? { ...s, status, got: value, time: "just now" } : s)) } : c)));
    toast.success(msg);
    desk.log(msg, tone);
    setSel(null);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Due on today's routes" value={inr(due, { compact: true })} hint={`${all.length} stops`} icon={IndianRupee} />
        <Stat label="Collected so far" value={inr(got, { compact: true })} hint={`${Math.round((got / due) * 100)}% of due`} icon={CheckCheck} tone="ok" trend={[0, 0.35, 0.82, 1.4, 1.9, got / 1e5]} />
        <Stat label="Promised a date" value={all.filter((s) => s.status === "Promised").length} hint={inr(all.filter((s) => s.status === "Promised").reduce((a, s) => a + s.due, 0))} icon={CalendarClock} tone="warn" />
        <Stat label="Stops left" value={all.filter((s) => s.status === "Pending").length} hint={inr(all.filter((s) => s.status === "Pending").reduce((a, s) => a + s.due, 0)) + " still due"} icon={MapPin} tone="info" />
      </div>
      <Panel live title="Today's routes" sub="Pick a collector to follow. Tap any stop.">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Segmented size="sm" options={collectors.map((c) => ({ value: c.id, label: c.name.split(" ")[0], count: c.stops.filter((s) => s.status === "Pending").length }))} value={focus} onChange={setFocus} />
          <div className="flex flex-wrap gap-3 text-[11.5px] text-d-mute">
            {(["Cash", "UPI", "Cheque", "Promised", "Not met"] as const).map((s) => (
              <span key={s} className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: `var(--d-${statusTone[s]})` }} /> {s}
              </span>
            ))}
          </div>
        </div>
        <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
          <RouteMap collectors={collectors} focus={focus} onStop={(c, s) => { setFocus(c.id); setSel({ c: c.id, s: s.id }); setAmount(String(s.due)); }} />
          <div>
            <p className="mb-1 text-[13.5px] font-semibold">{col.name}</p>
            <p className="mb-3 font-mono text-[11.5px] text-d-mute">{col.bike} · {col.area}</p>
            <ol className="space-y-1.5">
              {col.stops.map((s, i) => (
                <li key={s.id}>
                  <button type="button" onClick={() => { setSel({ c: col.id, s: s.id }); setAmount(String(s.due)); }} className={cn("flex w-full items-center gap-2.5 rounded-[12px] border px-2.5 py-2 text-left transition-colors hover:bg-d-sunk", s.status === "Pending" ? "border-d-line" : "border-transparent bg-d-sunk/60")}>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[10.5px] font-semibold" style={{ background: s.status === "Pending" ? "var(--d-sunk)" : `var(--d-${statusTone[s.status]})`, color: s.status === "Pending" ? "var(--d-mute)" : "#fff" }}>
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{s.party}</span>
                      <span className="block truncate text-[11.5px] text-d-mute">{s.area}{s.time ? ` · ${s.time}` : ""}</span>
                    </span>
                    <span className="text-right">
                      <span className="tnum block font-mono text-[12px] font-semibold">{inr(s.status === "Pending" || s.status === "Promised" || s.status === "Not met" ? s.due : s.got)}</span>
                      {s.status !== "Pending" && <Pill tone={statusTone[s.status]}>{s.status}</Pill>}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Panel>
      <Panel title="By collector" sub="Collected against due on their route">
        <div className="grid gap-4 md:grid-cols-3">
          {collectors.map((c) => {
            const d = c.stops.reduce((a, s) => a + s.due, 0);
            const g = c.stops.reduce((a, s) => a + s.got, 0);
            return (
              <button key={c.id} type="button" onClick={() => setFocus(c.id)} className={cn("rounded-[14px] border p-3 text-left transition-colors", focus === c.id ? "border-d-accent bg-d-soft" : "border-d-line hover:bg-d-sunk")}>
                <p className="text-[13.5px] font-semibold">{c.name}</p>
                <p className="text-[12px] text-d-mute">{c.stops.filter((s) => s.status !== "Pending").length} of {c.stops.length} stops</p>
                <Meter className="mt-2" value={g} max={d} />
                <p className="tnum mt-1.5 font-mono text-[12px]">{inr(g)} <span className="text-d-mute">of {inr(d)}</span></p>
              </button>
            );
          })}
        </div>
      </Panel>
      <Sheet
        open={!!stop}
        onOpenChange={(o) => !o && setSel(null)}
        eyebrow={stopCol ? `${stopCol.name} · stop ${stopCol.stops.findIndex((s) => s.id === stop?.id) + 1}` : ""}
        title={stop?.party ?? ""}
        sub={stop ? `${stop.area} · ${inr(stop.due)} due${stop.time ? ` · visited ${stop.time}` : ""}` : ""}
        footer={
          stop && (
            <>
              <Btn icon={Link2} onClick={() => { toast.success("UPI link sent", { description: `${inr(stop.due - stop.got)} to ${stop.party}` }); desk.log(`UPI link sent to ${stop.party} for ${inr(stop.due - stop.got)}`, "info"); }}>
                UPI link
              </Btn>
              <Btn icon={CalendarClock} onClick={() => record("Promised", 0, `${stop.party} promised to pay Monday`, "warn")}>
                Promised Monday
              </Btn>
              <Btn icon={AlertTriangle} onClick={() => record("Not met", 0, `${stop.party}: not met, moved to tomorrow`, "late")}>
                Not met
              </Btn>
            </>
          )
        }
      >
        {stop && (
          <div className="space-y-5">
            <KV items={[{ k: "Status", v: <Pill tone={statusTone[stop.status]}>{stop.status}</Pill> }, { k: "Collected", v: inr(stop.got) }, { k: "Balance", v: inr(stop.due - stop.got) }, { k: "Phone", v: stop.phone }]} />
            {stop.note && <p className="rounded-[12px] bg-d-soft p-3 text-[13px]">{stop.note}</p>}
            <div className="rounded-[14px] border border-d-line p-3">
              <p className="mb-2 text-[12px] font-medium text-d-mute">Record a payment</p>
              <Field label="Amount (₹)">
                <input className={inputClass} value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} />
              </Field>
              <div className="mt-3 flex flex-wrap gap-2">
                <Btn variant="solid" icon={Banknote} disabled={!Number(amount)} onClick={() => record("Cash", Number(amount), `${stop.party} paid ${inr(Number(amount))} cash`)}>Cash</Btn>
                <Btn icon={QrCode} disabled={!Number(amount)} onClick={() => record("UPI", Number(amount), `${stop.party} paid ${inr(Number(amount))} by UPI`)}>UPI</Btn>
                <Btn disabled={!Number(amount)} onClick={() => record("Cheque", Number(amount), `${stop.party} gave a cheque for ${inr(Number(amount))}`, "info")}>Cheque</Btn>
                <Btn variant="ghost" icon={Phone} onClick={() => toast(`Calling ${stop.party}`, { description: stop.phone })}>Call</Btn>
              </div>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- 02 Received today ---------------- */

function ReceiptsTab({ collectors }: { collectors: Collector[] }) {
  const rows = collectors.flatMap((c) => c.stops.filter(collectedVia).map((s) => ({ ...s, who: c.name.split(" ")[0] })));
  const by = (st: StopStatus) => rows.filter((r) => r.status === st).reduce((a, r) => a + r.got, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Cash" value={inr(by("Cash"))} hint="in 3 bags" icon={Banknote} tone="ok" />
        <Stat label="UPI at the shop" value={inr(by("UPI"))} hint="lands in the bank instantly" icon={QrCode} tone="info" />
        <Stat label="Cheques" value={inr(by("Cheque"))} hint="deposit on their date" icon={Landmark} tone="accent" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <Panel title="Receipts" sub="Every payment recorded on the route today">
          <DataTable
            rows={rows}
            rowKey={(r) => r.id}
            filter={{ get: (r) => r.status, options: ["Cash", "UPI", "Cheque"] }}
            search={(r) => `${r.party} ${r.area} ${r.who}`}
            searchPlaceholder="Search shop or collector"
            columns={[
              { key: "t", label: "Time", render: (r) => <span className="font-mono text-[12px]">{r.time}</span> },
              { key: "p", label: "Shop", render: (r) => <span className="font-medium">{r.party}</span> },
              { key: "a", label: "Area", render: (r) => <span className="text-d-mute">{r.area}</span>, wide: true },
              { key: "w", label: "Collector", render: (r) => r.who },
              { key: "g", label: "Amount", align: "right", render: (r) => <span className="tnum font-mono">{inr(r.got)}</span>, sort: (r) => r.got },
              { key: "s", label: "Mode", render: (r) => <Pill tone={statusTone[r.status]}>{r.status}</Pill> },
            ]}
          />
        </Panel>
        <Panel title="Mode mix">
          <Donut size={170} center={<span className="text-[18px] font-semibold">{inr(by("Cash") + by("UPI") + by("Cheque"), { compact: true })}</span>} sub="today" segments={[{ label: "Cash", value: by("Cash"), tone: "ok" }, { label: "UPI", value: by("UPI"), tone: "info" }, { label: "Cheque", value: by("Cheque"), tone: "accent" }]} />
        </Panel>
      </div>
      <Panel title="Last 7 days" sub="₹ lakh collected on the routes">
        <Bars height={170} format={(v) => `₹${v}L`} data={[{ label: "Sat", value: 4.6 }, { label: "Sun", value: 1.2, tone: "neutral" }, { label: "Mon", value: 5.1 }, { label: "Tue", value: 3.9 }, { label: "Wed", value: 4.4 }, { label: "Thu", value: 4.8 }, { label: "Today", value: +((by("Cash") + by("UPI") + by("Cheque")) / 1e5).toFixed(1), tone: "ok" }]} />
      </Panel>
    </div>
  );
}

/* ---------------- 03 Deposit & match ---------------- */

function ReconTab({ collectors, credits, setCredits }: { collectors: Collector[]; credits: Credit[]; setCredits: React.Dispatch<React.SetStateAction<Credit[]>> }) {
  const desk = useDesk();
  const [deposited, setDeposited] = React.useState(false);
  const guesses: Record<string, string> = { U4: "Jalaram Traders", U5: "New party: Shree Hari Enterprises", U6: "Ambika General Stores" };
  const cashBags = collectors.map((c) => ({ c, cash: c.stops.filter((s) => s.status === "Cash").reduce((a, s) => a + s.got, 0) }));
  const cashTotal = cashBags.reduce((a, b) => a + b.cash, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="UPI and NEFT credits" value={inr(credits.reduce((a, c) => a + c.amount, 0))} hint={`${credits.length} today`} icon={QrCode} />
        <Stat label="Not matched to a party" value={inr(credits.filter((c) => !c.matched).reduce((a, c) => a + c.amount, 0))} hint={`${credits.filter((c) => !c.matched).length} credits`} icon={AlertTriangle} tone="warn" />
        <Stat label="Cash to deposit" value={deposited ? "₹0" : inr(cashTotal)} hint={deposited ? "deposited at Bank of Baroda" : "by 3 PM"} icon={Landmark} tone={deposited ? "ok" : "info"} />
      </div>
      <Panel title="Bank credits" sub="UPI Matcher's guess is shown for anything it could not match">
        <ul className="divide-y divide-d-line">
          {credits.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 py-2.5">
              <span className="w-[70px] font-mono text-[12px] text-d-mute">{c.time}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-[12.5px] font-medium">{c.from}</p>
                <p className="text-[11.5px] text-d-mute">{c.ref}</p>
              </div>
              <span className="tnum font-mono text-[13px] font-semibold">{inr(c.amount)}</span>
              {c.matched ? (
                <Pill tone="ok">{c.matched}</Pill>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <span className="text-[12px] text-d-mute">→ {guesses[c.id]}</span>
                  <Btn
                    size="sm"
                    variant="solid"
                    onClick={() => {
                      setCredits((cur) => cur.map((x) => (x.id === c.id ? { ...x, matched: guesses[c.id].replace("New party: ", "") } : x)));
                      toast.success("Credit matched", { description: `${inr(c.amount)} → ${guesses[c.id]} · receipt posted in Tally` });
                      desk.log(`UPI ${inr(c.amount)} matched to ${guesses[c.id]}`, "ok");
                    }}
                  >
                    Match
                  </Btn>
                </span>
              )}
            </li>
          ))}
        </ul>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Cash bags" sub="App total per collector; counted at 6 PM handover">
          <HBars format={(v) => inr(v)} data={cashBags.map((b) => ({ label: b.c.name.split(" ")[0], value: b.cash, tone: "ok", sub: `${b.c.stops.filter((s) => s.status === "Cash").length} cash stops` }))} />
          <Btn
            className="mt-4"
            variant="solid"
            icon={Landmark}
            disabled={deposited || cashTotal === 0}
            onClick={() => {
              setDeposited(true);
              toast.success("Deposit slip ready", { description: `${inr(cashTotal)} · Bank of Baroda, MG Road` });
              desk.log(`Cash ${inr(cashTotal)} deposited at Bank of Baroda`, "ok");
            }}
          >
            {deposited ? "Deposited" : "Make deposit slip"}
          </Btn>
        </Panel>
        <Panel title="Denominations (morning bags)" sub="From the collectors' counts">
          <Bars height={170} data={[{ label: "₹500", value: 132, tone: "ok" }, { label: "₹200", value: 41, tone: "info" }, { label: "₹100", value: 58, tone: "accent" }, { label: "₹50", value: 17, tone: "neutral" }, { label: "Coins", value: 6, tone: "neutral" }]} format={(v) => `${v}`} />
        </Panel>
      </div>
    </div>
  );
}
