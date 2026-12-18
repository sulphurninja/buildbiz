"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Bot,
  BookOpenCheck,
  CalendarDays,
  CheckCheck,
  FileSearch,
  FileWarning,
  FolderClock,
  IndianRupee,
  Landmark,
  MessageCircle,
  Plug,
  Receipt,
  Scale,
  Send,
  UserRoundCheck,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, HBars } from "../charts";
import { AgingBar, Board, Countdown, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, Field, inputClass, inr, KV, Panel, Pill, Segmented, Sheet, Stat, toneVar } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Mehta Agarwal & Associates, Kolkata. Fictional CA firm.
   Today = Friday 18 Dec. Grid shows the next statutory dates.
   ============================================================ */

type Cell = "F" | "R" | "P" | "D" | "L" | "O" | "-";
const CELL: Record<Exclude<Cell, "-">, { label: string; tone: Tone }> = {
  F: { label: "Filed", tone: "ok" },
  R: { label: "Ready for partner", tone: "info" },
  P: { label: "In preparation", tone: "accent" },
  D: { label: "Docs pending", tone: "warn" },
  L: { label: "Late", tone: "late" },
  O: { label: "Not yet due", tone: "neutral" },
};

const DUES = [
  { id: "gstr1", short: "GSTR-1 Nov", date: "11 Dec", days: -7, law: "GST", penalty: "₹50/day late fee" },
  { id: "adv", short: "Advance tax Q3", date: "15 Dec", days: -3, law: "Income tax", penalty: "Interest u/s 234C" },
  { id: "gstr3b", short: "GSTR-3B Nov", date: "20 Dec", days: 2, law: "GST", penalty: "₹50/day + 18% interest" },
  { id: "gstr9", short: "GSTR-9 / 9C", date: "31 Dec", days: 13, law: "GST", penalty: "₹200/day late fee" },
  { id: "itr", short: "Belated ITR", date: "31 Dec", days: 13, law: "Income tax", penalty: "₹5,000 fee, last chance" },
  { id: "tds", short: "TDS deposit Dec", date: "7 Jan", days: 20, law: "TDS", penalty: "1.5% a month" },
  { id: "tdsq3", short: "TDS return Q3", date: "31 Jan", days: 44, law: "TDS", penalty: "₹200/day u/s 234E" },
] as const;

type Client = { id: string; name: string; area: string; type: string; article: string; grid: Cell[]; fee: number; contact: string };
const g = (s: string) => s.split(" ") as Cell[];

const SEED_CLIENTS: Client[] = [
  { id: "C01", name: "Jalan Textiles Pvt Ltd", area: "Burrabazar", type: "Company · audit", article: "Sayantani", grid: g("F F R P - O O"), fee: 240000, contact: "Pawan Jalan" },
  { id: "C02", name: "Ghosh & Sons Sweets", area: "Bhowanipore", type: "Partnership", article: "Arijit", grid: g("F F D - - O O"), fee: 60000, contact: "Tapas Ghosh" },
  { id: "C03", name: "Sarkar Pharma Distributors", area: "Bowbazar", type: "Proprietorship · audit", article: "Moumita", grid: g("F F P D - O O"), fee: 96000, contact: "Debjit Sarkar" },
  { id: "C04", name: "Hooghly Jute Agency", area: "Strand Road", type: "Partnership · audit", article: "Rohan", grid: g("L F D D - O O"), fee: 84000, contact: "Ashok Bajoria" },
  { id: "C05", name: "Dr. Anindita Roy", area: "Salt Lake", type: "Individual · professional", article: "Arijit", grid: g("- F - - D - -"), fee: 25000, contact: "Dr. Anindita Roy" },
  { id: "C06", name: "Bengal Tea Traders LLP", area: "Brabourne Road", type: "LLP · audit", article: "Sayantani", grid: g("F L R R - O O"), fee: 132000, contact: "Rahul Kanoria" },
  { id: "C07", name: "Kankaria Steel Pvt Ltd", area: "Howrah", type: "Company · audit", article: "Tanmoy", grid: g("F F F P - P O"), fee: 310000, contact: "Vinod Kankaria" },
  { id: "C08", name: "Saha Electricals", area: "Chandni Chowk", type: "Proprietorship", article: "Rohan", grid: g("F - D - P O -"), fee: 36000, contact: "Gopal Saha" },
  { id: "C09", name: "Salt Lake Software Solutions Pvt Ltd", area: "Sector V", type: "Company · audit", article: "Tanmoy", grid: g("F F R F - P O"), fee: 280000, contact: "Sreya Mukherjee" },
  { id: "C10", name: "Mitra Builders", area: "New Town", type: "Partnership · audit", article: "Moumita", grid: g("F F D D - O O"), fee: 150000, contact: "Sandip Mitra" },
  { id: "C11", name: "Bagree Logistics Pvt Ltd", area: "Kidderpore", type: "Company · audit", article: "Priyanka", grid: g("F F P R - O O"), fee: 190000, contact: "Manish Bagree" },
  { id: "C12", name: "Chatterjee Diagnostic Centre", area: "Gariahat", type: "Partnership", article: "Priyanka", grid: g("L F D - - O O"), fee: 72000, contact: "Dr. Sourav Chatterjee" },
];

const DOCS_NEEDED: Record<string, string> = {
  gstr1: "Sales register for November",
  adv: "Estimated income for Q3 and bank statements",
  gstr3b: "Purchase bills for November, to match with GSTR-2B",
  gstr9: "Stock statement and ITC register for FY 2025-26",
  itr: "Form 16A, capital gains statement and rent receipts",
  tds: "Vendor payments with PAN for December",
  tdsq3: "Salary sheet and vendor ledger for Oct–Dec",
};

