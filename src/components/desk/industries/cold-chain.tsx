"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  BatteryCharging,
  ClipboardList,
  DoorOpen,
  Fuel,
  IndianRupee,
  Package,
  Phone,
  Snowflake,
  Thermometer,
  Timer,
  Truck,
  Users,
  Wrench,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, HeatGrid, Sparkline } from "../charts";
import { Checklist, DataTable } from "../data";
import { AgentsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Himalaya Cold Chain, Agra. Fictional multi-commodity cold
   store: potato chambers, a frozen chamber, apples, dairy, dry fruit,
   plus 5 reefer trucks.
   ============================================================ */

type Chamber = {
  id: string;
  name: string;
  goods: string;
  set: number;
  lo: number;
  hi: number;
  temp: number;
  rh: number;
  fill: number;
  bags: number;
  door: "Closed" | "Open";
  compressor: "Running" | "Idle" | "Tripped";
  history: number[];
};

function hist(base: number, wobble: number, tail: number[] = []) {
  const h = Array.from({ length: 24 - tail.length }, (_, i) => Math.round((base + Math.sin(i * 0.9) * wobble) * 10) / 10);
  return [...h, ...tail];
}

const seedChambers: Chamber[] = [
  { id: "C1", name: "Chamber 1", goods: "Potato, table (3797, Kufri Bahar)", set: 3, lo: 2, hi: 4, temp: 3.1, rh: 91, fill: 96, bags: 22400, door: "Closed", compressor: "Running", history: hist(3, 0.25) },
  { id: "C2", name: "Chamber 2", goods: "Potato, table (Chipsona)", set: 3, lo: 2, hi: 4, temp: 3.3, rh: 90, fill: 94, bags: 21900, door: "Closed", compressor: "Idle", history: hist(3.2, 0.2) },
  { id: "C3", name: "Chamber 3", goods: "Seed potato (Kufri Pukhraj)", set: 2.5, lo: 2, hi: 3.5, temp: 2.7, rh: 93, fill: 98, bags: 22800, door: "Closed", compressor: "Running", history: hist(2.6, 0.2) },
  { id: "C4", name: "Chamber 4", goods: "Frozen: ice cream, peas, paratha", set: -18, lo: -20, hi: -16, temp: -15.2, rh: 70, fill: 72, bags: 6400, door: "Open", compressor: "Running", history: hist(-18, 0.4, [-17.6, -17.1, -16.4, -15.8, -15.2]) },
  { id: "C5", name: "Chamber 5", goods: "Apples, Himachal (Royal Delicious)", set: 1, lo: 0, hi: 2, temp: 0.9, rh: 92, fill: 81, bags: 14200, door: "Closed", compressor: "Running", history: hist(1, 0.2) },
  { id: "C6", name: "Chamber 6", goods: "Dairy, chilled: paneer, butter", set: 3.5, lo: 2, hi: 5, temp: 4.4, rh: 82, fill: 66, bags: 3900, door: "Closed", compressor: "Running", history: hist(3.8, 0.3, [4.1, 4.3, 4.4]) },
  { id: "C7", name: "Chamber 7", goods: "Potato, table (3797)", set: 3, lo: 2, hi: 4, temp: 3.4, rh: 89, fill: 88, bags: 20400, door: "Closed", compressor: "Idle", history: hist(3.3, 0.2) },
  { id: "C8", name: "Chamber 8", goods: "Dry fruit, spices, tamarind", set: 8, lo: 5, hi: 10, temp: 7.6, rh: 62, fill: 61, bags: 4800, door: "Closed", compressor: "Idle", history: hist(7.8, 0.4) },
];

const toneOf = (c: Chamber): Tone => (c.temp > c.hi || c.temp < c.lo ? "late" : c.temp > c.hi - (c.hi - c.lo) * 0.2 ? "warn" : "ok");

type Lot = { id: string; client: string; village: string; chamber: string; goods: string; bags: number; inDate: string; rent: number; paid: number; loan: number; outReq?: number };
const seedLots: Lot[] = [
  { id: "L-1184", client: "Ramesh Chand Kushwah", village: "Shamsabad", chamber: "C1", goods: "Potato 3797", bags: 2400, inDate: "18 Mar", rent: 624000, paid: 312000, loan: 480000, outReq: 400 },
  { id: "L-1192", client: "Bansal Aloo Traders", village: "Agra Mandi", chamber: "C2", goods: "Chipsona", bags: 6800, inDate: "21 Mar", rent: 1768000, paid: 1060000, loan: 0, outReq: 1200 },
  { id: "L-1205", client: "Goyal & Sons", village: "Agra Mandi", chamber: "C7", goods: "Potato 3797", bags: 5200, inDate: "24 Mar", rent: 1352000, paid: 676000, loan: 0 },
  { id: "L-1210", client: "Kisan Utpadak Sangathan, Fatehabad", village: "Fatehabad", chamber: "C3", goods: "Seed potato", bags: 9600, inDate: "26 Mar", rent: 2496000, paid: 1248000, loan: 1800000 },
  { id: "L-1233", client: "Mahesh Singh Baghel", village: "Kheragarh", chamber: "C1", goods: "Potato 3797", bags: 1100, inDate: "29 Mar", rent: 286000, paid: 0, loan: 220000 },
  { id: "F-208", client: "Frostee Ice Creams", village: "Sikandra", chamber: "C4", goods: "Ice cream", bags: 3200, inDate: "Monthly", rent: 184000, paid: 184000, loan: 0, outReq: 280 },
  { id: "F-211", client: "Braj Frozen Foods", village: "Mathura", chamber: "C4", goods: "Peas, paratha", bags: 3200, inDate: "Monthly", rent: 152000, paid: 0, loan: 0 },
  { id: "A-091", client: "Kinnaur Orchards Co.", village: "Shimla", chamber: "C5", goods: "Apples", bags: 14200, inDate: "14 Oct", rent: 852000, paid: 426000, loan: 0, outReq: 900 },
  { id: "D-044", client: "Krishna Dairy Udyog", village: "Mathura", chamber: "C6", goods: "Paneer, butter", bags: 3900, inDate: "Weekly", rent: 96000, paid: 48000, loan: 0 },
  { id: "S-017", client: "Kashi Dry Fruits", village: "Agra", chamber: "C8", goods: "Almonds, raisins", bags: 4800, inDate: "2 Aug", rent: 211200, paid: 211200, loan: 0 },
];

type Reefer = { no: string; driver: string; route: string; load: string; set: number; temp: number; progress: number; eta: string; status: "On route" | "Loading" | "Delivered" | "Alert" };
const seedReefers: Reefer[] = [
  { no: "UP80 GT 4412", driver: "Satish Yadav", route: "Agra → Azadpur, Delhi", load: "Apples, 900 crates", set: 1, temp: 1.4, progress: 68, eta: "2:40 PM", status: "On route" },
  { no: "UP80 HT 1907", driver: "Pappu Khan", route: "Agra → Jaipur", load: "Ice cream, 280 cartons", set: -20, temp: -17.9, progress: 41, eta: "5:15 PM", status: "Alert" },
  { no: "UP85 AT 3321", driver: "Rajesh Kumar", route: "Mathura → Agra", load: "Paneer, butter", set: 3, temp: 3.2, progress: 92, eta: "12:20 PM", status: "On route" },
  { no: "UP80 KT 0582", driver: "Vikram Jatav", route: "Agra → Lucknow", load: "Frozen peas, 9 t", set: -18, temp: -18.4, progress: 0, eta: "Leaves 3 PM", status: "Loading" },
  { no: "UP80 GT 7765", driver: "Naresh Tomar", route: "Agra → Gwalior", load: "Seed potato, 600 bags", set: 3, temp: 3.6, progress: 100, eta: "Delivered 9:50 AM", status: "Delivered" },
];

const team: TeamMember[] = [
  { name: "Harish Chaudhary", role: "Owner", status: "Busy", load: 86, focus: "Chamber 4 door and the Frostee reefer alert", tasks: [{ title: "Call Frostee about Jaipur load", due: "now" }, { title: "Bank on potato loans", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2004" },
  { name: "Mukesh Sharma", role: "Plant operator, day", status: "On floor", load: 88, focus: "Chamber 4 recovery", tasks: [{ title: "Close C4 door, check gasket", due: "now" }, { title: "Ammonia level log", due: "12:00", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2010" },
  { name: "Ravi Kant", role: "Gate and loading", status: "On floor", load: 72, focus: "1,200 bags out for Bansal", tasks: [{ title: "Gate pass Bansal 1,200 bags", due: "11:30" }, { title: "Load Lucknow reefer", due: "2:30" }], week: [1, 1, 1, 1, 1, 0], since: "2015" },
  { name: "Seema Agarwal", role: "Accounts and rent", status: "On floor", load: 66, focus: "Rent dues before potato season out-loading", tasks: [{ title: "Rent reminders, 14 farmers", due: "4:00" }], week: [1, 1, 1, 1, 1, 0], since: "2012" },
  { name: "Imtiyaz Qureshi", role: "Refrigeration mechanic", status: "In field", load: 58, focus: "On call; checking C6 evaporator coil", tasks: [{ title: "Defrost C6 coil", due: "1:00" }], week: [1, 1, 0, 1, 1, 1], since: "2013" },
  { name: "Om Prakash", role: "Fleet supervisor", status: "Busy", load: 74, focus: "Jaipur reefer temperature", tasks: [{ title: "Call Pappu on reefer unit", due: "now" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
];

const agents: WorkforceAgent[] = [
  { name: "Chamber Sentinel", role: "Watches every chamber sensor and door every minute", icon: Thermometer, status: "Needs you", runsToday: 1440, hoursSaved: 6, accuracy: 99, last: "just now", skills: ["Sensors", "Door switches", "Alarms"], schedule: "Every minute, all night", inbox: [{ title: "Chamber 4 at −15.2 °C, door open 14 min", detail: "Rising 0.6° every 10 min. Ice cream starts to suffer above −15. Mukesh has been called." }], log: ["C6 nudging 4.4 °C, coil frosting", "C4 door opened 11:16 AM", "Night: all chambers in band"] },
  { name: "Reefer Watch", role: "Tracks reefer GPS and box temperature", icon: Truck, status: "Needs you", runsToday: 96, hoursSaved: 3, accuracy: 95, last: "2 min ago", skills: ["GPS", "Reefer telemetry"], schedule: "Every 5 min on route", inbox: [{ title: "Jaipur reefer at −17.9 °C, set −20", detail: "Unit cycling off at highway stops. Driver to keep engine on at Bharatpur." }], log: ["Gwalior delivery done 9:50 AM", "Delhi apples on time"] },
  { name: "Rent Keeper", role: "Works out rent, loans and gate passes per lot", icon: IndianRupee, status: "Running", runsToday: 6, hoursSaved: 4, accuracy: 97, last: "30 min ago", skills: ["Rent per bag", "Loan ledger", "Tally"], schedule: "On every gate pass", log: ["Blocked gate pass for L-1233: rent unpaid", "Bansal 1,200 bags cleared"] },
  { name: "Power Planner", role: "Plans DG run and load on grid cuts", icon: Zap, status: "Running", runsToday: 4, hoursSaved: 2, accuracy: 93, last: "1 h ago", skills: ["Grid schedule", "DG fuel", "Load shedding"], schedule: "On every grid cut", log: ["Grid cut 2:10–3:40 AM, DG ran 1.5 h", "Diesel order due Friday"] },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "cold-chain",
  company: "Himalaya Cold Chain",
  brand: "Himalaya",
  city: "Agra",
  state: "UP",
  icon: Snowflake,
  tagline: "8 chambers · 1.17 lakh bags and cartons in store · 5 reefer trucks · 42 people on Shamsabad Road",
  owner: { name: "Harish Chaudhary", first: "Harish", initials: "HC", role: "Owner" },
  theme: {
    variant: "control",
    paper: "#07131d",
    panel: "#0d1d2b",
    sunk: "#061019",
    ink: "#e4f1fb",
    mute: "#86a0b5",
    line: "#1a3043",
    accent: "#7dd3fc",
    accentInk: "#04202f",
    soft: "#0f2c40",
    ok: "#3fcf8e",
    warn: "#f5b14a",
    late: "#f2626b",
    info: "#a5b4fc",
    heading: "mono",
  },
  pulse: [
    { label: "Chambers in band", value: "7 / 8", delta: "-1", good: false, trend: [8, 8, 8, 8, 8, 8, 7], tone: "warn", module: "chambers" },
    { label: "Bags in store", value: "1.17 L", delta: "+1,200", trend: [1.08, 1.1, 1.12, 1.13, 1.15, 1.16, 1.17], module: "lots" },
    { label: "Rent outstanding", value: "₹38.6 L", delta: "-₹3.1 L", good: true, trend: [52, 49, 47, 45, 44, 41.7, 38.6], tone: "warn", module: "lots" },
    { label: "Reefers on road", value: "3", delta: "1 alert", good: false, trend: [2, 3, 3, 4, 3, 3, 3], tone: "late", module: "reefers" },
    { label: "DG diesel", value: "62%", delta: "-8%", good: false, trend: [90, 86, 80, 78, 72, 70, 62], tone: "info", module: "power" },
  ],
  agenda: [
    { at: 8, title: "Night log review", detail: "1 grid cut, DG ran 1.5 h", tone: "neutral", module: "power" },
    { at: 11.5, title: "Bansal out-loading", detail: "1,200 bags from Chamber 2", count: 1200, tone: "accent", module: "lots" },
    { at: 12, title: "Chamber 4 recovery check", detail: "Door left open 14 min", tone: "late", module: "chambers" },
    { at: 15, title: "Bank: loans against potato", detail: "₹25 L outstanding to farmers", tone: "info", module: "lots" },
    { at: 15, title: "Lucknow reefer leaves", detail: "9 t frozen peas", tone: "ok", module: "reefers" },
    { at: 18, title: "Ammonia plant check", detail: "Oil, pressure, leak test", tone: "warn", module: "power" },
  ],
  activity: [
    { time: "11:30 AM", text: "Chamber Sentinel: C4 at −15.2 °C, door open since 11:16", tone: "late" },
    { time: "11:12 AM", text: "Reefer Watch: Jaipur ice-cream load at −17.9 °C", tone: "warn" },
    { time: "10:45 AM", text: "Bansal Aloo Traders paid ₹3.1 L rent by RTGS", tone: "ok" },
    { time: "9:50 AM", text: "Seed potato delivered at Gwalior, 600 bags", tone: "ok" },
    { time: "3:40 AM", text: "Grid back after 1.5 h; DG used 38 litres", tone: "info" },
  ],
  asks: [
    { q: "What's wrong with Chamber 4?", a: "The door has been open since 11:16 AM, about 14 minutes, during the Frostee pick. Temperature rose from −18 to −15.2 °C and is climbing about 0.6° every 10 minutes.\n\n6,400 cartons are inside: Frostee ice cream (3,200) and Braj Frozen Foods peas and paratha (3,200). Ice cream gets icy above −15 °C.\n\nMukesh is closing it now. With the door shut, the plant pulls it back to −18 in about 50 minutes. Log the excursion for Frostee's audit.", sources: ["Chamber sensors", "Door switch log"] },
    { q: "How much rent is still due?", a: "₹38.6 L across 8 lots. The potato lots carry most of it: Fatehabad farmers' group ₹12.5 L, Bansal ₹7.1 L, Goyal & Sons ₹6.8 L.\n\nMahesh Singh Baghel (L-1233) has paid nothing on ₹2.86 L and also has a ₹2.2 L loan against his 1,100 bags, so Rent Keeper is holding his gate passes. Loans to farmers against stored potato total ₹25 L.", sources: ["Rent ledger", "Loan ledger", "Tally"] },
    { q: "Is the Jaipur ice-cream load safe?", a: "For now. The box is at −17.9 °C against a −20 set point. The reefer unit cycles off when Pappu stops with the engine off. At −17.9 the product is fine; above −15 Frostee will reject it.\n\nOm Prakash has told him to keep the engine running at the Bharatpur stop. ETA Jaipur 5:15 PM.", sources: ["Reefer telemetry", "GPS"] },
    { q: "How long can we run on the DG?", a: "Diesel is at 62% of 5,000 litres, about 3,100 litres. At full plant load the DG burns about 26 litres an hour, so roughly 119 hours. With last week's grid cuts (5.5 h a night on average), that lasts about 3 weeks. Power Planner suggests ordering 2,000 litres on Friday before the year-end price change.", sources: ["DG fuel sensor", "Grid log"] },
  ],
  run: {
    label: "Runs every 15 minutes. Alarms fire in between.",
    title: "Cold store sweep",
    steps: [
      { text: "Read 8 chambers: temperature, humidity, doors, compressors", result: "C4 out of band, C6 near the top" },
      { text: "Check 5 reefers on GPS and box temperature", result: "Jaipur load 2.1° warm" },
      { text: "Match gate passes against rent and loans", result: "1 pass held, L-1233" },
      { text: "Check grid, DG fuel and plant pressures", result: "Diesel 62%, plant normal" },
      { text: "Draft alerts and client messages", result: "Frostee excursion note, 14 rent reminders" },
    ],
    outcome: "Close Chamber 4 and log the excursion for Frostee. Defrost Chamber 6's coil before it crosses 5 °C. Keep the Jaipur reefer running at stops. Send 14 rent reminders before potato out-loading peaks.",
    actions: ["Log C4 excursion", "Defrost C6 coil", "Call Pappu on the Jaipur reefer", "Send rent reminders"],
  },
};

/* ============================================================
   Live sensors
   ============================================================ */

function useChambers() {
  const [chambers, setChambers] = React.useState(seedChambers);
  React.useEffect(() => {
    const id = window.setInterval(() => {
      setChambers((cur) =>
        cur.map((c) => {
          const drift = c.door === "Open" ? 0.006 : (c.set - c.temp) * (c.set < 0 ? 0.02 : 0.006);
          const noise = (Math.random() - 0.5) * 0.06;
          const temp = Math.round((c.temp + drift + noise) * 100) / 100;
          return { ...c, temp, history: [...c.history.slice(0, -1), Math.round(temp * 10) / 10] };
        }),
      );
    }, 2500);
    return () => window.clearInterval(id);
  }, []);
  return [chambers, setChambers] as const;
}

/* ============================================================
   Desk
   ============================================================ */

export default function ColdChainDesk() {
  const [chambers, setChambers] = useChambers();
  const out = chambers.filter((c) => toneOf(c) === "late").length;

  const modules: DeskModule[] = [
    {
      id: "chambers",
      label: "Chambers",
      count: out,
      title: "Chamber temperature board",
      blurb: "Every chamber's temperature live against its band, with doors, compressors and fill",
      icon: Thermometer,
      notes: ["Each tile is a chamber. The big number is live; the bar shows where it sits in its safe band.", "Amber is near the top of the band, red is outside it. Door and compressor state come from the plant.", "Click a chamber for 24 hours of readings, the lots inside, and to close a door, defrost or alert clients."],
      render: () => <ChamberBoard chambers={chambers} setChambers={setChambers} />,
    },
    { id: "lots", label: "Lots & rent", count: seedLots.filter((l) => l.outReq).length, title: "Lots, rent and gate passes", blurb: "Who has what in which chamber, rent and loans against it, and bags going out", icon: Package, render: () => <LotsTab /> },
    { id: "reefers", label: "Reefer trucks", count: seedReefers.filter((r) => r.status === "Alert").length, title: "Reefer trucks", blurb: "Five reefers on route with box temperature against set point", icon: Truck, render: () => <ReefersTab /> },
    { id: "power", label: "Power & plant", count: 1, title: "Power backup and plant", blurb: "Grid cuts, DG diesel, and the ammonia plant's daily checks", icon: Zap, render: () => <PowerTab /> },
    { id: "team", label: "People", title: "People", blurb: "Plant operators, gate, mechanics, fleet and accounts", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents on chambers, reefers, rent and power", icon: Timer, render: () => <AgentsModule agents={agents} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ============================================================
   Signature: chamber temperature board
   ============================================================ */

function ChamberBoard({ chambers, setChambers }: { chambers: Chamber[]; setChambers: React.Dispatch<React.SetStateAction<Chamber[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [view, setView] = React.useState<"All" | "Potato" | "Others">("All");
  const chamber = chambers.find((c) => c.id === open) ?? null;
  const shown = chambers.filter((c) => view === "All" || (view === "Potato" ? c.goods.toLowerCase().includes("potato") : !c.goods.toLowerCase().includes("potato")));
  const load = useDrift(312, 4, 2000);
  const totalBags = chambers.reduce((a, c) => a + c.bags, 0);

  function patch(id: string, p: Partial<Chamber>, msg: string, tone?: Tone) {
    setChambers((cur) => cur.map((c) => (c.id === id ? { ...c, ...p } : c)));
    toast.success(msg);
    desk.log(msg, tone);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="In band" value={`${chambers.filter((c) => toneOf(c) !== "late").length} / ${chambers.length}`} hint="live, every 2.5 s" icon={Thermometer} tone={chambers.some((c) => toneOf(c) === "late") ? "late" : "ok"} />
        <Stat label="Bags and cartons in store" value={totalBags.toLocaleString("en-IN")} hint={`${Math.round(chambers.reduce((a, c) => a + c.fill, 0) / chambers.length)}% full`} icon={Package} />
        <Stat label="Plant load" value={`${Math.round(load)} kW`} hint="on grid since 3:40 AM" icon={Zap} tone="info" trend={[290, 300, 318, 305, 296, 310, load]} />
        <Stat label="Doors open" value={chambers.filter((c) => c.door === "Open").length} hint="alarm after 5 min" icon={DoorOpen} tone={chambers.some((c) => c.door === "Open") ? "warn" : "ok"} />
      </div>

      <Panel live title="Chambers" sub="Live temperature against each chamber's safe band" action={<Segmented size="sm" options={["All", "Potato", "Others"] as const} value={view} onChange={setView} />}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {shown.map((c, i) => {
            const tone = toneOf(c);
            const span = c.hi - c.lo;
            const pos = Math.max(-0.15, Math.min(1.15, (c.temp - c.lo) / span));
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setOpen(c.id)}
                className="desk-rise desk-scan relative overflow-hidden rounded-[12px] border p-4 text-left transition-transform hover:-translate-y-0.5"
                style={{ animationDelay: `${i * 50}ms`, borderColor: tone === "late" ? "var(--d-late)" : "var(--d-line)", boxShadow: tone === "late" ? "0 0 0 1px var(--d-late), 0 0 32px -8px var(--d-late)" : undefined, background: "var(--d-panel)" }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-d-mute">{c.name}</p>
                    <p className="mt-0.5 truncate text-[12.5px]">{c.goods}</p>
                  </div>
                  {c.door === "Open" ? <Pill tone="late"><DoorOpen className="h-3 w-3" /> Open</Pill> : <Pill tone={c.compressor === "Running" ? "info" : "neutral"}>{c.compressor}</Pill>}
                </div>
                <p className="desk-h tnum mt-3 text-[36px] font-semibold leading-none tracking-tight" style={{ color: tone === "ok" ? "var(--d-ink)" : `var(--d-${tone})` }}>
                  {c.temp > 0 ? "+" : ""}
                  {c.temp.toFixed(1)}
                  <span className="ml-1 text-[15px] text-d-mute">°C</span>
                </p>
                <div className="relative mt-3 h-2 rounded-full bg-d-sunk">
                  <span className="absolute inset-y-0 left-[12%] right-[12%] rounded-full" style={{ background: "color-mix(in oklab, var(--d-ok) 30%, transparent)" }} />
                  <span className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-d-panel transition-[left] duration-700" style={{ left: `${12 + pos * 76}%`, background: `var(--d-${tone})` }} />
                </div>
                <p className="mt-1 flex justify-between font-mono text-[10.5px] text-d-mute">
                  <span>{c.lo}°</span>
                  <span>set {c.set}°</span>
                  <span>{c.hi}°</span>
                </p>
                <div className="mt-2 opacity-80">
                  <Sparkline data={c.history} tone={tone} height={28} />
                </div>
                <p className="mt-2 flex justify-between text-[11.5px] text-d-mute">
                  <span>RH {c.rh}%</span>
                  <span>{c.fill}% full · {c.bags.toLocaleString("en-IN")}</span>
                </p>
              </button>
            );
          })}
        </div>
      </Panel>

      <Sheet
        open={!!chamber}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={chamber ? `${chamber.name} · band ${chamber.lo}° to ${chamber.hi}°` : ""}
        title={chamber?.goods ?? ""}
        sub={chamber ? `Now ${chamber.temp.toFixed(1)} °C · RH ${chamber.rh}% · door ${chamber.door.toLowerCase()} · compressor ${chamber.compressor.toLowerCase()}` : ""}
        width={540}
        footer={
          chamber && (
            <>
              {chamber.door === "Open" && (
                <Btn variant="solid" icon={DoorOpen} onClick={() => patch(chamber.id, { door: "Closed", compressor: "Running" }, `${chamber.name} door closed, pulling down`, "ok")}>
                  Close door
                </Btn>
              )}
              <Btn icon={Snowflake} onClick={() => patch(chamber.id, { set: Math.round((chamber.set - 0.5) * 10) / 10 }, `${chamber.name} set point lowered to ${chamber.set - 0.5} °C`)}>
                Lower set 0.5°
              </Btn>
              <Btn icon={Wrench} onClick={() => { toast.success("Imtiyaz called", { description: `Defrost and coil check, ${chamber.name}` }); desk.log(`Mechanic sent to ${chamber.name}`, "info"); }}>
                Send mechanic
              </Btn>
              <Btn icon={Phone} onClick={() => { const n = seedLots.filter((l) => l.chamber === chamber.id).length; toast.success(`${n} client${n === 1 ? "" : "s"} informed on WhatsApp`, { description: "With the temperature log attached" }); desk.log(`Clients of ${chamber.name} sent the temperature log`); }}>
                Tell clients
              </Btn>
            </>
          )
        }
      >
        {chamber && (
          <div className="space-y-5">
            <AreaChart
              height={180}
              labels={Array.from({ length: 24 }, (_, i) => `${(i + 12) % 24}:00`)}
              format={(v) => `${v.toFixed(1)}°`}
              series={[
                { name: "Temperature", data: chamber.history, tone: toneOf(chamber) === "late" ? "late" : "accent" },
                { name: "Top of band", data: chamber.history.map(() => chamber.hi), tone: "warn", dashed: true },
              ]}
            />
            <KV items={[{ k: "Set point", v: `${chamber.set} °C` }, { k: "Fill", v: `${chamber.fill}%` }, { k: "Bags / cartons", v: chamber.bags.toLocaleString("en-IN") }, { k: "Humidity", v: `${chamber.rh}%` }]} />
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Lots in this chamber</p>
              <ul className="space-y-1.5">
                {seedLots.filter((l) => l.chamber === chamber.id).map((l) => (
                  <li key={l.id} className="flex items-center justify-between rounded-[8px] border border-d-line px-3 py-2 text-[12.5px]">
                    <span>
                      <span className="font-mono text-d-mute">{l.id}</span> {l.client}
                    </span>
                    <span className="tnum font-mono">{l.bags.toLocaleString("en-IN")}</span>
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

/* ============================================================
   Lots, rent and gate passes
   ============================================================ */

function LotsTab() {
  const desk = useDesk();
  const [lots, setLots] = React.useState(seedLots);
  const [open, setOpen] = React.useState<Lot | null>(null);
  const due = lots.reduce((a, l) => a + l.rent - l.paid, 0);
  const loans = lots.reduce((a, l) => a + l.loan, 0);

  function release(l: Lot) {
    if (l.paid === 0 && l.loan > 0) {
      toast.error("Gate pass held", { description: "No rent paid and a loan is open against this lot" });
      desk.log(`Gate pass refused for ${l.id}: rent and loan unpaid`, "late");
      return;
    }
    const n = l.outReq ?? 200;
    setLots((cur) => cur.map((x) => (x.id === l.id ? { ...x, bags: x.bags - n, outReq: undefined } : x)));
    toast.success(`Gate pass: ${n.toLocaleString("en-IN")} bags out`, { description: `${l.client} · ${l.chamber}` });
    desk.log(`Gate pass issued: ${n} bags for ${l.client}`, "ok");
    setOpen(null);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Rent outstanding" value={inr(due, { compact: true })} hint="season to date" icon={IndianRupee} tone="warn" />
        <Stat label="Loans against stock" value={inr(loans, { compact: true })} hint="3 farmer lots" icon={ClipboardList} tone="info" />
        <Stat label="Out requests today" value={lots.filter((l) => l.outReq).length} hint={`${lots.reduce((a, l) => a + (l.outReq ?? 0), 0).toLocaleString("en-IN")} bags/cartons`} icon={Package} />
        <Stat label="Rent per potato bag" value="₹260" hint="50 kg, per season" icon={Snowflake} />
      </div>
      <Panel title="Lots" sub="Click a lot to issue a gate pass or remind about rent">
        <DataTable
          rows={lots}
          rowKey={(l) => l.id}
          search={(l) => `${l.id} ${l.client} ${l.village} ${l.goods}`}
          searchPlaceholder="Search lot, client or village"
          filter={{ get: (l) => l.chamber, options: ["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8"] }}
          onRow={setOpen}
          bulk={[{ label: "Send rent reminders", run: (keys) => { toast.success(`${keys.length} reminders sent`, { description: "WhatsApp and SMS in Hindi" }); desk.log(`${keys.length} rent reminders sent`); } }]}
          columns={[
            { key: "id", label: "Lot", render: (l) => <span className="font-mono text-[12px]">{l.id}</span> },
            { key: "c", label: "Client", render: (l) => <span className="font-medium">{l.client}</span>, sort: (l) => l.client },
            { key: "ch", label: "Chamber", render: (l) => <span className="font-mono text-[12px]">{l.chamber}</span> },
            { key: "b", label: "Bags", align: "right", render: (l) => <span className="tnum font-mono">{l.bags.toLocaleString("en-IN")}</span>, sort: (l) => l.bags },
            { key: "due", label: "Rent due", align: "right", render: (l) => <span className="tnum font-mono" style={{ color: l.paid === 0 && l.rent > 0 ? "var(--d-late)" : undefined }}>{inr(l.rent - l.paid, { compact: true })}</span>, sort: (l) => l.rent - l.paid },
            { key: "out", label: "Out today", render: (l) => (l.outReq ? <Pill tone="info">{l.outReq.toLocaleString("en-IN")}</Pill> : <span className="text-d-mute">—</span>), wide: true },
          ]}
        />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.id} · ${open.chamber} · in since ${open.inDate}` : ""}
        title={open?.client ?? ""}
        sub={open ? `${open.village} · ${open.goods}` : ""}
        footer={
          open && (
            <>
              <Btn icon={Phone} onClick={() => { toast.success("Rent reminder sent", { description: open.client }); desk.log(`Rent reminder sent to ${open.client}`); }}>
                Remind rent
              </Btn>
              <Btn variant="solid" icon={Truck} onClick={() => release(open)}>
                Issue gate pass
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Bags", v: open.bags.toLocaleString("en-IN") }, { k: "Rent for season", v: inr(open.rent) }, { k: "Paid", v: inr(open.paid) }, { k: "Loan against stock", v: open.loan ? inr(open.loan) : "None" }, { k: "Out request", v: open.outReq ? `${open.outReq} bags` : "None" }, { k: "Chamber now", v: `${seedChambers.find((c) => c.id === open.chamber)?.temp.toFixed(1)} °C` }]} />
            <Meter value={open.paid} max={open.rent} tone={open.paid === 0 ? "late" : "ok"} />
            <p className="text-[12.5px] text-d-mute">{Math.round((open.paid / Math.max(1, open.rent)) * 100)}% of rent paid. Gate passes are held if nothing is paid and a loan is open.</p>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ============================================================
   Reefers
   ============================================================ */

function ReefersTab() {
  const desk = useDesk();
  const [reefers, setReefers] = React.useState(seedReefers);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="On route" value={reefers.filter((r) => r.status === "On route" || r.status === "Alert").length} icon={Truck} />
        <Stat label="Box temp alerts" value={reefers.filter((r) => r.status === "Alert").length} hint="over 2° from set" icon={AlertTriangle} tone="late" />
        <Stat label="On-time this month" value="94%" delta="+3%" icon={Timer} tone="ok" />
        <Stat label="Diesel per km" value="₹31.4" hint="reefer unit adds ₹6" icon={Fuel} />
      </div>
      <Panel title="Reefers" sub="Box temperature against set point, live from the reefer units">
        <ul className="divide-y divide-d-line">
          {reefers.map((r) => {
            const off = Math.abs(r.temp - r.set);
            const tone: Tone = r.status === "Delivered" ? "neutral" : off > 2 ? "late" : off > 1 ? "warn" : "ok";
            return (
              <li key={r.no} className="flex flex-wrap items-center gap-4 py-3">
                <div className="min-w-[180px] flex-1">
                  <p className="font-mono text-[12.5px] font-semibold">{r.no}</p>
                  <p className="text-[12.5px]">{r.route}</p>
                  <p className="text-[11.5px] text-d-mute">{r.load} · {r.driver}</p>
                </div>
                <div className="w-44">
                  <Meter value={r.progress} tone={tone === "late" ? "late" : "accent"} />
                  <p className="mt-1 text-[11.5px] text-d-mute">{r.eta}</p>
                </div>
                <p className="tnum w-28 font-mono text-[13px]" style={{ color: `var(--d-${tone === "neutral" ? "mute" : tone})` }}>
                  {r.temp.toFixed(1)}° <span className="text-d-mute">/ {r.set}°</span>
                </p>
                <Pill tone={r.status === "Alert" ? "late" : r.status === "Delivered" ? "neutral" : r.status === "Loading" ? "info" : "ok"}>{r.status}</Pill>
                <Btn size="sm" icon={Phone} onClick={() => { toast.success(`Calling ${r.driver}`, { description: r.no }); desk.log(`Called ${r.driver} on ${r.no}`); }}>
                  Call
                </Btn>
                {r.status === "Alert" && (
                  <Btn size="sm" variant="solid" onClick={() => { setReefers((cur) => cur.map((x) => (x.no === r.no ? { ...x, temp: x.set + 0.8, status: "On route" } : x))); toast.success("Driver told to keep the engine on; unit back on full", { description: r.no }); desk.log(`${r.no} reefer back on full cooling`, "ok"); }}>
                    Fix cooling
                  </Btn>
                )}
              </li>
            );
          })}
        </ul>
      </Panel>
    </div>
  );
}

/* ============================================================
   Power & plant
   ============================================================ */

function PowerTab() {
  const desk = useDesk();
  const diesel = useDrift(62, 0.2, 4000);
  const [checks, setChecks] = React.useState([
    { id: "a", label: "Ammonia receiver level", sub: "Mukesh · 8 AM", done: true },
    { id: "b", label: "Compressor oil pressure, all 3", sub: "Mukesh · 12 PM", done: true },
    { id: "c", label: "Leak test at valve station", sub: "Soap test, evening", done: false },
    { id: "d", label: "Condenser water treatment", sub: "Weekly, Thursday", done: false },
    { id: "e", label: "DG battery and coolant", sub: "Weekly", done: false },
    { id: "f", label: "Fire and ammonia alarms test", sub: "Monthly", done: false },
  ]);
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const hours = ["0", "2", "4", "6", "8", "10", "12", "14", "16", "18", "20", "22"];
  const cuts = days.map((_, d) => hours.map((_, h) => (h <= 2 && (d + h) % 3 !== 0 ? 2 : h === 7 && d % 2 === 0 ? 1 : 0)));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Grid" value="On" hint="since 3:40 AM" icon={Zap} tone="ok" />
        <Stat label="DG diesel" value={`${diesel.toFixed(1)}%`} hint="about 119 h at full load" icon={Fuel} tone="info" />
        <Stat label="Grid cuts this week" value="11 h" delta="+3 h" deltaGood={false} icon={BatteryCharging} tone="warn" />
        <Stat label="Power bill, month" value="₹8.6 L" hint="₹74 per 100 bags a day" icon={IndianRupee} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Panel title="Grid cuts by hour" sub="Hours without grid, last 7 days. Cuts cluster after midnight.">
          <HeatGrid rows={days} cols={hours} values={cuts} tone="late" onCell={(r, c) => toast(`${days[r]} ${hours[c]}:00`, { description: cuts[r][c] ? `${cuts[r][c]} h on DG` : "Grid on" })} />
        </Panel>
        <Panel title="Plant checks today" sub="Tick as they're done">
          <Checklist
            items={checks}
            onToggle={(id) => {
              setChecks((cur) => cur.map((c) => (c.id === id ? { ...c, done: !c.done } : c)));
              const c = checks.find((x) => x.id === id);
              if (c && !c.done) desk.log(`Plant check done: ${c.label}`, "ok");
            }}
          />
          <div className="mt-3 flex justify-end">
            <Btn size="sm" variant="soft" icon={Fuel} onClick={() => { toast.success("Diesel order placed: 2,000 L", { description: "Delivery Friday" }); desk.log("Diesel order placed for 2,000 litres", "info"); }}>
              Order diesel
            </Btn>
          </div>
        </Panel>
      </div>
    </div>
  );
}
