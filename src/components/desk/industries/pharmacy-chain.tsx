"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowLeftRight,
  CalendarClock,
  CheckCheck,
  Clock,
  IndianRupee,
  PackageX,
  Radar,
  Send,
  Sparkles,
  Store,
  Truck,
  UserCheck,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, HBars, HeatGrid } from "../charts";
import { AgingBar, Board, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Sanjivani Medicals, Nagpur. Fictional 12-store pharmacy chain
   with a central warehouse at Wardhaman Nagar.
   ============================================================ */

const STORES = [
  { id: "SIT", name: "Sitabuldi", pharmacist: "Ketan Bobde", sales: 112400 },
  { id: "DHP", name: "Dharampeth", pharmacist: "Snehal Joshi", sales: 98600 },
  { id: "SAD", name: "Sadar", pharmacist: "Imtiyaz Sheikh", sales: 87200 },
  { id: "MED", name: "Medical Square", pharmacist: "Rupali Thakre", sales: 134800 },
  { id: "MAN", name: "Manish Nagar", pharmacist: "Akshay Gawande", sales: 71300 },
  { id: "PRA", name: "Pratap Nagar", pharmacist: "Neha Raut", sales: 66900 },
  { id: "WAR", name: "Wardhaman Nagar", pharmacist: "Gaurav Agrawal", sales: 79400 },
  { id: "ITW", name: "Itwari", pharmacist: "Sachin Bhoyar", sales: 91700 },
  { id: "MNK", name: "Mankapur", pharmacist: "Pallavi Meshram", sales: 58800 },
  { id: "HIN", name: "Hingna Road", pharmacist: "Vacant, floater", sales: 54100 },
  { id: "BES", name: "Besa", pharmacist: "Mayur Dhote", sales: 47600 },
  { id: "KOR", name: "Koradi Road", pharmacist: "Swati Kale", sales: 62300 },
];

const MOLECULES = ["Glycomet GP1", "Telma 40", "Thyronorm 50", "Pan 40", "Augmentin 625", "Dolo 650", "Human Mixtard 30/70", "Ecosprin 75", "Montair LC", "Azithral 500"];
const LIFE_SAVING = new Set(["Human Mixtard 30/70", "Thyronorm 50", "Glycomet GP1"]);

/** days of cover, rows = molecules, cols = stores (same order as STORES). 0 = out. */
const COVER: number[][] = [
  [12, 9, 0, 14, 6, 8, 22, 3, 7, 0, 5, 9],
  [18, 11, 7, 21, 0, 9, 26, 12, 4, 6, 0, 8],
  [9, 0, 6, 11, 8, 5, 17, 7, 2, 4, 6, 0],
  [25, 19, 14, 31, 12, 16, 40, 22, 11, 9, 10, 13],
  [4, 6, 2, 0, 5, 3, 14, 0, 3, 2, 1, 4],
  [30, 22, 18, 35, 16, 14, 44, 26, 12, 10, 9, 15],
  [3, 5, 0, 6, 2, 0, 11, 4, 0, 1, 2, 3],
  [21, 16, 12, 24, 9, 11, 28, 15, 0, 7, 8, 10],
  [8, 4, 5, 10, 6, 4, 15, 6, 3, 0, 3, 5],
  [6, 4, 3, 0, 5, 2, 12, 3, 2, 3, 0, 4],
];

/** stock-outs outside the top 10, per store */
const OTHER_OUTS = [2, 1, 3, 2, 1, 2, 0, 3, 2, 4, 2, 1];

const outsAt = (col: number, cover: number[][]) => MOLECULES.filter((_, r) => cover[r][col] === 0);
const totalOuts = (cover: number[][]) => STORES.reduce((a, _, c) => a + outsAt(c, cover).length + OTHER_OUTS[c], 0);
const OUTS = totalOuts(COVER);
const LIFE_OUTS = STORES.reduce((a, _, c) => a + outsAt(c, COVER).filter((m) => LIFE_SAVING.has(m)).length, 0);

type Transfer = { id: string; item: string; qty: string; from: string; to: string; state: "Suggested" | "Approved" | "Packed" | "In transit" | "Received"; reason: string };
const seedTransfers: Transfer[] = [
  { id: "TR-611", item: "Human Mixtard 30/70", qty: "6 vials", from: "Wardhaman Nagar", to: "Sadar", state: "Suggested", reason: "Out; 3 regular diabetics due this week" },
  { id: "TR-612", item: "Human Mixtard 30/70", qty: "4 vials", from: "Medical Square", to: "Pratap Nagar", state: "Suggested", reason: "Out since morning" },
  { id: "TR-613", item: "Thyronorm 50", qty: "10 bottles", from: "Wardhaman Nagar", to: "Dharampeth", state: "Approved", reason: "Out; 7 sold yesterday" },
  { id: "TR-614", item: "Augmentin 625", qty: "20 strips", from: "Wardhaman Nagar", to: "Medical Square", state: "Packed", reason: "Out; hospital OPD next door" },
  { id: "TR-615", item: "Glycomet GP1", qty: "30 strips", from: "Medical Square", to: "Hingna Road", state: "In transit", reason: "Out" },
  { id: "TR-616", item: "Telma 40", qty: "25 strips", from: "Wardhaman Nagar", to: "Besa", state: "In transit", reason: "Out" },
  { id: "TR-608", item: "Montair LC", qty: "15 strips", from: "Sitabuldi", to: "Dharampeth", state: "Received", reason: "Out" },
  { id: "TR-609", item: "Ecosprin 75", qty: "40 strips", from: "Itwari", to: "Mankapur", state: "Suggested", reason: "Out; cardiac regulars" },
];

type Expiry = { batch: string; item: string; store: string; qty: number; value: number; months: number; distributor: string };
const expiries: Expiry[] = [
  { batch: "GM24118", item: "Glycomet GP2 Forte", store: "Besa", qty: 140, value: 18200, months: 1, distributor: "Vidarbha Pharma Agencies" },
  { batch: "AZ3092", item: "Azithral 250 syrup", store: "Koradi Road", qty: 38, value: 4560, months: 1, distributor: "Shree Ganesh Medical Agencies" },
  { batch: "CF2201", item: "Cefixime 200", store: "Mankapur", qty: 220, value: 24200, months: 2, distributor: "Vidarbha Pharma Agencies" },
  { batch: "LV0817", item: "Levocet syrup", store: "Itwari", qty: 64, value: 5120, months: 2, distributor: "Orange City Distributors" },
  { batch: "VD5510", item: "Vitamin D3 60k sachet", store: "Hingna Road", qty: 310, value: 21700, months: 3, distributor: "Orange City Distributors" },
  { batch: "PN4402", item: "Pantop DSR", store: "Pratap Nagar", qty: 180, value: 19800, months: 3, distributor: "Shree Ganesh Medical Agencies" },
  { batch: "AM7731", item: "Amlokind AT", store: "Sadar", qty: 260, value: 15600, months: 4, distributor: "Vidarbha Pharma Agencies" },
  { batch: "BC1180", item: "Becosules", store: "Manish Nagar", qty: 420, value: 22900, months: 5, distributor: "Orange City Distributors" },
  { batch: "OF2290", item: "Oflox OZ", store: "Sitabuldi", qty: 150, value: 13500, months: 6, distributor: "Shree Ganesh Medical Agencies" },
];
const EXP_VALUE = expiries.reduce((a, e) => a + e.value, 0);

type Shift = "Morning" | "Evening";
const SHIFT_SEED: Record<string, Record<Shift, string | null>> = {
  SIT: { Morning: "Ketan Bobde", Evening: "Amol Khobragade" },
  DHP: { Morning: "Snehal Joshi", Evening: "Harshal Nimje" },
  SAD: { Morning: "Imtiyaz Sheikh", Evening: "Imtiyaz Sheikh" },
  MED: { Morning: "Rupali Thakre", Evening: "Nikhil Wasnik" },
  MAN: { Morning: "Akshay Gawande", Evening: "Pooja Chaudhari" },
  PRA: { Morning: "Neha Raut", Evening: null },
  WAR: { Morning: "Gaurav Agrawal", Evening: "Sonal Mohod" },
  ITW: { Morning: "Sachin Bhoyar", Evening: "Faizan Qureshi" },
  MNK: { Morning: "Pallavi Meshram", Evening: "Rohit Ingle" },
  HIN: { Morning: "Dipali Uike (floater)", Evening: "Kunal Patil" },
  BES: { Morning: "Mayur Dhote", Evening: "Mayur Dhote" },
  KOR: { Morning: "Swati Kale", Evening: "Tejas Lanjewar" },
};
const FLOATERS = ["Rahul Sonkusare (floater)"];

const team: TeamMember[] = [
  { name: "Prashant Wankhede", role: "Owner", status: "Busy", load: 88, focus: "Distributor credit and the Hingna Road pharmacist hire", tasks: [{ title: "Approve 3 transfers", due: "10:30" }, { title: "Interview for Hingna Road", due: "3:00" }, { title: "Vidarbha Pharma payment", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "1998" },
  { name: "Gaurav Agrawal", role: "Warehouse + purchase head", status: "On floor", load: 84, focus: "Insulin short across 3 stores; Mixtard PO to Vidarbha Pharma", tasks: [{ title: "Insulin PO", due: "11:00" }, { title: "Pack 4 transfers", due: "12:30" }], week: [1, 1, 1, 1, 1, 1], since: "2008" },
  { name: "Rupali Thakre", role: "Senior pharmacist, Medical Square", status: "On floor", load: 90, focus: "Busiest store, ₹1.35 L by noon", tasks: [{ title: "H1 register", due: "8:00" }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Dipali Uike", role: "Floater pharmacist", status: "In field", load: 60, focus: "Covering Hingna Road morning", tasks: [{ title: "Hingna Road shift", due: "now" }], week: [1, 1, 1, 0, 1, 1], since: "2020" },
  { name: "Sandeep Nagpure", role: "Delivery van + transfers", status: "In field", load: 72, focus: "West loop: Medical Square → Hingna → Besa", tasks: [{ title: "TR-615, TR-616", due: "12:00" }], week: [1, 1, 1, 1, 1, 1], since: "2016" },
  { name: "Ashwini Deshmukh", role: "Accounts", status: "On floor", load: 66, focus: `Expiry claims ₹${Math.round(EXP_VALUE / 1000)}k to distributors`, tasks: [{ title: "Expiry return notes", due: "4:00" }], week: [1, 1, 1, 1, 1, 0], since: "2014" },
];

const agents: WorkforceAgent[] = [
  { name: "Stock-out Scout", role: "Spots stock-outs in every store and finds the nearest store that has it", icon: Radar, status: "Needs you", runsToday: 26, hoursSaved: 6, accuracy: 95, last: "2 min ago", skills: ["Store billing", "Cover days", "Transfers"], schedule: "Every 15 min", inbox: [{ title: "Approve 3 insulin and aspirin transfers", detail: "Sadar, Pratap Nagar and Mankapur are out. Warehouse and Medical Square have cover." }], log: [`${OUTS} stock-outs across 12 stores`, "TR-614 Augmentin to Medical Square packed", "Thyronorm out at Dharampeth and Koradi Road"] },
  { name: "Expiry Mover", role: "Moves near-expiry stock to the store that sells it fastest, or returns it", icon: CalendarClock, status: "Running", runsToday: 3, hoursSaved: 2.5, accuracy: 90, last: "1 h ago", skills: ["Batch expiry", "Sell-through", "Return rules"], schedule: "Daily 9 AM", log: ["Cefixime at Mankapur: move 120 to Medical Square", `₹${Math.round(EXP_VALUE / 1000)}k expiring in 6 months`] },
  { name: "Shift Filler", role: "Keeps a registered pharmacist on every counter, every shift", icon: UserCheck, status: "Running", runsToday: 5, hoursSaved: 2, accuracy: 97, last: "40 min ago", skills: ["Roster", "Attendance", "Floaters"], schedule: "6 AM and 1 PM", log: ["Pratap Nagar evening has no pharmacist", "Sent Dipali to Hingna Road morning"] },
  { name: "Reorder Writer", role: "Writes distributor orders from cover days and schemes", icon: Truck, status: "Idle", runsToday: 2, hoursSaved: 3, accuracy: 92, last: "8:10 AM", skills: ["Schemes", "Credit limits", "WhatsApp orders"], schedule: "Daily 8 AM and 4 PM", log: ["Morning order to Vidarbha Pharma, ₹2.8 L", "Held Orange City order: credit at 92%"] },
];

const integrations: Integration[] = [
  { name: "Store billing (12)", category: "Sales", status: "Connected", detail: "Every bill, batch and Schedule H1 entry.", synced: "live", records: "3,180 bills today", mark: "SB", color: "#059669" },
  { name: "Warehouse ERP", category: "Stock", status: "Connected", detail: "Purchase, GRN and transfer notes.", synced: "2 min ago", records: "11,640 SKUs", mark: "WE", color: "#1e3a8a" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Distributor ledgers and GST.", synced: "15 min ago", records: "42,300 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Distributor orders and home delivery.", synced: "just now", records: "6,880 chats", mark: "W", color: "#1f9d55" },
  { name: "Biometric attendance", category: "People", status: "Syncing", detail: "Pharmacist check-ins at all 12 counters.", synced: "live", records: "41 staff", mark: "B", color: "#c0473a" },
  { name: "Distributor portal", category: "Purchase", status: "Error", detail: "Vidarbha Pharma login expired; orders going by WhatsApp.", synced: "yesterday", records: "—", mark: "VP", color: "#d97706" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "pharmacy-chain",
  company: "Sanjivani Medicals",
  brand: "Sanjivani",
  city: "Nagpur",
  state: "MH",
  icon: Store,
  tagline: "12 stores across Nagpur · central warehouse · 41 staff, 18 registered pharmacists",
  owner: { name: "Prashant Wankhede", first: "Prashant", initials: "PW", role: "Owner" },
  theme: {
    variant: "control",
    paper: "#06101f",
    panel: "#0c1a2e",
    sunk: "#091528",
    ink: "#e2ecf5",
    mute: "#8a9bb3",
    line: "#1c2e48",
    accent: "#34d399",
    accentInk: "#032419",
    soft: "#0e2e2b",
    ok: "#4ade80",
    warn: "#fbbf24",
    late: "#f87171",
    info: "#60a5fa",
    heading: "mono",
  },
  pulse: [
    { label: "Stock-outs live", value: String(OUTS), delta: "-4", good: true, trend: [52, 49, 47, 45, 44, 41, OUTS], tone: "late", module: "radar" },
    { label: "Life-saving outs", value: String(LIFE_OUTS), delta: "+1", good: false, trend: [4, 5, 3, 6, 5, 6, LIFE_OUTS], tone: "late", module: "radar" },
    { label: "Transfers today", value: String(seedTransfers.length), delta: "+3", trend: [4, 6, 5, 7, 6, 5, seedTransfers.length], tone: "info", module: "transfers" },
    { label: "Near-expiry, 6 mo", value: inr(EXP_VALUE, { compact: true }), delta: "-12%", good: true, trend: [2.4, 2.2, 2.1, 1.9, 1.8, 1.6, EXP_VALUE / 1e5], tone: "warn", module: "expiry" },
    { label: "Sales today", value: inr(STORES.reduce((a, s) => a + s.sales, 0), { compact: true }), delta: "+6%", trend: [8.1, 8.4, 8.9, 8.6, 9.1, 9.3, 9.6], tone: "ok", module: "radar" },
  ],
  agenda: [
    { at: 8, title: "Shift check", detail: "Pratap Nagar evening empty, Hingna on a floater", count: 1, tone: "late", module: "shifts" },
    { at: 10.5, title: "Transfer window", detail: "3 suggested, van leaves 11:30", count: 3, tone: "info", module: "transfers" },
    { at: 11, title: "Insulin PO", detail: "Human Mixtard out at 3 stores", tone: "late", module: "radar" },
    { at: 15, title: "Pharmacist interview", detail: "Hingna Road vacancy", tone: "accent", module: "shifts" },
    { at: 16, title: "Expiry returns", detail: "2 batches expire within a month", count: 2, tone: "warn", module: "expiry" },
    { at: 21, title: "Day close", detail: "12 stores' cash and H1 registers", tone: "neutral" },
  ],
  activity: [
    { time: "11:44 AM", text: "Stock-out Scout: Human Mixtard out at Sadar, Pratap Nagar and Mankapur", tone: "late" },
    { time: "11:15 AM", text: "TR-615 Glycomet left Medical Square for Hingna Road", tone: "info" },
    { time: "10:50 AM", text: "Medical Square crossed ₹1.3 L, best store today", tone: "ok" },
    { time: "10:20 AM", text: "Shift Filler: Pratap Nagar has no evening pharmacist", tone: "warn" },
    { time: "9:30 AM", text: "Dharampeth received TR-608 Montair LC", tone: "ok" },
    { time: "8:05 AM", text: "Dipali (floater) checked in at Hingna Road", tone: "neutral" },
  ],
  asks: [
    { q: "Where are we out of life-saving medicines?", a: `${LIFE_OUTS} life-saving stock-outs right now:\n• Human Mixtard 30/70: Sadar, Pratap Nagar, Mankapur\n• Thyronorm 50: Dharampeth, Koradi Road\n• Glycomet GP1: Sadar, Hingna Road (30 strips on the way)\n\nWardhaman Nagar warehouse has 11 days of Mixtard and Medical Square 6. TR-611 and TR-612 are waiting for your approval.`, sources: ["Stock-out radar", "Store billing"] },
    { q: "Which store is worst for stock-outs?", a: `Hingna Road and Sadar, ${outsAt(9, COVER).length + OTHER_OUTS[9]} and ${outsAt(2, COVER).length + OTHER_OUTS[2]} items out. Hingna Road also has no permanent pharmacist, so the evening person can't reorder. Wardhaman Nagar is next to the warehouse and has none.`, sources: ["Stock-out radar"] },
    { q: "How much stock is close to expiry?", a: `${inr(EXP_VALUE)} across ${expiries.length} batches in the next 6 months. Two batches expire within a month: Glycomet GP2 Forte at Besa (₹18,200) and Azithral syrup at Koradi Road (₹4,560); return both to the distributor this week. Cefixime at Mankapur (₹24,200) can still sell at Medical Square.`, sources: ["Batch register", "Expiry Mover"] },
    { q: "Do we have a pharmacist on every counter today?", a: "One gap: Pratap Nagar evening has nobody yet, and Rahul (floater) is free from 2 PM. Hingna Road morning is on Dipali (floater) until the vacancy is filled. Sadar and Besa have one pharmacist doing a double shift.", sources: ["Roster", "Biometric"] },
  ],
  run: {
    label: "Runs every 15 minutes. You can also run it now.",
    title: "Stock-out Scout",
    steps: [
      { text: "Read billing from 12 stores and the warehouse", result: "3,180 bills, 11,640 SKUs" },
      { text: "Work out days of cover for every item, every store", result: `${OUTS} out, 63 under 3 days` },
      { text: "Find the nearest store with spare cover", result: "8 transfers possible today" },
      { text: "Plan the van loop", result: "West loop 11:30, east loop 3 PM" },
      { text: "Draft distributor orders for the rest", result: "Mixtard and Thyronorm to Vidarbha Pharma" },
    ],
    outcome: "Approving 3 transfers fills every insulin gap before the evening rush. The distributor order covers what no store can spare.",
    actions: ["Approve TR-611 and TR-612", "Approve TR-609", "Send insulin PO to Vidarbha Pharma"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function PharmacyChainDesk() {
  const [cover, setCover] = React.useState(COVER);
  const [transfers, setTransfers] = React.useState(seedTransfers);
  const [shifts, setShifts] = React.useState(SHIFT_SEED);
  const gaps = Object.values(shifts).reduce((a, s) => a + (s.Morning ? 0 : 1) + (s.Evening ? 0 : 1), 0);
  const modules: DeskModule[] = [
    {
      id: "radar",
      label: "Stock-out radar",
      count: totalOuts(cover),
      title: "Stock-out radar",
      blurb: "Twelve stores on one radar. The closer a store sits to the centre, the more it is out of.",
      icon: Radar,
      notes: ["Each blip is a store; it moves toward the centre as stock-outs pile up. Red blips are out of something life-saving.", "The grid below is days of cover for the ten medicines that matter most. Zero means out.", "Click a store or a zero to send stock from the store that can spare it."],
      render: () => <StockRadar cover={cover} setCover={setCover} setTransfers={setTransfers} />,
    },
    { id: "transfers", label: "Transfers", count: transfers.filter((t) => t.state === "Suggested").length, title: "Inter-store transfers", blurb: "Stock moving between stores and the warehouse. Drag a card to move it on.", icon: ArrowLeftRight, render: () => <TransfersTab transfers={transfers} setTransfers={setTransfers} /> },
    { id: "expiry", label: "Near expiry", count: expiries.filter((e) => e.months <= 2).length, title: "Near-expiry returns", blurb: "Batches expiring in six months: move them to a faster store or send them back", icon: CalendarClock, render: () => <ExpiryTab /> },
    { id: "shifts", label: "Pharmacist shifts", count: gaps, title: "Pharmacist shifts", blurb: "A registered pharmacist on every counter, every shift", icon: UserCheck, render: () => <ShiftsTab shifts={shifts} setShifts={setShifts} /> },
    { id: "team", label: "People", title: "People", blurb: "Warehouse, pharmacists, van and accounts", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "AI agents finding stock-outs, moving expiry and filling shifts", icon: Sparkles, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "Store billing, warehouse, Tally and distributors", icon: Send, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: stock-out radar ---------------- */

function StockRadar({ cover, setCover, setTransfers }: { cover: number[][]; setCover: React.Dispatch<React.SetStateAction<number[][]>>; setTransfers: React.Dispatch<React.SetStateAction<Transfer[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<number | null>(null);
  const [focus, setFocus] = React.useState<"All" | "Life-saving">("All");
  const [sweep, setSweep] = React.useState(0);
  const bills = useDrift(3180, 6, 2200);

  React.useEffect(() => {
    const id = window.setInterval(() => setSweep((s) => (s + 3) % 360), 60);
    return () => window.clearInterval(id);
  }, []);

  const score = (c: number) => {
    const outs = outsAt(c, cover);
    return (focus === "Life-saving" ? 0 : OTHER_OUTS[c] + outs.length) + outs.filter((m) => LIFE_SAVING.has(m)).length * 2;
  };
  const max = Math.max(...STORES.map((_, c) => score(c)), 1);

  function send(row: number, to: number) {
    const fromCol = cover[row].reduce((best, v, i) => (v > cover[row][best] ? i : best), 0);
    const qty = Math.max(2, Math.round(cover[row][fromCol] / 3));
    setCover((cur) => cur.map((r, ri) => (ri === row ? r.map((v, ci) => (ci === to ? qty : ci === fromCol ? v - qty : v)) : r)));
    setTransfers((cur) => [{ id: `TR-${620 + cur.length}`, item: MOLECULES[row], qty: `${qty} days' worth`, from: STORES[fromCol].name, to: STORES[to].name, state: "Approved", reason: "Out, sent from the radar" }, ...cur]);
    toast.success(`${MOLECULES[row]} → ${STORES[to].name}`, { description: `From ${STORES[fromCol].name}, on the next van loop.` });
    desk.log(`Transfer approved: ${MOLECULES[row]} from ${STORES[fromCol].name} to ${STORES[to].name}`, "info");
  }

  const s = open !== null ? STORES[open] : null;
  const outsHere = open !== null ? outsAt(open, cover) : [];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Stock-outs across stores" value={totalOuts(cover)} delta="-4" hint="since 9 AM" icon={PackageX} tone="late" trend={[52, 49, 47, 45, 44, 41, totalOuts(cover)]} />
        <Stat label="Life-saving outs" value={STORES.reduce((a, _, c) => a + outsAt(c, cover).filter((m) => LIFE_SAVING.has(m)).length, 0)} hint="insulin, thyroid, diabetes" icon={AlertTriangle} tone="late" />
        <Stat label="Bills today" value={Math.round(bills).toLocaleString("en-IN")} delta="+5%" icon={IndianRupee} trend={[2400, 2600, 2750, 2900, 3000, 3100, bills]} />
        <Stat label="Lost sales from outs" value="₹38,400" hint="walk-aways logged today" icon={Clock} tone="warn" />
      </div>
      <Panel live title="Stock-out radar" sub="Stores closer to the centre are out of more. Click a store." action={<Segmented size="sm" options={["All", "Life-saving"] as const} value={focus} onChange={setFocus} />}>
        <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
          <svg viewBox="-160 -160 320 320" className="mx-auto w-full max-w-[420px]">
            <defs>
              <radialGradient id="pc-glow">
                <stop offset="0%" stopColor="var(--d-accent)" stopOpacity="0.18" />
                <stop offset="100%" stopColor="var(--d-accent)" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle r={150} fill="url(#pc-glow)" />
            {[40, 80, 120, 150].map((r) => (
              <circle key={r} r={r} fill="none" stroke="var(--d-line)" strokeWidth={r === 150 ? 1.5 : 1} />
            ))}
            {STORES.map((_, i) => {
              const a = (i / STORES.length) * Math.PI * 2 - Math.PI / 2;
              return <line key={i} x1={0} y1={0} x2={Math.cos(a) * 150} y2={Math.sin(a) * 150} stroke="var(--d-line)" strokeWidth={0.6} />;
            })}
            <g transform={`rotate(${sweep})`}>
              <path d="M0 0 L0 -150 A150 150 0 0 1 52 -140.7 Z" fill="var(--d-accent)" opacity={0.16} />
              <line x1={0} y1={0} x2={0} y2={-150} stroke="var(--d-accent)" strokeWidth={1.4} />
            </g>
            {STORES.map((st, i) => {
              const a = (i / STORES.length) * Math.PI * 2 - Math.PI / 2;
              const sc = score(i);
              const r = 150 - (sc / max) * 118;
              const life = outsAt(i, cover).some((m) => LIFE_SAVING.has(m));
              const col = life ? "var(--d-late)" : sc > max * 0.5 ? "var(--d-warn)" : "var(--d-accent)";
              return (
                <g key={st.id} transform={`translate(${Math.cos(a) * r} ${Math.sin(a) * r})`} className="cursor-pointer" onClick={() => setOpen(i)}>
                  {life && <circle r={13} fill={col} opacity={0.2} className="bb-pulse" />}
                  <circle r={5 + Math.min(5, sc / 2)} fill={col} stroke="var(--d-paper)" strokeWidth={1.5} />
                  <text y={-12} textAnchor="middle" fontSize="8.5" fill="var(--d-ink)" fontFamily="var(--font-mono, monospace)">
                    {st.id}
                  </text>
                  <title>{`${st.name}: ${outsAt(i, cover).length + OTHER_OUTS[i]} items out`}</title>
                </g>
              );
            })}
          </svg>
          <ul className="space-y-1.5">
            {STORES.map((st, i) => ({ st, i, n: outsAt(i, cover).length + OTHER_OUTS[i], life: outsAt(i, cover).filter((m) => LIFE_SAVING.has(m)) }))
              .sort((a, b) => b.life.length - a.life.length || b.n - a.n)
              .slice(0, 7)
              .map(({ st, i, n, life }) => (
                <li key={st.id}>
                  <button type="button" onClick={() => setOpen(i)} className="desk-rise flex w-full items-center gap-3 rounded-[8px] border border-d-line px-3 py-2 text-left hover:border-d-accent">
                    <span className="w-10 font-mono text-[11px] text-d-mute">{st.id}</span>
                    <span className="flex-1 truncate text-[13px] font-medium">{st.name}</span>
                    {life.length > 0 && <Pill tone="late">{life.join(", ")}</Pill>}
                    <span className="tnum font-mono text-[13px] font-semibold">{n}</span>
                  </button>
                </li>
              ))}
          </ul>
        </div>
      </Panel>
      <Panel title="Days of cover, top ten medicines" sub="Click a zero to send stock from the store with the most cover">
        <HeatGrid
          rows={MOLECULES}
          cols={STORES.map((x) => x.id)}
          values={cover}
          format={(v) => (v === 0 ? "OUT" : `${v}`)}
          onCell={(r, c) => (cover[r][c] === 0 ? send(r, c) : toast(`${MOLECULES[r]} at ${STORES[c].name}`, { description: `${cover[r][c]} days of cover` }))}
        />
      </Panel>
      <Sheet
        open={!!s}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={s ? `${s.id} · pharmacist ${s.pharmacist}` : ""}
        title={s?.name ?? ""}
        sub={s && open !== null ? `${outsHere.length + OTHER_OUTS[open]} items out · ${inr(s.sales)} sold today` : ""}
        footer={
          open !== null && (
            <>
              <Btn
                onClick={() => {
                  toast.success("Added to the distributor order", { description: `${outsHere.length + OTHER_OUTS[open]} items for ${STORES[open].name}, Vidarbha Pharma` });
                  desk.log(`Distributor order raised for ${STORES[open].name}`);
                }}
              >
                Order from distributor
              </Btn>
              <Btn
                variant="solid"
                disabled={!outsHere.length}
                onClick={() => {
                  outsHere.forEach((m) => send(MOLECULES.indexOf(m), open));
                  setOpen(null);
                }}
              >
                Transfer all {outsHere.length}
              </Btn>
            </>
          )
        }
      >
        {s && open !== null && (
          <div className="space-y-4">
            <KV items={[{ k: "Pharmacist", v: s.pharmacist }, { k: "Sales today", v: inr(s.sales) }, { k: "Top-10 outs", v: outsHere.length }, { k: "Other outs", v: OTHER_OUTS[open] }]} />
            <ul className="space-y-1.5">
              {outsHere.map((m) => {
                const row = MOLECULES.indexOf(m);
                const best = cover[row].reduce((b, v, i) => (v > cover[row][b] ? i : b), 0);
                return (
                  <li key={m} className="flex items-center gap-3 rounded-[8px] border border-d-line px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium">
                        {m} {LIFE_SAVING.has(m) && <Pill tone="late">life-saving</Pill>}
                      </p>
                      <p className="text-[11.5px] text-d-mute">
                        {STORES[best].name} has {cover[row][best]} days
                      </p>
                    </div>
                    <Btn size="sm" variant="soft" onClick={() => send(row, open)}>
                      Send
                    </Btn>
                  </li>
                );
              })}
              {!outsHere.length && <p className="text-[13px] text-d-mute">Nothing out among the top ten.</p>}
            </ul>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Transfers ---------------- */

function TransfersTab({ transfers, setTransfers }: { transfers: Transfer[]; setTransfers: React.Dispatch<React.SetStateAction<Transfer[]>> }) {
  const desk = useDesk();
  const cols: { id: Transfer["state"]; tone: Tone }[] = [
    { id: "Suggested", tone: "warn" },
    { id: "Approved", tone: "info" },
    { id: "Packed", tone: "accent" },
    { id: "In transit", tone: "accent" },
    { id: "Received", tone: "ok" },
  ];
  const next: Record<Transfer["state"], Transfer["state"]> = { Suggested: "Approved", Approved: "Packed", Packed: "In transit", "In transit": "Received", Received: "Received" };
  const move = (id: string, state: Transfer["state"]) => {
    setTransfers((cur) => cur.map((t) => (t.id === id ? { ...t, state } : t)));
    desk.log(`${id} → ${state}`, state === "Received" ? "ok" : "info");
  };
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Waiting for approval" value={transfers.filter((t) => t.state === "Suggested").length} icon={ArrowLeftRight} tone="warn" />
        <Stat label="On the van" value={transfers.filter((t) => t.state === "In transit").length} icon={Truck} tone="info" />
        <Stat label="Received today" value={transfers.filter((t) => t.state === "Received").length} icon={CheckCheck} tone="ok" />
        <Stat label="Saved vs distributor order" value="₹11,200" hint="no rush delivery charges" icon={IndianRupee} />
      </div>
      <Panel title="Transfer board" sub="Drag a card to the next column, or use the button on it">
        <Board
          columns={cols.map((c) => ({ id: c.id, label: c.id, tone: c.tone }))}
          items={transfers}
          itemKey={(t) => t.id}
          getColumn={(t) => t.state}
          minColumnWidth={200}
          onMove={(k, c) => move(k, c as Transfer["state"])}
          renderCard={(t) => (
            <div>
              <p className="flex justify-between text-[12.5px] font-semibold">
                {t.item} <span className="font-mono text-[10.5px] text-d-mute">{t.id}</span>
              </p>
              <p className="text-[11.5px] text-d-mute">
                {t.qty} · {t.from} → {t.to}
              </p>
              <p className="mt-0.5 text-[11px] text-d-mute">{t.reason}</p>
              {t.state !== "Received" && (
                <Btn
                  size="sm"
                  variant={t.state === "Suggested" ? "solid" : "soft"}
                  className="mt-2"
                  onClick={() => {
                    move(t.id, next[t.state]);
                    toast.success(`${t.id}: ${next[t.state]}`, { description: `${t.item} for ${t.to}` });
                  }}
                >
                  {t.state === "Suggested" ? "Approve" : `Mark ${next[t.state].toLowerCase()}`}
                </Btn>
              )}
            </div>
          )}
        />
      </Panel>
      <Panel title="Transfers by store" sub="Last 30 days, received">
        <HBars data={STORES.map((s, i) => ({ label: s.name, value: [14, 18, 22, 9, 11, 19, 2, 13, 17, 24, 16, 12][i], tone: (i === 9 || i === 2 ? "warn" : "accent") as Tone })).sort((a, b) => b.value - a.value)} />
      </Panel>
    </div>
  );
}

/* ---------------- Near expiry ---------------- */

function ExpiryTab() {
  const desk = useDesk();
  const [done, setDone] = React.useState<Record<string, string>>({});
  const [open, setOpen] = React.useState<Expiry | null>(null);
  const act = (e: Expiry, what: string) => {
    setDone((d) => ({ ...d, [e.batch]: what }));
    toast.success(what, { description: `${e.item} · batch ${e.batch} · ${inr(e.value)}` });
    desk.log(`${e.item} (${e.store}): ${what.toLowerCase()}`);
    setOpen(null);
  };
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Expiring in 6 months" value={inr(EXP_VALUE, { compact: true })} delta="-12%" icon={CalendarClock} tone="warn" />
        <Stat label="Within a month" value={inr(expiries.filter((e) => e.months <= 1).reduce((a, e) => a + e.value, 0))} hint="return this week" icon={AlertTriangle} tone="late" />
        <Stat label="Claims with distributors" value="₹41,300" hint="3 open credit notes" icon={IndianRupee} />
        <Stat label="Written off this year" value="₹1.9 L" delta="-38%" icon={PackageX} tone="ok" />
      </div>
      <Panel title="Value by months to expiry">
        <AgingBar buckets={[1, 2, 3, 6].map((m, i) => ({ label: m === 6 ? "4–6 months" : `${m} month${m > 1 ? "s" : ""}`, value: expiries.filter((e) => (m === 6 ? e.months >= 4 : e.months === m)).reduce((a, e) => a + e.value, 0), tone: (["late", "warn", "info", "ok"] as Tone[])[i] }))} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <Panel title="Near-expiry batches" sub="Click a batch to move it to a faster store or return it">
        <DataTable
          rows={expiries}
          rowKey={(e) => e.batch}
          onRow={setOpen}
          filter={{ get: (e) => (e.months <= 2 ? "Within 2 months" : "3–6 months"), options: ["Within 2 months", "3–6 months"] }}
          columns={[
            { key: "i", label: "Item", render: (e) => <span className="font-medium">{e.item}</span>, sort: (e) => e.item },
            { key: "b", label: "Batch", render: (e) => <span className="font-mono text-[12px]">{e.batch}</span>, wide: true },
            { key: "s", label: "Store", render: (e) => e.store },
            { key: "q", label: "Qty", align: "right", render: (e) => <span className="tnum font-mono">{e.qty}</span> },
            { key: "v", label: "Value", align: "right", render: (e) => <span className="tnum font-mono">{inr(e.value)}</span>, sort: (e) => e.value },
            { key: "m", label: "Expires", render: (e) => <Pill tone={e.months <= 1 ? "late" : e.months <= 2 ? "warn" : "neutral"}>{e.months} mo</Pill>, sort: (e) => e.months },
            { key: "d", label: "", render: (e) => (done[e.batch] ? <Pill tone="info">{done[e.batch]}</Pill> : null) },
          ]}
        />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `Batch ${open.batch} · ${open.store}` : ""}
        title={open?.item ?? ""}
        sub={open ? `${open.qty} units · ${inr(open.value)} · expires in ${open.months} month${open.months > 1 ? "s" : ""}` : ""}
        footer={
          open && (
            <>
              <Btn onClick={() => act(open, "Return raised")}>Return to {open.distributor.split(" ")[0]}</Btn>
              <Btn variant="solid" onClick={() => act(open, "Moved to Medical Square")}>
                Move to Medical Square
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Distributor", v: open.distributor }, { k: "Return window", v: open.months <= 3 ? "Open, 3 months before expiry" : "Opens later" }, { k: "Sells at this store", v: `${Math.max(4, Math.round(open.qty / 12))} a week` }, { k: "Sells at Medical Square", v: `${Math.round(open.qty / 4)} a week` }]} />
            <p className="text-[13px] text-d-mute">Expiry Mover suggests {open.months <= 1 ? "returning it: there isn't time to sell it anywhere." : "moving it to Medical Square, which sells this three times faster."}</p>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Pharmacist shifts ---------------- */

function ShiftsTab({ shifts, setShifts }: { shifts: typeof SHIFT_SEED; setShifts: React.Dispatch<React.SetStateAction<typeof SHIFT_SEED>> }) {
  const desk = useDesk();
  const [floaters, setFloaters] = React.useState(FLOATERS);
  const gaps = STORES.flatMap((s) => (["Morning", "Evening"] as Shift[]).filter((sh) => !shifts[s.id][sh]).map((sh) => ({ store: s, shift: sh })));
  const doubles = STORES.filter((s) => shifts[s.id].Morning && shifts[s.id].Morning === shifts[s.id].Evening);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Counters without a pharmacist" value={gaps.length} icon={AlertTriangle} tone={gaps.length ? "late" : "ok"} />
        <Stat label="Double shifts" value={doubles.length} hint={doubles.map((d) => d.name).join(", ")} icon={Clock} tone="warn" />
        <Stat label="Floaters free" value={floaters.length} icon={UserCheck} tone="info" />
        <Stat label="Checked in on time" value="16 of 18" icon={CheckCheck} tone="ok" />
      </div>
      <Panel title="Today's roster" sub="Morning 8 AM – 3 PM, evening 3 PM – 10:30 PM. Empty cells must be filled before the shift starts.">
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <table className="w-full min-w-[620px] text-[13px]">
            <thead>
              <tr className="text-left text-[11.5px] text-d-mute">
                <th className="pb-2 font-medium">Store</th>
                <th className="pb-2 font-medium">Morning</th>
                <th className="pb-2 font-medium">Evening</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-d-line">
              {STORES.map((s) => (
                <tr key={s.id}>
                  <td className="py-2 font-medium">{s.name}</td>
                  {(["Morning", "Evening"] as Shift[]).map((sh) => {
                    const who = shifts[s.id][sh];
                    const dbl = who && shifts[s.id].Morning === shifts[s.id].Evening;
                    return (
                      <td key={sh} className="py-2">
                        {who ? (
                          <span className={dbl ? "text-d-warn" : ""}>
                            {who}
                            {dbl ? " · double" : ""}
                          </span>
                        ) : (
                          <Btn
                            size="sm"
                            variant="danger"
                            disabled={!floaters.length}
                            onClick={() => {
                              const f = floaters[0];
                              setShifts((cur) => ({ ...cur, [s.id]: { ...cur[s.id], [sh]: f } }));
                              setFloaters((cur) => cur.slice(1));
                              toast.success(`${f.split(" (")[0]} sent to ${s.name}`, { description: `${sh} shift. Message sent on WhatsApp.` });
                              desk.log(`${f} covering ${s.name} ${sh.toLowerCase()}`, "ok");
                            }}
                          >
                            {floaters.length ? `Send ${floaters[0].split(" ")[0]}` : "No floater free"}
                          </Btn>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel title="Pharmacist hours this week" sub="Registered pharmacists only">
        <Bars height={170} format={(v) => `${v}h`} data={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => ({ label: d, value: [176, 180, 172, 168, 178, 186, 142][i], tone: i === 6 ? "warn" : "accent" }))} />
      </Panel>
    </div>
  );
}
