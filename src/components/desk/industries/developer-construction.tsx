"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Bot,
  Building2,
  Camera,
  CheckCheck,
  ClipboardCheck,
  FileText,
  Gauge as GaugeIcon,
  HardHat,
  IndianRupee,
  Landmark,
  Layers,
  MessageCircle,
  Plug,
  Receipt,
  Send,
  ShieldCheck,
  Truck,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut, HBars } from "../charts";
import { AgingBar, ApprovalQueue, Checklist, Countdown, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat, toneVar } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Dhauli Habitat, Bhubaneswar. Fictional mid-size developer.
   One live project: Dhauli Sky Gardens, Patia. Three towers, 4 flats a floor.
   Construction-linked plan: every slab cast raises a 3% demand on sold flats.
   ============================================================ */

const STAGES = ["Not started", "Shuttering", "Slab cast", "Brickwork", "Plaster", "Finishing"] as const;
type Stage = (typeof STAGES)[number];
const stageTone: Record<Stage, Tone> = { "Not started": "neutral", Shuttering: "warn", "Slab cast": "accent", Brickwork: "info", Plaster: "ok", Finishing: "ok" };
const stageFill: Record<Stage, string> = {
  "Not started": "var(--d-sunk)",
  Shuttering: "color-mix(in oklab, var(--d-warn) 55%, var(--d-panel))",
  "Slab cast": "color-mix(in oklab, var(--d-accent) 30%, var(--d-panel))",
  Brickwork: "color-mix(in oklab, var(--d-accent) 58%, var(--d-panel))",
  Plaster: "color-mix(in oklab, var(--d-accent) 85%, var(--d-panel))",
  Finishing: "var(--d-ok)",
};

type Tower = { id: "A" | "B" | "C"; name: string; floors: number; seed: number; k: number; cast: number; brick: number; plaster: number; finish: number; engineer: string; pour: string };

const SEED_TOWERS: Tower[] = [
  { id: "A", name: "Tower A · Kharavela", floors: 14, seed: 1, k: 5, cast: 11, brick: 8, plaster: 4, finish: 0, engineer: "Sibasis Rath", pour: "Slab 12 pour Tue, 22 Dec" },
  { id: "B", name: "Tower B · Ashoka", floors: 14, seed: 2, k: 4, cast: 8, brick: 4, plaster: 0, finish: 0, engineer: "Pritam Dash", pour: "Slab 9 shuttering 60% done" },
  { id: "C", name: "Tower C · Konark", floors: 11, seed: 3, k: 6, cast: 11, brick: 11, plaster: 9, finish: 5, engineer: "Sibasis Rath", pour: "Topped out · finishing floors 1–5" },
];

const SLAB_PCT = 0.03;
const BUYERS = ["Sasmita Behera", "Pradeep Mohapatra", "Ananya Nayak", "Rakesh Swain", "Lopamudra Das", "Bijay Sahoo", "Smruti Ranjan Panda", "Itishree Mishra", "Subrat Rout", "Priyanka Jena", "Ashutosh Tripathy", "Manas Senapati", "Gitanjali Pradhan", "Deepak Acharya"];
const BANKS = ["SBI Saheed Nagar", "HDFC Patia", "Union Bank Jaydev Vihar", "UCO Bank Unit 4", "Self-funded", "ICICI Nayapalli"];

function isSold(t: Tower, floor: number, unit: number) {
  return (floor * 3 + unit * 5 + t.seed) % 7 < t.k;
}
function flatValue(unit: number) {
  return unit === 1 || unit === 4 ? 8200000 : 5800000;
}
function flatType(unit: number) {
  return unit === 1 || unit === 4 ? "3 BHK · 1,640 sq ft" : "2 BHK · 1,180 sq ft";
}
function stageOf(t: Tower, floor: number): Stage {
  if (floor <= t.finish) return "Finishing";
  if (floor <= t.plaster) return "Plaster";
  if (floor <= t.brick) return "Brickwork";
  if (floor <= t.cast) return "Slab cast";
  if (floor === t.cast + 1) return "Shuttering";
  return "Not started";
}
function flatNo(t: Tower, floor: number, unit: number) {
  return `${t.id}-${floor}0${unit}`;
}
function buyerOf(t: Tower, floor: number, unit: number) {
  return BUYERS[(floor * 4 + unit + t.seed * 5) % BUYERS.length];
}
function soldValue(t: Tower) {
  let v = 0;
  for (let f = 1; f <= t.floors; f++) for (let u = 1; u <= 4; u++) if (isSold(t, f, u)) v += flatValue(u);
  return v;
}
function soldCount(t: Tower) {
  let c = 0;
  for (let f = 1; f <= t.floors; f++) for (let u = 1; u <= 4; u++) if (isSold(t, f, u)) c++;
  return c;
}

type Demand = { no: string; flat: string; buyer: string; milestone: string; amount: number; raised: string; days: number; bank: string; status: "Paid" | "Due" | "Overdue" | "Bank disbursal" };
const SEED_DEMANDS: Demand[] = [
  { no: "DH/DL/0412", flat: "A-1101", buyer: "Rakesh Swain", milestone: "Tower A slab 11", amount: 246000, raised: "4 Dec", days: 14, bank: "SBI Saheed Nagar", status: "Bank disbursal" },
  { no: "DH/DL/0413", flat: "A-1104", buyer: "Lopamudra Das", milestone: "Tower A slab 11", amount: 246000, raised: "4 Dec", days: 14, bank: "Self-funded", status: "Paid" },
  { no: "DH/DL/0398", flat: "A-0602", buyer: "Bijay Sahoo", milestone: "Tower A slab 10", amount: 174000, raised: "16 Nov", days: 32, bank: "HDFC Patia", status: "Overdue" },
  { no: "DH/DL/0391", flat: "B-0403", buyer: "Itishree Mishra", milestone: "Tower B slab 8", amount: 174000, raised: "9 Nov", days: 39, bank: "UCO Bank Unit 4", status: "Overdue" },
  { no: "DH/DL/0388", flat: "B-0701", buyer: "Subrat Rout", milestone: "Tower B slab 8", amount: 246000, raised: "9 Nov", days: 39, bank: "Union Bank Jaydev Vihar", status: "Bank disbursal" },
  { no: "DH/DL/0376", flat: "C-0904", buyer: "Priyanka Jena", milestone: "Tower C brickwork", amount: 410000, raised: "21 Oct", days: 58, bank: "Self-funded", status: "Overdue" },
  { no: "DH/DL/0415", flat: "C-0302", buyer: "Ashutosh Tripathy", milestone: "Tower C plaster", amount: 290000, raised: "8 Dec", days: 10, bank: "ICICI Nayapalli", status: "Due" },
  { no: "DH/DL/0416", flat: "C-0201", buyer: "Manas Senapati", milestone: "Tower C plaster", amount: 410000, raised: "8 Dec", days: 10, bank: "SBI Saheed Nagar", status: "Due" },
  { no: "DH/DL/0402", flat: "A-0304", buyer: "Gitanjali Pradhan", milestone: "Tower A slab 10", amount: 246000, raised: "16 Nov", days: 32, bank: "HDFC Patia", status: "Paid" },
  { no: "DH/DL/0369", flat: "B-1102", buyer: "Deepak Acharya", milestone: "Tower B slab 7", amount: 222000, raised: "12 Oct", days: 67, bank: "Self-funded", status: "Overdue" },
  { no: "DH/DL/0417", flat: "A-0201", buyer: "Sasmita Behera", milestone: "Tower A brickwork 8", amount: 410000, raised: "11 Dec", days: 7, bank: "SBI Saheed Nagar", status: "Due" },
];

