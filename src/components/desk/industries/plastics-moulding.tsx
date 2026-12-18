"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Activity,
  AlertTriangle,
  Boxes,
  ClipboardList,
  Cog,
  Gauge as GaugeIcon,
  HeartPulse,
  Package,
  Phone,
  Plug,
  RefreshCw,
  Users,
  Wrench,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, HBars } from "../charts";
import { ApprovalQueue, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift, useNow } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Vardaan Polymers, Rajkot. Fictional injection moulder:
   own household range plus custom parts for pump, auto, dairy and
   irrigation customers.
   ============================================================ */

type Status = "Running" | "Mould change" | "Idle" | "Alarm";
type Machine = {
  id: string;
  tons: number;
  part: string;
  mould: string;
  customer: string;
  cavities: number;
  std: number;
  actual: number;
  reject: number;
  coverH: number;
  shotsBase: number;
  status: Status;
  material: string;
  setter: string;
  x: number;
  y: number;
};

const seedMachines: Machine[] = [
  { id: "M-01", tons: 80, part: "Drip emitter 4 lph", mould: "MD-114", customer: "Kisan Drip Systems", cavities: 32, std: 14, actual: 14.6, reject: 1.2, coverH: 18, shotsBase: 1820, status: "Running", material: "LLDPE", setter: "Hardik", x: 0, y: 0 },
  { id: "M-02", tons: 120, part: "Switch box 6-module", mould: "MD-087", customer: "Volta Switchgear", cavities: 4, std: 22, actual: 22.4, reject: 0.8, coverH: 31, shotsBase: 1160, status: "Running", material: "PC-FR", setter: "Hardik", x: 1, y: 0 },
  { id: "M-03", tons: 150, part: "Pump impeller 5-vane", mould: "MD-102", customer: "Saurashtra Pumps", cavities: 2, std: 38, actual: 44, reject: 3.9, coverH: 9, shotsBase: 590, status: "Alarm", material: "Noryl GF", setter: "Jayesh", x: 2, y: 0 },
  { id: "M-04", tons: 180, part: "16 L bucket lid", mould: "MD-041", customer: "Vardaan Home", cavities: 1, std: 32, actual: 31.5, reject: 0.6, coverH: 52, shotsBase: 810, status: "Running", material: "PP copo", setter: "Jayesh", x: 3, y: 0 },
  { id: "M-05", tons: 250, part: "16 L bucket", mould: "MD-040", customer: "Vardaan Home", cavities: 1, std: 41, actual: 41.8, reject: 0.9, coverH: 46, shotsBase: 620, status: "Running", material: "PP copo", setter: "Jayesh", x: 4, y: 0 },
  { id: "M-06", tons: 250, part: "Air-filter housing", mould: "MD-131", customer: "Rajkot Auto Components", cavities: 1, std: 48, actual: 0, reject: 0, coverH: 28, shotsBase: 0, status: "Mould change", material: "PP talc 20%", setter: "Mehul", x: 0, y: 1 },
  { id: "M-07", tons: 350, part: "Milk crate 600×400", mould: "MD-066", customer: "Gir Dairy Co-op", cavities: 1, std: 55, actual: 57, reject: 1.5, coverH: 22, shotsBase: 470, status: "Running", material: "HDPE", setter: "Mehul", x: 1, y: 1 },
  { id: "M-08", tons: 450, part: "Armless chair", mould: "MD-052", customer: "Vardaan Home", cavities: 1, std: 62, actual: 61, reject: 0.7, coverH: 64, shotsBase: 410, status: "Running", material: "PP copo", setter: "Mehul", x: 2, y: 1 },
  { id: "M-09", tons: 100, part: "28 mm bottle cap", mould: "MD-119", customer: "Somnath Beverages", cavities: 16, std: 9, actual: 9.3, reject: 2.1, coverH: 6, shotsBase: 2760, status: "Running", material: "HDPE", setter: "Hardik", x: 3, y: 1 },
  { id: "M-10", tons: 150, part: "—", mould: "—", customer: "No order", cavities: 0, std: 0, actual: 0, reject: 0, coverH: 0, shotsBase: 0, status: "Idle", material: "—", setter: "—", x: 4, y: 1 },
];

const statusTone: Record<Status, Tone> = { Running: "ok", "Mould change": "info", Idle: "neutral", Alarm: "late" };

