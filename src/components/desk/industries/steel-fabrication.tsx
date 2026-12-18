"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Construction,
  FileText,
  Flame,
  HardHat,
  IndianRupee,
  Layers,
  MessageCircle,
  Plug,
  Receipt,
  Scissors,
  Send,
  Timer,
  Truck,
  Users,
  Weight,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Bars, HBars } from "../charts";
import { AgingBar, ApprovalQueue, Board, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Rudrashila Structures, Raipur. Fictional structural steel
   fabricator and erector. Every job is measured in tonnes moving
   through cutting, welding, painting, dispatch and erection.
   ============================================================ */

const STAGES = ["Pending", "Cut", "Welded", "Painted", "Dispatched", "Erected"] as const;
type Stage = (typeof STAGES)[number];
const stageTone: Record<Stage, Tone> = { Pending: "neutral", Cut: "info", Welded: "warn", Painted: "accent", Dispatched: "ok", Erected: "ok" };
const stageColor: Record<Stage, string> = {
  Pending: "color-mix(in oklab, var(--d-mute) 22%, transparent)",
  Cut: "#7c8aa0",
  Welded: "#475569",
  Painted: "var(--d-accent)",
  Dispatched: "#f59e5b",
  Erected: "var(--d-ok)",
};

type Job = { id: string; name: string; client: string; site: string; rate: number; billedT: number; due: string; t: Record<Stage, number> };

const seedJobs: Job[] = [
  { id: "RS-231", name: "Rolling mill shed extension", client: "Siltara Ispat Ltd", site: "Siltara", rate: 94000, billedT: 271, due: "15 Jan", t: { Pending: 22, Cut: 18, Welded: 26, Painted: 31, Dispatched: 14, Erected: 309 } },
  { id: "RS-236", name: "Coal conveyor gallery, 140 m", client: "Korba Thermal Utilities", site: "Korba", rate: 112000, billedT: 96, due: "28 Feb", t: { Pending: 118, Cut: 36, Welded: 41, Painted: 22, Dispatched: 9, Erected: 104 } },
  { id: "RS-238", name: "Pipe rack, 3 tiers", client: "Urla Ferro Alloys", site: "Urla", rate: 98000, billedT: 64, due: "31 Jan", t: { Pending: 34, Cut: 28, Welded: 19, Painted: 16, Dispatched: 12, Erected: 71 } },
  { id: "RS-240", name: "Clinker silo roof structure", client: "Bhilai Cement Works", site: "Jamul", rate: 106000, billedT: 0, due: "20 Mar", t: { Pending: 142, Cut: 24, Welded: 6, Painted: 0, Dispatched: 0, Erected: 0 } },
  { id: "RS-242", name: "PEB warehouse, 60 × 120 m", client: "Mahanadi Logistics Park", site: "Tilda", rate: 88000, billedT: 182, due: "10 Jan", t: { Pending: 0, Cut: 4, Welded: 9, Painted: 18, Dispatched: 26, Erected: 214 } },
  { id: "RS-244", name: "Washery screen house", client: "Mahanadi Coal Washery", site: "Raigarh", rate: 101000, billedT: 0, due: "5 Apr", t: { Pending: 196, Cut: 12, Welded: 0, Painted: 0, Dispatched: 0, Erected: 0 } },
];
const totalOf = (j: Job) => STAGES.reduce((a, s) => a + j.t[s], 0);

type Mark = { id: string; job: string; desc: string; tonnes: number; bay: "Cutting" | "Fit-up" | "Welding" | "Blast & paint" | "Ready to load"; welder?: string; hold?: string };
const seedMarks: Mark[] = [
  { id: "C-14", job: "RS-236", desc: "Gallery truss, panel 7", tonnes: 6.8, bay: "Welding", welder: "Bay 2 · Ramesh" },
  { id: "C-15", job: "RS-236", desc: "Gallery truss, panel 8", tonnes: 6.8, bay: "Fit-up" },
  { id: "TR-02", job: "RS-236", desc: "Trestle T2, 18 m", tonnes: 9.2, bay: "Cutting" },
  { id: "PR-21", job: "RS-238", desc: "Pipe rack portal, grid 9", tonnes: 3.4, bay: "Blast & paint" },
  { id: "PR-22", job: "RS-238", desc: "Pipe rack portal, grid 10", tonnes: 3.4, bay: "Welding", welder: "Bay 1 · Imran" },
  { id: "PR-B4", job: "RS-238", desc: "Longitudinal beams, lot 4", tonnes: 5.1, bay: "Ready to load" },
  { id: "RM-C8", job: "RS-231", desc: "Crane girder, 24 m", tonnes: 7.6, bay: "Welding", welder: "Bay 3 · SAW", hold: "UT on butt joint pending" },
  { id: "RM-R3", job: "RS-231", desc: "Roof trusses, set 3", tonnes: 8.2, bay: "Blast & paint" },
  { id: "SR-01", job: "RS-240", desc: "Ring beam segments", tonnes: 6.0, bay: "Fit-up" },
  { id: "SR-02", job: "RS-240", desc: "Radial rafters, lot 1", tonnes: 4.4, bay: "Cutting" },
  { id: "PB-P9", job: "RS-242", desc: "Purlins + sag rods, last lot", tonnes: 4.0, bay: "Ready to load" },
  { id: "WS-C1", job: "RS-244", desc: "Columns, grid A", tonnes: 8.6, bay: "Cutting" },
];
const BAYS = ["Cutting", "Fit-up", "Welding", "Blast & paint", "Ready to load"] as const;

type RaBill = { no: string; job: string; client: string; tonnes: number; amount: number; status: "Draft" | "Submitted" | "Certified" | "Paid part"; days: number; retention: number };
const raBills: RaBill[] = [
  { no: "RA-07", job: "RS-231", client: "Siltara Ispat Ltd", tonnes: 42, amount: 3948000, status: "Certified", days: 38, retention: 197400 },
  { no: "RA-06", job: "RS-231", client: "Siltara Ispat Ltd", tonnes: 51, amount: 4794000, status: "Paid part", days: 71, retention: 239700 },
  { no: "RA-03", job: "RS-236", client: "Korba Thermal Utilities", tonnes: 38, amount: 4256000, status: "Submitted", days: 24, retention: 212800 },
  { no: "RA-02", job: "RS-236", client: "Korba Thermal Utilities", tonnes: 33, amount: 3696000, status: "Certified", days: 56, retention: 184800 },
  { no: "RA-04", job: "RS-238", client: "Urla Ferro Alloys", tonnes: 27, amount: 2646000, status: "Submitted", days: 12, retention: 132300 },
  { no: "RA-09", job: "RS-242", client: "Mahanadi Logistics Park", tonnes: 46, amount: 4048000, status: "Certified", days: 94, retention: 202400 },
  { no: "RA-10", job: "RS-242", client: "Mahanadi Logistics Park", tonnes: 36, amount: 3168000, status: "Submitted", days: 18, retention: 158400 },
];

type Crew = { id: string; lead: string; site: string; job: string; men: number; crane: string; tonnesWeek: number; target: number; issue?: string };
const crews: Crew[] = [
  { id: "E1", lead: "Bhupendra Sahu", site: "Siltara", job: "RS-231", men: 14, crane: "60 t hydra + 25 t", tonnesWeek: 38, target: 40 },
  { id: "E2", lead: "Raju Nishad", site: "Korba", job: "RS-236", men: 18, crane: "100 t crawler (hired)", tonnesWeek: 22, target: 35, issue: "Crawler idle 2 days for ground prep" },
  { id: "E3", lead: "Santosh Verma", site: "Tilda", job: "RS-242", men: 12, crane: "25 t hydra", tonnesWeek: 31, target: 30 },
  { id: "E4", lead: "Kamlesh Dhruw", site: "Urla", job: "RS-238", men: 10, crane: "40 t hydra", tonnesWeek: 14, target: 20, issue: "Waiting on lot 4 beams" },
];

const team: TeamMember[] = [
  { name: "Vikram Agrawal", role: "Owner", status: "Busy", load: 90, focus: "Korba crawler idle, Mahanadi RA-09 at 94 days", tasks: [{ title: "Call Mahanadi accounts head", due: "11:30" }, { title: "Approve plate order 48 t", due: "2:00" }], week: [1, 1, 1, 1, 1, 1], since: "2003" },
  { name: "Ankit Agrawal", role: "Projects & billing", status: "Busy", load: 84, focus: "RA-11 draft for Siltara, 38 t erected", tasks: [{ title: "RA-11 measurement sheet", due: "4:00" }, { title: "Korba joint measurement", due: "Fri" }], week: [1, 1, 1, 1, 1, 0], since: "2014" },
  { name: "Manoj Patel", role: "Shop superintendent", status: "On floor", load: 92, focus: "Welding bay at 41 t WIP, crane girder UT", tasks: [{ title: "Crane girder UT with inspector", due: "12:00" }, { title: "Shift 4 welders to bay 2", due: "now" }], week: [1, 1, 1, 1, 1, 1], since: "2008" },
  { name: "Sunil Sharma", role: "Drawings & detailing", status: "On floor", load: 70, focus: "RS-244 shop drawings, rev B", tasks: [{ title: "RS-244 grid A columns", due: "today", done: true }, { title: "Client approval rev B", due: "Thu" }], week: [1, 1, 1, 1, 1, 0], since: "2016" },
  { name: "Raju Nishad", role: "Erection lead, Korba", status: "In field", load: 66, focus: "Ground prep for 100 t crawler", tasks: [{ title: "Soil compaction report", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Farida Khan", role: "QA/QC", status: "On floor", load: 74, focus: "DFT checks on RS-231 trusses", tasks: [{ title: "DFT readings set 3", due: "1:00" }, { title: "WPS file for Korba", due: "Fri" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Deepak Sahu", role: "Stores & dispatch", status: "On floor", load: 62, focus: "2 trailers for Urla and Tilda", tasks: [{ title: "Load PR-B4 beams", due: "3:00" }, { title: "Challans + e-way bills", due: "4:30" }], week: [1, 1, 1, 1, 1, 1], since: "2017" },
];

const agents: WorkforceAgent[] = [
  { name: "Tonnage Clerk", role: "Turns bay and site updates into tonnes per stage", icon: Weight, status: "Running", runsToday: 14, hoursSaved: 4.5, accuracy: 95, last: "5 min ago", skills: ["Assembly marks", "Weights from drawings", "Site photos"], schedule: "Every hour", log: ["RS-231: 6.2 t moved to erected", "Welding bay WIP 41 t, above 35 t limit", "Korba site: 0 t erected for 2 days"] },
  { name: "RA Bill Writer", role: "Drafts RA bills from erected tonnes and measurement sheets", icon: Receipt, status: "Needs you", runsToday: 2, hoursSaved: 6, accuracy: 92, last: "30 min ago", skills: ["BOQ", "Measurement", "GST"], schedule: "Weekly, Thursday", inbox: [{ title: "RA-11 for Siltara ready: 38 t, ₹35.7 L", detail: "Erected tonnes match the site log and photos. Needs your sign-off before Ankit submits." }], log: ["Drafted RA-11 Siltara", "Matched RA-10 Tilda with client JMS", "Flagged retention ₹13.3 L across jobs"] },
  { name: "Crew Planner", role: "Balances erection crews and cranes across sites", icon: HardHat, status: "Needs you", runsToday: 5, hoursSaved: 3, accuracy: 88, last: "1 h ago", skills: ["Crane hire", "Site readiness", "Dispatch"], schedule: "Daily 7 AM", inbox: [{ title: "Korba crawler idle for 2 days", detail: "₹38,000 a day hire. Move 6 men to Urla until ground prep finishes Saturday?" }], log: ["Urla waiting on beams lot 4", "Tilda ahead by 1 t", "Siltara crew at 95%"] },
  { name: "Dues Chaser", role: "Follows certified RA bills to payment", icon: IndianRupee, status: "Running", runsToday: 3, hoursSaved: 3.5, accuracy: 90, last: "2 h ago", skills: ["Client portals", "Email", "Tally"], schedule: "Mon, Wed, Fri", log: ["RA-09 Mahanadi at 94 days, escalated", "RA-02 Korba certified 56 days ago", "Siltara paid ₹28 L on RA-06"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "RA bills, GST, retention and client ledgers.", synced: "10 min ago", records: "6,210 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Tekla exports", category: "Drawings", status: "Connected", detail: "Assembly marks and weights from shop drawings.", synced: "Yesterday", records: "4,812 marks", mark: "TK", color: "#475569" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Site photos, crew updates, client progress.", synced: "just now", records: "1,420 chats", mark: "W", color: "#1f9d55" },
  { name: "Weighbridge", category: "Shop", status: "Connected", detail: "Outgoing trailers weighed for dispatch tonnes.", synced: "live", records: "38 trips this month", mark: "WB", color: "#ea580c" },
  { name: "Client portal (Korba)", category: "Clients", status: "Error", detail: "Vendor login expired; RA-03 status can't be read.", synced: "4 days ago", records: "—", mark: "KT", color: "#b45309" },
  { name: "Google Drive", category: "Documents", status: "Available", detail: "MTCs, WPS and inspection reports in one folder per job.", synced: "—", records: "—", mark: "GD", color: "#0f9d58" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "steel-fabrication",
  company: "Rudrashila Structures",
  brand: "Rudrashila",
  city: "Raipur",
  state: "CG",
  icon: Construction,
  tagline: "6 live jobs · 1,581 t on order · 2 shop bays · 4 erection crews · 148 people",
  owner: { name: "Vikram Agrawal", first: "Vikram", initials: "VA", role: "Owner" },
  theme: {
    variant: "atelier",
    paper: "#f4f5f7",
    panel: "#ffffff",
    sunk: "#eceef2",
    ink: "#1e2530",
    mute: "#5f6b7a",
    line: "#dde2e8",
    accent: "#ea580c",
    accentInk: "#ffffff",
    soft: "#fdeadb",
    ok: "#2f8a5f",
    warn: "#b7791f",
    late: "#c2362b",
    info: "#475569",
    heading: "sans",
    radius: 12,
  },
  brief: "312 t fabricated this month against 350. The welding bay is the bottleneck at 41 t of work in progress, the Korba crawler has stood idle for 2 days, and RA-09 from Mahanadi is 94 days old.",
  pulse: [
    { label: "Fabricated this month", value: "312 t", delta: "-38 t", good: false, trend: [40, 92, 150, 196, 248, 290, 312], module: "tonnage" },
    { label: "Erected this week", value: "105 t", delta: "+9 t", trend: [72, 80, 88, 96, 92, 96, 105], tone: "ok", module: "crews" },
    { label: "RA bills unpaid", value: "₹2.66 Cr", delta: "+₹31 L", good: false, trend: [1.9, 2.0, 2.2, 2.3, 2.4, 2.5, 2.66], tone: "warn", module: "bills" },
    { label: "Welding bay WIP", value: "41 t", delta: "+6 t", good: false, trend: [28, 30, 33, 35, 36, 38, 41], tone: "late", module: "shop" },
  ],
  agenda: [
    { at: 8, title: "Shop huddle", detail: "Welding bay over limit", tone: "warn", module: "shop" },
    { at: 11.5, title: "Mahanadi accounts call", detail: "RA-09 at 94 days", tone: "late", module: "bills" },
    { at: 12, title: "Crane girder UT", detail: "Third-party inspector", tone: "info", module: "shop" },
    { at: 14, title: "Plate order sign-off", detail: "48 t E350 for Korba", tone: "accent", module: "tonnage" },
    { at: 15, title: "Trailers out", detail: "Urla beams + Tilda purlins", count: 2, tone: "ok", module: "crews" },
    { at: 17, title: "RA-11 review", detail: "Siltara, 38 t", tone: "accent", module: "bills" },
  ],
  activity: [
    { time: "11:35 AM", text: "Tonnage Clerk: 6.2 t on RS-231 marked erected", tone: "ok" },
    { time: "11:10 AM", text: "Crane girder RM-C8 on hold for UT", tone: "warn" },
    { time: "10:40 AM", text: "Korba site: crawler still idle, ground prep day 2", tone: "late" },
    { time: "10:05 AM", text: "Siltara Ispat paid ₹28 L against RA-06", tone: "ok" },
    { time: "9:30 AM", text: "Sunil issued RS-244 grid A column drawings", tone: "info" },
    { time: "8:15 AM", text: "Attendance: 132 of 148 in, 18 at Korba", tone: "neutral" },
  ],
  asks: [
    { q: "Are we going to make 350 t this month?", a: "Not at this pace. 312 t is done with 9 working days left, so we need 38 t more, about 4.2 t a day. The shop has averaged 3.6 t.\n\nThe gap is the welding bay: 41 t is sitting there against a 35 t limit. Moving 4 welders from bay 1 fit-up to bay 2 for a week gets about 0.7 t a day more, which closes it.", sources: ["Tonnage tracker", "Shop board"] },
    { q: "How much money is stuck in RA bills?", a: "₹2.66 Cr across 7 bills. ₹1.17 Cr is certified but unpaid:\n• RA-09 Mahanadi Logistics Park ₹40.5 L at 94 days\n• RA-02 Korba Thermal ₹37 L at 56 days\n• RA-07 Siltara Ispat ₹39.5 L at 38 days\n\nRetention held across jobs is ₹13.3 L. RA-11 for Siltara (38 t, ₹35.7 L) is drafted and waiting on you.", sources: ["RA bills", "Tally"] },
    { q: "Why is Korba behind?", a: "The 100 t crawler arrived on Monday but the ground at trestle T2 failed compaction, so it has stood idle for 2 days at ₹38,000 a day. The crew erected 22 t this week against 35.\n\nGround prep finishes Saturday. Until then, 6 of the 18 men can help Urla, which is short of hands once lot 4 beams arrive today.", sources: ["Site crews", "Crew Planner"] },
    { q: "Which job makes the most per tonne?", a: "The Korba conveyor gallery at ₹1,12,000 a tonne, then the Bhilai silo roof at ₹1,06,000. The Tilda PEB warehouse is the thinnest at ₹88,000 but it is almost done: 214 of 271 t erected.", sources: ["Job register"] },
    { q: "Draft a progress update for Siltara Ispat", a: "Draft (not sent):\n\n“Dear Sir, progress on the rolling mill shed extension (RS-231): 309 t of 420 t erected, 31 t painted and ready, crane girder RM-C8 under UT today. RA-11 for 38 t erected since the last bill follows this week. We remain on track for 15 Jan. Regards, Ankit Agrawal, Rudrashila Structures”", sources: ["Tonnage tracker", "RA bills"] },
  ],
  run: {
    label: "Runs every hour. You can also run it now.",
    title: "Tonnage Clerk",
    steps: [
      { text: "Read bay boards and 4 site WhatsApp groups", result: "12 marks moved, 6.2 t erected" },
      { text: "Total tonnes by job and stage", result: "312 t fabricated, 105 t erected this week" },
      { text: "Check bay limits", result: "Welding bay 41 t against a 35 t limit" },
      { text: "Match erected tonnes to RA bills", result: "38 t unbilled on Siltara" },
      { text: "Draft owner notes", result: "1 RA bill, 1 crew move" },
    ],
    outcome: "Move 4 welders to bay 2 for a week to clear the welding pile, sign off RA-11 for Siltara (₹35.7 L), and send 6 Korba men to Urla until Saturday.",
    actions: ["Move 4 welders to bay 2", "Approve RA-11", "Shift 6 men Korba → Urla", "Send Siltara progress"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function SteelFabricationDesk() {
  const [jobs, setJobs] = React.useState(seedJobs);
  const [marks, setMarks] = React.useState(seedMarks);

  const modules: DeskModule[] = [
    {
      id: "tonnage",
      label: "Tonnage",
      title: "Tonnage tracker",
      blurb: "Every job in tonnes: how much is cut, welded, painted, sent and standing at site",
      icon: Weight,
      notes: ["Each bar is a job's full tonnage, coloured by where the steel is right now. Grey is still to be cut.", "The orange tick shows how much has been billed in RA bills; anything erected past it is money not yet claimed.", "Click a job to move tonnes to the next stage, draft an RA bill or send progress."],
      render: () => <TonnageHome jobs={jobs} setJobs={setJobs} />,
    },
    { id: "shop", label: "Shop floor", count: marks.filter((m) => m.hold).length, title: "Shop floor", blurb: "Assembly marks bay by bay, from cutting to the loading bay", icon: Flame, render: () => <ShopTab marks={marks} setMarks={setMarks} /> },
    { id: "bills", label: "RA bills", count: raBills.filter((b) => b.days > 60).length, title: "RA bills & retention", blurb: "Running bills by job, what's certified, what's paid and what's held back", icon: Receipt, render: () => <BillsTab /> },
    { id: "crews", label: "Site crews", count: crews.filter((c) => c.issue).length, title: "Site crews", blurb: "Four erection crews, their cranes and the tonnes they put up this week", icon: HardHat, render: () => <CrewsTab /> },
    { id: "team", label: "People", title: "People", blurb: "Shop, drawings, QC, sites and billing", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents counting tonnes, writing RA bills and planning crews", icon: Timer, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "Tally, Tekla exports, WhatsApp and the weighbridge", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- 01 Tonnage tracker ---------------- */

function TonnageHome({ jobs, setJobs }: { jobs: Job[]; setJobs: React.Dispatch<React.SetStateAction<Job[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [step, setStep] = React.useState<"5" | "10" | "20">("5");
  const today = useDrift(11.4, 0.08, 2600);
  const job = jobs.find((j) => j.id === open) ?? null;
  const all = jobs.reduce((a, j) => a + totalOf(j), 0);
  const erected = jobs.reduce((a, j) => a + j.t.Erected, 0);
  const unbilled = jobs.reduce((a, j) => a + Math.max(0, j.t.Erected - j.billedT) * j.rate, 0);

  function advance(j: Job, from: Stage) {
    const to = STAGES[STAGES.indexOf(from) + 1];
    if (!to) return;
    const amount = Math.min(j.t[from], Number(step));
    if (amount <= 0) {
      toast(`Nothing at ${from} on ${j.id}`);
      return;
    }
    setJobs((cur) => cur.map((x) => (x.id === j.id ? { ...x, t: { ...x.t, [from]: x.t[from] - amount, [to]: x.t[to] + amount } } : x)));
    toast.success(`${amount} t moved ${from} → ${to}`, { description: `${j.id} ${j.name}` });
    desk.log(`${j.id}: ${amount} t ${from} → ${to}`, to === "Erected" ? "ok" : "info");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="On order" value={`${num0(all)} t`} hint="6 jobs" icon={Layers} />
        <Stat label="Erected to date" value={`${num0(erected)} t`} hint={`${Math.round((erected / all) * 100)}% of order book`} icon={Building2} tone="ok" trend={[580, 612, 640, 668, 690, erected]} />
        <Stat label="Fabricated today" value={`${today.toFixed(1)} t`} hint="target 4.2 t/day per bay" icon={Flame} tone="accent" />
        <Stat label="Erected, not yet billed" value={inr(unbilled, { compact: true })} hint="draft an RA bill" icon={Receipt} tone="warn" />
      </div>

      <Panel live title="Tonnes by job and stage" sub="Click a job to move steel along. The orange tick is how far RA bills have claimed.">
        <div className="space-y-4">
          {jobs.map((j, idx) => {
            const total = totalOf(j);
            return (
              <button key={j.id} type="button" onClick={() => setOpen(j.id)} className="desk-rise block w-full text-left" style={{ animationDelay: `${idx * 50}ms` }}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-[14px] font-semibold">
                    <span className="font-mono text-[12px] text-d-mute">{j.id}</span> {j.name}
                  </p>
                  <p className="font-mono text-[12px] text-d-mute">
                    {j.t.Erected} / {total} t erected · {j.client} · due {j.due}
                  </p>
                </div>
                <div className="relative mt-1.5 flex h-7 overflow-hidden rounded-[6px] bg-d-sunk">
                  {STAGES.map((s) => {
                    const w = (j.t[s] / total) * 100;
                    return w > 0 ? (
                      <span key={s} className="desk-growx flex h-full items-center justify-center overflow-hidden border-r border-d-panel font-mono text-[10.5px] font-semibold text-white transition-[width] duration-500" style={{ width: `${w}%`, background: stageColor[s], color: s === "Pending" ? "var(--d-mute)" : "white" }} title={`${s}: ${j.t[s]} t`}>
                        {w > 7 ? j.t[s] : ""}
                      </span>
                    ) : null;
                  })}
                  <span className="absolute -bottom-0.5 -top-0.5 w-[3px] rounded bg-d-accent" style={{ left: `calc(${Math.min(100, (j.billedT / total) * 100)}% - 1px)`, boxShadow: "0 0 0 2px var(--d-panel)" }} />
                </div>
              </button>
            );
          })}
        </div>
        <div className="mt-5 flex flex-wrap gap-3 text-[12px] text-d-mute">
          {STAGES.map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-5 rounded-sm" style={{ background: stageColor[s] }} />
              {s}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-[3px] rounded bg-d-accent" /> billed up to
          </span>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Tonnes fabricated per week" sub="Shop output against the 80 t/week plan">
          <AreaChart labels={["W44", "W45", "W46", "W47", "W48", "W49", "W50", "W51"]} series={[{ name: "Fabricated", data: [68, 74, 81, 77, 72, 79, 84, 71], tone: "accent" }, { name: "Erected", data: [52, 61, 66, 70, 74, 88, 96, 105], tone: "ok" }, { name: "Plan", data: [80, 80, 80, 80, 80, 80, 80, 80], tone: "neutral", dashed: true }]} format={(v) => `${v} t`} height={190} />
        </Panel>
        <Panel title="Value still to erect" sub="Tonnes not yet erected × job rate">
          <HBars format={(v) => inr(v, { compact: true })} data={jobs.map((j) => ({ label: j.id, sub: j.client, value: (totalOf(j) - j.t.Erected) * j.rate, tone: j.t.Pending > totalOf(j) * 0.5 ? "info" : "accent" }))} />
        </Panel>
      </div>

      <Sheet
        open={!!job}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={job ? `${job.id} · ${job.site}` : ""}
        title={job?.name ?? ""}
        sub={job ? `${job.client} · ${inr(job.rate)}/t · due ${job.due}` : ""}
        footer={
          job && (
            <>
              <Btn icon={Send} onClick={() => { toast.success("Progress sent to client", { description: `${job.t.Erected} of ${totalOf(job)} t erected` }); desk.log(`Progress update sent to ${job.client}`); }}>
                Send progress
              </Btn>
              <Btn
                variant="solid"
                icon={FileText}
                disabled={job.t.Erected <= job.billedT}
                onClick={() => {
                  const t = job.t.Erected - job.billedT;
                  setJobs((cur) => cur.map((x) => (x.id === job.id ? { ...x, billedT: x.t.Erected } : x)));
                  toast.success(`RA bill drafted for ${t} t`, { description: `${inr(t * job.rate)} + GST, 5% retention` });
                  desk.log(`RA bill drafted on ${job.id}: ${t} t, ${inr(t * job.rate, { compact: true })}`, "ok");
                }}
              >
                Draft RA bill ({Math.max(0, job.t.Erected - job.billedT)} t)
              </Btn>
            </>
          )
        }
      >
        {job && (
          <div className="space-y-5">
            <KV items={[{ k: "Total", v: `${totalOf(job)} t` }, { k: "Billed", v: `${job.billedT} t` }, { k: "Order value", v: inr(totalOf(job) * job.rate, { compact: true }) }, { k: "Unbilled erected", v: inr(Math.max(0, job.t.Erected - job.billedT) * job.rate, { compact: true }) }]} />
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-medium text-d-mute">Move tonnes to the next stage</p>
              <Segmented size="sm" options={[{ value: "5", label: "5 t" }, { value: "10", label: "10 t" }, { value: "20", label: "20 t" }]} value={step} onChange={setStep} />
            </div>
            <ul className="space-y-1.5">
              {STAGES.map((s, i) => (
                <li key={s} className="flex items-center gap-3 rounded-[10px] border border-d-line px-3 py-2">
                  <span className="h-3 w-3 rounded-sm" style={{ background: stageColor[s] }} />
                  <span className="w-24 text-[13px] font-medium">{s}</span>
                  <div className="flex-1">
                    <Meter value={job.t[s]} max={totalOf(job)} tone={stageTone[s]} />
                  </div>
                  <span className="tnum w-14 text-right font-mono text-[12.5px]">{job.t[s]} t</span>
                  {i < STAGES.length - 1 ? (
                    <button type="button" aria-label={`Move to ${STAGES[i + 1]}`} onClick={() => advance(job, s)} disabled={job.t[s] === 0} className="rounded-md border border-d-line p-1 text-d-mute hover:bg-d-sunk hover:text-d-ink disabled:opacity-30">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <span className="w-[26px]" />
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Sheet>
    </div>
  );
}

function num0(v: number) {
  return Math.round(v).toLocaleString("en-IN");
}

/* ---------------- 02 Shop floor ---------------- */

function ShopTab({ marks, setMarks }: { marks: Mark[]; setMarks: React.Dispatch<React.SetStateAction<Mark[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const mark = marks.find((m) => m.id === open) ?? null;
  const wip = (bay: Mark["bay"]) => marks.filter((m) => m.bay === bay).reduce((a, m) => a + m.tonnes, 0);
  const limits: Record<Mark["bay"], number> = { Cutting: 30, "Fit-up": 15, Welding: 12, "Blast & paint": 15, "Ready to load": 20 };

  function move(id: string, bay: Mark["bay"]) {
    setMarks((cur) => cur.map((m) => (m.id === id ? { ...m, bay, hold: bay === m.bay ? m.hold : undefined } : m)));
    toast.success(`${id} → ${bay}`);
    desk.log(`Mark ${id} moved to ${bay}`);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Marks on the floor" value={marks.length} hint={`${marks.reduce((a, m) => a + m.tonnes, 0).toFixed(1)} t on this board`} icon={Layers} />
        <Stat label="Welding bay WIP" value="41 t" delta="+6 t" deltaGood={false} hint="limit 35 t" icon={Flame} tone="late" />
        <Stat label="Welders present" value="34 / 38" hint="2 on leave, 2 at Korba" icon={Users} />
        <Stat label="On QC hold" value={marks.filter((m) => m.hold).length} hint="UT and DFT" icon={AlertTriangle} tone="warn" />
      </div>
      <Panel title="Bay board" sub="Drag a mark to the next bay. Columns turn red over their tonnage limit.">
        <Board
          columns={BAYS.map((b) => ({ id: b, label: `${b} · ${wip(b).toFixed(1)} t`, tone: wip(b) > limits[b] ? "late" : "neutral", hint: `limit ${limits[b]} t` }))}
          items={marks}
          itemKey={(m) => m.id}
          getColumn={(m) => m.bay}
          onMove={(id, col) => move(id, col as Mark["bay"])}
          minColumnWidth={200}
          renderCard={(m) => (
            <button type="button" onClick={() => setOpen(m.id)} className="block w-full text-left">
              <p className="flex items-center justify-between font-mono text-[11px] text-d-mute">
                {m.id} · {m.job}
                <span className="font-semibold text-d-ink">{m.tonnes} t</span>
              </p>
              <p className="mt-0.5 text-[13px] font-medium leading-snug">{m.desc}</p>
              {m.welder && <p className="text-[11.5px] text-d-mute">{m.welder}</p>}
              {m.hold && <Pill tone="late" className="mt-1">{m.hold}</Pill>}
            </button>
          )}
        />
      </Panel>
      <Panel title="Output by bay this week" sub="Tonnes leaving each bay">
        <Bars height={160} format={(v) => `${v} t`} data={BAYS.map((b, i) => ({ label: b, value: [92, 84, 71, 78, 74][i], tone: b === "Welding" ? "late" : "accent" }))} />
      </Panel>
      <Sheet
        open={!!mark}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={mark ? `${mark.id} · ${mark.job}` : ""}
        title={mark?.desc ?? ""}
        sub={mark ? `${mark.tonnes} t · now in ${mark.bay}` : ""}
        footer={
          mark && (
            <>
              <Btn icon={AlertTriangle} onClick={() => { setMarks((cur) => cur.map((m) => (m.id === mark.id ? { ...m, hold: m.hold ? undefined : "QC hold: Farida to check" } : m))); toast(mark.hold ? "Hold released" : "Put on QC hold"); desk.log(`${mark.id} ${mark.hold ? "released from" : "put on"} QC hold`, "warn"); }}>
                {mark.hold ? "Release hold" : "QC hold"}
              </Btn>
              {mark.bay !== "Ready to load" && (
                <Btn variant="solid" icon={ArrowRight} onClick={() => { move(mark.id, BAYS[BAYS.indexOf(mark.bay) + 1]); setOpen(null); }}>
                  Send to {BAYS[BAYS.indexOf(mark.bay) + 1]}
                </Btn>
              )}
            </>
          )
        }
      >
        {mark && (
          <div className="space-y-4">
            <KV items={[{ k: "Weight (drawing)", v: `${mark.tonnes} t` }, { k: "Job", v: mark.job }, { k: "Bay", v: mark.bay }, { k: "Welder / machine", v: mark.welder ?? "—" }]} />
            <ol className="space-y-1.5">
              {BAYS.map((b, i) => {
                const at = BAYS.indexOf(mark.bay);
                return (
                  <li key={b} className="flex items-center gap-3 rounded-[10px] border border-d-line px-3 py-2 text-[13px]">
                    <Scissors className="h-3.5 w-3.5" style={{ color: i <= at ? "var(--d-accent)" : "var(--d-line)" }} />
                    <span className="flex-1">{b}</span>
                    <span className="text-[11.5px] text-d-mute">{i < at ? "done" : i === at ? "here" : ""}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- 03 RA bills ---------------- */

function BillsTab() {
  const desk = useDesk();
  const unpaid = raBills.reduce((a, b) => a + b.amount, 0);
  const certified = raBills.filter((b) => b.status === "Certified").reduce((a, b) => a + b.amount, 0);
  const retention = raBills.reduce((a, b) => a + b.retention, 0);
  const bucket = (d: number) => (d <= 30 ? "0-30 days" : d <= 60 ? "31-60 days" : d <= 90 ? "61-90 days" : "90+ days");
  const buckets = ["0-30 days", "31-60 days", "61-90 days", "90+ days"].map((label, i) => ({ label, value: raBills.filter((b) => bucket(b.days) === label).reduce((a, b) => a + b.amount, 0), tone: (["ok", "info", "warn", "late"] as const)[i] }));
  const tone: Record<RaBill["status"], Tone> = { Draft: "neutral", Submitted: "info", Certified: "warn", "Paid part": "ok" };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="RA bills unpaid" value={inr(unpaid, { compact: true })} icon={Receipt} tone="warn" />
        <Stat label="Certified, not paid" value={inr(certified, { compact: true })} hint="client has agreed the tonnes" icon={IndianRupee} tone="late" />
        <Stat label="Retention held" value={inr(retention, { compact: true })} hint="5%, released at handover" icon={Layers} />
        <Stat label="Average days to pay" value="61" delta="+8" deltaGood={false} icon={Timer} />
      </div>
      <Panel icon={FileText} title="Waiting on Vikram" sub="Drafted by the RA Bill Writer from erected tonnes and site photos">
        <ApprovalQueue
          approveLabel="Sign off"
          items={[
            { id: "RA-11", title: "RA-11 · Siltara Ispat · 38 t erected", sub: "Roof trusses set 2 and columns grid 14–18. Matches site log.", amount: inr(3572000), meta: "RS-231" },
            { id: "RA-05", title: "RA-05 · Urla Ferro Alloys · 14 t", sub: "Pipe rack grids 6–8. Client JMS signed yesterday.", amount: inr(1372000), meta: "RS-238" },
          ]}
          onDecide={(id, d) => d && desk.log(`${id} ${d === "approved" ? "signed off for submission" : "held"}`, d === "approved" ? "ok" : "warn")}
        />
      </Panel>
      <Panel title="Ageing" sub="From submission date">
        <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <Panel title="All running bills" sub="Select bills to chase in one go">
        <DataTable
          rows={raBills}
          rowKey={(b) => b.no + b.job}
          search={(b) => `${b.no} ${b.client} ${b.job}`}
          searchPlaceholder="Search bill, client or job"
          filter={{ get: (b) => b.status, options: ["Submitted", "Certified", "Paid part"] }}
          bulk={[{ label: "Send follow-up emails", run: (k) => { toast.success(`${k.length} follow-ups sent`); desk.log(`${k.length} RA bill follow-ups sent`); } }]}
          onRow={(b) => toast(`${b.no} · ${b.client}`, { description: `${b.tonnes} t · ${inr(b.amount)} · ${b.days} days · retention ${inr(b.retention)}` })}
          columns={[
            { key: "no", label: "Bill", render: (b) => <span className="font-mono text-[12.5px]">{b.no}</span> },
            { key: "c", label: "Client", render: (b) => <span className="font-medium">{b.client}</span>, sort: (b) => b.client },
            { key: "j", label: "Job", render: (b) => <span className="font-mono text-[12px] text-d-mute">{b.job}</span>, wide: true },
            { key: "t", label: "Tonnes", align: "right", render: (b) => <span className="tnum font-mono">{b.tonnes}</span>, sort: (b) => b.tonnes },
            { key: "a", label: "Amount", align: "right", render: (b) => <span className="tnum font-mono">{inr(b.amount, { compact: true })}</span>, sort: (b) => b.amount },
            { key: "d", label: "Days", align: "right", render: (b) => <span className="tnum font-mono" style={{ color: b.days > 90 ? "var(--d-late)" : b.days > 60 ? "var(--d-warn)" : undefined }}>{b.days}</span>, sort: (b) => b.days },
            { key: "s", label: "Status", render: (b) => <Pill tone={tone[b.status]}>{b.status}</Pill> },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- 04 Site crews ---------------- */

function CrewsTab() {
  const desk = useDesk();
  const [list, setList] = React.useState(crews);
  const [open, setOpen] = React.useState<string | null>(null);
  const crew = list.find((c) => c.id === open) ?? null;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Erected this week" value={`${list.reduce((a, c) => a + c.tonnesWeek, 0)} t`} hint={`target ${list.reduce((a, c) => a + c.target, 0)} t`} icon={Building2} tone="ok" />
        <Stat label="Men at sites" value={list.reduce((a, c) => a + c.men, 0)} icon={HardHat} />
        <Stat label="Crane hire this month" value="₹6.8 L" hint="100 t crawler ₹38k/day" icon={Truck} tone="warn" />
        <Stat label="Sites with a problem" value={list.filter((c) => c.issue).length} icon={AlertTriangle} tone="late" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((c) => (
          <button key={c.id} type="button" onClick={() => setOpen(c.id)} className="desk-card desk-rise p-4 text-left transition-transform hover:-translate-y-0.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[15px] font-semibold">
                  {c.site} <span className="font-mono text-[12px] text-d-mute">{c.job}</span>
                </p>
                <p className="text-[12.5px] text-d-mute">
                  {c.lead} · {c.men} men · {c.crane}
                </p>
              </div>
              <Pill tone={c.tonnesWeek >= c.target ? "ok" : c.issue ? "late" : "warn"} mono>
                {c.tonnesWeek}/{c.target} t
              </Pill>
            </div>
            <Meter value={c.tonnesWeek} max={c.target} tone={c.tonnesWeek >= c.target ? "ok" : "warn"} className="mt-3" />
            {c.issue && (
              <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-d-late">
                <AlertTriangle className="h-3.5 w-3.5" /> {c.issue}
              </p>
            )}
          </button>
        ))}
      </div>
      <Sheet
        open={!!crew}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={crew ? `Crew ${crew.id} · ${crew.job}` : ""}
        title={crew ? `${crew.site} site` : ""}
        sub={crew ? `${crew.lead} · ${crew.men} men` : ""}
        footer={
          crew && (
            <>
              <Btn icon={MessageCircle} onClick={() => { toast.success(`Message sent to ${crew.lead}`); desk.log(`Asked ${crew.lead} for today's photos`); }}>
                Ask for photos
              </Btn>
              {crew.id === "E2" && (
                <Btn
                  variant="solid"
                  onClick={() => {
                    setList((cur) => cur.map((x) => (x.id === "E2" ? { ...x, men: x.men - 6 } : x.id === "E4" ? { ...x, men: x.men + 6, issue: undefined } : x)));
                    toast.success("6 men moved Korba → Urla till Saturday");
                    desk.log("Crew Planner: 6 men moved from Korba to Urla", "ok");
                    setOpen(null);
                  }}
                >
                  Lend 6 men to Urla
                </Btn>
              )}
            </>
          )
        }
      >
        {crew && (
          <div className="space-y-4">
            <KV items={[{ k: "Crane", v: crew.crane }, { k: "This week", v: `${crew.tonnesWeek} of ${crew.target} t` }, { k: "Per man per day", v: `${(crew.tonnesWeek / crew.men / 6).toFixed(2)} t` }, { k: "Issue", v: crew.issue ?? "None" }]} />
            <Bars height={120} format={(v) => `${v} t`} data={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => ({ label: d, value: Math.max(0, Math.round((crew.tonnesWeek / 6) * [1.2, 1.1, crew.issue ? 0.3 : 1, crew.issue ? 0.4 : 0.9, 1.1, 0.9][i])) }))} />
          </div>
        )}
      </Sheet>
    </div>
  );
}