type Chase = { id: string; client: string; doc: string; due: string; waiting: number; chased: number; via: "WhatsApp" | "Email" | "Call" };
const SEED_CHASES: Chase[] = [
  { id: "ch1", client: "Ghosh & Sons Sweets", doc: "Purchase bills Nov (milk, sugar, packaging)", due: "GSTR-3B · 20 Dec", waiting: 9, chased: 3, via: "WhatsApp" },
  { id: "ch2", client: "Hooghly Jute Agency", doc: "Sales register Nov + purchase bills", due: "GSTR-1 late · 3B 20 Dec", waiting: 14, chased: 5, via: "Call" },
  { id: "ch3", client: "Saha Electricals", doc: "Purchase bills Nov (12 suppliers)", due: "GSTR-3B · 20 Dec", waiting: 8, chased: 2, via: "WhatsApp" },
  { id: "ch4", client: "Mitra Builders", doc: "Work-contract bills and RA certificates", due: "GSTR-3B · 20 Dec", waiting: 11, chased: 4, via: "Email" },
  { id: "ch5", client: "Chatterjee Diagnostic Centre", doc: "Nov sales summary from lab software", due: "GSTR-1 late · 3B 20 Dec", waiting: 12, chased: 4, via: "WhatsApp" },
  { id: "ch6", client: "Sarkar Pharma Distributors", doc: "Closing stock FY 25-26 by batch", due: "GSTR-9 · 31 Dec", waiting: 6, chased: 1, via: "Email" },
  { id: "ch7", client: "Mitra Builders", doc: "ITC register FY 25-26", due: "GSTR-9 · 31 Dec", waiting: 6, chased: 1, via: "Email" },
  { id: "ch8", client: "Dr. Anindita Roy", doc: "Form 16A from 2 hospitals + MF capital gains", due: "Belated ITR · 31 Dec", waiting: 21, chased: 6, via: "WhatsApp" },
  { id: "ch9", client: "Hooghly Jute Agency", doc: "Stock statement FY 25-26", due: "GSTR-9 · 31 Dec", waiting: 5, chased: 1, via: "Email" },
];

type Notice = { id: string; client: string; kind: string; section: string; demand: number; due: string; stage: "received" | "drafting" | "review" | "replied"; owner: string };
const SEED_NOTICES: Notice[] = [
  { id: "N1", client: "Kankaria Steel Pvt Ltd", kind: "ITC mismatch, GSTR-3B vs 2B", section: "GST ASMT-10", demand: 418000, due: "24 Dec", stage: "drafting", owner: "CA Ritu Agarwal" },
  { id: "N2", client: "Dr. Anindita Roy", kind: "TDS credit not matching 26AS", section: "IT 143(1)(a)", demand: 62000, due: "29 Dec", stage: "received", owner: "Arijit" },
  { id: "N3", client: "Bagree Logistics Pvt Ltd", kind: "Excess ITC on RCM freight", section: "GST DRC-01A", demand: 186000, due: "31 Dec", stage: "review", owner: "CA Ritu Agarwal" },
  { id: "N4", client: "Jalan Textiles Pvt Ltd", kind: "High-value cash deposits FY 21-22", section: "IT 148A(b)", demand: 0, due: "5 Jan", stage: "drafting", owner: "CA Sunil Mehta" },
  { id: "N5", client: "Saha Electricals", kind: "Defective return, audit report missing", section: "IT 139(9)", demand: 0, due: "2 Jan", stage: "received", owner: "Rohan" },
  { id: "N6", client: "Bengal Tea Traders LLP", kind: "E-way bill vs GSTR-1 difference", section: "GST ASMT-10", demand: 94000, due: "12 Dec", stage: "replied", owner: "Sayantani" },
];

type Bill = { no: string; client: string; work: string; amount: number; days: number; promise?: string };
const BILLS: Bill[] = [
  { no: "MAA/25-26/412", client: "Kankaria Steel Pvt Ltd", work: "Tax audit + GST annual return", amount: 185000, days: 64, promise: "RTGS after 25 Dec" },
  { no: "MAA/25-26/398", client: "Hooghly Jute Agency", work: "Tax audit FY 24-25", amount: 84000, days: 92 },
  { no: "MAA/25-26/431", client: "Salt Lake Software Solutions Pvt Ltd", work: "Quarterly retainer Q3", amount: 70000, days: 18 },
  { no: "MAA/25-26/405", client: "Mitra Builders", work: "Tax audit + GST", amount: 110000, days: 78 },
  { no: "MAA/25-26/440", client: "Jalan Textiles Pvt Ltd", work: "148A reply (part)", amount: 50000, days: 6 },
  { no: "MAA/25-26/387", client: "Chatterjee Diagnostic Centre", work: "Accounts + ITR", amount: 48000, days: 104 },
  { no: "MAA/25-26/426", client: "Bagree Logistics Pvt Ltd", work: "Quarterly retainer Q3", amount: 47500, days: 33, promise: "UPI on Monday" },
  { no: "MAA/25-26/419", client: "Bengal Tea Traders LLP", work: "LLP audit + Form 8", amount: 96000, days: 49 },
  { no: "MAA/25-26/436", client: "Saha Electricals", work: "Monthly GST, Oct–Nov", amount: 6000, days: 12 },
];

