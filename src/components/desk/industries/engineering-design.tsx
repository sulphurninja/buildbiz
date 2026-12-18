"use client";

import * as React from "react";
import { cn } from "cn";
import { toast } from "sonner";
import {
  AlertTriangle,
  Boxes,
  Bot,
  CheckCheck,
  Clock3,
  DraftingCompass,
  FileStack,
  IndianRupee,
  Layers3,
  MessageSquareText,
  Plug,
  Receipt,
  Send,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, HeatGrid } from "../charts";
import { AgingBar, ApprovalQueue, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat, toneVar } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Rekha Design Consultants, Pune. Fictional engineering
   design and BIM firm. Each discipline climbs a five-rung ladder
   from concept to good-for-construction (GFC).
   ============================================================ */

const RUNGS = ["Concept", "Schematic", "Design dev.", "Tender", "GFC"] as const;
type RungState = "approved" | "comments" | "client" | "drafting" | "future";
const RUNG_META: Record<RungState, { label: string; tone: Tone }> = {
  approved: { label: "Approved", tone: "ok" },
  comments: { label: "Client comments", tone: "warn" },
  client: { label: "With client", tone: "info" },
  drafting: { label: "In drafting", tone: "accent" },
  future: { label: "Not started", tone: "neutral" },
};
const CODE: Record<string, RungState> = { A: "approved", C: "comments", S: "client", D: "drafting", F: "future" };

type Rung = { state: RungState; rev: number; date: string; open: number; closed: number };
type Discipline = { id: string; name: string; lead: string; fee: number; rungs: Rung[] };
type Project = { id: string; code: string; name: string; client: string; area: string; fee: number; budgetHrs: number; burntHrs: number; progress: number; disciplines: Discipline[] };

function ladder(codes: string, open: number[] = [], revs: number[] = []): Rung[] {
  const dates = ["Mar", "May", "Aug", "Oct", "Dec"];
  return codes.split("").map((c, i) => ({ state: CODE[c], rev: revs[i] ?? (CODE[c] === "approved" ? 1 : 0), date: dates[i], open: open[i] ?? 0, closed: CODE[c] === "approved" ? 6 + i * 3 : CODE[c] === "comments" ? 4 : 0 }));
}

const SEED_PROJECTS: Project[] = [
  {
    id: "HJW", code: "RDC-HJW", name: "Hinjewadi IT Park, Block C", client: "Nirman Infra Developers", area: "4.2 lakh sq ft", fee: 9600000, budgetHrs: 4200, burntHrs: 3310, progress: 68,
    disciplines: [
      { id: "ARC", name: "Architecture", lead: "Aniket Deshpande", fee: 3200000, rungs: ladder("AAACF", [0, 0, 0, 14], [1, 2, 1, 2]) },
      { id: "STR", name: "Structure", lead: "Shruti Joshi", fee: 2600000, rungs: ladder("AAAAD", [], [1, 1, 2, 1, 0]) },
      { id: "MEP", name: "MEP", lead: "Omkar Patil", fee: 2200000, rungs: ladder("AACFF", [0, 0, 9], [1, 1, 1]) },
      { id: "FIR", name: "Fire", lead: "Neha Paranjape", fee: 600000, rungs: ladder("AASFF", [], [1, 1, 0]) },
      { id: "BIM", name: "BIM model", lead: "Tejas Bhosale", fee: 1000000, rungs: ladder("AAASF", [], [1, 1, 1, 0]) },
    ],
  },
  {
    id: "CHK", code: "RDC-CHK", name: "Chakan forging plant, Bay 2", client: "Sahyadri Precision Forgings", area: "1.1 lakh sq ft PEB", fee: 3800000, budgetHrs: 1600, burntHrs: 1180, progress: 82,
    disciplines: [
      { id: "STR", name: "Structure (PEB)", lead: "Shruti Joshi", fee: 1700000, rungs: ladder("AAAAA") },
      { id: "MEP", name: "MEP + crane power", lead: "Omkar Patil", fee: 1400000, rungs: ladder("AAACF", [0, 0, 0, 6], [1, 1, 1, 1]) },
      { id: "FIR", name: "Fire", lead: "Neha Paranjape", fee: 700000, rungs: ladder("AADFF") },
    ],
  },
  {
    id: "KHR", code: "RDC-KHR", name: "Kharadi hospital, 220 beds", client: "Sanjeevani Healthcare Trust", area: "2.6 lakh sq ft", fee: 12400000, budgetHrs: 5800, burntHrs: 2240, progress: 35,
    disciplines: [
      { id: "ARC", name: "Architecture", lead: "Aniket Deshpande", fee: 4200000, rungs: ladder("AACFF", [0, 0, 22], [1, 1, 3]) },
      { id: "STR", name: "Structure", lead: "Shruti Joshi", fee: 3100000, rungs: ladder("AASFF", [], [1, 1, 0]) },
      { id: "MEP", name: "MEP + HVAC", lead: "Omkar Patil", fee: 3400000, rungs: ladder("ADFFF") },
      { id: "MGP", name: "Medical gas", lead: "Omkar Patil", fee: 700000, rungs: ladder("ASFFF") },
      { id: "FIR", name: "Fire", lead: "Neha Paranjape", fee: 1000000, rungs: ladder("ACFFF", [0, 5], [1, 1]) },
    ],
  },
  {
    id: "WKD", code: "RDC-WKD", name: "Wakad residences, T1–T2", client: "Gokhale Constructions", area: "3.1 lakh sq ft", fee: 5200000, budgetHrs: 2400, burntHrs: 2050, progress: 78,
    disciplines: [
      { id: "ARC", name: "Architecture", lead: "Aniket Deshpande", fee: 1900000, rungs: ladder("AAAAS", [], [1, 1, 1, 2, 0]) },
      { id: "STR", name: "Structure", lead: "Shruti Joshi", fee: 1900000, rungs: ladder("AAAAC", [0, 0, 0, 0, 7], [1, 1, 1, 1, 1]) },
      { id: "MEP", name: "MEP", lead: "Omkar Patil", fee: 1400000, rungs: ladder("AAASF") },
    ],
  },
];

