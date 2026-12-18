"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Bot,
  Calculator,
  CalendarCheck,
  ClipboardCheck,
  Factory,
  FileText,
  Flame,
  IndianRupee,
  KanbanSquare,
  MessageCircle,
  Plug,
  Send,
  Thermometer,
  Users,
  Wrench,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Donut, Gauge, HBars } from "../charts";
import { Board, Checklist, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Ushna Thermal Systems, Pune. Fictional industrial heater and HVAC maker.
   ============================================================ */

type Mode = "Water / liquid" | "Air duct" | "Oven load";
type Sheath = "SS304" | "SS316" | "Incoloy 800";
type Control = "Thyristor" | "Contactor steps";

type Enquiry = {
  id: string;
  client: string;
  city: string;
  ask: string;
  mode: Mode;
  /** litres, m³/h or kg depending on mode */
  qty: number;
  tIn: number;
  tOut: number;
  hours: number;
  loss: number;
  sheath: Sheath;
  control: Control;
  via: string;
  age: string;
};

const ENQUIRIES: Enquiry[] = [
  { id: "EQ-771", client: "Indrayani Pharma", city: "Chakan", ask: "Process water tank heater, 3,000 L", mode: "Water / liquid", qty: 3000, tIn: 25, tOut: 80, hours: 2, loss: 10, sheath: "SS316", control: "Thyristor", via: "Email", age: "2 days" },
  { id: "EQ-774", client: "Bhosari Powder Coaters", city: "Bhosari", ask: "Paint booth air heater", mode: "Air duct", qty: 12000, tIn: 20, tOut: 60, hours: 1, loss: 8, sheath: "SS304", control: "Contactor steps", via: "IndiaMART", age: "1 day" },
  { id: "EQ-776", client: "Talegaon Forgings", city: "Talegaon", ask: "Tempering oven, 1.8 t batch", mode: "Oven load", qty: 1800, tIn: 30, tOut: 220, hours: 1.5, loss: 25, sheath: "Incoloy 800", control: "Thyristor", via: "Repeat", age: "today" },
  { id: "EQ-779", client: "Hinjewadi Data Park", city: "Hinjewadi", ask: "AHU reheat coil, 8,000 m³/h", mode: "Air duct", qty: 8000, tIn: 14, tOut: 22, hours: 1, loss: 5, sheath: "SS304", control: "Thyristor", via: "Consultant", age: "4 days" },
];

const ELEMENT_KW: Record<Mode, number> = { "Water / liquid": 9, "Air duct": 6, "Oven load": 3 };
const SHEATH_RATE: Record<Sheath, number> = { SS304: 1450, SS316: 1900, "Incoloy 800": 2600 };
const CONTROL_RATE: Record<Control, number> = { Thyristor: 2100, "Contactor steps": 900 };

function heatLoad(e: Pick<Enquiry, "mode" | "qty" | "tIn" | "tOut" | "hours" | "loss">) {
  const dT = Math.max(0, e.tOut - e.tIn);
  const base = e.mode === "Water / liquid" ? (e.qty * 4.186 * dT) / (e.hours * 3600) : e.mode === "Air duct" ? (e.qty * 1.2 * 1.005 * dT) / 3600 : (e.qty * 0.49 * dT) / (e.hours * 3600);
  const need = base * (1 + e.loss / 100);
  const size = ELEMENT_KW[e.mode];
  const n = Math.max(1, Math.ceil(need / size));
  return { base, need, n, size, installed: n * size, banks: Math.max(1, Math.ceil(n / 6)) };
}

function priceOf(installed: number, sheath: Sheath, control: Control, margin: number) {
  const elements = installed * SHEATH_RATE[sheath];
  const panel = installed * CONTROL_RATE[control];
  const frame = 45000 + installed * 300;
  const testing = 12000;
  const cost = elements + panel + frame + testing;
  return { elements, panel, frame, testing, cost, price: cost * (1 + margin / 100) };
}

type Deal = { id: string; client: string; scope: string; value: number; stage: "Enquiry" | "Heat-load done" | "Quoted" | "Negotiation" | "Won"; owner: string };
const SEED_DEALS: Deal[] = [
  { id: "EQ-779", client: "Hinjewadi Data Park", scope: "AHU reheat coil", value: 182000, stage: "Enquiry", owner: "Sneha" },
  { id: "EQ-774", client: "Bhosari Powder Coaters", scope: "Paint booth air heater", value: 632000, stage: "Enquiry", owner: "Rohan" },
  { id: "EQ-771", client: "Indrayani Pharma", scope: "Process water heater", value: 636000, stage: "Heat-load done", owner: "Sneha" },
  { id: "EQ-776", client: "Talegaon Forgings", scope: "Tempering oven heaters", value: 307000, stage: "Enquiry", owner: "Rohan" },
  { id: "QT-1182", client: "Saswad Agro Foods", scope: "Hot air generator 90 kW", value: 760000, stage: "Quoted", owner: "Rohan" },
  { id: "QT-1179", client: "Uruli Polymers", scope: "Barrel heaters × 64", value: 290000, stage: "Quoted", owner: "Sneha" },
  { id: "QT-1171", client: "Kurkumbh Speciality Chem", scope: "Flameproof tank heater 48 kW", value: 1120000, stage: "Negotiation", owner: "Aniruddha" },
  { id: "QT-1168", client: "Jejuri Castings", scope: "Ladle preheater", value: 540000, stage: "Negotiation", owner: "Rohan" },
  { id: "UTS-SO-425", client: "Shirwal Dairy", scope: "Hot air generator 120 kW", value: 980000, stage: "Won", owner: "Rohan" },
];
const DEAL_COLS: { id: Deal["stage"]; label: string; tone?: Tone }[] = [
  { id: "Enquiry", label: "Enquiry", tone: "neutral" },
  { id: "Heat-load done", label: "Heat-load done", tone: "info" },
  { id: "Quoted", label: "Quoted", tone: "accent" },
  { id: "Negotiation", label: "Negotiation", tone: "warn" },
  { id: "Won", label: "Won", tone: "ok" },
];

const SHOP_STAGES = ["Coil winding", "MgO filling", "Sheathing", "Assembly", "Testing", "Dispatch"] as const;
type ShopStage = (typeof SHOP_STAGES)[number];
type ShopOrder = { id: string; client: string; item: string; kw: number; value: number; stage: ShopStage; due: string; risk?: string; ir?: string };
const SHOP: ShopOrder[] = [
  { id: "UTS-SO-412", client: "Nashik Cold Chain", item: "AHU with reheat, 24 kW", kw: 24, value: 410000, stage: "Dispatch", due: "19 Dec", ir: "IR 500 MΩ, HV 1.5 kV pass" },
  { id: "UTS-SO-416", client: "Ambernath Plastics", item: "Ceramic barrel heaters × 48", kw: 58, value: 260000, stage: "Testing", due: "20 Dec", risk: "2 heaters failed IR, rework", ir: "46 of 48 pass" },
  { id: "UTS-SO-418", client: "Chakan Auto Paints", item: "Oven air heater, 72 kW", kw: 72, value: 690000, stage: "Assembly", due: "23 Dec" },
  { id: "UTS-SO-421", client: "Ranjangaon Food Park", item: "CIP water heater, 54 kW", kw: 54, value: 520000, stage: "MgO filling", due: "2 Jan" },
  { id: "UTS-SO-423", client: "Kurkumbh Chemicals", item: "Flameproof heater, 36 kW", kw: 36, value: 880000, stage: "Sheathing", due: "6 Jan", risk: "Flameproof enclosure test certificate awaited" },
  { id: "UTS-SO-425", client: "Shirwal Dairy", item: "Hot air generator, 120 kW", kw: 120, value: 980000, stage: "Coil winding", due: "15 Jan" },
];

type Amc = { id: string; client: string; units: string; next: string; due: number; value: number; renew: string; status: "Due" | "Booked" | "Done" | "Overdue" };
const AMCS: Amc[] = [
  { id: "AMC-208", client: "Chakan Auto Paints", units: "3 oven heaters, 2 panels", next: "Today", due: 0, value: 145000, renew: "Mar 2027", status: "Booked" },
  { id: "AMC-196", client: "Pirangut Pharma", units: "HVAC reheat ×6", next: "Tomorrow", due: 1, value: 220000, renew: "Jan 2027", status: "Due" },
  { id: "AMC-211", client: "Bhosari Powder Coaters", units: "Booth heater 140 kW", next: "21 Dec", due: 3, value: 98000, renew: "Jun 2027", status: "Due" },
  { id: "AMC-185", client: "Talegaon Forgings", units: "2 tempering ovens", next: "12 Dec", due: -6, value: 160000, renew: "Dec 2026", status: "Overdue" },
  { id: "AMC-202", client: "Saswad Agro Foods", units: "Dryer heaters ×4", next: "23 Dec", due: 5, value: 120000, renew: "Feb 2027", status: "Due" },
  { id: "AMC-177", client: "Ranjangaon Food Park", units: "CIP heaters ×3", next: "16 Dec", due: -2, value: 132000, renew: "Jan 2027", status: "Done" },
  { id: "AMC-190", client: "Uruli Polymers", units: "Barrel heaters, 14 machines", next: "15 Dec", due: -3, value: 85000, renew: "Dec 2026", status: "Overdue" },
];

const team: TeamMember[] = [
  { name: "Aniruddha Kulkarni", role: "Managing Partner", status: "Busy", load: 90, focus: "Kurkumbh flameproof negotiation and two quotes", tasks: [{ title: "Kurkumbh price call", due: "12:00" }, { title: "Sign Indrayani quote", due: "3:00" }, { title: "Two AMC renewals due this month", due: "Fri" }], week: [1, 1, 1, 1, 1, 1], since: "1996" },
  { name: "Sneha Deshpande", role: "Application engineer", status: "Busy", load: 84, focus: "Heat loads for Indrayani and Hinjewadi", tasks: [{ title: "Hinjewadi reheat data sheet", due: "1:00" }, { title: "Indrayani quote final", due: "2:30" }], week: [1, 1, 1, 1, 1, 0], since: "2017" },
  { name: "Rohan Jadhav", role: "Sales, Pune & Nashik", status: "In field", load: 76, focus: "Bhosari booth survey; Jejuri follow-up", tasks: [{ title: "Bhosari airflow reading", due: "11:30", done: true }, { title: "Jejuri revised offer", due: "5:00" }], week: [1, 1, 1, 0, 1, 1], since: "2019" },
  { name: "Mahesh Pawar", role: "Shop foreman", status: "On floor", load: 88, focus: "Chakan oven heater assembly; Ambernath rework", tasks: [{ title: "Rework 2 barrel heaters", due: "3:00" }, { title: "MgO fill for Ranjangaon", due: "tomorrow" }], week: [1, 1, 1, 1, 1, 1], since: "2005" },
  { name: "Vaishali Gokhale", role: "Testing & quality", status: "On floor", load: 72, focus: "IR and HV tests, test certificates", tasks: [{ title: "Retest Ambernath ×2", due: "4:00" }, { title: "Certificate SO-412", due: "done", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
  { name: "Sachin More", role: "Service & AMC", status: "In field", load: 80, focus: "Chakan AMC visit today; Talegaon overdue", tasks: [{ title: "Chakan Auto Paints AMC", due: "today" }, { title: "Book Talegaon visit", due: "today" }], week: [1, 1, 1, 1, 1, 1], since: "2011" },
  { name: "Pallavi Joshi", role: "Accounts & purchase", status: "Busy", load: 64, focus: "Nichrome wire and MgO purchase; AMC invoices", tasks: [{ title: "PO for Ni-Cr 80/20 wire", due: "today" }], week: [1, 1, 1, 1, 1, 0], since: "2016" },
];

const agents: WorkforceAgent[] = [
  { name: "Heat-load Engineer", role: "Reads enquiries and works out kW, elements and control", icon: Calculator, status: "Running", runsToday: 4, hoursSaved: 5, accuracy: 92, last: "25 min ago", skills: ["Heat load", "Element sizing", "Data sheets"], schedule: "On every enquiry", log: ["EQ-776 oven: 38.8 kW, 13 × 3 kW Incoloy", "EQ-774 booth: 29 × 6 kW, 5 banks", "Flagged EQ-779 missing coil face area"] },
  { name: "Quote Writer", role: "Prices the heat load and drafts the offer letter", icon: FileText, status: "Needs you", runsToday: 3, hoursSaved: 4, accuracy: 90, last: "1 h ago", skills: ["Rates", "Margins", "Offer letters"], schedule: "After every heat load", inbox: [{ title: "Indrayani Pharma quote ready", detail: "108 kW, SS316, thyristor. About ₹6.4 L at 22% margin." }], log: ["Drafted Saswad offer", "Updated Ni-Cr wire rate +4%", "Margin check: Jejuri at 14%, below floor"] },
  { name: "Test Certificate Maker", role: "Turns IR and HV readings into certificates", icon: ClipboardCheck, status: "Running", runsToday: 6, hoursSaved: 2, accuracy: 98, last: "40 min ago", skills: ["IR readings", "HV test", "PDF"], schedule: "On every test", log: ["Certificate SO-412 issued", "Ambernath: 2 IR fails logged", "Sent SO-412 docs with dispatch"] },
  { name: "AMC Planner", role: "Books AMC visits and chases renewals", icon: CalendarCheck, status: "Needs you", runsToday: 2, hoursSaved: 3, accuracy: 94, last: "9:00 AM", skills: ["Calendar", "Renewals", "WhatsApp"], schedule: "Daily 9 AM", inbox: [{ title: "2 visits overdue", detail: "Talegaon Forgings 6 days, Uruli Polymers 3 days. Both renew this month." }], log: ["Booked Chakan for today", "Sent 3 renewal reminders", "Talegaon visit overdue 6 days"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Quotes, sales bills, AMC invoices and purchase.", synced: "7 min ago", records: "11,280 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "IndiaMART lead manager", category: "Leads", status: "Connected", detail: "Enquiries into the heat-load queue.", synced: "3 min ago", records: "2,140 leads", mark: "IM", color: "#2e3192" },
  { name: "Insulation tester", category: "Testing", status: "Connected", detail: "IR and HV readings into test certificates.", synced: "40 min ago", records: "6 tests today", mark: "IR", color: "#f26b2a" },
  { name: "Gmail", category: "Messaging", status: "Connected", detail: "Consultant enquiries with data sheets.", synced: "5 min ago", records: "3,100 threads", mark: "G", color: "#ea4335" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "AMC visit reports and photos to clients.", synced: "just now", records: "940 chats", mark: "W", color: "#1f9d55" },
  { name: "Google Calendar", category: "Service", status: "Syncing", detail: "Service engineer visit calendar.", synced: "live", records: "38 AMCs", mark: "C", color: "#4285f4" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "thermal-equipment",
  company: "Ushna Thermal Systems",
  brand: "Ushna",
  city: "Pune",
  state: "MH",
  icon: Flame,
  tagline: "Industrial heaters and HVAC reheat · 38 AMC clients · Bhosari works · 58 people",
  owner: { name: "Aniruddha Kulkarni", first: "Aniruddha", initials: "AK", role: "Managing Partner" },
  theme: {
    variant: "control",
    paper: "#11161d",
    panel: "#18202a",
    sunk: "#141b24",
    ink: "#eef1f4",
    mute: "#93a0ae",
    line: "#2a3440",
    accent: "#f26b2a",
    accentInk: "#1a0d05",
    soft: "#2b1d16",
    ok: "#4cc38a",
    warn: "#f0b544",
    late: "#ff5f57",
    info: "#5fa8e8",
    heading: "mono",
  },
  pulse: [
    { label: "Enquiries to quote", value: "4", delta: "+2", trend: [2, 3, 2, 3, 2, 3, 4], module: "lab" },
    { label: "Quotes out", value: "₹27.1 L", delta: "+₹7.6 L", trend: [14, 16, 18, 19, 22, 24, 27.1], tone: "info", module: "pipeline" },
    { label: "Shop orders", value: "6", delta: "+1", trend: [4, 4, 5, 5, 5, 6, 6], module: "shop" },
    { label: "IR first-pass", value: "95.8%", delta: "-2.1", good: false, trend: [98, 98, 97, 98, 97, 97, 95.8], tone: "warn", module: "shop" },
    { label: "AMC visits overdue", value: "2", delta: "+1", good: false, trend: [0, 1, 1, 0, 1, 1, 2], tone: "late", module: "amc" },
  ],
  agenda: [
    { at: 9.5, title: "Heat-load review", detail: "4 enquiries, Sneha", tone: "accent", module: "lab" },
    { at: 11, title: "Chakan AMC visit", detail: "Sachin · 3 oven heaters", tone: "info", module: "amc" },
    { at: 12, title: "Kurkumbh price call", detail: "Flameproof 48 kW, ₹11.2 L", tone: "warn", module: "pipeline" },
    { at: 15, title: "Sign Indrayani quote", detail: "108 kW, SS316", tone: "accent", module: "lab" },
    { at: 16, title: "Ambernath retest", detail: "2 barrel heaters", tone: "late", module: "shop" },
  ],
  activity: [
    { time: "11:35 AM", text: "Heat-load Engineer: EQ-776 oven needs 38.8 kW", tone: "info" },
    { time: "11:02 AM", text: "Ambernath barrel heaters: 2 of 48 failed IR", tone: "late" },
    { time: "10:40 AM", text: "Rohan logged 12,000 m³/h at Bhosari booth", tone: "ok" },
    { time: "10:05 AM", text: "SO-412 test certificate issued", tone: "ok" },
    { time: "9:20 AM", text: "New IndiaMART enquiry: Bhosari Powder Coaters", tone: "info" },
  ],
  asks: [
    { q: "What does Indrayani's heater need?", a: "3,000 L of water from 25 to 80°C in 2 hours is about 96 kW. With 10% losses it's 105.5 kW, so 12 elements of 9 kW: 108 kW installed in 2 banks. SS316 sheath for pharma water and a thyristor for ±1°C control.\n\nPriced at 22% margin it comes to about ₹6.4 L. You can change any input in the quote lab.", sources: ["Heat-load quote lab", "EQ-771 data sheet"] },
    { q: "Which quotes are below our margin floor?", a: "One. Jejuri Castings' ladle preheater is at 14% after Rohan's second discount, against our 18% floor. Kurkumbh's flameproof heater is at 21% and they're asking for 5% off; 3% keeps us above the floor.", sources: ["Quote Writer", "Projects"] },
    { q: "What's stuck on the shop floor?", a: "Two orders:\n• UTS-SO-416 Ambernath Plastics: 2 of 48 barrel heaters failed IR. Rework and retest at 4 PM, due 20 Dec.\n• UTS-SO-423 Kurkumbh Chemicals: the flameproof enclosure test certificate hasn't come from the enclosure maker. Sheathing continues; dispatch can't happen without it.\n\nSO-412 for Nashik Cold Chain is tested and dispatches today.", sources: ["Shop orders", "Test certificates"] },
    { q: "Which AMC visits are late?", a: "Talegaon Forgings is 6 days overdue and Uruli Polymers 3 days. Both renew this month: ₹1.6 L and ₹85,000. Book both this week before renewal calls; Sachin is free Friday afternoon.", sources: ["AMC visits", "Google Calendar"] },
  ],
  run: {
    label: "Runs on every new enquiry. You can also run it now.",
    title: "Heat-load Engineer",
    steps: [
      { text: "Read 4 open enquiries and data sheets", result: "1 missing coil face area" },
      { text: "Work out heat load with losses", result: "105.5, 173.7, 38.8 and 22.5 kW" },
      { text: "Size elements, sheath and control", result: "12 × 9 kW, 29 × 6 kW, 13 × 3 kW, 4 × 6 kW" },
      { text: "Price at current wire and MgO rates", result: "All four above the 18% floor" },
      { text: "Draft offers for Sneha to check", result: "4 drafts, 1 question to Hinjewadi" },
    ],
    outcome: "Four quotes worth about ₹17.6 L are ready to check. Indrayani is the one to send today; they've asked twice. Hinjewadi needs the coil face area before we commit.",
    actions: ["Send Indrayani quote", "Ask Hinjewadi for coil data", "Send Bhosari quote", "Send Talegaon quote"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function ThermalEquipmentDesk() {
  const [deals, setDeals] = React.useState(SEED_DEALS);
  const modules: DeskModule[] = [
    { id: "lab", label: "Quote lab", count: ENQUIRIES.length, title: "Heat-load quote lab", blurb: "Pick an enquiry, set the process, and the heater, control panel and price build themselves", icon: Calculator, notes: ["Pick an enquiry on the left. Its process data fills the calculator.", "Change flow, temperatures or heat-up time and watch kW, elements and price move.", "Save it as a quote and it lands in the pipeline."], render: () => <QuoteLab setDeals={setDeals} /> },
    { id: "pipeline", label: "Pipeline", count: deals.filter((d) => d.stage === "Quoted" || d.stage === "Negotiation").length, title: "Quotes & orders", blurb: "Enquiry to won order. Drag a card when it moves.", icon: KanbanSquare, render: () => <PipelineModule deals={deals} setDeals={setDeals} /> },
    { id: "shop", label: "Shop orders", count: SHOP.filter((s) => s.risk).length, title: "Shop orders", blurb: "Coil winding to test certificate and dispatch", icon: Factory, render: () => <ShopModule /> },
    { id: "amc", label: "AMC visits", count: AMCS.filter((a) => a.status === "Overdue").length, title: "AMC visits", blurb: "Service visits, reports and renewals for 38 contracts", icon: Wrench, render: () => <AmcModule /> },
    { id: "team", label: "People", title: "People", blurb: "Application, sales, shop, testing and service", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents sizing heaters, writing quotes and booking visits", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "Tally, IndiaMART, the insulation tester and the service calendar", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: heat-load quote lab ---------------- */

function NumField({ label, value, unit, onChange, step = 1 }: { label: string; value: number; unit: string; onChange: (v: number) => void; step?: number }) {
  return (
    <label className="block">
      <span className="font-mono text-[10.5px] uppercase tracking-wider text-d-mute">{label}</span>
      <span className="mt-1 flex items-center rounded-[8px] border border-d-line bg-d-sunk focus-within:border-d-accent">
        <button type="button" className="h-9 w-8 text-d-mute hover:text-d-ink" onClick={() => onChange(+(value - step).toFixed(2))} aria-label={`Less ${label}`}>
          −
        </button>
        <input className="tnum h-9 w-full min-w-0 bg-transparent text-center font-mono text-[14px] outline-none" inputMode="decimal" value={value} onChange={(e) => onChange(Number(e.target.value.replace(/[^\d.]/g, "")) || 0)} />
        <span className="pr-1 font-mono text-[11px] text-d-mute">{unit}</span>
        <button type="button" className="h-9 w-8 text-d-mute hover:text-d-ink" onClick={() => onChange(+(value + step).toFixed(2))} aria-label={`More ${label}`}>
          +
        </button>
      </span>
    </label>
  );
}

function QuoteLab({ setDeals }: { setDeals: React.Dispatch<React.SetStateAction<Deal[]>> }) {
  const desk = useDesk();
  const [pick, setPick] = React.useState(ENQUIRIES[0].id);
  const [form, setForm] = React.useState<Enquiry>(ENQUIRIES[0]);
  const [margin, setMargin] = React.useState(22);
  const [saved, setSaved] = React.useState<Set<string>>(new Set());
  const [letter, setLetter] = React.useState(false);
  const wire = useDrift(1240, 2, 4000);

  const h = heatLoad(form);
  const p = priceOf(h.installed, form.sheath, form.control, margin);
  const set = (patch: Partial<Enquiry>) => setForm((f) => ({ ...f, ...patch }));
  const qtyLabel = form.mode === "Water / liquid" ? ["Volume", "L"] : form.mode === "Air duct" ? ["Airflow", "m³/h"] : ["Load per batch", "kg"];
  const parts = [
    { label: "Elements", value: p.elements, tone: "accent" as Tone },
    { label: "Control panel", value: p.panel, tone: "info" as Tone },
    { label: "Frame & terminal box", value: p.frame, tone: "warn" as Tone },
    { label: "Testing & documents", value: p.testing, tone: "neutral" as Tone },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Enquiries waiting" value={ENQUIRIES.length - saved.size} hint="oldest 4 days" icon={Calculator} tone="warn" />
        <Stat label="Quote turnaround" value="1.6 days" delta="-0.9" hint="since the lab" icon={FileText} tone="ok" />
        <Stat label="Ni-Cr 80/20 wire" value={`₹${Math.round(wire).toLocaleString("en-IN")}/kg`} delta="+4%" deltaGood={false} hint="this month" icon={Thermometer} />
        <Stat label="Win rate, 90 days" value="31%" delta="+5 pts" icon={KanbanSquare} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[260px_1fr]">
        <Panel title="Enquiries" sub="Click to load">
          <ul className="space-y-2">
            {ENQUIRIES.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => {
                    setPick(e.id);
                    setForm(e);
                    desk.log(`Quote lab: loaded ${e.id} ${e.client}`);
                  }}
                  className="w-full rounded-[8px] border p-2.5 text-left transition-colors hover:bg-d-sunk"
                  style={{ borderColor: pick === e.id ? "var(--d-accent)" : "var(--d-line)", background: pick === e.id ? "var(--d-soft)" : undefined }}
                >
                  <p className="flex justify-between font-mono text-[10.5px] text-d-mute">
                    {e.id} <span>{saved.has(e.id) ? "quoted" : e.age}</span>
                  </p>
                  <p className="text-[13px] font-semibold">{e.client}</p>
                  <p className="truncate text-[11.5px] text-d-mute">{e.ask}</p>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel live title={`${form.client} · ${form.ask}`} sub={`${form.id} · ${form.city} · via ${form.via}`}>
          <div className="grid gap-5 lg:grid-cols-[1fr_250px]">
            <div className="space-y-4">
              <Segmented size="sm" options={["Water / liquid", "Air duct", "Oven load"] as const} value={form.mode} onChange={(m) => set({ mode: m })} />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <NumField label={qtyLabel[0]} unit={qtyLabel[1]} value={form.qty} step={form.mode === "Air duct" ? 500 : 100} onChange={(v) => set({ qty: v })} />
                <NumField label="From" unit="°C" value={form.tIn} onChange={(v) => set({ tIn: v })} />
                <NumField label="To" unit="°C" value={form.tOut} step={5} onChange={(v) => set({ tOut: v })} />
                <NumField label={form.mode === "Air duct" ? "Continuous" : "Heat-up"} unit="h" value={form.hours} step={0.5} onChange={(v) => set({ hours: Math.max(0.5, v) })} />
                <NumField label="Losses" unit="%" value={form.loss} onChange={(v) => set({ loss: v })} />
                <label className="block">
                  <span className="font-mono text-[10.5px] uppercase tracking-wider text-d-mute">Sheath</span>
                  <select className="mt-1 h-9 w-full rounded-[8px] border border-d-line bg-d-sunk px-2 font-mono text-[13px]" value={form.sheath} onChange={(e) => set({ sheath: e.target.value as Sheath })}>
                    {(Object.keys(SHEATH_RATE) as Sheath[]).map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Segmented size="sm" options={["Thyristor", "Contactor steps"] as const} value={form.control} onChange={(c) => set({ control: c })} />
                <label className="flex flex-1 items-center gap-2 font-mono text-[11.5px] text-d-mute">
                  Margin
                  <input type="range" min={12} max={35} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="flex-1 accent-[var(--d-accent)]" aria-label="Margin" />
                  <b className={margin < 18 ? "text-d-late" : "text-d-ink"}>{margin}%</b>
                </label>
              </div>
              <div className="desk-scan rounded-[8px] border border-d-line p-3">
                <p className="mb-2 font-mono text-[10.5px] uppercase tracking-wider text-d-mute">Heater build</p>
                <div className="flex flex-wrap gap-1">
                  {Array.from({ length: h.n }, (_, i) => (
                    <span key={i} className="desk-grow flex h-10 w-3 items-end rounded-t-full" style={{ background: `linear-gradient(to top, var(--d-accent), color-mix(in oklab, var(--d-warn) 70%, transparent))`, animationDelay: `${i * 18}ms`, marginRight: (i + 1) % 6 === 0 ? 8 : 0 }} />
                  ))}
                </div>
                <p className="mt-2 font-mono text-[12px]">
                  {h.n} × {h.size} kW {form.sheath} · {h.banks} bank{h.banks > 1 ? "s" : ""} · {form.control.toLowerCase()}
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <Gauge value={Math.min(100, (h.need / Math.max(1, h.installed)) * 100)} size={220} tone={h.installed - h.need < h.size * 0.15 ? "warn" : "accent"} label={<span className="font-mono"><b className="text-[22px]">{h.installed}</b> kW<br /><span className="text-[11px] text-d-mute">need {h.need.toFixed(1)}</span></span>} />
              <KV cols={1} items={[{ k: "Heat to process", v: `${h.base.toFixed(1)} kW` }, { k: "With losses", v: `${h.need.toFixed(1)} kW` }, { k: "Cost", v: inr(p.cost) }, { k: "Quote price", v: <b className="text-d-accent">{inr(p.price)}</b> }]} />
            </div>
          </div>
          <div className="mt-5">
            <p className="mb-2 font-mono text-[10.5px] uppercase tracking-wider text-d-mute">Price build-up</p>
            <div className="flex h-3 overflow-hidden rounded-full">
              {parts.map((x) => (
                <span key={x.label} className="desk-growx h-full" style={{ width: `${(x.value / p.cost) * 100}%`, background: `var(--d-${x.tone === "neutral" ? "mute" : x.tone})` }} title={`${x.label} ${inr(x.value)}`} />
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-d-mute">
              {parts.map((x) => (
                <span key={x.label}>
                  {x.label} <b className="font-mono text-d-ink">{inr(x.value, { compact: true })}</b>
                </span>
              ))}
            </div>
          </div>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Btn icon={FileText} onClick={() => setLetter(true)}>
              Preview offer
            </Btn>
            <Btn
              variant="solid"
              icon={Send}
              disabled={margin < 18}
              onClick={() => {
                setSaved((s) => new Set(s).add(form.id));
                setDeals((cur) => cur.map((d) => (d.id === form.id ? { ...d, stage: "Quoted", value: Math.round(p.price) } : d)));
                toast.success(`Quote sent to ${form.client}`, { description: `${h.installed} kW · ${inr(p.price)} · copy in Tally` });
                desk.log(`Quote sent: ${form.client}, ${h.installed} kW, ${inr(p.price, { compact: true })}`, "ok");
              }}
            >
              {margin < 18 ? "Below 18% floor" : "Save & send quote"}
            </Btn>
          </div>
        </Panel>
      </div>
      <Sheet
        open={letter}
        onOpenChange={setLetter}
        eyebrow={`${form.id} · draft offer`}
        title={form.client}
        sub={form.ask}
        footer={
          <Btn
            variant="solid"
            icon={MessageCircle}
            onClick={() => {
              toast.success("Offer shared on WhatsApp for review", { description: "Sneha and Aniruddha" });
              desk.log(`${form.id} offer shared for internal review`);
              setLetter(false);
            }}
          >
            Share for review
          </Btn>
        }
      >
        <div className="space-y-4 text-[13px] leading-relaxed">
          <p>
            Dear Sir, with reference to your enquiry, we are pleased to offer an electric heater of <b>{h.installed} kW</b> ({h.n} elements of {h.size} kW, {form.sheath} sheath) to heat{" "}
            {form.mode === "Water / liquid" ? `${form.qty.toLocaleString("en-IN")} L of water` : form.mode === "Air duct" ? `${form.qty.toLocaleString("en-IN")} m³/h of air` : `${form.qty.toLocaleString("en-IN")} kg of load`} from {form.tIn}°C to {form.tOut}°C
            {form.mode === "Air duct" ? "" : ` in ${form.hours} h`}, with a {form.control.toLowerCase()} control panel in {h.banks} bank{h.banks > 1 ? "s" : ""}.
          </p>
          <KV items={[{ k: "Price, ex-works Bhosari", v: inr(p.price) }, { k: "GST", v: "18% extra" }, { k: "Delivery", v: "4 weeks from PO" }, { k: "Warranty", v: "12 months" }]} />
          <p className="text-d-mute">IR and HV test certificate with every heater. Installation and commissioning at actuals.</p>
        </div>
      </Sheet>
    </div>
  );
}

/* ---------------- Pipeline ---------------- */

function PipelineModule({ deals, setDeals }: { deals: Deal[]; setDeals: React.Dispatch<React.SetStateAction<Deal[]>> }) {
  const desk = useDesk();
  const out = deals.filter((d) => d.stage === "Quoted" || d.stage === "Negotiation");
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Quotes out" value={inr(out.reduce((a, d) => a + d.value, 0), { compact: true })} hint={`${out.length} quotes`} icon={FileText} />
        <Stat label="In negotiation" value={deals.filter((d) => d.stage === "Negotiation").length} hint="Kurkumbh, Jejuri" icon={IndianRupee} tone="warn" />
        <Stat label="Won this month" value={inr(deals.filter((d) => d.stage === "Won").reduce((a, d) => a + d.value, 0), { compact: true })} icon={ClipboardCheck} tone="ok" />
        <Stat label="Average margin" value="21%" hint="floor 18%" icon={Calculator} />
      </div>
      <Panel title="Pipeline" sub="Drag a card to move it">
        <Board
          columns={DEAL_COLS}
          items={deals}
          itemKey={(d) => d.id}
          getColumn={(d) => d.stage}
          minColumnWidth={190}
          onMove={(id, col) => {
            const d = deals.find((x) => x.id === id);
            if (!d || d.stage === col) return;
            setDeals((cur) => cur.map((x) => (x.id === id ? { ...x, stage: col as Deal["stage"] } : x)));
            toast.success(`${d.client} → ${col}`);
            desk.log(`${d.id} ${d.client} moved to ${col}`, col === "Won" ? "ok" : "info");
          }}
          renderCard={(d) => (
            <div>
              <p className="font-mono text-[10.5px] text-d-mute">{d.id}</p>
              <p className="text-[13px] font-semibold">{d.client}</p>
              <p className="text-[11.5px] text-d-mute">{d.scope}</p>
              <p className="mt-1 flex justify-between text-[11.5px]">
                <b className="tnum font-mono">{inr(d.value, { compact: true })}</b>
                <span className="text-d-mute">{d.owner}</span>
              </p>
            </div>
          )}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Shop orders ---------------- */

function ShopModule() {
  const desk = useDesk();
  const [orders, setOrders] = React.useState(SHOP);
  const [open, setOpen] = React.useState<ShopOrder | null>(null);
  const advance = (o: ShopOrder) => {
    const i = SHOP_STAGES.indexOf(o.stage);
    if (i >= SHOP_STAGES.length - 1) return;
    const next = SHOP_STAGES[i + 1];
    setOrders((cur) => cur.map((x) => (x.id === o.id ? { ...x, stage: next, risk: undefined } : x)));
    toast.success(`${o.id} → ${next}`, { description: next === "Dispatch" ? "Test certificate generated" : o.client });
    desk.log(`${o.id} moved to ${next}`, "ok");
    setOpen(null);
  };
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="On the shop floor" value={inr(orders.reduce((a, o) => a + o.value, 0), { compact: true })} hint={`${orders.length} orders · ${orders.reduce((a, o) => a + o.kw, 0)} kW`} icon={Factory} />
        <Stat label="Blocked" value={orders.filter((o) => o.risk).length} hint="IR rework, enclosure certificate" icon={AlertTriangle} tone="late" />
        <Stat label="IR first-pass" value="95.8%" delta="-2.1" deltaGood={false} hint="last 30 days" icon={ClipboardCheck} tone="warn" />
        <Stat label="Dispatching this week" value="2" hint="SO-412, SO-416" icon={Send} tone="ok" />
      </div>
      <Panel live title="Shop orders" sub="Click an order to move it along or issue the test certificate">
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <table className="w-full min-w-[820px] text-[12.5px]">
            <thead>
              <tr className="text-left font-mono text-[10.5px] uppercase tracking-wider text-d-mute">
                <th className="pb-2 font-medium">Order</th>
                {SHOP_STAGES.map((s) => (
                  <th key={s} className="pb-2 text-center font-medium">
                    {s}
                  </th>
                ))}
                <th className="pb-2 text-right font-medium">Due</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const at = SHOP_STAGES.indexOf(o.stage);
                return (
                  <tr key={o.id} className="cursor-pointer border-t border-d-line hover:bg-d-sunk" onClick={() => setOpen(o)}>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold">{o.client}</p>
                      <p className="font-mono text-[10.5px] text-d-mute">
                        {o.id} · {o.kw} kW
                      </p>
                    </td>
                    {SHOP_STAGES.map((s, i) => (
                      <td key={s} className="px-1 text-center">
                        <span
                          className={`mx-auto block h-2 w-full max-w-[90px] rounded-full ${i === at ? "desk-shimmer" : ""}`}
                          style={{ background: i < at ? "var(--d-accent)" : i === at ? (o.risk ? "var(--d-late)" : "color-mix(in oklab, var(--d-accent) 55%, transparent)") : "var(--d-sunk)" }}
                        />
                      </td>
                    ))}
                    <td className="py-2.5 text-right font-mono">{o.due}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel title="Load on the shop by stage" sub="kW of heaters at each stage">
        <HBars format={(v) => `${v} kW`} data={SHOP_STAGES.map((s) => ({ label: s, value: orders.filter((o) => o.stage === s).reduce((a, o) => a + o.kw, 0), tone: orders.some((o) => o.stage === s && o.risk) ? "late" : "accent" }))} />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.id} · due ${open.due}` : ""}
        title={open?.client ?? ""}
        sub={open?.item}
        footer={
          open && (
            <>
              <Btn icon={ClipboardCheck} onClick={() => { toast.success("Test certificate generated", { description: open.ir ?? "IR at 1 kV, HV at 1.5 kV" }); desk.log(`Test certificate for ${open.id}`); }}>
                Test certificate
              </Btn>
              <Btn variant="solid" icon={Wrench} disabled={open.stage === "Dispatch"} onClick={() => advance(open)}>
                {open.stage === "Dispatch" ? "At dispatch" : `Move to ${SHOP_STAGES[SHOP_STAGES.indexOf(open.stage) + 1]}`}
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            {open.risk && <div className="rounded-[8px] border border-d-late/50 bg-d-late/10 p-3 text-[13px] text-d-late">{open.risk}</div>}
            <KV items={[{ k: "Stage", v: open.stage }, { k: "Rating", v: `${open.kw} kW` }, { k: "Value", v: inr(open.value) }, { k: "Test", v: open.ir ?? "Not yet tested" }]} />
            <Meter value={SHOP_STAGES.indexOf(open.stage) + 1} max={SHOP_STAGES.length} height={8} />
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- AMC ---------------- */

function AmcModule() {
  const desk = useDesk();
  const [amcs, setAmcs] = React.useState(AMCS);
  const [open, setOpen] = React.useState<Amc | null>(null);
  const [report, setReport] = React.useState([
    { id: "r1", label: "IR of every element above 50 MΩ", done: true },
    { id: "r2", label: "Thyristor and contactor terminals re-torqued", done: true },
    { id: "r3", label: "Thermocouple calibration against reference", done: false },
    { id: "r4", label: "Over-temperature trip tested", done: false },
    { id: "r5", label: "Photos and report shared with the client", done: false },
  ]);
  const tone: Record<Amc["status"], Tone> = { Due: "warn", Booked: "info", Done: "ok", Overdue: "late" };
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="AMC contracts" value="38" hint="₹46.2 L a year" icon={Wrench} />
        <Stat label="Visits this week" value={amcs.filter((a) => a.due >= 0 && a.due <= 5).length} icon={CalendarCheck} />
        <Stat label="Overdue" value={amcs.filter((a) => a.status === "Overdue").length} hint="Talegaon, Uruli" icon={AlertTriangle} tone="late" />
        <Stat label="Renewals this month" value="₹2.45 L" hint="Talegaon, Uruli" icon={IndianRupee} tone="warn" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <Panel title="Visits" sub="Click a client to book, report or renew">
          <DataTable
            rows={amcs}
            rowKey={(a) => a.id}
            onRow={setOpen}
            filter={{ get: (a) => a.status, options: ["Overdue", "Due", "Booked", "Done"] }}
            columns={[
              { key: "c", label: "Client", render: (a) => <span className="font-medium">{a.client}</span>, sort: (a) => a.client },
              { key: "u", label: "Units", render: (a) => <span className="text-d-mute">{a.units}</span>, wide: true },
              { key: "n", label: "Next visit", render: (a) => <span className="font-mono text-[12px]">{a.next}</span>, sort: (a) => a.due },
              { key: "r", label: "Renews", render: (a) => <span className="font-mono text-[12px]">{a.renew}</span> },
              { key: "s", label: "Status", render: (a) => <Pill tone={tone[a.status]}>{a.status}</Pill> },
            ]}
          />
        </Panel>
        <Panel title="Contracts by status" sub="This month">
          <Donut center={amcs.length} sub="visits" segments={(["Overdue", "Due", "Booked", "Done"] as const).map((s) => ({ label: s, value: amcs.filter((a) => a.status === s).length, tone: tone[s] }))} />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.id} · renews ${open.renew}` : ""}
        title={open?.client ?? ""}
        sub={open ? `${open.units} · ${inr(open.value)} a year` : ""}
        footer={
          open && (
            <>
              <Btn
                icon={CalendarCheck}
                onClick={() => {
                  setAmcs((c) => c.map((x) => (x.id === open.id ? { ...x, status: "Booked", next: "Fri 3 PM", due: 1 } : x)));
                  toast.success("Visit booked", { description: `${open.client} · Friday 3 PM · Sachin` });
                  desk.log(`AMC visit booked: ${open.client}`, "info");
                  setOpen(null);
                }}
              >
                Book Friday
              </Btn>
              <Btn
                variant="solid"
                icon={ClipboardCheck}
                onClick={() => {
                  setAmcs((c) => c.map((x) => (x.id === open.id ? { ...x, status: "Done", next: "Today" } : x)));
                  toast.success("Visit report sent", { description: `${open.client} · ${report.filter((r) => r.done).length} of 5 checks` });
                  desk.log(`AMC report sent to ${open.client}`, "ok");
                  setOpen(null);
                }}
              >
                Send report
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Next visit", v: open.next }, { k: "Status", v: <Pill tone={tone[open.status]}>{open.status}</Pill> }, { k: "Contract", v: inr(open.value) }, { k: "Renews", v: open.renew }]} />
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Visit checklist</p>
              <Checklist items={report} onToggle={(id) => setReport((r) => r.map((x) => (x.id === id ? { ...x, done: !x.done } : x)))} />
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