type RaBill = { id: string; contractor: string; pkg: string; ra: string; measured: string; gross: number; certifiedBy: string; note: string };
const RA_BILLS: RaBill[] = [
  { id: "RA-KSW-09", contractor: "Kalinga Shuttering Works", pkg: "Formwork", ra: "RA 9", measured: "2,410 sq m shuttering, A slab 11", gross: 1184000, certifiedBy: "Sibasis Rath", note: "Rate ₹491/sq m as per WO; 2% less than RA 8 after deshuttering delay" },
  { id: "RA-JMC-06", contractor: "Jagannath Masonry Contractors", pkg: "Brickwork", ra: "RA 6", measured: "318 cu m fly-ash brick, A floors 7–8", gross: 1462000, certifiedBy: "Sibasis Rath", note: "Wastage 4.1% vs 3% allowed: recover ₹18,400" },
  { id: "RA-UPM-04", contractor: "Utkal Plumbing & Sanitary", pkg: "Plumbing", ra: "RA 4", measured: "Concealed lines, C floors 1–5", gross: 642000, certifiedBy: "Pritam Dash", note: "Pressure test passed on all 20 flats" },
  { id: "RA-KEL-03", contractor: "Konark Electricals", pkg: "Electrical", ra: "RA 3", measured: "Conduiting, A floors 5–8", gross: 388000, certifiedBy: "Pritam Dash", note: "First bill after rate revision" },
];

const PACKAGES = [
  { name: "Structure (RMC + steel)", budget: 318000000, spent: 214000000 },
  { name: "Formwork", budget: 42000000, spent: 30800000 },
  { name: "Brickwork", budget: 38000000, spent: 17900000 },
  { name: "Plumbing", budget: 21000000, spent: 6400000 },
  { name: "Electrical", budget: 26000000, spent: 5100000 },
  { name: "Finishing & tiles", budget: 54000000, spent: 4200000 },
];

const RERA_ITEMS = [
  { id: "r1", label: "Q3 progress report (QPR) to ORERA", sub: "Due 15 Jan · photos and slab dates for all 3 towers", done: false },
  { id: "r2", label: "Engineer's certificate: % completion per tower", sub: "Pritam drafted, needs site visit by structural consultant", done: false },
  { id: "r3", label: "CA certificate for RERA account withdrawal", sub: "Withdrawals up to 70% of collections, against cost incurred", done: true },
  { id: "r4", label: "Architect's certificate (Form 1)", sub: "Signed 2 Dec by Aparajita Kar & Associates", done: true },
  { id: "r5", label: "Update unsold inventory on the ORERA portal", sub: "46 flats unsold after 3 bookings this quarter", done: false },
  { id: "r6", label: "Fire NOC provisional for Tower C (height 36 m)", sub: "Applied 24 Nov at Odisha Fire Services", done: false },
];

