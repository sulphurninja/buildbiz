"use client";

import * as React from "react";
import { toast } from "sonner";
import { cn } from "cn";
import {
  AlertTriangle,
  Bot,
  CheckCheck,
  Droplets,
  FlaskConical,
  IndianRupee,
  MessageCircle,
  PackageCheck,
  Phone,
  Plus,
  Receipt,
  Recycle,
  Truck,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Bars } from "../charts";
import { AgingBar, Board, Checklist, DataTable } from "../data";
import { AgentsModule, PeopleModule } from "../common";
import { Btn, Field, inputClass, inr, KV, Meter, Modal, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Ganga Jal Aqua, Varanasi. Fictional packaged drinking water plant.
   9,600 returnable 20-litre jars in circulation. Deposit ₹150 a jar.
   ============================================================ */

const DEPOSIT = 150;
const JAR_RATE = 35;

type Station = { id: string; label: string; jars: number; tone: Tone; note: string };
const seedStations: Station[] = [
  { id: "filled", label: "Filled at plant", jars: 1140, tone: "info", note: "Sealed, capped, batch-coded" },
  { id: "trucks", label: "On vans", jars: 1860, tone: "accent", note: "6 routes out since 6 AM" },
  { id: "customers", label: "With customers", jars: 5420, tone: "ok", note: "Homes, offices, dealers" },
  { id: "empties", label: "Empties coming back", jars: 680, tone: "warn", note: "Loaded on return trips" },
  { id: "wash", label: "Wash & sanitise", jars: 340, tone: "neutral", note: "Rinse, brush, ozone" },
];
const MISSING = 160;

type Stop = { name: string; kind: "Home" | "Office" | "Dealer" | "Hotel" | "Coaching"; jars: number; back: number; deposit: number; due: number; phone: string };
type RouteRow = { id: string; name: string; van: string; driver: string; out: number; back: number; stops: number; done: number; cash: number; upi: number; held: number; missing: number; list: Stop[] };

const seedRoutes: RouteRow[] = [
  { id: "R1", name: "Lanka – BHU", van: "UP65 KT 4417", driver: "Ramu Yadav", out: 380, back: 214, stops: 64, done: 41, cash: 4200, upi: 6930, held: 46, missing: 22, list: [
    { name: "Sharda Coaching, Lanka", kind: "Coaching", jars: 24, back: 20, deposit: 3600, due: 2520, phone: "94150 21884" },
    { name: "BHU Hostel canteen (Birla A)", kind: "Office", jars: 40, back: 34, deposit: 6000, due: 8400, phone: "70072 11930" },
    { name: "Gupta General Store", kind: "Dealer", jars: 60, back: 48, deposit: 9000, due: 14700, phone: "93353 40126" },
    { name: "Dr. Mishra's clinic", kind: "Office", jars: 6, back: 6, deposit: 900, due: 0, phone: "98390 66012" },
  ] },
  { id: "R2", name: "Sigra – Mahmoorganj", van: "UP65 LT 2290", driver: "Sonu Patel", out: 340, back: 188, stops: 58, done: 36, cash: 3800, upi: 5600, held: 38, missing: 31, list: [
    { name: "Hotel Kashi Inn", kind: "Hotel", jars: 30, back: 22, deposit: 4500, due: 6300, phone: "95329 44071" },
    { name: "Sigra Mobile Market (8 shops)", kind: "Office", jars: 16, back: 11, deposit: 2400, due: 1680, phone: "94508 10345" },
    { name: "Shree Ram Traders", kind: "Dealer", jars: 80, back: 52, deposit: 12000, due: 21400, phone: "99359 70218" },
  ] },
  { id: "R3", name: "Cantt – Nadesar", van: "UP65 MT 0815", driver: "Arif Khan", out: 300, back: 176, stops: 44, done: 30, cash: 2600, upi: 7140, held: 34, missing: 12, list: [
    { name: "Taj-side guest houses (5)", kind: "Hotel", jars: 45, back: 40, deposit: 6750, due: 4725, phone: "70800 33914" },
    { name: "Cantt railway parcel office", kind: "Office", jars: 12, back: 12, deposit: 1800, due: 0, phone: "94152 50617" },
    { name: "Nadesar Kirana Kendra", kind: "Dealer", jars: 50, back: 41, deposit: 7500, due: 9800, phone: "98071 28843" },
  ] },
  { id: "R4", name: "Godowlia – Dashashwamedh", van: "UP65 KT 7730", driver: "Pappu Nishad", out: 420, back: 196, stops: 86, done: 49, cash: 6900, upi: 5120, held: 52, missing: 48, list: [
    { name: "Ghat-side guest houses (11)", kind: "Hotel", jars: 66, back: 41, deposit: 9900, due: 11550, phone: "94151 88206" },
    { name: "Annapurna Bhojnalaya", kind: "Hotel", jars: 18, back: 14, deposit: 2700, due: 3150, phone: "93357 14829" },
    { name: "Vishwanath Gali dealers (4)", kind: "Dealer", jars: 90, back: 57, deposit: 13500, due: 26800, phone: "99184 40552" },
  ] },
  { id: "R5", name: "Sarnath – Pandeypur", van: "UP65 LT 6602", driver: "Dinesh Rajbhar", out: 260, back: 152, stops: 38, done: 27, cash: 2100, upi: 4410, held: 29, missing: 19, list: [
    { name: "Sarnath monastery kitchen", kind: "Office", jars: 20, back: 20, deposit: 3000, due: 0, phone: "70073 60018" },
    { name: "Pandeypur Agency", kind: "Dealer", jars: 70, back: 46, deposit: 10500, due: 17300, phone: "94153 27771" },
  ] },
  { id: "R6", name: "Ramnagar", van: "UP65 MT 3148", driver: "Lalji Prasad", out: 160, back: 61, stops: 22, done: 11, cash: 1300, upi: 1890, held: 18, missing: 28, list: [
    { name: "Ramnagar Fort canteen", kind: "Office", jars: 14, back: 9, deposit: 2100, due: 2940, phone: "95322 08143" },
    { name: "Maa Durga Water Point", kind: "Dealer", jars: 55, back: 22, deposit: 8250, due: 18900, phone: "98389 51276" },
  ] },
];

type Batch = { id: string; time: string; line: string; jars: number; tds: number; ph: number; ozone: number; micro: "Pass" | "Pending" | "Hold" };
const seedBatches: Batch[] = [
  { id: "GJ-1218-01", time: "5:40 AM", line: "Line A", jars: 420, tds: 62, ph: 7.2, ozone: 0.24, micro: "Pass" },
  { id: "GJ-1218-02", time: "7:10 AM", line: "Line B", jars: 400, tds: 58, ph: 7.1, ozone: 0.22, micro: "Pass" },
  { id: "GJ-1218-03", time: "8:35 AM", line: "Line A", jars: 440, tds: 64, ph: 7.3, ozone: 0.21, micro: "Pass" },
  { id: "GJ-1218-04", time: "10:05 AM", line: "Line B", jars: 410, tds: 71, ph: 7.4, ozone: 0.18, micro: "Pending" },
  { id: "GJ-1218-05", time: "11:30 AM", line: "Line A", jars: 380, tds: 66, ph: 7.2, ozone: 0.23, micro: "Pending" },
  { id: "GJ-1217-09", time: "Yesterday 6:15 PM", line: "Line B", jars: 360, tds: 92, ph: 7.6, ozone: 0.12, micro: "Hold" },
];

const seedTests = [
  { id: "t1", label: "Raw water TDS and hardness (bore 2)", sub: "Logged 5:15 AM · TDS 610", done: true },
  { id: "t2", label: "RO permeate TDS every 2 hours", sub: "4 of 6 readings done", done: false },
  { id: "t3", label: "Ozone residual at filling head", sub: "Line B dipped to 0.12 ppm last night", done: false },
  { id: "t4", label: "Coliform plate set, batches 04 and 05", sub: "Reads at 9 AM tomorrow", done: true },
  { id: "t5", label: "Jar wash: caustic strength check", sub: "Due at 2 PM", done: false },
  { id: "t6", label: "BIS daily register signed by chemist", sub: "Neha signs at day close", done: false },
];

type Order = { id: string; who: string; jars: number; area: string; from: "WhatsApp" | "Call" | "Dealer"; stage: "new" | "assigned" | "out" | "delivered" };
const seedOrders: Order[] = [
  { id: "O-881", who: "Kashi Vidyapeeth admin block", jars: 18, area: "Sigra", from: "WhatsApp", stage: "new" },
  { id: "O-882", who: "Mrs. Tiwari, Durgakund", jars: 2, area: "Lanka", from: "WhatsApp", stage: "new" },
  { id: "O-883", who: "Banaras Silk Emporium", jars: 6, area: "Godowlia", from: "Call", stage: "new" },
  { id: "O-878", who: "Shree Ram Traders", jars: 60, area: "Sigra", from: "Dealer", stage: "assigned" },
  { id: "O-879", who: "Hotel Ganges View", jars: 24, area: "Dashashwamedh", from: "Call", stage: "out" },
  { id: "O-880", who: "Sunbeam School staff room", jars: 8, area: "Lanka", from: "WhatsApp", stage: "out" },
  { id: "O-874", who: "Cantt parcel office", jars: 12, area: "Cantt", from: "Call", stage: "delivered" },
];

type Dealer = { name: string; area: string; due: number; days: number; deposit: number; jarsOut: number; promise?: string };
const dealers: Dealer[] = [
  { name: "Vishwanath Gali dealers (4)", area: "Godowlia", due: 26800, days: 38, deposit: 13500, jarsOut: 90 },
  { name: "Shree Ram Traders", area: "Sigra", due: 21400, days: 24, deposit: 12000, jarsOut: 80, promise: "Monday, UPI" },
  { name: "Maa Durga Water Point", area: "Ramnagar", due: 18900, days: 52, deposit: 8250, jarsOut: 55 },
  { name: "Pandeypur Agency", area: "Sarnath", due: 17300, days: 19, deposit: 10500, jarsOut: 70 },
  { name: "Gupta General Store", area: "Lanka", due: 14700, days: 12, deposit: 9000, jarsOut: 60 },
  { name: "Ghat-side guest houses (11)", area: "Dashashwamedh", due: 11550, days: 33, deposit: 9900, jarsOut: 66, promise: "Saturday cash" },
  { name: "Nadesar Kirana Kendra", area: "Cantt", due: 9800, days: 9, deposit: 7500, jarsOut: 50 },
  { name: "BHU Hostel canteen (Birla A)", area: "Lanka", due: 8400, days: 61, deposit: 6000, jarsOut: 40 },
];

const team: TeamMember[] = [
  { name: "Alok Jaiswal", role: "Owner", status: "Busy", load: 88, focus: "Batch 09 hold and the Ramnagar missing jars", tasks: [{ title: "Decide on batch GJ-1217-09", due: "11:00" }, { title: "Call Maa Durga Water Point", due: "3:00" }, { title: "BIS surveillance visit prep", due: "Mon" }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Neha Srivastava", role: "Chemist, BIS register", status: "On floor", load: 80, focus: "Ozone on Line B; coliform plates", tasks: [{ title: "Recheck Line B ozone generator", due: "12:00" }, { title: "Sign BIS daily register", due: "7:00" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Raju Gupta", role: "Plant supervisor", status: "On floor", load: 76, focus: "Two filling lines, wash bay", tasks: [{ title: "Caustic check at wash bay", due: "2:00" }, { title: "Cap stock count", due: "5:00" }], week: [1, 1, 1, 1, 1, 0], since: "2015" },
  { name: "Ramu Yadav", role: "Driver, Lanka route", status: "In field", load: 70, focus: "41 of 64 stops", tasks: [{ title: "Collect 6 empties from BHU canteen", due: "1:00" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Pappu Nishad", role: "Driver, ghats route", status: "In field", load: 92, focus: "Narrow lanes, 86 stops, most missing jars", tasks: [{ title: "Count jars at 11 guest houses", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2017" },
  { name: "Shabnam Ansari", role: "Accounts and orders", status: "On floor", load: 74, focus: "Dealer dues and WhatsApp orders", tasks: [{ title: "Reply to 3 new orders", due: "now" }, { title: "Dealer statements", due: "6:00" }], week: [1, 1, 1, 1, 1, 0], since: "2020" },
];

const agents: WorkforceAgent[] = [
  { name: "Jar Counter", role: "Balances jars out against empties back, route by route", icon: Recycle, status: "Needs you", runsToday: 9, hoursSaved: 4, accuracy: 95, last: "6 min ago", skills: ["Route sheets", "Deposits", "WhatsApp"], schedule: "Every hour while vans are out", inbox: [{ title: "Charge deposit on 28 jars at Ramnagar?", detail: "Maa Durga Water Point has 33 jars out, 28 of them over 30 days. ₹4,200 against their ₹8,250 deposit." }], log: ["160 jars missing over 30 days, 48 on the ghats route", "Lanka route 214 of 380 back", "Sent jar counts to 6 drivers"] },
  { name: "Order Taker", role: "Turns WhatsApp messages into delivery orders", icon: MessageCircle, status: "Running", runsToday: 34, hoursSaved: 3, accuracy: 93, last: "just now", skills: ["WhatsApp", "Area match", "Routes"], schedule: "On every message", log: ["Kashi Vidyapeeth wants 18 jars by 2 PM", "Mrs. Tiwari: 2 jars, Durgakund", "Matched 31 orders to routes today"] },
  { name: "Quality Logger", role: "Logs TDS, pH and ozone from the plant meters", icon: FlaskConical, status: "Needs you", runsToday: 12, hoursSaved: 2, accuracy: 98, last: "20 min ago", skills: ["Meters", "BIS register", "Alerts"], schedule: "Every 30 minutes", inbox: [{ title: "Batch GJ-1217-09 on hold", detail: "Ozone 0.12 ppm, below 0.2. 360 jars. Re-sanitise or destroy?" }], log: ["Line B ozone low last night", "Batch 04 TDS 71, inside limit", "4 of 6 RO readings logged"] },
  { name: "Dues Reminder", role: "Sends dealers polite weekly statements", icon: IndianRupee, status: "Idle", runsToday: 1, hoursSaved: 2.5, accuracy: 91, last: "Mon 6 PM", skills: ["Ledger", "UPI links", "WhatsApp"], schedule: "Monday and Thursday 6 PM", log: ["8 dealer statements sent Monday", "Shree Ram Traders promised Monday", "BHU canteen at 61 days, escalated"] },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "water-plant",
  company: "Ganga Jal Aqua",
  brand: "Ganga Jal",
  city: "Varanasi",
  state: "UP",
  icon: Droplets,
  tagline: "9,600 jars in circulation · 6 delivery routes · 2 filling lines · 24 people",
  owner: { name: "Alok Jaiswal", first: "Alok", initials: "AJ", role: "Owner" },
  theme: {
    variant: "atelier",
    paper: "#f2f8fb",
    panel: "#ffffff",
    sunk: "#e6f1f7",
    ink: "#0f2a3a",
    mute: "#5d7585",
    line: "#d8e7ef",
    accent: "#0284c7",
    accentInk: "#ffffff",
    soft: "#e0f2fe",
    ok: "#16a34a",
    warn: "#c88a12",
    late: "#c2412f",
    info: "#0e7490",
    heading: "display",
  },
  agenda: [
    { at: 6, title: "Vans out", detail: "6 routes, 1,860 jars", tone: "accent", module: "loop" },
    { at: 11, title: "Batch 09 decision", detail: "Ozone low, 360 jars on hold", tone: "late", module: "plant" },
    { at: 13, title: "Lunch return trips", detail: "Empties back to wash bay", tone: "info", module: "loop" },
    { at: 15, title: "Ramnagar dealer call", detail: "₹18,900 due, 33 jars over 30 days", tone: "warn", module: "dues" },
    { at: 19, title: "Day close", detail: "Jar count, cash deposit, BIS register", tone: "ok", module: "loop" },
  ],
  activity: [
    { time: "11:42 AM", text: "Order Taker: Kashi Vidyapeeth wants 18 jars by 2 PM", tone: "info" },
    { time: "11:15 AM", text: "Batch GJ-1218-05 filled on Line A, 380 jars", tone: "ok" },
    { time: "10:40 AM", text: "Jar Counter: ghats route has 48 jars missing over 30 days", tone: "late" },
    { time: "10:05 AM", text: "Batch GJ-1218-04 TDS 71, inside limit", tone: "neutral" },
    { time: "9:30 AM", text: "Shree Ram Traders promised ₹21,400 on Monday by UPI", tone: "ok" },
  ],
  asks: [
    { q: "How many jars are missing?", a: "160 jars have been out more than 30 days without coming back, worth ₹24,000 in deposits.\n\n• Godowlia – Dashashwamedh: 48 (guest houses keep spares)\n• Sigra – Mahmoorganj: 31\n• Ramnagar: 28, mostly Maa Durga Water Point\n• Lanka – BHU: 22\n• Sarnath: 19, Cantt: 12\n\nCharging deposit at Maa Durga alone recovers ₹4,200 and usually brings jars back within a week.", sources: ["Jar loop tracker", "Route sheets"] },
    { q: "What should I do with batch GJ-1217-09?", a: "Hold it. Ozone at the filling head was 0.12 ppm against the 0.2 minimum when Line B filled it last night. TDS 92 and pH 7.6 are fine.\n\n360 jars, about ₹12,600 of water. Re-sanitising costs about ₹1,100 in ozone time and labour; the jars can go out tomorrow after a fresh coliform plate. Neha is checking the Line B generator at noon.", sources: ["Plant batches", "Quality Logger"] },
    { q: "Who owes us the most?", a: "₹1.29 L across 8 dealers. Over 30 days: Vishwanath Gali dealers ₹26,800 (38 days), Maa Durga Water Point ₹18,900 (52 days), the ghat guest houses ₹11,550 (33 days) and BHU canteen ₹8,400 (61 days).\n\nShree Ram Traders (₹21,400) promised Monday by UPI.", sources: ["Dealer dues", "Tally"] },
    { q: "How are the vans doing today?", a: "1,860 jars went out on 6 routes. 194 of 312 stops are done and 987 empties are back so far. Ghats is slowest at 49 of 86 stops because of the lanes. Cash ₹20,900 and UPI ₹31,090 collected till now.", sources: ["Route sheets", "Driver app"] },
    { q: "Draft a message to Maa Durga Water Point", a: "Draft (not sent):\n\n“Namaskar bhaiya, Ganga Jal Aqua se Shabnam. Your account shows ₹18,900 due for 52 days and 33 jars with you for over a month. Please return the empties with Lalji on tomorrow's trip, or we will adjust ₹150 a jar from your deposit. UPI link below for the balance. Dhanyavaad.”", sources: ["Dealer dues", "Jar Counter"] },
  ],
  run: {
    label: "Runs every hour while vans are out. You can run it now.",
    title: "Jar Counter",
    steps: [
      { text: "Read 6 route sheets from the driver app", result: "1,860 jars out, 987 empties back" },
      { text: "Match every customer's jars out against jars back", result: "312 stops, 194 done" },
      { text: "Find jars out more than 30 days", result: "160 jars, ₹24,000 deposit at stake" },
      { text: "Check deposits held against missing jars", result: "3 dealers below their jar count" },
      { text: "Draft driver instructions and dealer messages", result: "6 driver notes, 3 dealer drafts" },
    ],
    outcome: "Charging deposit on 28 Ramnagar jars and asking Pappu to count jars at the 11 ghat guest houses brings about 70 jars back into the loop this week, enough to skip buying 60 new jars (₹13,800).",
    actions: ["Charge deposit at Maa Durga", "Send Pappu the ghat count list", "Remind 3 dealers on WhatsApp", "Skip new jar purchase"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function WaterPlantDesk() {
  const [routes, setRoutes] = React.useState(seedRoutes);
  const [batches, setBatches] = React.useState(seedBatches);
  const [orders, setOrders] = React.useState(seedOrders);

  const modules: DeskModule[] = [
    {
      id: "loop",
      label: "Jar loop",
      title: "Jar loop tracker",
      blurb: "Every 20-litre jar: filled, on a van, with a customer, coming back or in the wash",
      icon: Recycle,
      notes: ["The ring is the jar loop. Each station shows how many jars sit there right now; the numbers move as drivers log stops.", "Below it, each route's bar shows jars out against empties back. Click a route for its customers, deposits and missing jars.", "Missing jars are out more than 30 days. Charge deposit or send the driver to count."],
      render: () => <LoopHome routes={routes} setRoutes={setRoutes} />,
    },
    { id: "orders", label: "Orders", count: orders.filter((o) => o.stage === "new").length, title: "Orders", blurb: "WhatsApp, call and dealer orders, matched to a route", icon: PackageCheck, render: () => <OrdersTab orders={orders} setOrders={setOrders} /> },
    { id: "plant", label: "Plant & BIS", count: batches.filter((b) => b.micro !== "Pass").length, title: "Plant batches and BIS tests", blurb: "Every batch's TDS, pH and ozone, the micro results and the daily register", icon: FlaskConical, render: () => <PlantTab batches={batches} setBatches={setBatches} /> },
    { id: "dues", label: "Dealer dues", count: dealers.filter((d) => d.days > 30).length, title: "Dealer dues", blurb: "Who owes for water, how long, and the deposits we hold", icon: Receipt, render: () => <DuesTab /> },
    { id: "team", label: "People", title: "People", blurb: "Plant, vans and office: who is carrying what today", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents counting jars, taking orders and logging quality", icon: Bot, render: () => <AgentsModule agents={agents} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- 01 Jar loop ---------------- */

function LoopRing({ stations, onPick }: { stations: Station[]; onPick: (id: string) => void }) {
  const total = stations.reduce((a, s) => a + s.jars, 0) + MISSING;
  const R = 120;
  const cx = 170;
  const cy = 150;
  return (
    <div className="relative mx-auto w-full max-w-[340px]">
      <svg viewBox="0 0 340 300" className="w-full">
        <defs>
          <marker id="wj-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--d-accent)" />
          </marker>
        </defs>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--d-sunk)" strokeWidth="16" />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--d-accent)" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 7" className="wj-spin" style={{ transformOrigin: `${cx}px ${cy}px` }} />
        {stations.map((s, i) => {
          const a = (i / stations.length) * Math.PI * 2 - Math.PI / 2;
          const x = cx + R * Math.cos(a);
          const y = cy + R * Math.sin(a);
          const r = 14 + (s.jars / total) * 60;
          return (
            <g key={s.id} className="cursor-pointer" onClick={() => onPick(s.id)}>
              <circle cx={x} cy={y} r={r} fill="var(--d-panel)" stroke={`var(--d-${s.tone === "neutral" ? "mute" : s.tone})`} strokeWidth="3" />
              <text x={x} y={y + 4} textAnchor="middle" className="fill-d-ink font-mono text-[12px] font-semibold">
                {s.jars.toLocaleString("en-IN")}
              </text>
            </g>
          );
        })}
        <text x={cx} y={cy - 6} textAnchor="middle" className="fill-d-ink text-[26px] font-semibold">
          {total.toLocaleString("en-IN")}
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" className="fill-d-mute text-[11px]">
          jars we own
        </text>
      </svg>
      <style>{`.wj-spin{animation:wj-spin 18s linear infinite}@keyframes wj-spin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.wj-spin{animation:none}}`}</style>
    </div>
  );
}

function LoopHome({ routes, setRoutes }: { routes: RouteRow[]; setRoutes: React.Dispatch<React.SetStateAction<RouteRow[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [focus, setFocus] = React.useState<string>("customers");
  const tick = useDrift(0, 3, 2400);
  const drift = Math.max(0, Math.round(tick));
  const stations = seedStations.map((s) => (s.id === "empties" ? { ...s, jars: s.jars + drift } : s.id === "customers" ? { ...s, jars: s.jars - drift } : s));
  const route = routes.find((r) => r.id === open) ?? null;
  const out = routes.reduce((a, r) => a + r.out, 0);
  const back = routes.reduce((a, r) => a + r.back, 0);
  const missing = routes.reduce((a, r) => a + r.missing, 0);
  const st = stations.find((s) => s.id === focus)!;

  function collect(r: RouteRow, n: number) {
    setRoutes((cur) => cur.map((x) => (x.id === r.id ? { ...x, back: Math.min(x.out, x.back + n), done: Math.min(x.stops, x.done + 3) } : x)));
    toast.success(`${r.name}: ${n} empties logged`, { description: `${r.driver} · ${r.van}` });
    desk.log(`${n} empties back on ${r.name}`, "ok");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Jars out today" value={out.toLocaleString("en-IN")} delta="+4%" hint="6 vans since 6 AM" icon={Truck} trend={[1610, 1690, 1720, 1780, 1800, 1840, out]} />
        <Stat label="Empties back" value={`${(back + drift).toLocaleString("en-IN")}`} hint={`${Math.round(((back + drift) / out) * 100)}% of today's jars`} icon={Recycle} tone="ok" />
        <Stat label="Missing over 30 days" value={missing} delta="+12" deltaGood={false} hint={`${inr(missing * DEPOSIT)} in deposits`} icon={AlertTriangle} tone="late" trend={[120, 128, 131, 140, 148, missing]} />
        <Stat label="Collected on vans" value={inr(routes.reduce((a, r) => a + r.cash + r.upi, 0))} hint="cash + UPI so far" icon={IndianRupee} />
      </div>
      <Panel live title="Jar loop" sub="Where all 9,600 jars are right now. Tap a station.">
        <div className="grid items-center gap-6 lg:grid-cols-[340px_1fr]">
          <LoopRing stations={stations} onPick={setFocus} />
          <div className="space-y-2.5">
            {stations.map((s) => (
              <button key={s.id} type="button" onClick={() => setFocus(s.id)} className={cn("flex w-full items-center gap-3 rounded-[14px] border px-3 py-2.5 text-left transition-colors", focus === s.id ? "border-d-accent bg-d-soft" : "border-d-line hover:bg-d-sunk")}>
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: `var(--d-${s.tone === "neutral" ? "mute" : s.tone})` }} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13.5px] font-semibold">{s.label}</span>
                  <span className="block text-[12px] text-d-mute">{s.note}</span>
                </span>
                <span className="tnum font-mono text-[15px] font-semibold">{s.jars.toLocaleString("en-IN")}</span>
              </button>
            ))}
            <div className="flex items-center gap-3 rounded-[14px] border border-dashed border-d-late/50 px-3 py-2.5">
              <AlertTriangle className="h-4 w-4 text-d-late" />
              <span className="flex-1 text-[13px]">Missing: out over 30 days</span>
              <span className="tnum font-mono text-[15px] font-semibold text-d-late">{MISSING}</span>
            </div>
            <p className="px-1 text-[12px] text-d-mute">
              {st.label}: {Math.round((st.jars / 9600) * 100)}% of all jars. {focus === "customers" ? "A healthy loop keeps this under 55%." : focus === "wash" ? "Wash bay clears about 180 jars an hour." : ""}
            </p>
          </div>
        </div>
      </Panel>
      <Panel title="Routes" sub="Jars out against empties back. Tap a route for its customers.">
        <div className="space-y-3">
          {routes.map((r) => {
            const pct = r.back / r.out;
            return (
              <button key={r.id} type="button" onClick={() => setOpen(r.id)} className="grid w-full grid-cols-1 items-center gap-2 rounded-[14px] border border-d-line p-3 text-left transition-colors hover:bg-d-sunk sm:grid-cols-[200px_1fr_150px]">
                <span>
                  <span className="block text-[13.5px] font-semibold">{r.name}</span>
                  <span className="block font-mono text-[11.5px] text-d-mute">{r.driver} · {r.done}/{r.stops} stops</span>
                </span>
                <span className="relative h-5 overflow-hidden rounded-full bg-d-sunk">
                  <span className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-700" style={{ width: `${pct * 100}%`, background: pct < 0.45 ? "var(--d-warn)" : "var(--d-accent)" }} />
                  <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] font-semibold">{r.back} / {r.out} back</span>
                </span>
                <span className="flex items-center justify-end gap-2">
                  {r.missing > 25 && <Pill tone="late">{r.missing} missing</Pill>}
                  <span className="tnum font-mono text-[12.5px]">{inr(r.cash + r.upi)}</span>
                </span>
              </button>
            );
          })}
        </div>
      </Panel>
      <Sheet
        open={!!route}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={route ? `${route.van} · ${route.driver}` : ""}
        title={route?.name ?? ""}
        sub={route ? `${route.out} jars out · ${route.back} back · ${route.missing} missing over 30 days` : ""}
        footer={
          route && (
            <>
              <Btn icon={Phone} onClick={() => toast(`Calling ${route.driver}`, { description: route.van })}>Call driver</Btn>
              <Btn
                icon={MessageCircle}
                onClick={() => {
                  toast.success("Count list sent to driver", { description: `${route.list.length} big customers to count jars at` });
                  desk.log(`Jar count list sent to ${route.driver}`, "info");
                }}
              >
                Send count list
              </Btn>
              <Btn variant="solid" icon={Recycle} onClick={() => collect(route, 20)}>
                Log 20 empties
              </Btn>
            </>
          )
        }
      >
        {route && (
          <div className="space-y-5">
            <KV items={[{ k: "Stops done", v: `${route.done} of ${route.stops}` }, { k: "Cash", v: inr(route.cash) }, { k: "UPI", v: inr(route.upi) }, { k: "Deposits held", v: `${route.held} customers` }]} />
            <Meter value={route.back} max={route.out} />
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Big customers on this route</p>
              <ul className="space-y-2">
                {route.list.map((c) => {
                  const short = c.jars - c.back;
                  return (
                    <li key={c.name} className="rounded-[12px] border border-d-line p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-semibold">{c.name}</p>
                          <p className="text-[12px] text-d-mute">{c.kind} · {c.jars} jars with them · deposit {inr(c.deposit)}</p>
                        </div>
                        {short > 0 ? <Pill tone={short > 10 ? "late" : "warn"}>{short} not back</Pill> : <Pill tone="ok">All back</Pill>}
                      </div>
                      {short > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <Btn size="sm" onClick={() => { toast.success(`Deposit charged: ${inr(short * DEPOSIT)}`, { description: `${short} jars at ${c.name}` }); desk.log(`Deposit ${inr(short * DEPOSIT)} charged to ${c.name} for ${short} jars`, "warn"); }}>
                            Charge {inr(short * DEPOSIT)}
                          </Btn>
                          <Btn size="sm" icon={MessageCircle} onClick={() => { toast.success(`Reminder sent to ${c.name}`, { description: c.phone }); desk.log(`Empty jar reminder sent to ${c.name}`); }}>
                            Remind
                          </Btn>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- 02 Orders ---------------- */

const orderCols = [
  { id: "new", label: "New", tone: "late" as Tone, hint: "Reply within 15 minutes" },
  { id: "assigned", label: "On a route", tone: "info" as Tone },
  { id: "out", label: "On the van", tone: "accent" as Tone },
  { id: "delivered", label: "Delivered", tone: "ok" as Tone },
];
const areaRoute: Record<string, string> = { Sigra: "Sigra – Mahmoorganj", Lanka: "Lanka – BHU", Godowlia: "Godowlia – Dashashwamedh", Dashashwamedh: "Godowlia – Dashashwamedh", Cantt: "Cantt – Nadesar", Sarnath: "Sarnath – Pandeypur", Ramnagar: "Ramnagar" };

function OrdersTab({ orders, setOrders }: { orders: Order[]; setOrders: React.Dispatch<React.SetStateAction<Order[]>> }) {
  const desk = useDesk();
  const [adding, setAdding] = React.useState(false);
  const [who, setWho] = React.useState("");
  const [jars, setJars] = React.useState("4");
  const [area, setArea] = React.useState("Sigra");
  const stages = orderCols.map((c) => c.id) as Order["stage"][];

  function advance(o: Order) {
    const next = stages[Math.min(stages.length - 1, stages.indexOf(o.stage) + 1)];
    setOrders((cur) => cur.map((x) => (x.id === o.id ? { ...x, stage: next } : x)));
    const msg = next === "assigned" ? `${o.who} put on ${areaRoute[o.area]}` : next === "out" ? `${o.who} loaded on the van` : `${o.who} delivered, ${o.jars} jars`;
    toast.success(msg);
    desk.log(msg, next === "delivered" ? "ok" : "info");
  }

  return (
    <div className="space-y-5">
      <Panel
        title="Today's orders"
        sub="Order Taker reads WhatsApp and fills this board. Click a card to move it on."
        action={
          <Btn size="sm" variant="solid" icon={Plus} onClick={() => setAdding(true)}>
            Phone order
          </Btn>
        }
      >
        <Board
          columns={orderCols}
          items={orders}
          itemKey={(o) => o.id}
          getColumn={(o) => o.stage}
          onMove={(id, col) => setOrders((cur) => cur.map((x) => (x.id === id ? { ...x, stage: col as Order["stage"] } : x)))}
          minColumnWidth={210}
          renderCard={(o) => (
            <button type="button" onClick={() => advance(o)} className="block w-full text-left">
              <p className="pr-4 text-[13px] font-semibold">{o.who}</p>
              <p className="text-[12px] text-d-mute">{o.area} · {o.from}</p>
              <p className="mt-1.5 flex items-center justify-between">
                <span className="tnum font-mono text-[13px]">{o.jars} jars</span>
                <span className="font-mono text-[11.5px] text-d-mute">{inr(o.jars * JAR_RATE)}</span>
              </p>
            </button>
          )}
        />
      </Panel>
      <Panel title="Jars delivered per hour" sub="Today against last Friday">
        <AreaChart labels={["6", "7", "8", "9", "10", "11", "12"]} series={[{ name: "Today", data: [160, 340, 520, 610, 480, 390, 210], tone: "accent" }, { name: "Last Friday", data: [150, 310, 470, 590, 500, 360, 240], tone: "neutral", dashed: true }]} height={170} />
      </Panel>
      <Modal open={adding} onOpenChange={setAdding} title="Phone order" sub="Goes onto the right route automatically">
        <div className="space-y-3">
          <Field label="Customer">
            <input className={inputClass} value={who} onChange={(e) => setWho(e.target.value)} placeholder="Name and lane" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Jars">
              <input className={inputClass} value={jars} onChange={(e) => setJars(e.target.value.replace(/\D/g, ""))} />
            </Field>
            <Field label="Area">
              <select className={inputClass} value={area} onChange={(e) => setArea(e.target.value)}>
                {Object.keys(areaRoute).map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Btn onClick={() => setAdding(false)}>Cancel</Btn>
            <Btn
              variant="solid"
              disabled={!who.trim()}
              onClick={() => {
                const o: Order = { id: `O-${884 + orders.length}`, who: who.trim(), jars: Number(jars) || 1, area, from: "Call", stage: "assigned" };
                setOrders((cur) => [o, ...cur]);
                toast.success("Order added", { description: `${o.jars} jars on ${areaRoute[area]}` });
                desk.log(`Phone order: ${o.who}, ${o.jars} jars`, "info");
                setWho("");
                setAdding(false);
              }}
            >
              Add to route
            </Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ---------------- 03 Plant & BIS ---------------- */

const microTone: Record<Batch["micro"], Tone> = { Pass: "ok", Pending: "info", Hold: "late" };

function PlantTab({ batches, setBatches }: { batches: Batch[]; setBatches: React.Dispatch<React.SetStateAction<Batch[]>> }) {
  const desk = useDesk();
  const [tests, setTests] = React.useState(seedTests);
  const [open, setOpen] = React.useState<Batch | null>(null);
  const tds = useDrift(64, 1.2, 2200);
  const ozone = useDrift(0.22, 0.006, 2200);
  function decide(b: Batch, micro: Batch["micro"], msg: string) {
    setBatches((cur) => cur.map((x) => (x.id === b.id ? { ...x, micro } : x)));
    toast.success(msg);
    desk.log(msg, micro === "Pass" ? "ok" : "warn");
    setOpen(null);
  }
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Filled today" value={batches.filter((b) => b.id.includes("1218")).reduce((a, b) => a + b.jars, 0).toLocaleString("en-IN")} hint="5 batches, 2 lines" icon={Droplets} />
        <Stat label="Product TDS now" value={`${Math.round(tds)} ppm`} hint="limit 500, target 50–80" icon={FlaskConical} tone="ok" />
        <Stat label="Ozone at filler" value={`${ozone.toFixed(2)} ppm`} hint="minimum 0.20" icon={CheckCheck} tone={ozone < 0.2 ? "late" : "info"} />
        <Stat label="On hold" value={batches.filter((b) => b.micro === "Hold").length} hint="Line B, last night" icon={AlertTriangle} tone="late" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <Panel title="Batches" sub="Click a batch to release, hold or re-sanitise">
          <DataTable
            rows={batches}
            rowKey={(b) => b.id}
            onRow={setOpen}
            filter={{ get: (b) => b.micro, options: ["Pass", "Pending", "Hold"] }}
            columns={[
              { key: "id", label: "Batch", render: (b) => <span className="font-mono text-[12.5px] font-medium">{b.id}</span> },
              { key: "t", label: "Filled", render: (b) => <span className="text-d-mute">{b.time}</span>, wide: true },
              { key: "j", label: "Jars", align: "right", render: (b) => <span className="tnum font-mono">{b.jars}</span> },
              { key: "tds", label: "TDS", align: "right", render: (b) => <span className="tnum font-mono">{b.tds}</span> },
              { key: "ph", label: "pH", align: "right", render: (b) => <span className="tnum font-mono">{b.ph}</span>, wide: true },
              { key: "oz", label: "Ozone", align: "right", render: (b) => <span className="tnum font-mono" style={{ color: b.ozone < 0.2 ? "var(--d-late)" : undefined }}>{b.ozone.toFixed(2)}</span> },
              { key: "m", label: "Micro", render: (b) => <Pill tone={microTone[b.micro]}>{b.micro}</Pill> },
            ]}
          />
        </Panel>
        <Panel title="BIS daily checks" sub="The register Neha signs at day close">
          <Checklist
            items={tests}
            onToggle={(id) => {
              const t = tests.find((x) => x.id === id);
              setTests((cur) => cur.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
              if (t && !t.done) desk.log(`BIS check done: ${t.label}`, "ok");
            }}
          />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.line} · ${open.time}` : ""}
        title={open?.id ?? ""}
        sub={open ? `${open.jars} jars · TDS ${open.tds} · pH ${open.ph} · ozone ${open.ozone.toFixed(2)} ppm` : ""}
        footer={
          open && (
            <>
              <Btn icon={Recycle} onClick={() => decide(open, "Pending", `${open.id} sent for re-sanitising`)}>Re-sanitise</Btn>
              <Btn variant="danger" onClick={() => decide(open, "Hold", `${open.id} put on hold`)}>Hold</Btn>
              <Btn variant="solid" icon={CheckCheck} disabled={open.ozone < 0.2} onClick={() => decide(open, "Pass", `${open.id} released for dispatch`)}>
                Release
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <Bars height={150} data={[{ label: "TDS /100", value: open.tds / 100, tone: "info" }, { label: "pH /10", value: open.ph / 10, tone: "accent" }, { label: "Ozone ×3", value: open.ozone * 3, tone: open.ozone < 0.2 ? "late" : "ok" }]} format={(v) => v.toFixed(2)} />
            <p className="rounded-[12px] bg-d-soft p-3 text-[13px] leading-relaxed">
              {open.ozone < 0.2 ? "Ozone was below 0.20 ppm at the filling head. BIS needs a fresh coliform plate before release. Re-sanitising costs about ₹1,100." : "All readings inside limits. Micro plate reads 24 hours after filling."}
            </p>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- 04 Dealer dues ---------------- */

function DuesTab() {
  const desk = useDesk();
  const [view, setView] = React.useState<"All" | "Over 30 days">("All");
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  const total = dealers.reduce((a, d) => a + d.due, 0);
  const shown = dealers.filter((d) => view === "All" || d.days > 30);
  const buckets = [
    { label: "0–15 days", value: dealers.filter((d) => d.days <= 15).reduce((a, d) => a + d.due, 0), tone: "ok" as Tone },
    { label: "16–30 days", value: dealers.filter((d) => d.days > 15 && d.days <= 30).reduce((a, d) => a + d.due, 0), tone: "info" as Tone },
    { label: "31–60 days", value: dealers.filter((d) => d.days > 30 && d.days <= 60).reduce((a, d) => a + d.due, 0), tone: "warn" as Tone },
    { label: "60+ days", value: dealers.filter((d) => d.days > 60).reduce((a, d) => a + d.due, 0), tone: "late" as Tone },
  ];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Dealers owe" value={inr(total)} hint={`${dealers.length} accounts`} icon={IndianRupee} tone="warn" />
        <Stat label="Deposits we hold" value={inr(dealers.reduce((a, d) => a + d.deposit, 0))} hint="₹150 a jar" icon={Receipt} />
        <Stat label="Jars with dealers" value={dealers.reduce((a, d) => a + d.jarsOut, 0)} hint="counted on last visit" icon={Recycle} tone="info" />
      </div>
      <Panel title="Ageing" sub="Water billed, not yet paid">
        <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <Panel title="Dealers" sub="Send a statement with a UPI link" action={<Segmented size="sm" options={["All", "Over 30 days"] as const} value={view} onChange={setView} />}>
        <ul className="divide-y divide-d-line">
          {shown.map((d) => (
            <li key={d.name} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold">{d.name}</p>
                <p className="text-[12px] text-d-mute">
                  {d.area} · {d.jarsOut} jars · deposit {inr(d.deposit)}
                  {d.promise && <span className="text-d-ok"> · promised {d.promise}</span>}
                </p>
              </div>
              <span className="tnum font-mono text-[13px] font-semibold">{inr(d.due)}</span>
              <Pill tone={d.days > 60 ? "late" : d.days > 30 ? "warn" : "neutral"}>{d.days} days</Pill>
              {sent.has(d.name) ? (
                <Pill tone="info">Statement sent</Pill>
              ) : (
                <Btn
                  size="sm"
                  icon={MessageCircle}
                  onClick={() => {
                    setSent((s) => new Set(s).add(d.name));
                    toast.success(`Statement sent to ${d.name}`, { description: `${inr(d.due)} with a UPI link` });
                    desk.log(`Dealer statement sent to ${d.name} for ${inr(d.due)}`);
                  }}
                >
                  Statement
                </Btn>
              )}
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="By area" sub="Where dealer dues sit">
        <Bars height={170} format={(v) => inr(v, { compact: true })} data={["Godowlia", "Sigra", "Ramnagar", "Sarnath", "Lanka", "Dashashwamedh", "Cantt"].map((a) => ({ label: a, value: dealers.filter((d) => d.area === a).reduce((s, d) => s + d.due, 0), tone: a === "Ramnagar" ? "late" : "accent" }))} />
      </Panel>
    </div>
  );
}
