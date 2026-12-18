"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  BadgeCheck,
  CalendarClock,
  CreditCard,
  FileText,
  IndianRupee,
  KeyRound,
  Laptop,
  MessageCircle,
  PackageSearch,
  RefreshCw,
  Send,
  ShieldCheck,
  Timer,
  Users,
  Wrench,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut } from "../charts";
import { ApprovalQueue, Board, DataTable } from "../data";
import { AgentsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, SearchBox, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { Decision, DeskConfig, DeskModule, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Nilgiri Infotech, Bengaluru. Fictional IT reseller and
   system integrator. OEM deal protection runs 90 days.
   ============================================================ */

const WINDOW = 90;
const OEMS = ["Tessera", "Arcline", "Halcyon", "Quill 365", "Sentra"] as const;
type Oem = (typeof OEMS)[number];
const oemMeta: Record<Oem, { what: string; color: string; pam: string }> = {
  Tessera: { what: "Laptops and desktops", color: "#0284c7", pam: "Kiran Rao" },
  Arcline: { what: "Servers and storage", color: "#7c3aed", pam: "Deepa Menon" },
  Halcyon: { what: "Firewalls and switching", color: "#ea580c", pam: "Arjun Shetty" },
  "Quill 365": { what: "Office and mail licences", color: "#0f766e", pam: "Farah Khan" },
  Sentra: { what: "Endpoint security", color: "#be123c", pam: "Vinay Hegde" },
};

type Stage = "Draft" | "Submitted" | "Approved" | "Quoted" | "PO in" | "Expired";
const STAGE_TONE: Record<Stage, Tone> = { Draft: "neutral", Submitted: "info", Approved: "accent", Quoted: "warn", "PO in": "ok", Expired: "late" };
type Deal = {
  id: string;
  customer: string;
  city: string;
  oem: Oem;
  what: string;
  value: number;
  daysLeft: number;
  stage: Stage;
  discount: number;
  margin: number;
  owner: string;
  conflict?: string;
  lines: { item: string; qty: number; price: number }[];
};

const seedDeals: Deal[] = [
  { id: "DR-2241", customer: "Mysore Polymers", city: "Mysuru", oem: "Arcline", what: "2 servers + 40 TB storage", value: 3840000, daysLeft: 28, stage: "Quoted", discount: 22, margin: 7.5, owner: "Pradeep", lines: [{ item: "Arcline R560 server, 2×Xeon, 256 GB", qty: 2, price: 1260000 }, { item: "Arcline ST40 storage array", qty: 1, price: 1080000 }, { item: "3-year onsite support", qty: 1, price: 240000 }] },
  { id: "DR-2244", customer: "Karnataka Sahakari Bank", city: "Hubballi", oem: "Halcyon", what: "Firewalls for 14 branches", value: 2260000, daysLeft: 9, stage: "Approved", discount: 18, margin: 9, owner: "Shalini", conflict: "Another partner tried to register on 3 Dec. Halcyon kept ours, filed first.", lines: [{ item: "Halcyon HF-60 firewall", qty: 14, price: 118000 }, { item: "Halcyon HF-200 at head office", qty: 1, price: 380000 }, { item: "1-year threat subscription", qty: 15, price: 15000 }] },
  { id: "DR-2247", customer: "Ananya Hospitals", city: "Bengaluru", oem: "Tessera", what: "120 laptops for doctors", value: 7440000, daysLeft: 51, stage: "Submitted", discount: 16, margin: 5.5, owner: "Pradeep", lines: [{ item: "Tessera ProBook 14, i5, 16 GB", qty: 120, price: 62000 }] },
  { id: "DR-2250", customer: "Bosky Auto Components", city: "Hosur", oem: "Sentra", what: "450 endpoint seats", value: 810000, daysLeft: 4, stage: "Quoted", discount: 14, margin: 12, owner: "Shalini", conflict: "Customer has a cheaper quote from a Chennai partner at 18% off.", lines: [{ item: "Sentra Endpoint Advanced, 1 year", qty: 450, price: 1800 }] },
  { id: "DR-2252", customer: "Greenwood Schools", city: "Bengaluru", oem: "Tessera", what: "60 lab desktops", value: 2700000, daysLeft: 70, stage: "Approved", discount: 20, margin: 6.5, owner: "Manjunath", lines: [{ item: "Tessera Tower 3, i3, 8 GB, 22-inch", qty: 60, price: 45000 }] },
  { id: "DR-2253", customer: "Prakriti Pharma", city: "Bengaluru", oem: "Quill 365", what: "220 business seats, 1 year", value: 3170000, daysLeft: 33, stage: "PO in", discount: 11, margin: 8, owner: "Manjunath", lines: [{ item: "Quill 365 Business Premium, annual", qty: 220, price: 14400 }] },
  { id: "DR-2255", customer: "RV College of Engineering", city: "Bengaluru", oem: "Arcline", what: "Storage for research lab", value: 1980000, daysLeft: 85, stage: "Draft", discount: 0, margin: 8.5, owner: "Pradeep", lines: [{ item: "Arcline ST24 storage array", qty: 1, price: 1680000 }, { item: "Install and 3-year support", qty: 1, price: 300000 }] },
  { id: "DR-2238", customer: "Sahyadri Logistics", city: "Belagavi", oem: "Halcyon", what: "SD-WAN for 9 depots", value: 1420000, daysLeft: -2, stage: "Expired", discount: 15, margin: 9.5, owner: "Shalini", lines: [{ item: "Halcyon SD-WAN edge", qty: 9, price: 138000 }, { item: "Orchestrator licence", qty: 1, price: 178000 }] },
];

type Renewal = { id: string; customer: string; item: string; days: number; value: number; status: "Due" | "Quote sent" | "Renewed" };
const seedRenewals: Renewal[] = [
  { id: "RN-01", customer: "Mysore Polymers", item: "Sentra endpoint, 180 seats", days: 6, value: 324000, status: "Quote sent" },
  { id: "RN-02", customer: "Karnataka Sahakari Bank", item: "Halcyon threat subscription, 14 units", days: 11, value: 462000, status: "Due" },
  { id: "RN-03", customer: "Greenwood Schools", item: "Quill 365 for schools, 400 seats", days: 18, value: 240000, status: "Due" },
  { id: "RN-04", customer: "Shree Balaji Textiles", item: "Tessera extended warranty, 40 laptops", days: 22, value: 136000, status: "Due" },
  { id: "RN-05", customer: "Ananya Hospitals", item: "Arcline server AMC, 6 servers", days: 27, value: 380000, status: "Quote sent" },
  { id: "RN-06", customer: "Vasavi Jewellers", item: "Quill 365 Business, 45 seats", days: 29, value: 298000, status: "Due" },
  { id: "RN-07", customer: "Bosky Auto Components", item: "Halcyon firewall subscription", days: 41, value: 210000, status: "Due" },
  { id: "RN-08", customer: "RV College of Engineering", item: "Sentra endpoint, 120 seats", days: 52, value: 145000, status: "Due" },
];

type Serial = { sn: string; model: string; customer: string; sold: string; warrantyTo: string; daysLeft: number };
const serials: Serial[] = [
  { sn: "TSR5CG4281KQ", model: "Tessera ProBook 14", customer: "Ananya Hospitals", sold: "Mar 2024", warrantyTo: "Mar 2027", daysLeft: 450 },
  { sn: "ARC9X22B0071", model: "Arcline R540 server", customer: "Ananya Hospitals", sold: "Jan 2022", warrantyTo: "Jan 2027", daysLeft: 27 },
  { sn: "HAL60FX19034", model: "Halcyon HF-60 firewall", customer: "Karnataka Sahakari Bank", sold: "Jan 2025", warrantyTo: "Jan 2027", daysLeft: 11 },
  { sn: "TSR8CD3107MM", model: "Tessera Tower 3", customer: "Greenwood Schools", sold: "Jun 2023", warrantyTo: "Jun 2026", daysLeft: -190 },
  { sn: "TSR5CG4119AA", model: "Tessera ProBook 14", customer: "Shree Balaji Textiles", sold: "Jan 2024", warrantyTo: "Jan 2027", daysLeft: 22 },
  { sn: "ARCST1200413", model: "Arcline ST12 storage", customer: "Mysore Polymers", sold: "Aug 2023", warrantyTo: "Aug 2028", daysLeft: 600 },
];

type Rma = { id: string; sn: string; customer: string; fault: string; col: "logged" | "oem" | "shipped" | "closed"; days: number };
const seedRmas: Rma[] = [
  { id: "RMA-318", sn: "TSR5CG4281KQ", customer: "Ananya Hospitals", fault: "Display flicker", col: "oem", days: 6 },
  { id: "RMA-319", sn: "ARC9X22B0071", customer: "Ananya Hospitals", fault: "Disk 3 predictive failure", col: "shipped", days: 2 },
  { id: "RMA-320", sn: "HAL60FX19034", customer: "Karnataka Sahakari Bank", fault: "PSU dead, Dharwad branch", col: "logged", days: 1 },
  { id: "RMA-321", sn: "TSR5CG4119AA", customer: "Shree Balaji Textiles", fault: "Keyboard", col: "oem", days: 9 },
  { id: "RMA-322", sn: "TSR5CG4290LP", customer: "Ananya Hospitals", fault: "Battery swelling", col: "logged", days: 0 },
  { id: "RMA-323", sn: "ARCST1200413", customer: "Mysore Polymers", fault: "Controller firmware", col: "oem", days: 4 },
  { id: "RMA-324", sn: "TSR8CD3107MM", customer: "Greenwood Schools", fault: "SMPS, out of warranty", col: "logged", days: 3 },
  { id: "RMA-312", sn: "TSR5CG3998KK", customer: "Vasavi Jewellers", fault: "Motherboard", col: "closed", days: 12 },
];

const credit = [
  { name: "Ingenia Distribution", limit: 6000000, used: 5520000, due: "₹14.8 L on 24 Dec", brands: "Tessera, Arcline" },
  { name: "Saptagiri Distributors", limit: 3500000, used: 2140000, due: "₹6.2 L on 31 Dec", brands: "Halcyon, Sentra" },
  { name: "Prism Infosystems", limit: 2500000, used: 1960000, due: "₹9.1 L on 27 Dec", brands: "Quill 365" },
];

const team: TeamMember[] = [
  { name: "Raghav Iyer", role: "Owner", status: "Busy", load: 88, focus: "Sahakari Bank extension and Ingenia credit", tasks: [{ title: "Sign Ananya laptop bid", due: "11:00" }, { title: "Call Ingenia on credit", due: "12:30" }], week: [1, 1, 1, 1, 1, 1], since: "2009" },
  { name: "Pradeep Gowda", role: "Account manager, enterprise", status: "In field", load: 84, focus: "Ananya Hospitals bid meeting", tasks: [{ title: "Ananya technical deck", due: "10:30", done: true }, { title: "RV College storage sizing", due: "4:00" }], week: [1, 1, 1, 1, 1, 0], since: "2015" },
  { name: "Shalini Nair", role: "Account manager, BFSI and mid-market", status: "Busy", load: 79, focus: "Bosky Auto price match", tasks: [{ title: "Revised Sentra quote", due: "12:00" }, { title: "Sahakari branch survey list", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Manjunath K", role: "Licensing and renewals", status: "On floor", load: 66, focus: "Prakriti Quill 365 provisioning", tasks: [{ title: "Create Prakriti tenant", due: "2:00" }, { title: "Greenwood renewal quote", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2020" },
  { name: "Ayesha Banu", role: "Support and RMA", status: "On floor", load: 72, focus: "5 RMAs open with OEMs", tasks: [{ title: "Book Halcyon PSU swap", due: "11:30" }, { title: "Battery RMA photos", due: "1:00" }], week: [1, 1, 1, 0, 1, 1], since: "2019" },
  { name: "Suresh Babu", role: "Field engineer", status: "In field", load: 81, focus: "Disk swap at Ananya data room", tasks: [{ title: "Replace disk 3", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2016" },
  { name: "Lakshmi Prasad", role: "Accounts and credit", status: "On floor", load: 60, focus: "Distributor payments this week", tasks: [{ title: "Ingenia payment plan", due: "12:00" }], week: [1, 1, 1, 1, 1, 0], since: "2017" },
];

const agents: WorkforceAgent[] = [
  { name: "Deal Guard", role: "Watches OEM deal registrations and their protection windows", icon: ShieldCheck, status: "Needs you", runsToday: 8, hoursSaved: 4.5, accuracy: 95, last: "6 min ago", skills: ["OEM portals", "Expiry", "Conflicts"], schedule: "Every 2 hours", inbox: [{ title: "Sahakari Bank expires in 9 days", detail: "Halcyon allows one 30-day extension. Draft request ready with the branch survey as proof of work." }], log: ["Sahyadri SD-WAN registration lapsed 2 days ago", "Ananya laptops still awaiting Tessera approval", "Flagged conflict on Sahakari Bank, ours stands"] },
  { name: "Renewal Clerk", role: "Builds renewal quotes 30 days before expiry", icon: RefreshCw, status: "Running", runsToday: 5, hoursSaved: 3, accuracy: 93, last: "40 min ago", skills: ["Licences", "Price lists", "Email"], schedule: "Daily 9 AM", log: ["Quote sent to Mysore Polymers for Sentra", "Greenwood seat count changed 380 → 400"] },
  { name: "Serial Keeper", role: "Matches every serial to the invoice and warranty", icon: PackageSearch, status: "Running", runsToday: 31, hoursSaved: 2.5, accuracy: 98, last: "just now", skills: ["Serials", "OEM warranty APIs", "Tally"], schedule: "On every invoice", log: ["120 serials pre-loaded for Ananya bid", "Arcline R540 warranty ends in 27 days"] },
  { name: "Credit Planner", role: "Plans distributor payments against credit lines", icon: CreditCard, status: "Needs you", runsToday: 2, hoursSaved: 2, accuracy: 90, last: "1 h ago", skills: ["Credit lines", "Cash flow"], schedule: "Daily 11 AM", inbox: [{ title: "Ingenia at 92%", detail: "Paying ₹14.8 L on 24 Dec frees room for the Mysore Polymers servers." }], log: ["Prakriti PO routed through Prism", "Saptagiri has ₹13.6 L free"] },
];

const decisions: Decision[] = [
  { id: "d-ext", kind: "Approve", title: "Extend Sahakari Bank registration by 30 days", context: "Halcyon protection on ₹22.6 L of firewalls ends in 9 days. The bank's board meets on 6 Jan. Another partner already tried to register this deal.", recommendation: "Send the extension request with the 14-branch survey attached. Halcyon allows one extension.", impact: "Protects ₹2.03 L margin", from: "Deal Guard", module: "deals", approveLabel: "Request extension" },
  { id: "d-bosky", kind: "Money", title: "Match 18% on Bosky Auto Sentra seats?", context: "Registration ends in 4 days. A Chennai partner quoted 18% off; we are at 14%. Margin at 18% drops from 12% to 8.3%.", recommendation: "Ask Sentra for 4% more on the registered deal, then quote 18%. Margin stays near 12%.", impact: "₹97k margin kept", from: "Shalini Nair", module: "deals", approveLabel: "Ask Sentra and quote" },
  { id: "d-credit", kind: "Money", title: "Pay Ingenia ₹14.8 L two days early", context: "Ingenia credit is 92% used. The Mysore Polymers servers (₹38.4 L) cannot be ordered until room opens.", recommendation: "Pay on 22 Dec instead of 24 Dec from the Prakriti advance.", impact: "Unblocks ₹38.4 L", from: "Credit Planner", module: "credit", approveLabel: "Pay early" },
  { id: "d-rereg", kind: "Risk", title: "Re-register Sahyadri Logistics SD-WAN", context: "Protection lapsed 2 days ago while the customer was on leave. Nobody else has registered it yet.", recommendation: "Re-file today with the updated 9-depot design.", impact: "₹14.2 L deal", from: "Deal Guard", module: "deals", approveLabel: "Re-file" },
  { id: "d-rma", kind: "Reply", title: "Swap Ananya's swollen-battery laptop from demo stock", context: "Dr. Rao's laptop battery is swelling. Tessera RMA takes 6–9 days. We have a demo unit of the same model.", recommendation: "Swap today, send the faulty one to Tessera, and tell the hospital IT head on WhatsApp.", from: "Ayesha Banu", module: "serials", approveLabel: "Swap today" },
  { id: "d-presales", kind: "People", title: "Put Suresh on the RV College storage demo", context: "The college wants a live demo on 8 Jan. Pradeep is tied up with the Ananya bid.", recommendation: "Assign Suresh for sizing and the demo; Pradeep joins the commercial call only.", from: "Pradeep Gowda", module: "deals", approveLabel: "Assign Suresh" },
];

/* ============================================================
   Config
   ============================================================ */

const pipeline = seedDeals.filter((d) => d.stage !== "Expired").reduce((a, d) => a + d.value, 0);

const config: DeskConfig = {
  slug: "it-products-reseller",
  company: "Nilgiri Infotech",
  brand: "Nilgiri",
  city: "Bengaluru",
  state: "KA",
  icon: Laptop,
  tagline: "5 OEMs · 3 distributors · 180 business customers · 14 people on Infantry Road",
  owner: { name: "Raghav Iyer", first: "Raghav", initials: "RI", role: "Founder" },
  theme: {
    variant: "inbox",
    paper: "#f4f7fa",
    panel: "#ffffff",
    sunk: "#e9eef3",
    ink: "#111827",
    mute: "#5b6576",
    line: "#dde4ec",
    accent: "#0369a1",
    accentInk: "#ffffff",
    soft: "#e0f2fe",
    ok: "#15803d",
    warn: "#b45309",
    late: "#dc2626",
    info: "#0284c7",
    heading: "sans",
  },
  brief:
    "Two OEM registrations run out in under 10 days, worth ₹30.7 L. Sahakari Bank needs an extension today, and Bosky Auto wants a price match. Ingenia credit is 92% used, which is holding up the Mysore Polymers servers.",
  pulse: [
    { label: "Registered pipeline", value: inr(pipeline, { compact: true }), delta: "+₹74 L", trend: [1.2, 1.4, 1.5, 1.7, 1.9, 2.0, 2.22], module: "deals" },
    { label: "Protection ends < 10 days", value: "2", delta: "+1", good: false, trend: [0, 1, 1, 1, 2, 1, 2], tone: "late", module: "deals" },
    { label: "Renewals in 30 days", value: "₹18.4 L", delta: "6", trend: [9, 11, 12, 14, 16, 17, 18.4], tone: "info", module: "renewals" },
    { label: "RMAs open", value: "7", delta: "+2", good: false, trend: [4, 5, 5, 6, 5, 6, 7], tone: "warn", module: "serials" },
    { label: "Distributor credit used", value: "80%", delta: "+6%", good: false, trend: [64, 68, 70, 72, 74, 78, 80], tone: "warn", module: "credit" },
  ],
  decisions,
  agenda: [
    { at: 9.5, title: "Deal review", detail: "8 registrations, 2 ending soon", count: 8, tone: "accent", module: "deals" },
    { at: 11, title: "Ananya Hospitals bid", detail: "120 laptops, Tessera approval pending", tone: "info", module: "deals" },
    { at: 12.5, title: "Ingenia credit call", detail: "92% used, ₹14.8 L due 24 Dec", tone: "warn", module: "credit" },
    { at: 15, title: "RMA stand-up", detail: "7 open, 1 battery swelling", count: 7, tone: "late", module: "serials" },
    { at: 17, title: "Renewal quotes out", detail: "4 due this month", count: 4, tone: "ok", module: "renewals" },
  ],
  activity: [
    { time: "11:38 AM", text: "Prakriti Pharma PO received: 220 Quill 365 seats, ₹31.7 L", tone: "ok" },
    { time: "11:05 AM", text: "Deal Guard: Sahakari Bank protection ends in 9 days", tone: "warn" },
    { time: "10:40 AM", text: "Bosky Auto shared a competing quote at 18% off", tone: "late" },
    { time: "10:12 AM", text: "Arcline approved replacement disk for Ananya, ships today", tone: "ok" },
    { time: "9:30 AM", text: "Renewal Clerk sent the Mysore Polymers Sentra quote", tone: "info" },
  ],
  asks: [
    { q: "Which registrations are about to expire?", a: "Two inside 10 days, worth ₹30.7 L:\n\n• DR-2244 Karnataka Sahakari Bank, Halcyon firewalls, ₹22.6 L: 9 days left. Board meets 6 Jan, so request the 30-day extension today.\n• DR-2250 Bosky Auto, Sentra endpoint, ₹8.1 L: 4 days left, and they hold an 18% quote from Chennai.\n\nDR-2238 Sahyadri Logistics (₹14.2 L) already lapsed 2 days ago. Nobody else has registered it, so re-file today.", sources: ["Deal registration desk", "Halcyon and Sentra partner portals"] },
    { q: "Can we match the 18% on Bosky Auto?", a: "Yes, without losing money, if Sentra funds part of it. At 14% our margin is 12% (₹97k). At 18% on our current buy price it falls to about 8.3% (₹67k).\n\nBecause the deal is registered, Sentra's deal desk usually gives 3–5% more against a competing quote. Ask for 4% and quote 18%: margin stays close to 12%.", sources: ["DR-2250", "Sentra price list"] },
    { q: "How much renews in the next 30 days?", a: "₹18.4 L across 6 customers. The two biggest are the Sahakari Bank Halcyon subscription (₹4.62 L, 11 days) and the Ananya Arcline AMC (₹3.80 L, 27 days). Quotes have gone out on 2; 4 are still to send. Mysore Polymers' Sentra renewal is in 6 days and quoted.", sources: ["Renewals", "OEM licence portals"] },
    { q: "Why is distributor credit tight?", a: "₹96.2 L used of ₹1.2 Cr (80%). Ingenia is the problem at 92%: ₹55.2 L of ₹60 L, because the Ananya demo stock and two server orders sit on it. ₹14.8 L is due on 24 Dec. Paying it 2 days early from the Prakriti advance opens room for the ₹38.4 L Mysore Polymers servers.", sources: ["Distributor statements", "Credit Planner"] },
    { q: "Is serial TSR8CD3107MM under warranty?", a: "No. Tessera Tower 3 sold to Greenwood Schools in June 2023, warranty ended June 2026, 190 days ago. RMA-324 (SMPS) is chargeable: about ₹2,400 for the part. Greenwood has 59 more of these desktops; an extended-warranty quote would be worth sending with their renewal.", sources: ["Serial Keeper", "Tessera warranty lookup"] },
  ],
  run: {
    label: "Runs every 2 hours. You can also run it now.",
    title: "Deal desk sweep",
    steps: [
      { text: "Read 8 registrations from 5 OEM partner portals", result: "2 end within 10 days, 1 lapsed" },
      { text: "Check each deal for conflicts", result: "Sahakari Bank: another partner tried, ours stands" },
      { text: "Compare quotes against competing prices", result: "Bosky Auto 4% above a rival quote" },
      { text: "Check distributor credit for deals near PO", result: "Ingenia 92% used, blocks Mysore Polymers" },
      { text: "Draft extension, re-file and price requests", result: "3 OEM requests ready" },
    ],
    outcome: "Request the Sahakari Bank extension, re-file Sahyadri Logistics and ask Sentra for 4% more on Bosky Auto. Paying Ingenia ₹14.8 L early frees room for the Mysore Polymers order.",
    actions: ["Request Halcyon extension", "Re-file Sahyadri SD-WAN", "Ask Sentra for 4%", "Pay Ingenia on 22 Dec"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function ItProductsResellerDesk() {
  const [deals, setDeals] = React.useState(seedDeals);
  const [open, setOpen] = React.useState<string | null>(null);
  const soon = deals.filter((d) => d.daysLeft <= 10 && d.stage !== "PO in").length;

  const update = React.useCallback((id: string, patch: Partial<Deal>) => setDeals((cur) => cur.map((d) => (d.id === id ? { ...d, ...patch } : d))), []);

  const fullConfig: DeskConfig = {
    ...config,
    signature: {
      title: "Deal registration desk",
      sub: "Every OEM registration on its protection runway. Left edge is where protection runs out; click a deal to act.",
      module: "deals",
      render: () => <Runway deals={deals} onOpen={setOpen} compact />,
    },
    homeExtras: () => <DealSheet deal={deals.find((d) => d.id === open) ?? null} onClose={() => setOpen(null)} update={update} />,
  };

  const modules: DeskModule[] = [
    {
      id: "deals",
      label: "Deal registrations",
      group: "Sell",
      count: soon,
      title: "Deal registration desk",
      blurb: "OEM registrations by protection left, stage and margin. Extend, quote or re-file from here.",
      icon: ShieldCheck,
      notes: ["Each dot is a registered deal, placed by days of OEM protection left. The red band is the last 10 days.", "Drag cards on the board to move a deal's stage.", "A registered deal gets the OEM's special price; lose the registration and anyone can quote it."],
      render: () => <DealsTab deals={deals} update={update} />,
    },
    { id: "renewals", label: "Renewals", group: "Sell", count: seedRenewals.filter((r) => r.days <= 30 && r.status === "Due").length, title: "Licence and AMC renewals", blurb: "Subscriptions, licences and support contracts coming up, with quotes", icon: KeyRound, render: () => <RenewalsTab /> },
    { id: "serials", label: "Serials & RMA", group: "Support", count: seedRmas.filter((r) => r.col !== "closed").length, title: "Serials, warranty and RMA", blurb: "Look up any serial we sold, its warranty, and repairs in progress with OEMs", icon: Wrench, render: () => <SerialsTab /> },
    { id: "credit", label: "Channel credit", group: "Money", count: 1, title: "Distributor credit", blurb: "Credit lines with distributors, what's due and POs waiting for room", icon: CreditCard, render: () => <CreditTab /> },
    { id: "team", label: "People", group: "Company", title: "People", blurb: "Account managers, licensing, support and field engineers", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", group: "Company", title: "Agents", blurb: "Four AI agents on registrations, renewals, serials and credit", icon: Timer, render: () => <AgentsModule agents={agents} /> },
  ];

  return <DeskShell config={fullConfig} modules={modules} />;
}

/* ============================================================
   Signature: protection runway
   ============================================================ */

function Runway({ deals, onOpen, compact }: { deals: Deal[]; onOpen: (id: string) => void; compact?: boolean }) {
  const x = (d: number) => `${(Math.max(-5, Math.min(WINDOW, d)) + 5) / (WINDOW + 5) * 100}%`;
  return (
    <div>
      <div className="relative ml-[120px] h-5 text-[10.5px] text-d-mute">
        {[0, 10, 30, 60, 90].map((t) => (
          <span key={t} className="absolute -translate-x-1/2 font-mono" style={{ left: x(t) }}>
            {t === 0 ? "ends" : `${t}d`}
          </span>
        ))}
      </div>
      <div className="space-y-1.5">
        {OEMS.map((oem) => {
          const list = deals.filter((d) => d.oem === oem);
          return (
            <div key={oem} className="flex items-center gap-0">
              <div className="w-[120px] shrink-0 pr-3">
                <p className="truncate text-[13px] font-semibold">{oem}</p>
                {!compact && <p className="truncate text-[11px] text-d-mute">{oemMeta[oem].what}</p>}
              </div>
              <div className={`relative flex-1 rounded-[10px] bg-d-sunk ${compact ? "h-11" : "h-14"}`}>
                <div className="absolute inset-y-0 rounded-l-[10px]" style={{ left: 0, width: x(10), background: "color-mix(in oklab, var(--d-late) 12%, transparent)" }} />
                <div className="absolute inset-y-0 w-px bg-d-late/60" style={{ left: x(0) }} />
                {list.map((d, i) => {
                  const r = Math.max(14, Math.min(26, 10 + Math.sqrt(d.value / 100000) * 2));
                  const hot = d.daysLeft <= 10 && d.stage !== "PO in";
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onOpen(d.id)}
                      title={`${d.customer} · ${inr(d.value, { compact: true })} · ${d.daysLeft}d`}
                      className="desk-rise group absolute top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-d-panel font-mono text-[9.5px] font-bold text-white shadow-md transition-transform hover:z-10 hover:scale-110"
                      style={{ left: x(d.daysLeft), width: r, height: r, background: d.stage === "Expired" ? "var(--d-mute)" : oemMeta[oem].color, animationDelay: `${i * 70}ms`, marginTop: i % 2 ? 4 : -4 }}
                    >
                      {hot && <span className="desk-ping absolute -inset-1 rounded-full ring-2 ring-d-late" />}
                      {d.stage === "PO in" ? "✓" : ""}
                      <span className="pointer-events-none absolute left-1/2 top-full z-20 mt-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-d-ink px-2 py-1 text-[11px] font-medium text-d-paper group-hover:block">
                        {d.customer} · {inr(d.value, { compact: true })}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-4 pl-[120px] text-[11.5px] text-d-mute">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full ring-2 ring-d-late" /> ends within 10 days</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-d-mute" /> lapsed</span>
        <span>Dot size = deal value · ✓ = PO received</span>
      </div>
    </div>
  );
}

function DealSheet({ deal, onClose, update }: { deal: Deal | null; onClose: () => void; update: (id: string, patch: Partial<Deal>) => void }) {
  const desk = useDesk();
  const marginAmt = deal ? (deal.value * deal.margin) / 100 : 0;
  function act(patch: Partial<Deal>, msg: string, tone?: Tone) {
    if (!deal) return;
    update(deal.id, patch);
    toast.success(msg, { description: `${deal.id} · ${deal.customer}` });
    desk.log(`${deal.id} ${deal.customer}: ${msg}`, tone);
    onClose();
  }
  return (
    <Sheet
      open={!!deal}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={deal ? `${deal.id} · ${deal.oem} · ${oemMeta[deal.oem].pam} (OEM partner manager)` : ""}
      title={deal?.customer ?? ""}
      sub={deal ? `${deal.what} · ${deal.city} · owner ${deal.owner}` : ""}
      width={520}
      footer={
        deal && (
          <>
            {deal.stage === "Expired" ? (
              <Btn variant="solid" icon={RefreshCw} onClick={() => act({ stage: "Submitted", daysLeft: WINDOW }, "Re-filed with the OEM", "info")}>
                Re-file registration
              </Btn>
            ) : (
              <>
                <Btn icon={CalendarClock} onClick={() => act({ daysLeft: deal.daysLeft + 30 }, "30-day extension requested", "info")}>
                  Extend 30 days
                </Btn>
                {deal.stage !== "Quoted" && deal.stage !== "PO in" && (
                  <Btn icon={Send} onClick={() => act({ stage: deal.stage === "Draft" ? "Submitted" : "Quoted" }, deal.stage === "Draft" ? "Submitted to the OEM portal" : "Quote sent on email and WhatsApp")}>
                    {deal.stage === "Draft" ? "Submit to OEM" : "Send quote"}
                  </Btn>
                )}
                {deal.stage !== "PO in" && (
                  <Btn variant="solid" icon={BadgeCheck} onClick={() => act({ stage: "PO in" }, "PO received", "ok")}>
                    Mark PO in
                  </Btn>
                )}
              </>
            )}
          </>
        )
      }
    >
      {deal && (
        <div className="space-y-5">
          <KV
            items={[
              { k: "Deal value", v: inr(deal.value) },
              { k: "Stage", v: <Pill tone={STAGE_TONE[deal.stage]}>{deal.stage}</Pill> },
              { k: "Protection left", v: deal.daysLeft < 0 ? <span className="text-d-late">Lapsed {-deal.daysLeft} days ago</span> : `${deal.daysLeft} of ${WINDOW} days` },
              { k: "OEM special discount", v: deal.discount ? `${deal.discount}% off list` : "Not priced yet" },
              { k: "Our margin", v: `${deal.margin}% · ${inr(marginAmt, { compact: true })}` },
              { k: "Distributor", v: credit.find((c) => c.brands.includes(deal.oem.split(" ")[0]))?.name ?? "—" },
            ]}
          />
          <Meter value={Math.max(0, deal.daysLeft)} max={WINDOW} tone={deal.daysLeft <= 10 ? "late" : deal.daysLeft <= 30 ? "warn" : "ok"} height={8} />
          {deal.conflict && <p className="rounded-[12px] bg-[color-mix(in_oklab,var(--d-warn)_12%,transparent)] p-3 text-[12.5px] leading-relaxed">{deal.conflict}</p>}
          <div>
            <p className="mb-2 text-[12px] font-medium text-d-mute">Bill of material</p>
            <ul className="divide-y divide-d-line rounded-[12px] border border-d-line text-[13px]">
              {deal.lines.map((l) => (
                <li key={l.item} className="flex items-center justify-between gap-3 px-3 py-2">
                  <span className="min-w-0 truncate">{l.item}</span>
                  <span className="tnum shrink-0 font-mono text-[12px] text-d-mute">
                    {l.qty} × {inr(l.price, { compact: true })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Sheet>
  );
}

function DealsTab({ deals, update }: { deals: Deal[]; update: (id: string, patch: Partial<Deal>) => void }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [view, setView] = React.useState<"Runway" | "Board">("Runway");
  const weighted = useDrift(Math.round(pipeline * 0.46), 20000, 3000);
  const live = deals.filter((d) => d.stage !== "Expired");
  const margin = live.reduce((a, d) => a + (d.value * d.margin) / 100, 0);
  const cols: { id: Stage; label: string; tone: Tone }[] = (["Draft", "Submitted", "Approved", "Quoted", "PO in", "Expired"] as Stage[]).map((s) => ({ id: s, label: s, tone: STAGE_TONE[s] }));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Registered pipeline" value={inr(live.reduce((a, d) => a + d.value, 0), { compact: true })} hint={`${live.length} deals`} icon={ShieldCheck} />
        <Stat label="Weighted by stage" value={inr(weighted, { compact: true })} hint="live from OEM portals" icon={IndianRupee} trend={[0.7, 0.8, 0.86, 0.92, 0.98, 1.0, weighted / 1e7]} />
        <Stat label="Margin if all close" value={inr(margin, { compact: true })} hint={`${((margin / Math.max(1, live.reduce((a, d) => a + d.value, 0))) * 100).toFixed(1)}% blended`} icon={BadgeCheck} tone="ok" />
        <Stat label="Ending within 10 days" value={deals.filter((d) => d.daysLeft >= 0 && d.daysLeft <= 10 && d.stage !== "PO in").length} hint="extend or close" icon={AlertTriangle} tone="late" />
      </div>
      <Panel live title="Protection runway" sub="Deals by days of OEM protection left" action={<Segmented size="sm" options={["Runway", "Board"] as const} value={view} onChange={setView} />}>
        {view === "Runway" ? (
          <Runway deals={deals} onOpen={setOpen} />
        ) : (
          <Board
            columns={cols}
            items={deals}
            itemKey={(d) => d.id}
            getColumn={(d) => d.stage}
            minColumnWidth={190}
            onMove={(id, col) => {
              update(id, { stage: col as Stage });
              toast.success(`${id} moved to ${col}`);
              desk.log(`${id} moved to ${col}`);
            }}
            renderCard={(d) => (
              <button type="button" onClick={() => setOpen(d.id)} className="block w-full text-left">
                <p className="flex items-center gap-1.5 text-[11px] text-d-mute">
                  <span className="h-2 w-2 rounded-full" style={{ background: oemMeta[d.oem].color }} />
                  {d.oem} · {d.id}
                </p>
                <p className="mt-0.5 text-[13px] font-semibold leading-snug">{d.customer}</p>
                <p className="mt-1 flex justify-between text-[12px]">
                  <span className="tnum font-mono">{inr(d.value, { compact: true })}</span>
                  <span className={d.daysLeft <= 10 ? "text-d-late" : "text-d-mute"}>{d.daysLeft < 0 ? "lapsed" : `${d.daysLeft}d left`}</span>
                </p>
              </button>
            )}
          />
        )}
      </Panel>
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <Panel title="All registrations" sub="Click a row to extend, quote or close">
          <DataTable
            rows={deals}
            rowKey={(d) => d.id}
            search={(d) => `${d.id} ${d.customer} ${d.oem}`}
            searchPlaceholder="Search deal, customer or OEM"
            filter={{ get: (d) => d.oem, options: [...OEMS] }}
            onRow={(d) => setOpen(d.id)}
            columns={[
              { key: "id", label: "Reg.", render: (d) => <span className="font-mono text-[12px]">{d.id}</span> },
              { key: "c", label: "Customer", render: (d) => <span className="font-medium">{d.customer}</span>, sort: (d) => d.customer },
              { key: "o", label: "OEM", render: (d) => <span className="text-d-mute">{d.oem}</span>, wide: true },
              { key: "v", label: "Value", align: "right", render: (d) => <span className="tnum font-mono">{inr(d.value, { compact: true })}</span>, sort: (d) => d.value },
              { key: "l", label: "Days left", align: "right", render: (d) => <span className="tnum font-mono" style={{ color: d.daysLeft <= 10 ? "var(--d-late)" : undefined }}>{d.daysLeft}</span>, sort: (d) => d.daysLeft },
              { key: "s", label: "Stage", render: (d) => <Pill tone={STAGE_TONE[d.stage]}>{d.stage}</Pill> },
            ]}
          />
        </Panel>
        <Panel title="Pipeline by OEM" sub="Registered value">
          <Donut
            center={inr(live.reduce((a, d) => a + d.value, 0), { compact: true })}
            sub="registered"
            segments={OEMS.map((o, i) => ({ label: o, value: live.filter((d) => d.oem === o).reduce((a, d) => a + d.value, 0), tone: (["info", "accent", "warn", "ok", "late"] as const)[i] }))}
          />
        </Panel>
      </div>
      <DealSheet deal={deals.find((d) => d.id === open) ?? null} onClose={() => setOpen(null)} update={update} />
    </div>
  );
}

/* ============================================================
   Renewals
   ============================================================ */

function RenewalsTab() {
  const desk = useDesk();
  const [list, setList] = React.useState(seedRenewals);
  const [open, setOpen] = React.useState<Renewal | null>(null);
  const in30 = list.filter((r) => r.days <= 30);
  function setStatus(id: string, status: Renewal["status"]) {
    setList((cur) => cur.map((r) => (r.id === id ? { ...r, status } : r)));
    const r = list.find((x) => x.id === id);
    toast.success(status === "Renewed" ? "Marked renewed" : "Renewal quote sent", { description: r?.customer });
    desk.log(`${r?.customer}: renewal ${status === "Renewed" ? "closed" : "quote sent"}`, status === "Renewed" ? "ok" : "info");
    setOpen(null);
  }
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Due in 30 days" value={inr(in30.reduce((a, r) => a + r.value, 0), { compact: true })} hint={`${in30.length} contracts`} icon={KeyRound} />
        <Stat label="Quotes still to send" value={list.filter((r) => r.status === "Due" && r.days <= 30).length} icon={Send} tone="warn" />
        <Stat label="Renewed this quarter" value="₹42.6 L" delta="+18%" hint="91% retention" icon={RefreshCw} tone="ok" />
        <Stat label="Next 7 days" value={list.filter((r) => r.days <= 7).length} hint="Mysore Polymers" icon={CalendarClock} tone="late" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <Panel title="Renewals" sub="Click a row to send the quote or mark it renewed">
          <DataTable
            rows={list}
            rowKey={(r) => r.id}
            search={(r) => `${r.customer} ${r.item}`}
            searchPlaceholder="Search customer or product"
            filter={{ get: (r) => r.status, options: ["Due", "Quote sent", "Renewed"] }}
            onRow={setOpen}
            bulk={[{ label: "Send renewal quotes", run: (keys) => { setList((cur) => cur.map((r) => (keys.includes(r.id) && r.status === "Due" ? { ...r, status: "Quote sent" } : r))); toast.success(`${keys.length} renewal quotes sent`); desk.log(`${keys.length} renewal quotes sent`); } }]}
            columns={[
              { key: "c", label: "Customer", render: (r) => <span className="font-medium">{r.customer}</span>, sort: (r) => r.customer },
              { key: "i", label: "What", render: (r) => <span className="text-d-mute">{r.item}</span>, wide: true },
              { key: "d", label: "In", align: "right", render: (r) => <span className="tnum font-mono" style={{ color: r.days <= 7 ? "var(--d-late)" : undefined }}>{r.days}d</span>, sort: (r) => r.days },
              { key: "v", label: "Value", align: "right", render: (r) => <span className="tnum font-mono">{inr(r.value, { compact: true })}</span>, sort: (r) => r.value },
              { key: "s", label: "Status", render: (r) => <Pill tone={r.status === "Renewed" ? "ok" : r.status === "Quote sent" ? "info" : "warn"}>{r.status}</Pill> },
            ]}
          />
        </Panel>
        <Panel title="Renewals by week" sub="Value falling due">
          <Bars height={200} format={(v) => `₹${v}L`} data={[{ label: "Wk 1", value: 3.2, tone: "late" }, { label: "Wk 2", value: 4.6, tone: "warn" }, { label: "Wk 3", value: 3.8, tone: "accent" }, { label: "Wk 4", value: 6.8, tone: "accent" }, { label: "Wk 6", value: 2.1, tone: "info" }, { label: "Wk 8", value: 1.5, tone: "info" }]} />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.id} · due in ${open.days} days` : ""}
        title={open?.customer ?? ""}
        sub={open?.item}
        footer={
          open && (
            <>
              <Btn icon={Send} onClick={() => setStatus(open.id, "Quote sent")}>Send quote</Btn>
              <Btn variant="solid" icon={BadgeCheck} onClick={() => setStatus(open.id, "Renewed")}>Mark renewed</Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Value", v: inr(open.value) }, { k: "Status", v: open.status }, { k: "Last year", v: inr(open.value * 0.93) }, { k: "Price change", v: "+7% OEM list" }]} />
            <p className="rounded-[12px] bg-d-soft p-3 text-[12.5px] leading-relaxed">Renewal Clerk suggests adding a 3-year option at 8% less per year. Customers who renewed for 3 years last quarter: 4 of 11.</p>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ============================================================
   Serials, warranty and RMA
   ============================================================ */

function SerialsTab() {
  const desk = useDesk();
  const [q, setQ] = React.useState("");
  const [rmas, setRmas] = React.useState(seedRmas);
  const hit = q.trim().length >= 3 ? serials.filter((s) => s.sn.toLowerCase().includes(q.trim().toLowerCase()) || s.customer.toLowerCase().includes(q.trim().toLowerCase())) : [];
  return (
    <div className="space-y-5">
      <Panel icon={PackageSearch} title="Serial lookup" sub="Type a serial or customer. Every unit we've sold since 2019 is matched to its invoice.">
        <SearchBox value={q} onChange={setQ} placeholder="e.g. TSR8CD3107MM or Ananya" className="max-w-md" />
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {(hit.length ? hit : q ? [] : serials.slice(0, 4)).map((s) => {
            const tone: Tone = s.daysLeft < 0 ? "late" : s.daysLeft <= 30 ? "warn" : "ok";
            return (
              <div key={s.sn} className="desk-rise rounded-[12px] border border-d-line p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[12.5px] font-semibold">{s.sn}</p>
                    <p className="text-[12.5px]">{s.model}</p>
                    <p className="text-[11.5px] text-d-mute">{s.customer} · sold {s.sold}</p>
                  </div>
                  <Pill tone={tone}>{s.daysLeft < 0 ? "Out of warranty" : `${s.daysLeft}d left`}</Pill>
                </div>
                <div className="mt-2 flex gap-2">
                  <Btn size="sm" icon={Wrench} onClick={() => { setRmas((cur) => [{ id: `RMA-${325 + cur.length - 8}`, sn: s.sn, customer: s.customer, fault: "New complaint", col: "logged", days: 0 }, ...cur]); toast.success("RMA logged", { description: s.sn }); desk.log(`RMA logged for ${s.sn} (${s.customer})`, "warn"); }}>
                    Log RMA
                  </Btn>
                  {s.daysLeft <= 30 && (
                    <Btn size="sm" variant="soft" icon={FileText} onClick={() => { toast.success("Extended warranty quote sent", { description: s.customer }); desk.log(`Extended warranty quoted to ${s.customer}`); }}>
                      Quote extension
                    </Btn>
                  )}
                </div>
              </div>
            );
          })}
          {q && hit.length === 0 && q.trim().length >= 3 && <p className="text-[13px] text-d-mute">No serial matches. Serial Keeper can check OEM records for units bought elsewhere.</p>}
        </div>
      </Panel>
      <Panel title="Repairs with OEMs" sub="Drag a card as it moves. Over 7 days with the OEM goes to the owner.">
        <Board
          columns={[
            { id: "logged", label: "Logged", tone: "info" },
            { id: "oem", label: "With OEM", tone: "warn" },
            { id: "shipped", label: "Replacement shipped", tone: "accent" },
            { id: "closed", label: "Closed", tone: "ok" },
          ]}
          items={rmas}
          itemKey={(r) => r.id}
          getColumn={(r) => r.col}
          minColumnWidth={200}
          onMove={(id, col) => {
            setRmas((cur) => cur.map((r) => (r.id === id ? { ...r, col: col as Rma["col"] } : r)));
            toast.success(`${id} updated`);
            desk.log(`${id} moved to ${col}`);
          }}
          renderCard={(r) => (
            <div>
              <p className="font-mono text-[11px] text-d-mute">{r.id} · {r.sn}</p>
              <p className="mt-0.5 text-[13px] font-semibold">{r.customer}</p>
              <p className="text-[12px] text-d-mute">{r.fault}</p>
              <p className="mt-1 text-[11.5px]" style={{ color: r.days > 7 && r.col === "oem" ? "var(--d-late)" : "var(--d-mute)" }}>{r.days} days</p>
            </div>
          )}
        />
      </Panel>
    </div>
  );
}

/* ============================================================
   Distributor credit
   ============================================================ */

function CreditTab() {
  const desk = useDesk();
  const used = credit.reduce((a, c) => a + c.used, 0);
  const limit = credit.reduce((a, c) => a + c.limit, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Credit used" value={`${Math.round((used / limit) * 100)}%`} hint={`${inr(used, { compact: true })} of ${inr(limit, { compact: true })}`} icon={CreditCard} tone="warn" />
        <Stat label="Due this fortnight" value="₹30.1 L" hint="3 distributors" icon={CalendarClock} />
        <Stat label="Customer receivables" value="₹64.8 L" hint="₹11.2 L over 60 days" icon={IndianRupee} />
        <Stat label="POs waiting for credit" value="2" hint="₹46.5 L" icon={AlertTriangle} tone="late" />
      </div>
      <Panel title="Credit lines" sub="Click a line to plan a payment">
        <div className="grid gap-4 md:grid-cols-3">
          {credit.map((c) => {
            const pct = Math.round((c.used / c.limit) * 100);
            return (
              <button key={c.name} type="button" onClick={() => { toast(`${c.name}: ${inr(c.limit - c.used, { compact: true })} free`, { description: `Next payment ${c.due}` }); }} className="desk-rise rounded-[14px] border border-d-line p-4 text-left hover:bg-d-sunk/60">
                <p className="text-[14px] font-semibold">{c.name}</p>
                <p className="text-[11.5px] text-d-mute">{c.brands}</p>
                <p className="desk-h tnum mt-3 text-[26px] font-semibold">{pct}%</p>
                <Meter value={c.used} max={c.limit} tone={pct >= 90 ? "late" : pct >= 75 ? "warn" : "ok"} className="mt-2" />
                <p className="mt-2 text-[12px] text-d-mute">{inr(c.used, { compact: true })} of {inr(c.limit, { compact: true })} · next {c.due}</p>
              </button>
            );
          })}
        </div>
      </Panel>
      <Panel icon={MessageCircle} title="Orders waiting on distributor credit" sub="Approve to place the order once room is available">
        <ApprovalQueue
          items={[
            { id: "p1", title: "Mysore Polymers servers via Ingenia", sub: "Needs ₹38.4 L; Ingenia has ₹4.8 L free until the 22 Dec payment", amount: inr(3840000), meta: "Ingenia", tone: "late" },
            { id: "p2", title: "Bosky Auto Sentra seats via Saptagiri", sub: "Fits in Saptagiri's ₹13.6 L free, once Bosky's PO lands", amount: inr(810000), meta: "Saptagiri", tone: "ok" },
          ]}
          approveLabel="Place order"
          onDecide={(id, d) => d && desk.log(`${id === "p1" ? "Mysore Polymers" : "Bosky Auto"} distributor order ${d}`)}
        />
      </Panel>
    </div>
  );
}
