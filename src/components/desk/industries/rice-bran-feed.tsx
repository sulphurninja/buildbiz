"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Beef,
  Flame,
  FlaskConical,
  Hourglass,
  IndianRupee,
  MessageCircle,
  Minus,
  Plug,
  Plus,
  Route,
  Timer,
  Truck,
  Users,
  Wheat,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut, HBars } from "../charts";
import { AgingBar, DataTable, Gantt, type GanttRow } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { Decision, DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Dhanalakshmi Feeds, Karnal. Fictional rice bran stabiliser
   and cattle feed unit. Raw bran turns rancid fast: FFA climbs from
   about 4% at milling to 10% in roughly 12 hours, after which it only
   sells as low-grade feed. Every lot is on a clock.
   ============================================================ */

const WINDOW_H = 12;

type LotStatus = "In yard" | "Stabilising" | "Stabilised" | "Diverted";
type Lot = { id: string; mill: string; town: string; tonnes: number; leftH: number; ffa: number; oil: number; rate: number; status: LotStatus };

const seedLots: Lot[] = [
  { id: "B-0612", mill: "Shree Balaji Rice Mill", town: "Taraori", tonnes: 8.4, leftH: 2.2, ffa: 8.6, oil: 17.2, rate: 15600, status: "In yard" },
  { id: "B-0614", mill: "Guru Kirpa Rice & General Mills", town: "Nilokheri", tonnes: 6.2, leftH: 3.1, ffa: 8.0, oil: 16.8, rate: 15400, status: "In yard" },
  { id: "B-0615", mill: "Haryana Basmati Exports", town: "Karnal", tonnes: 9.8, leftH: 5.6, ffa: 6.4, oil: 18.1, rate: 16200, status: "In yard" },
  { id: "B-0616", mill: "Satnam Sella Mills", town: "Gharaunda", tonnes: 7.1, leftH: 7.4, ffa: 5.6, oil: 17.6, rate: 15800, status: "In yard" },
  { id: "B-0617", mill: "Shree Balaji Rice Mill", town: "Taraori", tonnes: 5.5, leftH: 9.8, ffa: 4.7, oil: 17.4, rate: 15600, status: "In yard" },
  { id: "B-0611", mill: "Kalra Agro Foods", town: "Indri", tonnes: 8.9, leftH: 1.1, ffa: 9.2, oil: 16.9, rate: 15300, status: "Stabilising" },
  { id: "B-0609", mill: "Haryana Basmati Exports", town: "Karnal", tonnes: 10.2, leftH: 0, ffa: 6.1, oil: 18.0, rate: 16200, status: "Stabilised" },
  { id: "B-0608", mill: "Mehta Rice Industries", town: "Assandh", tonnes: 4.6, leftH: 0, ffa: 10.8, oil: 16.2, rate: 15000, status: "Diverted" },
];

type Formula = { id: string; name: string; protein: number; bags: number; price: number; mix: { item: string; pct: number; rate: number }[] };
const formulas: Formula[] = [
  {
    id: "DG20",
    name: "Dhan Gold 20",
    protein: 20,
    bags: 640,
    price: 2350,
    mix: [
      { item: "De-oiled rice bran", pct: 30, rate: 1420 },
      { item: "Maize", pct: 22, rate: 2240 },
      { item: "Cotton seed cake", pct: 18, rate: 3120 },
      { item: "Mustard cake", pct: 14, rate: 2680 },
      { item: "Stabilised rice bran", pct: 10, rate: 1650 },
      { item: "Molasses", pct: 4, rate: 1100 },
      { item: "Mineral mix + salt", pct: 2, rate: 6200 },
    ],
  },
  {
    id: "DS22",
    name: "Dudh Shakti 22",
    protein: 22,
    bags: 420,
    price: 2580,
    mix: [
      { item: "De-oiled rice bran", pct: 24, rate: 1420 },
      { item: "Maize", pct: 24, rate: 2240 },
      { item: "Cotton seed cake", pct: 20, rate: 3120 },
      { item: "Mustard cake", pct: 18, rate: 2680 },
      { item: "Stabilised rice bran", pct: 8, rate: 1650 },
      { item: "Molasses", pct: 4, rate: 1100 },
      { item: "Mineral mix + salt", pct: 2, rate: 6200 },
    ],
  },
  {
    id: "BF16",
    name: "Bachhda Feed 16 (calf)",
    protein: 16,
    bags: 180,
    price: 2120,
    mix: [
      { item: "De-oiled rice bran", pct: 38, rate: 1420 },
      { item: "Maize", pct: 26, rate: 2240 },
      { item: "Mustard cake", pct: 12, rate: 2680 },
      { item: "Stabilised rice bran", pct: 14, rate: 1650 },
      { item: "Cotton seed cake", pct: 6, rate: 3120 },
      { item: "Molasses", pct: 2, rate: 1100 },
      { item: "Mineral mix + salt", pct: 2, rate: 6200 },
    ],
  },
];

type RouteRow = { id: string; name: string; van: string; driver: string; villages: number; farmers: number; bags: number; collected: number; due: number; days: number; status: "Out" | "Loading" | "Back" };
const routes: RouteRow[] = [
  { id: "R1", name: "Karnal – Nissing", van: "HR45-C-2214", driver: "Balwinder", villages: 9, farmers: 84, bags: 210, collected: 142000, due: 286000, days: 22, status: "Out" },
  { id: "R2", name: "Indri – Ladwa", van: "HR45-B-9087", driver: "Sukhdev", villages: 11, farmers: 96, bags: 240, collected: 168000, due: 412000, days: 38, status: "Out" },
  { id: "R3", name: "Assandh – Safidon", van: "HR45-D-1130", driver: "Rakesh", villages: 8, farmers: 71, bags: 180, collected: 96000, due: 524000, days: 61, status: "Out" },
  { id: "R4", name: "Gharaunda – Panipat", van: "HR06-T-4471", driver: "Mahavir", villages: 10, farmers: 88, bags: 220, collected: 0, due: 338000, days: 18, status: "Loading" },
  { id: "R5", name: "Kurukshetra – Pehowa", van: "HR07-K-6620", driver: "Jaspal", villages: 7, farmers: 81, bags: 190, collected: 174000, due: 302000, days: 27, status: "Back" },
];

const team: TeamMember[] = [
  { name: "Rajesh Garg", role: "Owner", status: "Busy", load: 86, focus: "Bran buying and Haryana Solvex price", tasks: [{ title: "Counter Haryana Solvex at ₹15,200/t", due: "12:00" }, { title: "Maize rate call", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2008" },
  { name: "Amit Garg", role: "Director, feed sales", status: "In field", load: 74, focus: "Dealer meet at Pehowa", tasks: [{ title: "Pehowa dealer meet", due: "1:00" }, { title: "Assandh route dues", due: "5:00" }], week: [1, 1, 1, 1, 1, 0], since: "2015" },
  { name: "Harpreet Singh", role: "Stabiliser in-charge", status: "On floor", load: 94, focus: "B-0611 on line, B-0612 next", tasks: [{ title: "Run B-0612 by 1 PM", due: "1:00" }, { title: "Steam trap check", due: "4:00", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Dr. Neha Sharma", role: "Lab & nutrition", status: "On floor", load: 68, focus: "FFA on 5 yard lots, DG20 protein check", tasks: [{ title: "FFA on B-0615, B-0616", due: "12:30" }, { title: "Mustard cake aflatoxin", due: "3:00" }], week: [1, 1, 1, 1, 1, 0], since: "2019" },
  { name: "Sukhdev Singh", role: "Route driver, R2", status: "In field", load: 72, focus: "Indri – Ladwa, 240 bags", tasks: [{ title: "Collect from 11 villages", due: "6:00" }], week: [1, 1, 1, 1, 1, 1], since: "2016" },
  { name: "Pooja Bansal", role: "Accounts", status: "Busy", load: 78, focus: "Route cash, farmer credit ledger", tasks: [{ title: "Tally route cash R5", due: "4:00" }, { title: "Assandh route statement", due: "today" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
];

const agents: WorkforceAgent[] = [
  { name: "Freshness Clock", role: "Tracks FFA on every raw bran lot and orders the stabiliser queue", icon: Hourglass, status: "Needs you", runsToday: 22, hoursSaved: 5, accuracy: 93, last: "2 min ago", skills: ["FFA curve", "Mill dispatch time", "Stabiliser queue"], schedule: "Every 10 min", inbox: [{ title: "B-0612 before B-0614?", detail: "B-0612 hits 10% FFA in 2 h 10 min, B-0614 in 3 h 05 min. Line takes 2 h for B-0612." }], log: ["Moved B-0612 to the head of the queue", "B-0608 crossed 10%, diverted to feed", "Asked Satnam Mills for dispatch time"] },
  { name: "Formula Mixer", role: "Re-balances feed formulas when ingredient rates move", icon: FlaskConical, status: "Running", runsToday: 4, hoursSaved: 3, accuracy: 95, last: "40 min ago", skills: ["Least cost", "Protein", "Mandi rates"], schedule: "9 AM and on rate change", log: ["Maize up ₹60, DG20 cost +₹13/qtl", "Suggested 2% more DORB in BF16", "Mustard cake aflatoxin pending"] },
  { name: "Route Collector", role: "Logs bag deliveries and farmer payments from the vans", icon: Route, status: "Running", runsToday: 18, hoursSaved: 4, accuracy: 90, last: "just now", skills: ["UPI", "Farmer ledger", "WhatsApp"], schedule: "On every van entry", log: ["R5 back with ₹1.74 L", "R3 Assandh dues at 61 days", "UPI ₹8,400 from Ram Kumar, Safidon"] },
  { name: "Bran Seller", role: "Finds buyers for stabilised bran and DORB", icon: Truck, status: "Needs you", runsToday: 3, hoursSaved: 2, accuracy: 88, last: "1 h ago", skills: ["Solvent plants", "Rates", "Truck booking"], schedule: "Daily 10 AM", inbox: [{ title: "Haryana Solvex offers ₹14,800/t for 60 t", detail: "Last 3 deals were ₹15,000–15,400. Counter at ₹15,200 with 7-day pickup." }], log: ["Got 3 quotes for stabilised bran", "Booked truck for Punjab Solvent", "DORB stock 42 t"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Bran purchase, feed sales, farmer ledgers.", synced: "6 min ago", records: "11,380 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Mill dispatch alerts, farmer orders, route cash.", synced: "just now", records: "2,640 chats", mark: "W", color: "#1f9d55" },
  { name: "UPI collections", category: "Payments", status: "Connected", detail: "Farmer payments to the route QR codes.", synced: "live", records: "312 this week", mark: "UPI", color: "#4d7c0f" },
  { name: "Weighbridge", category: "Plant", status: "Connected", detail: "Bran trucks in, feed trucks out.", synced: "live", records: "14 tickets today", mark: "WB", color: "#a16207" },
  { name: "Lab FFA meter", category: "Plant", status: "Syncing", detail: "FFA and moisture readings per lot.", synced: "8 min ago", records: "26 tests today", mark: "FFA", color: "#b45309" },
  { name: "Van GPS", category: "Logistics", status: "Available", detail: "Live route tracking for the 5 vans.", synced: "—", records: "—", mark: "GPS", color: "#2f6b8a" },
];

const decisions: Decision[] = [
  { id: "d1", kind: "Risk", title: "B-0612 crosses 10% FFA in about 2 hours", context: "8.4 t from Shree Balaji Rice Mill, Taraori. Stabiliser is busy with B-0611 for another 40 minutes.", recommendation: "Put B-0612 next, ahead of B-0614. B-0614 still has an hour of margin after that.", impact: "₹46k", from: "Freshness Clock", module: "lots", approveLabel: "Put B-0612 next" },
  { id: "d2", kind: "Reply", title: "Haryana Solvex offers ₹14,800/t for 60 t stabilised bran", context: "Our last three deals were ₹15,000 to ₹15,400. Stabilised stock is 64 t.", recommendation: "Counter at ₹15,200 with pickup within 7 days.", impact: "₹24k", from: "Bran Seller", module: "lots", approveLabel: "Send counter" },
  { id: "d3", kind: "Money", title: "Assandh – Safidon route owes ₹5.2 L at 61 days", context: "71 farmers, 18 of them over 90 days. Rakesh is on the route today.", recommendation: "Stop credit to the 18 and send Amit with Rakesh on Saturday for a collection camp.", impact: "₹5.2 L", from: "Route Collector", module: "routes", approveLabel: "Stop credit to 18" },
  { id: "d4", kind: "Approve", title: "Swap 4% cotton cake for mustard cake in Dhan Gold 20", context: "Protein stays at 20%. Cotton cake went up ₹180 this week.", recommendation: "Approve for the next 3 batches and re-check after Neha's aflatoxin test.", impact: "₹18/qtl", from: "Formula Mixer", module: "formulas", approveLabel: "Approve swap" },
  { id: "d5", kind: "People", title: "Night shift needs a second stabiliser operator", context: "Five lots arrive after 6 PM this week. Harpreet is doing 14-hour days.", recommendation: "Move Kuldeep from the pellet mill to nights for this week.", from: "Harpreet Singh", module: "stabiliser", approveLabel: "Move Kuldeep" },
];

/* ============================================================
   Helpers
   ============================================================ */

function useSeconds() {
  const [sec, setSec] = React.useState(0);
  React.useEffect(() => {
    const id = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);
  return sec;
}
function hms(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
const statusTone: Record<LotStatus, Tone> = { "In yard": "warn", Stabilising: "info", Stabilised: "ok", Diverted: "late" };

/* ============================================================
   Desk
   ============================================================ */

export default function RiceBranFeedDesk() {
  const [lots, setLots] = React.useState(seedLots);
  const yard = lots.filter((l) => l.status === "In yard");

  const config: DeskConfig = {
    slug: "rice-bran-feed",
    company: "Dhanalakshmi Feeds",
    brand: "Dhanalakshmi",
    city: "Karnal",
    state: "HR",
    icon: Wheat,
    tagline: "4 t/h bran stabiliser · 3 cattle feed formulas · 5 village routes · 420 dairy farmers",
    owner: { name: "Rajesh Garg", first: "Rajesh", initials: "RG", role: "Owner" },
    theme: {
      variant: "inbox",
      paper: "#f6f4ec",
      panel: "#fffdf7",
      sunk: "#eeeadc",
      ink: "#2a2414",
      mute: "#776d57",
      line: "#e3dbc5",
      accent: "#a16207",
      accentInk: "#fffaf0",
      soft: "#f5e9cc",
      ok: "#4d7c0f",
      warn: "#c4661f",
      late: "#b42318",
      info: "#2f6b8a",
      heading: "display",
      radius: 14,
    },
    brief: "Two bran lots are close to going rancid: run B-0612 next or it drops to feed grade. Haryana Solvex wants 60 t below our usual rate, and the Assandh route has ₹5.2 L stuck past 60 days.",
    pulse: [
      { label: "Raw bran in yard", value: `${yard.reduce((a, l) => a + l.tonnes, 0).toFixed(1)} t`, delta: "+6 t", good: false, trend: [22, 28, 31, 30, 34, 36, 37], tone: "warn", module: "lots" },
      { label: "Stabilised today", value: "19.1 t", delta: "+12%", trend: [9, 11, 12, 14, 16, 17, 19.1], tone: "ok", module: "stabiliser" },
      { label: "Feed bags out", value: "1,040", delta: "+5%", trend: [880, 910, 950, 980, 1000, 1020, 1040], module: "routes" },
      { label: "Farmer dues", value: "₹18.6 L", delta: "+₹1.1 L", good: false, trend: [15.8, 16.2, 16.9, 17.4, 17.9, 18.2, 18.6], tone: "late", module: "routes" },
    ],
    agenda: [
      { at: 7, title: "Vans load", detail: "5 routes, 1,040 bags", count: 5, tone: "neutral", module: "routes" },
      { at: 10, title: "Bran rate call", detail: "Taraori and Nilokheri mills", tone: "info", module: "lots" },
      { at: 12, title: "Haryana Solvex counter", detail: "60 t stabilised bran", tone: "accent", module: "lots" },
      { at: 13, title: "B-0612 on stabiliser", detail: "Must start before 1 PM", tone: "late", module: "stabiliser" },
      { at: 15, title: "Formula review", detail: "Cotton cake up ₹180", tone: "warn", module: "formulas" },
      { at: 18, title: "Route cash in", detail: "UPI + cash, 5 vans", tone: "ok", module: "routes" },
    ],
    activity: [
      { time: "11:42 AM", text: "B-0611 on the stabiliser, 40 min left", tone: "info" },
      { time: "11:15 AM", text: "Freshness Clock moved B-0612 to the head of the queue", tone: "warn" },
      { time: "10:50 AM", text: "R5 Kurukshetra van back with ₹1.74 L", tone: "ok" },
      { time: "10:20 AM", text: "B-0608 crossed 10.8% FFA, diverted to feed grade", tone: "late" },
      { time: "9:30 AM", text: "Haryana Solvex asked for 60 t at ₹14,800/t", tone: "info" },
      { time: "8:05 AM", text: "Satnam Sella Mills dispatched 7.1 t (B-0616)", tone: "neutral" },
    ],
    asks: [
      { q: "Which bran lot is about to go bad?", a: "Two are close:\n• B-0612, Shree Balaji Rice Mill: 8.4 t at 8.6% FFA, about 2 h 10 min to 10%.\n• B-0614, Guru Kirpa Mills: 6.2 t at 8.0%, about 3 h.\n\nThe stabiliser frees up in 40 minutes and takes about 2 hours for 8.4 t. Run B-0612 next, then B-0614. Bran that crosses 10% sells as feed grade at about ₹9,800/t instead of ₹15,300, so B-0612 alone is roughly ₹46,000.", sources: ["Freshness countdown", "Lab FFA meter"] },
      { q: "How much did we lose to rancid bran this month?", a: "3 lots, 14.2 t crossed 10% FFA before stabilising, including B-0608 today. At the gap of about ₹5,500/t between stabilised and feed-grade, that's ₹78,000.\n\nAll three arrived after 6 PM. A second night operator would have saved two of them.", sources: ["Lot register", "Stabiliser log"] },
      { q: "Should I take Haryana Solvex's ₹14,800?", a: "Counter first. Your last three stabilised bran deals were ₹15,000, ₹15,400 and ₹15,200. You have 64 t stabilised and the next 5 days add about 90 t, so you aren't pressed to sell. At ₹15,200, 60 t is ₹24,000 more than their offer.", sources: ["Bran Seller", "Sales register"] },
      { q: "Which route has the most money stuck?", a: "Assandh – Safidon (R3): ₹5.24 L across 71 farmers, average 61 days, and only ₹96,000 collected today. 18 farmers there are past 90 days.\n\nAll 5 routes together owe ₹18.6 L.", sources: ["Route ledger", "Tally"] },
      { q: "What does a quintal of Dhan Gold 20 cost us?", a: "₹2,189 in ingredients at today's mandi rates. It sells to dealers at ₹2,350 a quintal, so the margin is about ₹160.\n\nMaize went up ₹60 this week, which added ₹13. Swapping 4% cotton cake for mustard cake saves about ₹18 a quintal with protein still at 20%, and on 640 bags a day that is close to ₹5,800 a day.", sources: ["Feed formulas", "Mandi rates"] },
    ],
    run: {
      label: "Runs every 10 minutes. You can also run it now.",
      title: "Freshness Clock",
      steps: [
        { text: "Read FFA for 6 lots in the yard and on the line", result: "2 lots under 3 hours to 10%" },
        { text: "Check mill dispatch times on WhatsApp", result: "Satnam lot left at 8:05 AM" },
        { text: "Plan the stabiliser queue by time left", result: "B-0612 → B-0614 → B-0615 → B-0616" },
        { text: "Price what is at risk", result: "₹46k on B-0612, ₹34k on B-0614" },
        { text: "Draft the shift note for Harpreet", result: "Queue sent on WhatsApp" },
      ],
      outcome: "Run B-0612 the moment B-0611 finishes, then B-0614. Both stay under 10% FFA. B-0615 and B-0616 have time; nothing else is at risk before 8 PM.",
      actions: ["Put B-0612 next", "Send queue to Harpreet", "Ask mills for evening dispatch times"],
    },
    decisions,
    signature: { title: "Freshness countdown", sub: "Every raw bran lot racing the 10% FFA line. The ring is time left; red lots go on the stabiliser first.", module: "lots", render: () => <FreshnessBoard lots={lots} setLots={setLots} compact /> },
    homeExtras: () => <HomeExtras />,
  };

  const modules: DeskModule[] = [
    { id: "lots", label: "Bran lots", group: "Bran", count: yard.length, title: "Freshness countdown", blurb: "Every raw bran lot on its rancidity clock, from mill gate to stabiliser", icon: Hourglass, notes: ["Each tile is a lot. The ring empties as the lot heads to 10% FFA, about 12 hours after milling.", "Click a lot to start it on the stabiliser, divert it to feed or sell it raw.", "The clock ticks live; lots under 3 hours turn red."], render: () => <FreshnessBoard lots={lots} setLots={setLots} /> },
    { id: "stabiliser", label: "Stabiliser runs", group: "Bran", count: 1, title: "Stabiliser runs", blurb: "Today's runs on the 4 t/h line, steam, temperature and the queue", icon: Flame, render: () => <StabiliserTab lots={lots} /> },
    { id: "formulas", label: "Feed formulas", group: "Feed", count: 1, title: "Feed formulas", blurb: "What goes into each feed, what it costs today and the protein it delivers", icon: FlaskConical, render: () => <FormulasTab /> },
    { id: "routes", label: "Village routes", group: "Feed", count: routes.filter((r) => r.days > 45).length, title: "Village routes", blurb: "Five vans, 45 villages and 420 dairy farmers: bags, cash and credit", icon: Route, render: () => <RoutesTab /> },
    { id: "team", label: "People", group: "Company", title: "People", blurb: "Stabiliser, lab, routes and accounts", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", group: "Company", title: "Agents", blurb: "Four AI agents on freshness, formulas, routes and bran sales", icon: Timer, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", group: "Company", title: "Connections", blurb: "Tally, WhatsApp, UPI, weighbridge and the FFA meter", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- 01 Freshness countdown ---------------- */

function FreshnessBoard({ lots, setLots, compact }: { lots: Lot[]; setLots: React.Dispatch<React.SetStateAction<Lot[]>>; compact?: boolean }) {
  const desk = useDesk();
  const sec = useSeconds();
  const [open, setOpen] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<"Racing" | "All">("Racing");
  const lot = lots.find((l) => l.id === open) ?? null;
  const left = (l: Lot) => (l.status === "In yard" || l.status === "Stabilising" ? Math.max(0, l.leftH * 3600 - sec * (l.status === "Stabilising" ? 0 : 1)) : 0);
  const shown = [...lots].filter((l) => filter === "All" || l.status === "In yard" || l.status === "Stabilising").sort((a, b) => (a.status === "Stabilising" ? -1 : b.status === "Stabilising" ? 1 : 0) || left(a) - left(b));

  function act(l: Lot, status: LotStatus, msg: string, tone: Tone) {
    setLots((cur) => cur.map((x) => (x.id === l.id ? { ...x, status } : x)));
    toast.success(msg);
    desk.log(msg, tone);
    setOpen(null);
  }

  const atRisk = lots.filter((l) => l.status === "In yard" && l.leftH < 3.5);

  return (
    <div className="space-y-5">
      {!compact && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Lots racing the clock" value={lots.filter((l) => l.status === "In yard").length} hint={`${lots.filter((l) => l.status === "In yard").reduce((a, l) => a + l.tonnes, 0).toFixed(1)} t raw bran`} icon={Hourglass} tone="warn" />
          <Stat label="Under 3½ hours" value={atRisk.length} hint={atRisk.map((l) => l.id).join(", ") || "none"} icon={AlertTriangle} tone="late" />
          <Stat label="At risk if late" value={inr(atRisk.reduce((a, l) => a + l.tonnes * 5500, 0), { compact: true })} hint="stabilised vs feed grade" icon={IndianRupee} />
          <Stat label="Lost to rancid this month" value="14.2 t" delta="+4.6 t" deltaGood={false} hint="₹78k" icon={Flame} tone="late" />
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented size="sm" options={["Racing", "All"] as const} value={filter} onChange={setFilter} />
        <span className="text-[12px] text-d-mute">10% FFA line · about {WINDOW_H} h from milling</span>
      </div>
      <div className={compact ? "grid gap-3 sm:grid-cols-2 xl:grid-cols-3" : "grid gap-4 sm:grid-cols-2 xl:grid-cols-4"}>
        {shown.map((l, i) => {
          const s = left(l);
          const frac = Math.min(1, s / (WINDOW_H * 3600));
          const tone: Tone = l.status === "Stabilising" ? "info" : l.status === "Stabilised" ? "ok" : l.status === "Diverted" ? "late" : s < 3 * 3600 ? "late" : s < 6 * 3600 ? "warn" : "ok";
          const color = `var(--d-${tone})`;
          return (
            <button key={l.id} type="button" onClick={() => setOpen(l.id)} className="desk-card desk-rise flex items-center gap-3 p-3 text-left transition-transform hover:-translate-y-0.5" style={{ animationDelay: `${i * 40}ms` }}>
              <div className="relative h-[74px] w-[74px] shrink-0">
                <svg viewBox="0 0 74 74" className="-rotate-90">
                  <circle cx="37" cy="37" r="31" fill="none" stroke="var(--d-sunk)" strokeWidth="7" />
                  <circle cx="37" cy="37" r="31" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${frac * 194.8} 194.8`} style={{ transition: "stroke-dasharray 900ms linear" }} />
                </svg>
                <span className="tnum absolute inset-0 flex flex-col items-center justify-center font-mono text-[11.5px] font-semibold leading-tight">
                  {l.status === "In yard" ? hms(s) : l.status === "Stabilising" ? "on line" : l.status === "Stabilised" ? "safe" : "feed"}
                  <span className="text-[9.5px] font-normal text-d-mute">{l.ffa}% FFA</span>
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[12px] font-semibold">{l.id}</span>
                  <Pill tone={statusTone[l.status]}>{l.status}</Pill>
                </p>
                <p className="mt-0.5 truncate text-[13px] font-medium">{l.mill}</p>
                <p className="text-[11.5px] text-d-mute">
                  {l.town} · {l.tonnes} t · oil {l.oil}%
                </p>
                {l.status === "In yard" && (
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-d-sunk">
                    <div className="h-full rounded-full" style={{ width: `${Math.min(100, (l.ffa / 10) * 100)}%`, background: color }} />
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
      <Sheet
        open={!!lot}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={lot ? `${lot.id} · ${lot.town}` : ""}
        title={lot?.mill ?? ""}
        sub={lot ? `${lot.tonnes} t raw bran · bought at ${inr(lot.rate)}/t` : ""}
        footer={
          lot &&
          lot.status === "In yard" && (
            <>
              <Btn onClick={() => act(lot, "Diverted", `${lot.id} diverted to feed grade`, "warn")}>Divert to feed</Btn>
              <Btn variant="solid" icon={Flame} onClick={() => act(lot, "Stabilising", `${lot.id} sent to the stabiliser`, "ok")}>
                Stabilise now
              </Btn>
            </>
          )
        }
      >
        {lot && (
          <div className="space-y-5">
            <div className="rounded-[14px] border border-d-line bg-d-sunk p-4">
              <p className="text-[12px] text-d-mute">Time to 10% FFA</p>
              <p className="desk-h tnum text-[34px] font-semibold">{lot.status === "In yard" ? hms(left(lot)) : lot.status}</p>
              <Meter value={lot.ffa} max={10} tone={lot.ffa > 8 ? "late" : lot.ffa > 6 ? "warn" : "ok"} />
              <p className="mt-1 text-[12px] text-d-mute">FFA now {lot.ffa}%. Rises about 0.5 point an hour in this weather.</p>
            </div>
            <KV items={[{ k: "Oil content", v: `${lot.oil}%` }, { k: "Value if stabilised", v: inr(lot.tonnes * 15300) }, { k: "Value as feed grade", v: inr(lot.tonnes * 9800) }, { k: "Stabiliser time", v: `${(lot.tonnes / 4.2).toFixed(1)} h` }]} />
            <Btn icon={MessageCircle} onClick={() => { toast.success("Message sent to mill", { description: "Asked to dispatch within 2 hours of milling next time" }); desk.log(`Freshness note sent to ${lot.mill}`); }}>
              Ask mill to dispatch sooner
            </Btn>
          </div>
        )}
      </Sheet>
    </div>
  );
}

function HomeExtras() {
  const desk = useDesk();
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel icon={Beef} title="Feed out today" sub="Bags by formula, all routes" action={<Btn size="sm" onClick={() => desk.goTab("routes")}>Routes</Btn>}>
        <Donut center="1,040" sub="bags" segments={[{ label: "Dhan Gold 20", value: 520, tone: "accent" }, { label: "Dudh Shakti 22", value: 360, tone: "ok" }, { label: "Bachhda Feed 16", value: 160, tone: "info" }]} />
      </Panel>
      <Panel icon={Truck} title="Route cash today" sub="UPI and cash logged by the vans">
        <HBars format={(v) => inr(v, { compact: true })} data={routes.map((r) => ({ label: r.name, value: r.collected, tone: r.collected === 0 ? "neutral" : "ok" }))} />
      </Panel>
    </div>
  );
}

/* ---------------- 02 Stabiliser ---------------- */

function StabiliserTab({ lots }: { lots: Lot[] }) {
  const desk = useDesk();
  const temp = useDrift(128, 0.6, 2000);
  const rate = useDrift(4.2, 0.05, 2400);
  const queue = lots.filter((l) => l.status === "In yard").sort((a, b) => a.leftH - b.leftH);
  const starts = queue.reduce<number[]>((acc, l, i) => [...acc, i === 0 ? 12.3 : acc[i - 1] + queue[i - 1].tonnes / 4.2 + 0.2], []);
  const rows: GanttRow[] = [
    { id: "B-0609", title: "B-0609 · 10.2 t", sub: "Haryana Basmati", bars: [{ from: 6.5, to: 9, tone: "ok", label: "done" }] },
    { id: "B-0610", title: "B-0610 · 7.6 t", sub: "Satnam Sella", bars: [{ from: 9.2, to: 11, tone: "ok", label: "done" }] },
    { id: "B-0611", title: "B-0611 · 8.9 t", sub: "Kalra Agro", bars: [{ from: 11.2, to: 12.3, tone: "info", label: "on line" }] },
    ...queue.map((l, i) => {
      const from = starts[i];
      const deadline = 11.6 + l.leftH;
      return { id: l.id, title: `${l.id} · ${l.tonnes} t`, sub: l.mill, bars: [{ from, to: from + l.tonnes / 4.2, tone: (from + l.tonnes / 4.2 > deadline ? "late" : "accent") as Tone, dashed: true, label: "queued" }], points: [{ at: Math.min(24, deadline), state: "key" as const, label: "10% FFA" }] };
    }),
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Stabilised today" value="19.1 t" delta="+12%" icon={Flame} tone="ok" />
        <Stat label="Line rate" value={`${rate.toFixed(2)} t/h`} hint="rated 4.5" icon={Timer} />
        <Stat label="Bran temperature" value={`${temp.toFixed(0)}°C`} hint="target 125–135°C" icon={FlaskConical} tone={temp > 135 ? "late" : "ok"} />
        <Stat label="FFA after stabilising" value="5.9%" hint="stays flat for 30+ days" icon={Hourglass} tone="ok" />
      </div>
      <Panel live title="Today on the stabiliser" sub="Queued lots are ordered by time left. The diamond is when each lot crosses 10% FFA.">
        <Gantt
          rows={rows}
          days={24}
          labelWidth={200}
          ticks={[6, 9, 12, 15, 18, 21].map((h) => ({ at: h, label: `${h > 12 ? h - 12 : h}${h >= 12 ? " PM" : " AM"}` }))}
          today={{ at: 11.6, label: "Now" }}
          onRow={(r) => toast(r.title, { description: r.sub })}
        />
      </Panel>
      <Panel title="Steam and power" sub="Last 8 hours">
        <Bars height={150} format={(v) => `${v} kg`} data={["6", "7", "8", "9", "10", "11", "12", "1"].map((h, i) => ({ label: h, value: [320, 340, 355, 330, 362, 350, 348, 0][i], tone: i === 4 ? "warn" : "accent" }))} />
        <div className="mt-4 flex flex-wrap gap-2">
          <Btn size="sm" variant="soft" onClick={() => { toast.success("Steam pressure raised to 6 bar"); desk.log("Stabiliser steam raised to 6 bar"); }}>
            Raise steam to 6 bar
          </Btn>
          <Btn size="sm" onClick={() => { toast.success("Queue sent to Harpreet on WhatsApp"); desk.log("Stabiliser queue shared with Harpreet"); }}>
            Send queue to Harpreet
          </Btn>
        </div>
      </Panel>
    </div>
  );
}

/* ---------------- 03 Feed formulas ---------------- */

function FormulasTab() {
  const desk = useDesk();
  const [id, setId] = React.useState("DG20");
  const [mixes, setMixes] = React.useState<Record<string, Formula["mix"]>>(() => Object.fromEntries(formulas.map((f) => [f.id, f.mix])));
  const f = formulas.find((x) => x.id === id)!;
  const mix = mixes[id];
  const total = mix.reduce((a, m) => a + m.pct, 0);
  const cost = Math.round(mix.reduce((a, m) => a + (m.pct / 100) * m.rate, 0));
  const protein = (f.protein + (mix[0].pct - f.mix[0].pct) * -0.05 + (mix[2].pct - f.mix[2].pct) * 0.12).toFixed(1);

  function nudge(item: string, d: number) {
    setMixes((cur) => ({ ...cur, [id]: cur[id].map((m) => (m.item === item ? { ...m, pct: Math.max(0, m.pct + d) } : m)) }));
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Cost per quintal" value={inr(cost)} hint={`sells at ${inr(f.price)}`} icon={IndianRupee} />
        <Stat label="Margin per quintal" value={inr(f.price - cost)} tone={f.price - cost > 180 ? "ok" : "warn"} icon={Beef} />
        <Stat label="Protein" value={`${protein}%`} hint={`label says ${f.protein}%`} icon={FlaskConical} tone={Number(protein) >= f.protein ? "ok" : "late"} />
        <Stat label="Mix total" value={`${total}%`} hint={total === 100 ? "balanced" : "must be 100%"} icon={Wheat} tone={total === 100 ? "ok" : "late"} />
      </div>
      <Panel
        title={f.name}
        sub={`${f.bags} bags a day · rates from Karnal mandi this morning`}
        action={<Segmented size="sm" options={formulas.map((x) => ({ value: x.id, label: x.id }))} value={id} onChange={setId} />}
      >
        <ul className="divide-y divide-d-line">
          {mix.map((m) => (
            <li key={m.item} className="flex flex-wrap items-center gap-3 py-2.5">
              <span className="min-w-[180px] flex-1 text-[13.5px] font-medium">{m.item}</span>
              <span className="font-mono text-[12px] text-d-mute">{inr(m.rate)}/qtl</span>
              <div className="w-[140px]">
                <Meter value={m.pct} max={40} />
              </div>
              <span className="inline-flex items-center gap-1">
                <button type="button" aria-label={`Less ${m.item}`} onClick={() => nudge(m.item, -1)} className="rounded-md border border-d-line p-1 hover:bg-d-sunk">
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="tnum w-10 text-center font-mono text-[13px] font-semibold">{m.pct}%</span>
                <button type="button" aria-label={`More ${m.item}`} onClick={() => nudge(m.item, 1)} className="rounded-md border border-d-line p-1 hover:bg-d-sunk">
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          <Btn
            variant="solid"
            disabled={total !== 100}
            onClick={() => {
              toast.success(`${f.name} saved for the next batch`, { description: `${inr(cost)}/qtl · protein ${protein}%` });
              desk.log(`${f.name} formula updated: cost ${inr(cost)}/qtl`, "ok");
            }}
          >
            Save for next batch
          </Btn>
          <Btn onClick={() => setMixes((cur) => ({ ...cur, [id]: f.mix }))}>Reset</Btn>
        </div>
      </Panel>
      <Panel title="Ingredient rates" sub="Rupees per quintal, last 6 weeks">
        <Bars height={160} format={(v) => inr(v)} data={["Maize", "Cotton cake", "Mustard cake", "DORB", "Stab. bran", "Molasses"].map((label, i) => ({ label, value: [2240, 3120, 2680, 1420, 1650, 1100][i], tone: i === 1 ? "late" : i === 0 ? "warn" : "accent" }))} />
      </Panel>
    </div>
  );
}

/* ---------------- 04 Village routes ---------------- */

function RoutesTab() {
  const desk = useDesk();
  const [open, setOpen] = React.useState<RouteRow | null>(null);
  const total = routes.reduce((a, r) => a + r.due, 0);
  const buckets = [
    { label: "0-30 days", value: 1040000, tone: "ok" as const },
    { label: "31-60 days", value: 420000, tone: "info" as const },
    { label: "61-90 days", value: 248000, tone: "warn" as const },
    { label: "90+ days", value: 152000, tone: "late" as const },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Bags out today" value={routes.reduce((a, r) => a + r.bags, 0).toLocaleString("en-IN")} icon={Truck} />
        <Stat label="Collected today" value={inr(routes.reduce((a, r) => a + r.collected, 0), { compact: true })} hint="UPI + cash" icon={IndianRupee} tone="ok" />
        <Stat label="Farmer dues" value={inr(total, { compact: true })} delta="+₹1.1 L" deltaGood={false} icon={Users} tone="warn" />
        <Stat label="Farmers served" value={routes.reduce((a, r) => a + r.farmers, 0)} hint="45 villages" icon={Beef} />
      </div>
      <Panel title="Routes today" sub="Click a route for its farmers and cash">
        <DataTable
          rows={routes}
          rowKey={(r) => r.id}
          onRow={setOpen}
          columns={[
            { key: "n", label: "Route", render: (r) => <span className="font-medium">{r.name}</span>, sort: (r) => r.name },
            { key: "v", label: "Van", render: (r) => <span className="font-mono text-[12px] text-d-mute">{r.van}</span>, wide: true },
            { key: "d", label: "Driver", render: (r) => r.driver, wide: true },
            { key: "b", label: "Bags", align: "right", render: (r) => <span className="tnum font-mono">{r.bags}</span>, sort: (r) => r.bags },
            { key: "c", label: "Collected", align: "right", render: (r) => <span className="tnum font-mono">{inr(r.collected, { compact: true })}</span>, sort: (r) => r.collected },
            { key: "due", label: "Dues", align: "right", render: (r) => <span className="tnum font-mono" style={{ color: r.days > 45 ? "var(--d-late)" : undefined }}>{inr(r.due, { compact: true })}</span>, sort: (r) => r.due },
            { key: "s", label: "Van", render: (r) => <Pill tone={r.status === "Out" ? "info" : r.status === "Back" ? "ok" : "warn"}>{r.status}</Pill> },
          ]}
        />
      </Panel>
      <Panel title="Farmer credit ageing" sub="All routes, from the farmer ledger">
        <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.id} · ${open.van}` : ""}
        title={open?.name ?? ""}
        sub={open ? `${open.driver} · ${open.villages} villages · ${open.farmers} farmers` : ""}
        footer={
          open && (
            <>
              <Btn icon={MessageCircle} onClick={() => { toast.success(`Payment reminders sent to ${open.name} farmers`); desk.log(`Reminders sent on route ${open.id}`); }}>
                Remind farmers
              </Btn>
              <Btn variant="solid" onClick={() => { toast.success("Collection camp booked for Saturday", { description: open.name }); desk.log(`Collection camp booked on ${open.name}`, "info"); setOpen(null); }}>
                Book collection camp
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-5">
            <KV items={[{ k: "Bags today", v: open.bags }, { k: "Collected", v: inr(open.collected) }, { k: "Dues", v: inr(open.due) }, { k: "Average age", v: `${open.days} days` }]} />
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Biggest balances</p>
              <ul className="space-y-1.5 text-[13px]">
                {["Ram Kumar", "Jagdish Saini", "Surender Malik", "Balbir Singh"].map((n, i) => (
                  <li key={n} className="flex items-center justify-between rounded-[10px] border border-d-line px-3 py-2">
                    {n}
                    <span className="font-mono text-[12px]">{inr([38400, 31200, 26800, 22100][i])}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