const team: TeamMember[] = [
  { name: "CA Sunil Mehta", role: "Managing partner", status: "Busy", load: 93, focus: "Partner review on 5 returns, 148A reply for Jalan", tasks: [{ title: "Review 3 GSTR-3B before 20 Dec", due: "today" }, { title: "Jalan 148A draft", due: "Mon" }, { title: "Bank audit allotment call", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "1998" },
  { name: "CA Ritu Agarwal", role: "Partner, GST and notices", status: "Busy", load: 86, focus: "Kankaria ASMT-10 reply due 24 Dec", tasks: [{ title: "Kankaria reconciliation", due: "today" }, { title: "Bagree DRC-01A review", due: "Tue" }], week: [1, 1, 1, 1, 1, 0], since: "2007" },
  { name: "Sayantani Ghosh", role: "Article, final year", status: "On floor", load: 82, focus: "Jalan and Bengal Tea 3B", tasks: [{ title: "Jalan 3B to partner", due: "12:00", done: true }, { title: "Bengal Tea GSTR-9 workings", due: "Mon" }], week: [1, 1, 1, 1, 1, 1], since: "2024" },
  { name: "Arijit Banerjee", role: "Article", status: "On floor", load: 64, focus: "Dr. Roy's belated ITR, waiting on Form 16A", tasks: [{ title: "Chase Dr. Roy", due: "11:00" }, { title: "Ghosh & Sons purchase entry", due: "3:00" }], week: [1, 1, 0, 1, 1, 1], since: "2025" },
  { name: "Moumita Dey", role: "Article", status: "In field", load: 78, focus: "At Sarkar Pharma for stock verification", tasks: [{ title: "Stock count sheets", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2024" },
  { name: "Rohan Saha", role: "Article", status: "On leave", load: 20, focus: "CA Inter exam leave till 4 Jan", tasks: [{ title: "Hand over Hooghly Jute to Tanmoy", due: "done", done: true }], week: [1, 1, 0, 0, 0, 0], since: "2025" },
  { name: "Tanmoy Paul", role: "Semi-qualified assistant", status: "On floor", load: 88, focus: "Kankaria and Salt Lake Software TDS", tasks: [{ title: "Kankaria GSTR-9", due: "Tue" }, { title: "Hooghly Jute GSTR-1 (late)", due: "today" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Priyanka Jalan", role: "Article", status: "On floor", load: 71, focus: "Bagree 3B and Chatterjee GSTR-1", tasks: [{ title: "Bagree 3B to partner", due: "Sat" }], week: [1, 1, 1, 1, 1, 1], since: "2025" },
];

const agents: WorkforceAgent[] = [
  { name: "Doc Chaser", role: "Asks clients for missing papers before every due date", icon: FolderClock, status: "Running", runsToday: 12, hoursSaved: 7, accuracy: 95, last: "6 min ago", skills: ["WhatsApp", "Due-date calendar", "Google Drive"], schedule: "9 AM and 4 PM, more often near due dates", log: ["Chased 7 clients for Nov purchase bills", "Received 41 bills from Jalan Textiles", "Escalated Dr. Roy (21 days) to Arijit"] },
  { name: "2B Matcher", role: "Matches purchase bills with GSTR-2B before 3B is filed", icon: FileSearch, status: "Needs you", runsToday: 5, hoursSaved: 6, accuracy: 93, last: "25 min ago", skills: ["GSTR-2B", "Tally", "ITC rules"], schedule: "On every upload", inbox: [{ title: "Bagree: ₹62,400 ITC not in 2B", detail: "3 suppliers have not filed GSTR-1. Hold the credit or take it provisionally?" }], log: ["Jalan: 312 bills matched, 4 missing", "Kankaria: ₹4.18 L gap explained for ASMT-10", "Bengal Tea: clean match"] },
  { name: "Notice Reader", role: "Reads portal notices and drafts the first reply", icon: FileWarning, status: "Running", runsToday: 2, hoursSaved: 3, accuracy: 88, last: "1 h ago", skills: ["GST portal", "IT e-filing", "Case law"], schedule: "Twice a day", log: ["New 139(9) for Saha Electricals", "First draft for Kankaria ASMT-10", "Bengal Tea reply acknowledged"] },
  { name: "Fee Collector", role: "Sends fee reminders with the work done listed", icon: IndianRupee, status: "Idle", runsToday: 1, hoursSaved: 2, accuracy: 91, last: "this morning", skills: ["Tally", "UPI links", "WhatsApp"], schedule: "Mondays and Thursdays", log: ["Reminded 4 clients", "Logged Bagree promise: UPI Monday", "Flagged Chatterjee at 104 days"] },
];

const integrations: Integration[] = [
  { name: "GST portal", category: "Compliance", status: "Connected", detail: "Returns, 2B and notices for 142 GSTINs.", synced: "10 min ago", records: "142 GSTINs", mark: "GST", color: "#1e3a8a" },
  { name: "Income tax e-filing", category: "Compliance", status: "Connected", detail: "ITR status, 26AS, AIS and notices.", synced: "1 h ago", records: "186 PANs", mark: "IT", color: "#b45309" },
  { name: "TRACES", category: "Compliance", status: "Syncing", detail: "TDS returns, defaults and Form 16A.", synced: "running", records: "61 TANs", mark: "TR", color: "#475569" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Client books for 48 clients and our own fee ledger.", synced: "5 min ago", records: "48 companies", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Document chasers and fee reminders.", synced: "just now", records: "3,120 chats", mark: "W", color: "#1f9d55" },
  { name: "MCA21", category: "Compliance", status: "Error", detail: "DSC for Kankaria director expired. ROC filing paused.", synced: "3 days ago", records: "—", mark: "MCA", color: "#b42318" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "ca-firm",
  company: "Mehta Agarwal & Associates",
  brand: "Mehta Agarwal",
  city: "Kolkata",
  state: "WB",
  icon: Scale,
  tagline: "186 clients · 2 partners · 9 articles · Dalhousie, BBD Bagh",
  owner: { name: "CA Sunil Mehta", first: "Sunil", initials: "SM", role: "Managing partner" },
  theme: {
    variant: "ledger",
    paper: "#f5f3ec",
    panel: "#fbfaf6",
    sunk: "#ece8dc",
    ink: "#141b33",
    mute: "#5d6277",
    line: "#dfd9c9",
    accent: "#1e3a8a",
    accentInk: "#ffffff",
    soft: "#e4e8f4",
    ok: "#2f7d4f",
    warn: "#b7791f",
    late: "#b42318",
    info: "#a36207",
    heading: "serif",
  },
  pulse: [
    { label: "3B due in 2 days", value: "10 open", delta: "+3", good: false, trend: [4, 5, 6, 7, 8, 9, 10], tone: "warn", module: "grid" },
    { label: "Docs pending", value: "9", delta: "-2", trend: [14, 13, 12, 12, 11, 11, 9], module: "chase" },
    { label: "Notices open", value: "5", delta: "+1", good: false, trend: [3, 3, 4, 4, 4, 4, 5], tone: "late", module: "notices" },
    { label: "Fees outstanding", value: "₹6.97 L", delta: "-4%", good: true, trend: [8, 7.8, 7.6, 7.5, 7.3, 7.1, 6.97], tone: "info", module: "fees" },
  ],
  agenda: [
    { at: 10, title: "Morning stand-up", detail: "3B status for 11 clients", tone: "accent", module: "grid" },
    { at: 11, title: "Partner review window", detail: "5 returns ready", count: 5, tone: "info", module: "grid" },
    { at: 13, title: "Kankaria ASMT-10 call", detail: "₹4.18 L ITC gap, reply by 24 Dec", tone: "late", module: "notices" },
    { at: 16, title: "Bank audit allotment", detail: "UCO Bank branch audits", tone: "neutral" },
    { at: 18, title: "Day close", detail: "Docs received, returns filed", tone: "ok", module: "chase" },
  ],
  activity: [
    { time: "11:48 AM", text: "Jalan Textiles GSTR-3B sent for partner review", tone: "info" },
    { time: "11:10 AM", text: "Doc Chaser received 41 purchase bills from Jalan Textiles", tone: "ok" },
    { time: "10:35 AM", text: "New notice: 139(9) defective return for Saha Electricals", tone: "late" },
    { time: "10:02 AM", text: "2B Matcher: Bagree has ₹62,400 ITC missing in 2B", tone: "warn" },
    { time: "9:30 AM", text: "Kankaria Steel promised fees by RTGS after 25 Dec", tone: "neutral" },
  ],
  asks: [
    { q: "Which GSTR-3B returns are at risk for 20 Dec?", a: "11 clients file GSTR-3B for November; 1 is filed and 10 are open.\n\n• Ready for partner review: Jalan Textiles, Bengal Tea, Salt Lake Software (3)\n• In preparation: Sarkar Pharma, Bagree Logistics (2)\n• Docs pending: Ghosh & Sons, Hooghly Jute, Saha Electricals, Mitra Builders, Chatterjee Diagnostic (5)\n\nThe 5 waiting on documents are the real risk. Hooghly Jute and Chatterjee are already late on GSTR-1, so their 3B can't go before that is filed.", sources: ["Compliance grid", "Doc chaser"] },
    { q: "What is late right now?", a: "3 filings are past their due date.\n\n• Hooghly Jute Agency: GSTR-1 November (due 11 Dec), ₹50 a day, so ₹350 so far\n• Chatterjee Diagnostic Centre: GSTR-1 November, same\n• Bengal Tea Traders LLP: advance tax Q3 (15 Dec), interest u/s 234C\n\nAll three are client-side delays. Tanmoy can file Hooghly's GSTR-1 today if the sales register arrives by 2 PM.", sources: ["Compliance grid", "GST portal"] },
    { q: "Which notices need a partner this week?", a: "Two.\n\n• Kankaria Steel ASMT-10: ₹4.18 L ITC mismatch, reply due 24 Dec. 2B Matcher has explained ₹3.6 L as supplier filing delays; the rest is a duplicate bill.\n• Bagree Logistics DRC-01A: ₹1.86 L on RCM freight, due 31 Dec, draft is in review.\n\nJalan's 148A reply (due 5 Jan) needs Sunil, not this week.", sources: ["Notices board", "2B Matcher"] },
    { q: "Who owes us fees the longest?", a: "₹6.97 L across 9 bills.\n\n• Chatterjee Diagnostic: ₹48,000, 104 days\n• Hooghly Jute: ₹84,000, 92 days\n• Mitra Builders: ₹1.1 L, 78 days\n• Kankaria Steel: ₹1.85 L, 64 days, promised after 25 Dec\n\nHooghly Jute and Chatterjee are also the two clients late on GSTR-1. Worth asking for fees with the documents.", sources: ["Fee ledger", "Tally"] },
    { q: "Is anyone overloaded with Rohan on leave?", a: "Tanmoy is at 88% after taking over Hooghly Jute from Rohan, and he also has Kankaria's GSTR-9. Arijit is at 64% and his main task is waiting on Dr. Roy's documents.\n\nMove Saha Electricals' 3B from Rohan's list to Arijit; it's 2 hours of work once the bills arrive.", sources: ["People", "Compliance grid"] },
  ],
  run: {
    label: "Runs at 9 AM and 4 PM. You can also run it now.",
    title: "Due-date sweep",
    steps: [
      { text: "Read 12 clients × 7 due dates", result: "84 cells, 3 late, 10 GSTR-3B open" },
      { text: "Check documents received today", result: "41 bills in from Jalan, 9 requests still open" },
      { text: "Match uploads with GSTR-2B", result: "₹62,400 ITC gap at Bagree" },
      { text: "Read new portal notices", result: "1 new: Saha 139(9)" },
      { text: "Plan the partner review queue", result: "5 returns for Sunil, 2 notices for Ritu" },
    ],
    outcome: "All 3B returns can still go by 20 Dec if the 5 clients send bills by Saturday noon. Doc Chaser will call them, not just message. Sunil's review window at 11 has 5 returns.",
    actions: ["Call 5 clients for bills", "Move Saha 3B to Arijit", "Book Kankaria call with Ritu", "Send 4 fee reminders"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function CaFirmDesk() {
  const [clients, setClients] = React.useState(SEED_CLIENTS);
  const [chases, setChases] = React.useState(SEED_CHASES);
  const setCell = React.useCallback((cid: string, col: number, v: Cell) => {
    setClients((cur) => cur.map((c) => (c.id === cid ? { ...c, grid: c.grid.map((x, i) => (i === col ? v : x)) } : c)));
  }, []);
  const late = clients.reduce((a, c) => a + c.grid.filter((x) => x === "L").length, 0);
  const notices = SEED_NOTICES.filter((n) => n.stage !== "replied").length;

  const modules: DeskModule[] = [
    { id: "grid", group: "Practice", label: "Compliance grid", count: late, title: "Compliance calendar", blurb: "Every client against every due date in the next six weeks. Click a cell to act.", icon: CalendarDays, notes: ["Each row is a client, each column a statutory due date.", "Amber cells wait on the client's documents; blue cells wait on a partner.", "Click any cell to chase, assign or mark it filed with the ARN."], render: () => <GridModule clients={clients} setCell={setCell} /> },
    { id: "chase", group: "Practice", label: "Document chasers", count: chases.length, title: "Document chasers", blurb: "What each client still owes us before we can file", icon: FolderClock, render: () => <ChaseModule chases={chases} setChases={setChases} /> },
    { id: "notices", group: "Practice", label: "Notices", count: notices, title: "Notices & replies", blurb: "Income tax and GST notices, from portal to reply. Drag to move.", icon: FileWarning, render: () => <NoticesModule /> },
    { id: "fees", group: "Firm", label: "Fees", count: BILLS.filter((b) => b.days > 60).length, title: "Fees & billing", blurb: "What clients owe the firm and for how long", icon: Receipt, render: () => <FeesModule /> },
    { id: "team", group: "Firm", label: "Staff & articles", title: "Staff & articles", blurb: "Partners, assistants and articles: who is carrying which clients", icon: Users, render: () => <PeopleModule members={team} unit="returns" /> },
    { id: "agents", group: "Firm", label: "Agents", title: "Agents", blurb: "Four AI agents chasing papers, matching 2B and reading notices", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", group: "Firm", label: "Connections", title: "Connections", blurb: "GST portal, income tax, TRACES, Tally and WhatsApp", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: compliance calendar grid ---------------- */

function GridModule({ clients, setCell }: { clients: Client[]; setCell: (cid: string, col: number, v: Cell) => void }) {
  const [pick, setPick] = React.useState<{ cid: string; col: number } | null>(null);
  const [only, setOnly] = React.useState<"All clients" | "Needs action" | "Audit clients">("All clients");
  const ready = useDrift(5, 0.15, 4000);
  const count = (k: Cell) => clients.reduce((a, c) => a + c.grid.filter((x) => x === k).length, 0);
  const shown = clients.filter((c) => (only === "Needs action" ? c.grid.some((x) => x === "L" || x === "D") : only === "Audit clients" ? c.type.includes("audit") : true));
  const client = clients.find((c) => c.id === pick?.cid) ?? null;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Late filings" value={count("L")} hint="GSTR-1 ×2, advance tax ×1" icon={AlertTriangle} tone="late" />
        <Stat label="Waiting on clients" value={count("D")} hint="documents not received" icon={FolderClock} tone="warn" />
        <Stat label="Ready for partner" value={count("R")} hint={`about ${Math.round(ready * 20)} min of review`} icon={UserRoundCheck} />
        <Stat label="GSTR-3B Nov closes in" value={<Countdown compact inHours={2 * 24 + 11} />} hint="20 Dec, 11:59 PM" icon={CalendarDays} tone="accent" />
      </div>
      <Panel
        live
        title="Compliance calendar grid"
        sub="12 of 186 clients shown: the ones with a filing in the next six weeks"
        action={<Segmented size="sm" options={["All clients", "Needs action", "Audit clients"] as const} value={only} onChange={setOnly} />}
      >
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <table className="w-full min-w-[860px] border-separate border-spacing-[3px] text-[12.5px]">
            <thead>
              <tr>
                <th className="w-[230px] pb-1 text-left text-[11.5px] font-medium text-d-mute">Client</th>
                {DUES.map((d) => (
                  <th key={d.id} className="pb-1 text-center align-bottom">
                    <span className="block text-[12px] font-semibold">{d.short}</span>
                    <span className="block font-mono text-[10.5px]" style={{ color: d.days < 0 ? "var(--d-late)" : d.days <= 3 ? "var(--d-warn)" : "var(--d-mute)" }}>
                      {d.date} · {d.days < 0 ? `${-d.days}d ago` : `in ${d.days}d`}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.id} className="desk-rise">
                  <td className="border-b border-d-line py-1.5 pr-2">
                    <p className="truncate font-semibold">{c.name}</p>
                    <p className="truncate text-[11px] text-d-mute">
                      {c.area} · {c.article}
                    </p>
                  </td>
                  {c.grid.map((v, i) => {
                    if (v === "-") return <td key={i} className="text-center text-d-line">·</td>;
                    const meta = CELL[v];
                    const color = toneVar(meta.tone);
                    return (
                      <td key={i} className="p-0">
                        <button
                          type="button"
                          onClick={() => setPick({ cid: c.id, col: i })}
                          className="flex h-10 w-full items-center justify-center rounded-[3px] text-[11px] font-semibold transition-transform hover:scale-[1.04]"
                          style={{
                            color: v === "O" ? "var(--d-mute)" : color,
                            background: v === "F" ? `color-mix(in oklab, ${color} 16%, var(--d-panel))` : v === "O" ? "var(--d-sunk)" : `color-mix(in oklab, ${color} 13%, var(--d-panel))`,
                            boxShadow: v === "L" ? `inset 0 0 0 1.5px ${color}` : `inset 0 0 0 1px color-mix(in oklab, ${color} 25%, transparent)`,
                          }}
                        >
                          {v === "F" ? <CheckCheck className="h-3.5 w-3.5" /> : meta.label.split(" ")[0]}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-[11.5px] text-d-mute">
          {(Object.keys(CELL) as Exclude<Cell, "-">[]).map((k) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: toneVar(CELL[k].tone) }} />
              {CELL[k].label}
            </span>
          ))}
        </div>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Load by due date" sub="Open filings per column">
          <Bars
            height={190}
            data={DUES.map((d, i) => {
              const col = clients.map((c) => c.grid[i]).filter((x) => x !== "-");
              return { label: d.short.replace(" Nov", "").replace(" Dec", ""), value: col.length, stack: [{ name: "Filed", value: col.filter((x) => x === "F").length, tone: "ok" as const }, { name: "Ready", value: col.filter((x) => x === "R").length, tone: "info" as const }, { name: "Docs", value: col.filter((x) => x === "D" || x === "L").length, tone: "warn" as const }, { name: "Other", value: col.filter((x) => x === "P" || x === "O").length, tone: "neutral" as const }] };
            })}
          />
        </Panel>
        <Panel title="Articles on the grid" sub="Open cells per person">
          <HBars
            data={Array.from(new Set(clients.map((c) => c.article))).map((a) => ({ label: a, value: clients.filter((c) => c.article === a).reduce((s, c) => s + c.grid.filter((x) => x !== "F" && x !== "-" && x !== "O").length, 0), tone: a === "Rohan" ? ("late" as const) : ("accent" as const), sub: a === "Rohan" ? "on exam leave" : undefined }))}
          />
        </Panel>
      </div>
      <CellSheet client={client} col={pick?.col ?? 0} onClose={() => setPick(null)} setCell={setCell} />
    </div>
  );
}

function CellSheet({ client, col, onClose, setCell }: { client: Client | null; col: number; onClose: () => void; setCell: (cid: string, col: number, v: Cell) => void }) {
  const desk = useDesk();
  const [arn, setArn] = React.useState("");
  const due = DUES[col];
  const v = client?.grid[col] ?? "O";
  const meta = v === "-" ? null : CELL[v];
  return (
    <Sheet
      open={!!client}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={client ? `${client.type} · ${client.area}` : ""}
      title={client ? `${client.name}` : ""}
      sub={client ? `${due.short} · due ${due.date} · ${due.law}` : ""}
      footer={
        client && (
          <>
            <Btn
              icon={MessageCircle}
              onClick={() => {
                toast.success("Chaser sent on WhatsApp", { description: `${client.contact}: ${DOCS_NEEDED[due.id]}` });
                desk.log(`Doc Chaser: ${client.name} asked for ${DOCS_NEEDED[due.id].toLowerCase()}`, "info");
              }}
            >
              Chase documents
            </Btn>
            {v === "R" ? (
              <Btn
                variant="solid"
                icon={CheckCheck}
                onClick={() => {
                  setCell(client.id, col, "F");
                  toast.success(`${due.short} filed`, { description: `${client.name} · ARN ${arn || "AA1912" + String(180000 + col * 731).slice(0, 6)}` });
                  desk.log(`${client.name}: ${due.short} filed`, "ok");
                  setArn("");
                  onClose();
                }}
              >
                Approve and file
              </Btn>
            ) : (
              <Btn
                variant="solid"
                icon={Send}
                disabled={v === "F"}
                onClick={() => {
                  const nextV: Cell = v === "D" || v === "L" ? "P" : v === "P" ? "R" : v === "O" ? "P" : v;
                  setCell(client.id, col, nextV);
                  toast.success(`Moved to ${nextV === "F" ? "Filed" : CELL[nextV as Exclude<Cell, "-">].label}`, { description: `${client.name} · ${due.short}` });
                  desk.log(`${client.name} ${due.short} → ${CELL[nextV as Exclude<Cell, "-">].label}`);
                }}
              >
                {v === "F" ? "Filed" : v === "P" ? "Send for partner review" : "Start preparation"}
              </Btn>
            )}
          </>
        )
      }
    >
      {client && meta && (
        <div className="space-y-5">
          <KV
            items={[
              { k: "Status", v: <Pill tone={meta.tone}>{meta.label}</Pill> },
              { k: "Article", v: client.article },
              { k: "If missed", v: due.penalty },
              { k: "Client contact", v: client.contact },
            ]}
          />
          <div className="rounded-[4px] border border-d-line p-3 text-[13px]">
            <p className="text-[11.5px] font-medium text-d-mute">Documents needed</p>
            <p className="mt-0.5">{DOCS_NEEDED[due.id]}</p>
          </div>
          <div>
            <p className="mb-2 text-[12px] font-medium text-d-mute">Assign to</p>
            <div className="flex flex-wrap gap-1.5">
              {["Sayantani", "Arijit", "Moumita", "Tanmoy", "Priyanka"].map((a) => (
                <Btn
                  key={a}
                  size="sm"
                  variant={a === client.article ? "soft" : "outline"}
                  onClick={() => {
                    toast.success(`${due.short} assigned to ${a}`, { description: client.name });
                    desk.log(`${client.name} ${due.short} assigned to ${a}`);
                  }}
                >
                  {a}
                </Btn>
              ))}
            </div>
          </div>
          {v === "R" && (
            <Field label="ARN after filing (optional)">
              <input className={inputClass} value={arn} onChange={(e) => setArn(e.target.value.toUpperCase())} placeholder="AA191225XXXXXXX" />
            </Field>
          )}
          <div>
            <p className="mb-2 text-[12px] font-medium text-d-mute">This client across the calendar</p>
            <div className="flex gap-1">
              {client.grid.map((x, i) => (
                <span key={i} title={DUES[i].short} className="h-2 flex-1 rounded-full" style={{ background: x === "-" ? "var(--d-sunk)" : toneVar(CELL[x].tone) }} />
              ))}
            </div>
          </div>
        </div>
      )}
    </Sheet>
  );
}

/* ---------------- Document chasers ---------------- */

function ChaseModule({ chases, setChases }: { chases: Chase[]; setChases: React.Dispatch<React.SetStateAction<Chase[]>> }) {
  const desk = useDesk();
  const chase = (ids: string[]) => {
    setChases((cur) => cur.map((c) => (ids.includes(c.id) ? { ...c, chased: c.chased + 1 } : c)));
    toast.success(`${ids.length} chaser${ids.length > 1 ? "s" : ""} sent`, { description: "On WhatsApp, with the list of what's missing and an upload link." });
    desk.log(`Doc Chaser sent ${ids.length} reminders`, "info");
  };
  const received = (c: Chase) => {
    setChases((cur) => cur.filter((x) => x.id !== c.id));
    toast.success("Marked received", { description: `${c.client}: ${c.doc}` });
    desk.log(`${c.client} sent ${c.doc.toLowerCase()}`, "ok");
  };
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Requests open" value={chases.length} hint={`${new Set(chases.map((c) => c.client)).size} clients`} icon={FolderClock} tone="warn" />
        <Stat label="Waiting 10+ days" value={chases.filter((c) => c.waiting >= 10).length} icon={AlertTriangle} tone="late" />
        <Stat label="Received this week" value="63 files" delta="+18" icon={BookOpenCheck} tone="ok" />
      </div>
      <Panel title="What clients still owe us" sub="Select rows to chase in one go, or mark a request received">
        <DataTable
          rows={chases}
          rowKey={(c) => c.id}
          search={(c) => `${c.client} ${c.doc}`}
          searchPlaceholder="Search client or document"
          filter={{ get: (c) => c.via, options: ["WhatsApp", "Email", "Call"] }}
          bulk={[{ label: "Chase on WhatsApp", run: chase }]}
          columns={[
            { key: "client", label: "Client", render: (c) => <span className="font-medium">{c.client}</span>, sort: (c) => c.client },
            { key: "doc", label: "Missing", render: (c) => <span className="text-d-mute">{c.doc}</span> },
            { key: "due", label: "For", render: (c) => <span className="text-[12px]">{c.due}</span>, wide: true },
            { key: "wait", label: "Waiting", align: "right", render: (c) => <span className="tnum font-mono" style={{ color: c.waiting >= 10 ? "var(--d-late)" : undefined }}>{c.waiting}d</span>, sort: (c) => c.waiting },
            { key: "chased", label: "Chased", align: "right", render: (c) => <span className="tnum font-mono">{c.chased}×</span>, sort: (c) => c.chased },
            {
              key: "act",
              label: "",
              align: "right",
              render: (c) => (
                <span className="inline-flex gap-1.5">
                  <Btn size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); chase([c.id]); }}>
                    Chase
                  </Btn>
                  <Btn size="sm" variant="soft" onClick={(e) => { e.stopPropagation(); received(c); }}>
                    Received
                  </Btn>
                </span>
              ),
            },
          ]}
        />
      </Panel>
      <Panel title="Days waiting, by client" sub="The longest waits decide which returns slip">
        <HBars
          format={(v) => `${v}d`}
          data={Object.entries(chases.reduce<Record<string, number>>((acc, c) => ({ ...acc, [c.client]: Math.max(acc[c.client] ?? 0, c.waiting) }), {}))
            .sort((a, b) => b[1] - a[1])
            .map(([label, value]) => ({ label, value, tone: value >= 10 ? ("late" as const) : ("warn" as const) }))}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Notices ---------------- */

function NoticesModule() {
  const desk = useDesk();
  const [notices, setNotices] = React.useState(SEED_NOTICES);
  const [open, setOpen] = React.useState<Notice | null>(null);
  const cols = [
    { id: "received", label: "Received", tone: "late" as const },
    { id: "drafting", label: "Drafting reply", tone: "warn" as const },
    { id: "review", label: "Partner review", tone: "info" as const, limit: 2 },
    { id: "replied", label: "Replied", tone: "ok" as const },
  ];
  const move = (id: string, stage: string) => {
    setNotices((cur) => cur.map((n) => (n.id === id ? { ...n, stage: stage as Notice["stage"] } : n)));
    const n = notices.find((x) => x.id === id);
    if (n) desk.log(`${n.client} ${n.section} → ${cols.find((c) => c.id === stage)?.label}`);
  };
  const exposure = notices.filter((n) => n.stage !== "replied").reduce((a, n) => a + n.demand, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Open notices" value={notices.filter((n) => n.stage !== "replied").length} icon={FileWarning} tone="late" />
        <Stat label="Tax at stake" value={inr(exposure, { compact: true })} hint="proposed demands" icon={IndianRupee} tone="warn" />
        <Stat label="Due in 7 days" value="2" hint="Kankaria 24 Dec, Dr. Roy 29 Dec" icon={CalendarDays} />
      </div>
      <Panel title="Notice board" sub="Drag a card to move it. Click for the draft reply.">
        <Board
          columns={cols}
          items={notices}
          itemKey={(n) => n.id}
          getColumn={(n) => n.stage}
          onMove={move}
          renderCard={(n) => (
            <button type="button" onClick={() => setOpen(n)} className="w-full text-left">
              <p className="pr-4 text-[13px] font-semibold leading-snug">{n.client}</p>
              <p className="mt-0.5 text-[12px] text-d-mute">{n.kind}</p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Pill mono tone="accent">
                  {n.section}
                </Pill>
                <Pill tone={n.stage === "replied" ? "ok" : "warn"}>due {n.due}</Pill>
                {n.demand > 0 && <span className="tnum font-mono text-[11.5px]">{inr(n.demand, { compact: true })}</span>}
              </div>
            </button>
          )}
        />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.section} · due ${open.due}` : ""}
        title={open?.client ?? ""}
        sub={open?.kind}
        footer={
          open && (
            <>
              <Btn
                icon={Send}
                onClick={() => {
                  toast.success("Draft shared with client", { description: "For confirmation of facts before filing." });
                  desk.log(`Draft reply shared with ${open.client}`);
                }}
              >
                Share draft with client
              </Btn>
              <Btn
                variant="solid"
                icon={CheckCheck}
                onClick={() => {
                  move(open.id, open.stage === "review" ? "replied" : "review");
                  toast.success(open.stage === "review" ? "Reply filed on the portal" : "Sent for partner review", { description: open.owner });
                  setOpen(null);
                }}
              >
                {open.stage === "review" ? "File reply" : "Send to partner"}
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Proposed demand", v: open.demand ? inr(open.demand) : "None yet" }, { k: "Handled by", v: open.owner }, { k: "Stage", v: cols.find((c) => c.id === open.stage)?.label }, { k: "Reply due", v: open.due }]} />
            <div className="rounded-[4px] border border-d-line bg-d-sunk p-4 text-[13px] leading-relaxed">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-d-mute">First draft by Notice Reader</p>
              With reference to the notice under {open.section}, we submit that the difference arises from {open.kind.toLowerCase()}. A reconciliation statement with supporting invoices is enclosed. We request that the proceedings be dropped. Authorised representative, Mehta Agarwal & Associates.
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Fees ---------------- */

function FeesModule() {
  const desk = useDesk();
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  const total = BILLS.reduce((a, b) => a + b.amount, 0);
  const bucket = (d: number) => (d <= 30 ? "0–30 days" : d <= 60 ? "31–60 days" : d <= 90 ? "61–90 days" : "90+ days");
  const buckets = ["0–30 days", "31–60 days", "61–90 days", "90+ days"].map((label, i) => ({ label, value: BILLS.filter((b) => bucket(b.days) === label).reduce((a, b) => a + b.amount, 0), tone: (["ok", "info", "warn", "late"] as const)[i] }));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Fees outstanding" value={inr(total, { compact: true })} delta="-4%" deltaGood={false} icon={IndianRupee} tone="warn" trend={[8, 7.8, 7.6, 7.5, 7.3, 7.1, 6.97]} />
        <Stat label="Over 60 days" value={inr(BILLS.filter((b) => b.days > 60).reduce((a, b) => a + b.amount, 0), { compact: true })} hint={`${BILLS.filter((b) => b.days > 60).length} bills`} icon={AlertTriangle} tone="late" />
        <Stat label="Billed this year" value="₹1.12 Cr" delta="+14%" icon={Receipt} tone="ok" />
        <Stat label="Unbilled work" value="₹3.4 L" hint="notices and 3 audits" icon={Landmark} />
      </div>
      <Panel title="Ageing" sub="From the firm's own Tally ledger">
        <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <Panel title="Fee bills" sub="Select to send reminders with the list of work done">
        <DataTable
          rows={BILLS}
          rowKey={(b) => b.no}
          search={(b) => `${b.no} ${b.client} ${b.work}`}
          searchPlaceholder="Search bill or client"
          bulk={[{ label: "Send reminders", run: (k) => { setSent((s) => new Set([...s, ...k])); toast.success(`${k.length} fee reminders sent`); desk.log(`${k.length} fee reminders sent`, "info"); } }]}
          columns={[
            { key: "no", label: "Bill", render: (b) => <span className="font-mono text-[12px]">{b.no}</span> },
            { key: "client", label: "Client", render: (b) => <span className="font-medium">{b.client}</span>, sort: (b) => b.client },
            { key: "work", label: "Work", render: (b) => <span className="text-d-mute">{b.work}</span>, wide: true },
            { key: "amt", label: "Amount", align: "right", render: (b) => <span className="tnum font-mono">{inr(b.amount)}</span>, sort: (b) => b.amount },
            { key: "days", label: "Days", align: "right", render: (b) => <span className="tnum font-mono" style={{ color: b.days > 90 ? "var(--d-late)" : b.days > 60 ? "var(--d-warn)" : undefined }}>{b.days}</span>, sort: (b) => b.days },
            { key: "p", label: "Status", render: (b) => (sent.has(b.no) ? <Pill tone="info">Reminded</Pill> : b.promise ? <Pill tone="ok">{b.promise}</Pill> : <span className="text-d-mute">—</span>) },
          ]}
        />
      </Panel>
    </div>
  );
}
