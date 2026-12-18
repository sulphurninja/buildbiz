"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  ArrowRightLeft,
  Banknote,
  Bot,
  FileCheck2,
  FolderOpen,
  Gauge as GaugeIcon,
  HandCoins,
  IndianRupee,
  Landmark,
  LogIn,
  MessageCircle,
  Plug,
  Scale,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, HBars } from "../charts";
import { AgingBar, ApprovalQueue, Board, Checklist, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Kuber Loan Point, Jaipur. Fictional DSA placing home,
   LAP, business, personal and car loans with banks and NBFCs.
   Today is 19 Dec.
   ============================================================ */

type Stage = "lead" | "docs" | "login" | "credit" | "sanction" | "disbursed";
type Product = "Home loan" | "LAP" | "Business loan" | "Personal loan" | "Car loan";
type LoanFile = {
  id: string;
  name: string;
  who: string;
  product: Product;
  amount: number;
  lender: string;
  stage: Stage;
  days: number;
  docs: Record<string, boolean>;
  cibil: number;
  payout: number;
  rm: string;
  note?: string;
};

const STAGES: { id: Stage; label: string; tone: Tone; hint: string }[] = [
  { id: "lead", label: "New lead", tone: "neutral", hint: "Eligibility check" },
  { id: "docs", label: "Collecting docs", tone: "warn", hint: "Waiting on the customer" },
  { id: "login", label: "Logged in", tone: "info", hint: "File with the lender" },
  { id: "credit", label: "Credit / PD", tone: "accent", hint: "Lender is assessing" },
  { id: "sanction", label: "Sanctioned", tone: "ok", hint: "Agreement and disbursal" },
  { id: "disbursed", label: "Disbursed", tone: "ok", hint: "Payout due from lender" },
];

const LENDER_COLOR: Record<string, string> = {
  "HDFC Bank": "#1e3a8a",
  "ICICI Bank": "#b45309",
  "Axis Bank": "#9f1239",
  "Bajaj Finserv": "#0e7490",
  "Tata Capital": "#1d4ed8",
  "Aditya Birla Finance": "#b91c1c",
  "PNB Housing": "#7c2d12",
};
const LENDERS = Object.keys(LENDER_COLOR);

const BASE_DOCS: Record<Product, string[]> = {
  "Home loan": ["PAN + Aadhaar", "Salary slips / ITR", "6-month bank statement", "Sale agreement", "Property papers"],
  LAP: ["PAN + Aadhaar", "ITR 3 years", "12-month bank statement", "Property title chain", "Building plan approval"],
  "Business loan": ["PAN + Aadhaar", "GST returns 12 months", "12-month bank statement", "Udyam certificate", "ITR 2 years"],
  "Personal loan": ["PAN + Aadhaar", "Salary slips 3 months", "3-month bank statement"],
  "Car loan": ["PAN + Aadhaar", "Income proof", "Dealer quotation"],
};
function docs(product: Product, missing: string[] = []) {
  return Object.fromEntries(BASE_DOCS[product].map((d) => [d, !missing.includes(d)]));
}

const SEED_FILES: LoanFile[] = [
  { id: "KLP-501", name: "Rakesh Sharma", who: "Salaried, bank officer", product: "Home loan", amount: 4500000, lender: "HDFC Bank", stage: "sanction", days: 3, docs: docs("Home loan"), cibil: 782, payout: 0.45, rm: "Pankaj" },
  { id: "KLP-502", name: "Sunita Jain", who: "Boutique owner, C-Scheme", product: "LAP", amount: 6000000, lender: "Tata Capital", stage: "credit", days: 6, docs: docs("LAP", ["ITR 3 years"]), cibil: 721, payout: 0.9, rm: "Ritu", note: "PD visit done, asked for ITR computation" },
  { id: "KLP-503", name: "Mohit Mittal", who: "Textile trader, Johari Bazaar", product: "Business loan", amount: 2500000, lender: "Bajaj Finserv", stage: "login", days: 2, docs: docs("Business loan"), cibil: 748, payout: 2.0, rm: "Ritu" },
  { id: "KLP-504", name: "Pooja Saini", who: "Salaried, school teacher", product: "Personal loan", amount: 600000, lender: "Axis Bank", stage: "disbursed", days: 1, docs: docs("Personal loan"), cibil: 765, payout: 2.25, rm: "Sahil" },
  { id: "KLP-505", name: "Vikas Choudhary", who: "Salaried, IT, Mahindra SEZ", product: "Car loan", amount: 950000, lender: "ICICI Bank", stage: "sanction", days: 1, docs: docs("Car loan"), cibil: 802, payout: 1.2, rm: "Sahil" },
  { id: "KLP-506", name: "Neha Khandelwal", who: "Salaried, CA firm", product: "Home loan", amount: 7200000, lender: "PNB Housing", stage: "docs", days: 9, docs: docs("Home loan", ["Sale agreement", "6-month bank statement"]), cibil: 734, payout: 0.5, rm: "Pankaj", note: "Builder hasn't issued the sale agreement yet" },
  { id: "KLP-507", name: "Imran Qureshi", who: "Gems exporter, Sitapura", product: "LAP", amount: 12000000, lender: "Aditya Birla Finance", stage: "credit", days: 11, docs: docs("LAP"), cibil: 708, payout: 0.85, rm: "Ritu", note: "Credit asked for GST returns to match turnover" },
  { id: "KLP-508", name: "Deepak Meena", who: "State govt employee", product: "Home loan", amount: 3800000, lender: "ICICI Bank", stage: "login", days: 4, docs: docs("Home loan"), cibil: 790, payout: 0.45, rm: "Pankaj" },
  { id: "KLP-509", name: "Anjali Rathore", who: "Salaried, hospital nurse", product: "Personal loan", amount: 400000, lender: "Bajaj Finserv", stage: "lead", days: 0, docs: docs("Personal loan", ["PAN + Aadhaar", "Salary slips 3 months", "3-month bank statement"]), cibil: 744, payout: 2.5, rm: "Sahil" },
  { id: "KLP-510", name: "Harish Gupta", who: "Kirana wholesaler, Sanganer", product: "Business loan", amount: 1500000, lender: "Tata Capital", stage: "docs", days: 5, docs: docs("Business loan", ["Udyam certificate", "12-month bank statement"]), cibil: 702, payout: 1.75, rm: "Ritu" },
  { id: "KLP-511", name: "Shalini Bhatt", who: "Doctor, Malviya Nagar", product: "Home loan", amount: 5500000, lender: "Axis Bank", stage: "disbursed", days: 2, docs: docs("Home loan"), cibil: 776, payout: 0.5, rm: "Pankaj" },
  { id: "KLP-512", name: "Ramesh Kumawat", who: "Civil contractor, Jhotwara", product: "LAP", amount: 3500000, lender: "HDFC Bank", stage: "credit", days: 14, docs: docs("LAP", ["Building plan approval"]), cibil: 689, payout: 0.8, rm: "Ritu", note: "Stuck: JDA plan approval missing for the first floor" },
  { id: "KLP-513", name: "Kavita Sharma", who: "Salaried, bank clerk", product: "Car loan", amount: 700000, lender: "Axis Bank", stage: "lead", days: 1, docs: docs("Car loan", ["Dealer quotation"]), cibil: 755, payout: 1.1, rm: "Sahil" },
  { id: "KLP-514", name: "Nitin Saxena", who: "Pharma distributor, Vaishali Nagar", product: "Business loan", amount: 3000000, lender: "Aditya Birla Finance", stage: "sanction", days: 2, docs: docs("Business loan"), cibil: 741, payout: 1.8, rm: "Ritu" },
  { id: "KLP-515", name: "Farah Siddiqui", who: "Salaried, airline crew", product: "Personal loan", amount: 800000, lender: "ICICI Bank", stage: "login", days: 1, docs: docs("Personal loan"), cibil: 770, payout: 2.0, rm: "Sahil" },
  { id: "KLP-516", name: "Gaurav Pareek", who: "Salaried, telecom", product: "Home loan", amount: 6200000, lender: "HDFC Bank", stage: "docs", days: 3, docs: docs("Home loan", ["Salary slips / ITR"]), cibil: 781, payout: 0.45, rm: "Pankaj" },
];

type Policy = { lender: string; product: Product; rate: string; minCibil: number; foir: number; tat: number; payout: number; fee: string };
const POLICY: Policy[] = [
  { lender: "HDFC Bank", product: "Home loan", rate: "8.75%", minCibil: 750, foir: 60, tat: 7, payout: 0.45, fee: "0.5%" },
  { lender: "ICICI Bank", product: "Home loan", rate: "8.85%", minCibil: 740, foir: 60, tat: 6, payout: 0.45, fee: "0.5%" },
  { lender: "Axis Bank", product: "Home loan", rate: "8.9%", minCibil: 730, foir: 55, tat: 8, payout: 0.5, fee: "₹10,000" },
  { lender: "PNB Housing", product: "Home loan", rate: "9.25%", minCibil: 700, foir: 65, tat: 9, payout: 0.5, fee: "0.35%" },
  { lender: "HDFC Bank", product: "LAP", rate: "9.6%", minCibil: 720, foir: 65, tat: 12, payout: 0.8, fee: "1%" },
  { lender: "Tata Capital", product: "LAP", rate: "10.4%", minCibil: 700, foir: 70, tat: 9, payout: 0.9, fee: "1%" },
  { lender: "Aditya Birla Finance", product: "LAP", rate: "10.75%", minCibil: 680, foir: 70, tat: 10, payout: 0.85, fee: "1%" },
  { lender: "Bajaj Finserv", product: "Business loan", rate: "15.5%", minCibil: 720, foir: 70, tat: 4, payout: 2.0, fee: "2%" },
  { lender: "Tata Capital", product: "Business loan", rate: "16%", minCibil: 700, foir: 70, tat: 5, payout: 1.75, fee: "2%" },
  { lender: "Aditya Birla Finance", product: "Business loan", rate: "16.5%", minCibil: 690, foir: 75, tat: 6, payout: 1.8, fee: "2%" },
  { lender: "Axis Bank", product: "Personal loan", rate: "11.25%", minCibil: 730, foir: 55, tat: 2, payout: 2.25, fee: "1.5%" },
  { lender: "ICICI Bank", product: "Personal loan", rate: "11.5%", minCibil: 720, foir: 55, tat: 1, payout: 2.0, fee: "2%" },
  { lender: "Bajaj Finserv", product: "Personal loan", rate: "13%", minCibil: 700, foir: 60, tat: 1, payout: 2.5, fee: "2.5%" },
  { lender: "ICICI Bank", product: "Car loan", rate: "9.1%", minCibil: 720, foir: 60, tat: 1, payout: 1.2, fee: "₹6,500" },
  { lender: "Axis Bank", product: "Car loan", rate: "9.2%", minCibil: 700, foir: 60, tat: 2, payout: 1.1, fee: "₹5,500" },
];

type Payout = { lender: string; file: string; disbursed: number; pct: number; month: string; status: "Received" | "Invoiced" | "Due" | "Disputed"; age: number };
const PAYOUTS: Payout[] = [
  { lender: "HDFC Bank", file: "Lalit Bansal HL", disbursed: 5800000, pct: 0.45, month: "Oct", status: "Received", age: 52 },
  { lender: "Axis Bank", file: "Megha Tak PL", disbursed: 700000, pct: 2.25, month: "Oct", status: "Received", age: 49 },
  { lender: "Bajaj Finserv", file: "Jain Hardware BL", disbursed: 2000000, pct: 2.0, month: "Nov", status: "Invoiced", age: 34 },
  { lender: "ICICI Bank", file: "Suresh Yadav HL, short-paid", disbursed: 4200000, pct: 0.1, month: "Nov", status: "Disputed", age: 41 },
  { lender: "Tata Capital", file: "Saini Marbles LAP", disbursed: 4800000, pct: 0.9, month: "Nov", status: "Invoiced", age: 29 },
  { lender: "Aditya Birla Finance", file: "Royal Handicrafts BL", disbursed: 2500000, pct: 1.8, month: "Nov", status: "Due", age: 22 },
  { lender: "Axis Bank", file: "Pooja Saini PL", disbursed: 600000, pct: 2.25, month: "Dec", status: "Due", age: 1 },
  { lender: "Axis Bank", file: "Shalini Bhatt HL", disbursed: 5500000, pct: 0.5, month: "Dec", status: "Due", age: 2 },
];
const payAmt = (p: Payout) => Math.round((p.disbursed * p.pct) / 100);

const team: TeamMember[] = [
  { name: "Manish Choudhary", role: "Owner", status: "Busy", load: 84, focus: "Imran Qureshi's ₹1.2 Cr LAP and the ICICI payout dispute", tasks: [{ title: "Call ABFL credit manager on Qureshi file", due: "12:00" }, { title: "Approve connector payouts", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Ritu Sharma", role: "RM, LAP and business loans", status: "In field", load: 88, focus: "PD visit at Sanganer; 2 files waiting on documents", tasks: [{ title: "Collect Harish Gupta's Udyam", due: "3:00" }, { title: "Kumawat JDA plan copy", due: "today" }], week: [1, 1, 1, 1, 0, 1], since: "2017" },
  { name: "Pankaj Soni", role: "RM, home loans", status: "On floor", load: 79, focus: "3 home-loan files; builder delay on Khandelwal", tasks: [{ title: "Rakesh Sharma agreement signing", due: "4:00" }, { title: "Chase builder for sale agreement", due: "today" }], week: [1, 1, 1, 1, 1, 0], since: "2019" },
  { name: "Sahil Bairwa", role: "RM, personal and car loans", status: "On floor", load: 66, focus: "4 quick files; Anjali Rathore eligibility", tasks: [{ title: "Pull CIBIL for Anjali (consent)", due: "11:30", done: true }, { title: "Dealer quote for Kavita", due: "2:00" }], week: [1, 1, 1, 1, 1, 1], since: "2022" },
  { name: "Megha Joshi", role: "Back office and payouts", status: "Busy", load: 72, focus: "November payout invoices and the ICICI mismatch", tasks: [{ title: "Raise ICICI payout dispute", due: "today" }, { title: "Bajaj invoice follow-up", due: "Mon" }], week: [1, 1, 1, 1, 1, 0], since: "2020" },
];

const agents: WorkforceAgent[] = [
  { name: "Doc Collector", role: "Asks customers for exactly the missing documents", icon: FileCheck2, status: "Running", runsToday: 24, hoursSaved: 5, accuracy: 95, last: "4 min ago", skills: ["WhatsApp", "Hindi, English", "Document checks"], schedule: "10 AM and 5 PM", log: ["Got Gaurav Pareek's Form 16, 1 doc left", "Reminded Harish Gupta: Udyam + 12-month statement", "Rejected a blurry PAN photo"] },
  { name: "Lender Matcher", role: "Picks the lenders a customer will actually qualify with", icon: Scale, status: "Needs you", runsToday: 8, hoursSaved: 3, accuracy: 90, last: "35 min ago", skills: ["Lender policies", "FOIR", "CIBIL bands"], schedule: "On every new lead", inbox: [{ title: "Move Kumawat's LAP from HDFC to ABFL?", detail: "HDFC needs the JDA plan approval; ABFL accepts a regularisation receipt. Rate 10.75% vs 9.6%." }], log: ["Anjali Rathore: 3 personal-loan lenders fit", "Kavita Sharma: ICICI and Axis both approve at 755"] },
  { name: "Stage Watcher", role: "Flags files stuck too long with a lender", icon: GaugeIcon, status: "Running", runsToday: 6, hoursSaved: 2, accuracy: 93, last: "1 h ago", skills: ["Lender portals", "TAT", "Escalations"], schedule: "Every 3 hours", log: ["Kumawat LAP 14 days in credit", "Qureshi LAP 11 days in credit", "Neha Khandelwal 9 days on documents"] },
  { name: "Payout Reconciler", role: "Matches lender payouts to disbursals", icon: HandCoins, status: "Idle", runsToday: 1, hoursSaved: 2.5, accuracy: 97, last: "yesterday", skills: ["Payout grids", "Invoices", "Tally"], schedule: "Weekly Monday", log: ["ICICI paid 0.35% on Suresh Yadav HL, grid says 0.45%", "Bajaj invoice 34 days unpaid"] },
];

const integrations: Integration[] = [
  { name: "WhatsApp Business", category: "Customers", status: "Connected", detail: "Document requests, status updates, connector groups.", synced: "just now", records: "4,980 chats", mark: "W", color: "#1f9d55" },
  { name: "Lender portals", category: "Lenders", status: "Syncing", detail: "Login and status from 7 banks and NBFCs.", synced: "15 min ago", records: "112 live files", mark: "LP", color: "#a16207" },
  { name: "Credit bureau", category: "Eligibility", status: "Connected", detail: "Soft pulls with customer consent.", synced: "11:28 AM", records: "86 pulls this month", mark: "CB", color: "#1e293b" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Payout invoices and connector payments.", synced: "1 h ago", records: "1,460 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Google Drive", category: "Documents", status: "Connected", detail: "One folder per file, shared with the lender.", synced: "2 min ago", records: "3,120 files", mark: "GD", color: "#0f9d58" },
];

/* ============================================================
   Config
   ============================================================ */

const live = SEED_FILES.filter((f) => f.stage !== "disbursed");
const PIPE = live.reduce((a, f) => a + f.amount, 0);
const PAYOUT_PENDING = PAYOUTS.filter((p) => p.status !== "Received").reduce((a, p) => a + payAmt(p), 0);

const baseConfig: DeskConfig = {
  slug: "nbfc-dsa",
  company: "Kuber Loan Point",
  brand: "Kuber",
  city: "Jaipur",
  state: "RJ",
  icon: Landmark,
  tagline: "Tonk Road · 7 lenders · 112 live files · 14 connectors",
  owner: { name: "Manish Choudhary", first: "Manish", initials: "MC", role: "Owner" },
  theme: {
    variant: "inbox",
    paper: "#f7f5ef",
    panel: "#ffffff",
    sunk: "#efece3",
    ink: "#1e293b",
    mute: "#64687a",
    line: "#e4e0d3",
    accent: "#a16207",
    accentInk: "#ffffff",
    soft: "#f8eed2",
    ok: "#15803d",
    warn: "#c2410c",
    late: "#b91c1c",
    info: "#334e9e",
    heading: "sans",
    radius: 14,
  },
  brief: `${inr(PIPE, { compact: true })} of loans are moving through 14 files on this board. Two LAP files have sat in credit for 11 and 14 days, and Imran Qureshi's ₹1.2 Cr is the one to push today. ${inr(PAYOUT_PENDING, { compact: true })} of lender payouts are still unpaid, including an ICICI underpayment.`,
  pulse: [
    { label: "Live pipeline", value: inr(PIPE, { compact: true }), delta: "+₹62 L", trend: [4.1, 4.3, 4.5, 4.7, 4.9, 5.1, PIPE / 1e7], module: "files" },
    { label: "Sanctioned, Dec", value: "₹2.9 Cr", delta: "+18%", trend: [0.6, 1.1, 1.4, 1.9, 2.3, 2.6, 2.9], tone: "ok", module: "files" },
    { label: "Disbursed, Dec", value: "₹2.1 Cr", trend: [0.4, 0.7, 1.0, 1.3, 1.6, 1.9, 2.1], tone: "info", module: "payouts" },
    { label: "Files stuck 10+ days", value: "2", delta: "+1", good: false, trend: [1, 1, 2, 1, 1, 1, 2], tone: "late", module: "files" },
    { label: "Payouts unpaid", value: inr(PAYOUT_PENDING, { compact: true }), trend: [1.4, 1.6, 1.9, 2.0, 2.2, 2.3, PAYOUT_PENDING / 1e5], tone: "warn", module: "payouts" },
  ],
  decisions: [
    { id: "n1", kind: "Risk", from: "Stage Watcher", title: "Imran Qureshi's ₹1.2 Cr LAP: 11 days in credit", context: "ABFL credit wants 12 months of GST returns to match the ₹4.8 Cr turnover in his ITR. Our biggest file this month; payout about ₹1.02 L.", recommendation: "Manish calls the ABFL credit manager today; Ritu collects the GSTR-3B set from his CA by tomorrow.", impact: "₹1.02 L payout", module: "files", approveLabel: "Book the call" },
    { id: "n2", kind: "Approve", from: "Lender Matcher", title: "Move Ramesh Kumawat's LAP to ABFL", context: "HDFC won't proceed without JDA plan approval for the first floor. ABFL accepts the regularisation receipt he already has.", recommendation: "Switch to ABFL at 10.75% (HDFC was 9.6%). Tell him the EMI difference, about ₹2,500 a month, before logging in.", impact: "Unblocks ₹35 L", module: "files", approveLabel: "Switch lender" },
    { id: "n3", kind: "Money", from: "Payout Reconciler", title: "ICICI paid 0.35% on a 0.45% file", context: "Suresh Yadav home loan, ₹42 L disbursed in November. Grid says 0.45% (₹18,900); paid ₹14,700.", recommendation: "Raise a dispute with the grid PDF and the disbursal memo attached.", impact: "₹4,200", module: "payouts", approveLabel: "Raise dispute" },
    { id: "n4", kind: "Reply", from: "Neha Khandelwal", title: "\"Builder says agreement only after 20% payment. What do I do?\"", context: "PNB Housing needs the sale agreement to sanction; she has paid 10% so far.", recommendation: "Ask PNB Housing for an in-principle sanction on the allotment letter so she can pay the 20% from her own funds and the bank funds the rest.", module: "files", approveLabel: "Send reply" },
    { id: "n5", kind: "People", from: "Megha Joshi", title: "Pay 3 connectors their November share", context: "Sharma Associates ₹38,400, Bhawani Finserv ₹21,600, Tak Consultants ₹12,900. All files disbursed and lender payout received.", recommendation: "Approve; pay by NEFT with TDS at 5%.", impact: "₹72,900", module: "payouts", approveLabel: "Approve payouts" },
  ],
  agenda: [
    { at: 10, title: "File review", detail: "14 live files, 2 stuck", tone: "accent", module: "files" },
    { at: 12, title: "ABFL credit call", detail: "Qureshi LAP, GST returns", tone: "late", module: "files" },
    { at: 15, title: "PD visit, Sanganer", detail: "Harish Gupta business loan", tone: "info", module: "files" },
    { at: 16, title: "Agreement signing", detail: "Rakesh Sharma, HDFC", tone: "ok", module: "files" },
    { at: 17, title: "Payout follow-ups", detail: "Bajaj, Tata Capital invoices", tone: "warn", module: "payouts" },
  ],
  activity: [
    { time: "11:52 AM", text: "Vikas Choudhary's car loan sanctioned by ICICI, ₹9.5 L", tone: "ok" },
    { time: "11:28 AM", text: "CIBIL pulled for Anjali Rathore with consent: 744", tone: "info" },
    { time: "11:05 AM", text: "Gaurav Pareek sent his Form 16 on WhatsApp", tone: "ok" },
    { time: "10:40 AM", text: "Stage Watcher: Kumawat LAP 14 days in credit", tone: "late" },
    { time: "10:02 AM", text: "Shalini Bhatt's ₹55 L home loan disbursed by Axis", tone: "ok" },
  ],
  asks: [
    { q: "Which files are stuck?", a: "Three have gone past the lender's usual time.\n\n• Ramesh Kumawat, LAP ₹35 L, HDFC: 14 days in credit. JDA plan approval for the first floor is missing. ABFL would take his regularisation receipt.\n• Imran Qureshi, LAP ₹1.2 Cr, ABFL: 11 days in credit. Needs 12 months of GST returns.\n• Neha Khandelwal, home loan ₹72 L, PNB Housing: 9 days collecting documents; the builder won't issue the sale agreement yet.", sources: ["Lender file board", "Stage Watcher"] },
    { q: "What payouts are we owed?", a: `${inr(PAYOUT_PENDING)} unpaid across 6 disbursals.\n\n• Tata Capital ₹43,200 and Bajaj ₹40,000 are invoiced, 29 and 34 days old.\n• ABFL ₹45,000 on Royal Handicrafts is due.\n• ICICI underpaid Suresh Yadav's file by ₹4,200 (disputed).\n• December: Axis owes ₹27,500 on Shalini Bhatt and ₹13,500 on Pooja Saini.`, sources: ["Payouts", "Tally"] },
    { q: "Which lender for Anjali Rathore's personal loan?", a: "CIBIL 744, salaried nurse, ₹4 L.\n\n• Axis Bank at 11.25%: needs 730+, FOIR 55%. Best rate.\n• ICICI Bank at 11.5%: disburses in a day.\n• Bajaj Finserv at 13%: easiest approval, highest payout (2.5%).\n\nAxis is the right one for her; she pays about ₹4,000 less interest in the first year than with Bajaj.", sources: ["Lender policies", "Credit bureau"] },
    { q: "How is December going?", a: "₹2.9 Cr sanctioned and ₹2.1 Cr disbursed so far, up 18% on November. Home loans are 61% of value; personal and business loans bring 58% of payout. Three sanctions (Rakesh Sharma, Vikas Choudhary, Nitin Saxena) should disburse before 31 Dec.", sources: ["Lender file board", "Payouts"] },
  ],
  run: {
    label: "Runs every 3 hours on working days.",
    title: "File Mover",
    steps: [
      { text: "Read status of 14 files from 7 lender portals", result: "1 new sanction (ICICI car loan)" },
      { text: "Check each file's documents against the lender checklist", result: "6 documents missing across 5 files" },
      { text: "Compare days in stage with each lender's usual time", result: "Kumawat and Qureshi past TAT" },
      { text: "Re-check lender fit for stuck files", result: "ABFL fits Kumawat" },
      { text: "Draft customer requests and lender escalations", result: "5 WhatsApps, 2 escalations" },
    ],
    outcome: "Send 5 document requests now, escalate Qureshi with ABFL credit, and move Kumawat's file to ABFL. That should unblock ₹1.55 Cr this week.",
    actions: ["Send 5 document requests", "Escalate Qureshi file", "Switch Kumawat to ABFL"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

type Store = { files: LoanFile[]; setFiles: React.Dispatch<React.SetStateAction<LoanFile[]>> };

export default function NbfcDsaDesk() {
  const [files, setFiles] = React.useState(SEED_FILES);
  const store: Store = { files, setFiles };
  const stuck = files.filter((f) => f.stage !== "disbursed" && f.days >= 9).length;

  const config: DeskConfig = {
    ...baseConfig,
    signature: {
      title: "Lender file board",
      sub: "Every loan file from lead to disbursal. Drag a file when it moves; click it for documents and lender options.",
      module: "files",
      render: () => <FileBoard store={store} />,
    },
  };

  const modules: DeskModule[] = [
    { id: "files", group: "Files", label: "File board", count: stuck, title: "Lender file board", blurb: "All live files by stage, lender and days waiting", icon: FolderOpen, render: () => <FilesModule store={store} /> },
    { id: "docs", group: "Files", label: "Documents", count: files.filter((f) => Object.values(f.docs).some((d) => !d)).length, title: "Documents", blurb: "What each file is still missing, and one-tap requests", icon: FileCheck2, render: () => <DocsModule store={store} /> },
    { id: "lenders", group: "Lenders", label: "Lender fit", title: "Lender fit", blurb: "Rates, CIBIL cut-offs, FOIR and payout by lender and product", icon: Scale, render: () => <LendersModule /> },
    { id: "payouts", group: "Money", label: "Payouts", count: PAYOUTS.filter((p) => p.status !== "Received").length, title: "Payouts", blurb: "What lenders owe on disbursed files, and what we owe connectors", icon: HandCoins, render: () => <PayoutsModule /> },
    { id: "team", group: "Team", label: "People", title: "People", blurb: "RMs and back office", icon: Users, render: () => <PeopleModule members={team} unit="files" /> },
    { id: "agents", group: "Team", label: "Agents", title: "Agents", blurb: "Four AI agents on documents, lender fit, stuck files and payouts", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", group: "Team", label: "Connections", title: "Connections", blurb: "WhatsApp, lender portals, bureau and Tally", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: lender file board ---------------- */

function DocRing({ done, total }: { done: number; total: number }) {
  const pct = total ? done / total : 0;
  return (
    <span className="relative inline-flex h-7 w-7 shrink-0">
      <svg viewBox="0 0 28 28" className="-rotate-90">
        <circle cx="14" cy="14" r="11" fill="none" stroke="var(--d-sunk)" strokeWidth="3.5" />
        <circle cx="14" cy="14" r="11" fill="none" stroke={pct === 1 ? "var(--d-ok)" : "var(--d-warn)"} strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${pct * 69.1} 69.1`} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-mono text-[8.5px] font-semibold">
        {done}/{total}
      </span>
    </span>
  );
}

function FileBoard({ store }: { store: Store }) {
  const desk = useDesk();
  const [lender, setLender] = React.useState("All");
  const [open, setOpen] = React.useState<string | null>(null);
  const shown = store.files.filter((f) => lender === "All" || f.lender === lender);
  const value = (s: Stage) => shown.filter((f) => f.stage === s).reduce((a, f) => a + f.amount, 0);
  const top = Math.max(...STAGES.map((s) => value(s.id)), 1);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {["All", ...LENDERS].map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLender(l)}
            className="inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium transition-colors"
            style={{ borderColor: lender === l ? "var(--d-accent)" : "var(--d-line)", background: lender === l ? "var(--d-soft)" : "var(--d-panel)" }}
          >
            {l !== "All" && <span className="h-2 w-2 rounded-full" style={{ background: LENDER_COLOR[l] }} />}
            {l}
            <span className="font-mono text-[10.5px] text-d-mute">{l === "All" ? store.files.length : store.files.filter((f) => f.lender === l).length}</span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-6 gap-2">
        {STAGES.map((s) => (
          <div key={s.id} className="min-w-0">
            <div className="h-1.5 overflow-hidden rounded-full bg-d-sunk">
              <div className="desk-growx h-full rounded-full" style={{ width: `${(value(s.id) / top) * 100}%`, background: s.tone === "neutral" ? "var(--d-mute)" : `var(--d-${s.tone})` }} />
            </div>
            <p className="mt-1 truncate font-mono text-[10.5px] text-d-mute">{inr(value(s.id), { compact: true })}</p>
          </div>
        ))}
      </div>
      <Board
        columns={STAGES.map((s) => ({ id: s.id, label: s.label, tone: s.tone, hint: s.hint }))}
        items={shown}
        itemKey={(f) => f.id}
        getColumn={(f) => f.stage}
        minColumnWidth={196}
        onMove={(id, col) => {
          const f = store.files.find((x) => x.id === id);
          store.setFiles((cur) => cur.map((x) => (x.id === id ? { ...x, stage: col as Stage, days: 0 } : x)));
          const label = STAGES.find((s) => s.id === col)?.label;
          if (col === "disbursed") toast.success(`${f?.name}: disbursed`, { description: `Payout due from ${f?.lender}: ${inr(((f?.amount ?? 0) * (f?.payout ?? 0)) / 100)}` });
          desk.log(`${id} ${f?.name} → ${label}`, col === "disbursed" || col === "sanction" ? "ok" : "info");
        }}
        renderCard={(f) => {
          const d = Object.values(f.docs);
          const late = f.stage !== "disbursed" && f.days >= 9;
          return (
            <button type="button" onClick={() => setOpen(f.id)} className="block w-full text-left">
              <span className="absolute inset-y-2 left-0 w-[3px] rounded-r" style={{ background: LENDER_COLOR[f.lender] }} />
              <span className="flex items-start justify-between gap-2">
                <span className="min-w-0">
                  <span className="block truncate text-[13.5px] font-semibold">{f.name}</span>
                  <span className="block truncate text-[11.5px] text-d-mute">
                    {f.product} · {f.lender}
                  </span>
                </span>
                <DocRing done={d.filter(Boolean).length} total={d.length} />
              </span>
              <span className="mt-2 flex items-center justify-between">
                <span className="tnum font-mono text-[13px] font-semibold">{inr(f.amount, { compact: true })}</span>
                <span className="font-mono text-[10.5px]" style={{ color: late ? "var(--d-late)" : "var(--d-mute)" }}>
                  {f.days}d {late ? "· stuck" : ""}
                </span>
              </span>
            </button>
          );
        }}
      />
      <FileSheet store={store} open={open} setOpen={setOpen} />
    </div>
  );
}

function FileSheet({ store, open, setOpen }: { store: Store; open: string | null; setOpen: (id: string | null) => void }) {
  const desk = useDesk();
  const f = store.files.find((x) => x.id === open) ?? null;
  const missing = f ? Object.entries(f.docs).filter(([, v]) => !v).map(([k]) => k) : [];
  const nextStage = f ? STAGES[Math.min(STAGES.length - 1, STAGES.findIndex((s) => s.id === f.stage) + 1)] : null;
  const alt = f ? POLICY.filter((p) => p.product === f.product && p.lender !== f.lender && (f.cibil === 0 || f.cibil >= p.minCibil)) : [];

  function patch(p: Partial<LoanFile>) {
    if (!f) return;
    store.setFiles((cur) => cur.map((x) => (x.id === f.id ? { ...x, ...p } : x)));
  }

  return (
    <Sheet
      open={!!f}
      onOpenChange={(o) => !o && setOpen(null)}
      eyebrow={f ? `${f.id} · RM ${f.rm} · ${STAGES.find((s) => s.id === f.stage)?.label}` : ""}
      title={f?.name ?? ""}
      sub={f ? `${f.who} · ${f.product} ${inr(f.amount, { compact: true })} with ${f.lender}` : ""}
      footer={
        f && (
          <>
            {missing.length > 0 && (
              <Btn icon={MessageCircle} onClick={() => { toast.success(`Asked ${f.name} for ${missing.length} document${missing.length > 1 ? "s" : ""}`, { description: missing.join(", ") }); desk.log(`Doc request to ${f.name}: ${missing.join(", ")}`); }}>
                Request docs
              </Btn>
            )}
            {f.stage !== "disbursed" && nextStage && (
              <Btn
                variant="solid"
                icon={LogIn}
                disabled={missing.length > 0 && (nextStage.id === "login" || nextStage.id === "credit")}
                onClick={() => { patch({ stage: nextStage.id, days: 0 }); toast.success(`${f.name} → ${nextStage.label}`); desk.log(`${f.id} moved to ${nextStage.label}`, "ok"); setOpen(null); }}
              >
                Move to {nextStage.label}
              </Btn>
            )}
          </>
        )
      }
    >
      {f && (
        <div className="space-y-5">
          <KV items={[{ k: "CIBIL", v: f.cibil ? f.cibil : "Not pulled" }, { k: "Days in stage", v: <span style={{ color: f.days >= 9 ? "var(--d-late)" : undefined }}>{f.days}</span> }, { k: "Payout grid", v: `${f.payout}%` }, { k: "Payout on disbursal", v: inr((f.amount * f.payout) / 100) }]} />
          {f.note && <p className="rounded-[10px] border border-d-line bg-d-sunk px-3 py-2 text-[13px]">{f.note}</p>}
          <div>
            <p className="mb-1 text-[12px] font-medium text-d-mute">Document checklist for {f.lender}</p>
            <Checklist
              items={Object.entries(f.docs).map(([k, v]) => ({ id: k, label: k, sub: v ? "In the Drive folder" : "Missing", done: v }))}
              onToggle={(id) => { patch({ docs: { ...f.docs, [id]: !f.docs[id] } }); desk.log(`${f.id}: ${id} ${f.docs[id] ? "unmarked" : "received"}`); }}
            />
          </div>
          {alt.length > 0 && f.stage !== "disbursed" && (
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Other lenders that fit</p>
              <ul className="space-y-1.5">
                {alt.map((p) => (
                  <li key={p.lender} className="flex items-center gap-3 rounded-[10px] border border-d-line px-3 py-2 text-[13px]">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: LENDER_COLOR[p.lender] }} />
                    <span className="flex-1 font-medium">{p.lender}</span>
                    <span className="font-mono text-[12px] text-d-mute">{p.rate} · {p.tat}d</span>
                    <Btn size="sm" variant="ghost" icon={ArrowRightLeft} onClick={() => { patch({ lender: p.lender, payout: p.payout, days: 0, stage: f.stage === "credit" ? "login" : f.stage, note: `Moved from ${f.lender}` }); toast.success(`${f.name} switched to ${p.lender}`, { description: `${p.rate}, usual time ${p.tat} days` }); desk.log(`${f.id} switched from ${f.lender} to ${p.lender}`, "warn"); }}>
                      Switch
                    </Btn>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Sheet>
  );
}

function FilesModule({ store }: { store: Store }) {
  const logins = useDrift(38, 0.5, 5000);
  const liveFiles = store.files.filter((f) => f.stage !== "disbursed");
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Live pipeline" value={inr(liveFiles.reduce((a, f) => a + f.amount, 0), { compact: true })} hint={`${liveFiles.length} files`} icon={FolderOpen} />
        <Stat label="Logins this month" value={Math.round(logins)} delta="+6" hint="all RMs" icon={LogIn} tone="info" />
        <Stat label="Login to sanction" value="72%" delta="+4 pts" hint="last 90 days" icon={FileCheck2} tone="ok" />
        <Stat label="Stuck 9+ days" value={liveFiles.filter((f) => f.days >= 9).length} icon={GaugeIcon} tone="late" />
      </div>
      <Panel live title="Lender file board" sub="Drag to move a file; click for documents and lender options">
        <FileBoard store={store} />
      </Panel>
      <Panel title="Pipeline by lender" sub="Live files, value">
        <HBars
          data={LENDERS.map((l) => ({ label: l, value: liveFiles.filter((f) => f.lender === l).reduce((a, f) => a + f.amount, 0), sub: `${liveFiles.filter((f) => f.lender === l).length} files` })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value)}
          format={(v) => inr(v, { compact: true })}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Documents ---------------- */

function DocsModule({ store }: { store: Store }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const rows = store.files.filter((f) => f.stage !== "disbursed").map((f) => ({ f, missing: Object.entries(f.docs).filter(([, v]) => !v).map(([k]) => k) }));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Files missing documents" value={rows.filter((r) => r.missing.length).length} icon={FileCheck2} tone="warn" />
        <Stat label="Documents missing" value={rows.reduce((a, r) => a + r.missing.length, 0)} icon={FolderOpen} />
        <Stat label="Average days to complete" value="4.2" delta="-1.1" deltaGood={false} hint="since WhatsApp requests" icon={GaugeIcon} tone="ok" />
      </div>
      <Panel title="Missing documents" sub="Select files to send requests in one go">
        <DataTable
          rows={rows}
          rowKey={(r) => r.f.id}
          onRow={(r) => setOpen(r.f.id)}
          filter={{ get: (r) => (r.missing.length ? "Missing" : "Complete"), options: ["Missing", "Complete"] }}
          bulk={[{ label: "Send WhatsApp requests", run: (k) => { toast.success(`Requests sent for ${k.length} files`, { description: "Each customer gets only their missing list" }); desk.log(`Document requests sent for ${k.length} files`); } }]}
          columns={[
            { key: "id", label: "File", render: (r) => <span className="font-mono text-[12px]">{r.f.id}</span> },
            { key: "name", label: "Customer", render: (r) => <span className="font-medium">{r.f.name}</span> },
            { key: "lender", label: "Lender", render: (r) => <span className="text-d-mute">{r.f.lender}</span>, wide: true },
            { key: "prog", label: "Docs", render: (r) => { const d = Object.values(r.f.docs); return <div className="flex min-w-[110px] items-center gap-2"><Meter value={d.filter(Boolean).length} max={d.length} tone={r.missing.length ? "warn" : "ok"} /><span className="font-mono text-[11px]">{d.filter(Boolean).length}/{d.length}</span></div>; } },
            { key: "miss", label: "Missing", render: (r) => <span className="text-[12.5px]">{r.missing.join(", ") || "—"}</span> },
          ]}
        />
      </Panel>
      <FileSheet store={store} open={open} setOpen={setOpen} />
    </div>
  );
}

/* ---------------- Lender fit ---------------- */

function LendersModule() {
  const desk = useDesk();
  const [product, setProduct] = React.useState<Product>("Home loan");
  const [band, setBand] = React.useState<"680–719" | "720–749" | "750+">("720–749");
  const score = band === "750+" ? 760 : band === "720–749" ? 735 : 700;
  const rows = POLICY.filter((p) => p.product === product);
  return (
    <div className="space-y-5">
      <Panel title="Who will lend?" sub="Pick the product and the customer's CIBIL band" action={<Segmented size="sm" options={["680–719", "720–749", "750+"] as const} value={band} onChange={setBand} />}>
        <Segmented options={["Home loan", "LAP", "Business loan", "Personal loan", "Car loan"] as const} value={product} onChange={setProduct} className="mb-4" />
        <DataTable
          rows={rows}
          rowKey={(p) => p.lender}
          columns={[
            { key: "l", label: "Lender", render: (p) => <span className="inline-flex items-center gap-2 font-medium"><span className="h-2.5 w-2.5 rounded-full" style={{ background: LENDER_COLOR[p.lender] }} />{p.lender}</span> },
            { key: "r", label: "Rate from", align: "right", render: (p) => <span className="tnum font-mono">{p.rate}</span> },
            { key: "c", label: "Min CIBIL", align: "right", render: (p) => <span className="tnum font-mono">{p.minCibil}</span> },
            { key: "f", label: "Max FOIR", align: "right", render: (p) => <span className="tnum font-mono">{p.foir}%</span>, wide: true },
            { key: "t", label: "Usual days", align: "right", render: (p) => <span className="tnum font-mono">{p.tat}</span> },
            { key: "fee", label: "Fee", render: (p) => <span className="text-d-mute">{p.fee}</span>, wide: true },
            { key: "p", label: "Our payout", align: "right", render: (p) => <span className="tnum font-mono">{p.payout}%</span> },
            { key: "fit", label: "", align: "right", render: (p) => (score >= p.minCibil ? <Pill tone="ok">Fits</Pill> : <Pill tone="late">Below cut-off</Pill>) },
          ]}
          onRow={(p) => { toast(`${p.lender} · ${p.product}`, { description: score >= p.minCibil ? `Fits at CIBIL ${band}. Usually ${p.tat} days to sanction.` : `Needs ${p.minCibil}+` }); desk.log(`Checked ${p.lender} for ${p.product}`); }}
        />
      </Panel>
      <Panel title="Usual days to sanction" sub={product}>
        <Bars height={160} data={rows.map((p) => ({ label: p.lender.split(" ")[0], value: p.tat, tone: p.tat <= 3 ? "ok" : p.tat <= 8 ? "accent" : "warn" }))} format={(v) => `${v}d`} />
      </Panel>
    </div>
  );
}

/* ---------------- Payouts ---------------- */

function PayoutsModule() {
  const desk = useDesk();
  const [status, setStatus] = React.useState<Record<string, Payout["status"]>>({});
  const st = (p: Payout) => status[p.file] ?? p.status;
  const tone: Record<Payout["status"], Tone> = { Received: "ok", Invoiced: "info", Due: "warn", Disputed: "late" };
  const unpaid = PAYOUTS.filter((p) => st(p) !== "Received");
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Unpaid by lenders" value={inr(unpaid.reduce((a, p) => a + payAmt(p), 0))} hint={`${unpaid.length} files`} icon={HandCoins} tone="warn" />
        <Stat label="Received, last 60 days" value={inr(PAYOUTS.filter((p) => st(p) === "Received").reduce((a, p) => a + payAmt(p), 0))} icon={Banknote} tone="ok" />
        <Stat label="Average days to get paid" value="38" delta="+5" deltaGood={false} icon={IndianRupee} />
      </div>
      <Panel title="Unpaid by age" sub="From disbursal date">
        <AgingBar
          buckets={[
            { label: "Under 15 days", value: unpaid.filter((p) => p.age < 15).reduce((a, p) => a + payAmt(p), 0), tone: "ok" },
            { label: "15–30 days", value: unpaid.filter((p) => p.age >= 15 && p.age <= 30).reduce((a, p) => a + payAmt(p), 0), tone: "info" },
            { label: "Over 30 days", value: unpaid.filter((p) => p.age > 30).reduce((a, p) => a + payAmt(p), 0), tone: "late" },
          ]}
          format={(v) => inr(v, { compact: true })}
        />
      </Panel>
      <Panel title="Lender payouts" sub="Mark received when it lands; invoice the ones due">
        <DataTable
          rows={PAYOUTS}
          rowKey={(p) => p.file}
          columns={[
            { key: "l", label: "Lender", render: (p) => <span className="font-medium">{p.lender}</span> },
            { key: "f", label: "File", render: (p) => p.file },
            { key: "d", label: "Disbursed", align: "right", render: (p) => <span className="tnum font-mono">{inr(p.disbursed, { compact: true })}</span>, wide: true },
            { key: "pct", label: "Grid", align: "right", render: (p) => <span className="tnum font-mono">{p.pct}%</span> },
            { key: "amt", label: "Payout", align: "right", render: (p) => <span className="tnum font-mono">{inr(payAmt(p))}</span>, sort: payAmt },
            { key: "age", label: "Days", align: "right", render: (p) => <span className="tnum font-mono">{p.age}</span>, sort: (p) => p.age },
            { key: "st", label: "Status", render: (p) => <Pill tone={tone[st(p)]}>{st(p)}</Pill> },
            {
              key: "a",
              label: "",
              align: "right",
              render: (p) =>
                st(p) === "Due" ? (
                  <Btn size="sm" variant="soft" onClick={() => { setStatus((s) => ({ ...s, [p.file]: "Invoiced" })); toast.success(`Invoice raised on ${p.lender}`, { description: `${inr(payAmt(p))} + GST` }); desk.log(`Payout invoice: ${p.file}`); }}>
                    Invoice
                  </Btn>
                ) : st(p) === "Invoiced" || st(p) === "Disputed" ? (
                  <Btn size="sm" variant="ghost" onClick={() => { setStatus((s) => ({ ...s, [p.file]: "Received" })); toast.success(`${inr(payAmt(p))} received from ${p.lender}`); desk.log(`Payout received: ${p.file}`, "ok"); }}>
                    Mark received
                  </Btn>
                ) : null,
            },
          ]}
        />
      </Panel>
      <Panel title="Connector payouts" sub="Their share of November files, paid after the lender pays us">
        <ApprovalQueue
          items={[
            { id: "c1", title: "Sharma Associates", sub: "4 files, home loans, 40% share", amount: "₹38,400", meta: "Nov" },
            { id: "c2", title: "Bhawani Finserv", sub: "2 business loans, 50% share", amount: "₹21,600", meta: "Nov" },
            { id: "c3", title: "Tak Consultants", sub: "3 personal loans, 40% share", amount: "₹12,900", meta: "Nov" },
          ]}
          onDecide={(id, d) => d && desk.log(`Connector payout ${id} ${d}`)}
        />
      </Panel>
    </div>
  );
}
