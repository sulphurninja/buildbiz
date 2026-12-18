"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Activity,
  ArrowRight,
  Boxes,
  Cable,
  CheckCheck,
  Coins,
  Gauge as GaugeIcon,
  IndianRupee,
  MessageCircle,
  Plug,
  RotateCcw,
  Send,
  Truck,
  Users,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, HBars, HeatGrid } from "../charts";
import { AgingBar, ApprovalQueue, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Shivneri Wires, Jalna. Fictional MS, HB and GI wire drawer.
   All costs in ₹ per kg of finished wire.
   ============================================================ */

const LME_BASE = 2812; // zinc, US$ per tonne
const USD_INR = 84.2;
const ZINC_PREMIUM = 18; // ₹/kg landed premium over LME
const ROD_RATE = 52; // ₹/kg, 5.5 mm wire rod, Jalna

function zincRate(lme: number) {
  return (lme / 1000) * USD_INR + ZINC_PREMIUM;
}

type Layer = "Rod" | "Pickling" | "Drawing" | "Annealing" | "Zinc" | "Power" | "Packing" | "Freight";
const LAYERS: { id: Layer; tone: Tone; hue: string }[] = [
  { id: "Rod", tone: "neutral", hue: "#64748b" },
  { id: "Pickling", tone: "info", hue: "#7aa7d6" },
  { id: "Drawing", tone: "info", hue: "#5a86b8" },
  { id: "Annealing", tone: "warn", hue: "#c58b3a" },
  { id: "Zinc", tone: "accent", hue: "#d97a2b" },
  { id: "Power", tone: "info", hue: "#8d7fbf" },
  { id: "Packing", tone: "neutral", hue: "#9aa3ad" },
  { id: "Freight", tone: "neutral", hue: "#7c8794" },
];

type Product = {
  id: string;
  name: string;
  size: string;
  zincKgPerT: number;
  fixed: Partial<Record<Layer, number>>;
  sell: number;
  tonsMonth: number;
};

const products: Product[] = [
  { id: "GI12", name: "GI wire 12 gauge", size: "2.64 mm · heavy coat", zincKgPerT: 47, fixed: { Rod: ROD_RATE, Pickling: 1.2, Drawing: 3.2, Power: 2.6, Packing: 0.9, Freight: 1.5 }, sell: 78.5, tonsMonth: 420 },
  { id: "GI8", name: "GI wire 8 gauge", size: "4.0 mm · fencing", zincKgPerT: 33, fixed: { Rod: ROD_RATE, Pickling: 1.2, Drawing: 2.2, Power: 2.0, Packing: 0.9, Freight: 1.5 }, sell: 72.5, tonsMonth: 310 },
  { id: "BW20", name: "Binding wire 20 gauge", size: "0.9 mm · black annealed", zincKgPerT: 0, fixed: { Rod: ROD_RATE, Pickling: 1.2, Drawing: 6.0, Annealing: 2.4, Power: 3.6, Packing: 1.0, Freight: 1.5 }, sell: 72, tonsMonth: 560 },
  { id: "HB10", name: "HB wire 10 gauge", size: "3.15 mm · for nails", zincKgPerT: 0, fixed: { Rod: ROD_RATE, Pickling: 1.2, Drawing: 2.8, Power: 2.3, Packing: 0.8, Freight: 1.5 }, sell: 64, tonsMonth: 380 },
  { id: "BB14", name: "Barbed wire 12×14", size: "GI, 4-point", zincKgPerT: 53, fixed: { Rod: ROD_RATE, Pickling: 1.2, Drawing: 6.1, Power: 2.9, Packing: 0.9, Freight: 1.5 }, sell: 82, tonsMonth: 190 },
];

function costOf(p: Product, lme: number) {
  const layers = LAYERS.map((l) => ({ ...l, value: l.id === "Zinc" ? (p.zincKgPerT / 1000) * zincRate(lme) : (p.fixed[l.id] ?? 0) })).filter((l) => l.value > 0);
  const total = layers.reduce((a, l) => a + l.value, 0);
  return { layers, total, margin: p.sell - total };
}

type Machine = { id: string; kind: string; passes: string; product: string; speed: number; kgh: number; dieLife: number; status: "Running" | "Die change" | "Idle" };
const seedMachines: Machine[] = [
  { id: "DM-1", kind: "Straight-line, 8 block", passes: "5.5 → 4.6 → 3.9 → 3.3 → 2.9 → 2.64", product: "GI12", speed: 12.5, kgh: 1450, dieLife: 62, status: "Running" },
  { id: "DM-2", kind: "Straight-line, 6 block", passes: "5.5 → 4.8 → 4.0", product: "GI8", speed: 9.8, kgh: 1820, dieLife: 81, status: "Running" },
  { id: "DM-3", kind: "Fine wire, 13 die", passes: "2.0 → 1.6 → … → 0.9", product: "BW20", speed: 18.2, kgh: 610, dieLife: 14, status: "Running" },
  { id: "DM-4", kind: "Straight-line, 7 block", passes: "5.5 → 4.6 → 3.9 → 3.4 → 3.15", product: "HB10", speed: 11.4, kgh: 1580, dieLife: 47, status: "Running" },
  { id: "DM-5", kind: "Bull block, inverted", passes: "5.5 → 4.4 → 3.6 → 2.0", product: "BW20", speed: 6.2, kgh: 980, dieLife: 0, status: "Die change" },
  { id: "BW-1", kind: "Barbed wire twister", passes: "2.5 line + 2.0 barb", product: "BB14", speed: 0, kgh: 380, dieLife: 70, status: "Running" },
];

const bays = ["Bay A", "Bay B", "Bay C", "Bay D", "Bay E"];
type Coil = { id: string; bay: string; product: string; kg: number; heat: string; days: number; allotted?: string };
const seedCoils: Coil[] = [
  { id: "C-8812", bay: "Bay A", product: "GI12", kg: 1240, heat: "Z-2207", days: 2 },
  { id: "C-8813", bay: "Bay A", product: "GI12", kg: 1180, heat: "Z-2207", days: 2, allotted: "Maharashtra Fencing" },
  { id: "C-8790", bay: "Bay B", product: "GI8", kg: 1520, heat: "Z-2201", days: 6 },
  { id: "C-8791", bay: "Bay B", product: "GI8", kg: 1480, heat: "Z-2201", days: 6 },
  { id: "C-8804", bay: "Bay C", product: "BW20", kg: 25, heat: "A-1188", days: 1, allotted: "Aurangabad Steel Centre" },
  { id: "C-8805", bay: "Bay C", product: "BW20", kg: 25, heat: "A-1188", days: 1 },
  { id: "C-8770", bay: "Bay D", product: "HB10", kg: 960, heat: "R-5531", days: 11 },
  { id: "C-8771", bay: "Bay D", product: "HB10", kg: 1010, heat: "R-5531", days: 11 },
  { id: "C-8816", bay: "Bay E", product: "BB14", kg: 420, heat: "Z-2209", days: 0 },
];
const bayTons = [
  { label: "Bay A · GI 12", value: 38.4, tone: "accent" as Tone },
  { label: "Bay B · GI 8", value: 46.2, tone: "accent" as Tone },
  { label: "Bay C · Binding", value: 21.6, tone: "late" as Tone, sub: "6 days of orders" },
  { label: "Bay D · HB", value: 58.9, tone: "warn" as Tone, sub: "slow, 11 days old" },
  { label: "Bay E · Barbed", value: 12.1, tone: "ok" as Tone },
];

type Order = { id: string; buyer: string; city: string; product: string; tons: number; rate: number; status: "Booked" | "Loading" | "Dispatched"; truck?: string };
const seedOrders: Order[] = [
  { id: "SO-3301", buyer: "Maharashtra Fencing Co.", city: "Pune", product: "GI12", tons: 18, rate: 78.5, status: "Loading", truck: "MH 21 BH 4417" },
  { id: "SO-3302", buyer: "Aurangabad Steel Centre", city: "Chh. Sambhajinagar", product: "BW20", tons: 12, rate: 72, status: "Booked" },
  { id: "SO-3298", buyer: "Godavari Nail Industries", city: "Nanded", product: "HB10", tons: 24, rate: 64, status: "Dispatched", truck: "MH 26 AD 8812" },
  { id: "SO-3304", buyer: "Krishi Kumpan Kendra", city: "Ahmednagar", product: "BB14", tons: 9, rate: 82, status: "Booked" },
  { id: "SO-3305", buyer: "Vidarbha Hardware", city: "Akola", product: "GI8", tons: 15, rate: 72.5, status: "Booked" },
  { id: "SO-3296", buyer: "Shree Ganesh Construction Mart", city: "Beed", product: "BW20", tons: 8, rate: 71.5, status: "Dispatched", truck: "MH 21 X 9081" },
];

const team: TeamMember[] = [
  { name: "Shrikant Mantri", role: "Managing partner", status: "Busy", load: 90, focus: "Zinc booking and the Vidarbha rate", tasks: [{ title: "Book zinc ingots", due: "11:00" }, { title: "Revise GI rate card", due: "1:00" }, { title: "Bank: rod LC", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2003" },
  { name: "Mahesh Jadhav", role: "Works manager", status: "On floor", load: 86, focus: "DM-5 die change and DM-3 fine-wire dies", tasks: [{ title: "Die change DM-5", due: "now" }, { title: "Galv bath temp log", due: "2:00", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2008" },
  { name: "Rohit Mantri", role: "Sales", status: "In field", load: 74, focus: "Pune fencing buyers", tasks: [{ title: "Maharashtra Fencing visit", due: "12:00" }, { title: "Quote barbed to Krishi Kendra", due: "5:00" }], week: [1, 1, 0, 1, 1, 1], since: "2019" },
  { name: "Ganesh Pawar", role: "Galvanizing line in-charge", status: "On floor", load: 80, focus: "Zinc bath at 452°C, dross removal", tasks: [{ title: "Dross skim", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Asif Shaikh", role: "Coil yard & dispatch", status: "On floor", load: 72, focus: "Loading SO-3301 on MH 21 BH 4417", tasks: [{ title: "Weighbridge slip SO-3301", due: "1:30" }, { title: "E-way bill", due: "2:00" }], week: [1, 1, 1, 1, 1, 1], since: "2016" },
  { name: "Swati Deshmukh", role: "Accounts", status: "Busy", load: 62, focus: "Dealer dues and GST", tasks: [{ title: "Reconcile rod supplier ledger", due: "5:00" }], week: [1, 1, 1, 1, 1, 0], since: "2018" },
];

const agents: WorkforceAgent[] = [
  { name: "Cost Watcher", role: "Re-costs every grade when LME zinc or rod moves", icon: Coins, status: "Needs you", runsToday: 18, hoursSaved: 3, accuracy: 96, last: "just now", skills: ["LME zinc", "Rod rate", "Rate card"], schedule: "Every 15 min in market hours", inbox: [{ title: "Barbed wire margin under ₹4/kg", detail: "Zinc rose $40 since Monday. Rate card says ₹82; cost is ₹78.1." }], log: ["GI 12 cost ₹73.4 at LME $2,812", "Flagged barbed margin", "Rate card draft v14 ready"] },
  { name: "Die Keeper", role: "Tracks die life on every drawing pass", icon: GaugeIcon, status: "Running", runsToday: 9, hoursSaved: 2.5, accuracy: 94, last: "10 min ago", skills: ["Die life", "Wire size checks", "Change log"], schedule: "Every hour", log: ["DM-3 fine dies at 14% life", "DM-5 die change started 11:20", "Ordered 2 TC dies 2.0 mm"] },
  { name: "Yard Clerk", role: "Keeps coil stock by bay and allots coils to orders", icon: Boxes, status: "Running", runsToday: 12, hoursSaved: 3.5, accuracy: 97, last: "6 min ago", skills: ["Coil tags", "Weighbridge", "Orders"], schedule: "On every coil off the line", log: ["Allotted C-8813 to Maharashtra Fencing", "Bay D HB coils 11 days old", "Weighbridge slip matched SO-3298"] },
  { name: "Dues Collector", role: "Follows up dealer payments", icon: IndianRupee, status: "Needs you", runsToday: 3, hoursSaved: 2, accuracy: 90, last: "1 h ago", skills: ["Ageing", "WhatsApp", "Tally"], schedule: "Daily 5 PM", inbox: [{ title: "Vidarbha Hardware at 68 days", detail: "₹6.2 L due, new 15 t order booked. Hold dispatch?" }], log: ["Reminder to Vidarbha Hardware", "Godavari Nail promised RTGS Friday"] },
];

const integrations: Integration[] = [
  { name: "LME zinc feed", category: "Market", status: "Connected", detail: "Zinc cash settlement and live price, every 15 min.", synced: "live", records: "—", mark: "Zn", color: "#d97a2b" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Sales, rod purchases and dealer ledgers.", synced: "3 min ago", records: "11,206 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Weighbridge", category: "Dispatch", status: "Syncing", detail: "Truck gross and tare straight to dispatch slips.", synced: "live", records: "14 trucks today", mark: "WB", color: "#5fc28a" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Rate cards and dispatch updates to dealers.", synced: "just now", records: "860 chats", mark: "W", color: "#1f9d55" },
  { name: "Machine counters", category: "Production", status: "Connected", detail: "Metres and kg per hour from 6 machines.", synced: "live", records: "6 machines", mark: "MC", color: "#7aa7d6" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "metals-wire",
  company: "Shivneri Wires",
  brand: "Shivneri",
  city: "Jalna",
  state: "MH",
  icon: Cable,
  tagline: "GI, binding, HB and barbed wire · 6 drawing machines · 1,860 t a month · 72 people",
  owner: { name: "Shrikant Mantri", first: "Shrikant", initials: "SM", role: "Managing partner" },
  theme: {
    variant: "control",
    paper: "#0f1216",
    panel: "#161b21",
    sunk: "#12161b",
    ink: "#e7eaee",
    mute: "#8b95a3",
    line: "#252c35",
    accent: "#d97a2b",
    accentInk: "#1a0f05",
    soft: "#2a1e14",
    ok: "#5fc28a",
    warn: "#e5b54a",
    late: "#ef6a5a",
    info: "#7aa7d6",
    heading: "mono",
  },
  pulse: [
    { label: "LME zinc", value: "$2,812", delta: "+$40", good: false, trend: [2760, 2771, 2780, 2775, 2790, 2802, 2812], tone: "accent", module: "cost" },
    { label: "Output today", value: "41.6 t", delta: "+6%", trend: [5, 11, 17, 23, 29, 35, 41.6], tone: "ok", module: "drawing" },
    { label: "Coil yard", value: "177 t", delta: "+12 t", good: false, trend: [158, 161, 165, 168, 170, 174, 177], tone: "warn", module: "yard" },
    { label: "Dealer dues", value: "₹48.3 L", delta: "-3%", trend: [52, 51, 50, 50, 49, 48.6, 48.3], tone: "info", module: "orders" },
  ],
  agenda: [
    { at: 9, title: "Shift handover", detail: "DM-5 due for die change", tone: "warn", module: "drawing" },
    { at: 11, title: "Zinc booking", detail: "20 t at LME + ₹18", tone: "accent", module: "cost" },
    { at: 13, title: "Rate card to dealers", detail: "Barbed margin thin", tone: "late", module: "cost" },
    { at: 15, title: "Dispatch round", detail: "SO-3301 loading, 3 booked", count: 4, tone: "info", module: "orders" },
    { at: 17, title: "Dues calls", detail: "Vidarbha 68 days", count: 2, tone: "late", module: "orders" },
  ],
  activity: [
    { time: "11:52 AM", text: "LME zinc up to $2,812, barbed margin now ₹3.9/kg", tone: "late" },
    { time: "11:20 AM", text: "DM-5 stopped for die change, 4.4 mm pass", tone: "warn" },
    { time: "10:45 AM", text: "C-8813 GI 12 allotted to Maharashtra Fencing", tone: "ok" },
    { time: "10:10 AM", text: "Galv bath steady at 452°C", tone: "neutral" },
    { time: "9:30 AM", text: "Rod truck in: 28.4 t of 5.5 mm SAE 1008", tone: "info" },
  ],
  asks: [
    { q: "What does GI 12 gauge cost us today?", a: "₹73.4 a kg at LME zinc $2,812.\n\n• Rod ₹52.0\n• Zinc ₹12.0 (47 kg a tonne at ₹254.8)\n• Drawing ₹3.2, power ₹2.6, pickling ₹1.2\n• Packing ₹0.9, freight ₹1.5\n\nAt ₹78.5 selling we keep ₹5.1 a kg, about ₹21 L a month on 420 t.", sources: ["Coil cost ribbon", "LME feed"] },
    { q: "Which grade is least profitable right now?", a: "HB wire 10 gauge at ₹3.4 a kg, then barbed wire at ₹3.9. Barbed is the worry: it carries 53 kg of zinc a tonne, so every $100 on LME takes ₹0.45 a kg off. Raising barbed to ₹83 restores a ₹4.9 margin.", sources: ["Coil cost ribbon"] },
    { q: "Why is binding wire short?", a: "Two of the three binding-wire machines are slow. DM-5 is down for a die change since 11:20 and DM-3's fine dies are at 14% life. Bay C has 21.6 t, about 6 days of orders, and Aurangabad Steel Centre wants 12 t this week.", sources: ["Drawing passes", "Coil yard"] },
    { q: "Which coils have been sitting longest?", a: "HB wire in Bay D: 58.9 t, the oldest coils 11 days. Godavari Nail took 24 t last week; nobody else has booked HB. A ₹1 a kg offer to nail makers in Nanded and Latur would move it.", sources: ["Coil yard"] },
    { q: "Who owes us money?", a: "₹48.3 L across 9 dealers. Vidarbha Hardware ₹6.2 L at 68 days with a new 15 t order booked; Shree Ganesh Construction Mart ₹3.8 L at 94 days, the oldest.", sources: ["Tally", "Dues Collector"] },
  ],
  run: {
    label: "Runs every 15 minutes in market hours. You can also run it now.",
    title: "Cost Watcher",
    steps: [
      { text: "Pull LME zinc and the dollar rate", result: "$2,812, ₹84.2 to the dollar" },
      { text: "Re-cost 5 grades layer by layer", result: "Barbed margin down to ₹3.9" },
      { text: "Check open orders against cost", result: "SO-3304 barbed booked at ₹82" },
      { text: "Check zinc in stock", result: "11 t, 9 days of galvanizing" },
      { text: "Draft rate card and zinc booking", result: "Barbed +₹1, GI 12 unchanged" },
    ],
    outcome: "Book 20 t of zinc today before LME moves further and send the new rate card with barbed at ₹83. GI 12 and GI 8 still hold a ₹4+ margin.",
    actions: ["Book 20 t zinc", "Send rate card v14", "Offer HB at ₹63 to nail makers"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function MetalsWireDesk() {
  const [coils, setCoils] = React.useState(seedCoils);
  const [orders, setOrders] = React.useState(seedOrders);

  const modules: DeskModule[] = [
    {
      id: "cost",
      label: "Coil cost",
      title: "Coil cost ribbon",
      blurb: "What every grade costs per kg right now, layer by layer, with zinc tied to the LME",
      icon: Coins,
      notes: ["Each ribbon is one kilo of wire: rod on the left, each process layered on, and what's left before the selling price is margin.", "The zinc layer moves with LME every few seconds. Click a grade to re-quote or book zinc."],
      render: () => <CostHome />,
    },
    { id: "drawing", label: "Drawing", count: seedMachines.filter((m) => m.status !== "Running").length, title: "Drawing passes", blurb: "Six machines, the pass schedule on each, speed, output and die life", icon: Activity, render: () => <DrawingTab /> },
    { id: "yard", label: "Coil yard", count: coils.filter((c) => !c.allotted).length, title: "Coil yard", blurb: "Finished coils by bay, how old they are and which order they're for", icon: Boxes, render: () => <YardTab coils={coils} setCoils={setCoils} /> },
    { id: "orders", label: "Orders & dispatch", count: orders.filter((o) => o.status !== "Dispatched").length, title: "Orders & dispatch", blurb: "Booked tonnage, trucks loading, rate approvals and dues", icon: Truck, render: () => <OrdersTab orders={orders} setOrders={setOrders} /> },
    { id: "team", label: "People", title: "People", blurb: "Works, galvanizing, yard, sales and accounts", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents costing, watching dies, tagging coils and chasing dues", icon: Zap, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "LME feed, Tally, weighbridge and machine counters", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: coil cost ribbon ---------------- */

function CostHome() {
  const desk = useDesk();
  const lme = useDrift(LME_BASE, 6, 2500);
  const [open, setOpen] = React.useState<string | null>(null);
  const [sells, setSells] = React.useState<Record<string, number>>(() => Object.fromEntries(products.map((p) => [p.id, p.sell])));
  const [zincBooked, setZincBooked] = React.useState(false);
  const product = products.find((p) => p.id === open) ?? null;
  const priced = products.map((p) => ({ ...p, sell: sells[p.id] }));
  const max = Math.max(...priced.map((p) => p.sell));
  const monthMargin = priced.reduce((a, p) => a + costOf(p, lme).margin * p.tonsMonth * 1000, 0);
  const cur = product ? { ...product, sell: sells[product.id] } : null;
  const curCost = cur ? costOf(cur, lme) : null;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="LME zinc, $/t" value={`$${lme.toFixed(0)}`} delta="+$40" deltaGood={false} hint="since Monday" icon={Coins} tone="accent" trend={[2760, 2771, 2780, 2775, 2790, 2802, lme]} />
        <Stat label="Zinc landed, ₹/kg" value={`₹${zincRate(lme).toFixed(1)}`} hint={`at ₹${USD_INR} to the $ + ₹${ZINC_PREMIUM}`} icon={IndianRupee} />
        <Stat label="5.5 mm rod, Jalna" value={`₹${ROD_RATE}/kg`} hint="SAE 1008, ex-mill" icon={Cable} />
        <Stat label="Margin this month" value={inr(monthMargin, { compact: true })} hint="at today's cost, 1,860 t" icon={GaugeIcon} tone="ok" />
      </div>
      <Panel live title="Coil cost ribbon" sub="One kilo of each grade: cost layers from rod to freight, then margin up to the selling price">
        <div className="space-y-4">
          {priced.map((p) => {
            const c = costOf(p, lme);
            return (
              <button key={p.id} type="button" onClick={() => setOpen(p.id)} className="block w-full text-left">
                <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-[13.5px] font-semibold">
                    {p.name} <span className="font-normal text-d-mute">· {p.size}</span>
                  </span>
                  <span className="font-mono text-[12px]">
                    cost ₹{c.total.toFixed(1)} · sell ₹{p.sell.toFixed(1)} ·{" "}
                    <span className={c.margin < 4 ? "text-d-late" : "text-d-ok"}>+₹{c.margin.toFixed(1)}</span>
                  </span>
                </div>
                <div className="flex h-7 overflow-hidden rounded-[6px] bg-d-sunk" style={{ width: `${(p.sell / max) * 100}%` }}>
                  {c.layers.map((l) => (
                    <span key={l.id} title={`${l.id} ₹${l.value.toFixed(1)}`} className="h-full border-r border-d-panel/60 transition-[width] duration-700" style={{ width: `${(l.value / p.sell) * 100}%`, background: l.hue, opacity: l.id === "Zinc" ? 1 : 0.8 }} />
                  ))}
                  <span className="flex h-full items-center justify-center font-mono text-[10.5px] font-semibold transition-[width] duration-700" style={{ width: `${(Math.max(0, c.margin) / p.sell) * 100}%`, background: c.margin < 4 ? "var(--d-late)" : "var(--d-ok)", color: "var(--d-paper)" }}>
                    {c.margin.toFixed(1)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[11.5px] text-d-mute">
          {LAYERS.map((l) => (
            <span key={l.id} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: l.hue }} /> {l.id}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-d-ok" /> Margin
          </span>
        </div>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel icon={Activity} title="Output by grade this month" sub="Tonnes drawn and finished">
          <Bars data={products.map((p) => ({ label: p.id, value: p.tonsMonth, tone: p.zincKgPerT ? "accent" : "info", note: p.name }))} format={(v) => `${v} t`} height={160} />
        </Panel>
        <Panel icon={Coins} title="Zinc cover" sub={zincBooked ? "31 t: 11 t in stock + 20 t booked" : "11 t in stock, about 9 days of galvanizing"} action={<Btn size="sm" icon={ArrowRight} onClick={() => desk.goTab("drawing")}>Machines</Btn>}>
          <Meter value={zincBooked ? 31 : 11} max={40} tone={zincBooked ? "ok" : "warn"} height={10} />
          <p className="mt-3 text-[12.5px] text-d-mute">Galvanizing uses about 1.2 t of zinc a day across GI 12, GI 8 and barbed.</p>
          <Btn
            className="mt-3"
            variant="solid"
            disabled={zincBooked}
            onClick={() => {
              setZincBooked(true);
              toast.success("20 t zinc booked", { description: `At LME $${lme.toFixed(0)} + ₹${ZINC_PREMIUM}, ${inr(zincRate(lme) * 20000, { compact: true })}` });
              desk.log(`Booked 20 t zinc at LME $${lme.toFixed(0)}`, "ok");
            }}
          >
            {zincBooked ? "Booked" : "Book 20 t now"}
          </Btn>
        </Panel>
      </div>

      <Sheet
        open={!!cur}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={cur ? `${cur.size} · ${cur.tonsMonth} t a month` : ""}
        title={cur?.name ?? ""}
        sub={cur && curCost ? `Cost ₹${curCost.total.toFixed(2)} · sell ₹${cur.sell.toFixed(1)} · margin ₹${curCost.margin.toFixed(2)} a kg` : ""}
        footer={
          cur && (
            <>
              <Btn
                icon={RotateCcw}
                onClick={() => {
                  setSells((s) => ({ ...s, [cur.id]: cur.sell + 1 }));
                  toast.success(`${cur.name} raised to ₹${(cur.sell + 1).toFixed(1)}`, { description: "Rate card draft updated" });
                  desk.log(`${cur.name} rate raised by ₹1 to ₹${(cur.sell + 1).toFixed(1)}`, "warn");
                }}
              >
                Raise ₹1
              </Btn>
              <Btn
                variant="solid"
                icon={Send}
                onClick={() => {
                  toast.success("Rate card sent to 42 dealers", { description: `${cur.name} at ₹${cur.sell.toFixed(1)} a kg, valid till 6 PM` });
                  desk.log(`Rate card sent with ${cur.name} at ₹${cur.sell.toFixed(1)}`, "info");
                }}
              >
                Send rate card
              </Btn>
            </>
          )
        }
      >
        {cur && curCost && (
          <div className="space-y-4">
            <ul className="divide-y divide-d-line">
              {curCost.layers.map((l) => (
                <li key={l.id} className="flex items-center gap-3 py-2 text-[13px]">
                  <span className="h-3 w-3 rounded-[3px]" style={{ background: l.hue }} />
                  <span className="flex-1">{l.id}</span>
                  {l.id === "Zinc" && <span className="font-mono text-[11px] text-d-mute">{cur.zincKgPerT} kg/t</span>}
                  <span className="tnum w-16 text-right font-mono">₹{l.value.toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <KV items={[{ k: "Margin a month", v: inr(curCost.margin * cur.tonsMonth * 1000, { compact: true }) }, { k: "Every $100 on LME", v: cur.zincKgPerT ? `₹${((cur.zincKgPerT / 1000) * 0.1 * USD_INR).toFixed(2)}/kg` : "No zinc" }]} />
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Drawing passes ---------------- */

function DrawingTab() {
  const desk = useDesk();
  const [machines, setMachines] = React.useState(seedMachines);
  const total = useDrift(41.6, 0.15, 3000);
  const hours = ["7", "8", "9", "10", "11", "12"];
  const heat = machines.map((m, i) => hours.map((_, h) => (m.status === "Die change" && h >= 4 ? 0 : Math.round(m.kgh * (0.85 + ((i + h) % 4) * 0.05)))));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Drawn today" value={`${total.toFixed(1)} t`} delta="+6%" icon={Activity} tone="ok" />
        <Stat label="Machines running" value={`${machines.filter((m) => m.status === "Running").length} / ${machines.length}`} hint="DM-5 in die change" icon={GaugeIcon} />
        <Stat label="Dies under 20% life" value={machines.filter((m) => m.dieLife < 20).length} hint="change before next shift" icon={RotateCcw} tone="late" />
      </div>
      <Panel title="Machines and pass schedules" sub="Rod goes in at 5.5 mm and comes down die by die">
        <DataTable
          rows={machines}
          rowKey={(m) => m.id}
          columns={[
            { key: "id", label: "Machine", render: (m) => <span className="font-mono font-semibold">{m.id}</span> },
            { key: "k", label: "Type", render: (m) => <span className="text-d-mute">{m.kind}</span>, wide: true },
            { key: "p", label: "Passes, mm", render: (m) => <span className="font-mono text-[11.5px]">{m.passes}</span> },
            { key: "s", label: "m/s", align: "right", render: (m) => <span className="tnum font-mono">{m.speed || "—"}</span> },
            { key: "o", label: "kg/h", align: "right", render: (m) => <span className="tnum font-mono">{m.kgh.toLocaleString("en-IN")}</span>, sort: (m) => m.kgh },
            { key: "d", label: "Die life", render: (m) => <div className="w-24"><Meter value={m.dieLife} tone={m.dieLife < 20 ? "late" : m.dieLife < 50 ? "warn" : "ok"} /></div>, sort: (m) => m.dieLife },
            { key: "st", label: "", render: (m) => <Pill tone={m.status === "Running" ? "ok" : "warn"}>{m.status}</Pill> },
            {
              key: "a",
              label: "",
              align: "right",
              render: (m) =>
                m.dieLife < 20 ? (
                  <Btn
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      setMachines((cur) => cur.map((x) => (x.id === m.id ? { ...x, dieLife: 100, status: "Running" } : x)));
                      toast.success(`${m.id} dies changed`, { description: "Die Keeper logged the new TC set" });
                      desk.log(`${m.id} die change done`, "ok");
                    }}
                  >
                    Dies changed
                  </Btn>
                ) : null,
            },
          ]}
        />
      </Panel>
      <Panel title="Kilos per hour" sub="Each machine this shift">
        <HeatGrid rows={machines.map((m) => m.id)} cols={hours.map((h) => `${h}:00`)} values={heat} format={(v) => (v ? `${(v / 1000).toFixed(1)}t` : "—")} onCell={(r, c) => toast(`${machines[r].id} at ${hours[c]}:00`, { description: `${heat[r][c].toLocaleString("en-IN")} kg` })} />
      </Panel>
    </div>
  );
}

/* ---------------- Coil yard ---------------- */

function YardTab({ coils, setCoils }: { coils: Coil[]; setCoils: React.Dispatch<React.SetStateAction<Coil[]>> }) {
  const desk = useDesk();
  const [bay, setBay] = React.useState<string>("All");
  const shown = coils.filter((c) => bay === "All" || c.bay === bay);
  return (
    <div className="space-y-5">
      <div className="grid gap-6 xl:grid-cols-[1fr_1.6fr]">
        <Panel icon={Boxes} title="Tonnes by bay" sub="177 t finished, waiting for trucks">
          <HBars data={bayTons} format={(v) => `${v} t`} onSelect={(l) => setBay(l.split(" · ")[0])} />
        </Panel>
        <Panel title="Coil tags" sub="Each coil with its zinc or rod heat number">
          <div className="mb-3">
            <Segmented size="sm" options={["All", ...bays]} value={bay} onChange={setBay} />
          </div>
          <DataTable
            rows={shown}
            rowKey={(c) => c.id}
            dense
            columns={[
              { key: "id", label: "Coil", render: (c) => <span className="font-mono">{c.id}</span> },
              { key: "b", label: "Bay", render: (c) => c.bay },
              { key: "p", label: "Grade", render: (c) => <span className="font-mono">{c.product}</span> },
              { key: "kg", label: "kg", align: "right", render: (c) => <span className="tnum font-mono">{c.kg.toLocaleString("en-IN")}</span> },
              { key: "h", label: "Heat", render: (c) => <span className="font-mono text-d-mute">{c.heat}</span>, wide: true },
              { key: "d", label: "Age", align: "right", render: (c) => <span className={`tnum font-mono ${c.days > 7 ? "text-d-warn" : ""}`}>{c.days}d</span>, sort: (c) => c.days },
              {
                key: "a",
                label: "Order",
                align: "right",
                render: (c) =>
                  c.allotted ? (
                    <Pill tone="ok">{c.allotted}</Pill>
                  ) : (
                    <Btn
                      size="sm"
                      onClick={() => {
                        const buyer = seedOrders.find((o) => o.product === c.product && o.status === "Booked")?.buyer ?? "Stock sale";
                        setCoils((cur) => cur.map((x) => (x.id === c.id ? { ...x, allotted: buyer } : x)));
                        toast.success(`${c.id} allotted to ${buyer}`);
                        desk.log(`${c.id} (${c.kg} kg) allotted to ${buyer}`, "ok");
                      }}
                    >
                      Allot
                    </Btn>
                  ),
              },
            ]}
          />
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- Orders & dispatch ---------------- */

function OrdersTab({ orders, setOrders }: { orders: Order[]; setOrders: React.Dispatch<React.SetStateAction<Order[]>> }) {
  const desk = useDesk();
  const tone: Record<Order["status"], Tone> = { Booked: "info", Loading: "warn", Dispatched: "ok" };
  return (
    <div className="space-y-5">
      <Panel title="Orders" sub={`${orders.reduce((a, o) => a + o.tons, 0)} t booked this week`}>
        <DataTable
          rows={orders}
          rowKey={(o) => o.id}
          search={(o) => `${o.id} ${o.buyer} ${o.city}`}
          searchPlaceholder="Search buyer or city"
          filter={{ get: (o) => o.status, options: ["Booked", "Loading", "Dispatched"] }}
          columns={[
            { key: "id", label: "Order", render: (o) => <span className="font-mono">{o.id}</span> },
            { key: "b", label: "Buyer", render: (o) => <span className="font-medium">{o.buyer}</span>, sort: (o) => o.buyer },
            { key: "c", label: "City", render: (o) => <span className="text-d-mute">{o.city}</span>, wide: true },
            { key: "p", label: "Grade", render: (o) => <span className="font-mono">{o.product}</span> },
            { key: "t", label: "Tonnes", align: "right", render: (o) => <span className="tnum font-mono">{o.tons}</span>, sort: (o) => o.tons },
            { key: "v", label: "Value", align: "right", render: (o) => <span className="tnum font-mono">{inr(o.tons * 1000 * o.rate, { compact: true })}</span> },
            { key: "s", label: "Status", render: (o) => <Pill tone={tone[o.status]}>{o.status}</Pill> },
            {
              key: "a",
              label: "",
              align: "right",
              render: (o) =>
                o.status === "Dispatched" ? (
                  <Btn size="sm" variant="ghost" icon={MessageCircle} onClick={() => toast.success(`Truck ${o.truck} details sent to ${o.buyer}`)}>
                    Notify
                  </Btn>
                ) : (
                  <Btn
                    size="sm"
                    variant="soft"
                    icon={o.status === "Booked" ? Truck : CheckCheck}
                    onClick={() => {
                      const next = o.status === "Booked" ? "Loading" : "Dispatched";
                      setOrders((cur) => cur.map((x) => (x.id === o.id ? { ...x, status: next, truck: x.truck ?? "MH 21 BQ 2260" } : x)));
                      toast.success(`${o.id} ${next === "Loading" ? "truck placed for loading" : "dispatched with e-way bill"}`);
                      desk.log(`${o.id} ${o.buyer}: ${next}`, next === "Dispatched" ? "ok" : "info");
                    }}
                  >
                    {o.status === "Booked" ? "Place truck" : "Dispatch"}
                  </Btn>
                ),
            },
          ]}
        />
      </Panel>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel icon={CheckCheck} title="Rate approvals" sub="Below rate card, waiting on Shrikant">
          <ApprovalQueue
            items={[
              { id: "r1", title: "Vidarbha Hardware · GI 8 at ₹71.8", sub: "15 t · card ₹72.5 · ₹6.2 L due at 68 days", amount: inr(1077000), meta: "−₹0.7" },
              { id: "r2", title: "Godavari Nail · HB 10 at ₹63", sub: "30 t · clears 11-day-old Bay D coils", amount: inr(1890000), meta: "−₹1.0" },
              { id: "r3", title: "Krishi Kumpan Kendra · barbed at ₹82", sub: "9 t · cost now ₹78.1", amount: inr(738000), meta: "Thin", tone: "late" },
            ]}
            onDecide={(id, d) => d && desk.log(`Rate ${id} ${d}`, d === "approved" ? "ok" : "warn")}
          />
        </Panel>
        <Panel icon={IndianRupee} title="Dealer dues" sub="₹48.3 L across 9 dealers">
          <AgingBar
            format={(v) => inr(v, { compact: true })}
            buckets={[
              { label: "Under 30 days", value: 2240000, tone: "ok" },
              { label: "30–60 days", value: 1390000, tone: "info" },
              { label: "60–90 days", value: 820000, tone: "warn" },
              { label: "Over 90 days", value: 380000, tone: "late" },
            ]}
          />
        </Panel>
      </div>
    </div>
  );
}