const team: TeamMember[] = [
  { name: "Debasish Pattnaik", role: "Managing Director", status: "Busy", load: 92, focus: "Contractor bills and the SBI project-loan tranche", tasks: [{ title: "Approve 4 RA bills", due: "11:00" }, { title: "SBI tranche 3 meeting", due: "3:00" }, { title: "Tower B slab review", due: "5:30" }], week: [1, 1, 1, 1, 1, 1], since: "2009" },
  { name: "Sibasis Rath", role: "Project manager", status: "In field", load: 88, focus: "Tower A slab 12 pour on Tuesday, RMC booked", tasks: [{ title: "Cube test results slab 11", due: "12:00", done: true }, { title: "Shuttering check A-12", due: "4:00" }, { title: "Labour count for pour", due: "6:00" }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
  { name: "Pritam Dash", role: "Site engineer, Tower B & MEP", status: "On floor", load: 76, focus: "Tower B shuttering 60% done", tasks: [{ title: "Measurement sheet RA-KEL-03", due: "10:30", done: true }, { title: "Plumbing pressure test C-floor 6", due: "2:00" }], week: [1, 1, 1, 0, 1, 1], since: "2019" },
  { name: "Rashmita Sahu", role: "Sales head", status: "Busy", load: 81, focus: "3 site visits on Saturday, 46 flats unsold", tasks: [{ title: "Call back 9 portal leads", due: "1:00" }, { title: "Revised price sheet B 9–14", due: "4:00" }], week: [1, 1, 1, 1, 1, 0], since: "2017" },
  { name: "Ajit Kumar Barik", role: "CRM & collections", status: "On floor", load: 84, focus: "Overdue demand letters, 4 buyers", tasks: [{ title: "Call Deepak Acharya (67 days)", due: "11:30" }, { title: "Bank disbursal follow-up, 2 files", due: "3:30" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Suchitra Mallick", role: "Accounts & RERA", status: "On floor", load: 70, focus: "RERA account reconciliation for QPR", tasks: [{ title: "70% account statement", due: "Mon" }, { title: "TDS 194C on RA bills", due: "Fri" }], week: [1, 1, 1, 1, 1, 1], since: "2016" },
];

const agents: WorkforceAgent[] = [
  { name: "Demand Raiser", role: "Raises slab-linked demand letters the day a slab is cast", icon: FileText, status: "Needs you", runsToday: 3, hoursSaved: 6, accuracy: 97, last: "12 min ago", skills: ["Payment plan", "Tally", "WhatsApp"], schedule: "On every slab cast entry", inbox: [{ title: "Tower A slab 12: 40 letters, ₹84 L", detail: "Ready to send the moment Sibasis marks the pour done on Tuesday." }], log: ["Raised 3 Tower C plaster demands", "Re-sent DH/DL/0391 with bank letterhead", "Matched 2 SBI disbursals to flats"] },
  { name: "Collections Chaser", role: "Follows up buyers and their banks on open demands", icon: IndianRupee, status: "Running", runsToday: 9, hoursSaved: 4.5, accuracy: 92, last: "just now", skills: ["Ageing", "Bank DSA", "WhatsApp"], schedule: "Daily 10 AM and 5 PM", log: ["4 overdue buyers reminded", "HDFC Patia asked for revised demand on A-0602", "Logged Priyanka Jena promise: 24 Dec"] },
  { name: "RA Bill Checker", role: "Checks contractor bills against measurement and work order", icon: ClipboardCheck, status: "Needs you", runsToday: 4, hoursSaved: 5, accuracy: 94, last: "40 min ago", skills: ["Work orders", "BOQ", "TDS 194C"], schedule: "On every RA upload", inbox: [{ title: "Brickwork wastage over limit", detail: "Recover ₹18,400 from Jagannath Masonry RA 6 before approving." }], log: ["Cleared RA-UPM-04 against BOQ", "Flagged wastage on RA-JMC-06", "Applied 5% retention on 4 bills"] },
  { name: "Site Diary", role: "Turns daily site photos and WhatsApp notes into progress", icon: Camera, status: "Running", runsToday: 14, hoursSaved: 3, accuracy: 90, last: "8 min ago", skills: ["Photos", "Labour count", "QPR"], schedule: "Every evening 7 PM", log: ["212 workers on site today", "Tower B shuttering 60%", "Saved 38 photos to the QPR folder"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Demand letters, receipts, RA bills and TDS.", synced: "4 min ago", records: "8,412 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Buyer updates, demand letters, site groups.", synced: "just now", records: "1,940 chats", mark: "W", color: "#1f9d55" },
  { name: "ORERA portal", category: "Compliance", status: "Syncing", detail: "QPR filing and unsold inventory.", synced: "1 h ago", records: "RP/19/2024/01187", mark: "RE", color: "#7c3aed" },
  { name: "SBI project loan", category: "Bank", status: "Connected", detail: "Tranche drawdowns and escrow statement.", synced: "9:10 AM", records: "₹18 Cr sanctioned", mark: "SB", color: "#1a5bb5" },
  { name: "99acres + MagicBricks", category: "Sales", status: "Connected", detail: "Portal leads into the sales pipeline.", synced: "15 min ago", records: "312 leads this month", mark: "99", color: "#0d7bd6" },
  { name: "Site cameras", category: "Site", status: "Available", detail: "Time-lapse for buyer updates.", synced: "—", records: "—", mark: "C", color: "#78716c" },
];

/* ============================================================
   Config
   ============================================================ */

const baseConfig: DeskConfig = {
  slug: "developer-construction",
  company: "Dhauli Habitat",
  brand: "Dhauli",
  city: "Bhubaneswar",
  state: "OD",
  icon: Building2,
  tagline: "Dhauli Sky Gardens, Patia · 3 towers · 156 flats · 212 workers on site",
  owner: { name: "Debasish Pattnaik", first: "Debasish", initials: "DP", role: "Managing Director" },
  theme: {
    variant: "inbox",
    paper: "#f4f3f1",
    panel: "#ffffff",
    sunk: "#ebe9e5",
    ink: "#1f1d1b",
    mute: "#6d6862",
    line: "#e1ddd7",
    accent: "#2563eb",
    accentInk: "#ffffff",
    soft: "#e7eefd",
    ok: "#2f855a",
    warn: "#b7791f",
    late: "#c0392b",
    info: "#57534e",
    heading: "sans",
    radius: 12,
  },
  brief:
    "Tower A slab 12 pours on Tuesday; the moment it is cast, 40 demand letters worth ₹84 L go out. Before that, four RA bills (₹36.8 L) need you, and ₹9.8 L of demands are overdue past 30 days, mostly self-funded buyers. The ORERA quarterly report is due 15 Jan.",
  pulse: [
    { label: "Flats sold", value: "110 / 156", delta: "+3", trend: [96, 99, 101, 104, 106, 107, 110], module: "sales" },
    { label: "Slabs cast", value: "30 / 39", delta: "+2", trend: [22, 24, 25, 27, 28, 29, 30], tone: "info", module: "towers" },
    { label: "Demands overdue", value: "₹9.8 L", delta: "+₹1.7 L", good: false, trend: [5, 6, 7, 6, 8, 8, 9.8], tone: "late", module: "sales" },
    { label: "RA bills waiting", value: "₹36.8 L", delta: "4 bills", good: false, trend: [12, 18, 22, 26, 30, 33, 36.8], tone: "warn", module: "contractors" },
    { label: "Collected this quarter", value: "₹6.4 Cr", delta: "+11%", trend: [1.1, 2.0, 2.9, 3.8, 4.6, 5.5, 6.4], tone: "ok", module: "sales" },
  ],
  decisions: [
    { id: "d1", kind: "Approve", from: "RA Bill Checker", title: "Approve 4 contractor RA bills, ₹36.8 L gross", context: "Formwork, brickwork, plumbing and electrical. All measured and certified by the site engineers. Brickwork wastage is over the 3% limit.", recommendation: "Approve three as they are. Approve Jagannath Masonry after recovering ₹18,400 for wastage.", impact: "₹36.8 L", module: "contractors", approveLabel: "Approve bills" },
    { id: "d2", kind: "Money", from: "Collections Chaser", title: "Deepak Acharya is 67 days late on B-1102", context: "₹2.22 L for Tower B slab 7. Self-funded. Three reminders, one promise missed on 30 Nov.", recommendation: "Send the formal interest notice (12% p.a. as per the agreement) and have Ajit visit on Saturday.", impact: "₹2.22 L", module: "sales", approveLabel: "Send notice" },
    { id: "d3", kind: "Risk", from: "Site Diary", title: "Tower B is 3 weeks behind the slab plan", context: "Slab 9 shuttering is 60% done; plan said slab 10 by now. Kalinga Shuttering moved 14 carpenters to Tower A for the slab 12 pour.", recommendation: "Ask Kalinga for a second gang of 12 from Monday. Every month late on B delays ₹67 L of demands.", module: "towers", approveLabel: "Ask Kalinga" },
    { id: "d4", kind: "Reply", from: "Rashmita Sahu", title: "\"Can we hold B-1203 for 7 days without a token?\"", context: "Corporate buyer from Infocity wants the corner 3 BHK at ₹82 L; HR approval for his relocation loan comes next week.", recommendation: "Hold for 7 days against a ₹51,000 refundable cheque. It's the best-facing unsold flat on B.", module: "sales", approveLabel: "Hold with cheque" },
    { id: "d5", kind: "People", from: "Sibasis Rath", title: "Night shift for the Tower A slab 12 pour", context: "RMC from Utkal RMC is booked for 140 cu m on Tuesday at 6 AM. Pour runs 14 hours.", recommendation: "Approve 2 extra supervisors and the pump on standby. ₹38,000 for the night.", impact: "₹38,000", module: "towers", approveLabel: "Approve shift" },
  ],
  agenda: [
    { at: 9, title: "Site walk with Sibasis", detail: "Tower A slab 12 shuttering", tone: "accent", module: "towers" },
    { at: 11, title: "RA bill window", detail: "4 bills, ₹36.8 L", count: 4, tone: "warn", module: "contractors" },
    { at: 12.5, title: "Collections review", detail: "4 overdue, ₹9.8 L", count: 4, tone: "late", module: "sales" },
    { at: 15, title: "SBI project loan tranche 3", detail: "₹4 Cr against engineer's certificate", tone: "info", module: "rera" },
    { at: 17.5, title: "Tower B recovery plan", detail: "Kalinga Shuttering, second gang", tone: "warn", module: "towers" },
  ],
  activity: [
    { time: "11:20 AM", text: "Cube test for Tower A slab 11 passed at 31.4 N/mm² (M25)", tone: "ok" },
    { time: "10:52 AM", text: "HDFC Patia asked for a revised demand on A-0602", tone: "info" },
    { time: "10:15 AM", text: "RA Bill Checker flagged brickwork wastage on RA-JMC-06", tone: "warn" },
    { time: "9:40 AM", text: "New booking: C-1003 by Smruti Ranjan Panda, ₹58 L", tone: "ok" },
    { time: "9:05 AM", text: "212 workers checked in across 3 towers", tone: "neutral" },
  ],
  asks: [
    { q: "How much money comes in when Tower A slab 12 is cast?", a: "₹84 L in demand letters.\n\nTower A has 40 sold flats worth ₹28 Cr. Each slab is 3% on the construction-linked plan, so slab 12 raises ₹84 L. About 60% of those buyers pay through home loans, so expect ₹50 L within 3 weeks via bank disbursal and the rest from self-funded buyers within 15 days.\n\nThe pour is Tuesday; Demand Raiser sends the letters the same evening.", sources: ["Payment plan", "Tower elevation", "Loan register"] },
    { q: "Which buyers are late on demands?", a: "4 demands are overdue, ₹9.8 L in all.\n\n• Deepak Acharya, B-1102: ₹2.22 L, 67 days (missed promise)\n• Priyanka Jena, C-0904: ₹4.1 L, 58 days, promised 24 Dec\n• Itishree Mishra, B-0403: ₹1.74 L, 39 days, UCO Bank file\n• Bijay Sahoo, A-0602: ₹1.74 L, 32 days, HDFC wants a revised letter\n\nTwo are bank paperwork, not buyer intent. Sending HDFC the revised letter today clears one.", sources: ["Demand register", "Tally"] },
    { q: "How far behind is Tower B?", a: "About 3 weeks.\n\nTower B has 8 of 14 slabs cast, slab 9 shuttering is 60% done. The plan said slab 10 by today. The cause is labour: Kalinga Shuttering moved 14 carpenters to Tower A for Tuesday's pour.\n\nTower B has 32 sold flats worth ₹22.4 Cr, so each slab is ₹67 L of demands. A second shuttering gang from Monday gets back to a 12-day slab cycle.", sources: ["Site diary", "Slab plan"] },
    { q: "Are we safe on RERA this quarter?", a: "Mostly. The QPR is due 15 Jan.\n\n• Architect's certificate (Form 1) signed 2 Dec\n• CA certificate for withdrawals done; we are at 68% of collections withdrawn, under the 70% cap\n• Still open: engineer's completion certificate, unsold inventory update (46 flats), and the Tower C provisional fire NOC\n\nNothing is late yet. The fire NOC is the one to push.", sources: ["RERA checklist", "RERA account statement"] },
    { q: "What does the unsold stock look like?", a: "46 of 156 flats are unsold, worth about ₹32.2 Cr at today's price sheet.\n\n• Tower A: 16 unsold (₹11.2 Cr), mostly 2 BHKs on floors 9–14\n• Tower B: 24 unsold (₹16.8 Cr), the biggest gap\n• Tower C: 6 unsold (₹4.2 Cr), ready for possession next year\n\nTower C is the easiest sell: show buyers finished floors 1–5 this weekend.", sources: ["Tower elevation", "Price sheet"] },
  ],
  run: {
    label: "Runs every evening after the site diary. You can also run it now.",
    title: "Slab-to-cash planner",
    steps: [
      { text: "Read today's site diary for 3 towers", result: "A slab 12 ready to pour, B slab 9 at 60%" },
      { text: "Match slab dates to the payment plan", result: "Next 3 slabs = ₹2.35 Cr in demands" },
      { text: "Check open demands and bank disbursals", result: "4 overdue, ₹9.8 L; 2 bank files pending" },
      { text: "Check contractor bills against cash in the RERA account", result: "₹36.8 L bills, ₹1.9 Cr available" },
      { text: "Draft approvals and buyer updates", result: "1 notice, 4 approvals, 110 progress updates" },
    ],
    outcome: "Cash is fine for the RA bills. Tower B is the real risk: every slab it slips holds back ₹67 L. A second shuttering gang and the Tuesday pour on Tower A keep January cash on plan.",
    actions: ["Approve 4 RA bills", "Ask Kalinga for a second gang", "Send Deepak Acharya the interest notice", "Send progress photos to 110 buyers"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

type Store = {
  towers: Tower[];
  setTowers: React.Dispatch<React.SetStateAction<Tower[]>>;
  demands: Demand[];
  setDemands: React.Dispatch<React.SetStateAction<Demand[]>>;
  raised: Set<string>;
  setRaised: React.Dispatch<React.SetStateAction<Set<string>>>;
};

export default function DeveloperConstructionDesk() {
  const [towers, setTowers] = React.useState(SEED_TOWERS);
  const [demands, setDemands] = React.useState(SEED_DEMANDS);
  const [raised, setRaised] = React.useState<Set<string>>(new Set());
  const store: Store = { towers, setTowers, demands, setDemands, raised, setRaised };

  const config: DeskConfig = {
    ...baseConfig,
    signature: {
      title: "Tower elevation board",
      sub: "Every floor of every tower, as it stands today. Switch to sales to see which flats are sold. Click a floor for its slab, buyers and demand.",
      module: "towers",
      render: () => <TowerBoard store={store} compact />,
    },
    homeExtras: () => <HomeExtras store={store} />,
  };

  const overdue = demands.filter((d) => d.status === "Overdue").length;
  const modules: DeskModule[] = [
    { id: "towers", group: "Site", label: "Tower elevation", count: towers.filter((t) => t.cast < t.floors).length, title: "Tower elevation", blurb: "Slab by slab, floor by floor, and what each pour is worth in demands", icon: Building2, render: () => <TowersModule store={store} /> },
    { id: "sales", group: "Money", label: "Sales & demands", count: overdue, title: "Sales & demand letters", blurb: "Bookings, slab-linked demand letters, bank disbursals and who is late", icon: Receipt, render: () => <SalesModule store={store} /> },
    { id: "contractors", group: "Money", label: "Contractor bills", count: RA_BILLS.length, title: "Contractor RA bills", blurb: "Running bills measured on site, against each package's budget", icon: HardHat, render: () => <ContractorsModule /> },
    { id: "rera", group: "Business", label: "RERA", count: RERA_ITEMS.filter((r) => !r.done).length, title: "RERA milestones", blurb: "ORERA quarterly report, certificates and the 70% project account", icon: ShieldCheck, render: () => <ReraModule /> },
    { id: "team", group: "Team", label: "People", title: "People", blurb: "Site, sales, CRM and accounts: who is carrying what today", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", group: "Team", label: "Agents", title: "Agents", blurb: "Four AI agents raising demands, chasing money and checking bills", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", group: "Business", label: "Connections", title: "Connections", blurb: "Tally, WhatsApp, ORERA, SBI and the property portals", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: tower elevation board ---------------- */

function TowerBoard({ store, compact }: { store: Store; compact?: boolean }) {
  const [lens, setLens] = React.useState<"Construction" | "Sales">("Construction");
  const [pick, setPick] = React.useState<{ tower: Tower["id"]; floor: number } | null>(null);
  const tower = store.towers.find((t) => t.id === pick?.tower) ?? null;
  const cell = compact ? 14 : 18;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented size="sm" options={["Construction", "Sales"] as const} value={lens} onChange={setLens} />
        <div className="flex flex-wrap items-center gap-3 text-[11.5px] text-d-mute">
          {lens === "Construction"
            ? STAGES.map((s) => (
                <span key={s} className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-[3px] ring-1 ring-d-line" style={{ background: stageFill[s] }} /> {s}
                </span>
              ))
            : [
                ["Sold", "var(--d-accent)"],
                ["Unsold", "var(--d-sunk)"],
                ["Demand raised", "var(--d-ok)"],
              ].map(([l, c]) => (
                <span key={l} className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-[3px] ring-1 ring-d-line" style={{ background: c }} /> {l}
                </span>
              ))}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        {store.towers.map((t) => {
          const floors = Array.from({ length: t.floors }, (_, i) => t.floors - i);
          return (
            <div key={t.id} className="flex flex-col items-center">
              <div className="mb-1 h-2 w-[70%] rounded-t-[4px] bg-d-line" />
              <div className="w-full max-w-[220px] rounded-[6px] border border-d-line bg-d-panel p-1.5">
                {floors.map((f) => {
                  const st = stageOf(t, f);
                  const isPour = f === t.cast + 1;
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setPick({ tower: t.id, floor: f })}
                      className="group flex w-full items-center gap-1.5 rounded-[3px] px-0.5 py-[1.5px] hover:bg-d-sunk"
                      title={`${t.id} floor ${f} · ${st}`}
                    >
                      <span className="tnum w-5 text-right font-mono text-[10px] text-d-mute">{f}</span>
                      {[1, 2, 3, 4].map((u) => {
                        const sold = isSold(t, f, u);
                        const bg =
                          lens === "Construction"
                            ? stageFill[st]
                            : sold
                              ? store.raised.has(`${t.id}-${t.cast}`) && f <= t.cast
                                ? "var(--d-ok)"
                                : "var(--d-accent)"
                              : "var(--d-sunk)";
                        return (
                          <span
                            key={u}
                            className={`flex-1 rounded-[2px] transition-colors duration-500 ${isPour && lens === "Construction" ? "desk-ping" : ""}`}
                            style={{ height: cell, background: bg, boxShadow: lens === "Sales" && !sold ? "inset 0 0 0 1px var(--d-line)" : undefined }}
                          />
                        );
                      })}
                    </button>
                  );
                })}
                <div className="mt-1 h-2 rounded-[2px] bg-d-mute/40" />
              </div>
              <p className="mt-2 text-[13px] font-semibold">{t.name}</p>
              <p className="text-[11.5px] text-d-mute">
                {t.cast}/{t.floors} slabs · {soldCount(t)}/{t.floors * 4} sold
              </p>
              {!compact && <p className="mt-0.5 text-[11.5px] text-d-accent">{t.pour}</p>}
            </div>
          );
        })}
      </div>
      <FloorSheet store={store} tower={tower} floor={pick?.floor ?? 0} onClose={() => setPick(null)} />
    </div>
  );
}

function FloorSheet({ store, tower, floor, onClose }: { store: Store; tower: Tower | null; floor: number; onClose: () => void }) {
  const desk = useDesk();
  if (!tower) return <Sheet open={false} onOpenChange={() => onClose()} title="">{null}</Sheet>;
  const st = stageOf(tower, floor);
  const slabDemand = Math.round(soldValue(tower) * SLAB_PCT);
  const sold = soldCount(tower);
  const canCast = floor === tower.cast + 1;
  const demandKey = `${tower.id}-${floor}`;
  const demandDone = store.raised.has(demandKey);
  const flats = [1, 2, 3, 4].map((u) => ({ u, no: flatNo(tower, floor, u), sold: isSold(tower, floor, u), buyer: buyerOf(tower, floor, u), value: flatValue(u), bank: BANKS[(floor + u) % BANKS.length] }));

  return (
    <Sheet
      open
      onOpenChange={(o) => !o && onClose()}
      eyebrow={`${tower.name} · engineer ${tower.engineer}`}
      title={`Floor ${floor}`}
      sub={`${st} · ${flats.filter((f) => f.sold).length} of 4 flats sold`}
      footer={
        <>
          <Btn
            icon={Camera}
            onClick={() => {
              toast.success("Progress photos sent", { description: `${sold} buyers in ${tower.id} get this week's photos on WhatsApp.` });
              desk.log(`Progress photos sent to ${sold} Tower ${tower.id} buyers`, "info");
            }}
          >
            Send photos to buyers
          </Btn>
          {canCast ? (
            <Btn
              variant="solid"
              icon={CheckCheck}
              onClick={() => {
                store.setTowers((cur) => cur.map((t) => (t.id === tower.id ? { ...t, cast: t.cast + 1, pour: `Slab ${t.cast + 2} shuttering starts Monday` } : t)));
                toast.success(`Tower ${tower.id} slab ${floor} cast`, { description: `Demand of ${inr(slabDemand, { compact: true })} is now ready to raise.` });
                desk.log(`Tower ${tower.id} slab ${floor} marked cast`, "ok");
              }}
            >
              Mark slab cast
            </Btn>
          ) : floor <= tower.cast ? (
            <Btn
              variant="solid"
              icon={Send}
              disabled={demandDone}
              onClick={() => {
                store.setRaised((s) => new Set(s).add(demandKey));
                store.setDemands((cur) => [
                  { no: `DH/DL/0${418 + cur.length}`, flat: `${tower.id} · ${sold} flats`, buyer: "All sold flats", milestone: `Tower ${tower.id} slab ${floor}`, amount: slabDemand, raised: "Today", days: 0, bank: "Mixed", status: "Due" },
                  ...cur,
                ]);
                toast.success(`${sold} demand letters raised`, { description: `${inr(slabDemand)} for Tower ${tower.id} slab ${floor}, sent on WhatsApp and email.` });
                desk.log(`Demand Raiser: ${sold} letters for Tower ${tower.id} slab ${floor}, ${inr(slabDemand, { compact: true })}`, "ok");
              }}
            >
              {demandDone ? "Demand raised" : `Raise slab demand · ${inr(slabDemand, { compact: true })}`}
            </Btn>
          ) : (
            <Btn variant="solid" onClick={onClose}>
              Done
            </Btn>
          )}
        </>
      }
    >
      <div className="space-y-5">
        <KV
          items={[
            { k: "Stage", v: <Pill tone={stageTone[st]}>{st}</Pill> },
            { k: "Slab demand (3%)", v: inr(slabDemand, { compact: true }) },
            { k: "Sold in tower", v: `${sold} of ${tower.floors * 4}` },
            { k: "Next on site", v: tower.pour },
          ]}
        />
        <div>
          <p className="mb-2 text-[12px] font-medium text-d-mute">Stage progress on this floor</p>
          <ol className="flex gap-1">
            {STAGES.slice(1).map((s) => {
              const reached = STAGES.indexOf(st) >= STAGES.indexOf(s);
              return (
                <li key={s} className="flex-1">
                  <span className="block h-2 rounded-full" style={{ background: reached ? toneVar("accent") : "var(--d-sunk)" }} />
                  <span className="mt-1 block text-[10.5px] text-d-mute">{s}</span>
                </li>
              );
            })}
          </ol>
        </div>
        <div>
          <p className="mb-2 text-[12px] font-medium text-d-mute">Flats on this floor</p>
          <ul className="space-y-1.5">
            {flats.map((f) => (
              <li key={f.no} className="flex items-center gap-3 rounded-[10px] border border-d-line px-3 py-2">
                <span className="font-mono text-[12.5px] font-semibold">{f.no}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{f.sold ? f.buyer : "Unsold"}</span>
                  <span className="block truncate text-[11.5px] text-d-mute">
                    {flatType(f.u)} · {inr(f.value, { compact: true })}
                    {f.sold ? ` · ${f.bank}` : ""}
                  </span>
                </span>
                {f.sold ? (
                  <Pill tone="accent">Sold</Pill>
                ) : (
                  <Btn
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      toast.success(`${f.no} shared with 9 hot leads`, { description: "Rashmita's team gets the floor plan and price on WhatsApp." });
                      desk.log(`${f.no} pushed to hot leads`, "info");
                    }}
                  >
                    Push to leads
                  </Btn>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Sheet>
  );
}

function HomeExtras({ store }: { store: Store }) {
  const desk = useDesk();
  const workers = useDrift(212, 2, 3000);
  const next = store.towers.filter((t) => t.cast < t.floors).map((t) => ({ t, value: Math.round(soldValue(t) * SLAB_PCT) }));
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel icon={Layers} title="Next slab, next cheque" sub="What each tower's next pour unlocks">
        <ul className="space-y-3">
          {next.map(({ t, value }) => (
            <li key={t.id} className="rounded-[12px] border border-d-line p-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[14px] font-semibold">
                  {t.name.split(" · ")[0]} slab {t.cast + 1}
                </span>
                <span className="tnum font-mono text-[13px] font-semibold text-d-accent">{inr(value, { compact: true })}</span>
              </div>
              <p className="text-[12px] text-d-mute">{t.pour}</p>
              <Meter value={t.cast} max={t.floors} className="mt-2" />
            </li>
          ))}
        </ul>
        <Btn size="sm" className="mt-3" onClick={() => desk.goTab("towers")}>
          Open tower board
        </Btn>
      </Panel>
      <Panel live title="On site now" sub="From the gate register and the site diary">
        <p className="desk-h tnum text-[40px] font-semibold leading-none">{Math.round(workers)}</p>
        <p className="mt-1 text-[12.5px] text-d-mute">workers checked in · 3 towers</p>
        <div className="mt-4">
          <HBars
            data={[
              { label: "Tower A · formwork + steel", value: 96, tone: "accent" },
              { label: "Tower B · shuttering", value: 54, tone: "warn" },
              { label: "Tower C · plaster + tiles", value: 62, tone: "ok" },
            ]}
          />
        </div>
      </Panel>
    </div>
  );
}

/* ---------------- Towers module ---------------- */

function TowersModule({ store }: { store: Store }) {
  const cast = store.towers.reduce((a, t) => a + t.cast, 0);
  const total = store.towers.reduce((a, t) => a + t.floors, 0);
  const sold = store.towers.reduce((a, t) => a + soldCount(t), 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Slabs cast" value={`${cast} / ${total}`} delta="+2" hint="this month" icon={Layers} trend={[22, 24, 25, 27, 28, 29, cast]} />
        <Stat label="Flats sold" value={`${sold} / 156`} delta="+3" hint="this week" icon={Building2} tone="ok" />
        <Stat label="Slab cycle, Tower A" value="11 days" delta="-2" deltaGood={false} hint="target 12" icon={GaugeIcon} />
        <Stat label="Tower B behind plan" value="3 weeks" hint="labour moved to A" icon={HardHat} tone="late" />
      </div>
      <Panel live title="Tower elevation board" sub="Click any floor. The pulsing row is the slab being shuttered now.">
        <TowerBoard store={store} />
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Slabs cast by month" sub="All three towers">
          <Bars height={190} data={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({ label, value: [3, 4, 2, 4, 3, 2][i], tone: i === 5 ? ("accent" as const) : ("info" as const) }))} />
        </Panel>
        <Panel title="Today's site diary" sub="Read from WhatsApp site groups by Site Diary">
          <ul className="divide-y divide-d-line text-[13px]">
            {[
              { t: "7:40 AM", x: "Tower A: slab 12 reinforcement 85% tied, inspection at 3 PM", tone: "accent" as const },
              { t: "9:15 AM", x: "Utkal RMC confirmed 140 cu m M25 for Tuesday 6 AM", tone: "ok" as const },
              { t: "10:30 AM", x: "Tower B: 14 carpenters short, shuttering at 60%", tone: "late" as const },
              { t: "11:05 AM", x: "Tower C: floor 5 vitrified tiles done, 4 to start", tone: "ok" as const },
              { t: "12:20 PM", x: "Mahanadi Steel: 18 MT TMT unloaded, invoice matched", tone: "info" as const },
            ].map((d) => (
              <li key={d.t} className="flex gap-3 py-2.5">
                <span className="font-mono text-[11.5px] text-d-mute">{d.t}</span>
                <span className="flex-1">{d.x}</span>
                <Pill tone={d.tone}>•</Pill>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- Sales & demands ---------------- */

function SalesModule({ store }: { store: Store }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<Demand | null>(null);
  const statusTone: Record<Demand["status"], Tone> = { Paid: "ok", Due: "info", Overdue: "late", "Bank disbursal": "warn" };
  const unpaid = store.demands.filter((d) => d.status !== "Paid");
  const buckets = [
    { label: "0–15 days", value: unpaid.filter((d) => d.days <= 15).reduce((a, d) => a + d.amount, 0), tone: "ok" as const },
    { label: "16–30 days", value: unpaid.filter((d) => d.days > 15 && d.days <= 30).reduce((a, d) => a + d.amount, 0), tone: "info" as const },
    { label: "31–60 days", value: unpaid.filter((d) => d.days > 30 && d.days <= 60).reduce((a, d) => a + d.amount, 0), tone: "warn" as const },
    { label: "60+ days", value: unpaid.filter((d) => d.days > 60).reduce((a, d) => a + d.amount, 0), tone: "late" as const },
  ];
  const setStatus = (no: string, status: Demand["status"]) => store.setDemands((cur) => cur.map((d) => (d.no === no ? { ...d, status } : d)));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sales booked" value="₹77 Cr" hint="110 flats" icon={Building2} trend={[61, 64, 67, 70, 72, 74, 77]} />
        <Stat label="Open demands" value={inr(unpaid.reduce((a, d) => a + d.amount, 0), { compact: true })} hint={`${unpaid.length} letters`} icon={FileText} tone="warn" />
        <Stat label="Overdue 30+ days" value={inr(unpaid.filter((d) => d.days > 30 && d.status !== "Bank disbursal").reduce((a, d) => a + d.amount, 0), { compact: true })} delta="+₹1.7 L" deltaGood={false} icon={IndianRupee} tone="late" />
        <Stat label="Collected this quarter" value="₹6.4 Cr" delta="+11%" icon={Landmark} tone="ok" />
      </div>
      <Panel title="Demand ageing" sub="Unpaid demand letters by age. Bank disbursals usually clear in 3 weeks.">
        <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <Panel title="Demand letters" sub="Click a row to chase it or mark it paid">
          <DataTable
            rows={store.demands}
            rowKey={(d) => d.no}
            search={(d) => `${d.no} ${d.flat} ${d.buyer} ${d.bank}`}
            searchPlaceholder="Search flat, buyer or bank"
            filter={{ get: (d) => d.status, options: ["Due", "Overdue", "Bank disbursal", "Paid"] }}
            onRow={setOpen}
            bulk={[{ label: "Send WhatsApp reminders", run: (k) => { toast.success(`${k.length} reminders sent`); desk.log(`${k.length} demand reminders sent`, "info"); } }]}
            columns={[
              { key: "flat", label: "Flat", render: (d) => <span className="font-mono text-[12.5px] font-semibold">{d.flat}</span>, sort: (d) => d.flat },
              { key: "buyer", label: "Buyer", render: (d) => d.buyer, sort: (d) => d.buyer },
              { key: "ms", label: "Milestone", render: (d) => <span className="text-d-mute">{d.milestone}</span>, wide: true },
              { key: "amt", label: "Amount", align: "right", render: (d) => <span className="tnum font-mono">{inr(d.amount)}</span>, sort: (d) => d.amount },
              { key: "days", label: "Days", align: "right", render: (d) => <span className="tnum font-mono">{d.days}</span>, sort: (d) => d.days },
              { key: "st", label: "Status", render: (d) => <Pill tone={statusTone[d.status]}>{d.status}</Pill> },
            ]}
          />
        </Panel>
        <Panel title="How buyers pay" sub="110 sold flats">
          <Donut
            center="60%"
            sub="home loans"
            segments={[
              { label: "SBI", value: 28, tone: "accent" },
              { label: "HDFC", value: 17, tone: "info" },
              { label: "Other banks", value: 21, tone: "warn" },
              { label: "Self-funded", value: 44, tone: "ok" },
            ]}
          />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open?.no}
        title={open ? `${open.flat} · ${open.buyer}` : ""}
        sub={open ? `${open.milestone} · ${inr(open.amount)} · ${open.days} days` : ""}
        footer={
          <>
            <Btn
              icon={MessageCircle}
              onClick={() => {
                if (!open) return;
                toast.success("Reminder sent", { description: open.bank === "Self-funded" ? `${open.buyer} on WhatsApp` : `${open.buyer} and ${open.bank} loan desk` });
                desk.log(`Reminder sent for ${open.flat}`, "info");
              }}
            >
              Remind
            </Btn>
            <Btn
              variant="solid"
              icon={CheckCheck}
              onClick={() => {
                if (!open) return;
                setStatus(open.no, "Paid");
                toast.success(`${open.flat} marked paid`, { description: "Receipt posted to Tally and 70% moved to the RERA account." });
                desk.log(`${open.flat} paid ${inr(open.amount)}`, "ok");
                setOpen(null);
              }}
            >
              Mark paid
            </Btn>
          </>
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Raised", v: open.raised }, { k: "Paying via", v: open.bank }, { k: "Status", v: <Pill tone={statusTone[open.status]}>{open.status}</Pill> }, { k: "Interest if late", v: "12% p.a. after 15 days" }]} />
            <div className="rounded-[12px] bg-[#e7f6e9] p-4 text-[13.5px] leading-relaxed text-[#1d3b22]">
              Namaskar {open.buyer.split(" ")[0]} ji, {open.milestone.toLowerCase()} at Dhauli Sky Gardens is complete. Demand {open.no} for {inr(open.amount)} is payable to the project RERA account. Photos of your floor are attached. — Ajit, Dhauli Habitat CRM
            </div>
            {open.status !== "Bank disbursal" && open.bank !== "Self-funded" && (
              <Btn
                size="sm"
                variant="soft"
                icon={Landmark}
                onClick={() => {
                  setStatus(open.no, "Bank disbursal");
                  toast.success("Sent to bank for disbursal", { description: `${open.bank} gets the demand, architect's certificate and photos.` });
                  setOpen(null);
                }}
              >
                Send to {open.bank}
              </Btn>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Contractors ---------------- */

function ContractorsModule() {
  const desk = useDesk();
  const [open, setOpen] = React.useState<RaBill | null>(null);
  const totalBudget = PACKAGES.reduce((a, p) => a + p.budget, 0);
  const totalSpent = PACKAGES.reduce((a, p) => a + p.spent, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="RA bills waiting" value={RA_BILLS.length} hint={inr(RA_BILLS.reduce((a, b) => a + b.gross, 0), { compact: true }) + " gross"} icon={HardHat} tone="warn" />
        <Stat label="Spent vs budget" value={`${Math.round((totalSpent / totalBudget) * 100)}%`} hint={`${inr(totalSpent, { compact: true })} of ${inr(totalBudget, { compact: true })}`} icon={IndianRupee} />
        <Stat label="Retention held" value="₹1.42 Cr" hint="5% on every bill" icon={Landmark} />
        <Stat label="Materials on site" value="18 MT steel" hint="cement 2,400 bags" icon={Truck} />
      </div>
      <Panel icon={HardHat} title="Waiting on Debasish" sub="Measured on site, certified by the engineer, checked against the work order. Net of 5% retention and TDS 194C.">
        <ApprovalQueue
          items={RA_BILLS.map((b) => ({ id: b.id, title: `${b.contractor} · ${b.ra}`, sub: `${b.measured} · ${b.note}`, amount: inr(b.gross), meta: b.pkg, tone: b.id === "RA-JMC-06" ? "late" : "warn" }))}
          approveLabel="Approve"
          onDecide={(id, d) => d && desk.log(`${id} ${d}`, d === "approved" ? "ok" : "warn")}
        />
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Budget used by package" sub="Click a package for its bills">
          <ul className="space-y-3">
            {PACKAGES.map((p) => {
              const pct = p.spent / p.budget;
              return (
                <li key={p.name}>
                  <button
                    type="button"
                    className="w-full text-left"
                    onClick={() => {
                      const b = RA_BILLS.find((x) => p.name.toLowerCase().includes(x.pkg.toLowerCase()));
                      if (b) setOpen(b);
                      else toast(p.name, { description: `${inr(p.spent, { compact: true })} spent of ${inr(p.budget, { compact: true })}. No bill waiting.` });
                    }}
                  >
                    <span className="flex justify-between text-[13px]">
                      <span className="font-medium">{p.name}</span>
                      <span className="tnum font-mono text-d-mute">
                        {inr(p.spent, { compact: true })} / {inr(p.budget, { compact: true })}
                      </span>
                    </span>
                    <Meter value={p.spent} max={p.budget} tone={pct > 0.7 ? "warn" : "accent"} className="mt-1.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel title="Cement and steel price" sub="Per bag / per MT, Bhubaneswar dealers">
          <Bars height={200} format={(v) => `₹${v}`} data={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({ label, value: [372, 368, 381, 390, 384, 395][i], tone: i === 5 ? ("warn" as const) : ("accent" as const) }))} />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open?.id}
        title={open?.contractor ?? ""}
        sub={open ? `${open.pkg} · ${open.ra}` : ""}
        footer={
          <>
            <Btn
              icon={MessageCircle}
              onClick={() => {
                toast.success("Query sent to contractor", { description: "Measurement sheet attached on WhatsApp." });
                desk.log(`Query raised on ${open?.id}`);
              }}
            >
              Raise query
            </Btn>
            <Btn
              variant="solid"
              icon={CheckCheck}
              onClick={() => {
                toast.success(`${open?.id} approved`, { description: "Payment advice to Tally, net of retention and TDS." });
                desk.log(`${open?.id} approved`, "ok");
                setOpen(null);
              }}
            >
              Approve
            </Btn>
          </>
        }
      >
        {open && (
          <div className="space-y-4">
            <KV
              items={[
                { k: "Gross", v: inr(open.gross) },
                { k: "Retention 5%", v: inr(open.gross * 0.05) },
                { k: "TDS 194C 2%", v: inr(open.gross * 0.02) },
                { k: "Net payable", v: inr(open.gross * 0.93) },
                { k: "Measured", v: open.measured },
                { k: "Certified by", v: open.certifiedBy },
              ]}
            />
            <p className="rounded-[10px] bg-d-sunk p-3 text-[13px]">{open.note}</p>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- RERA ---------------- */

function ReraModule() {
  const desk = useDesk();
  const [items, setItems] = React.useState(RERA_ITEMS);
  const done = items.filter((i) => i.done).length;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="ORERA registration" value="Valid" hint="RP/19/2024/01187 · till Mar 2029" icon={ShieldCheck} tone="ok" />
        <Stat label="QPR checklist" value={`${done} / ${items.length}`} hint="due 15 Jan" icon={ClipboardCheck} tone="warn" />
        <Stat label="Withdrawn from RERA account" value="68%" hint="cap is 70% of collections" icon={Landmark} />
        <Stat label="Promised possession" value="Mar 2028" hint="Tower C first, Jun 2027" icon={Building2} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <Panel title="Quarterly report checklist" sub="Tick items as they are done">
          <Checklist
            items={items}
            onToggle={(id) => {
              setItems((cur) => cur.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
              const it = items.find((i) => i.id === id);
              if (it) desk.log(`RERA: ${it.label} ${it.done ? "reopened" : "done"}`, it.done ? "warn" : "ok");
            }}
          />
        </Panel>
        <Panel live title="QPR due in" sub="Q3 report, October to December">
          <Countdown inHours={28 * 24 + 6} />
          <div className="mt-5 space-y-3">
            <div>
              <p className="flex justify-between text-[12.5px]">
                <span>RERA account withdrawals</span>
                <span className="font-mono">68% of 70%</span>
              </p>
              <Meter value={68} max={70} tone="warn" className="mt-1" />
            </div>
            <Btn
              variant="solid"
              icon={FileText}
              onClick={() => {
                toast.success("QPR draft prepared", { description: "Slab dates, photos and the account statement in ORERA format." });
                desk.log("QPR draft prepared for ORERA", "info");
              }}
            >
              Draft QPR now
            </Btn>
          </div>
        </Panel>
      </div>
    </div>
  );
}