type Mould = { id: string; part: string; cavities: number; shots: number; pmAt: number; where: string; condition: "Good" | "Watch" | "Toolroom" };
const seedMoulds: Mould[] = [
  { id: "MD-114", part: "Drip emitter 4 lph", cavities: 32, shots: 184000, pmAt: 200000, where: "M-01", condition: "Watch" },
  { id: "MD-087", part: "Switch box 6-module", cavities: 4, shots: 96000, pmAt: 150000, where: "M-02", condition: "Good" },
  { id: "MD-102", part: "Pump impeller 5-vane", cavities: 2, shots: 71000, pmAt: 80000, where: "M-03", condition: "Watch" },
  { id: "MD-040", part: "16 L bucket", cavities: 1, shots: 212000, pmAt: 250000, where: "M-05", condition: "Good" },
  { id: "MD-131", part: "Air-filter housing", cavities: 1, shots: 12000, pmAt: 100000, where: "Loading on M-06", condition: "Good" },
  { id: "MD-066", part: "Milk crate 600×400", cavities: 1, shots: 138000, pmAt: 150000, where: "M-07", condition: "Good" },
  { id: "MD-119", part: "28 mm bottle cap", cavities: 16, shots: 402000, pmAt: 400000, where: "M-09", condition: "Watch" },
  { id: "MD-075", part: "Mug 500 ml", cavities: 4, shots: 58000, pmAt: 150000, where: "Rack C", condition: "Good" },
  { id: "MD-098", part: "Junction box cover", cavities: 8, shots: 44000, pmAt: 150000, where: "Toolroom", condition: "Toolroom" },
];

type Order = { id: string; customer: string; part: string; qty: number; made: number; machine: string; due: string; value: number };
const seedOrders: Order[] = [
  { id: "VP-5521", customer: "Kisan Drip Systems", part: "Drip emitter 4 lph", qty: 2400000, made: 1960000, machine: "M-01", due: "22 Dec", value: 528000 },
  { id: "VP-5524", customer: "Volta Switchgear", part: "Switch box 6-module", qty: 60000, made: 38000, machine: "M-02", due: "28 Dec", value: 744000 },
  { id: "VP-5519", customer: "Saurashtra Pumps", part: "Pump impeller 5-vane", qty: 8000, made: 6900, machine: "M-03", due: "20 Dec", value: 296000 },
  { id: "VP-5527", customer: "Rajkot Auto Components", part: "Air-filter housing", qty: 6000, made: 0, machine: "M-06", due: "3 Jan", value: 552000 },
  { id: "VP-5515", customer: "Gir Dairy Co-op", part: "Milk crate 600×400", qty: 5000, made: 3600, machine: "M-07", due: "24 Dec", value: 1075000 },
  { id: "VP-5529", customer: "Somnath Beverages", part: "28 mm bottle cap", qty: 3000000, made: 2963000, machine: "M-09", due: "19 Dec", value: 450000 },
  { id: "VH-STOCK", customer: "Vardaan Home (dealers)", part: "Buckets, lids, chairs", qty: 42000, made: 18400, machine: "M-04, M-05, M-08", due: "Rolling", value: 2315000 },
];

const materials = [
  { label: "PP copolymer", value: 14.2, sub: "4.1 t/day · 3.5 days", tone: "warn" as Tone },
  { label: "HDPE", value: 9.8, sub: "1.6 t/day · 6 days", tone: "ok" as Tone },
  { label: "LLDPE", value: 3.1, sub: "0.6 t/day · 5 days", tone: "ok" as Tone },
  { label: "PP talc 20%", value: 2.4, sub: "new job · 0.5 t/day", tone: "ok" as Tone },
  { label: "Noryl GF", value: 0.4, sub: "0.15 t/day · 2.7 days", tone: "late" as Tone },
  { label: "Regrind (own)", value: 3.6, sub: "max 15% in buckets", tone: "info" as Tone },
];

