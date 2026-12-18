"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Beaker,
  Check,
  Cog,
  Droplets,
  Factory,
  FlaskConical,
  Gauge as GaugeIcon,
  IndianRupee,
  MessageCircle,
  NotebookPen,
  Package,
  Plug,
  Timer,
  Truck,
  Users,
  Wheat,
  X,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Bars, HBars } from "../charts";
import { AgingBar, ApprovalQueue, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Annadata Agro Oils, Latur. Fictional sunflower and safflower
   (kardi) expeller plant with a 60 TPD physical refinery and packing line.
   ============================================================ */

type NodeId = "intake" | "cleaning" | "expellers" | "crude" | "refinery" | "refined" | "packing" | "dispatch" | "cake";
type FlowNode = { id: NodeId; label: string; x: number; y: number; unit: string; base: number; spread: number; sub: string; tone: Tone; detail: string };

const nodes: FlowNode[] = [
  { id: "intake", label: "Weighbridge", x: 20, y: 40, unit: "trucks in yard", base: 9, spread: 0, sub: "118 t received today", tone: "ok", detail: "Two lanes. Moisture and oil % checked on every truck before unloading." },
  { id: "cleaning", label: "Cleaner + decorticator", x: 220, y: 40, unit: "t/h", base: 6.1, spread: 0.15, sub: "hull removed 21%", tone: "ok", detail: "Vibro-screen, destoner and decorticator. Hull goes to the boiler." },
  { id: "expellers", label: "Expeller hall", x: 420, y: 40, unit: "of 12 running", base: 10, spread: 0, sub: "4.9 t/h seed in", tone: "warn", detail: "12 expellers in two rows. Cage temperature and amps logged every hour." },
  { id: "crude", label: "Crude oil tank", x: 620, y: 40, unit: "t in tank", base: 38, spread: 0.4, sub: "FFA 1.8%", tone: "ok", detail: "Filter press and settling. Crude goes to the refinery or is sold loose." },
  { id: "refinery", label: "Refinery", x: 820, y: 40, unit: "t/h", base: 2.4, spread: 0.08, sub: "deodoriser 238°C", tone: "ok", detail: "Degum, bleach, deodorise. Physical refining, 60 TPD." },
  { id: "refined", label: "Refined tanks", x: 820, y: 210, unit: "t ready", base: 96, spread: 0.6, sub: "4 tanks", tone: "ok", detail: "Nitrogen-blanketed. QC release before packing." },
  { id: "packing", label: "Packing line", x: 620, y: 210, unit: "pouches/h", base: 1840, spread: 30, sub: "1 L pouch, Annadata Gold", tone: "accent", detail: "Pouch FFS machine, 5 L jar filler and 15 kg tin line." },
  { id: "dispatch", label: "Dispatch", x: 420, y: 210, unit: "trucks today", base: 6, spread: 0, sub: "Marathwada, 14 distributors", tone: "info", detail: "Loading bay with 2 docks. E-way bills from Tally." },
  { id: "cake", label: "Cake godown", x: 220, y: 210, unit: "t of cake", base: 71, spread: 0.3, sub: "sold to feed makers", tone: "info", detail: "Sunflower and kardi cake in 50 kg bags." },
];
const edges: [NodeId, NodeId][] = [
  ["intake", "cleaning"],
  ["cleaning", "expellers"],
  ["expellers", "crude"],
  ["crude", "refinery"],
  ["refinery", "refined"],
  ["refined", "packing"],
  ["packing", "dispatch"],
  ["expellers", "cake"],
];

type Expeller = { id: string; seed: "Sunflower" | "Kardi"; amps: number; cageC: number; state: "Running" | "Worm change" | "Idle" };
const seedExpellers: Expeller[] = Array.from({ length: 12 }, (_, i) => ({
  id: `E-${i + 1}`,
  seed: i < 8 ? "Sunflower" : "Kardi",
  amps: [58, 61, 57, 63, 60, 59, 62, 56, 54, 55, 0, 0][i],
  cageC: [108, 112, 106, 118, 110, 109, 111, 104, 101, 103, 0, 0][i],
  state: i === 10 ? "Worm change" : i === 11 ? "Idle" : "Running",
}));

type Tank = { id: string; product: string; cap: number; level: number; ffa: number; status: "Filling" | "QC hold" | "Released" | "Drawing" };
const seedTanks: Tank[] = [
  { id: "CT-1", product: "Crude sunflower", cap: 60, level: 38, ffa: 1.8, status: "Filling" },
  { id: "CT-2", product: "Crude kardi", cap: 40, level: 22, ffa: 2.3, status: "Drawing" },
  { id: "RT-1", product: "Refined sunflower", cap: 50, level: 41, ffa: 0.08, status: "Released" },
  { id: "RT-2", product: "Refined sunflower", cap: 50, level: 23, ffa: 0.07, status: "Filling" },
  { id: "RT-3", product: "Refined kardi", cap: 40, level: 32, ffa: 0.11, status: "QC hold" },
  { id: "RT-4", product: "Blended (sun + kardi)", cap: 30, level: 0, ffa: 0, status: "Drawing" },
];

type TruckIn = { id: string; party: string; village: string; seed: "Sunflower" | "Kardi"; qtl: number; moisture: number; oil: number; rate: number; status: "Waiting" | "Accepted" | "Rejected" };
const seedTrucks: TruckIn[] = [
  { id: "MH24-AB-4471", party: "Shinde Traders", village: "Ausa", seed: "Sunflower", qtl: 162, moisture: 7.4, oil: 38.6, rate: 6420, status: "Waiting" },
  { id: "MH24-U-1182", party: "Jadhav FPO", village: "Nilanga", seed: "Kardi", qtl: 98, moisture: 8.1, oil: 31.4, rate: 6180, status: "Waiting" },
  { id: "MH25-K-6610", party: "Kale & Sons", village: "Osmanabad", seed: "Sunflower", qtl: 174, moisture: 10.6, oil: 36.2, rate: 6420, status: "Waiting" },
  { id: "MH24-AF-2209", party: "Patil Agro Centre", village: "Udgir", seed: "Sunflower", qtl: 148, moisture: 7.9, oil: 38.1, rate: 6420, status: "Accepted" },
  { id: "KA38-M-0915", party: "Biradar Traders", village: "Bhalki", seed: "Kardi", qtl: 112, moisture: 7.6, oil: 32.0, rate: 6180, status: "Accepted" },
  { id: "MH24-BT-8820", party: "Mane Krushi Kendra", village: "Renapur", seed: "Sunflower", qtl: 136, moisture: 8.4, oil: 37.4, rate: 6420, status: "Waiting" },
  { id: "MH26-C-3312", party: "Gaikwad Oil Seeds", village: "Ahmedpur", seed: "Kardi", qtl: 86, moisture: 7.2, oil: 31.9, rate: 6180, status: "Accepted" },
];

type Distributor = { name: string; town: string; monthT: number; target: number; dues: number; days: number; limit: number };
const distributors: Distributor[] = [
  { name: "Swami Samarth Agencies", town: "Latur", monthT: 86, target: 100, dues: 1240000, days: 18, limit: 2000000 },
  { name: "Renuka Distributors", town: "Nanded", monthT: 72, target: 90, dues: 1580000, days: 34, limit: 1500000 },
  { name: "Om Sai Traders", town: "Beed", monthT: 54, target: 60, dues: 620000, days: 22, limit: 1000000 },
  { name: "Datta Provision Mart", town: "Osmanabad", monthT: 41, target: 55, dues: 910000, days: 51, limit: 800000 },
  { name: "Bhagyalaxmi Enterprises", town: "Parbhani", monthT: 38, target: 45, dues: 440000, days: 15, limit: 800000 },
  { name: "Kshirsagar Wholesale", town: "Solapur", monthT: 64, target: 60, dues: 1120000, days: 28, limit: 1500000 },
  { name: "Ganraj Agencies", town: "Hingoli", monthT: 22, target: 35, dues: 780000, days: 66, limit: 600000 },
  { name: "Tulja Bhavani Stores", town: "Tuljapur", monthT: 19, target: 25, dues: 290000, days: 12, limit: 500000 },
];

const yieldDays = ["5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18"];
const sunYield = [38.4, 38.6, 38.2, 38.5, 38.3, 38.1, 37.9, 38.0, 37.8, 37.6, 37.4, 37.5, 37.3, 37.1];
const kardiYield = [31.8, 31.6, 31.9, 31.7, 31.5, 31.6, 31.4, 31.3, 31.5, 31.2, 31.3, 31.1, 31.2, 31.0];

const team: TeamMember[] = [
  { name: "Vishwas Deshmukh", role: "Owner", status: "Busy", load: 88, focus: "Seed buying rate and Renuka's credit", tasks: [{ title: "Fix tomorrow's sunflower rate", due: "11:00" }, { title: "Call Renuka Distributors", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2004" },
  { name: "Sachin Kulkarni", role: "Plant manager", status: "On floor", load: 92, focus: "E-11 worm change, yield drop on sunflower", tasks: [{ title: "E-11 back by 2 PM", due: "2:00" }, { title: "Check cage temps on row 1", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2010" },
  { name: "Priyanka Jadhav", role: "QC chemist", status: "On floor", load: 76, focus: "RT-3 kardi colour on hold", tasks: [{ title: "Lovibond colour RT-3", due: "12:30" }, { title: "Moisture on 3 trucks", due: "now" }], week: [1, 1, 1, 1, 0, 1], since: "2018" },
  { name: "Ramesh Kamble", role: "Refinery shift in-charge", status: "On floor", load: 70, focus: "Deodoriser at 238°C, steady", tasks: [{ title: "Bleaching earth dosing log", due: "hourly" }], week: [1, 1, 1, 1, 1, 1], since: "2013" },
  { name: "Anil Pawar", role: "Purchase, seed", status: "In field", load: 66, focus: "At Latur APMC, sunflower arrivals", tasks: [{ title: "Book 400 qtl kardi from Jadhav FPO", due: "today" }], week: [1, 1, 1, 1, 1, 1], since: "2015" },
  { name: "Sneha Bhosale", role: "Accounts & dispatch", status: "Busy", load: 80, focus: "E-way bills, Ganraj at 66 days", tasks: [{ title: "6 e-way bills", due: "5:00" }, { title: "Ganraj statement", due: "today" }], week: [1, 1, 1, 1, 1, 0], since: "2017" },
];

const agents: WorkforceAgent[] = [
  { name: "Yield Watch", role: "Compares oil recovered with seed oil % on every lot", icon: Droplets, status: "Needs you", runsToday: 16, hoursSaved: 4.5, accuracy: 94, last: "6 min ago", skills: ["Lot oil %", "Expeller amps", "Cake oil"], schedule: "Every hour", inbox: [{ title: "Sunflower yield down 1.3 points in 10 days", detail: "Cake oil at 9.8% vs 7.5% normal on row 1. Worms on E-1 to E-4 are at 1,900 hours." }], log: ["Cake oil 9.8% on E-4", "Kardi yield steady at 31.0%", "Lot SF-221 oil 38.6%, above average"] },
  { name: "Seed Buyer", role: "Grades trucks and suggests the day's buying rate", icon: Wheat, status: "Running", runsToday: 7, hoursSaved: 3, accuracy: 90, last: "12 min ago", skills: ["APMC rates", "Moisture", "Oil %"], schedule: "On every truck + 9 AM", log: ["Flagged MH25-K-6610 at 10.6% moisture", "Latur APMC sunflower modal ₹6,380", "Suggested ₹6,420 for tomorrow"] },
  { name: "Tank Keeper", role: "Plans tank transfers so packing never waits", icon: Beaker, status: "Running", runsToday: 9, hoursSaved: 2.5, accuracy: 96, last: "just now", skills: ["Tank levels", "QC holds", "Packing plan"], schedule: "Every 30 min", log: ["RT-1 released to packing", "RT-3 on QC hold for colour", "CT-1 fills by 6 PM"] },
  { name: "Offtake Desk", role: "Takes distributor orders on WhatsApp and checks credit", icon: MessageCircle, status: "Needs you", runsToday: 11, hoursSaved: 5, accuracy: 91, last: "20 min ago", skills: ["WhatsApp orders", "Credit limits", "Tally"], schedule: "On every message", inbox: [{ title: "Renuka wants 12 t more but is over limit", detail: "₹15.8 L due against a ₹15 L limit. Suggest dispatch on ₹4 L payment today." }], log: ["Booked 8 t for Swami Samarth", "Held Ganraj order, 66 days", "Sent price list to 14 distributors"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Sales, purchase, e-way bills and ledgers.", synced: "5 min ago", records: "14,220 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Weighbridge", category: "Plant", status: "Connected", detail: "Gross, tare and net weight on every truck.", synced: "live", records: "21 tickets today", mark: "WB", color: "#ca8a04" },
  { name: "Plant PLC", category: "Plant", status: "Syncing", detail: "Expeller amps, cage temps, deodoriser readings.", synced: "live", records: "1,440 readings/day", mark: "PLC", color: "#365314" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Distributor orders, price lists, reminders.", synced: "just now", records: "980 chats", mark: "W", color: "#1f9d55" },
  { name: "Agmarknet rates", category: "Market", status: "Connected", detail: "Daily APMC modal prices for oilseeds.", synced: "9:00 AM", records: "6 mandis", mark: "AG", color: "#4d7c0f" },
  { name: "FSSAI FoSCoS", category: "Compliance", status: "Available", detail: "Licence renewals and annual returns.", synced: "—", records: "—", mark: "F", color: "#0f766e" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "process-plant",
  company: "Annadata Agro Oils",
  brand: "Annadata",
  city: "Latur",
  state: "MH",
  icon: Factory,
  tagline: "140 TPD seed crush · 60 TPD refinery · 14 distributors · 64 people",
  owner: { name: "Vishwas Deshmukh", first: "Vishwas", initials: "VD", role: "Owner, MD" },
  theme: {
    variant: "control",
    paper: "#0e110b",
    panel: "#161a11",
    sunk: "#12150e",
    ink: "#eceada",
    mute: "#9b9d87",
    line: "#2a3020",
    accent: "#e3a21a",
    accentInk: "#1a1404",
    soft: "#2b2711",
    ok: "#86c25f",
    warn: "#f08f4a",
    late: "#ef5b4c",
    info: "#6bb4d6",
    heading: "mono",
  },
  pulse: [
    { label: "Seed crushed", value: "118 t", delta: "-22 t", good: false, trend: [132, 138, 135, 140, 128, 124, 118], module: "flow" },
    { label: "Sunflower yield", value: "37.1%", delta: "-1.3", good: false, trend: [38.4, 38.5, 38.1, 37.9, 37.6, 37.3, 37.1], tone: "warn", module: "tanks" },
    { label: "Refined ready", value: "96 t", delta: "+14 t", trend: [70, 76, 81, 84, 88, 92, 96], tone: "ok", module: "tanks" },
    { label: "Trucks waiting", value: "4", trend: [2, 3, 5, 4, 6, 5, 4], tone: "info", module: "intake" },
    { label: "Distributor dues", value: "₹69.8 L", delta: "+6%", good: false, trend: [61, 63, 64, 66, 67, 69, 70], tone: "late", module: "offtake" },
  ],
  agenda: [
    { at: 8, title: "Shift handover", detail: "E-11 worm change, E-12 idle", tone: "warn", module: "flow" },
    { at: 9, title: "APMC rates in", detail: "Sunflower modal ₹6,380", tone: "info", module: "intake" },
    { at: 12.5, title: "RT-3 colour test", detail: "Kardi refined on hold", tone: "warn", module: "tanks" },
    { at: 15, title: "Credit call: Renuka", detail: "₹15.8 L vs ₹15 L limit", tone: "late", module: "offtake" },
    { at: 17, title: "Dispatch close", detail: "6 trucks, e-way bills", count: 6, tone: "ok", module: "offtake" },
    { at: 20, title: "Night crush plan", detail: "Kardi on row 2", tone: "neutral", module: "flow" },
  ],
  activity: [
    { time: "11:48 AM", text: "RT-1 released by QC: FFA 0.08%, colour 2.1R", tone: "ok" },
    { time: "11:20 AM", text: "Yield Watch: cake oil 9.8% on E-4, worm wear suspected", tone: "warn" },
    { time: "10:55 AM", text: "MH25-K-6610 flagged at 10.6% moisture", tone: "late" },
    { time: "10:30 AM", text: "E-11 stopped for worm change", tone: "warn" },
    { time: "9:40 AM", text: "Swami Samarth Agencies booked 8 t of 1 L pouches", tone: "info" },
    { time: "9:05 AM", text: "Latur APMC sunflower modal ₹6,380 per quintal", tone: "neutral" },
  ],
  asks: [
    { q: "Why is sunflower yield down?", a: "Yield has slid from 38.4% to 37.1% over 10 days. The seed isn't the reason: lot oil content averaged 38.3% this week.\n\nThe oil is staying in the cake. Cake oil on row 1 (E-1 to E-4) is 9.8% against a normal 7.5%, and those worms are at about 1,900 hours. On 118 t a day, 1.3 points is about 1.5 t of oil, roughly ₹1.9 L a day at today's refined price.\n\nFix: change worms on E-1 to E-4 one at a time over the next 4 days, starting with E-4.", sources: ["Plant flow register", "Lab cake oil", "Expeller hours"] },
    { q: "Should I accept the Osmanabad truck?", a: "MH25-K-6610 from Kale & Sons: 174 qtl sunflower at 10.6% moisture and 36.2% oil. Our limit is 9%.\n\nAccept only with a deduction: 1.6 points over limit means about 2.8 qtl of water. At ₹6,420 that's ₹18,000 off. It also needs drying before the decorticator, or it chokes the cleaner.", sources: ["Seed intake", "Buying norms"] },
    { q: "Which tank goes to packing next?", a: "RT-1 (41 t refined sunflower) is released and drawing to the pouch line, about 22 hours of packing.\n\nRT-3 (32 t refined kardi) is on QC hold for colour; Priyanka's Lovibond test is at 12:30. RT-2 fills by tomorrow morning. Packing will not wait in the next 48 hours.", sources: ["Tank farm", "QC register"] },
    { q: "Who is over their credit limit?", a: "Three distributors:\n• Renuka Distributors, Nanded: ₹15.8 L on a ₹15 L limit, 34 days. They want 12 t more.\n• Datta Provision Mart, Osmanabad: ₹9.1 L on ₹8 L, 51 days.\n• Ganraj Agencies, Hingoli: ₹7.8 L on ₹6 L, 66 days.\n\nTotal distributor dues are ₹69.8 L. Suggest dispatching Renuka's 12 t only against ₹4 L paid today.", sources: ["Tally ledgers", "Offtake Desk"] },
    { q: "Draft today's price message to distributors", a: "Draft (not sent):\n\n“Namaskar. Annadata Gold refined sunflower, today's rates: 1 L pouch ₹1,890 per box of 12, 15 kg tin ₹2,140, 15 L jar ₹2,060. Kardi oil 1 L pouch ₹2,280 per box. Rates valid till 6 PM. Orders on this number. — Annadata Agro Oils, Latur”", sources: ["Price list", "Tank farm"] },
  ],
  run: {
    label: "Runs every hour. You can also run it now.",
    title: "Plant Watcher",
    steps: [
      { text: "Read 1,440 PLC readings since the last run", result: "E-1 to E-4 cage temps up 6°C" },
      { text: "Match oil out against seed oil % per lot", result: "Sunflower yield 37.1% vs 38.3% possible" },
      { text: "Check tanks against the packing plan", result: "RT-1 drawing, RT-3 on QC hold" },
      { text: "Grade trucks waiting at the weighbridge", result: "1 of 4 over moisture limit" },
      { text: "Check distributor orders against credit", result: "3 over limit, 1 order held" },
    ],
    outcome: "The yield drop is worn worms on row 1, costing about ₹1.9 L a day. Change E-4 first, accept the wet truck only with an ₹18,000 deduction, and hold Renuka's order until ₹4 L comes in.",
    actions: ["Schedule worm change on E-4", "Accept MH25-K-6610 with deduction", "Hold Renuka order for payment", "Send rate list to distributors"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function ProcessPlantDesk() {
  const [expellers, setExpellers] = React.useState(seedExpellers);
  const [trucks, setTrucks] = React.useState(seedTrucks);
  const [tanks, setTanks] = React.useState(seedTanks);
  const waiting = trucks.filter((t) => t.status === "Waiting").length;
  const overLimit = distributors.filter((d) => d.dues > d.limit).length;

  const modules: DeskModule[] = [
    {
      id: "flow",
      label: "Plant flow",
      count: expellers.filter((e) => e.state !== "Running").length,
      title: "Plant flow register",
      blurb: "Seed to pouch in one picture: every stage live, with the shift register underneath",
      icon: Factory,
      notes: ["Seed enters top left and moves right; oil comes back along the bottom to packing and dispatch. Cake branches off the expellers.", "Each box shows its live reading. Amber or red means it needs a look.", "Click a stage for its detail; every action is written into the shift register."],
      render: () => <FlowHome expellers={expellers} setExpellers={setExpellers} />,
    },
    { id: "tanks", label: "Tanks & yield", count: tanks.filter((t) => t.status === "QC hold").length, title: "Tank farm and yield", blurb: "Crude and refined tanks, QC holds and oil recovered per tonne of seed", icon: Droplets, render: () => <TanksTab tanks={tanks} setTanks={setTanks} /> },
    { id: "intake", label: "Seed intake", count: waiting, title: "Seed intake", blurb: "Trucks at the weighbridge, graded for moisture and oil before they unload", icon: Wheat, render: () => <IntakeTab trucks={trucks} setTrucks={setTrucks} /> },
    { id: "offtake", label: "Offtake", count: overLimit, title: "Distributor offtake", blurb: "Who is lifting how much, against target, and how much they owe", icon: Truck, render: () => <OfftakeTab /> },
    { id: "team", label: "People", title: "People", blurb: "Plant, QC, refinery, purchase and accounts", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents on yield, seed, tanks and distributor orders", icon: Timer, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "Weighbridge, PLC, Tally and WhatsApp", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- 01 Plant flow register ---------------- */

type RegEntry = { time: string; station: string; text: string; tone: Tone };

function nowLabel() {
  return new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
}

function FlowHome({ expellers, setExpellers }: { expellers: Expeller[]; setExpellers: React.Dispatch<React.SetStateAction<Expeller[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<NodeId | null>(null);
  const [register, setRegister] = React.useState<RegEntry[]>([
    { time: "12:00 PM", station: "Refinery", text: "Deodoriser 238°C, vacuum 2.5 mbar, steady", tone: "ok" },
    { time: "11:00 AM", station: "Expeller hall", text: "Row 1 cage temps 112–118°C, cake oil 9.8% on E-4", tone: "warn" },
    { time: "10:30 AM", station: "Expeller hall", text: "E-11 stopped for worm change", tone: "warn" },
    { time: "10:00 AM", station: "Weighbridge", text: "6 trucks unloaded, 412 qtl total", tone: "info" },
    { time: "9:00 AM", station: "Packing line", text: "Pouch FFS at 1,850/h, 0.4% leakers", tone: "ok" },
  ]);
  const running = expellers.filter((e) => e.state === "Running").length;
  const cleaner = useDrift(6.1, 0.12, 2200);
  const crude = useDrift(38, 0.3, 2600);
  const refinery = useDrift(2.4, 0.05, 2400);
  const refined = useDrift(96, 0.4, 2800);
  const pouches = useDrift(1840, 25, 1800);
  const cake = useDrift(71, 0.25, 3000);
  const live: Record<NodeId, string> = {
    intake: "9",
    cleaning: cleaner.toFixed(1),
    expellers: String(running),
    crude: crude.toFixed(1),
    refinery: refinery.toFixed(2),
    refined: refined.toFixed(0),
    packing: Math.round(pouches).toLocaleString("en-IN"),
    dispatch: "6",
    cake: cake.toFixed(0),
  };
  const node = nodes.find((n) => n.id === open) ?? null;
  const W = 140;
  const H = 86;

  function write(station: string, text: string, tone: Tone = "info") {
    setRegister((r) => [{ time: nowLabel(), station, text, tone }, ...r]);
    desk.log(`${station}: ${text}`, tone);
    toast.success("Written to register", { description: text });
  }
  function center(id: NodeId) {
    const n = nodes.find((x) => x.id === id)!;
    return { x: n.x + W / 2, y: n.y + H / 2 };
  }
  const toneOf = (n: FlowNode): Tone => (n.id === "expellers" ? (running >= 11 ? "ok" : running >= 10 ? "warn" : "late") : n.tone);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Seed in, t/h" value={(running * 0.49).toFixed(2)} hint={`${running} of 12 expellers`} icon={Cog} trend={[5.6, 5.8, 5.9, 5.4, 5.2, 4.9, running * 0.49]} />
        <Stat label="Crude out today" value="41.6 t" delta="-2.1 t" deltaGood hint="vs plan 43.7 t" icon={Droplets} tone="warn" />
        <Stat label="Refinery" value={`${refinery.toFixed(2)} t/h`} hint="FFA out 0.08%" icon={FlaskConical} tone="ok" />
        <Stat label="Pouches packed" value="18,420" delta="+4%" hint="1 L Annadata Gold" icon={Package} trend={[2, 5, 8, 10, 13, 16, 18.4]} />
      </div>

      <Panel live title="Seed to pouch" sub="Live readings from the PLC, weighbridge and packing counters. Click any stage.">
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <svg viewBox="0 0 980 320" className="min-w-[780px]" role="img" aria-label="Plant flow">
            {edges.map(([a, b]) => {
              const p = center(a);
              const q = center(b);
              const d = a === "expellers" && b === "cake" ? `M${p.x},${p.y + H / 2} C${p.x},${p.y + 110} ${q.x + W / 2},${q.y - 40} ${q.x + W / 2 - 6},${q.y - 6}` : `M${p.x},${p.y} L${q.x},${q.y}`;
              const stalled = a === "expellers" && running < 10;
              return (
                <g key={`${a}-${b}`}>
                  <path d={d} fill="none" stroke="var(--d-line)" strokeWidth="10" strokeLinecap="round" />
                  <path d={d} fill="none" stroke={stalled ? "var(--d-late)" : b === "cake" ? "var(--d-info)" : "var(--d-accent)"} strokeWidth="2.5" className="desk-flow" />
                </g>
              );
            })}
            {nodes.map((n) => {
              const tone = toneOf(n);
              const color = `var(--d-${tone})`;
              return (
                <g key={n.id} onClick={() => setOpen(n.id)} className="cursor-pointer" role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setOpen(n.id)}>
                  <rect x={n.x} y={n.y} width={W} height={H} rx="10" fill="var(--d-panel)" stroke={color} strokeWidth={open === n.id ? 2.5 : 1.2} />
                  <rect x={n.x} y={n.y} width="4" height={H} rx="2" fill={color} />
                  <text x={n.x + 14} y={n.y + 20} fill="var(--d-mute)" fontSize="10.5" fontFamily="var(--font-mono)" style={{ textTransform: "uppercase" }}>
                    {n.label}
                  </text>
                  <text x={n.x + 14} y={n.y + 48} fill="var(--d-ink)" fontSize="24" fontWeight="600" fontFamily="var(--font-mono)">
                    {live[n.id]}
                  </text>
                  <text x={n.x + 14} y={n.y + 64} fill="var(--d-mute)" fontSize="10" fontFamily="var(--font-mono)">
                    {n.unit}
                  </text>
                  <text x={n.x + 14} y={n.y + 78} fill={color} fontSize="10" fontFamily="var(--font-mono)">
                    {n.sub}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Panel icon={NotebookPen} title="Shift register" sub="Hourly readings and every action taken from this desk" action={<Btn size="sm" onClick={() => write("Plant", "Hourly round done, all stages checked", "ok")}>Log round</Btn>}>
          <ul className="divide-y divide-d-line">
            {register.slice(0, 8).map((r, i) => (
              <li key={`${r.time}-${i}`} className="desk-rise flex items-start gap-3 py-2.5">
                <span className="w-[70px] shrink-0 font-mono text-[11.5px] text-d-mute">{r.time}</span>
                <Pill tone={r.tone} mono>{r.station}</Pill>
                <span className="min-w-0 flex-1 text-[13px]">{r.text}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel icon={Cog} title="Expeller hall" sub="Click one to start or stop it">
          <div className="grid grid-cols-4 gap-2">
            {expellers.map((e) => {
              const tone: Tone = e.state === "Running" ? (e.cageC > 111 ? "warn" : "ok") : e.state === "Worm change" ? "late" : "neutral";
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => {
                    const next = e.state === "Running" ? "Idle" : "Running";
                    setExpellers((cur) => cur.map((x) => (x.id === e.id ? { ...x, state: next, amps: next === "Running" ? 57 : 0, cageC: next === "Running" ? 104 : 0 } : x)));
                    write("Expeller hall", `${e.id} ${next === "Running" ? "started" : "stopped"}`, next === "Running" ? "ok" : "warn");
                  }}
                  className="rounded-[8px] border p-2 text-left font-mono transition-transform hover:-translate-y-0.5"
                  style={{ borderColor: `var(--d-${tone === "neutral" ? "line" : tone})` }}
                >
                  <p className="text-[12px] font-semibold">{e.id}</p>
                  <p className="text-[10px] text-d-mute">{e.seed}</p>
                  <p className="text-[10.5px]" style={{ color: `var(--d-${tone === "neutral" ? "mute" : tone})` }}>
                    {e.state === "Running" ? `${e.amps}A · ${e.cageC}°` : e.state}
                  </p>
                </button>
              );
            })}
          </div>
        </Panel>
      </div>

      <Sheet
        open={!!node}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow="Plant stage"
        title={node?.label ?? ""}
        sub={node?.detail}
        footer={
          node && (
            <>
              <Btn icon={FlaskConical} onClick={() => write(node.label, "QC sample drawn and sent to lab", "info")}>
                Draw QC sample
              </Btn>
              <Btn variant="solid" icon={NotebookPen} onClick={() => { write(node.label, `Reading logged: ${live[node.id]} ${node.unit}`, "ok"); setOpen(null); }}>
                Log reading
              </Btn>
            </>
          )
        }
      >
        {node && (
          <div className="space-y-5">
            <div className="rounded-[12px] border border-d-line bg-d-sunk p-4">
              <p className="font-mono text-[11px] uppercase text-d-mute">Now</p>
              <p className="tnum font-mono text-[32px] font-semibold">
                {live[node.id]} <span className="text-[14px] text-d-mute">{node.unit}</span>
              </p>
              <p className="text-[12.5px]" style={{ color: `var(--d-${toneOf(node)})` }}>
                {node.sub}
              </p>
            </div>
            {node.id === "expellers" && (
              <div className="space-y-2">
                <p className="text-[12px] text-d-mute">Row 1 worms (E-1 to E-4) are at about 1,900 hours. Cake oil on E-4 is 9.8%.</p>
                <Btn variant="soft" icon={Cog} onClick={() => write("Expeller hall", "Worm change on E-4 booked for tomorrow 6 AM", "warn")}>
                  Book worm change on E-4
                </Btn>
              </div>
            )}
            {node.id === "intake" && (
              <Btn variant="soft" icon={AlertTriangle} onClick={() => write("Weighbridge", "Wet truck MH25-K-6610 sent to dryer before unloading", "warn")}>
                Send wet truck to dryer
              </Btn>
            )}
            {node.id === "refinery" && (
              <Btn variant="soft" icon={GaugeIcon} onClick={() => write("Refinery", "Throughput eased to 2.2 t/h for kardi colour", "info")}>
                Ease to 2.2 t/h for kardi
              </Btn>
            )}
            {node.id === "packing" && (
              <Btn variant="soft" icon={Package} onClick={() => write("Packing line", "Switched to 15 kg tins for Renuka order", "info")}>
                Switch to 15 kg tins
              </Btn>
            )}
            <KV items={[{ k: "Shift in-charge", v: node.id === "refinery" ? "Ramesh Kamble" : "Sachin Kulkarni" }, { k: "Last QC", v: "11:30 AM" }, { k: "Stops today", v: node.id === "expellers" ? "2" : "0" }, { k: "Status", v: <Pill tone={toneOf(node)}>{toneOf(node) === "ok" ? "Normal" : toneOf(node) === "warn" ? "Watch" : toneOf(node) === "late" ? "Act now" : "Normal"}</Pill> }]} />
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- 02 Tanks & yield ---------------- */

function TanksTab({ tanks, setTanks }: { tanks: Tank[]; setTanks: React.Dispatch<React.SetStateAction<Tank[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const tank = tanks.find((t) => t.id === open) ?? null;
  const fill = useDrift(0, 0.15, 2500);
  const tone: Record<Tank["status"], Tone> = { Filling: "info", "QC hold": "warn", Released: "ok", Drawing: "accent" };

  function set(id: string, status: Tank["status"], msg: string) {
    setTanks((cur) => cur.map((t) => (t.id === id ? { ...t, status } : t)));
    toast.success(msg);
    desk.log(msg, status === "Released" ? "ok" : "info");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Crude in tanks" value={`${tanks.filter((t) => t.id.startsWith("CT")).reduce((a, t) => a + t.level, 0)} t`} icon={Droplets} />
        <Stat label="Refined ready" value={`${tanks.filter((t) => t.id.startsWith("RT")).reduce((a, t) => a + t.level, 0)} t`} hint="incl. QC hold" icon={Beaker} tone="ok" />
        <Stat label="Sunflower yield" value="37.1%" delta="-1.3" deltaGood hint="standard 38.5%" icon={GaugeIcon} tone="warn" trend={sunYield} />
        <Stat label="Oil lost in cake today" value="₹1.9 L" hint="≈1.5 t at 9.8% cake oil" icon={IndianRupee} tone="late" />
      </div>
      <Panel live title="Tank farm" sub="Levels in tonnes. Click a tank to release, hold or draw.">
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">
          {tanks.map((t) => {
            const lvl = Math.min(t.cap, t.level + (t.status === "Filling" ? fill : 0));
            return (
              <button key={t.id} type="button" onClick={() => setOpen(t.id)} className="group flex flex-col items-center text-center">
                <div className="relative h-36 w-full max-w-[84px] overflow-hidden rounded-t-[30px] rounded-b-[8px] border-2 border-d-line bg-d-sunk transition-colors group-hover:border-d-accent">
                  <div className="absolute inset-x-0 bottom-0 transition-[height] duration-700" style={{ height: `${(lvl / t.cap) * 100}%`, background: `color-mix(in oklab, ${t.id.startsWith("CT") ? "#b7791f" : "var(--d-accent)"} 75%, transparent)` }} />
                  <span className="tnum absolute inset-x-0 top-3 font-mono text-[13px] font-semibold">{Math.round((lvl / t.cap) * 100)}%</span>
                </div>
                <p className="mt-2 font-mono text-[12.5px] font-semibold">{t.id}</p>
                <p className="text-[11px] text-d-mute">{t.product}</p>
                <Pill tone={tone[t.status]} className="mt-1">{t.status}</Pill>
              </button>
            );
          })}
        </div>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Oil recovered per tonne of seed" sub="Last 14 days, % of seed weight">
          <AreaChart
            labels={yieldDays.map((d) => `${d} Dec`)}
            series={[
              { name: "Sunflower", data: sunYield, tone: "accent" },
              { name: "Kardi", data: kardiYield, tone: "info" },
              { name: "Sunflower standard", data: yieldDays.map(() => 38.5), tone: "neutral", dashed: true },
            ]}
            format={(v) => `${v.toFixed(1)}%`}
            height={200}
          />
        </Panel>
        <Panel title="Cake oil by expeller" sub="Lab, this morning. Above 8% means oil left behind.">
          <HBars format={(v) => `${v}%`} data={[{ label: "E-4", value: 9.8, tone: "late" }, { label: "E-2", value: 9.1, tone: "late" }, { label: "E-1", value: 8.6, tone: "warn" }, { label: "E-3", value: 8.4, tone: "warn" }, { label: "E-6", value: 7.4, tone: "ok" }, { label: "E-9 (kardi)", value: 7.1, tone: "ok" }]} max={12} />
        </Panel>
      </div>
      <Sheet
        open={!!tank}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={tank?.id}
        title={tank?.product ?? ""}
        sub={tank ? `${tank.level} t of ${tank.cap} t · FFA ${tank.ffa}%` : ""}
        footer={
          tank && (
            <>
              <Btn icon={X} onClick={() => set(tank.id, "QC hold", `${tank.id} put on QC hold`)}>
                Hold
              </Btn>
              <Btn icon={Check} onClick={() => set(tank.id, "Released", `${tank.id} released to packing`)}>
                Release
              </Btn>
              <Btn variant="solid" icon={Package} onClick={() => { set(tank.id, "Drawing", `${tank.id} drawing to packing line`); setOpen(null); }}>
                Draw to packing
              </Btn>
            </>
          )
        }
      >
        {tank && (
          <div className="space-y-4">
            <Meter value={tank.level} max={tank.cap} height={10} />
            <KV items={[{ k: "Status", v: <Pill tone={tone[tank.status]}>{tank.status}</Pill> }, { k: "FFA", v: `${tank.ffa}%` }, { k: "Packs out", v: `${Math.round((tank.level * 1000) / 0.91).toLocaleString("en-IN")} 1 L pouches` }, { k: "Hours of packing", v: `${Math.round(tank.level / 1.85)} h` }]} />
            {tank.status === "QC hold" && <p className="rounded-[10px] border border-d-warn/40 p-3 text-[13px]">Colour 4.2R against a 3.5R limit. Re-bleach adds about 4 hours and ₹9,600 of bleaching earth.</p>}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- 03 Seed intake ---------------- */

function IntakeTab({ trucks, setTrucks }: { trucks: TruckIn[]; setTrucks: React.Dispatch<React.SetStateAction<TruckIn[]>> }) {
  const desk = useDesk();
  const [seed, setSeed] = React.useState<"All" | "Sunflower" | "Kardi">("All");
  const shown = trucks.filter((t) => seed === "All" || t.seed === seed);
  const accepted = trucks.filter((t) => t.status === "Accepted");

  function decide(t: TruckIn, status: "Accepted" | "Rejected") {
    setTrucks((cur) => cur.map((x) => (x.id === t.id ? { ...x, status } : x)));
    const ded = t.moisture > 9 ? Math.round(((t.moisture - 9) / 100) * t.qtl * t.rate) : 0;
    toast.success(`${t.id} ${status.toLowerCase()}`, { description: status === "Accepted" ? `${t.qtl} qtl ${t.seed}${ded ? ` · moisture deduction ${inr(ded)}` : ""}` : "Party informed on WhatsApp" });
    desk.log(`${t.party} truck ${status.toLowerCase()} (${t.qtl} qtl ${t.seed})`, status === "Accepted" ? "ok" : "late");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Received today" value={`${(accepted.reduce((a, t) => a + t.qtl, 0) / 10 + 83.4).toFixed(1)} t`} hint="incl. 6 trucks unloaded earlier" icon={Truck} />
        <Stat label="Waiting at weighbridge" value={trucks.filter((t) => t.status === "Waiting").length} icon={Timer} tone="warn" />
        <Stat label="Sunflower, Latur APMC" value="₹6,380" delta="+₹45" deltaGood={false} hint="per quintal, modal" icon={IndianRupee} trend={[6210, 6250, 6290, 6310, 6335, 6380]} />
        <Stat label="Seed cover" value="4.5 days" hint="2,210 qtl in silos" icon={Wheat} tone="ok" />
      </div>
      <Panel title="Trucks" sub="Graded on arrival. Over 9% moisture gets a deduction or goes to the dryer." action={<Segmented size="sm" options={["All", "Sunflower", "Kardi"] as const} value={seed} onChange={setSeed} />}>
        <DataTable
          rows={shown}
          rowKey={(t) => t.id}
          search={(t) => `${t.id} ${t.party} ${t.village}`}
          searchPlaceholder="Search truck or party"
          columns={[
            { key: "id", label: "Truck", render: (t) => <span className="font-mono text-[12px]">{t.id}</span> },
            { key: "party", label: "Party", render: (t) => <span className="font-medium">{t.party}</span>, sort: (t) => t.party },
            { key: "village", label: "From", render: (t) => <span className="text-d-mute">{t.village}</span>, wide: true },
            { key: "qtl", label: "Qtl", align: "right", render: (t) => <span className="tnum font-mono">{t.qtl}</span>, sort: (t) => t.qtl },
            { key: "m", label: "Moisture", align: "right", render: (t) => <span className="tnum font-mono" style={{ color: t.moisture > 9 ? "var(--d-late)" : undefined }}>{t.moisture}%</span>, sort: (t) => t.moisture },
            { key: "o", label: "Oil", align: "right", render: (t) => <span className="tnum font-mono">{t.oil}%</span>, sort: (t) => t.oil },
            { key: "r", label: "Rate", align: "right", render: (t) => <span className="tnum font-mono">{inr(t.rate)}</span>, wide: true },
            {
              key: "act",
              label: "",
              align: "right",
              render: (t) =>
                t.status === "Waiting" ? (
                  <span className="inline-flex gap-1.5">
                    <Btn size="sm" variant="soft" onClick={(e) => { e.stopPropagation(); decide(t, "Accepted"); }}>
                      Accept
                    </Btn>
                    <Btn size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); decide(t, "Rejected"); }}>
                      Reject
                    </Btn>
                  </span>
                ) : (
                  <Pill tone={t.status === "Accepted" ? "ok" : "late"}>{t.status}</Pill>
                ),
            },
          ]}
        />
      </Panel>
      <Panel title="Arrivals by hour" sub="Quintals unloaded today">
        <Bars height={160} data={["7", "8", "9", "10", "11", "12", "1", "2"].map((h, i) => ({ label: `${h}:00`, value: [0, 148, 210, 262, 198, 346, 0, 0][i], tone: i === 5 ? "accent" : "info" }))} />
      </Panel>
    </div>
  );
}

/* ---------------- 04 Distributor offtake ---------------- */

function OfftakeTab() {
  const desk = useDesk();
  const total = distributors.reduce((a, d) => a + d.dues, 0);
  const bucket = (d: number) => (d <= 21 ? "0-21 days" : d <= 45 ? "22-45 days" : d <= 60 ? "46-60 days" : "60+ days");
  const buckets = ["0-21 days", "22-45 days", "46-60 days", "60+ days"].map((label, i) => ({ label, value: distributors.filter((d) => bucket(d.days) === label).reduce((a, d) => a + d.dues, 0), tone: (["ok", "info", "warn", "late"] as const)[i] }));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Lifted this month" value={`${distributors.reduce((a, d) => a + d.monthT, 0)} t`} hint={`target ${distributors.reduce((a, d) => a + d.target, 0)} t`} icon={Truck} trend={[48, 112, 180, 236, 290, 340, 396]} />
        <Stat label="Distributor dues" value={inr(total, { compact: true })} delta="+6%" deltaGood={false} icon={IndianRupee} tone="warn" />
        <Stat label="Over credit limit" value={distributors.filter((d) => d.dues > d.limit).length} hint="Renuka, Datta, Ganraj" icon={AlertTriangle} tone="late" />
        <Stat label="Orders on hold" value="2" hint="credit" icon={Timer} />
      </div>
      <Panel icon={MessageCircle} title="Orders waiting on Vishwas" sub="Taken on WhatsApp by the Offtake Desk; held because of credit">
        <ApprovalQueue
          approveLabel="Dispatch"
          items={[
            { id: "o1", title: "Renuka Distributors · 12 t 1 L pouches", sub: "Over limit by ₹80k. Suggest dispatch on ₹4 L payment today.", amount: inr(1890000), meta: "Nanded", tone: "late" },
            { id: "o2", title: "Ganraj Agencies · 4 t 15 kg tins", sub: "66 days on ₹7.8 L. Suggest hold until ₹3 L clears.", amount: inr(570000), meta: "Hingoli", tone: "late" },
            { id: "o3", title: "Kshirsagar Wholesale · 6 t mixed", sub: "Within limit, ahead of target. Scheme rebate due.", amount: inr(940000), meta: "Solapur" },
          ]}
          onDecide={(id, d) => d && desk.log(`Offtake order ${id} ${d}`, d === "approved" ? "ok" : "warn")}
        />
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Lifting against target" sub="Tonnes this month">
          <HBars format={(v) => `${v} t`} data={distributors.map((d) => ({ label: d.name, sub: d.town, value: d.monthT, tone: d.monthT >= d.target ? "ok" : d.monthT / d.target < 0.7 ? "late" : "accent" }))} />
        </Panel>
        <Panel title="Dues ageing" sub="From Tally">
          <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
          <div className="mt-5 space-y-2">
            {distributors
              .filter((d) => d.dues > d.limit)
              .map((d) => (
                <div key={d.name} className="flex items-center gap-3 rounded-[10px] border border-d-line px-3 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold">{d.name}</p>
                    <p className="font-mono text-[11.5px] text-d-mute">
                      {inr(d.dues, { compact: true })} / limit {inr(d.limit, { compact: true })} · {d.days}d
                    </p>
                  </div>
                  <Btn size="sm" variant="soft" icon={MessageCircle} onClick={() => { toast.success("Reminder sent", { description: d.name }); desk.log(`Payment reminder to ${d.name}`); }}>
                    Remind
                  </Btn>
                </div>
              ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