/** Fee released at each rung, as a share of the discipline fee. */
const RUNG_SHARE = [0.1, 0.15, 0.25, 0.2, 0.3];

type Comment = { id: string; project: string; drawing: string; by: string; text: string; age: number; status: "Open" | "Replied" | "Closed"; owner: string };
const SEED_COMMENTS: Comment[] = [
  { id: "c1", project: "HJW", drawing: "RDC-HJW-ARC-214 R2", by: "Nirman PMC (Ar. Mehul Shah)", text: "Increase lobby double-height to 7.2 m to match the brand guideline", age: 6, status: "Open", owner: "Aniket" },
  { id: "c2", project: "HJW", drawing: "RDC-HJW-ARC-221 R2", by: "Nirman PMC (Ar. Mehul Shah)", text: "Toilet core on floors 6–12 short of 1 WC per 25 occupants", age: 6, status: "Open", owner: "Aniket" },
  { id: "c3", project: "HJW", drawing: "RDC-HJW-MEP-108 R1", by: "Nirman MEP consultant", text: "Chiller plant room clearances below OEM requirement", age: 11, status: "Replied", owner: "Omkar" },
  { id: "c4", project: "KHR", drawing: "RDC-KHR-ARC-031 R3", by: "Sanjeevani Trust (Dr. Apte)", text: "Move OT complex to level 2 near ICU, sterile corridor", age: 19, status: "Open", owner: "Aniket" },
  { id: "c5", project: "KHR", drawing: "RDC-KHR-ARC-044 R3", by: "Sanjeevani Trust (Dr. Apte)", text: "Add 12 more isolation rooms with anterooms", age: 19, status: "Open", owner: "Aniket" },
  { id: "c6", project: "KHR", drawing: "RDC-KHR-FIR-006 R1", by: "PMC Fire Officer", text: "Refuge area at 24 m level not shown", age: 9, status: "Open", owner: "Neha" },
  { id: "c7", project: "CHK", drawing: "RDC-CHK-MEP-019 R1", by: "Sahyadri plant engineering", text: "Crane busbar rating for 20 T EOT, confirm 400 A", age: 4, status: "Replied", owner: "Omkar" },
  { id: "c8", project: "WKD", drawing: "RDC-WKD-STR-305 R1", by: "Gokhale QS (Mr. Bapat)", text: "Reduce podium beam depth to gain 150 mm headroom at parking", age: 3, status: "Open", owner: "Shruti" },
  { id: "c9", project: "WKD", drawing: "RDC-WKD-STR-311 R1", by: "Proof consultant (COEP)", text: "Shear wall reinforcement at transfer level, check ductile detailing", age: 3, status: "Open", owner: "Shruti" },
  { id: "c10", project: "HJW", drawing: "RDC-HJW-ARC-230 R2", by: "Nirman PMC (Ar. Mehul Shah)", text: "Façade fins spacing to suit 1.5 m module", age: 6, status: "Closed", owner: "Aniket" },
];

type Invoice = { id: string; project: string; milestone: string; amount: number; days: number; status: "Ready" | "Billed" | "Paid" };
const SEED_INVOICES: Invoice[] = [
  { id: "INV-1", project: "CHK", milestone: "Structure (PEB) GFC approved, 30%", amount: 510000, days: 0, status: "Ready" },
  { id: "INV-2", project: "WKD", milestone: "Architecture tender approved, 20%", amount: 380000, days: 0, status: "Ready" },
  { id: "INV-3", project: "HJW", milestone: "Structure tender approved, 20%", amount: 520000, days: 0, status: "Ready" },
  { id: "INV-4", project: "HJW", milestone: "Architecture design dev., 25%", amount: 800000, days: 48, status: "Billed" },
  { id: "INV-5", project: "KHR", milestone: "Architecture schematic, 15%", amount: 630000, days: 72, status: "Billed" },
  { id: "INV-6", project: "WKD", milestone: "Structure tender, 20%", amount: 380000, days: 21, status: "Billed" },
  { id: "INV-7", project: "CHK", milestone: "MEP design dev., 25%", amount: 350000, days: 96, status: "Billed" },
  { id: "INV-8", project: "KHR", milestone: "Fire concept, 10%", amount: 100000, days: 34, status: "Billed" },
];