const team: TeamMember[] = [
  { name: "Paresh Kotecha", role: "Owner", status: "Busy", load: 90, focus: "M-03 impeller rejects and the PP booking", tasks: [{ title: "Book 25 t PP copo", due: "11:00" }, { title: "Saurashtra Pumps call", due: "12:30" }, { title: "Quote for M-10 job", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2005" },
  { name: "Jayesh Vaghela", role: "Shift in-charge, A", status: "On floor", load: 86, focus: "M-03 short shots, barrel temp check", tasks: [{ title: "Raise M-03 barrel zone 3", due: "now" }, { title: "Dryer check Noryl", due: "11:30", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Mehul Solanki", role: "Mould setter", status: "On floor", load: 92, focus: "MD-131 loading on M-06", tasks: [{ title: "M-06 mould change", due: "12:00" }, { title: "First-off approval", due: "1:00" }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
  { name: "Hardik Parmar", role: "Mould setter", status: "On floor", load: 74, focus: "M-09 cap mould past PM", tasks: [{ title: "Plan MD-119 PM", due: "Sat" }], week: [1, 1, 1, 0, 1, 1], since: "2017" },
  { name: "Ketan Joshi", role: "Toolroom", status: "Busy", load: 70, focus: "MD-098 cover mould, gate repair", tasks: [{ title: "MD-098 gate weld", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2010" },
  { name: "Riddhi Kotecha", role: "Sales & dealers", status: "In field", load: 66, focus: "Vardaan Home dealers in Morbi", tasks: [{ title: "Chair scheme to 12 dealers", due: "Fri" }], week: [1, 1, 1, 1, 1, 0], since: "2021" },
];

const agents: WorkforceAgent[] = [
  { name: "Cycle Watcher", role: "Reads cycle time and shots from every machine", icon: HeartPulse, status: "Needs you", runsToday: 46, hoursSaved: 5, accuracy: 97, last: "just now", skills: ["Machine PLCs", "Cycle time", "Alarms"], schedule: "Every minute", inbox: [{ title: "M-03 cycle 44 s vs 38 s standard", detail: "Rejects at 3.9%, mostly short shots. Barrel zone 3 is 12°C under setting." }], log: ["M-07 cycle 57 s, 2 s over", "M-06 down for mould change at 10:40", "M-09 cap mould crossed 4 lakh shots"] },
  { name: "Mould Planner", role: "Plans mould changes and PM by shot count", icon: RefreshCw, status: "Running", runsToday: 6, hoursSaved: 3, accuracy: 94, last: "15 min ago", skills: ["Shot counts", "PM", "Change plan"], schedule: "Each shift start", log: ["MD-119 past PM, booked Saturday", "Planned MD-075 mug on M-10 if order comes", "MD-102 at 89% of PM"] },
  { name: "Material Keeper", role: "Tracks polymer bags, dryers and regrind", icon: Boxes, status: "Needs you", runsToday: 5, hoursSaved: 2.5, accuracy: 93, last: "40 min ago", skills: ["Stock", "Polymer rates", "Regrind"], schedule: "Twice a shift", inbox: [{ title: "PP copo cover 3.5 days", detail: "Buckets and chairs use 4.1 t a day. Rate ₹98.5/kg today from Shubh Polymers; 25 t costs about ₹24.6 L." }], log: ["Noryl GF 400 kg left", "Regrind at 12% on buckets"] },
  { name: "Order Coverage", role: "Shows how many hours of work each machine has", icon: ClipboardList, status: "Running", runsToday: 8, hoursSaved: 2, accuracy: 95, last: "30 min ago", skills: ["Orders", "Machine load", "Quotes"], schedule: "Hourly", log: ["M-10 idle with no order", "M-09 has 6 h left", "Drafted mug run for M-10"] },
];

const integrations: Integration[] = [
  { name: "Machine PLCs", category: "Production", status: "Syncing", detail: "Cycle time, shots and alarms from 10 machines.", synced: "live", records: "10 machines", mark: "PLC", color: "#f97316" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Sales, polymer purchases and dealer ledgers.", synced: "4 min ago", records: "10,412 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Customer dispatch notes, setter alerts.", synced: "just now", records: "980 chats", mark: "W", color: "#1f9d55" },
  { name: "Energy meters", category: "Utilities", status: "Connected", detail: "kWh per machine and per kg moulded.", synced: "5 min ago", records: "10 meters", mark: "kW", color: "#5b8def" },
  { name: "IndiaMART", category: "Leads", status: "Available", detail: "Custom moulding enquiries.", synced: "—", records: "—", mark: "IM", color: "#2e3192" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "plastics-moulding",
  company: "Vardaan Polymers",
  brand: "Vardaan",
  city: "Rajkot",
  state: "GJ",
  icon: Cog,
  tagline: "Injection moulding, 80 to 450 tonnes · 10 machines · 3 shifts · 52 people",
  owner: { name: "Paresh Kotecha", first: "Paresh", initials: "PK", role: "Owner" },
  theme: {
    variant: "control",
    paper: "#0c111b",
    panel: "#131a27",
    sunk: "#0f1521",
    ink: "#e6ebf5",
    mute: "#8a96ab",
    line: "#232c3d",
    accent: "#f97316",
    accentInk: "#1a0b02",
    soft: "#2a1a10",
    ok: "#4fd08a",
    warn: "#f2c14e",
    late: "#f0625a",
    info: "#5b8def",
    heading: "mono",
  },
  pulse: [
    { label: "Machines running", value: "7 / 10", delta: "-1", good: false, trend: [8, 9, 9, 8, 8, 8, 7], module: "floor" },
    { label: "OEE", value: "71%", delta: "+2%", trend: [66, 67, 69, 68, 70, 69, 71], tone: "ok", module: "floor" },
    { label: "Rejection", value: "1.6%", delta: "+0.4%", good: false, trend: [1.1, 1.2, 1.2, 1.3, 1.4, 1.5, 1.6], tone: "late", module: "floor" },
    { label: "PP cover", value: "3.5 days", delta: "-1d", good: false, trend: [7, 6.5, 6, 5, 4.5, 4, 3.5], tone: "warn", module: "material" },
  ],
  agenda: [
    { at: 7, title: "Shift A start", detail: "M-03 alarm carried over", tone: "late", module: "floor" },
    { at: 11, title: "Book PP copolymer", detail: "25 t at ₹98.5/kg", tone: "accent", module: "material" },
    { at: 12, title: "M-06 first-off", detail: "Air-filter housing, MD-131", tone: "info", module: "moulds" },
    { at: 12.5, title: "Saurashtra Pumps call", detail: "Impeller order due 20 Dec", tone: "warn", module: "orders" },
    { at: 16, title: "Quote for M-10", detail: "Idle since Monday", tone: "neutral", module: "orders" },
  ],
  activity: [
    { time: "11:54 AM", text: "Cycle Watcher: M-03 at 44 s, rejects 3.9%", tone: "late" },
    { time: "11:20 AM", text: "M-09 cap mould crossed 4,02,000 shots, PM due", tone: "warn" },
    { time: "10:40 AM", text: "M-06 stopped for mould change to MD-131", tone: "info" },
    { time: "10:05 AM", text: "Gir Dairy crates: 3,600 of 5,000 done", tone: "ok" },
    { time: "9:30 AM", text: "PP copo truck delayed at Morbi, 3.5 days cover", tone: "warn" },
  ],
  asks: [
    { q: "Why are impeller rejects high on M-03?", a: "Short shots. Barrel zone 3 is running 12°C under setting and the cycle stretched to 44 s against 38 s. Rejects are 3.9% against a 1.5% target. Saurashtra Pumps needs 1,100 more impellers by 20 Dec; at 2 cavities and 44 s that's about 7 hours, so the order is safe if the heater band is fixed this shift.", sources: ["Machine heartbeat", "Cycle Watcher"] },
    { q: "Which machine needs work next?", a: "M-10 has been idle since Monday with no order. M-09 has only 6 hours of caps left, and its mould MD-119 is past its 4 lakh shot PM. The mug mould MD-075 is on rack C and can go on M-10 for the Vardaan Home range if Riddhi confirms dealer demand.", sources: ["Order coverage", "Mould register"] },
    { q: "Do we have enough PP?", a: "No. 14.2 t of PP copolymer on hand and the bucket, lid and chair machines use 4.1 t a day, so about 3.5 days. Shubh Polymers quotes ₹98.5/kg today; 25 t is about ₹24.6 L. Noryl GF for impellers is also low at 400 kg.", sources: ["Material stock"] },
    { q: "How are the orders looking?", a: "7 open orders worth ₹59.6 L. Somnath caps (due 19 Dec) need 37,000 more, about 6 hours on M-09. Gir Dairy crates (₹10.75 L) are 72% done. Rajkot Auto's filter housing starts today on M-06 after the first-off.", sources: ["Orders"] },
    { q: "What is OEE today?", a: "71%: availability 80% (M-06 mould change, M-10 idle), performance 91% (M-03 and M-07 slow) and quality 98.4%.", sources: ["Machine PLCs"] },
  ],
  run: {
    label: "Runs every minute on the floor. You can also run it now.",
    title: "Cycle Watcher",
    steps: [
      { text: "Read cycle and shots from 10 machines", result: "7 running, 1 alarm, 1 mould change, 1 idle" },
      { text: "Compare cycles with standard", result: "M-03 +6 s, M-07 +2 s" },
      { text: "Check rejects by machine", result: "M-03 3.9%, M-09 2.1%" },
      { text: "Check hours of work left", result: "M-09 6 h, M-10 none" },
      { text: "Draft fixes and alerts", result: "Heater band, PM booking, M-10 plan" },
    ],
    outcome: "Fix M-03's zone 3 heater band this shift and the impeller order stays on date. Book PP today, and put the mug mould on M-10 so it stops sitting idle.",
    actions: ["Call Jayesh for M-03 heater", "Book 25 t PP copolymer", "Load MD-075 on M-10"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function PlasticsMouldingDesk() {
  const [machines, setMachines] = React.useState(seedMachines);
  const [moulds, setMoulds] = React.useState(seedMoulds);

  const modules: DeskModule[] = [
    {
      id: "floor",
      label: "Heartbeat",
      title: "Machine heartbeat",
      blurb: "Every moulding machine on the floor: live cycle beat, rejects and hours of work left",
      icon: HeartPulse,
      notes: ["Each spike is one shot. A slow or uneven beat means the cycle is drifting from standard.", "The bar under each machine is order coverage: hours of work before it runs dry. Click a machine to act."],
      render: () => <FloorHome machines={machines} setMachines={setMachines} />,
    },
    { id: "moulds", label: "Moulds", count: moulds.filter((m) => m.shots >= m.pmAt * 0.9).length, title: "Moulds", blurb: "Every mould, its shot count against PM, and where it is", icon: Wrench, render: () => <MouldsTab moulds={moulds} setMoulds={setMoulds} /> },
    { id: "orders", label: "Orders", count: seedOrders.length, title: "Orders & coverage", blurb: "What each machine is making, for whom, and how much is left", icon: ClipboardList, render: () => <OrdersTab machines={machines} /> },
    { id: "material", label: "Material", title: "Polymer & material", blurb: "Polymer bags, regrind and days of cover", icon: Boxes, render: () => <MaterialTab /> },
    { id: "team", label: "People", title: "People", blurb: "Shift in-charges, setters, toolroom and sales", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents on cycles, moulds, material and coverage", icon: Zap, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "Machine PLCs, Tally, WhatsApp and energy meters", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: machine heartbeat ---------------- */

function beatPath(m: Machine, tick: number, idx: number) {
  const W = 160;
  const H = 36;
  const n = 48;
  const cycle = Math.max(2, Math.round(m.actual / 4));
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const t = tick - n + i;
    const x = (i / (n - 1)) * W;
    let y = H * 0.6;
    if (m.status === "Running" || m.status === "Alarm") {
      const phase = ((t % cycle) + cycle) % cycle;
      const jitter = m.status === "Alarm" ? Math.sin(t * 2.3 + idx) * 4 : Math.sin(t * 1.7 + idx) * 1.2;
      y = phase === 0 ? 4 + (m.status === "Alarm" ? Math.abs(Math.sin(t)) * 10 : 0) : phase === 1 ? H - 4 : H * 0.6 + jitter;
    }
    pts.push(`${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

function FloorHome({ machines, setMachines }: { machines: Machine[]; setMachines: React.Dispatch<React.SetStateAction<Machine[]>> }) {
  const desk = useDesk();
  const now = useNow(1000);
  const [opened] = React.useState(() => (typeof window === "undefined" ? 0 : performance.timeOrigin));
  const elapsed = now ? Math.max(0, (now.getTime() - opened) / 1000) : 0;
  const tick = Math.floor(elapsed * 2);
  const [open, setOpen] = React.useState<string | null>(null);
  const [view, setView] = React.useState<"All" | "Needs attention">("All");
  const oee = useDrift(71, 0.3, 3000);
  const machine = machines.find((m) => m.id === open) ?? null;
  const running = machines.filter((m) => m.status === "Running");
  const shotsOf = (m: Machine) => m.shotsBase + (m.actual ? Math.floor(elapsed / m.actual) : 0);
  const partsToday = machines.reduce((a, m) => a + shotsOf(m) * m.cavities, 0);
  const shown = machines.filter((m) => view === "All" || m.status !== "Running" || m.reject > 2 || m.coverH < 10);

  function setStatus(m: Machine, status: Status, msg: string) {
    setMachines((cur) => cur.map((x) => (x.id === m.id ? { ...x, status, actual: status === "Running" && m.status === "Alarm" ? m.std + 0.4 : x.actual, reject: status === "Running" && m.status === "Alarm" ? 1.4 : x.reject } : x)));
    toast.success(msg);
    desk.log(msg, status === "Running" ? "ok" : "info");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Machines running" value={`${running.length} / ${machines.length}`} hint={`${machines.filter((m) => m.status === "Mould change").length} in mould change`} icon={Activity} />
        <Stat label="OEE now" value={`${oee.toFixed(1)}%`} delta="+2%" icon={GaugeIcon} tone="ok" trend={[66, 67, 69, 68, 70, 69, oee]} />
        <Stat label="Parts moulded today" value={partsToday.toLocaleString("en-IN")} hint="all machines, since 7 AM" icon={Package} tone="info" />
        <Stat label="Rejection" value={`${(machines.filter((m) => m.actual).reduce((a, m) => a + m.reject, 0) / Math.max(1, machines.filter((m) => m.actual).length)).toFixed(1)}%`} delta="+0.4%" deltaGood={false} hint="M-03 short shots" icon={AlertTriangle} tone="late" />
      </div>
      <Panel live title="Machine heartbeat" sub="The moulding floor from above. Each spike is a shot." action={<Segmented size="sm" options={["All", "Needs attention"] as const} value={view} onChange={setView} />}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {shown.map((m, idx) => {
            const tone = statusTone[m.status];
            const slow = m.actual && m.actual > m.std * 1.05;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setOpen(m.id)}
                className="group relative rounded-[10px] border bg-d-sunk p-3 text-left transition-transform hover:-translate-y-0.5"
                style={{ borderColor: m.status === "Alarm" ? "var(--d-late)" : "var(--d-line)" }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[13px] font-semibold">{m.id}</span>
                  <span className="font-mono text-[10.5px] text-d-mute">{m.tons} T</span>
                </div>
                <p className="truncate text-[11.5px] text-d-mute">{m.part}</p>
                <svg viewBox="0 0 160 36" className="my-1.5 h-9 w-full" preserveAspectRatio="none">
                  <path d={beatPath(m, tick, idx)} fill="none" stroke={`var(--d-${tone === "neutral" ? "mute" : tone})`} strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                </svg>
                <div className="flex items-center justify-between font-mono text-[10.5px]">
                  <span className={slow ? "text-d-late" : "text-d-mute"}>{m.actual ? `${m.actual}s / ${m.std}s` : m.status}</span>
                  {m.actual > 0 && <span className={m.reject > 2 ? "text-d-late" : "text-d-mute"}>{m.reject}% rej</span>}
                </div>
                <div className="mt-1.5">
                  <Meter value={Math.min(m.coverH, 72)} max={72} tone={m.coverH < 10 ? "late" : m.coverH < 24 ? "warn" : "ok"} height={3} />
                  <p className="mt-0.5 font-mono text-[10px] text-d-mute">{m.coverH ? `${m.coverH} h of work` : "no work"}</p>
                </div>
                {m.status !== "Running" && <span className={`absolute right-2 top-8 h-2 w-2 rounded-full ${m.status === "Alarm" ? "desk-ping bg-d-late" : m.status === "Mould change" ? "bg-d-info" : "bg-d-mute"}`} />}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-[11.5px] text-d-mute">
          {(Object.keys(statusTone) as Status[]).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: `var(--d-${statusTone[s] === "neutral" ? "mute" : statusTone[s]})` }} /> {s}
            </span>
          ))}
        </div>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel icon={ClipboardList} title="Hours of work left" sub="Machines that run dry first">
          <HBars format={(v) => `${v} h`} data={[...machines].sort((a, b) => a.coverH - b.coverH).slice(0, 6).map((m) => ({ label: m.id, sub: m.customer, value: m.coverH, tone: (m.coverH < 10 ? "late" : m.coverH < 24 ? "warn" : "ok") as Tone }))} />
        </Panel>
        <Panel icon={AlertTriangle} title="Rejects by machine" sub="% of shots today">
          <Bars data={machines.filter((m) => m.actual).map((m) => ({ label: m.id, value: m.reject, tone: (m.reject > 2 ? "late" : m.reject > 1.2 ? "warn" : "ok") as Tone, note: m.part }))} format={(v) => `${v}%`} height={150} />
        </Panel>
      </div>

      <Sheet
        open={!!machine}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={machine ? `${machine.tons} T · setter ${machine.setter}` : ""}
        title={machine ? `${machine.id} · ${machine.part}` : ""}
        sub={machine ? `${machine.customer} · mould ${machine.mould} · ${machine.status}` : ""}
        footer={
          machine && (
            <>
              <Btn icon={Phone} disabled={machine.setter === "—"} onClick={() => { toast.success(`${machine.setter} called to ${machine.id}`, { description: "Alert sent on WhatsApp and the floor buzzer" }); desk.log(`${machine.setter} called to ${machine.id}`, "info"); }}>
                Call setter
              </Btn>
              {machine.status === "Running" && (
                <Btn icon={RefreshCw} onClick={() => setStatus(machine, "Mould change", `${machine.id} stopped for mould change`)}>
                  Start mould change
                </Btn>
              )}
              {machine.status === "Idle" ? (
                <Btn variant="solid" onClick={() => { setMachines((cur) => cur.map((x) => (x.id === machine.id ? { ...x, status: "Mould change", part: "Mug 500 ml", mould: "MD-075", customer: "Vardaan Home", cavities: 4, std: 18, material: "PP copo", setter: "Hardik", coverH: 40 } : x))); toast.success("MD-075 mug mould going on M-10", { description: "40 hours of work for the Vardaan Home range" }); desk.log("M-10 loading MD-075 mug mould", "ok"); }}>
                  Load mug mould
                </Btn>
              ) : machine.status !== "Running" ? (
                <Btn variant="solid" onClick={() => setStatus(machine, "Running", `${machine.id} back running${machine.status === "Alarm" ? ", alarm cleared" : ", first-off approved"}`)}>
                  {machine.status === "Alarm" ? "Clear alarm" : "Approve first-off"}
                </Btn>
              ) : null}
            </>
          )
        }
      >
        {machine && (
          <div className="space-y-4">
            <svg viewBox="0 0 160 36" className="h-14 w-full rounded-[8px] bg-d-sunk" preserveAspectRatio="none">
              <path d={beatPath(machine, tick, 0)} fill="none" stroke="var(--d-accent)" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
            </svg>
            <KV
              items={[
                { k: "Cycle, actual / standard", v: machine.actual ? `${machine.actual} s / ${machine.std} s` : "—" },
                { k: "Cavities", v: machine.cavities || "—" },
                { k: "Shots today", v: machine.actual ? shotsOf(machine).toLocaleString("en-IN") : "—" },
                { k: "Rejection", v: `${machine.reject}%` },
                { k: "Material", v: machine.material },
                { k: "Work left", v: machine.coverH ? `${machine.coverH} hours` : "None" },
              ]}
            />
            {machine.status === "Alarm" && <p className="rounded-[8px] bg-d-soft px-3 py-2.5 text-[13px]">Cycle Watcher: barrel zone 3 is 12°C under setting. Likely a weak heater band. Short shots will stop once it is replaced; a spare is in the maintenance cupboard.</p>}
            {machine.status === "Idle" && <p className="rounded-[8px] bg-d-soft px-3 py-2.5 text-[13px]">Order Coverage: no job planned. The mug mould MD-075 (4 cavities) fits this machine and dealers are short of 500 ml mugs.</p>}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Moulds ---------------- */

function MouldsTab({ moulds, setMoulds }: { moulds: Mould[]; setMoulds: React.Dispatch<React.SetStateAction<Mould[]>> }) {
  const desk = useDesk();
  return (
    <div className="space-y-5">
      <Panel title="Mould register" sub="PM is due at the shot count set for each mould">
        <DataTable
          rows={moulds}
          rowKey={(m) => m.id}
          search={(m) => `${m.id} ${m.part} ${m.where}`}
          searchPlaceholder="Search mould or part"
          filter={{ get: (m) => m.condition, options: ["Good", "Watch", "Toolroom"] }}
          columns={[
            { key: "id", label: "Mould", render: (m) => <span className="font-mono font-semibold">{m.id}</span> },
            { key: "p", label: "Part", render: (m) => m.part, sort: (m) => m.part },
            { key: "c", label: "Cav", align: "right", render: (m) => <span className="tnum font-mono">{m.cavities}</span> },
            {
              key: "s",
              label: "Shots to PM",
              render: (m) => (
                <div className="flex min-w-[140px] items-center gap-2">
                  <Meter value={m.shots} max={m.pmAt} tone={m.shots >= m.pmAt ? "late" : m.shots >= m.pmAt * 0.9 ? "warn" : "ok"} />
                  <span className="font-mono text-[11px] text-d-mute">{Math.round((m.shots / m.pmAt) * 100)}%</span>
                </div>
              ),
              sort: (m) => m.shots / m.pmAt,
            },
            { key: "w", label: "Where", render: (m) => <span className="text-d-mute">{m.where}</span>, wide: true },
            { key: "k", label: "", render: (m) => <Pill tone={m.condition === "Good" ? "ok" : m.condition === "Watch" ? "warn" : "info"}>{m.condition}</Pill> },
            {
              key: "a",
              label: "",
              align: "right",
              render: (m) =>
                m.condition !== "Toolroom" && m.shots >= m.pmAt * 0.9 ? (
                  <Btn
                    size="sm"
                    variant="soft"
                    icon={Wrench}
                    onClick={() => {
                      setMoulds((cur) => cur.map((x) => (x.id === m.id ? { ...x, condition: "Toolroom" } : x)));
                      toast.success(`${m.id} booked for PM`, { description: "Ketan in the toolroom, Saturday" });
                      desk.log(`${m.id} booked for PM`, "warn");
                    }}
                  >
                    Book PM
                  </Btn>
                ) : null,
            },
          ]}
        />
      </Panel>
      <Panel icon={RefreshCw} title="Mould changes today" sub="Setter plan for both shifts">
        <ul className="divide-y divide-d-line text-[13px]">
          {[
            ["10:40", "M-06", "MD-131 air-filter housing in", "Mehul", "info"],
            ["15:00", "M-09", "MD-119 caps out for PM after the last 37,000 caps", "Hardik", "warn"],
            ["Night", "M-10", "MD-075 mug, if Riddhi confirms dealers", "Hardik", "neutral"],
          ].map(([at, m, what, who, tone]) => (
            <li key={m} className="flex items-center gap-3 py-2.5">
              <span className="w-12 font-mono text-[12px] text-d-accent">{at}</span>
              <span className="w-12 font-mono font-semibold">{m}</span>
              <span className="min-w-0 flex-1">{what}</span>
              <Pill tone={tone as Tone}>{who}</Pill>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

/* ---------------- Orders ---------------- */

function OrdersTab({ machines }: { machines: Machine[] }) {
  const desk = useDesk();
  const total = seedOrders.reduce((a, o) => a + o.value, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Open orders" value={inr(total, { compact: true })} hint={`${seedOrders.length} orders`} icon={ClipboardList} />
        <Stat label="Due this week" value="3" hint="caps, impellers, drip" icon={AlertTriangle} tone="warn" />
        <Stat label="Machines with no work" value={machines.filter((m) => m.coverH === 0).length} hint="M-10" icon={Cog} tone="late" />
      </div>
      <Panel title="Orders" sub="Each order against its machine">
        <DataTable
          rows={seedOrders}
          rowKey={(o) => o.id}
          search={(o) => `${o.id} ${o.customer} ${o.part}`}
          searchPlaceholder="Search customer or part"
          columns={[
            { key: "id", label: "Order", render: (o) => <span className="font-mono text-[12px]">{o.id}</span> },
            { key: "c", label: "Customer", render: (o) => <span className="font-medium">{o.customer}</span>, sort: (o) => o.customer },
            { key: "p", label: "Part", render: (o) => <span className="text-d-mute">{o.part}</span>, wide: true },
            {
              key: "m",
              label: "Done",
              render: (o) => (
                <div className="flex min-w-[130px] items-center gap-2">
                  <Meter value={o.made} max={o.qty} />
                  <span className="font-mono text-[11px] text-d-mute">{Math.round((o.made / o.qty) * 100)}%</span>
                </div>
              ),
              sort: (o) => o.made / o.qty,
            },
            { key: "mc", label: "Machine", render: (o) => <span className="font-mono text-[12px]">{o.machine}</span> },
            { key: "d", label: "Due", render: (o) => <span className="font-mono text-[12px]">{o.due}</span> },
            { key: "v", label: "Value", align: "right", render: (o) => <span className="tnum font-mono">{inr(o.value, { compact: true })}</span>, sort: (o) => o.value },
          ]}
          bulk={[{ label: "Send dispatch plan", run: (k) => { toast.success(`Dispatch plan sent for ${k.length} orders`); desk.log(`Dispatch plan sent for ${k.length} orders`, "info"); } }]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Material ---------------- */

function MaterialTab() {
  const desk = useDesk();
  const rate = useDrift(98.5, 0.15, 3000);
  return (
    <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
      <Panel icon={Boxes} title="Polymer on hand" sub="Tonnes, with daily use and days of cover">
        <HBars data={materials} format={(v) => `${v} t`} />
      </Panel>
      <Panel icon={Package} title="Purchase approvals" sub={`PP copolymer at ₹${rate.toFixed(1)}/kg, Shubh Polymers, Ahmedabad`}>
        <ApprovalQueue
          items={[
            { id: "PO-PP", title: "PP copolymer, 25 t", sub: "Buckets, lids, chairs · 3.5 days cover now", amount: inr(rate * 25000), meta: "Urgent", tone: "late" },
            { id: "PO-NR", title: "Noryl GF, 1 t", sub: "Impellers · 400 kg left", amount: inr(412000), meta: "M-03" },
            { id: "PO-MB", title: "Blue masterbatch, 500 kg", sub: "Bucket colour for Morbi dealers", amount: inr(96000), meta: "Home" },
          ]}
          onDecide={(id, d) => d && desk.log(`${id} ${d}`, d === "approved" ? "ok" : "warn")}
        />
      </Panel>
    </div>
  );
}
