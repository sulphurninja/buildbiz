"use client";

import * as React from "react";
import { toast } from "sonner";
import { cn } from "cn";
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowRightLeft,
  ArrowUpFromLine,
  Bot,
  ClipboardCheck,
  PackageX,
  ScanBarcode,
  ShoppingCart,
  Truck,
  Users,
  Warehouse,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Bars } from "../charts";
import { ApprovalQueue, Checklist, DataTable } from "../data";
import { AgentsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Mahalaxmi Super Stockist, Nanded. Fictional FMCG super stockist
   with four godowns serving 46 distributors and 900 retailers across
   Nanded, Hingoli and Bhokar. Brand names are fictional.
   Stock in cases (bags for atta); daily = average cases out per day.
   Total stock ₹68.2 L: Mondha ₹38.4 L, MIDC ₹18.5 L, Hingoli ₹6.97 L, Bhokar ₹4.41 L.
   ============================================================ */

const GODOWNS = ["Old Mondha (main)", "MIDC Nanded", "Hingoli", "Bhokar"] as const;
const SHORT = ["Mondha", "MIDC", "Hingoli", "Bhokar"];

type Item = { id: string; name: string; pack: string; price: number; stock: number[]; daily: number[]; batch: string; expiry: string };
const seedItems: Item[] = [
  { id: "SGB", name: "Sunrise Glucose Biscuit 70g", pack: "case of 144", price: 720, stock: [420, 180, 96, 40], daily: [62, 20, 14, 9], batch: "SG-1126", expiry: "May 2027" },
  { id: "KT", name: "Kesari Tea 250g", pack: "case of 48", price: 4800, stock: [210, 60, 18, 22], daily: [18, 6, 5, 3], batch: "KT-0941", expiry: "Sep 2027" },
  { id: "ND", name: "Neelam Detergent 1kg", pack: "case of 24", price: 1900, stock: [340, 140, 70, 12], daily: [30, 12, 8, 5], batch: "ND-2210", expiry: "Dec 2028" },
  { id: "SS", name: "Shubh Soap 4×100g", pack: "case of 36", price: 1450, stock: [96, 210, 44, 30], daily: [25, 9, 7, 4], batch: "SS-1817", expiry: "Mar 2028" },
  { id: "AO", name: "Amrut Sunflower Oil 1L", pack: "case of 12", price: 1680, stock: [520, 0, 60, 34], daily: [48, 0, 9, 6], batch: "AO-3302", expiry: "Apr 2027" },
  { id: "TA", name: "Tara Chakki Atta 10kg", pack: "bag", price: 420, stock: [180, 90, 8, 15], daily: [22, 8, 6, 3], batch: "TA-1209", expiry: "Feb 2027" },
  { id: "JT", name: "Jyoti Toothpaste 150g", pack: "case of 72", price: 4300, stock: [64, 120, 30, 18], daily: [9, 5, 3, 2], batch: "JT-0718", expiry: "Jan 2028" },
  { id: "MN", name: "Mitra Instant Noodles 70g", pack: "case of 96", price: 1150, stock: [150, 30, 4, 26], daily: [26, 8, 7, 4], batch: "MN-1402", expiry: "Jun 2027" },
  { id: "GH", name: "Gauri Coconut Hair Oil 200ml", pack: "case of 48", price: 3100, stock: [88, 44, 20, 16], daily: [5, 2, 2, 1], batch: "GH-0522", expiry: "Aug 2028" },
  { id: "CA", name: "Chakra Agarbatti 100 sticks", pack: "case of 60", price: 1800, stock: [40, 75, 25, 11], daily: [6, 3, 2, 2], batch: "CA-0910", expiry: "—" },
];

const cover = (it: Item, g: number) => (it.daily[g] ? it.stock[g] / it.daily[g] : Infinity);
const coverTone = (d: number): Tone => (d === Infinity ? "neutral" : d < 2 ? "late" : d < 4 ? "warn" : d > 18 ? "info" : "ok");

type Move = { id: string; time: string; kind: "Inward" | "Outward" | "Transfer"; godown: string; party: string; item: string; qty: number; doc: string };
const seedMoves: Move[] = [
  { id: "M1", time: "8:20 AM", kind: "Inward", godown: "Mondha", party: "Sunrise Foods depot, Aurangabad", item: "Sunrise Glucose Biscuit 70g", qty: 600, doc: "GRN 4471 · truck MH20 EL 3318" },
  { id: "M2", time: "9:05 AM", kind: "Outward", godown: "Mondha", party: "Shree Ganesh Distributors, Loha", item: "Neelam Detergent 1kg", qty: 40, doc: "Invoice MSS/2318" },
  { id: "M3", time: "9:40 AM", kind: "Outward", godown: "Mondha", party: "Balaji Agencies, Kandhar", item: "Amrut Sunflower Oil 1L", qty: 60, doc: "Invoice MSS/2319" },
  { id: "M4", time: "10:10 AM", kind: "Transfer", godown: "MIDC → Bhokar", party: "Own van MH26 AD 4102", item: "Neelam Detergent 1kg", qty: 30, doc: "Stock transfer ST-188" },
  { id: "M5", time: "10:45 AM", kind: "Outward", godown: "Hingoli", party: "Sai Traders, Kalamnuri", item: "Mitra Instant Noodles 70g", qty: 12, doc: "Invoice MSS/H-611" },
  { id: "M6", time: "11:15 AM", kind: "Inward", godown: "MIDC", party: "Neelam Home Care, Nagpur", item: "Neelam Detergent 1kg", qty: 200, doc: "GRN 4472 · 3 cases torn" },
  { id: "M7", time: "11:40 AM", kind: "Outward", godown: "Bhokar", party: "Mahesh Kirana Wholesale", item: "Kesari Tea 250g", qty: 6, doc: "Invoice MSS/B-208" },
];

type Damage = { id: string; title: string; sub: string; amount: string; meta: string; tone: Tone };
const damages: Damage[] = [
  { id: "D1", title: "Neelam Detergent 1kg × 3 cases", sub: "Torn in transit, GRN 4472 · photos on WhatsApp", amount: "₹5,700", meta: "Claim from company", tone: "info" },
  { id: "D2", title: "Amrut Oil 1L × 14 pouches", sub: "Leaking pouches found in Hingoli rack B2", amount: "₹1,960", meta: "Write off", tone: "warn" },
  { id: "D3", title: "Tara Atta 10kg × 4 bags", sub: "Rat damage, Bhokar godown back wall", amount: "₹1,680", meta: "Write off", tone: "late" },
  { id: "D4", title: "Sunrise Biscuit × 2 cases", sub: "Crushed under oil cases, Mondha bay 3", amount: "₹1,440", meta: "Claim from company", tone: "info" },
];
const nearExpiry = [
  { item: "Tara Chakki Atta 10kg", batch: "TA-1031", godown: "Mondha", qty: 42, expiry: "18 Jan", value: 17640 },
  { item: "Amrut Sunflower Oil 1L", batch: "AO-2905", godown: "Hingoli", qty: 18, expiry: "2 Feb", value: 30240 },
  { item: "Mitra Instant Noodles 70g", batch: "MN-0911", godown: "Bhokar", qty: 9, expiry: "10 Feb", value: 10350 },
];

const seedAudit = [
  { id: "a1", label: "Mondha bay 1: biscuits and noodles", sub: "Counted by Sachin, 9:30 AM", done: true },
  { id: "a2", label: "Mondha bay 3: oil and atta", sub: "Variance on oil, see below", done: true },
  { id: "a3", label: "MIDC racks A–C: home care", sub: "Due today", done: false },
  { id: "a4", label: "Hingoli full count", sub: "Monthly, due Saturday", done: false },
  { id: "a5", label: "Bhokar full count", sub: "After the rat-damage cleanup", done: false },
];
type Variance = { id: string; item: string; godown: string; system: number; counted: number; note: string };
const variances: Variance[] = [
  { id: "V1", item: "Amrut Sunflower Oil 1L", godown: "Mondha", system: 526, counted: 520, note: "6 cases billed to Balaji Agencies, not yet picked up" },
  { id: "V2", item: "Mitra Instant Noodles 70g", godown: "Mondha", system: 148, counted: 150, note: "2 cases returned by a retailer, return not entered" },
  { id: "V3", item: "Kesari Tea 250g", godown: "Mondha", system: 212, counted: 210, note: "No reason found. Check CCTV, bay 1, evening of 16 Dec." },
];

const team: TeamMember[] = [
  { name: "Sunil Deshmukh", role: "Owner", status: "Busy", load: 85, focus: "Hingoli stock-outs and the company order for Monday", tasks: [{ title: "Approve Monday company order", due: "12:00" }, { title: "Call Sunrise ASM on biscuit scheme", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2008" },
  { name: "Sachin Kale", role: "Godown in-charge, Mondha", status: "On floor", load: 88, focus: "600 cases of biscuits unloading", tasks: [{ title: "GRN for truck MH20 EL 3318", due: "now", done: true }, { title: "Bay 3 restack (oil on biscuits)", due: "2:00" }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
  { name: "Imran Pathan", role: "MIDC godown and transfers", status: "On floor", load: 72, focus: "Two transfers to Hingoli today", tasks: [{ title: "Load soap and noodles for Hingoli", due: "1:00" }], week: [1, 1, 1, 1, 1, 0], since: "2017" },
  { name: "Vaishali Jadhav", role: "Billing and stock entry", status: "On floor", load: 80, focus: "Returns and variance entries", tasks: [{ title: "Enter noodles return", due: "11:30" }, { title: "Claim note for torn detergent", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Ganesh Shinde", role: "Hingoli and Bhokar godowns", status: "In field", load: 68, focus: "Bhokar rat-proofing with the landlord", tasks: [{ title: "Rat-proofing quote", due: "today" }], week: [1, 1, 0, 1, 1, 1], since: "2020" },
];

const agents: WorkforceAgent[] = [
  { name: "Reorder Watch", role: "Checks days of stock for every item at every godown", icon: ShoppingCart, status: "Needs you", runsToday: 6, hoursSaved: 3.5, accuracy: 94, last: "10 min ago", skills: ["Days of cover", "Company order", "Schemes"], schedule: "Every 2 hours", inbox: [{ title: "Monday company order, ₹9.6 L", detail: "Built from 14-day cover. Includes 300 bags of atta and 120 cases of noodles." }], log: ["6 item-godown pairs under 4 days", "Hingoli out of noodles by tomorrow", "Shubh Soap: move from MIDC instead of buying"] },
  { name: "Transfer Planner", role: "Moves stock between godowns before buying more", icon: ArrowRightLeft, status: "Running", runsToday: 4, hoursSaved: 2.5, accuracy: 92, last: "35 min ago", skills: ["Surplus", "Van loads", "Routes"], schedule: "Twice a day", log: ["MIDC has 23 days of soap, Mondha 3.8", "Hingoli van at 1 PM: noodles, atta, tea", "Saved ₹1.1 L of purchase this week"] },
  { name: "GRN Reader", role: "Reads company invoices and truck papers into stock", icon: ScanBarcode, status: "Running", runsToday: 2, hoursSaved: 2, accuracy: 97, last: "11:15 AM", skills: ["Invoice photos", "Batch and expiry", "Tally"], schedule: "On every truck", log: ["GRN 4472: 3 detergent cases torn, claim raised", "GRN 4471: 600 biscuit cases, batch SG-1126", "Expiry dates captured for both"] },
  { name: "Audit Counter", role: "Plans cycle counts and explains variances", icon: ClipboardCheck, status: "Idle", runsToday: 1, hoursSaved: 1.5, accuracy: 90, last: "9:45 AM", skills: ["Cycle counts", "Variance", "CCTV notes"], schedule: "Daily 9 AM", log: ["Bay 1 and 3 counted, 3 variances", "2 of 3 variances explained", "Kesari Tea short by 2 cases, CCTV flagged"] },
];

/* ============================================================
   Config (built in the desk so the matrix is shared)
   ============================================================ */

const baseConfig: Omit<DeskConfig, "signature" | "homeExtras"> = {
  slug: "godown-stock",
  company: "Mahalaxmi Super Stockist",
  brand: "Mahalaxmi",
  city: "Nanded",
  state: "MH",
  icon: Warehouse,
  tagline: "FMCG super stockist · 4 godowns · 46 distributors · ₹68 L of stock",
  owner: { name: "Sunil Deshmukh", first: "Sunil", initials: "SD", role: "Owner" },
  theme: {
    variant: "inbox",
    paper: "#f7f4f1",
    panel: "#ffffff",
    sunk: "#efe9e3",
    ink: "#2a1d17",
    mute: "#76675e",
    line: "#e6ddd4",
    accent: "#9a3412",
    accentInk: "#ffffff",
    soft: "#f8e9df",
    ok: "#0f766e",
    warn: "#c27c0e",
    late: "#b42318",
    info: "#2b6cb0",
    heading: "display",
    radius: 12,
  },
  brief:
    "Hingoli runs out of noodles tomorrow and atta the day after, while MIDC is sitting on 23 days of soap. One van to Hingoli at 1 PM fixes both without buying anything. The Monday company order (₹9.6 L) is ready for you, and 2 cases of Kesari Tea are unaccounted for at Mondha.",
  pulse: [
    { label: "Stock value", value: "₹68.2 L", delta: "+₹4.3 L", good: false, trend: [61, 62.5, 64, 63.1, 65.8, 63.9, 68.2], module: "matrix" },
    { label: "Running low", value: "6", delta: "+2", good: false, trend: [3, 4, 3, 5, 4, 4, 6], tone: "late", module: "matrix" },
    { label: "Cases out today", value: "118", delta: "+9%", trend: [80, 92, 101, 96, 110, 104, 118], tone: "ok", module: "movement" },
    { label: "Damaged this month", value: "₹10,780", delta: "+₹3,640", good: false, trend: [4.2, 5.1, 6.0, 7.1, 8.4, 9.2, 10.8], tone: "warn", module: "damage" },
    { label: "Audit variance", value: "0.2%", delta: "-0.1 pts", good: true, trend: [0.6, 0.5, 0.5, 0.4, 0.3, 0.3, 0.2], tone: "info", module: "audit" },
  ],
  decisions: [
    { id: "g1", kind: "Approve", from: "Transfer Planner", title: "Send the 1 PM van from MIDC to Hingoli", context: "Hingoli has 4 cases of noodles (0.6 days) and 8 bags of atta (1.3 days). MIDC has 30 cases of noodles but only 3.8 days; Mondha has 150.", recommendation: "Load 30 cases noodles and 40 bags atta from Mondha, 24 cases soap from MIDC. Van cost ₹1,800, no purchase needed.", impact: "Avoids 2 stock-outs", module: "matrix", approveLabel: "Send van" },
    { id: "g2", kind: "Money", from: "Reorder Watch", title: "Monday company order: ₹9.6 L", context: "Built for 14 days of cover at Mondha. Biggest lines: Amrut Oil 240 cases, Tara Atta 300 bags, Mitra Noodles 120 cases, Shubh Soap 100 cases.", recommendation: "Approve, but drop Shubh Soap to 60 cases: MIDC surplus covers the rest.", impact: "₹9.0 L after cut", module: "matrix", approveLabel: "Approve order" },
    { id: "g3", kind: "Risk", from: "Audit Counter", title: "2 cases of Kesari Tea short at Mondha bay 1", context: "System 212, counted 210 this morning. No return, bill or transfer explains it. ₹9,600.", recommendation: "Check CCTV for 16 Dec evening loading and recount with two people tomorrow before writing off.", impact: "₹9,600", module: "audit", approveLabel: "Order recount" },
    { id: "g4", kind: "Approve", from: "Vaishali Jadhav", title: "Write off ₹3,640 of damaged stock", context: "14 leaking oil pouches at Hingoli and 4 atta bags with rat damage at Bhokar. Company won't accept either claim.", recommendation: "Write off, and approve the ₹6,500 rat-proofing quote for Bhokar's back wall.", impact: "₹3,640", module: "damage", approveLabel: "Write off" },
  ],
  agenda: [
    { at: 8, title: "Truck unload, Mondha", detail: "600 cases Sunrise Biscuit", tone: "info", module: "movement" },
    { at: 11, title: "Cycle count review", detail: "3 variances, 1 unexplained", tone: "warn", module: "audit" },
    { at: 12, title: "Company order", detail: "₹9.6 L for Monday", tone: "accent", module: "matrix" },
    { at: 13, title: "Hingoli van", detail: "Noodles, atta, soap", tone: "late", module: "matrix" },
    { at: 18, title: "Day close", detail: "Bills vs gate passes", tone: "ok", module: "movement" },
  ],
  activity: [
    { time: "11:40 AM", text: "Bhokar billed 6 cases of Kesari Tea to Mahesh Kirana", tone: "neutral" },
    { time: "11:15 AM", text: "GRN Reader: 200 cases Neelam Detergent at MIDC, 3 torn", tone: "warn" },
    { time: "10:45 AM", text: "Hingoli noodles down to 4 cases", tone: "late" },
    { time: "10:10 AM", text: "Transfer ST-188: 30 cases detergent MIDC → Bhokar", tone: "info" },
    { time: "8:20 AM", text: "600 cases Sunrise Biscuit received at Mondha", tone: "ok" },
  ],
  asks: [
    { q: "What is about to run out?", a: "Six item-godown pairs have under 4 days of stock:\n\n• Mitra Noodles at Hingoli: 4 cases, 0.6 days\n• Tara Atta at Hingoli: 8 bags, 1.3 days\n• Neelam Detergent at Bhokar: 12 cases, 2.4 days (30 cases on the way)\n• Kesari Tea at Hingoli: 18 cases, 3.6 days\n• Mitra Noodles at MIDC: 30 cases, 3.8 days\n• Shubh Soap at Mondha: 96 cases, 3.8 days\n\nAll six can be covered by transfers from Mondha and MIDC today. Nothing needs an emergency purchase.", sources: ["Stock matrix", "Reorder Watch"] },
    { q: "Where is too much stock sitting?", a: "Four pairs have more than 20 days of cover, all at MIDC. The big ones: Shubh Soap at MIDC: 210 cases, 23 days of cover, ₹3.0 L. Jyoti Toothpaste at MIDC: 120 cases, 24 days, ₹5.2 L. Chakra Agarbatti at MIDC: 25 days.\n\nMoving 24 cases of soap to Mondha and cutting next week's soap order by 40 cases frees about ₹58,000.", sources: ["Stock matrix"] },
    { q: "How much stock do we hold?", a: "₹68.2 L across 4 godowns: Old Mondha ₹38.4 L, MIDC ₹18.5 L, Hingoli ₹6.97 L, Bhokar ₹4.41 L. That is about 16 days of sales on average. Up ₹4.3 L since last week, mostly the 600 cases of biscuits that came in this morning for the January scheme.", sources: ["Tally stock summary"] },
    { q: "What was damaged this month?", a: "₹10,780 so far. ₹7,140 can be claimed from companies (torn detergent cases, crushed biscuits). ₹3,640 is ours to write off: leaking oil pouches at Hingoli and rat damage at Bhokar.\n\nAlso, 3 batches near expiry worth ₹58,230 should be pushed out first: atta at Mondha (18 Jan), oil at Hingoli (2 Feb), noodles at Bhokar (10 Feb).", sources: ["Damage register", "Batch expiry"] },
    { q: "Draft the transfer note for Hingoli", a: "Draft (not sent):\n\n“Imran, please load the 1 PM van for Hingoli: 30 cases Mitra Noodles and 40 bags Tara Atta from Mondha bay 1 and 3, plus 24 cases Shubh Soap from MIDC rack A. Transfer ST-189. Ganesh will receive and sign at Hingoli. Send a photo of the loaded van. — Sunil”", sources: ["Transfer Planner"] },
  ],
  run: {
    label: "Runs every 2 hours. You can run it now.",
    title: "Reorder Watch",
    steps: [
      { text: "Read stock for 10 items at 4 godowns from Tally", result: "40 item-godown pairs, ₹68.2 L" },
      { text: "Work out days of cover from 30-day sales", result: "6 under 4 days, 4 over 20 days" },
      { text: "Look for surplus in other godowns first", result: "All 6 shortages coverable by transfer" },
      { text: "Build Monday's company order to 14 days at Mondha", result: "₹9.6 L, 7 lines" },
      { text: "Check schemes and near-expiry batches", result: "Biscuit scheme till 31 Jan, 3 batches to push" },
    ],
    outcome: "No stock-outs if the Hingoli van leaves at 1 PM. Cutting the soap line on Monday's order to 60 cases saves ₹58,000 because MIDC is overstocked.",
    actions: ["Send the Hingoli van", "Approve the company order", "Cut soap to 60 cases", "Push 3 near-expiry batches"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

type Store = { items: Item[]; setItems: React.Dispatch<React.SetStateAction<Item[]>>; open: (c: { item: string; g: number } | null) => void };

export default function GodownStockDesk() {
  const [items, setItems] = React.useState(seedItems);
  const [cell, setCell] = React.useState<{ item: string; g: number } | null>(null);
  const store: Store = { items, setItems, open: setCell };
  const low = items.reduce((a, it) => a + it.stock.filter((_, g) => cover(it, g) < 4).length, 0);

  const config: DeskConfig = {
    ...baseConfig,
    signature: {
      title: "Stock matrix",
      sub: "Every item in every godown, coloured by days of stock left. Red runs out within 2 days, blue is overstocked.",
      module: "matrix",
      render: () => (
        <>
          <Matrix store={store} />
          <CellSheet store={store} cell={cell} onClose={() => setCell(null)} />
        </>
      ),
    },
    homeExtras: () => <HomeExtras items={items} />,
  };

  const modules: DeskModule[] = [
    {
      id: "matrix",
      group: "Stock",
      label: "Stock matrix",
      count: low,
      title: "Stock matrix",
      blurb: "Items by godown with days of cover, value and reorder alerts",
      icon: Warehouse,
      notes: ["Rows are items, columns are godowns. The number is cases in stock; the colour is how many days that lasts.", "Click a cell to move stock from another godown, add it to the company order or record a count.", "Switch the view to see value in rupees instead of cases."],
      render: () => <MatrixTab store={store} />,
    },
    { id: "movement", group: "Stock", label: "Inward & outward", title: "Inward and outward", blurb: "Trucks in, bills out and transfers between godowns today", icon: Truck, render: () => <MovementTab /> },
    { id: "damage", group: "Stock", label: "Damage & expiry", count: damages.length, title: "Damaged goods and near-expiry", blurb: "What broke, what leaks, what expires soon, and who pays for it", icon: PackageX, render: () => <DamageTab /> },
    { id: "audit", group: "Stock", label: "Stock audit", count: variances.length, title: "Stock audit", blurb: "Cycle counts by bay and the variances they found", icon: ClipboardCheck, render: () => <AuditTab /> },
    { id: "team", group: "Team", label: "People", title: "People", blurb: "Godown in-charges and billing: who is carrying what", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", group: "Team", label: "Agents", title: "Agents", blurb: "Four AI agents watching reorders, transfers, GRNs and counts", icon: Bot, render: () => <AgentsModule agents={agents} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Stock matrix (signature) ---------------- */

function Matrix({ store, view = "Cases" }: { store: Store; view?: "Cases" | "Value" | "Days" }) {
  const pulse = useDrift(0, 0.6, 2400);
  const live = Math.round(pulse);
  const gTotals = GODOWNS.map((_, g) => store.items.reduce((a, it) => a + it.stock[g] * it.price, 0));
  return (
    <div className="desk-scroll -mx-5 overflow-x-auto px-5">
      <table className="w-full min-w-[640px] border-separate border-spacing-1 text-[12.5px]">
        <thead>
          <tr>
            <th className="w-[210px] pb-1 text-left text-[11px] font-semibold uppercase tracking-wider text-d-mute">Item</th>
            {SHORT.map((g, i) => (
              <th key={g} className="pb-1 text-center">
                <span className="block text-[12.5px] font-semibold">{g}</span>
                <span className="block font-mono text-[10.5px] font-normal text-d-mute">{inr(gTotals[i], { compact: true })}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {store.items.map((it, r) => (
            <tr key={it.id}>
              <td className="pr-2">
                <span className="block truncate font-medium">{it.name}</span>
                <span className="block font-mono text-[10.5px] text-d-mute">{it.pack} · {inr(it.price)}</span>
              </td>
              {it.stock.map((s, g) => {
                const d = cover(it, g);
                const tone = coverTone(d);
                const shown = s - (r === 0 && g === 0 ? live : 0);
                const color = tone === "neutral" ? "var(--d-mute)" : `var(--d-${tone})`;
                return (
                  <td key={g} className="p-0">
                    <button
                      type="button"
                      onClick={() => store.open({ item: it.id, g })}
                      className={cn("relative flex h-[46px] w-full flex-col items-center justify-center rounded-[8px] border transition-transform hover:-translate-y-0.5 hover:shadow-md", tone === "late" && "desk-ping-slow")}
                      style={{ background: `color-mix(in oklab, ${color} ${tone === "ok" ? 12 : tone === "neutral" ? 4 : 20}%, var(--d-panel))`, borderColor: `color-mix(in oklab, ${color} 35%, transparent)` }}
                    >
                      {it.daily[g] === 0 && s === 0 ? (
                        <span className="text-[11px] text-d-mute">not kept</span>
                      ) : (
                        <>
                          <span className="tnum font-mono text-[13px] font-semibold" style={{ color: tone === "ok" || tone === "neutral" ? "var(--d-ink)" : color }}>
                            {view === "Value" ? inr(s * it.price, { compact: true }) : view === "Days" ? (d === Infinity ? "—" : d.toFixed(1)) : shown}
                          </span>
                          <span className="font-mono text-[10px] text-d-mute">{view === "Days" ? "days" : d === Infinity ? "no sales" : `${d.toFixed(1)}d`}</span>
                        </>
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex flex-wrap gap-4 text-[11.5px] text-d-mute">
        {[
          ["late", "under 2 days"],
          ["warn", "2–4 days"],
          ["ok", "4–18 days"],
          ["info", "over 18 days, too much"],
        ].map(([t, l]) => (
          <span key={t} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: `var(--d-${t})` }} /> {l}
          </span>
        ))}
      </div>
      <style>{`.desk-ping-slow{animation:gd-pulse 2.4s ease-in-out infinite}@keyframes gd-pulse{50%{box-shadow:0 0 0 4px color-mix(in oklab,var(--d-late) 22%,transparent)}}@media (prefers-reduced-motion:reduce){.desk-ping-slow{animation:none}}`}</style>
    </div>
  );
}

function CellSheet({ store, cell, onClose }: { store: Store; cell: { item: string; g: number } | null; onClose: () => void }) {
  const desk = useDesk();
  const it = cell ? store.items.find((x) => x.id === cell.item) ?? null : null;
  const g = cell?.g ?? 0;
  const d = it ? cover(it, g) : 0;
  const donors = it ? it.stock.map((s, i) => ({ i, s, d: cover(it, i) })).filter((x) => x.i !== g && x.d > 8 && x.s > 10) : [];

  function transfer(from: number, qty: number) {
    if (!it) return;
    store.setItems((cur) => cur.map((x) => (x.id === it.id ? { ...x, stock: x.stock.map((s, i) => (i === from ? s - qty : i === g ? s + qty : s)) } : x)));
    const msg = `${qty} ${it.pack === "bag" ? "bags" : "cases"} ${it.name}: ${SHORT[from]} → ${SHORT[g]}`;
    toast.success("Transfer raised", { description: msg });
    desk.log(`Stock transfer: ${msg}`, "info");
  }
  return (
    <Sheet
      open={!!it}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={it ? `${GODOWNS[g]} · batch ${it.batch} · expires ${it.expiry}` : ""}
      title={it?.name ?? ""}
      sub={it ? `${it.stock[g]} ${it.pack === "bag" ? "bags" : "cases"} · ${it.daily[g]} a day · ${d === Infinity ? "no sales here" : `${d.toFixed(1)} days left`}` : ""}
      footer={
        it && (
          <>
            <Btn icon={ClipboardCheck} onClick={() => { toast.success("Count recorded", { description: `${it.name} at ${SHORT[g]} matches the system` }); desk.log(`Physical count OK: ${it.name} at ${SHORT[g]}`, "ok"); }}>
              Count matches
            </Btn>
            <Btn
              variant="solid"
              icon={ShoppingCart}
              onClick={() => {
                const qty = Math.max(0, Math.round(it.daily[g] * 14 - it.stock[g]));
                toast.success("Added to Monday's company order", { description: `${qty} more for ${SHORT[g]} · ${inr(qty * it.price)}` });
                desk.log(`${it.name}: ${qty} added to company order for ${SHORT[g]}`, "accent");
              }}
            >
              Add to company order
            </Btn>
          </>
        )
      }
    >
      {it && (
        <div className="space-y-5">
          <KV items={[{ k: "Value here", v: inr(it.stock[g] * it.price) }, { k: "All godowns", v: `${it.stock.reduce((a, s) => a + s, 0)} · ${inr(it.stock.reduce((a, s) => a + s, 0) * it.price, { compact: true })}` }, { k: "Status", v: <Pill tone={coverTone(d)}>{d < 2 ? "Runs out soon" : d < 4 ? "Running low" : d > 18 ? "Too much" : "Healthy"}</Pill> }, { k: "14-day need", v: `${it.daily[g] * 14}` }]} />
          <div>
            <p className="mb-2 text-[12px] font-medium text-d-mute">Out per day, last 7 days</p>
            <Bars height={120} data={["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"].map((day, i) => ({ label: day, value: Math.max(0, Math.round(it.daily[g] * [1.1, 0.4, 1.3, 1, 0.9, 1.2, 1][i])), tone: i === 6 ? "accent" : "neutral" }))} />
          </div>
          <div>
            <p className="mb-2 text-[12px] font-medium text-d-mute">Move from another godown</p>
            {donors.length === 0 ? (
              <p className="rounded-[10px] border border-dashed border-d-line px-3 py-5 text-center text-[12.5px] text-d-mute">No godown has spare stock of this item.</p>
            ) : (
              <ul className="space-y-2">
                {donors.map((x) => {
                  const qty = Math.min(Math.round(x.s * 0.3), Math.max(10, Math.round(it.daily[g] * 7)));
                  return (
                    <li key={x.i} className="flex items-center gap-3 rounded-[10px] border border-d-line p-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium">{GODOWNS[x.i]}</p>
                        <p className="text-[11.5px] text-d-mute">{x.s} in stock · {x.d === Infinity ? "no sales" : `${x.d.toFixed(1)} days`}</p>
                      </div>
                      <Btn size="sm" icon={ArrowRightLeft} onClick={() => transfer(x.i, qty)}>
                        Move {qty}
                      </Btn>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </Sheet>
  );
}

function HomeExtras({ items }: { items: Item[] }) {
  const desk = useDesk();
  const lows = items.flatMap((it) => it.stock.map((s, g) => ({ it, g, d: cover(it, g) })).filter((x) => x.d < 4)).sort((a, b) => a.d - b.d);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel icon={AlertTriangle} title="Runs out first" sub="Fewest days left" action={<Btn size="sm" onClick={() => desk.goTab("matrix")}>Matrix</Btn>}>
        <ul className="space-y-2">
          {lows.map((x) => (
            <li key={`${x.it.id}-${x.g}`} className="flex items-center gap-3 text-[13px]">
              <span className="min-w-0 flex-1 truncate">{x.it.name}</span>
              <span className="font-mono text-[11.5px] text-d-mute">{SHORT[x.g]}</span>
              <Pill tone={coverTone(x.d)} mono>{x.d.toFixed(1)}d</Pill>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel icon={Warehouse} title="Stock by godown" sub="₹ lakh">
        <Bars height={170} format={(v) => `₹${v}L`} data={GODOWNS.map((_, g) => ({ label: SHORT[g], value: +(items.reduce((a, it) => a + it.stock[g] * it.price, 0) / 1e5).toFixed(1), tone: g === 0 ? "accent" : "info" }))} />
      </Panel>
    </div>
  );
}

function MatrixTab({ store }: { store: Store }) {
  const [view, setView] = React.useState<"Cases" | "Value" | "Days">("Cases");
  const total = store.items.reduce((a, it) => a + it.stock.reduce((s, v) => s + v, 0) * it.price, 0);
  const low = store.items.reduce((a, it) => a + it.stock.filter((_, g) => cover(it, g) < 4).length, 0);
  const over = store.items.reduce((a, it) => a + it.stock.filter((_, g) => cover(it, g) > 18 && cover(it, g) !== Infinity).length, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Stock value" value={inr(total, { compact: true })} hint="4 godowns, 10 items shown" icon={Warehouse} />
        <Stat label="Running low" value={low} hint="under 4 days" icon={AlertTriangle} tone="late" />
        <Stat label="Overstocked" value={over} hint="over 18 days" icon={ArrowRightLeft} tone="info" />
      </div>
      <Panel title="All items, all godowns" sub="Click any cell" action={<Segmented size="sm" options={["Cases", "Value", "Days"] as const} value={view} onChange={setView} />}>
        <Matrix store={store} view={view} />
      </Panel>
    </div>
  );
}

/* ---------------- Inward & outward ---------------- */

const moveTone: Record<Move["kind"], Tone> = { Inward: "ok", Outward: "accent", Transfer: "info" };

function MovementTab() {
  const desk = useDesk();
  const [moves, setMoves] = React.useState(seedMoves);
  const [kind, setKind] = React.useState<"All" | Move["kind"]>("All");
  const shown = moves.filter((m) => kind === "All" || m.kind === kind);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Inward today" value={moves.filter((m) => m.kind === "Inward").reduce((a, m) => a + m.qty, 0)} hint="cases, 2 trucks" icon={ArrowDownToLine} tone="ok" />
        <Stat label="Outward today" value="118" hint="cases billed, 14 invoices" icon={ArrowUpFromLine} tone="accent" />
        <Stat label="Transfers" value={moves.filter((m) => m.kind === "Transfer").length} hint="1 more at 1 PM" icon={ArrowRightLeft} tone="info" />
      </div>
      <Panel
        title="Today's movements"
        sub="From GRNs, invoices and transfer notes"
        action={
          <div className="flex flex-wrap gap-2">
            <Segmented size="sm" options={["All", "Inward", "Outward", "Transfer"] as const} value={kind} onChange={setKind} />
            <Btn
              size="sm"
              variant="solid"
              icon={ArrowRightLeft}
              onClick={() => {
                setMoves((cur) => [{ id: `M${cur.length + 1}`, time: "just now", kind: "Transfer", godown: "Mondha → Hingoli", party: "Own van MH26 AD 4102", item: "Mitra Noodles + Tara Atta", qty: 70, doc: "Stock transfer ST-189" }, ...cur]);
                toast.success("Transfer ST-189 raised", { description: "Mondha → Hingoli, 70 cases and bags" });
                desk.log("Transfer ST-189: Mondha → Hingoli, noodles and atta", "info");
              }}
            >
              Hingoli van
            </Btn>
          </div>
        }
      >
        <DataTable
          rows={shown}
          rowKey={(m) => m.id}
          search={(m) => `${m.party} ${m.item} ${m.doc}`}
          searchPlaceholder="Search party, item or document"
          columns={[
            { key: "t", label: "Time", render: (m) => <span className="font-mono text-[12px]">{m.time}</span> },
            { key: "k", label: "Type", render: (m) => <Pill tone={moveTone[m.kind]}>{m.kind}</Pill> },
            { key: "g", label: "Godown", render: (m) => m.godown },
            { key: "i", label: "Item", render: (m) => <span className="font-medium">{m.item}</span> },
            { key: "p", label: "Party", render: (m) => <span className="text-d-mute">{m.party}</span>, wide: true },
            { key: "q", label: "Qty", align: "right", render: (m) => <span className="tnum font-mono">{m.qty}</span>, sort: (m) => m.qty },
            { key: "d", label: "Document", render: (m) => <span className="font-mono text-[11.5px] text-d-mute">{m.doc}</span>, wide: true },
          ]}
        />
      </Panel>
      <Panel title="In and out, last 10 days" sub="Cases">
        <AreaChart labels={["9", "10", "11", "12", "13", "14", "15", "16", "17", "18"]} series={[{ name: "Inward", data: [0, 420, 0, 0, 380, 0, 260, 0, 0, 800], tone: "ok" }, { name: "Outward", data: [96, 104, 88, 0, 112, 120, 98, 107, 110, 118], tone: "accent" }]} height={190} />
      </Panel>
    </div>
  );
}

/* ---------------- Damage & expiry ---------------- */

function DamageTab() {
  const desk = useDesk();
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Damaged this month" value="₹10,780" hint="4 entries" icon={PackageX} tone="warn" />
        <Stat label="Claimable from companies" value="₹7,140" hint="torn and crushed in transit" icon={Truck} tone="info" />
        <Stat label="Near expiry (60 days)" value={inr(nearExpiry.reduce((a, n) => a + n.value, 0))} hint="3 batches" icon={AlertTriangle} tone="late" />
      </div>
      <Panel title="Damage register" sub="Claim from the company or write off. Every entry has photos from the godown.">
        <ApprovalQueue items={damages} approveLabel="Approve" holdLabel="Recheck" />
      </Panel>
      <Panel title="Push these out first" sub="Batches expiring within 60 days">
        <ul className="divide-y divide-d-line">
          {nearExpiry.map((n) => (
            <li key={n.batch} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-medium">{n.item}</p>
                <p className="text-[12px] text-d-mute">{n.batch} · {n.godown} · {n.qty} cases</p>
              </div>
              <Pill tone="late">Expires {n.expiry}</Pill>
              <span className="tnum font-mono text-[13px]">{inr(n.value)}</span>
              <Btn
                size="sm"
                onClick={() => {
                  toast.success("Scheme offer sent to distributors", { description: `${n.item}: 4% off batch ${n.batch}` });
                  desk.log(`Near-expiry push: ${n.item} batch ${n.batch} offered at 4% off`, "warn");
                }}
              >
                Offer 4% off
              </Btn>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

/* ---------------- Audit ---------------- */

function AuditTab() {
  const desk = useDesk();
  const [bays, setBays] = React.useState(seedAudit);
  const [open, setOpen] = React.useState<Variance | null>(null);
  const [fixed, setFixed] = React.useState<Set<string>>(new Set());
  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1fr_1.2fr]">
        <Panel title="Cycle counts" sub="A different bay every day; full counts monthly">
          <Checklist
            items={bays}
            onToggle={(id) => {
              const b = bays.find((x) => x.id === id);
              setBays((cur) => cur.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
              if (b && !b.done) desk.log(`Count done: ${b.label}`, "ok");
            }}
          />
        </Panel>
        <Panel title="Variances" sub="System vs counted. Click to settle.">
          <ul className="divide-y divide-d-line">
            {variances.map((v) => (
              <li key={v.id}>
                <button type="button" onClick={() => setOpen(v)} className="flex w-full items-center gap-3 py-3 text-left">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13.5px] font-medium">{v.item}</p>
                    <p className="text-[12px] text-d-mute">{v.godown} · system {v.system}, counted {v.counted}</p>
                  </div>
                  {fixed.has(v.id) ? <Pill tone="ok">Settled</Pill> : <Pill tone={v.counted < v.system ? "late" : "info"}>{v.counted - v.system > 0 ? "+" : ""}{v.counted - v.system}</Pill>}
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open?.godown}
        title={open?.item ?? ""}
        sub={open ? `System ${open.system} · counted ${open.counted}` : ""}
        footer={
          open && (
            <>
              <Btn onClick={() => { toast.success("Recount ordered", { description: "Two people, tomorrow 9 AM" }); desk.log(`Recount ordered: ${open.item} at ${open.godown}`, "warn"); setOpen(null); }}>Recount</Btn>
              <Btn
                variant="solid"
                onClick={() => {
                  setFixed((s) => new Set(s).add(open.id));
                  toast.success("Stock adjusted in Tally", { description: `${open.item}: ${open.counted - open.system > 0 ? "+" : ""}${open.counted - open.system}` });
                  desk.log(`Stock adjusted: ${open.item} at ${open.godown}`, "ok");
                  setOpen(null);
                }}
              >
                Adjust to count
              </Btn>
            </>
          )
        }
      >
        {open && <p className="rounded-[10px] bg-d-soft p-3 text-[13px] leading-relaxed">{open.note}</p>}
      </Sheet>
    </div>
  );
}