const PEOPLE = ["Aniket", "Shruti", "Omkar", "Tejas", "Neha", "Sagar", "Rutuja", "Vikram"];
const WEEKS = ["W46", "W47", "W48", "W49", "W50", "W51"];
const UTIL = [
  [92, 96, 104, 110, 108, 112],
  [88, 90, 86, 94, 98, 101],
  [84, 92, 95, 99, 106, 109],
  [78, 80, 82, 85, 88, 86],
  [70, 72, 76, 74, 80, 84],
  [96, 98, 100, 96, 102, 98],
  [64, 68, 70, 72, 74, 78],
  [60, 62, 58, 66, 70, 68],
];

const team: TeamMember[] = [
  { name: "Rekha Kulkarni", role: "Founder, principal structural engineer", status: "Busy", load: 90, focus: "Kharadi hospital OT re-planning and two GFC sign-offs", tasks: [{ title: "Sign Chakan PEB GFC set", due: "11:00", done: true }, { title: "Sanjeevani Trust meeting", due: "3:00" }, { title: "Approve 3 invoices", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2004" },
  { name: "Aniket Deshpande", role: "Architecture lead", status: "Busy", load: 112, focus: "36 open comments across Hinjewadi and Kharadi", tasks: [{ title: "HJW lobby height revision", due: "Mon" }, { title: "KHR OT layout option B", due: "Tue" }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Shruti Joshi", role: "Structural lead", status: "On floor", load: 101, focus: "Hinjewadi GFC drawings, Wakad podium comments", tasks: [{ title: "HJW slab schedules GFC", due: "Thu" }, { title: "WKD podium beam check", due: "today" }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
  { name: "Omkar Patil", role: "MEP lead", status: "In field", load: 109, focus: "At Chakan for crane power survey", tasks: [{ title: "Chakan busbar reply", due: "done", done: true }, { title: "KHR HVAC zoning", due: "Fri" }], week: [1, 1, 1, 1, 0, 1], since: "2016" },
  { name: "Tejas Bhosale", role: "BIM coordinator", status: "On floor", load: 86, focus: "Clash run on Hinjewadi federated model", tasks: [{ title: "Clash report HJW L6–L12", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Neha Paranjape", role: "Fire & life safety", status: "On floor", load: 84, focus: "Kharadi refuge area comment", tasks: [{ title: "KHR fire R2", due: "Wed" }, { title: "HJW CFO follow-up", due: "today" }], week: [1, 1, 1, 0, 1, 1], since: "2020" },
  { name: "Pallavi Kale", role: "Accounts & admin", status: "On floor", load: 62, focus: "3 milestone invoices ready to raise", tasks: [{ title: "Raise CHK GFC invoice", due: "today" }, { title: "Follow up CHK MEP 96 days", due: "today" }], week: [1, 1, 1, 1, 1, 0], since: "2017" },
];

const agents: WorkforceAgent[] = [
  { name: "Comment Tracker", role: "Logs every client comment against the drawing and chases replies", icon: MessageSquareText, status: "Needs you", runsToday: 7, hoursSaved: 4, accuracy: 93, last: "10 min ago", skills: ["Email", "PDF markups", "Drawing register"], schedule: "On every transmittal and reply", inbox: [{ title: "Kharadi comments are 19 days old", detail: "Dr. Apte's 2 layout comments change the OT level. Suggest a meeting before revising." }], log: ["Logged 7 comments from Gokhale QS and COEP", "Closed HJW façade fin comment", "Reminded Omkar on chiller room clearances"] },
  { name: "Transmittal Clerk", role: "Issues drawing sets with revision table and cover letter", icon: Send, status: "Running", runsToday: 4, hoursSaved: 2.5, accuracy: 98, last: "1 h ago", skills: ["Revision control", "Email", "Stamps"], schedule: "When a set is approved for issue", log: ["Chakan PEB GFC set: 46 sheets issued", "Wakad architecture R0 to client", "HJW BIM model v14 shared on ACC"] },
  { name: "Hours Watcher", role: "Compares timesheets with fee and progress per project", icon: Clock3, status: "Needs you", runsToday: 1, hoursSaved: 3, accuracy: 90, last: "9 AM", skills: ["Timesheets", "Fee burn", "Forecast"], schedule: "Daily 9 AM", inbox: [{ title: "Wakad has burnt 85% of hours at 78% progress", detail: "Structure comments will take ~120 h more. Raise a variation for the podium redesign?" }], log: ["HJW at 79% hours vs 68% progress", "Chakan healthy", "Aniket over 110% for 3 weeks"] },
  { name: "Milestone Biller", role: "Raises invoices the day a rung is approved", icon: Receipt, status: "Running", runsToday: 2, hoursSaved: 2, accuracy: 97, last: "11:05 AM", skills: ["Fee schedule", "Tally", "GST"], schedule: "On every approval", log: ["3 invoices ready, ₹14.1 L", "CHK MEP invoice at 96 days, escalated", "Sent statement to Sanjeevani Trust"] },
];

const integrations: Integration[] = [
  { name: "Autodesk Construction Cloud", category: "BIM", status: "Connected", detail: "Federated models, clash runs, issues.", synced: "12 min ago", records: "4 projects · 1,920 sheets", mark: "ACC", color: "#1d4ed8" },
  { name: "Outlook", category: "Email", status: "Connected", detail: "Client comments and transmittals parsed.", synced: "3 min ago", records: "2,400 threads", mark: "O", color: "#0a64ad" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Milestone invoices and receipts.", synced: "20 min ago", records: "612 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Timesheets (Clockify)", category: "People", status: "Syncing", detail: "Hours by project and discipline.", synced: "running", records: "38 people", mark: "C", color: "#03a9f4" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Site queries from contractors.", synced: "just now", records: "880 chats", mark: "W", color: "#1f9d55" },
  { name: "PMC building permission portal", category: "Approvals", status: "Available", detail: "Track sanction status for Pune projects.", synced: "—", records: "—", mark: "PMC", color: "#ca8a04" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "engineering-design",
  company: "Rekha Design Consultants",
  brand: "Rekha",
  city: "Pune",
  state: "MH",
  icon: DraftingCompass,
  tagline: "4 live projects · architecture, structure, MEP, fire and BIM · 38 engineers and drafters",
  owner: { name: "Rekha Kulkarni", first: "Rekha", initials: "RK", role: "Founder" },
  theme: {
    variant: "atelier",
    paper: "#f5f7fb",
    panel: "#ffffff",
    sunk: "#eaeef7",
    ink: "#0f1a3a",
    mute: "#5d6685",
    line: "#dde3f0",
    accent: "#1d4ed8",
    accentInk: "#ffffff",
    soft: "#e6edfd",
    ok: "#15803d",
    warn: "#b98500",
    late: "#c2410c",
    info: "#0e7490",
    heading: "display",
  },
  agenda: [
    { at: 9.5, title: "Leads stand-up", detail: "4 projects, 2 GFC sets", tone: "accent", module: "ladder" },
    { at: 11, title: "Chakan PEB GFC sign-off", detail: "46 sheets, transmittal ready", tone: "ok", module: "ladder" },
    { at: 15, title: "Sanjeevani Trust meeting", detail: "OT on level 2, 12 isolation rooms", count: 2, tone: "late", module: "comments" },
    { at: 16, title: "Clash review, Hinjewadi", detail: "Tejas, L6–L12", tone: "info", module: "ladder" },
    { at: 17.5, title: "Invoices with Pallavi", detail: "3 ready, ₹14.1 L", count: 3, tone: "warn", module: "money" },
  ],
  activity: [
    { time: "11:05 AM", text: "Chakan Structure (PEB) GFC approved by Sahyadri Forgings", tone: "ok" },
    { time: "10:40 AM", text: "Gokhale QS sent 7 comments on Wakad structure GFC R1", tone: "warn" },
    { time: "10:12 AM", text: "Hours Watcher: Wakad at 85% hours, 78% progress", tone: "late" },
    { time: "9:50 AM", text: "Transmittal: Hinjewadi BIM model v14 shared on ACC", tone: "info" },
    { time: "9:20 AM", text: "Omkar replied on Chakan crane busbar rating", tone: "neutral" },
  ],
  asks: [
    { q: "What is stuck with clients right now?", a: "6 submissions are with clients and 6 have comments waiting on us.\n\n• With client: Hinjewadi Fire (design dev.) and BIM (tender), Kharadi Structure (design dev.) and Medical gas (schematic), Wakad Architecture (GFC) and MEP (tender)\n• Comments on us, 63 open in all: Hinjewadi Architecture tender R2 (14 open) and MEP (9), Kharadi Architecture R3 (22), Kharadi Fire (5), Chakan MEP (6) and Wakad Structure GFC (7)\n\nKharadi Architecture is the one to unblock: the OT-level change ripples into Structure and MEP.", sources: ["Submission ladder", "Comment Tracker"] },
    { q: "Which projects are burning hours too fast?", a: "Two.\n\n• Wakad: 2,050 of 2,400 hours (85%) at 78% progress. The podium redesign alone is ~120 hours.\n• Hinjewadi: 3,310 of 4,200 hours (79%) at 68% progress.\n\nChakan (74% hours, 82% progress) and Kharadi (39% hours, 35%) are fine. Raise a variation on Wakad for the podium change; it's a client-driven redesign.", sources: ["Timesheets", "Fee schedule"] },
    { q: "What can we invoice today?", a: "₹14.1 L across 3 milestones:\n• Chakan Structure (PEB) GFC approved: ₹5.1 L\n• Hinjewadi Structure tender approved: ₹5.2 L\n• Wakad Architecture tender approved: ₹3.8 L\n\nAlso ₹3.5 L from Sahyadri for Chakan MEP is 96 days old. Ask for it along with the GFC invoice.", sources: ["Milestone invoices", "Tally"] },
    { q: "Who is overloaded?", a: "Aniket (112%), Omkar (109%) and Shruti (101%) have been over 100% for two to three weeks. Aniket holds 36 open architecture comments.\n\nRutuja (78%) and Vikram (68%) can take drafting load. Moving the Hinjewadi toilet-core revision to Rutuja frees about 30 hours of Aniket's week.", sources: ["Timesheets", "Comment register"] },
  ],
  run: {
    label: "Runs every morning at 9. You can also run it now.",
    title: "Ladder check",
    steps: [
      { text: "Read 16 discipline ladders across 4 projects", result: "1 new approval, 5 with open comments" },
      { text: "Match open comments to drawings and owners", result: "63 open, 22 on Kharadi architecture" },
      { text: "Compare hours burnt with progress", result: "Wakad and Hinjewadi over" },
      { text: "Find approvals that release fees", result: "3 invoices ready, ₹14.1 L" },
      { text: "Draft transmittals and client chasers", result: "1 GFC set, 2 chasers" },
    ],
    outcome: "Issue the Chakan PEB GFC set and raise its invoice today. Kharadi needs a meeting, not another revision. Wakad needs a variation for the podium redesign before more hours go in.",
    actions: ["Issue Chakan GFC set", "Raise 3 invoices", "Book Sanjeevani meeting", "Draft Wakad variation"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function EngineeringDesignDesk() {
  const [projects, setProjects] = React.useState(SEED_PROJECTS);
  const [invoices, setInvoices] = React.useState(SEED_INVOICES);
  const [comments, setComments] = React.useState(SEED_COMMENTS);
  const withComments = projects.reduce((a, p) => a + p.disciplines.filter((d) => d.rungs.some((r) => r.state === "comments")).length, 0);
  const modules: DeskModule[] = [
    { id: "ladder", label: "Submission ladder", count: withComments, title: "Submission ladder", blurb: "Every discipline on every project, climbing from concept to GFC", icon: Layers3, notes: ["Each column is a discipline, each rung a submission stage from concept to GFC.", "Green rungs are approved; amber has client comments to close; blue is with the client.", "Click a rung to issue the next revision, chase the client or mark it approved. Approvals raise the fee invoice."], render: () => <LadderModule projects={projects} setProjects={setProjects} setInvoices={setInvoices} /> },
    { id: "comments", label: "Client comments", count: comments.filter((c) => c.status === "Open").length, title: "Client comments", blurb: "Every comment against its drawing, who owns it and how old it is", icon: MessageSquareText, render: () => <CommentsModule comments={comments} setComments={setComments} /> },
    { id: "hours", label: "Man-hours", title: "Man-hours", blurb: "Hours burnt against fee and progress, and who is over-loaded", icon: Clock3, render: () => <HoursModule projects={projects} /> },
    { id: "money", label: "Milestone invoices", count: invoices.filter((i) => i.status === "Ready").length, title: "Milestone invoices", blurb: "Fees released by approvals, billed and collected", icon: IndianRupee, render: () => <MoneyModule invoices={invoices} setInvoices={setInvoices} /> },
    { id: "team", label: "People", title: "People", blurb: "Leads, engineers, BIM and drafting", icon: Users, render: () => <PeopleModule members={team} unit="sheets" /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents tracking comments, issuing sets and watching hours", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "ACC, Outlook, Tally and timesheets", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: submission ladder ---------------- */

function LadderModule({ projects, setProjects, setInvoices }: { projects: Project[]; setProjects: React.Dispatch<React.SetStateAction<Project[]>>; setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>> }) {
  const desk = useDesk();
  const [pid, setPid] = React.useState(projects[0].id);
  const [pick, setPick] = React.useState<{ did: string; i: number } | null>(null);
  const sheets = useDrift(1920, 3, 3000);
  const project = projects.find((p) => p.id === pid)!;
  const disc = project.disciplines.find((d) => d.id === pick?.did) ?? null;
  const all = projects.flatMap((p) => p.disciplines.flatMap((d) => d.rungs));
  const openComments = all.reduce((a, r) => a + r.open, 0);

  const setRung = (did: string, i: number, patch: Partial<Rung>) =>
    setProjects((cur) => cur.map((p) => (p.id !== pid ? p : { ...p, disciplines: p.disciplines.map((d) => (d.id !== did ? d : { ...d, rungs: d.rungs.map((r, k) => (k === i ? { ...r, ...patch } : k === i + 1 && patch.state === "approved" && r.state === "future" ? { ...r, state: "drafting" as const } : r)) })) })));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="GFC sets approved" value={all.filter((r, i) => i % 5 === 4 && r.state === "approved").length + " of 16"} hint="disciplines across 4 projects" icon={CheckCheck} tone="ok" />
        <Stat label="With client" value={all.filter((r) => r.state === "client").length} hint="waiting for comments" icon={Send} tone="info" />
        <Stat label="Open comments" value={openComments} delta="+7" deltaGood={false} hint="today" icon={MessageSquareText} tone="warn" />
        <Stat label="Sheets in register" value={Math.round(sheets).toLocaleString("en-IN")} hint="all revisions" icon={FileStack} />
      </div>
      <Panel live title="Submission ladder" sub={`${project.name} · ${project.client} · ${project.area}`} action={<Segmented size="sm" options={projects.map((p) => ({ value: p.id, label: p.code.replace("RDC-", "") }))} value={pid} onChange={(v) => { setPid(v); setPick(null); }} />}>
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <div className="flex min-w-[640px] gap-4">
            <div className="flex w-[92px] shrink-0 flex-col-reverse justify-start gap-2 pb-[44px]">
              {RUNGS.map((r) => (
                <span key={r} className="flex h-[52px] items-center text-[11.5px] font-medium text-d-mute">
                  {r}
                </span>
              ))}
            </div>
            {project.disciplines.map((d) => {
              const top = d.rungs.reduce((a, r, i) => (r.state !== "future" ? i : a), 0);
              return (
                <div key={d.id} className="flex min-w-[118px] flex-1 flex-col">
                  <div className="relative flex flex-col-reverse gap-2">
                    <span className="absolute inset-y-0 left-2 w-[3px] rounded-full bg-d-line" />
                    <span className="absolute inset-y-0 right-2 w-[3px] rounded-full bg-d-line" />
                    <span className="absolute bottom-0 left-2 w-[3px] rounded-full bg-d-accent transition-all duration-700" style={{ height: `${((top + 1) / RUNGS.length) * 100}%` }} />
                    {d.rungs.map((r, i) => {
                      const meta = RUNG_META[r.state];
                      const color = toneVar(meta.tone);
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setPick({ did: d.id, i })}
                          className={cn("relative z-[1] mx-4 flex h-[52px] flex-col justify-center rounded-[10px] px-2.5 text-left transition-transform hover:-translate-y-0.5", r.state === "future" && "border border-dashed border-d-line")}
                          style={
                            r.state === "future"
                              ? undefined
                              : { background: r.state === "approved" ? `color-mix(in oklab, ${color} 16%, var(--d-panel))` : `color-mix(in oklab, ${color} 11%, var(--d-panel))`, boxShadow: `inset 0 0 0 1.5px color-mix(in oklab, ${color} ${r.state === "approved" ? 40 : 70}%, transparent)` }
                          }
                        >
                          <span className="flex items-center justify-between gap-1">
                            <span className="text-[11.5px] font-semibold" style={{ color: r.state === "future" ? "var(--d-mute)" : color }}>
                              {r.state === "future" ? "—" : `R${r.rev}`}
                            </span>
                            {r.open > 0 && <span className="rounded-full bg-d-warn px-1.5 font-mono text-[10px] font-semibold text-white">{r.open}</span>}
                            {r.state === "approved" && <CheckCheck className="h-3.5 w-3.5" style={{ color }} />}
                          </span>
                          <span className="truncate text-[10.5px] text-d-mute">{r.state === "future" ? RUNGS[i] : meta.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-2 text-center">
                    <p className="text-[12.5px] font-semibold">{d.name}</p>
                    <p className="text-[11px] text-d-mute">{d.lead.split(" ")[0]}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-[11.5px] text-d-mute">
          {(Object.keys(RUNG_META) as RungState[]).map((k) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: k === "future" ? "var(--d-sunk)" : toneVar(RUNG_META[k].tone) }} />
              {RUNG_META[k].label}
            </span>
          ))}
        </div>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Projects at a glance" sub="Click to switch the ladder">
          <ul className="space-y-3">
            {projects.map((p) => {
              const done = p.disciplines.reduce((a, d) => a + d.rungs.filter((r) => r.state === "approved").length, 0);
              const total = p.disciplines.length * 5;
              return (
                <li key={p.id}>
                  <button type="button" onClick={() => setPid(p.id)} className={cn("w-full rounded-[12px] border p-3 text-left transition-colors", p.id === pid ? "border-d-accent bg-d-soft" : "border-d-line hover:bg-d-sunk")}>
                    <span className="flex justify-between gap-2 text-[13.5px] font-semibold">
                      {p.name}
                      <span className="font-mono text-[12px] text-d-mute">
                        {done}/{total} rungs
                      </span>
                    </span>
                    <span className="block text-[12px] text-d-mute">
                      {p.client} · fee {inr(p.fee, { compact: true })}
                    </span>
                    <Meter value={done} max={total} className="mt-2" />
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel title="Rungs by status" sub="All projects">
          <Bars
            height={200}
            data={RUNGS.map((label, i) => {
              const row = projects.flatMap((p) => p.disciplines.map((d) => d.rungs[i].state));
              return { label, value: row.length, stack: [{ name: "Approved", value: row.filter((x) => x === "approved").length, tone: "ok" as const }, { name: "Comments", value: row.filter((x) => x === "comments").length, tone: "warn" as const }, { name: "With client", value: row.filter((x) => x === "client").length, tone: "info" as const }, { name: "Drafting", value: row.filter((x) => x === "drafting").length, tone: "accent" as const }, { name: "Not started", value: row.filter((x) => x === "future").length, tone: "neutral" as const }] };
            })}
          />
        </Panel>
      </div>
      <Sheet
        open={!!disc && !!pick}
        onOpenChange={(o) => !o && setPick(null)}
        eyebrow={disc ? `${project.code}-${disc.id} · lead ${disc.lead}` : ""}
        title={disc && pick ? `${disc.name} · ${RUNGS[pick.i]}` : ""}
        sub={disc && pick ? `${RUNG_META[disc.rungs[pick.i].state].label} · fee at this rung ${inr(disc.fee * RUNG_SHARE[pick.i], { compact: true })}` : ""}
        footer={
          disc &&
          pick && (
            <>
              <Btn
                icon={Send}
                onClick={() => {
                  const r = disc.rungs[pick.i];
                  const rev = r.state === "future" ? 0 : r.rev + (r.state === "comments" ? 1 : 0);
                  setRung(disc.id, pick.i, { state: "client", rev, open: 0 });
                  toast.success(`R${rev} issued to ${project.client}`, { description: "Transmittal Clerk sent the set with revision table and cover letter." });
                  desk.log(`${project.code} ${disc.name} ${RUNGS[pick.i]} R${rev} issued`, "info");
                }}
              >
                Issue {disc.rungs[pick.i].state === "comments" ? "next revision" : "to client"}
              </Btn>
              <Btn
                variant="solid"
                icon={CheckCheck}
                disabled={disc.rungs[pick.i].state === "approved"}
                onClick={() => {
                  const amount = Math.round(disc.fee * RUNG_SHARE[pick.i]);
                  setRung(disc.id, pick.i, { state: "approved", open: 0 });
                  setInvoices((cur) => [{ id: `INV-${cur.length + 1}`, project: project.id, milestone: `${disc.name} ${RUNGS[pick.i].toLowerCase()} approved, ${Math.round(RUNG_SHARE[pick.i] * 100)}%`, amount, days: 0, status: "Ready" }, ...cur]);
                  toast.success(`${disc.name} ${RUNGS[pick.i]} approved`, { description: `Milestone invoice for ${inr(amount)} is ready to raise.` });
                  desk.log(`${project.code} ${disc.name} ${RUNGS[pick.i]} approved, ${inr(amount, { compact: true })} billable`, "ok");
                  setPick(null);
                }}
              >
                Mark approved
              </Btn>
            </>
          )
        }
      >
        {disc && pick && (
          <div className="space-y-5">
            <KV
              items={[
                { k: "Status", v: <Pill tone={RUNG_META[disc.rungs[pick.i].state].tone}>{RUNG_META[disc.rungs[pick.i].state].label}</Pill> },
                { k: "Revision", v: disc.rungs[pick.i].state === "future" ? "—" : `R${disc.rungs[pick.i].rev}` },
                { k: "Comments open", v: disc.rungs[pick.i].open },
                { k: "Comments closed", v: disc.rungs[pick.i].closed },
                { k: "Planned", v: `${disc.rungs[pick.i].date} 2026` },
                { k: "Client", v: project.client },
              ]}
            />
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">This discipline&apos;s ladder</p>
              <div className="flex gap-1">
                {disc.rungs.map((r, i) => (
                  <span key={i} className="flex-1">
                    <span className="block h-2 rounded-full" style={{ background: r.state === "future" ? "var(--d-sunk)" : toneVar(RUNG_META[r.state].tone) }} />
                    <span className="mt-1 block text-[10px] text-d-mute">{RUNGS[i]}</span>
                  </span>
                ))}
              </div>
            </div>
            {disc.rungs[pick.i].state === "client" && (
              <Btn
                size="sm"
                variant="soft"
                icon={MessageSquareText}
                onClick={() => {
                  toast.success("Chaser sent to client", { description: `${project.client}: comments requested within 5 working days.` });
                  desk.log(`Chased ${project.client} for ${disc.name} comments`);
                }}
              >
                Chase client for comments
              </Btn>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Comments ---------------- */

function CommentsModule({ comments, setComments }: { comments: Comment[]; setComments: React.Dispatch<React.SetStateAction<Comment[]>> }) {
  const desk = useDesk();
  const tone: Record<Comment["status"], Tone> = { Open: "warn", Replied: "info", Closed: "ok" };
  const setStatus = (ids: string[], status: Comment["status"]) => {
    setComments((cur) => cur.map((c) => (ids.includes(c.id) ? { ...c, status } : c)));
    toast.success(`${ids.length} comment${ids.length > 1 ? "s" : ""} marked ${status.toLowerCase()}`);
    desk.log(`${ids.length} comments → ${status}`, status === "Closed" ? "ok" : "info");
  };
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Open in register" value={comments.filter((c) => c.status === "Open").length} icon={MessageSquareText} tone="warn" />
        <Stat label="Older than 14 days" value={comments.filter((c) => c.status === "Open" && c.age > 14).length} hint="both Kharadi layout" icon={AlertTriangle} tone="late" />
        <Stat label="Average reply time" value="5.2 days" delta="-1.1" deltaGood={false} icon={Clock3} />
      </div>
      <Panel title="Comment register" sub="Select rows to mark replied or closed">
        <DataTable
          rows={comments}
          rowKey={(c) => c.id}
          search={(c) => `${c.drawing} ${c.text} ${c.by}`}
          searchPlaceholder="Search drawing or comment"
          filter={{ get: (c) => c.status, options: ["Open", "Replied", "Closed"] }}
          bulk={[
            { label: "Mark replied", run: (k) => setStatus(k, "Replied") },
            { label: "Close", run: (k) => setStatus(k, "Closed") },
          ]}
          columns={[
            { key: "d", label: "Drawing", render: (c) => <span className="font-mono text-[12px] font-medium">{c.drawing}</span>, sort: (c) => c.drawing },
            { key: "t", label: "Comment", render: (c) => <span className="text-[12.5px]">{c.text}</span> },
            { key: "by", label: "From", render: (c) => <span className="text-d-mute">{c.by}</span>, wide: true },
            { key: "o", label: "Owner", render: (c) => c.owner },
            { key: "a", label: "Age", align: "right", render: (c) => <span className="tnum font-mono" style={{ color: c.age > 14 ? "var(--d-late)" : undefined }}>{c.age}d</span>, sort: (c) => c.age },
            { key: "s", label: "Status", render: (c) => <Pill tone={tone[c.status]}>{c.status}</Pill> },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Man-hours ---------------- */

function HoursModule({ projects }: { projects: Project[] }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {projects.map((p) => {
          const burn = Math.round((p.burntHrs / p.budgetHrs) * 100);
          const over = burn - p.progress;
          return (
            <Stat key={p.id} label={p.name} value={`${burn}% hrs`} hint={`${p.progress}% progress · ${p.burntHrs.toLocaleString("en-IN")} of ${p.budgetHrs.toLocaleString("en-IN")} h`} icon={Boxes} tone={over > 5 ? "late" : "ok"} />
          );
        })}
      </div>
      <Panel title="Hours burnt vs progress" sub="When the blue bar runs ahead of the green, the fee is being eaten">
        <ul className="space-y-4">
          {projects.map((p) => (
            <li key={p.id}>
              <p className="mb-1 flex justify-between text-[13px]">
                <span className="font-medium">{p.name}</span>
                <span className="font-mono text-[12px] text-d-mute">{inr((p.fee / p.budgetHrs) * (p.budgetHrs - p.burntHrs), { compact: true })} of fee left</span>
              </p>
              <Meter value={p.burntHrs} max={p.budgetHrs} tone="accent" />
              <Meter value={p.progress} max={100} tone="ok" className="mt-1" />
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Utilisation by week" sub="% of a 45-hour week. Over 100% is overtime. Click a cell.">
        <HeatGrid rows={PEOPLE} cols={WEEKS} values={UTIL} format={(v) => `${v}`} onCell={(r, c) => toast(`${PEOPLE[r]} · ${WEEKS[c]}`, { description: `${UTIL[r][c]}% · ${Math.round((UTIL[r][c] / 100) * 45)} hours booked` })} />
      </Panel>
    </div>
  );
}

/* ---------------- Milestone invoices ---------------- */

function MoneyModule({ invoices, setInvoices }: { invoices: Invoice[]; setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>> }) {
  const desk = useDesk();
  const [view, setView] = React.useState<"Billed" | "Paid">("Billed");
  const ready = invoices.filter((i) => i.status === "Ready");
  const billed = invoices.filter((i) => i.status === "Billed");
  const buckets = [
    { label: "0–30 days", value: billed.filter((i) => i.days <= 30).reduce((a, i) => a + i.amount, 0), tone: "ok" as const },
    { label: "31–60 days", value: billed.filter((i) => i.days > 30 && i.days <= 60).reduce((a, i) => a + i.amount, 0), tone: "info" as const },
    { label: "61–90 days", value: billed.filter((i) => i.days > 60 && i.days <= 90).reduce((a, i) => a + i.amount, 0), tone: "warn" as const },
    { label: "90+ days", value: billed.filter((i) => i.days > 90).reduce((a, i) => a + i.amount, 0), tone: "late" as const },
  ];
  const name = (id: string) => SEED_PROJECTS.find((p) => p.id === id)?.name ?? id;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Ready to invoice" value={inr(ready.reduce((a, i) => a + i.amount, 0), { compact: true })} hint={`${ready.length} approvals`} icon={Receipt} tone="accent" />
        <Stat label="Billed, unpaid" value={inr(billed.reduce((a, i) => a + i.amount, 0), { compact: true })} hint={`${billed.length} invoices`} icon={IndianRupee} tone="warn" />
        <Stat label="Collected this year" value="₹1.86 Cr" delta="+21%" icon={CheckCheck} tone="ok" />
        <Stat label="Fee left to earn" value="₹1.42 Cr" hint="4 projects" icon={Layers3} />
      </div>
      <Panel icon={Receipt} title="Ready to raise" sub="Released by approvals on the ladder. Approve to send from Tally with GST.">
        {ready.length ? (
          <ApprovalQueue
            items={ready.map((i) => ({ id: i.id, title: i.milestone, sub: name(i.project), amount: inr(i.amount), meta: "approved", tone: "ok" }))}
            approveLabel="Raise invoice"
            onDecide={(id, d) => {
              if (d === "approved") {
                setInvoices((cur) => cur.map((i) => (i.id === id ? { ...i, status: "Billed" } : i)));
                desk.log(`Invoice ${id} raised`, "ok");
              }
            }}
          />
        ) : (
          <p className="text-[13px] text-d-mute">Nothing waiting. Approvals on the ladder land here.</p>
        )}
      </Panel>
      <Panel title="Ageing" sub="Billed and not yet paid">
        <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <Panel title="Invoices" action={<Segmented size="sm" options={["Billed", "Paid"] as const} value={view} onChange={setView} />}>
        <DataTable
          rows={invoices.filter((i) => i.status === view)}
          rowKey={(i) => i.id}
          empty="Nothing here yet."
          columns={[
            { key: "p", label: "Project", render: (i) => <span className="font-medium">{name(i.project)}</span> },
            { key: "m", label: "Milestone", render: (i) => <span className="text-d-mute">{i.milestone}</span> },
            { key: "a", label: "Amount", align: "right", render: (i) => <span className="tnum font-mono">{inr(i.amount)}</span>, sort: (i) => i.amount },
            { key: "d", label: "Days", align: "right", render: (i) => <span className="tnum font-mono" style={{ color: i.days > 90 ? "var(--d-late)" : undefined }}>{i.days}</span>, sort: (i) => i.days },
            {
              key: "x",
              label: "",
              align: "right",
              render: (i) =>
                i.status === "Billed" ? (
                  <Btn
                    size="sm"
                    variant="soft"
                    onClick={(e) => {
                      e.stopPropagation();
                      setInvoices((cur) => cur.map((x) => (x.id === i.id ? { ...x, status: "Paid" } : x)));
                      toast.success("Marked paid", { description: `${inr(i.amount)} · receipt posted to Tally` });
                      desk.log(`${name(i.project)}: ${inr(i.amount, { compact: true })} received`, "ok");
                    }}
                  >
                    Mark paid
                  </Btn>
                ) : (
                  <Pill tone="ok">Paid</Pill>
                ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}
