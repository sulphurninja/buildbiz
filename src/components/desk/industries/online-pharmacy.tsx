"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowLeftRight,
  Bike,
  CheckCheck,
  ClipboardCheck,
  Clock,
  FileText,
  IndianRupee,
  MessageCircle,
  Package,
  Phone,
  Repeat,
  Send,
  ShoppingBag,
  Sparkles,
  Timer,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Bars, Donut, HBars } from "../charts";
import { DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Swasthya Kart, Jaipur. Fictional online pharmacy with a
   dark store in Malviya Nagar and two pick-up hubs.
   ============================================================ */

const STAGES = ["Rx check", "Picking", "Packed", "Rider out", "Delivered"] as const;
type Stage = (typeof STAGES)[number];

type Order = {
  id: string;
  customer: string;
  area: string;
  items: string;
  amount: number;
  promise: "60 min" | "Same day";
  /** minutes left on the promise; negative = late */
  left: number;
  stage: Stage;
  rx: boolean;
  sub?: string;
  rider?: string;
  channel: "App" | "WhatsApp" | "Website";
};

const seedOrders: Order[] = [
  { id: "SK-88412", customer: "Meenakshi Sharma", area: "Malviya Nagar", items: "Telma 40 ×30, Ecosprin 75", amount: 612, promise: "60 min", left: 41, stage: "Picking", rx: true, channel: "App" },
  { id: "SK-88415", customer: "Rakesh Agarwal", area: "C-Scheme", items: "Insulin glargine pen ×2, needles", amount: 2140, promise: "60 min", left: 12, stage: "Rx check", rx: true, channel: "WhatsApp" },
  { id: "SK-88417", customer: "Priya Rathore", area: "Vaishali Nagar", items: "Dolo 650, ORS ×6, Cetirizine", amount: 248, promise: "60 min", left: 22, stage: "Rider out", rx: false, rider: "Mahendra", channel: "App" },
  { id: "SK-88418", customer: "Sunil Choudhary", area: "Mansarovar", items: "Glycomet GP2 ×30, Jalra-M", amount: 1186, promise: "60 min", left: 34, stage: "Packed", rx: true, sub: "Jalra-M out; offer Galvus Met (same salt, +₹42)", channel: "App" },
  { id: "SK-88420", customer: "Kavita Jain", area: "Bapu Nagar", items: "Thyronorm 50 ×100", amount: 214, promise: "60 min", left: -6, stage: "Rider out", rx: true, rider: "Imran", channel: "Website" },
  { id: "SK-88421", customer: "Abhishek Saini", area: "Jagatpura", items: "Pan-D ×15, Digene", amount: 296, promise: "60 min", left: 49, stage: "Picking", rx: false, channel: "App" },
  { id: "SK-88423", customer: "Asha Meena", area: "Sanganer", items: "Amlong 5 ×30, Rosuvas 10", amount: 538, promise: "Same day", left: 236, stage: "Rx check", rx: true, channel: "WhatsApp" },
  { id: "SK-88424", customer: "Devendra Shekhawat", area: "Raja Park", items: "Augmentin 625 ×10", amount: 224, promise: "60 min", left: 18, stage: "Rx check", rx: true, channel: "App" },
  { id: "SK-88425", customer: "Neha Gupta", area: "Malviya Nagar", items: "Baby diapers L, Calpol drops", amount: 1094, promise: "60 min", left: 52, stage: "Packed", rx: false, channel: "App" },
  { id: "SK-88427", customer: "Mohan Lal Verma", area: "Tonk Road", items: "Monthly BP + sugar kit, 6 items", amount: 2876, promise: "Same day", left: 184, stage: "Picking", rx: true, sub: "Cardace 2.5 out; offer Ramistar 2.5 (−₹18)", channel: "WhatsApp" },
  { id: "SK-88428", customer: "Pooja Khandelwal", area: "Vaishali Nagar", items: "Shelcal 500, Evion 400", amount: 412, promise: "60 min", left: 8, stage: "Rider out", rx: false, rider: "Mahendra", channel: "App" },
  { id: "SK-88430", customer: "Farhan Ali", area: "Johari Bazar", items: "Montair LC ×15, Asthalin inhaler", amount: 642, promise: "60 min", left: 28, stage: "Packed", rx: true, channel: "Website" },
  { id: "SK-88431", customer: "Rekha Joshi", area: "Mansarovar", items: "Ozempic 0.5 mg pen", amount: 8940, promise: "Same day", left: 150, stage: "Rx check", rx: true, channel: "App" },
  { id: "SK-88433", customer: "Vikram Singh", area: "C-Scheme", items: "Rx refill, 4 items", amount: 1730, promise: "60 min", left: 57, stage: "Picking", rx: true, channel: "App" },
];

const RIDERS = ["Mahendra", "Imran", "Gopal", "Sachin"];

type RxItem = { id: string; order: string; customer: string; doctor: string; drugs: string; schedule: "H" | "H1" | "OTC"; issue?: string; age: string };
const rxQueue: RxItem[] = [
  { id: "RX-5521", order: "SK-88415", customer: "Rakesh Agarwal", doctor: "Dr. A. Mathur, RMC 21448", drugs: "Insulin glargine", schedule: "H", age: "4 min" },
  { id: "RX-5522", order: "SK-88424", customer: "Devendra Shekhawat", doctor: "Dr. S. Bansal, RMC 30912", drugs: "Augmentin 625", schedule: "H1", issue: "Prescription is 7 months old", age: "9 min" },
  { id: "RX-5524", order: "SK-88423", customer: "Asha Meena", doctor: "Dr. P. Goyal, RMC 18210", drugs: "Amlong 5, Rosuvas 10", schedule: "H", age: "12 min" },
  { id: "RX-5525", order: "SK-88431", customer: "Rekha Joshi", doctor: "Dr. K. Sethi, endocrinologist", drugs: "Semaglutide pen", schedule: "H", issue: "Doctor's registration number not visible", age: "18 min" },
  { id: "RX-5527", order: "SK-88436", customer: "Lalit Mehra", doctor: "Dr. N. Purohit, RMC 25510", drugs: "Alprazolam 0.25", schedule: "H1", issue: "Schedule H1: needs original Rx at delivery", age: "22 min" },
];

type Refill = { id: string; name: string; area: string; condition: string; meds: string; due: number; value: number; streak: number };
const refills: Refill[] = [
  { id: "RF-1", name: "Mohan Lal Verma", area: "Tonk Road", condition: "BP + diabetes", meds: "Cardace 2.5, Glycomet GP2, Ecosprin", due: 0, value: 2876, streak: 14 },
  { id: "RF-2", name: "Shanti Devi Sharma", area: "Bani Park", condition: "Thyroid", meds: "Thyronorm 75", due: 1, value: 236, streak: 22 },
  { id: "RF-3", name: "Arvind Tak", area: "Mansarovar", condition: "Diabetes", meds: "Janumet 50/500, Dapa 10", due: 2, value: 2410, streak: 9 },
  { id: "RF-4", name: "Kamla Bhatia", area: "C-Scheme", condition: "BP", meds: "Telma 40, Cilacar 10", due: 2, value: 820, streak: 31 },
  { id: "RF-5", name: "Rajeev Mathur", area: "Vaishali Nagar", condition: "Cholesterol", meds: "Rosuvas 20", due: 3, value: 690, streak: 6 },
  { id: "RF-6", name: "Sushila Kanwar", area: "Jhotwara", condition: "Arthritis", meds: "HCQS 200, Folitrax 10", due: 4, value: 1140, streak: 12 },
  { id: "RF-7", name: "Gaurav Pareek", area: "Malviya Nagar", condition: "Asthma", meds: "Foracort 200 inhaler", due: 5, value: 980, streak: 4 },
  { id: "RF-8", name: "Anita Saxena", area: "Raja Park", condition: "Diabetes", meds: "Glimisave M2, Istamet 50/500", due: -3, value: 1560, streak: 17 },
  { id: "RF-9", name: "Bhanwar Lal", area: "Sanganer", condition: "Heart", meds: "Clopilet 75, Atorva 40, Metolar XR 50", due: -5, value: 1280, streak: 8 },
];

const RX_WAIT = rxQueue.length;
const SUBS = seedOrders.filter((o) => o.sub).length;

const team: TeamMember[] = [
  { name: "Ankit Khandelwal", role: "Founder", status: "Busy", load: 86, focus: "Distributor rates and the Ozempic cold-chain plan", tasks: [{ title: "Call Rajasthan Pharma on GLP-1 stock", due: "12:00" }, { title: "Review delivery promise misses", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
  { name: "Ritu Sharma, B.Pharm", role: "Chief pharmacist", status: "On floor", load: 92, focus: `${RX_WAIT} prescriptions to check, 2 with issues`, tasks: [{ title: "Clear Rx queue", due: "now" }, { title: "H1 register sign", due: "7:00" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
  { name: "Manoj Yadav, D.Pharm", role: "Pharmacist, evening", status: "Off", load: 20, focus: "Shift starts 2 PM", tasks: [{ title: "Evening Rx queue", due: "2:00" }], week: [1, 1, 1, 0, 1, 1], since: "2023" },
  { name: "Suresh Bairwa", role: "Dark store lead", status: "On floor", load: 81, focus: "Picking at 3.8 min per order", tasks: [{ title: "Cycle count, diabetes shelf", due: "3:00" }], week: [1, 1, 1, 1, 1, 0], since: "2022" },
  { name: "Mahendra Gurjar", role: "Rider", status: "In field", load: 77, focus: "2 drops in Vaishali Nagar", tasks: [{ title: "SK-88417, SK-88428", due: "now" }], week: [1, 1, 1, 1, 1, 1], since: "2023" },
  { name: "Sneha Agarwal", role: "Customer care", status: "On floor", load: 74, focus: `${SUBS} substitution approvals pending on WhatsApp`, tasks: [{ title: "Substitution calls", due: "12:30" }, { title: "Refill reminders", due: "5:00" }], week: [1, 1, 1, 1, 0, 1], since: "2022" },
];

const agents: WorkforceAgent[] = [
  { name: "Promise Keeper", role: "Watches every order's delivery clock and re-routes riders", icon: Timer, status: "Needs you", runsToday: 64, hoursSaved: 6, accuracy: 93, last: "just now", skills: ["Rider GPS", "Pick times", "WhatsApp"], schedule: "Every 2 min", inbox: [{ title: "Kavita Jain's order is 6 min late", detail: "Imran is stuck near Bapu Bazaar. Drafted an apology with ₹50 off her next order." }], log: ["Moved SK-88430 to Gopal, saves 9 min", "Flagged SK-88415 insulin: Rx check eating the clock", "94 of 102 orders on time this morning"] },
  { name: "Rx Reader", role: "Reads prescription photos and checks them against the order", icon: FileText, status: "Running", runsToday: 211, hoursSaved: 8, accuracy: 96, last: "1 min ago", skills: ["Handwriting", "Schedule H/H1", "Doctor registry"], schedule: "On every upload", log: ["RX-5522: 7-month-old Rx, sent to pharmacist", "RX-5525: registration number missing", "209 prescriptions read today"] },
  { name: "Substitution Desk", role: "Finds same-salt options and gets the customer's yes", icon: ArrowLeftRight, status: "Running", runsToday: 23, hoursSaved: 3, accuracy: 91, last: "6 min ago", skills: ["Salt match", "Price compare", "WhatsApp"], schedule: "On stock-out at pick", log: ["Offered Galvus Met for Jalra-M to Sunil Choudhary", "18 of 23 substitutions accepted today"] },
  { name: "Refill Reminder", role: "Reminds chronic patients a few days before they run out", icon: Repeat, status: "Running", runsToday: 140, hoursSaved: 4, accuracy: 89, last: "2 h ago", skills: ["Dosage maths", "WhatsApp", "Cart link"], schedule: "Daily 10 AM", log: ["140 reminders sent, 61 carts opened", "Anita Saxena 3 days past refill, called"] },
];

const integrations: Integration[] = [
  { name: "Pharmacy ERP", category: "Stock", status: "Connected", detail: "Batches, expiry, purchase and GST billing.", synced: "live", records: "8,420 SKUs", mark: "E", color: "#16a34a" },
  { name: "WhatsApp Business", category: "Orders", status: "Connected", detail: "Orders, Rx photos, substitutions and refills.", synced: "just now", records: "11,900 chats", mark: "W", color: "#1f9d55" },
  { name: "Razorpay", category: "Payments", status: "Connected", detail: "UPI, cards and COD reconciliation.", synced: "3 min ago", records: "1,240 today", mark: "R", color: "#2563eb" },
  { name: "Rider app", category: "Delivery", status: "Syncing", detail: "GPS and proof of delivery for 14 riders.", synced: "live", records: "14 riders", mark: "RA", color: "#0f172a" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Daily sales and distributor bills.", synced: "1 h ago", records: "21,300 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Doctor registry check", category: "Compliance", status: "Available", detail: "Verify registration numbers automatically.", synced: "—", records: "—", mark: "DR", color: "#7c3aed" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "online-pharmacy",
  company: "Swasthya Kart",
  brand: "Swasthya Kart",
  city: "Jaipur",
  state: "RJ",
  icon: ShoppingBag,
  tagline: "Dark store in Malviya Nagar + 2 hubs · 60-minute delivery across Jaipur · 1,240 orders a day",
  owner: { name: "Ankit Khandelwal", first: "Ankit", initials: "AK", role: "Founder" },
  theme: {
    variant: "atelier",
    paper: "#f3f7f4",
    panel: "#ffffff",
    sunk: "#e8efea",
    ink: "#0f172a",
    mute: "#5a6577",
    line: "#dce5df",
    accent: "#15803d",
    accentInk: "#ffffff",
    soft: "#e2f3e7",
    ok: "#16a34a",
    warn: "#c2780c",
    late: "#c0392b",
    info: "#2563eb",
    heading: "display",
  },
  brief: `One order is already late and the insulin order is losing its clock in Rx check. ${RX_WAIT} prescriptions and ${SUBS} substitutions are waiting.`,
  pulse: [
    { label: "Orders today", value: "1,240", delta: "+11%", trend: [980, 1020, 1090, 1120, 1150, 1190, 1240], module: "clock" },
    { label: "On time", value: "92%", delta: "-1 pt", good: false, trend: [94, 93, 95, 93, 94, 93, 92], tone: "warn", module: "clock" },
    { label: "Rx waiting", value: String(RX_WAIT), delta: "+2", good: false, trend: [3, 4, 2, 5, 3, 4, RX_WAIT], tone: "late", module: "rx" },
    { label: "Refills due this week", value: "386", delta: "+24", trend: [310, 322, 340, 351, 362, 370, 386], tone: "info", module: "refills" },
    { label: "Sales today", value: "₹7.8 L", delta: "+9%", trend: [5.9, 6.3, 6.6, 7.0, 7.1, 7.4, 7.8], tone: "ok", module: "clock" },
  ],
  agenda: [
    { at: 9, title: "Morning peak", detail: "Chronic refills and fever meds", tone: "info", module: "clock" },
    { at: 11, title: "Rx queue review", detail: `${RX_WAIT} waiting, 3 with issues`, count: RX_WAIT, tone: "late", module: "rx" },
    { at: 12, title: "Rajasthan Pharma call", detail: "GLP-1 pens: cold chain and stock", tone: "accent" },
    { at: 14, title: "Evening pharmacist in", detail: "Manoj takes over the Rx queue", tone: "neutral" },
    { at: 17, title: "Refill reminders", detail: "Tomorrow's 62 patients", count: 62, tone: "ok", module: "refills" },
    { at: 19, title: "Evening peak", detail: "Usually 180 orders, 7–9 PM", tone: "warn", module: "clock" },
  ],
  activity: [
    { time: "11:41 AM", text: "Promise Keeper: SK-88420 Kavita Jain is 6 min late, rider stuck at Bapu Bazaar", tone: "late" },
    { time: "11:33 AM", text: "Substitution Desk offered Galvus Met to Sunil Choudhary", tone: "info" },
    { time: "11:20 AM", text: "Rx Reader flagged a 7-month-old Augmentin prescription", tone: "warn" },
    { time: "11:02 AM", text: "Refill Reminder: 61 of 140 patients opened their cart", tone: "ok" },
    { time: "10:40 AM", text: "Gopal finished 6 drops in Mansarovar, all on time", tone: "ok" },
  ],
  asks: [
    { q: "Which orders will miss their delivery promise?", a: "One is already late: SK-88420 Kavita Jain (Bapu Nagar, thyroid), 6 minutes over; Imran is stuck in traffic.\n\nAt risk next:\n• SK-88428 Pooja Khandelwal: 8 min left, rider 1.5 km away, should make it.\n• SK-88415 Rakesh Agarwal, insulin: 12 min left and still in Rx check. Approve RX-5521 now or it will be late.\n• SK-88424 Devendra Shekhawat: 18 min left, but his Augmentin prescription is 7 months old.", sources: ["Promise clock", "Rider GPS", "Rx queue"] },
    { q: "Which prescriptions have problems?", a: `${RX_WAIT} are waiting; 3 have issues:\n• RX-5522 Augmentin: prescription is 7 months old. Ask for a new one or a teleconsult.\n• RX-5525 semaglutide pen: doctor's registration number not visible.\n• RX-5527 alprazolam (Schedule H1): rider must collect the original prescription at delivery.\nThe other 2 are clean and can be approved in one go.`, sources: ["Rx Reader", "Schedule H1 register"] },
    { q: "How many substitutions are waiting?", a: `${SUBS} live orders need a customer's yes: Sunil Choudhary (Jalra-M → Galvus Met, +₹42) and Mohan Lal Verma (Cardace 2.5 → Ramistar 2.5, −₹18). Today 18 of 23 substitutions were accepted; the rest wanted to wait for their usual brand.`, sources: ["Substitution Desk"] },
    { q: "How are refills doing?", a: "386 chronic patients are due this week. Yesterday's reminders turned into 61 carts from 140 messages, and 48 paid. Two patients are overdue: Anita Saxena (diabetes, 3 days) and Bhanwar Lal (heart, 5 days). Both should get a call, not a message.", sources: ["Refill Reminder"] },
  ],
  run: {
    label: "Runs every 2 minutes. You can also run it now.",
    title: "Promise Keeper",
    steps: [
      { text: `Read ${seedOrders.length} live orders and their promise clocks`, result: "1 late, 3 under 15 minutes" },
      { text: "Check the Rx and substitution queues", result: `${RX_WAIT} Rx, ${SUBS} substitutions holding orders` },
      { text: "Read rider GPS and pick times", result: "Imran delayed 9 min near Bapu Bazaar" },
      { text: "Re-plan riders for orders at risk", result: "SK-88430 moved to Gopal" },
      { text: "Draft customer messages", result: "1 apology, 2 ETA updates" },
    ],
    outcome: "Approve the insulin prescription now and it still reaches Rakesh Agarwal on time. Kavita Jain gets an apology with ₹50 off her next order.",
    actions: ["Approve RX-5521", "Send apology to Kavita Jain", "Move SK-88430 to Gopal"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function OnlinePharmacyDesk() {
  const [orders, setOrders] = React.useState(seedOrders);
  const [rx, setRx] = React.useState(rxQueue);
  const late = orders.filter((o) => o.stage !== "Delivered" && o.left < 0).length;
  const modules: DeskModule[] = [
    {
      id: "clock",
      label: "Delivery promise clock",
      count: late,
      title: "Delivery promise clock",
      blurb: "Every live order on one clock: how many minutes are left on the promise and what's holding it",
      icon: Timer,
      notes: ["Each dot is a live order. Its position on the dial is minutes left on the 60-minute promise; the ring is its stage (inner = Rx check, outer = with the rider).", "Red dots are past the promise. Hollow dots are waiting for a customer to approve a substitution.", "Click a dot or a row to approve, assign a rider or message the customer."],
      render: () => <PromiseClock orders={orders} setOrders={setOrders} rx={rx} setRx={setRx} />,
    },
    { id: "rx", label: "Prescriptions", count: rx.length, title: "Prescription checks", blurb: "Every uploaded prescription, checked by the pharmacist before anything is picked", icon: ClipboardCheck, render: () => <RxTab rx={rx} setRx={setRx} setOrders={setOrders} /> },
    { id: "subs", label: "Substitutions", count: orders.filter((o) => o.sub).length, title: "Substitution approvals", blurb: "Same-salt options for out-of-stock brands, waiting for the customer's yes", icon: ArrowLeftRight, render: () => <SubsTab orders={orders} setOrders={setOrders} /> },
    { id: "refills", label: "Refills", title: "Refill reminders", blurb: "Chronic patients who will run out soon", icon: Repeat, render: () => <RefillTab /> },
    { id: "team", label: "People", title: "People", blurb: "Pharmacists, dark store, riders and care", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "AI agents keeping promises, reading prescriptions and reminding refills", icon: Sparkles, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "ERP, WhatsApp, payments and the rider app", icon: Send, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: promise clock ---------------- */

const ringOf: Record<Stage, number> = { "Rx check": 58, Picking: 78, Packed: 98, "Rider out": 118, Delivered: 0 };
const stageTone: Record<Stage, Tone> = { "Rx check": "warn", Picking: "info", Packed: "accent", "Rider out": "ok", Delivered: "neutral" };

function PromiseClock({ orders, setOrders, rx, setRx }: { orders: Order[]; setOrders: React.Dispatch<React.SetStateAction<Order[]>>; rx: RxItem[]; setRx: React.Dispatch<React.SetStateAction<RxItem[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [kind, setKind] = React.useState<"60 min" | "Same day">("60 min");
  const perHour = useDrift(96, 3, 2500);

  React.useEffect(() => {
    const id = window.setInterval(() => setOrders((cur) => cur.map((o) => (o.stage === "Delivered" ? o : { ...o, left: o.left - 1 }))), 5000);
    return () => window.clearInterval(id);
  }, [setOrders]);

  const live = orders.filter((o) => o.stage !== "Delivered" && o.promise === kind);
  const o = orders.find((x) => x.id === open) ?? null;
  const span = kind === "60 min" ? 60 : 300;
  const onTime = Math.round((1 - orders.filter((x) => x.left < 0 && x.stage !== "Delivered").length / Math.max(1, orders.length)) * 100);
  const patch = (id: string, p: Partial<Order>) => setOrders((cur) => cur.map((x) => (x.id === id ? { ...x, ...p } : x)));

  function advance(x: Order) {
    const next = STAGES[STAGES.indexOf(x.stage) + 1];
    if (x.stage === "Rx check") setRx((cur) => cur.filter((r) => r.order !== x.id));
    patch(x.id, { stage: next, rider: next === "Rider out" ? (x.rider ?? RIDERS[(x.id.charCodeAt(7) + 1) % RIDERS.length]) : x.rider });
    toast.success(`${x.id}: ${next}`, { description: next === "Delivered" ? `${x.customer} has it. Payment ${inr(x.amount)} settled.` : `${x.left} min left on the promise.` });
    desk.log(`${x.id} → ${next}`, next === "Delivered" ? "ok" : "info");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Orders this hour" value={Math.round(perHour)} delta="+8" icon={ShoppingBag} trend={[62, 74, 81, 90, 94, 92, perHour]} />
        <Stat label="On time today" value={`${Math.min(99, onTime)}%`} delta="-1 pt" deltaGood={false} hint="promise is 60 minutes" icon={Timer} tone="warn" />
        <Stat label="Late right now" value={orders.filter((x) => x.left < 0 && x.stage !== "Delivered").length} icon={AlertTriangle} tone="late" />
        <Stat label="Average door time" value="43 min" delta="-2 min" icon={Bike} tone="ok" trend={[49, 47, 46, 45, 45, 44, 43]} />
      </div>

      <Panel live title="Promise clock" sub="Minutes left on each live order. Twelve o'clock is the deadline; orders move clockwise toward it." action={<Segmented size="sm" options={["60 min", "Same day"] as const} value={kind} onChange={setKind} />}>
        <div className="grid items-center gap-6 lg:grid-cols-[360px_1fr]">
          <div className="mx-auto w-full max-w-[360px]">
            <svg viewBox="-150 -150 300 300" className="w-full">
              {[58, 78, 98, 118].map((r) => (
                <circle key={r} r={r} fill="none" stroke="var(--d-line)" strokeDasharray="2 4" />
              ))}
              <circle r={136} fill="none" stroke="var(--d-line)" strokeWidth="1.5" />
              {Array.from({ length: 60 }, (_, i) => {
                const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
                const long = i % 5 === 0;
                return <line key={i} x1={Math.cos(a) * (long ? 126 : 131)} y1={Math.sin(a) * (long ? 126 : 131)} x2={Math.cos(a) * 136} y2={Math.sin(a) * 136} stroke="var(--d-mute)" strokeWidth={long ? 1.6 : 0.7} />;
              })}
              {[0, 15, 30, 45].map((m) => {
                const a = (m / 60) * Math.PI * 2 - Math.PI / 2;
                const label = m === 0 ? "due" : kind === "60 min" ? `${60 - m}m` : `${Math.round(((60 - m) / 60) * span / 60)}h`;
                return (
                  <text key={m} x={Math.cos(a) * 144} y={Math.sin(a) * 144 + 3} textAnchor="middle" fontSize="9" fill="var(--d-mute)" fontFamily="var(--font-mono, monospace)">
                    {label}
                  </text>
                );
              })}
              <path d="M 0 -136 A 136 136 0 0 1 35.2 -131.4" stroke="var(--d-late)" strokeWidth="4" fill="none" strokeLinecap="round" />
              {live.map((x) => {
                const frac = Math.max(-0.08, Math.min(1, x.left / span));
                const a = (1 - frac) * Math.PI * 2 - Math.PI / 2;
                const r = ringOf[x.stage];
                const late = x.left < 0;
                const tone = late ? "var(--d-late)" : `var(--d-${stageTone[x.stage]})`;
                return (
                  <g key={x.id} transform={`translate(${Math.cos(a) * r} ${Math.sin(a) * r})`} onClick={() => setOpen(x.id)} className="cursor-pointer">
                    {late && <circle r={11} fill="var(--d-late)" opacity={0.18} className="bb-pulse" />}
                    <circle r={7} fill={x.sub ? "var(--d-panel)" : tone} stroke={tone} strokeWidth={x.sub ? 2.5 : 1.5} />
                    <title>{`${x.id} · ${x.customer} · ${x.left} min left · ${x.stage}`}</title>
                  </g>
                );
              })}
              <text y={-6} textAnchor="middle" fontSize="30" fontWeight="600" fill="var(--d-ink)">
                {live.length}
              </text>
              <text y={12} textAnchor="middle" fontSize="10" fill="var(--d-mute)">
                live orders
              </text>
            </svg>
            <div className="mt-2 flex flex-wrap justify-center gap-3 text-[11.5px] text-d-mute">
              {STAGES.slice(0, 4).map((s) => (
                <span key={s} className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: `var(--d-${stageTone[s]})` }} /> {s}
                </span>
              ))}
            </div>
          </div>
          <ul className="space-y-1.5">
            {[...live]
              .sort((a, b) => a.left - b.left)
              .map((x) => (
                <li key={x.id}>
                  <button type="button" onClick={() => setOpen(x.id)} className="desk-rise flex w-full items-center gap-3 rounded-[12px] border border-d-line bg-d-panel px-3 py-2 text-left hover:border-d-accent">
                    <span className="tnum w-14 shrink-0 font-mono text-[15px] font-semibold" style={{ color: x.left < 0 ? "var(--d-late)" : x.left < 15 ? "var(--d-warn)" : "var(--d-ink)" }}>
                      {x.left < 0 ? `+${-x.left}` : x.left}m
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold">
                        {x.customer} <span className="font-normal text-d-mute">· {x.area}</span>
                      </p>
                      <p className="truncate text-[11.5px] text-d-mute">{x.items}</p>
                    </div>
                    {x.sub && <Pill tone="info">Sub</Pill>}
                    <Pill tone={x.left < 0 ? "late" : stageTone[x.stage]}>{x.stage}</Pill>
                  </button>
                </li>
              ))}
          </ul>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Where the minutes go" sub="Average per order today">
          <HBars format={(v) => `${v} min`} data={[{ label: "Rx check", value: 9, tone: "warn" }, { label: "Picking", value: 4 }, { label: "Packing", value: 3 }, { label: "Waiting for a rider", value: 6, tone: "info" }, { label: "Ride", value: 21, tone: "ok" }]} />
        </Panel>
        <Panel title="Orders by hour" sub="Today vs last Thursday">
          <AreaChart labels={["7", "8", "9", "10", "11", "12"].map((h) => `${h}:00`)} series={[{ name: "Today", data: [48, 86, 112, 104, 96, 70], tone: "accent" }, { name: "Last Thursday", data: [41, 79, 101, 98, 88, 66], tone: "neutral", dashed: true }]} height={170} />
        </Panel>
      </div>

      <Sheet
        open={!!o}
        onOpenChange={(v) => !v && setOpen(null)}
        eyebrow={o ? `${o.id} · ${o.channel} · ${o.promise}` : ""}
        title={o?.customer ?? ""}
        sub={o ? `${o.area} · ${inr(o.amount)} · ${o.left < 0 ? `${-o.left} min late` : `${o.left} min left`}` : ""}
        footer={
          o && (
            <>
              <Btn
                icon={MessageCircle}
                onClick={() => {
                  toast.success("Customer updated", { description: o.left < 0 ? "Apology sent with ₹50 off the next order." : `ETA sent: about ${Math.max(5, o.left - 3)} minutes.` });
                  desk.log(`Update sent to ${o.customer}`);
                }}
              >
                {o.left < 0 ? "Send apology" : "Send ETA"}
              </Btn>
              {o.stage !== "Delivered" && (
                <Btn variant="solid" onClick={() => advance(o)} disabled={!!o.sub && o.stage !== "Rider out"}>
                  {o.stage === "Rx check" ? "Approve Rx" : `Mark ${STAGES[STAGES.indexOf(o.stage) + 1].toLowerCase()}`}
                </Btn>
              )}
            </>
          )
        }
      >
        {o && (
          <div className="space-y-5">
            <KV items={[{ k: "Items", v: o.items }, { k: "Prescription", v: o.rx ? (rx.some((r) => r.order === o.id) ? <Pill tone="warn">Waiting</Pill> : <Pill tone="ok">Checked</Pill>) : "Not needed" }, { k: "Rider", v: o.rider ?? "Not assigned" }, { k: "Stage", v: <Pill tone={stageTone[o.stage]}>{o.stage}</Pill> }]} />
            {o.sub && (
              <div className="rounded-[12px] border border-d-info bg-[color-mix(in_oklab,var(--d-info)_8%,var(--d-panel))] p-3 text-[13px]">
                <p className="font-semibold">Substitution waiting</p>
                <p className="mt-0.5 text-d-mute">{o.sub}</p>
                <div className="mt-2 flex gap-2">
                  <Btn
                    size="sm"
                    variant="solid"
                    onClick={() => {
                      patch(o.id, { sub: undefined });
                      toast.success("Customer said yes on WhatsApp", { description: "Order moves on." });
                      desk.log(`${o.id} substitution accepted`, "ok");
                    }}
                  >
                    Customer approved
                  </Btn>
                  <Btn size="sm" icon={Phone} onClick={() => toast("Calling " + o.customer, { description: "Sneha from care is on it." })}>
                    Call
                  </Btn>
                </div>
              </div>
            )}
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Rider</p>
              <div className="flex flex-wrap gap-2">
                {RIDERS.map((r) => (
                  <Btn
                    key={r}
                    size="sm"
                    variant={o.rider === r ? "solid" : "outline"}
                    onClick={() => {
                      patch(o.id, { rider: r });
                      toast.success(`${r} assigned`, { description: `${o.id} to ${o.area}` });
                      desk.log(`${o.id} assigned to ${r}`);
                    }}
                  >
                    {r}
                  </Btn>
                ))}
              </div>
            </div>
            <ol className="flex items-center gap-1">
              {STAGES.map((s, i) => (
                <li key={s} className="flex-1">
                  <span className={`block h-1.5 rounded-full ${i <= STAGES.indexOf(o.stage) ? "bg-d-accent" : "bg-d-sunk"}`} />
                  <span className="mt-1 block text-center text-[10px] text-d-mute">{s}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Prescriptions ---------------- */

function RxTab({ rx, setRx, setOrders }: { rx: RxItem[]; setRx: React.Dispatch<React.SetStateAction<RxItem[]>>; setOrders: React.Dispatch<React.SetStateAction<Order[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<RxItem | null>(null);
  function decide(r: RxItem, ok: boolean, how: string) {
    setRx((cur) => cur.filter((x) => x.id !== r.id));
    if (ok) setOrders((cur) => cur.map((o) => (o.id === r.order && o.stage === "Rx check" ? { ...o, stage: "Picking" } : o)));
    toast.success(how, { description: `${r.id} · ${r.customer}` });
    desk.log(`${r.id} ${how.toLowerCase()}`, ok ? "ok" : "warn");
    setOpen(null);
  }
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Waiting for a pharmacist" value={rx.length} icon={ClipboardCheck} tone="warn" />
        <Stat label="With an issue" value={rx.filter((r) => r.issue).length} icon={AlertTriangle} tone="late" />
        <Stat label="Checked today" value="209" hint="Rx Reader read 211" icon={CheckCheck} tone="ok" />
        <Stat label="Average check time" value="9 min" delta="+2 min" deltaGood={false} icon={Clock} />
      </div>
      <Panel title="Prescription queue" sub="Rx Reader has read each one; the pharmacist signs off. Click to see the details.">
        <DataTable
          rows={rx}
          rowKey={(r) => r.id}
          onRow={setOpen}
          bulk={[{ label: "Approve clean prescriptions", run: (k) => { const clean = rx.filter((r) => k.includes(r.id) && !r.issue); clean.forEach((r) => decide(r, true, "Approved")); if (clean.length < k.length) toast(`${k.length - clean.length} with issues left for review`); } }]}
          columns={[
            { key: "id", label: "Rx", render: (r) => <span className="font-mono text-[12px]">{r.id}</span> },
            { key: "c", label: "Customer", render: (r) => <span className="font-medium">{r.customer}</span> },
            { key: "d", label: "Medicines", render: (r) => r.drugs },
            { key: "s", label: "Schedule", render: (r) => <Pill tone={r.schedule === "H1" ? "late" : r.schedule === "H" ? "warn" : "neutral"}>{r.schedule}</Pill> },
            { key: "doc", label: "Doctor", render: (r) => <span className="text-d-mute">{r.doctor}</span>, wide: true },
            { key: "i", label: "Check", render: (r) => (r.issue ? <span className="text-[12px] text-d-late">{r.issue}</span> : <Pill tone="ok">Clean</Pill>) },
            { key: "a", label: "Waiting", align: "right", render: (r) => <span className="font-mono text-[12px]">{r.age}</span> },
          ]}
        />
      </Panel>
      <Panel title="Prescriptions by schedule" sub="This week">
        <Donut center="1,402" sub="checked" segments={[{ label: "Schedule H", value: 1068, tone: "warn" }, { label: "Schedule H1", value: 74, tone: "late" }, { label: "Rx asked, OTC", value: 188, tone: "info" }, { label: "Rejected", value: 72, tone: "neutral" }]} />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(v) => !v && setOpen(null)}
        eyebrow={open ? `${open.id} · order ${open.order}` : ""}
        title={open?.customer ?? ""}
        sub={open ? `${open.drugs} · Schedule ${open.schedule}` : ""}
        footer={
          open && (
            <>
              <Btn onClick={() => decide(open, false, "New prescription asked")}>Ask for new Rx</Btn>
              <Btn variant="solid" onClick={() => decide(open, true, "Approved")}>
                Approve
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <div className="flex aspect-[4/3] flex-col justify-between rounded-[12px] border border-d-line bg-[repeating-linear-gradient(0deg,var(--d-sunk)_0_1px,transparent_1px_22px)] p-4 font-mono text-[12px] text-d-mute">
              <span>{open.doctor}</span>
              <span className="text-[15px] text-d-ink">℞ {open.drugs}</span>
              <span>Patient: {open.customer}</span>
            </div>
            {open.issue ? (
              <p className="flex items-start gap-2 text-[13px] text-d-late">
                <AlertTriangle className="mt-0.5 h-4 w-4" /> {open.issue}
              </p>
            ) : (
              <p className="flex items-center gap-2 text-[13px] text-d-ok">
                <CheckCheck className="h-4 w-4" /> Doctor, date, dose and patient name all match the order.
              </p>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Substitutions ---------------- */

function SubsTab({ orders, setOrders }: { orders: Order[]; setOrders: React.Dispatch<React.SetStateAction<Order[]>> }) {
  const desk = useDesk();
  const waiting = orders.filter((o) => o.sub);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Waiting for customer" value={waiting.length} icon={ArrowLeftRight} tone="info" />
        <Stat label="Accepted today" value="18 of 23" delta="78%" icon={CheckCheck} tone="ok" />
        <Stat label="Stock-outs at pick" value="27" hint="top: Jalra-M, Cardace 2.5" icon={Package} tone="warn" />
        <Stat label="Saved for customers" value="₹3,140" hint="cheaper same-salt options" icon={IndianRupee} />
      </div>
      <Panel title="Waiting for a yes" sub="Sent on WhatsApp with the salt, strength and price side by side">
        <ul className="space-y-2">
          {waiting.map((o) => (
            <li key={o.id} className="flex flex-wrap items-center gap-3 rounded-[12px] border border-d-line p-3">
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold">
                  {o.customer} <span className="font-mono text-[11.5px] font-normal text-d-mute">{o.id}</span>
                </p>
                <p className="text-[12.5px] text-d-mute">{o.sub}</p>
              </div>
              <Btn
                size="sm"
                onClick={() => {
                  setOrders((cur) => cur.map((x) => (x.id === o.id ? { ...x, sub: undefined, items: `${x.items} (wait for brand)` } : x)));
                  toast("Customer will wait for their brand", { description: "Order splits; the rest goes now." });
                  desk.log(`${o.id} split, brand to follow`);
                }}
              >
                Split order
              </Btn>
              <Btn
                size="sm"
                variant="solid"
                onClick={() => {
                  setOrders((cur) => cur.map((x) => (x.id === o.id ? { ...x, sub: undefined } : x)));
                  toast.success("Substitution approved", { description: `${o.customer} said yes on WhatsApp.` });
                  desk.log(`${o.id} substitution approved`, "ok");
                }}
              >
                Customer said yes
              </Btn>
            </li>
          ))}
          {!waiting.length && <p className="py-6 text-center text-[13px] text-d-mute">Nothing waiting. Every substitution is answered.</p>}
        </ul>
      </Panel>
      <Panel title="Brands most often out at pick" sub="Last 7 days">
        <Bars height={170} data={["Jalra-M", "Cardace 2.5", "Thyronorm 75", "Janumet", "Foracort", "Others"].map((l, i) => ({ label: l, value: [14, 11, 8, 6, 5, 19][i], tone: i < 2 ? "warn" : "neutral" }))} />
      </Panel>
    </div>
  );
}

/* ---------------- Refills ---------------- */

function RefillTab() {
  const desk = useDesk();
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  const [open, setOpen] = React.useState<Refill | null>(null);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Due this week" value="386" delta="+24" icon={Repeat} />
        <Stat label="Reminder → order" value="34%" delta="+3 pts" icon={ShoppingBag} tone="ok" trend={[26, 28, 29, 31, 30, 33, 34]} />
        <Stat label="Overdue refills" value={refills.filter((r) => r.due < 0).length} hint="call, don't message" icon={AlertTriangle} tone="late" />
        <Stat label="Refill sales, month" value="₹38.6 L" icon={IndianRupee} tone="info" />
      </div>
      <Panel title="Due soon" sub="Select patients to send a one-tap cart link on WhatsApp">
        <DataTable
          rows={refills}
          rowKey={(r) => r.id}
          onRow={setOpen}
          filter={{ get: (r) => (r.due < 0 ? "Overdue" : r.due <= 2 ? "Next 2 days" : "This week"), options: ["Overdue", "Next 2 days", "This week"] }}
          bulk={[{ label: "Send cart links", run: (k) => { setSent((s) => new Set([...s, ...k])); toast.success(`${k.length} cart links sent`); desk.log(`${k.length} refill reminders sent`); } }]}
          columns={[
            { key: "n", label: "Patient", render: (r) => <span className="font-medium">{r.name}</span>, sort: (r) => r.name },
            { key: "c", label: "For", render: (r) => r.condition },
            { key: "m", label: "Medicines", render: (r) => <span className="text-d-mute">{r.meds}</span>, wide: true },
            { key: "d", label: "Runs out", render: (r) => <span className="font-mono text-[12px]" style={{ color: r.due < 0 ? "var(--d-late)" : undefined }}>{r.due < 0 ? `${-r.due} days ago` : r.due === 0 ? "today" : `in ${r.due} days`}</span>, sort: (r) => r.due },
            { key: "v", label: "Value", align: "right", render: (r) => <span className="tnum font-mono">{inr(r.value)}</span>, sort: (r) => r.value },
            { key: "s", label: "", render: (r) => (sent.has(r.id) ? <Pill tone="info">Link sent</Pill> : <span className="text-[11.5px] text-d-mute">{r.streak} refills</span>) },
          ]}
        />
      </Panel>
      <Panel title="Refills due by day" sub="Next 7 days">
        <Bars height={160} data={["Today", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"].map((l, i) => ({ label: l, value: [62, 58, 71, 34, 55, 49, 57][i], tone: i === 0 ? "accent" : "neutral" }))} />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(v) => !v && setOpen(null)}
        eyebrow={open ? `${open.condition} · ${open.area}` : ""}
        title={open?.name ?? ""}
        sub={open?.meds}
        footer={
          open && (
            <>
              <Btn icon={Phone} onClick={() => { toast("Care team will call", { description: open.name }); desk.log(`Call booked for ${open.name}`); }}>
                Call patient
              </Btn>
              <Btn
                variant="solid"
                icon={Send}
                onClick={() => {
                  setSent((s) => new Set(s).add(open.id));
                  toast.success("Cart link sent", { description: `${inr(open.value)} · delivery today if paid by 6 PM` });
                  desk.log(`Refill cart sent to ${open.name}`);
                  setOpen(null);
                }}
              >
                Send cart link
              </Btn>
            </>
          )
        }
      >
        {open && <KV items={[{ k: "Runs out", v: open.due < 0 ? `${-open.due} days ago` : `in ${open.due} days` }, { k: "Usual order", v: inr(open.value) }, { k: "Refills with us", v: open.streak }, { k: "Prescription", v: "Valid till Mar 2027" }]} />}
      </Sheet>
    </div>
  );
}
