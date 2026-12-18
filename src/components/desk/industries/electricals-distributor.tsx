"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Award,
  Boxes,
  Cable,
  CalendarClock,
  ClipboardList,
  IndianRupee,
  MessageCircle,
  PackageCheck,
  Plug,
  Plus,
  Receipt,
  Send,
  ShoppingCart,
  Target,
  Timer,
  Truck,
  Users,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, HBars, HeatGrid } from "../charts";
import { AgingBar, ApprovalQueue, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, Field, inputClass, inr, KV, Meter, Modal, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Jyoti Electricals, Lucknow. Fictional wires, switchgear,
   fans and lighting distributor. Quarter Oct–Dec, 13 days left.
   ============================================================ */

const DAYS_LEFT = 13;

type Slab = { at: number; rate: number };
type Brand = {
  id: string;
  name: string;
  line: string;
  color: string;
  achieved: number;
  slabs: Slab[];
  scheme: string;
  manager: string;
  /** billing per day over the last two weeks */
  pace: number;
  pushTo: { party: string; kind: string; usual: number }[];
};

const seedBrands: Brand[] = [
  {
    id: "SDW",
    name: "Suryadeep Wires",
    line: "House wires, flexible cables",
    color: "#c2410c",
    achieved: 7140000,
    slabs: [
      { at: 6000000, rate: 1 },
      { at: 8000000, rate: 1.75 },
      { at: 10000000, rate: 2.5 },
    ],
    scheme: "Slab on total quarter billing, paid as credit note in January",
    manager: "Rakesh Tiwari (ASM, Lucknow)",
    pace: 52000,
    pushTo: [
      { party: "Awadh Electric House, Aminabad", kind: "Dealer", usual: 340000 },
      { party: "Shukla Contractors, Gomti Nagar", kind: "Contractor", usual: 280000 },
      { party: "Bharat Electricals, Kanpur Road", kind: "Dealer", usual: 190000 },
      { party: "Electrician club, Indira Nagar (31 members)", kind: "Electricians", usual: 120000 },
    ],
  },
  {
    id: "RSG",
    name: "Raksha Switchgear",
    line: "MCBs, RCCBs, distribution boards",
    color: "#1e40af",
    achieved: 2380000,
    slabs: [
      { at: 2000000, rate: 1.5 },
      { at: 2500000, rate: 2.25 },
      { at: 3200000, rate: 3 },
    ],
    scheme: "Slab on total + extra 0.5% if RCCB share is over 15%",
    manager: "Neha Saxena (Key accounts)",
    pace: 30000,
    pushTo: [
      { party: "Shukla Contractors, Gomti Nagar", kind: "Contractor", usual: 160000 },
      { party: "Saxena Builders site, Sushant Golf City", kind: "Builder", usual: 220000 },
      { party: "Awadh Electric House, Aminabad", kind: "Dealer", usual: 90000 },
    ],
  },
  {
    id: "PVF",
    name: "Pavan Fans",
    line: "Ceiling, wall and exhaust fans",
    color: "#0e7490",
    achieved: 1560000,
    slabs: [
      { at: 1500000, rate: 1 },
      { at: 2200000, rate: 2 },
      { at: 3000000, rate: 2.75 },
    ],
    scheme: "Winter is slow; brand allows pre-buy of summer stock to count",
    manager: "Imtiaz Khan (TSM)",
    pace: 12000,
    pushTo: [
      { party: "Pandey Fan Centre, Chowk", kind: "Dealer", usual: 210000 },
      { party: "Lucknow Home Store, Hazratganj", kind: "Retailer", usual: 140000 },
    ],
  },
  {
    id: "UJL",
    name: "Ujjwal Lighting",
    line: "LED bulbs, battens, panels",
    color: "#b45309",
    achieved: 1840000,
    slabs: [
      { at: 1200000, rate: 1.25 },
      { at: 1800000, rate: 2 },
      { at: 2400000, rate: 3 },
    ],
    scheme: "Crossed slab 2 on 11 Dec. Slab 3 pays 3% on everything",
    manager: "Sneha Rastogi (ASM)",
    pace: 26000,
    pushTo: [
      { party: "Saxena Builders site, Sushant Golf City", kind: "Builder", usual: 260000 },
      { party: "Diwan Lights, Naka Hindola", kind: "Dealer", usual: 120000 },
    ],
  },
  {
    id: "SPS",
    name: "Sparsh Switches",
    line: "Modular switches, plates, sockets",
    color: "#6d28d9",
    achieved: 930000,
    slabs: [
      { at: 1000000, rate: 1.5 },
      { at: 1400000, rate: 2.5 },
    ],
    scheme: "Below slab 1 there is no payout at all",
    manager: "Gaurav Mehrotra (TSM)",
    pace: 4000,
    pushTo: [
      { party: "Awadh Electric House, Aminabad", kind: "Dealer", usual: 60000 },
      { party: "Electrician club, Indira Nagar (31 members)", kind: "Electricians", usual: 45000 },
    ],
  },
];

function slabState(b: Brand) {
  const reached = [...b.slabs].reverse().find((s) => b.achieved >= s.at) ?? null;
  const next = b.slabs.find((s) => b.achieved < s.at) ?? null;
  const payoutNow = reached ? (b.achieved * reached.rate) / 100 : 0;
  const payoutNext = next ? (next.at * next.rate) / 100 : payoutNow;
  const gap = next ? next.at - b.achieved : 0;
  const runRate = b.pace;
  const projected = b.achieved + runRate * DAYS_LEFT;
  const needPerDay = next ? gap / DAYS_LEFT : 0;
  return { reached, next, payoutNow, payoutNext, gap, runRate, projected, needPerDay };
}

type OrderStatus = "New" | "Packing" | "Ready" | "Dispatched" | "Credit hold";
type Order = { no: string; party: string; kind: "Dealer" | "Electrician" | "Contractor" | "Builder" | "Retailer"; via: "WhatsApp" | "Counter" | "Salesman" | "Phone"; items: string; value: number; status: OrderStatus; brand: string; salesman: string };

const seedOrders: Order[] = [
  { no: "JE-7812", party: "Awadh Electric House", kind: "Dealer", via: "WhatsApp", items: "Suryadeep 1.5 sqmm × 40 coils, 2.5 sqmm × 25", value: 186400, status: "Packing", brand: "SDW", salesman: "Vivek" },
  { no: "JE-7813", party: "Shukla Contractors", kind: "Contractor", via: "Salesman", items: "Raksha 4-way DB × 18, MCB 32A × 120", value: 142800, status: "Credit hold", brand: "RSG", salesman: "Faizan" },
  { no: "JE-7814", party: "Ramesh Yadav (electrician)", kind: "Electrician", via: "Counter", items: "Sparsh plates × 40, 6A sockets × 60", value: 14650, status: "Dispatched", brand: "SPS", salesman: "Counter" },
  { no: "JE-7815", party: "Saxena Builders site", kind: "Builder", via: "Phone", items: "Ujjwal 2×2 panels × 220, battens × 140", value: 268900, status: "Ready", brand: "UJL", salesman: "Faizan" },
  { no: "JE-7816", party: "Pandey Fan Centre", kind: "Dealer", via: "WhatsApp", items: "Pavan 1200 mm × 60, exhaust × 24", value: 118200, status: "New", brand: "PVF", salesman: "Vivek" },
  { no: "JE-7817", party: "Diwan Lights", kind: "Dealer", via: "WhatsApp", items: "Ujjwal 9W bulbs × 1,200", value: 64800, status: "Packing", brand: "UJL", salesman: "Vivek" },
  { no: "JE-7818", party: "Bharat Electricals", kind: "Dealer", via: "Salesman", items: "Suryadeep 1 sqmm × 30, 4 sqmm × 10", value: 98600, status: "New", brand: "SDW", salesman: "Anil" },
  { no: "JE-7819", party: "Mohd. Arif (electrician)", kind: "Electrician", via: "Counter", items: "MCB 16A × 12, RCCB 40A × 2", value: 9840, status: "Dispatched", brand: "RSG", salesman: "Counter" },
  { no: "JE-7820", party: "Lucknow Home Store", kind: "Retailer", via: "Phone", items: "Pavan BLDC fans × 20", value: 76400, status: "Ready", brand: "PVF", salesman: "Anil" },
  { no: "JE-7821", party: "Gupta Hardware, Alambagh", kind: "Dealer", via: "WhatsApp", items: "Suryadeep 2.5 sqmm × 15, Sparsh switches × 200", value: 71200, status: "Credit hold", brand: "SDW", salesman: "Anil" },
  { no: "JE-7822", party: "Sanjay Verma (electrician)", kind: "Electrician", via: "WhatsApp", items: "Flexible 0.75 sqmm × 6, plates × 24", value: 11980, status: "Packing", brand: "SDW", salesman: "Counter" },
];
const orderTone: Record<OrderStatus, Tone> = { New: "info", Packing: "accent", Ready: "ok", Dispatched: "neutral", "Credit hold": "late" };

const SIZES = ["0.75", "1.0", "1.5", "2.5", "4.0", "6.0"];
const COLOURS = ["Red", "Black", "Yellow", "Green", "Blue"];
/** coils of 90 m in the godown, by size × colour */
const coilStock = [
  [14, 12, 8, 6, 9],
  [42, 38, 22, 18, 20],
  [118, 96, 31, 44, 28],
  [64, 58, 9, 26, 12],
  [22, 19, 6, 11, 4],
  [8, 7, 2, 5, 3],
];
type Sku = { code: string; name: string; brand: string; stock: number; perWeek: number; reorder: number; cost: number };
const seedSkus: Sku[] = [
  { code: "RSG-MCB32", name: "MCB 32A SP C-curve", brand: "Raksha", stock: 180, perWeek: 210, reorder: 400, cost: 168 },
  { code: "RSG-RCCB40", name: "RCCB 40A 4-pole", brand: "Raksha", stock: 22, perWeek: 18, reorder: 40, cost: 2140 },
  { code: "SPS-PL8", name: "8-module plate, white", brand: "Sparsh", stock: 96, perWeek: 140, reorder: 300, cost: 118 },
  { code: "PVF-1200B", name: "BLDC fan 1200 mm", brand: "Pavan", stock: 44, perWeek: 12, reorder: 0, cost: 2860 },
  { code: "UJL-P22", name: "2×2 LED panel 36W", brand: "Ujjwal", stock: 260, perWeek: 120, reorder: 0, cost: 640 },
  { code: "UJL-B9", name: "9W LED bulb", brand: "Ujjwal", stock: 3400, perWeek: 1500, reorder: 0, cost: 46 },
];

type Due = { party: string; amount: number; days: number; limit: number; promise?: string; phone: string };
const dues: Due[] = [
  { party: "Shukla Contractors", amount: 612000, days: 74, limit: 600000, phone: "98390 •••12" },
  { party: "Gupta Hardware, Alambagh", amount: 238000, days: 96, limit: 200000, phone: "94150 •••48" },
  { party: "Awadh Electric House", amount: 486000, days: 28, limit: 800000, promise: "RTGS Fri", phone: "98391 •••07" },
  { party: "Saxena Builders", amount: 724000, days: 41, limit: 1000000, promise: "Cheque 22 Dec", phone: "99350 •••90" },
  { party: "Bharat Electricals", amount: 158000, days: 52, limit: 300000, phone: "93352 •••61" },
  { party: "Pandey Fan Centre", amount: 96000, days: 18, limit: 250000, phone: "98380 •••33" },
  { party: "Diwan Lights", amount: 142000, days: 63, limit: 200000, promise: "UPI after Christmas", phone: "94540 •••19" },
  { party: "Lucknow Home Store", amount: 84000, days: 12, limit: 150000, phone: "97922 •••05" },
];

const schemeClaims = [
  { id: "c1", title: "Ujjwal: slab 2 credit note, Q3", sub: "₹18.4 L × 2% · brand portal claim filed 12 Dec", amount: inr(36800), meta: "Ujjwal", tone: "ok" as Tone },
  { id: "c2", title: "Pavan: Diwali dealer scheme pass-through", sub: "Paid out to 14 dealers in cash discount, claim pending", amount: inr(112000), meta: "Pavan", tone: "warn" as Tone },
  { id: "c3", title: "Suryadeep: electrician meet expenses", sub: "Indira Nagar meet, 31 electricians, bills attached", amount: inr(24500), meta: "Suryadeep", tone: "info" as Tone },
  { id: "c4", title: "Raksha: price-drop protection on MCBs", sub: "Rate cut 1 Dec on 620 MCBs in stock", amount: inr(14880), meta: "Raksha", tone: "warn" as Tone },
];

const team: TeamMember[] = [
  { name: "Alok Agarwal", role: "Owner", status: "Busy", load: 90, focus: "Suryadeep slab call with Rakesh Tiwari at 12", tasks: [{ title: "Decide Suryadeep pre-buy", due: "12:00" }, { title: "Shukla credit hold", due: "11:00" }, { title: "Sign Raksha PO", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "1998" },
  { name: "Vivek Agarwal", role: "Sales, dealers", status: "In field", load: 78, focus: "Aminabad and Chowk dealer round", tasks: [{ title: "Awadh order confirm", due: "11:30", done: true }, { title: "Pandey fan pre-buy pitch", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2016" },
  { name: "Faizan Siddiqui", role: "Sales, contractors and builders", status: "In field", load: 82, focus: "Saxena site, Sushant Golf City", tasks: [{ title: "Panel delivery slot", due: "2:00" }, { title: "Collect Shukla cheque", due: "5:00" }], week: [1, 1, 0, 1, 1, 1], since: "2019" },
  { name: "Anil Mishra", role: "Sales, Kanpur Road and Alambagh", status: "Busy", load: 64, focus: "Gupta Hardware overdue", tasks: [{ title: "Visit Gupta Hardware", due: "1:00" }], week: [1, 1, 1, 0, 1, 1], since: "2014" },
  { name: "Ram Prakash", role: "Godown in-charge", status: "On floor", load: 74, focus: "Packing 4 orders, coil count for 2.5 sqmm yellow", tasks: [{ title: "Physical count 2.5 sqmm", due: "12:30" }, { title: "Load Saxena panels", due: "1:30" }], week: [1, 1, 1, 1, 1, 1], since: "2005" },
  { name: "Pooja Srivastava", role: "Accounts and billing", status: "On floor", load: 70, focus: "Tally billing, scheme claims", tasks: [{ title: "File Pavan Diwali claim", due: "3:00" }, { title: "Dues list for Alok", due: "10:00", done: true }], week: [1, 1, 1, 1, 1, 0], since: "2017" },
  { name: "Sonu", role: "Counter", status: "On floor", load: 58, focus: "Electrician walk-ins", tasks: [{ title: "Update electrician points", due: "6:00" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
];

const agents: WorkforceAgent[] = [
  { name: "Slab Watcher", role: "Tracks every brand target against slabs and days left", icon: Target, status: "Needs you", runsToday: 6, hoursSaved: 4, accuracy: 94, last: "8 min ago", skills: ["Brand targets", "Tally billing", "Run rate"], schedule: "Every 2 hours", inbox: [{ title: "Suryadeep needs ₹8.6 L in 13 days", detail: "December pace lands at ₹78.2 L, ₹1.8 L short of slab 2. Pre-buying ₹8.6 L now locks the 1.75% slab and earns ₹68,600 more." }], log: ["Ujjwal crossed slab 2 on 11 Dec", "Sparsh ₹70k short of slab 1, nothing paid below it", "Raksha slab 2 crossed this morning"] },
  { name: "Order Taker", role: "Reads WhatsApp orders from dealers and electricians into Tally", icon: MessageCircle, status: "Running", runsToday: 23, hoursSaved: 5, accuracy: 92, last: "just now", skills: ["WhatsApp", "Item matching", "Tally"], schedule: "On every message", log: ["Awadh order JE-7812 read from a voice note", "Matched '1.5 laal' to SDW-1.5-RED", "Asked Sanjay Verma which plate colour"] },
  { name: "Credit Guard", role: "Holds orders over the credit limit and chases dues", icon: IndianRupee, status: "Needs you", runsToday: 4, hoursSaved: 3.5, accuracy: 90, last: "22 min ago", skills: ["Credit limits", "Ageing", "WhatsApp"], schedule: "On every order, daily 6 PM", inbox: [{ title: "Release Shukla JE-7813?", detail: "₹6.12 L outstanding against a ₹6 L limit. Faizan is collecting ₹2.5 L today." }], log: ["Held Gupta Hardware JE-7821, 96 days", "Logged Saxena cheque promise 22 Dec"] },
  { name: "Scheme Clerk", role: "Files brand scheme claims and tracks credit notes", icon: Award, status: "Running", runsToday: 2, hoursSaved: 2.5, accuracy: 96, last: "1 h ago", skills: ["Brand portals", "Credit notes", "GST"], schedule: "Weekly, Friday", log: ["Filed Ujjwal slab 2 claim", "Found ₹14,880 price-drop claim on Raksha MCBs"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Sales, purchase, party ledgers and stock.", synced: "4 min ago", records: "18,420 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Dealer orders, electrician group, dues reminders.", synced: "just now", records: "1,860 chats", mark: "W", color: "#1f9d55" },
  { name: "Suryadeep dealer portal", category: "Brands", status: "Syncing", detail: "Quarter billing and slab status.", synced: "live", records: "Q3", mark: "SD", color: "#c2410c" },
  { name: "Raksha partner app", category: "Brands", status: "Connected", detail: "Price lists, schemes and claims.", synced: "1 h ago", records: "312 SKUs", mark: "R", color: "#1e40af" },
  { name: "Electrician loyalty", category: "Customers", status: "Connected", detail: "Points for 214 electricians on every counter bill.", synced: "20 min ago", records: "214 members", mark: "EL", color: "#b45309" },
  { name: "Razorpay UPI", category: "Accounts", status: "Available", detail: "UPI links on every dealer bill.", synced: "—", records: "—", mark: "U", color: "#2563eb" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "electricals-distributor",
  company: "Jyoti Electricals",
  brand: "Jyoti",
  city: "Lucknow",
  state: "UP",
  icon: Zap,
  tagline: "5 brands · 260 dealers and contractors · 214 electricians · 1 godown at Talkatora",
  owner: { name: "Alok Agarwal", first: "Alok", initials: "AA", role: "Owner" },
  theme: {
    variant: "atelier",
    paper: "#f7f6f1",
    panel: "#ffffff",
    sunk: "#efede4",
    ink: "#151b33",
    mute: "#5f6580",
    line: "#e3e1d6",
    accent: "#1e40af",
    accentInk: "#ffffff",
    soft: "#e6ebfa",
    ok: "#1f8a5b",
    warn: "#c77c02",
    late: "#c0392b",
    info: "#0e7490",
    heading: "display",
  },
  brief:
    "13 days left in the quarter. Suryadeep is ₹8.6 L short of slab 2, which pays ₹68,600 more. Sparsh is ₹70k short of slab 1, and below it nothing is paid. ₹9.9 L of dues is over 60 days.",
  agenda: [
    { at: 9.5, title: "Godown huddle", detail: "11 orders, 2 on credit hold", count: 11, tone: "accent", module: "orders" },
    { at: 11, title: "Credit holds", detail: "Shukla and Gupta Hardware", count: 2, tone: "late", module: "dues" },
    { at: 12, title: "Suryadeep slab call", detail: "Rakesh Tiwari, ₹8.6 L to slab 2", tone: "warn", module: "slabs" },
    { at: 15, title: "Scheme claims", detail: "4 claims, ₹1.88 L", count: 4, tone: "info", module: "dues" },
    { at: 16, title: "Raksha PO", detail: "MCBs and plates running short", tone: "neutral", module: "stock" },
    { at: 18.5, title: "Day close", detail: "Counter cash, UPI and dispatches", tone: "ok", module: "orders" },
  ],
  activity: [
    { time: "11:42 AM", text: "Raksha Switchgear crossed slab 2 (₹25 L) with Saxena's DB order", tone: "ok" },
    { time: "11:15 AM", text: "Order Taker read Awadh's voice note into JE-7812, ₹1.86 L", tone: "info" },
    { time: "10:50 AM", text: "Credit Guard held Gupta Hardware JE-7821: 96 days overdue", tone: "late" },
    { time: "10:20 AM", text: "Saxena Builders promised a cheque for ₹7.24 L on 22 Dec", tone: "ok" },
    { time: "9:40 AM", text: "2.5 sqmm yellow down to 9 coils", tone: "warn" },
    { time: "9:05 AM", text: "Counter opened: 6 electricians waiting", tone: "neutral" },
  ],
  asks: [
    { q: "Which brand slabs can I still hit this quarter?", a: "Three are worth chasing in the 13 days left:\n\n• Suryadeep Wires: ₹71.4 L billed, slab 2 at ₹80 L. Gap ₹8.6 L. Crossing it moves the payout from 1% to 1.75% on everything, from ₹71,400 to ₹1.4 L: ₹68,600 more.\n• Sparsh Switches: ₹9.3 L, slab 1 at ₹10 L. Gap ₹70k. Below slab 1 nothing is paid, so this ₹70k earns ₹15,000. December pace lands ₹18k short.\n• Pavan Fans: ₹15.6 L, slab 2 at ₹22 L. Gap ₹6.4 L in winter; only worth it if Pandey pre-buys summer stock.\n\nUjjwal and Raksha already crossed slab 2 this month.", sources: ["Brand slab tracker", "Tally purchase register"] },
    { q: "Should I pre-buy ₹8.6 L of Suryadeep wire?", a: "Yes. At December's pace of ₹52k a day you land at ₹78.2 L, ₹1.8 L short, so the slab is lost without a push. ₹8.6 L of fast sizes clears in about 5 weeks once January picks up.\n\nThe extra slab payout is ₹68,600. Interest on ₹8.6 L for 45 days at 11% is about ₹11,700. Net gain about ₹56,900.\n\nBuy mostly 1.5 and 2.5 sqmm red and black, which move fastest. Do not add 6 sqmm.", sources: ["Slab tracker", "Coil stock", "Bank OD rate"] },
    { q: "Who owes me the most and for how long?", a: "₹25.4 L outstanding across 8 parties. ₹9.9 L of it is over 60 days:\n• Shukla Contractors ₹6.12 L, 74 days, over its ₹6 L limit\n• Gupta Hardware ₹2.38 L, 96 days, over its ₹2 L limit\n• Diwan Lights ₹1.42 L, 63 days, promised UPI after Christmas\n\nSaxena's ₹7.24 L cheque is promised for 22 Dec.", sources: ["Tally ledgers", "Credit Guard"] },
    { q: "What is running short in the godown?", a: "• 2.5 sqmm yellow: 9 coils, about 4 days\n• 1.5 sqmm blue and yellow: 28 and 31 coils\n• Raksha 32A MCB: 180 left against 210 a week\n• Sparsh 8-module plate: 96 left against 140 a week\n\nThe Suryadeep pre-buy covers the wire. The Raksha PO waiting for you covers the MCBs and RCCBs.", sources: ["Godown stock", "Sales last 4 weeks"] },
    { q: "Draft a scheme message for dealers", a: "Draft (not sent):\n\n“Namaste ji, Jyoti Electricals se. Suryadeep wire par December scheme: 20 coils ya zyada par 1.5% extra cash discount, 31 Dec tak. 1.5 aur 2.5 sqmm sab colours stock mein hain, same-day delivery Lucknow mein. Order isi number par bhej dijiye. — Vivek, Jyoti Electricals”", sources: ["Slab tracker", "Coil stock"] },
  ],
  run: {
    label: "Runs every 2 hours. You can also run it now.",
    title: "Quarter close check",
    steps: [
      { text: "Read Q3 billing for 5 brands from Tally", result: "₹1.39 Cr billed since 1 Oct" },
      { text: "Compare each brand against its slabs", result: "2 slabs crossed, 2 within reach, 1 out of reach" },
      { text: "Project the last 13 days at current run rate", result: "Suryadeep lands at ₹78.2 L, Sparsh at ₹9.8 L, both short" },
      { text: "Find dealers who can take extra stock", result: "4 parties with room on credit and a usual order" },
      { text: "Check credit limits before pushing stock", result: "Shukla and Gupta excluded, both over limit" },
    ],
    outcome: "Pre-buy ₹8.6 L of Suryadeep now to lock slab 2 (₹68,600 more) and push ₹70k of Sparsh plates through Awadh and the electrician club to unlock slab 1 (₹15,000). Leave Pavan for the summer pre-buy in February.",
    actions: ["Raise Suryadeep pre-buy PO", "Send dealer scheme on WhatsApp", "Push Sparsh to electrician club", "Hold Shukla until cheque clears"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function ElectricalsDistributorDesk() {
  const [brands, setBrands] = React.useState(seedBrands);
  const [orders, setOrders] = React.useState(seedOrders);
  const reachable = brands.filter((b) => {
    const s = slabState(b);
    return s.next && s.gap <= s.next.at * 0.15;
  }).length;

  const modules: DeskModule[] = [
    {
      id: "slabs",
      label: "Brand slabs",
      count: reachable,
      title: "Brand slab tracker",
      blurb: "Every brand's quarter target as a ladder of slabs: where you stand, the gap, and what crossing it pays",
      icon: Target,
      notes: ["Each track is a brand. Notches are slabs, the solid bar is billed so far, the faint bar is where the run rate lands by 31 Dec.", "Most brands pay the slab rate on the whole quarter, so crossing one slab lifts the payout on everything already billed.", "Click a brand to see who can close the gap and to raise a pre-buy."],
      render: () => <SlabHome brands={brands} setBrands={setBrands} />,
    },
    { id: "orders", label: "Orders", count: orders.filter((o) => o.status !== "Dispatched").length, title: "Dealer and electrician orders", blurb: "WhatsApp, counter, salesman and phone orders from packing to dispatch", icon: ShoppingCart, render: () => <OrdersTab orders={orders} setOrders={setOrders} /> },
    { id: "stock", label: "Godown", count: 4, title: "Godown stock", blurb: "Wire coils by size and colour, switchgear and what to reorder", icon: Boxes, render: () => <StockTab /> },
    { id: "dues", label: "Dues & claims", count: dues.filter((d) => d.days > 60).length, title: "Dues and scheme claims", blurb: "Who owes what and for how long, and what the brands owe you", icon: Receipt, render: () => <DuesTab /> },
    { id: "team", label: "People", title: "People", blurb: "Sales, godown, counter and accounts", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents watching slabs, orders, credit and claims", icon: Timer, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "Tally, WhatsApp, brand portals and the electrician loyalty app", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ============================================================
   Signature: brand slab tracker
   ============================================================ */

function SlabHome({ brands, setBrands }: { brands: Brand[]; setBrands: React.Dispatch<React.SetStateAction<Brand[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [preBuy, setPreBuy] = React.useState<Brand | null>(null);
  const brand = brands.find((b) => b.id === open) ?? null;
  const counter = useDrift(184600, 900, 2600);
  const billed = brands.reduce((a, b) => a + b.achieved, 0);
  const payoutNow = brands.reduce((a, b) => a + slabState(b).payoutNow, 0);
  const reachable = brands.filter((b) => {
    const s = slabState(b);
    return s.next && s.gap <= s.next.at * 0.15;
  }).length;
  const upside = brands.reduce((a, b) => {
    const s = slabState(b);
    return a + (s.next && s.gap <= s.next.at * 0.15 ? s.payoutNext - s.payoutNow : 0);
  }, 0);

  function addBilling(id: string, amount: number, note: string) {
    const before = brands.find((b) => b.id === id);
    if (!before) return;
    const crossedBefore = slabState(before).reached?.at ?? 0;
    const after = { ...before, achieved: before.achieved + amount };
    const crossedAfter = slabState(after).reached?.at ?? 0;
    setBrands((cur) => cur.map((b) => (b.id === id ? after : b)));
    if (crossedAfter > crossedBefore) {
      toast.success(`${before.name} crossed the ${inr(crossedAfter, { compact: true })} slab`, { description: `Payout now ${inr(slabState(after).payoutNow)} for the quarter` });
      desk.log(`${before.name} crossed the ${inr(crossedAfter, { compact: true })} slab`, "ok");
    } else {
      toast.success(`${inr(amount, { compact: true })} added to ${before.name}`, { description: note });
      desk.log(`${inr(amount, { compact: true })} billing added to ${before.name}`);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Billed this quarter" value={inr(billed, { compact: true })} delta="+14%" hint="vs Q3 last year" icon={IndianRupee} trend={[0.9, 1.0, 1.05, 1.12, 1.2, 1.3, billed / 1e7]} />
        <Stat label="Slab payout locked" value={inr(payoutNow, { compact: true })} hint="as credit notes in Jan" icon={Award} tone="ok" />
        <Stat label="Within reach" value={inr(upside, { compact: true })} hint={`more if ${reachable} slabs are crossed`} icon={Target} tone="warn" />
        <Stat label="Counter + UPI today" value={inr(counter)} delta="+9%" hint="42 electrician bills" icon={Zap} trend={[40, 66, 90, 120, 150, 170, counter / 1000]} />
      </div>

      <Panel live title="Brand slab tracker" sub={`Q3 Oct–Dec · ${DAYS_LEFT} days left · solid = billed, faint = where December's pace lands`} action={<Pill tone="warn" mono>{DAYS_LEFT} days left</Pill>}>
        <div className="space-y-3">
          {brands.map((b, i) => (
            <SlabTrack key={b.id} brand={b} delay={i * 60} onOpen={() => setOpen(b.id)} />
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-[12px] text-d-mute">
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-5 rounded-full bg-d-accent" /> billed</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-5 rounded-full bg-d-accent opacity-25" /> run-rate by 31 Dec</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-[3px] rounded-full bg-d-ink" /> slab, with payout %</span>
        </div>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Panel icon={Send} title="Gap closers" sub="Who can take extra stock this fortnight without breaking their credit limit">
          <ul className="divide-y divide-d-line">
            {brands
              .filter((b) => slabState(b).next && slabState(b).gap <= slabState(b).next!.at * 0.15)
              .flatMap((b) => b.pushTo.slice(0, 2).map((p) => ({ b, p })))
              .map(({ b, p }) => (
                <li key={`${b.id}-${p.party}`} className="flex flex-wrap items-center gap-3 py-2.5">
                  <span className="h-8 w-1.5 rounded-full" style={{ background: b.color }} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-medium">{p.party}</p>
                    <p className="text-[12px] text-d-mute">{p.kind} · usually takes {inr(p.usual, { compact: true })} of {b.name}</p>
                  </div>
                  <Btn size="sm" icon={MessageCircle} onClick={() => { toast.success(`Scheme sent to ${p.party}`, { description: `${b.name} December offer on WhatsApp` }); desk.log(`${b.name} scheme sent to ${p.party}`); }}>
                    Offer
                  </Btn>
                  <Btn size="sm" variant="soft" icon={Plus} onClick={() => addBilling(b.id, p.usual, `Order booked for ${p.party}`)}>
                    Book
                  </Btn>
                </li>
              ))}
          </ul>
        </Panel>
        <Panel title="Payout now vs at next slab" sub="What each brand pays today and if the next slab is crossed">
          <Bars
            height={190}
            format={(v) => `₹${v}k`}
            data={brands.map((b) => {
              const s = slabState(b);
              return { label: b.name.split(" ")[0], value: Math.round(s.payoutNext / 1000), note: `Now ${inr(s.payoutNow)} · next ${inr(s.payoutNext)}`, stack: [{ name: "Locked", value: Math.round(s.payoutNow / 1000), tone: "ok" as Tone }, { name: "If crossed", value: Math.max(0, Math.round((s.payoutNext - s.payoutNow) / 1000)), tone: "warn" as Tone }] };
            })}
          />
        </Panel>
      </div>

      <Sheet
        open={!!brand}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={brand ? `${brand.line}` : ""}
        title={brand?.name ?? ""}
        sub={brand ? brand.scheme : ""}
        footer={
          brand && (
            <>
              <Btn icon={MessageCircle} onClick={() => { toast.success("Scheme sent to 31 electricians and 12 dealers", { description: brand.name }); desk.log(`${brand.name} scheme pushed on WhatsApp to 43 parties`); }}>
                Push scheme
              </Btn>
              <Btn icon={Send} onClick={() => { toast.success(`Call logged with ${brand.manager.split(" (")[0]}`, { description: "Asked for 7 more days on the slab" }); desk.log(`Asked ${brand.name} for a slab extension`); }}>
                Ask for extension
              </Btn>
              <Btn variant="solid" icon={ShoppingCart} disabled={!slabState(brand).next} onClick={() => setPreBuy(brand)}>
                Pre-buy to slab
              </Btn>
            </>
          )
        }
      >
        {brand && <BrandDetail brand={brand} />}
      </Sheet>
      <PreBuyModal brand={preBuy} onClose={() => setPreBuy(null)} onBuy={(id, amt) => { addBilling(id, amt, "Pre-buy PO raised in Tally"); setPreBuy(null); setOpen(null); }} />
    </div>
  );
}

function SlabTrack({ brand, delay, onOpen }: { brand: Brand; delay: number; onOpen: () => void }) {
  const s = slabState(brand);
  const top = brand.slabs[brand.slabs.length - 1].at * 1.08;
  const pct = (v: number) => `${Math.min(100, (v / top) * 100)}%`;
  const done = !s.next;
  const close = s.next && s.gap <= s.next.at * 0.15;
  return (
    <button type="button" onClick={onOpen} className="desk-rise group block w-full rounded-[14px] border border-d-line bg-d-panel p-4 text-left transition-colors hover:bg-d-sunk/60" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="flex items-center gap-2 text-[14.5px] font-semibold">
          <span className="h-3 w-3 rounded-[4px]" style={{ background: brand.color }} />
          {brand.name}
          <span className="text-[12px] font-normal text-d-mute">{brand.line}</span>
        </p>
        <p className="flex items-center gap-2 text-[12.5px]">
          <span className="tnum font-mono font-semibold">{inr(brand.achieved, { compact: true })}</span>
          {done ? <Pill tone="ok">Top slab</Pill> : close ? <Pill tone="warn">{inr(s.gap, { compact: true })} to next</Pill> : <Pill>{inr(s.gap, { compact: true })} to next</Pill>}
        </p>
      </div>
      <div className="relative mt-6 h-4 rounded-full bg-d-sunk">
        <div className="absolute inset-y-0 left-0 rounded-full opacity-25" style={{ width: pct(s.projected), background: brand.color }} />
        <div className="desk-growx absolute inset-y-0 left-0 rounded-full" style={{ width: pct(brand.achieved), background: brand.color, animationDelay: `${delay}ms` }} />
        {brand.slabs.map((sl) => {
          const hit = brand.achieved >= sl.at;
          return (
            <span key={sl.at} className="absolute -top-5 bottom-[-4px] flex -translate-x-1/2 flex-col items-center" style={{ left: pct(sl.at) }}>
              <span className={`whitespace-nowrap rounded-full px-1.5 font-mono text-[10.5px] font-semibold ${hit ? "bg-d-ok text-white" : "bg-d-panel text-d-ink ring-1 ring-d-line"}`}>{sl.rate}%</span>
              <span className="mt-0.5 w-[3px] flex-1 rounded-full bg-d-ink" />
            </span>
          );
        })}
      </div>
      <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11.5px] text-d-mute">
        <span>
          Payout now <b className="text-d-ink">{inr(s.payoutNow)}</b>
          {s.next && <> · at next slab <b className="text-d-ink">{inr(s.payoutNext)}</b></>}
        </span>
        {s.next && (
          <span>
            Need {inr(s.needPerDay, { compact: true })}/day · December pace {inr(s.runRate, { compact: true })}/day
          </span>
        )}
      </div>
    </button>
  );
}

function BrandDetail({ brand }: { brand: Brand }) {
  const s = slabState(brand);
  return (
    <div className="space-y-5">
      <KV
        items={[
          { k: "Billed this quarter", v: inr(brand.achieved) },
          { k: "Current slab", v: s.reached ? `${inr(s.reached.at, { compact: true })} at ${s.reached.rate}%` : "None yet" },
          { k: "Gap to next slab", v: s.next ? inr(s.gap) : "Top slab reached" },
          { k: "Extra payout if crossed", v: s.next ? <span className="text-d-ok">{inr(s.payoutNext - s.payoutNow)}</span> : "—" },
          { k: "Needed per day", v: s.next ? inr(s.needPerDay) : "—" },
          { k: "December pace per day", v: inr(s.runRate) },
        ]}
      />
      <div>
        <p className="mb-2 text-[12px] font-medium text-d-mute">Run-rate landing on 31 Dec</p>
        <Meter value={s.projected} max={brand.slabs[brand.slabs.length - 1].at} tone={s.next && s.projected >= s.next.at ? "ok" : "warn"} height={8} />
        <p className="mt-1.5 text-[12.5px]">
          Lands at <b>{inr(s.projected, { compact: true })}</b>
          {s.next ? (s.projected >= s.next.at ? ", past the next slab on its own." : `, short of ${inr(s.next.at, { compact: true })} by ${inr(s.next.at - s.projected, { compact: true })}.`) : "."}
        </p>
      </div>
      <div>
        <p className="mb-2 text-[12px] font-medium text-d-mute">Who can close the gap</p>
        <HBars format={(v) => inr(v, { compact: true })} data={brand.pushTo.map((p) => ({ label: p.party, value: p.usual, sub: p.kind, tone: "accent" as Tone }))} />
      </div>
      <p className="rounded-[12px] bg-d-soft p-3 text-[12.5px] leading-relaxed">
        Brand contact: <b>{brand.manager}</b>. Slab payout is calculated on total quarter billing and comes as a credit note against January purchases.
      </p>
    </div>
  );
}

function PreBuyModal({ brand, onClose, onBuy }: { brand: Brand | null; onClose: () => void; onBuy: (id: string, amount: number) => void }) {
  const s = brand ? slabState(brand) : null;
  const [amount, setAmount] = React.useState("");
  const value = Number(amount) || Math.ceil((s?.gap ?? 0) / 10000) * 10000;
  return (
    <Modal open={!!brand} onOpenChange={(o) => { if (!o) { onClose(); setAmount(""); } }} title={`Pre-buy ${brand?.name ?? ""}`} sub="Raises a PO in Tally and sends it to the brand's ASM on WhatsApp">
      {brand && s && (
        <div className="space-y-4">
          <Field label="PO value (₹)">
            <input className={inputClass} inputMode="numeric" placeholder={String(Math.ceil(s.gap / 10000) * 10000)} value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} />
          </Field>
          <KV items={[{ k: "Gap to slab", v: inr(s.gap) }, { k: "Extra payout", v: inr(s.payoutNext - s.payoutNow) }, { k: "Interest, 45 days at 11%", v: inr(value * 0.11 * (45 / 365)) }, { k: "Net gain", v: inr(s.payoutNext - s.payoutNow - value * 0.11 * (45 / 365)) }]} />
          <div className="flex justify-end gap-2">
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn variant="solid" icon={PackageCheck} onClick={() => { onBuy(brand.id, value); setAmount(""); }}>
              Raise PO for {inr(value, { compact: true })}
            </Btn>
          </div>
        </div>
      )}
    </Modal>
  );
}

/* ============================================================
   Orders
   ============================================================ */

function OrdersTab({ orders, setOrders }: { orders: Order[]; setOrders: React.Dispatch<React.SetStateAction<Order[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<Order | null>(null);
  const flow: OrderStatus[] = ["New", "Packing", "Ready", "Dispatched"];
  const live = orders.filter((o) => o.status !== "Dispatched");

  function move(no: string, status: OrderStatus) {
    setOrders((cur) => cur.map((o) => (o.no === no ? { ...o, status } : o)));
    setOpen((o) => (o && o.no === no ? { ...o, status } : o));
    toast.success(`${no} → ${status}`);
    desk.log(`${no} moved to ${status}`, status === "Dispatched" ? "ok" : undefined);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Open orders" value={live.length} hint={inr(live.reduce((a, o) => a + o.value, 0), { compact: true })} icon={ClipboardList} />
        <Stat label="From WhatsApp" value={orders.filter((o) => o.via === "WhatsApp").length} hint="read by Order Taker" icon={MessageCircle} tone="info" />
        <Stat label="On credit hold" value={orders.filter((o) => o.status === "Credit hold").length} hint="over limit or 90+ days" icon={AlertTriangle} tone="late" />
        <Stat label="Dispatched today" value={orders.filter((o) => o.status === "Dispatched").length} hint="2 tempos, 1 e-rickshaw" icon={Truck} tone="ok" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <Panel title="Orders" sub="Click a row to move it along, bill it or release a hold">
          <DataTable
            rows={orders}
            rowKey={(o) => o.no}
            search={(o) => `${o.no} ${o.party} ${o.items}`}
            searchPlaceholder="Search order, party or item"
            filter={{ get: (o) => o.status, options: ["New", "Packing", "Ready", "Dispatched", "Credit hold"] }}
            onRow={setOpen}
            bulk={[{ label: "Mark dispatched", run: (keys) => { setOrders((cur) => cur.map((o) => (keys.includes(o.no) && o.status === "Ready" ? { ...o, status: "Dispatched" } : o))); toast.success(`Ready orders in ${keys.length} picked marked dispatched`); desk.log(`${keys.length} orders dispatched`, "ok"); } }]}
            columns={[
              { key: "no", label: "Order", render: (o) => <span className="font-mono text-[12.5px] font-medium">{o.no}</span>, sort: (o) => o.no },
              { key: "party", label: "Party", render: (o) => <span className="font-medium">{o.party}</span>, sort: (o) => o.party },
              { key: "kind", label: "Type", render: (o) => <span className="text-d-mute">{o.kind}</span>, wide: true },
              { key: "via", label: "Via", render: (o) => <span className="text-d-mute">{o.via}</span>, wide: true },
              { key: "val", label: "Value", align: "right", render: (o) => <span className="tnum font-mono">{inr(o.value)}</span>, sort: (o) => o.value },
              { key: "st", label: "Status", render: (o) => <Pill tone={orderTone[o.status]}>{o.status}</Pill> },
            ]}
          />
        </Panel>
        <Panel title="Where orders come from" sub="This week, by value">
          <HBars
            format={(v) => inr(v, { compact: true })}
            data={(["Dealer", "Builder", "Contractor", "Retailer", "Electrician"] as const).map((k) => ({ label: k, value: orders.filter((o) => o.kind === k).reduce((a, o) => a + o.value, 0) * 4.2 }))}
          />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.no} · via ${open.via}` : ""}
        title={open?.party ?? ""}
        sub={open ? `${open.kind} · salesman ${open.salesman}` : ""}
        footer={
          open && (
            <>
              <Btn icon={Send} onClick={() => { toast.success("Bill sent on WhatsApp with UPI link", { description: open.party }); desk.log(`Bill for ${open.no} sent to ${open.party}`); }}>
                Send bill
              </Btn>
              {open.status === "Credit hold" ? (
                <Btn variant="solid" onClick={() => move(open.no, "Packing")}>Release hold</Btn>
              ) : open.status !== "Dispatched" ? (
                <Btn variant="solid" icon={Truck} onClick={() => move(open.no, flow[flow.indexOf(open.status) + 1])}>
                  Move to {flow[flow.indexOf(open.status) + 1]}
                </Btn>
              ) : null}
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Value", v: inr(open.value) }, { k: "Status", v: <Pill tone={orderTone[open.status]}>{open.status}</Pill> }, { k: "Brand", v: seedBrands.find((b) => b.id === open.brand)?.name }, { k: "Counts towards slab", v: "Yes, on billing" }]} />
            <div>
              <p className="mb-1 text-[12px] font-medium text-d-mute">Items</p>
              <p className="rounded-[12px] border border-d-line p-3 text-[13.5px]">{open.items}</p>
            </div>
            {open.status === "Credit hold" && (
              <p className="rounded-[12px] bg-[color-mix(in_oklab,var(--d-late)_10%,transparent)] p-3 text-[12.5px] leading-relaxed text-d-late">
                Held by Credit Guard: {dues.find((d) => open.party.startsWith(d.party.split(",")[0]))?.days ?? 0} days overdue or over limit. Release only if a payment is coming today.
              </p>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ============================================================
   Godown stock
   ============================================================ */

function StockTab() {
  const desk = useDesk();
  const skus = seedSkus;
  const [ordered, setOrdered] = React.useState<Set<string>>(new Set());
  const [view, setView] = React.useState<"Coils" | "Metres">("Coils");
  const totalCoils = coilStock.flat().reduce((a, v) => a + v, 0);
  const low = coilStock.flatMap((row, r) => row.map((v, c) => ({ v, label: `${SIZES[r]} sqmm ${COLOURS[c].toLowerCase()}` }))).filter((x) => x.v < 10);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Wire coils in godown" value={totalCoils.toLocaleString("en-IN")} hint="90 m each" icon={Cable} />
        <Stat label="Stock value" value="₹1.12 Cr" hint="at landed cost" icon={IndianRupee} />
        <Stat label="Low on coils" value={low.length} hint="under 10 coils" icon={AlertTriangle} tone="warn" />
        <Stat label="Days of stock, wire" value="31" delta="-4" deltaGood={false} hint="target 30–40" icon={CalendarClock} />
      </div>
      <Panel
        title="Wire coils by size and colour"
        sub="Suryadeep FR house wire. Click a cell to count or reorder it."
        action={<Segmented size="sm" options={["Coils", "Metres"] as const} value={view} onChange={setView} />}
      >
        <HeatGrid
          rows={SIZES.map((s) => `${s} sqmm`)}
          cols={COLOURS}
          values={coilStock.map((row) => row.map((v) => (view === "Coils" ? v : v * 90)))}
          format={(v) => (view === "Coils" ? String(v) : `${(v / 1000).toFixed(1)}k`)}
          onCell={(r, c) => {
            const v = coilStock[r][c];
            toast(`${SIZES[r]} sqmm ${COLOURS[c]}: ${v} coils`, { description: v < 10 ? "Added to the Suryadeep pre-buy list" : "Enough for about " + Math.round(v / 3) + " days" });
            if (v < 10) desk.log(`${SIZES[r]} sqmm ${COLOURS[c].toLowerCase()} added to the pre-buy list`, "warn");
          }}
        />
      </Panel>
      <Panel icon={Boxes} title="Switchgear, fans and lighting" sub="Weeks of cover against the last 4 weeks of sales">
        <ul className="divide-y divide-d-line">
          {skus.map((s) => {
            const weeks = s.stock / s.perWeek;
            const tone: Tone = weeks < 1 ? "late" : weeks < 2 ? "warn" : "ok";
            return (
              <li key={s.code} className="flex flex-wrap items-center gap-4 py-3">
                <div className="min-w-[200px] flex-1">
                  <p className="text-[13.5px] font-medium">{s.name}</p>
                  <p className="font-mono text-[11.5px] text-d-mute">{s.code} · {s.brand}</p>
                </div>
                <div className="w-40">
                  <Meter value={Math.min(weeks, 4)} max={4} tone={tone} />
                  <p className="mt-1 text-[11.5px] text-d-mute">{s.stock.toLocaleString("en-IN")} left · {weeks.toFixed(1)} weeks</p>
                </div>
                {s.reorder > 0 ? (
                  ordered.has(s.code) ? (
                    <Pill tone="ok">PO raised</Pill>
                  ) : (
                    <Btn size="sm" variant="soft" icon={ShoppingCart} onClick={() => { setOrdered((o) => new Set(o).add(s.code)); toast.success(`PO for ${s.reorder} × ${s.name}`, { description: inr(s.reorder * s.cost) + " · sent to " + s.brand }); desk.log(`PO raised: ${s.reorder} × ${s.name}`); }}>
                      Reorder {s.reorder}
                    </Btn>
                  )
                ) : (
                  <span className="text-[12px] text-d-mute">No reorder</span>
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
   Dues & scheme claims
   ============================================================ */

function DuesTab() {
  const desk = useDesk();
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  const [open, setOpen] = React.useState<Due | null>(null);
  const total = dues.reduce((a, d) => a + d.amount, 0);
  const bucket = (d: number) => (d <= 30 ? "0–30 days" : d <= 60 ? "31–60 days" : d <= 90 ? "61–90 days" : "90+ days");
  const buckets = ["0–30 days", "31–60 days", "61–90 days", "90+ days"].map((label, i) => ({ label, value: dues.filter((d) => bucket(d.days) === label).reduce((a, d) => a + d.amount, 0), tone: (["ok", "info", "warn", "late"] as const)[i] }));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Outstanding" value={inr(total, { compact: true })} delta="+6%" deltaGood={false} hint="vs last month" icon={IndianRupee} tone="warn" />
        <Stat label="Over 60 days" value={inr(dues.filter((d) => d.days > 60).reduce((a, d) => a + d.amount, 0), { compact: true })} hint="3 parties" icon={AlertTriangle} tone="late" />
        <Stat label="Over credit limit" value={dues.filter((d) => d.amount > d.limit).length} hint="orders held" icon={Receipt} tone="late" />
        <Stat label="Brands owe you" value="₹1.88 L" hint="4 scheme claims" icon={Award} tone="ok" />
      </div>
      <Panel title="Ageing" sub="From Tally party ledgers">
        <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <Panel title="Party dues" sub="Click a party for the reminder; select rows to remind in one go">
          <DataTable
            rows={dues}
            rowKey={(d) => d.party}
            search={(d) => d.party}
            searchPlaceholder="Search party"
            onRow={setOpen}
            dense
            bulk={[{ label: "Send WhatsApp reminders", run: (keys) => { setSent((s) => new Set([...s, ...keys])); toast.success(`${keys.length} reminders sent`); desk.log(`${keys.length} dues reminders sent`); } }]}
            columns={[
              { key: "p", label: "Party", render: (d) => <span className="font-medium">{d.party}</span>, sort: (d) => d.party },
              { key: "a", label: "Due", align: "right", render: (d) => <span className="tnum font-mono" style={{ color: d.amount > d.limit ? "var(--d-late)" : undefined }}>{inr(d.amount, { compact: true })}</span>, sort: (d) => d.amount },
              { key: "d", label: "Days", align: "right", render: (d) => <span className="tnum font-mono">{d.days}</span>, sort: (d) => d.days },
              { key: "s", label: "Promise", render: (d) => (sent.has(d.party) ? <Pill tone="info">Reminded</Pill> : d.promise ? <Pill tone="ok">{d.promise}</Pill> : <span className="text-d-mute">—</span>) },
            ]}
          />
        </Panel>
        <Panel icon={Award} title="Scheme claims from brands" sub="Filed by Scheme Clerk. Approve to send to the brand portal.">
          <ApprovalQueue items={schemeClaims} approveLabel="File" onDecide={(id, d) => d && desk.log(`Scheme claim ${schemeClaims.find((c) => c.id === id)?.meta} ${d === "approved" ? "filed" : "held"}`)} />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow="Dues reminder"
        title={open?.party ?? ""}
        sub={open ? `${inr(open.amount)} · ${open.days} days · limit ${inr(open.limit, { compact: true })}` : ""}
        footer={
          open && (
            <>
              <Btn onClick={() => { toast.success("Orders blocked until paid", { description: open.party }); desk.log(`Credit blocked for ${open.party}`, "late"); setOpen(null); }}>
                Block credit
              </Btn>
              <Btn variant="solid" icon={MessageCircle} onClick={() => { setSent((s) => new Set(s).add(open.party)); toast.success("Reminder sent on WhatsApp", { description: open.phone }); desk.log(`Reminder sent to ${open.party}`); setOpen(null); }}>
                Send on WhatsApp
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <div className="rounded-[14px] bg-[#e7f6e9] p-4 text-[13.5px] leading-relaxed text-[#1d3b22]">
              Namaste ji, Jyoti Electricals se. Aapka {inr(open.amount)} ka balance {open.days} din se baaki hai. UPI aur bank details neeche hain. Payment hote hi naya maal same day bhej denge. Dhanyavaad. — Pooja, Accounts
            </div>
            <Meter value={open.amount} max={open.limit} tone={open.amount > open.limit ? "late" : "accent"} />
            <p className="text-[12.5px] text-d-mute">
              {Math.round((open.amount / open.limit) * 100)}% of the credit limit used.
            </p>
          </div>
        )}
      </Sheet>
    </div>
  );
}
