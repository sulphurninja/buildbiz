"use client";

import * as React from "react";
import { toast } from "sonner";
import { cn } from "cn";
import {
  AlertTriangle,
  Armchair,
  Bot,
  BriefcaseBusiness,
  CheckCheck,
  Code2,
  FileText,
  Flame,
  GraduationCap,
  IndianRupee,
  Repeat,
  Send,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Bars, Donut } from "../charts";
import { AgingBar, DataTable } from "../data";
import { AgentsModule, PeopleModule } from "../common";
import { Avatar, Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift, useNow } from "../hooks";
import type { DeskConfig, DeskModule, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Codevista Technologies, Chennai. Fictional IT services firm
   with two SaaS products. Client and product names are fictional.
   ============================================================ */

type Project = { id: string; client: string; name: string; model: "T&M" | "Fixed bid" | "Product"; billing: number; health: Tone; sprint: string };
const projects: Project[] = [
  { id: "MER", client: "Meridian Freight (UK)", name: "Transport system rebuild", model: "T&M", billing: 1840000, health: "ok", sprint: "Sprint 14" },
  { id: "KAV", client: "Kaveri Health", name: "Patient app + teleconsult", model: "Fixed bid", billing: 1320000, health: "warn", sprint: "Sprint 9" },
  { id: "NIL", client: "Nilgiri Co-op Bank", name: "Loan origination portal", model: "T&M", billing: 1560000, health: "ok", sprint: "Sprint 6" },
  { id: "COA", client: "Coastal Retail", name: "Store + ERP sync", model: "Fixed bid", billing: 860000, health: "late", sprint: "Sprint 11" },
  { id: "ARC", client: "Arctura Insurance (SG)", name: "QA automation pod", model: "T&M", billing: 980000, health: "ok", sprint: "Sprint 22" },
  { id: "VB", client: "Vistabill", name: "Our GST billing SaaS", model: "Product", billing: 0, health: "info", sprint: "Release 4.8" },
];

type Eng = { id: string; name: string; role: string; skills: string[]; project: string | null; alloc: number; rolloff: string; ctc: number; benchDays: number; note?: string };
const seedEngineers: Eng[] = [
  { id: "E01", name: "Karthik Raman", role: "Tech lead", skills: ["Java", "Spring", "Kafka"], project: "MER", alloc: 100, rolloff: "Mar 2027", ctc: 310000, benchDays: 0 },
  { id: "E02", name: "Divya Subramanian", role: "Senior dev", skills: ["React", "TypeScript"], project: "MER", alloc: 100, rolloff: "Mar 2027", ctc: 190000, benchDays: 0 },
  { id: "E03", name: "Arun Prakash", role: "Dev", skills: ["Java", "Postgres"], project: "MER", alloc: 100, rolloff: "31 Dec", ctc: 120000, benchDays: 0, note: "Rolls off when phase 2 closes" },
  { id: "E04", name: "Lakshmi Narayanan", role: "Mobile lead", skills: ["React Native", "Kotlin"], project: "KAV", alloc: 100, rolloff: "Feb 2027", ctc: 240000, benchDays: 0 },
  { id: "E05", name: "Fathima Begum", role: "Dev", skills: ["React Native", "Firebase"], project: "KAV", alloc: 100, rolloff: "Feb 2027", ctc: 110000, benchDays: 0 },
  { id: "E06", name: "Vignesh Kumar", role: "Backend dev", skills: ["Node", "WebRTC"], project: "KAV", alloc: 50, rolloff: "15 Jan", ctc: 150000, benchDays: 0, note: "Half on Vistabill" },
  { id: "E07", name: "Sathish Babu", role: "Senior dev", skills: ["Java", "Spring", "Oracle"], project: "NIL", alloc: 100, rolloff: "Jun 2027", ctc: 210000, benchDays: 0 },
  { id: "E08", name: "Priyanka Iyer", role: "Business analyst", skills: ["Lending", "BRD"], project: "NIL", alloc: 100, rolloff: "Jun 2027", ctc: 160000, benchDays: 0 },
  { id: "E09", name: "Manoj Selvam", role: "Dev", skills: ["Shopify", "Node"], project: "COA", alloc: 100, rolloff: "8 Jan", ctc: 105000, benchDays: 0 },
  { id: "E10", name: "Revathi Krishnan", role: "Dev", skills: ["Python", "ERP APIs"], project: "COA", alloc: 100, rolloff: "8 Jan", ctc: 125000, benchDays: 0 },
  { id: "E11", name: "Gokul Raj", role: "QA lead", skills: ["Playwright", "Appium"], project: "ARC", alloc: 100, rolloff: "Dec 2027", ctc: 180000, benchDays: 0 },
  { id: "E12", name: "Nandhini Ravi", role: "QA engineer", skills: ["Selenium", "API tests"], project: "ARC", alloc: 100, rolloff: "Dec 2027", ctc: 90000, benchDays: 0 },
  { id: "E13", name: "Hari Shankar", role: "Product dev", skills: ["Go", "Postgres"], project: "VB", alloc: 100, rolloff: "—", ctc: 200000, benchDays: 0 },
  { id: "E14", name: "Meena Kumari", role: "Product designer", skills: ["Figma", "Research"], project: "VB", alloc: 100, rolloff: "—", ctc: 140000, benchDays: 0 },
  { id: "E15", name: "Rahul Venkat", role: "Senior dev", skills: ["Java", "Spring", "AWS"], project: null, alloc: 0, rolloff: "—", ctc: 200000, benchDays: 23, note: "Off Meridian phase 1" },
  { id: "E16", name: "Swathi Murugan", role: "Dev", skills: ["React Native", "Swift"], project: null, alloc: 0, rolloff: "—", ctc: 115000, benchDays: 9 },
  { id: "E17", name: "Ajith Kumar", role: "Dev", skills: ["Java", "Spring"], project: null, alloc: 0, rolloff: "—", ctc: 95000, benchDays: 31, note: "Doing Spring Boot 3 certification" },
  { id: "E18", name: "Deepa Sundar", role: "Data engineer", skills: ["Python", "Airflow", "dbt"], project: null, alloc: 0, rolloff: "—", ctc: 170000, benchDays: 14 },
  { id: "E19", name: "Bala Murugan", role: "DevOps", skills: ["Kubernetes", "Terraform"], project: null, alloc: 0, rolloff: "—", ctc: 160000, benchDays: 5 },
  { id: "E20", name: "Kavya Ramesh", role: "Fresher (2026)", skills: ["React", "Node"], project: null, alloc: 0, rolloff: "—", ctc: 55000, benchDays: 46, note: "In training, shadowing Divya" },
  { id: "E21", name: "Prabhu Dass", role: "QA engineer", skills: ["Selenium", "JMeter"], project: null, alloc: 0, rolloff: "—", ctc: 80000, benchDays: 12 },
];

type Demand = { id: string; client: string; need: string; skills: string[]; from: string; rate: number; stage: "Confirmed" | "Likely" | "Proposal" };
const demands: Demand[] = [
  { id: "D1", client: "Nilgiri Co-op Bank", need: "2 Java Spring devs for the collections module", skills: ["Java", "Spring"], from: "4 Jan", rate: 380000, stage: "Confirmed" },
  { id: "D2", client: "Kaveri Health", need: "1 React Native dev for the doctor app", skills: ["React Native"], from: "28 Dec", rate: 290000, stage: "Likely" },
  { id: "D3", client: "Tuskar Logistics", need: "1 data engineer for a reporting warehouse", skills: ["Python", "Airflow"], from: "18 Jan", rate: 360000, stage: "Proposal" },
  { id: "D4", client: "Arctura Insurance (SG)", need: "1 performance tester for 6 weeks", skills: ["JMeter"], from: "5 Jan", rate: 240000, stage: "Likely" },
];

type Milestone = { id: string; client: string; what: string; amount: number; status: "Ready to bill" | "Invoiced" | "Paid" | "Not due"; days: number };
const seedMilestones: Milestone[] = [
  { id: "M-KAV-4", client: "Kaveri Health", what: "Teleconsult module UAT sign-off", amount: 1450000, status: "Ready to bill", days: 0 },
  { id: "M-COA-3", client: "Coastal Retail", what: "ERP stock sync go-live", amount: 980000, status: "Not due", days: 0 },
  { id: "M-MER-NOV", client: "Meridian Freight (UK)", what: "November T&M, 6 people", amount: 1840000, status: "Invoiced", days: 18 },
  { id: "M-NIL-NOV", client: "Nilgiri Co-op Bank", what: "November T&M, 4 people", amount: 1560000, status: "Invoiced", days: 18 },
  { id: "M-ARC-NOV", client: "Arctura Insurance (SG)", what: "November T&M, QA pod", amount: 980000, status: "Invoiced", days: 18 },
  { id: "M-KAV-3", client: "Kaveri Health", what: "Patient app beta", amount: 1250000, status: "Invoiced", days: 52 },
  { id: "M-COA-2", client: "Coastal Retail", what: "Store front launch", amount: 860000, status: "Invoiced", days: 74 },
  { id: "M-MER-OCT", client: "Meridian Freight (UK)", what: "October T&M", amount: 1790000, status: "Paid", days: 41 },
  { id: "M-NIL-DEC", client: "Nilgiri Co-op Bank", what: "December T&M (raise on 31 Dec)", amount: 1560000, status: "Not due", days: 0 },
];

const mrrMonths = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const mrr = [31.2, 32.6, 34.1, 35.0, 37.2, 38.6];
type SaasAcct = { name: string; plan: string; mrr: number; seats: number; usage: number; risk: Tone; why: string };
const saasAccounts: SaasAcct[] = [
  { name: "Thirumala Traders (14 branches)", plan: "Vistabill Business", mrr: 42000, seats: 38, usage: 34, risk: "late", why: "Logins down 61% in 3 weeks; new accountant uses Tally" },
  { name: "Selvam Agencies", plan: "Vistabill Growth", mrr: 18500, seats: 12, usage: 52, risk: "warn", why: "Two unresolved e-invoice tickets" },
  { name: "Annai Textiles", plan: "Vistabill Growth", mrr: 16000, seats: 9, usage: 88, risk: "ok", why: "Asked about the inventory add-on" },
  { name: "Kovai Pumps Distributors", plan: "Vistabill Business", mrr: 36000, seats: 30, usage: 91, risk: "ok", why: "Healthy, renewal in March" },
  { name: "Pondy Pharma Mart", plan: "Vistabill Starter", mrr: 4500, seats: 3, usage: 22, risk: "late", why: "Card failed twice; owner not answering" },
  { name: "Madurai Steel Centre", plan: "Vistabill Growth", mrr: 21000, seats: 14, usage: 47, risk: "warn", why: "Trial of a competitor seen in invoices" },
];

const burn: Record<string, { ideal: number[]; actual: number[]; blockers: string[] }> = {
  MER: { ideal: [64, 55, 46, 37, 27, 18, 9, 0], actual: [64, 58, 49, 41, 30, 22], blockers: ["Customs API sandbox down since Tuesday"] },
  KAV: { ideal: [48, 41, 34, 27, 21, 14, 7, 0], actual: [48, 46, 44, 39, 36, 33], blockers: ["Video SDK licence not renewed by client", "Vignesh split across Vistabill"] },
  NIL: { ideal: [52, 45, 37, 30, 22, 15, 7, 0], actual: [52, 44, 38, 29, 23, 15], blockers: [] },
  COA: { ideal: [40, 34, 29, 23, 17, 11, 6, 0], actual: [40, 39, 37, 36, 33, 31], blockers: ["ERP vendor changed the stock API", "Client UAT team on leave till 26 Dec"] },
  ARC: { ideal: [36, 31, 26, 21, 15, 10, 5, 0], actual: [36, 30, 25, 21, 16, 10], blockers: [] },
  VB: { ideal: [30, 26, 21, 17, 13, 9, 4, 0], actual: [30, 28, 23, 20, 18, 14], blockers: ["e-invoice IRP schema change due 1 Jan"] },
};

const team: TeamMember[] = [
  { name: "Senthil Arumugam", role: "Founder and CEO", status: "Busy", load: 92, focus: "Nilgiri extension and the Thirumala churn risk", tasks: [{ title: "Approve 2 bench-to-Nilgiri moves", due: "11:00" }, { title: "Call Thirumala Traders MD", due: "3:00" }, { title: "Board update on MRR", due: "Mon" }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
  { name: "Janani Vasudevan", role: "Delivery head", status: "On floor", load: 86, focus: "Coastal Retail is 2 sprints behind", tasks: [{ title: "Coastal re-plan with client", due: "12:00" }, { title: "Kaveri UAT sign-off", due: "4:00" }], week: [1, 1, 1, 1, 1, 0], since: "2016" },
  { name: "Ravi Chandran", role: "Resourcing and HR", status: "On floor", load: 74, focus: "7 on bench, 4 open demands", tasks: [{ title: "Profiles to Nilgiri", due: "10:30", done: true }, { title: "Kavya training review", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Shalini Prabhu", role: "Vistabill product head", status: "Busy", load: 81, focus: "Release 4.8 and e-invoice schema", tasks: [{ title: "Churn call list", due: "2:00" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Mohan Das", role: "Finance", status: "On floor", load: 70, focus: "₹14.5 L Kaveri milestone ready to bill", tasks: [{ title: "Raise Kaveri invoice", due: "today" }, { title: "Chase Coastal 74 days", due: "today" }], week: [1, 1, 1, 1, 1, 0], since: "2017" },
];

const agents: WorkforceAgent[] = [
  { name: "Bench Matcher", role: "Matches bench engineers to open demands by skill and date", icon: Armchair, status: "Needs you", runsToday: 5, hoursSaved: 4, accuracy: 91, last: "15 min ago", skills: ["Skills graph", "Timesheets", "Demand"], schedule: "Every 2 hours", inbox: [{ title: "Move Rahul and Ajith to Nilgiri from 4 Jan", detail: "Both Java Spring. Adds ₹7.6 L a month billing; bench drops from 7 to 5." }], log: ["4 demands, 6 likely matches", "Swathi fits Kaveri doctor app", "Deepa fits Tuskar if proposal lands"] },
  { name: "Sprint Reporter", role: "Reads the boards and writes the client status mail", icon: Flame, status: "Running", runsToday: 6, hoursSaved: 5, accuracy: 94, last: "1 h ago", skills: ["Jira", "Burn-down", "Email"], schedule: "Daily 6 PM", log: ["Coastal 31 points left vs 11 ideal", "Kaveri blocked on video SDK licence", "Weekly mails drafted for 5 clients"] },
  { name: "Churn Radar", role: "Watches Vistabill usage and payments for risk", icon: TrendingUp, status: "Needs you", runsToday: 2, hoursSaved: 2, accuracy: 88, last: "this morning", skills: ["Product usage", "Billing", "Tickets"], schedule: "Daily 8 AM", inbox: [{ title: "Thirumala Traders at risk, ₹42,000 MRR", detail: "Logins down 61%. Suggest a founder call and a free Tally import." }], log: ["2 accounts at high risk, ₹46,500 MRR", "Annai Textiles wants inventory add-on", "Card retry for Pondy Pharma failed"] },
  { name: "Invoice Raiser", role: "Raises milestone and T&M invoices when they are due", icon: FileText, status: "Running", runsToday: 2, hoursSaved: 3, accuracy: 97, last: "40 min ago", skills: ["Timesheets", "Milestones", "Zoho Books"], schedule: "On sign-off and month end", log: ["Kaveri milestone 4 signed off, ready to bill", "3 November T&M invoices at 18 days", "Coastal 74 days, escalated"] },
];

/* ============================================================
   Config
   ============================================================ */

const benchSeed = seedEngineers.filter((e) => !e.project);
const benchCostDay = benchSeed.reduce((a, e) => a + e.ctc / 30, 0);

const config: DeskConfig = {
  slug: "it-services-saas",
  company: "Codevista Technologies",
  brand: "Codevista",
  city: "Chennai",
  state: "TN",
  icon: Code2,
  tagline: "86 engineers · 14 service clients · Vistabill SaaS with 412 paying businesses",
  owner: { name: "Senthil Arumugam", first: "Senthil", initials: "SA", role: "Founder and CEO" },
  theme: {
    variant: "control",
    paper: "#0b0f1c",
    panel: "#121829",
    sunk: "#0e1322",
    ink: "#e4e7f5",
    mute: "#8b93b3",
    line: "#232b45",
    accent: "#818cf8",
    accentInk: "#0b0f1c",
    soft: "#1c2240",
    ok: "#4ade80",
    warn: "#fbbf24",
    late: "#f87171",
    info: "#38bdf8",
    heading: "mono",
  },
  pulse: [
    { label: "Billable", value: "92%", delta: "+2 pts", trend: [86, 87, 89, 88, 90, 91, 92], module: "bench" },
    { label: "On bench", value: "7", delta: "-1", good: true, trend: [9, 10, 8, 9, 8, 8, 7], tone: "warn", module: "bench" },
    { label: "Vistabill MRR", value: "₹38.6 L", delta: "+3.8%", trend: mrr, tone: "ok", module: "saas" },
    { label: "Ready to bill", value: "₹14.5 L", delta: "+1", trend: [4, 6, 9, 9, 12, 14.5], tone: "info", module: "invoices" },
    { label: "Churn risk", value: "₹46.5k", delta: "+₹42k", good: false, trend: [12, 14, 18, 16, 20, 46.5], tone: "late", module: "saas" },
  ],
  agenda: [
    { at: 9.5, title: "Delivery stand-up", detail: "Coastal 2 sprints behind", tone: "warn", module: "sprints" },
    { at: 11, title: "Bench review", detail: "7 on bench, 4 demands", count: 7, tone: "accent", module: "bench" },
    { at: 14, title: "Vistabill churn calls", detail: "2 high-risk accounts, ₹46.5k MRR", tone: "late", module: "saas" },
    { at: 16, title: "Kaveri UAT sign-off", detail: "Unlocks ₹14.5 L milestone", tone: "ok", module: "invoices" },
    { at: 18, title: "Client status mails", detail: "Sprint Reporter drafts 5", tone: "info", module: "sprints" },
  ],
  activity: [
    { time: "11:34", text: "Bench Matcher: Rahul and Ajith fit Nilgiri collections from 4 Jan", tone: "accent" },
    { time: "11:02", text: "Kaveri Health signed off teleconsult UAT; ₹14.5 L ready to bill", tone: "ok" },
    { time: "10:41", text: "Churn Radar: Thirumala Traders logins down 61%", tone: "late" },
    { time: "10:05", text: "Coastal Retail ERP vendor changed the stock API again", tone: "warn" },
    { time: "09:30", text: "Vistabill 4.8 build passed on staging", tone: "info" },
  ],
  asks: [
    { q: "Who is on the bench and what is it costing?", a: `7 engineers, about ${inr(benchCostDay)} a day in salary with no billing.\n\n• Ajith Kumar (Java Spring), 31 days\n• Rahul Venkat (Java Spring, AWS), 23 days\n• Deepa Sundar (data), 14 days\n• Prabhu Dass (QA), 12 days\n• Swathi Murugan (React Native), 9 days\n• Bala Murugan (DevOps), 5 days\n• Kavya Ramesh (fresher, in training), 46 days\n\nNilgiri's confirmed demand for 2 Java devs from 4 Jan fits Rahul and Ajith exactly.`, sources: ["Bench & allocation board", "Bench Matcher"] },
    { q: "Which project is in trouble?", a: "Coastal Retail. 31 story points left against an ideal of 11 at this point in Sprint 11, so about 2 sprints behind. Two causes: the ERP vendor changed the stock API twice, and the client's UAT team is on leave till 26 Dec.\n\nThe ₹9.8 L go-live milestone moves to late January unless the client accepts a phased go-live. Their ₹8.6 L storefront invoice is also 74 days unpaid.", sources: ["Sprints", "Milestone invoices"] },
    { q: "How is Vistabill doing?", a: "MRR is ₹38.6 L, up from ₹31.2 L in July (+24%). 412 paying businesses.\n\nTwo accounts worth ₹46,500 MRR are at high risk: Thirumala Traders (₹42,000, logins down 61%) and Pondy Pharma Mart (₹4,500, card failed twice). Madurai Steel Centre (₹21,000) is at medium risk. Saving Thirumala alone is worth ₹5 L a year.", sources: ["Vistabill billing", "Churn Radar"] },
    { q: "What can we bill this week?", a: "₹14.5 L right now: Kaveri Health's teleconsult milestone, signed off this morning. December T&M for Meridian, Nilgiri and Arctura (₹43.8 L together) goes out on 31 Dec.\n\nOutstanding: ₹64.9 L invoiced and unpaid, of which ₹21.1 L is over 45 days (Kaveri beta ₹12.5 L at 52 days, Coastal ₹8.6 L at 74 days).", sources: ["Milestone invoices", "Zoho Books"] },
    { q: "Draft a note to Thirumala Traders", a: "Draft (not sent):\n\n“Dear Mr. Pandian, Senthil from Codevista here. I noticed your branches have been using Vistabill less since your new accountant joined. If it helps, our team can import your Tally masters this week at no charge and run a one-hour session for him on GST returns and e-invoices. Could I call you tomorrow at 11? Warm regards, Senthil”", sources: ["Churn Radar", "Support tickets"] },
  ],
  run: {
    label: "Runs every 2 hours. You can run it now.",
    title: "Bench Matcher",
    steps: [
      { text: "Read allocations for 86 engineers", result: "79 allocated, 7 on bench" },
      { text: "Check roll-offs in the next 30 days", result: "Arun 31 Dec, Manoj and Revathi 8 Jan, Vignesh half 15 Jan" },
      { text: "Read 4 open demands from clients and sales", result: "1 confirmed, 2 likely, 1 proposal" },
      { text: "Match skills, dates and seniority", result: "6 matches above 80%" },
      { text: "Draft moves for approval", result: "2 moves to Nilgiri, 1 to Kaveri, 1 training plan" },
    ],
    outcome: "Moving Rahul and Ajith to Nilgiri (4 Jan) and Swathi to Kaveri (28 Dec) cuts the bench from 7 to 4 and adds about ₹10.5 L a month in billing. Deepa waits on the Tuskar proposal.",
    actions: ["Move Rahul + Ajith to Nilgiri", "Propose Swathi to Kaveri", "Send Tuskar Deepa's profile", "Plan Kavya's first project"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function ItServicesSaasDesk() {
  const [engineers, setEngineers] = React.useState(seedEngineers);
  const [milestones, setMilestones] = React.useState(seedMilestones);
  const bench = engineers.filter((e) => !e.project).length;

  const modules: DeskModule[] = [
    {
      id: "bench",
      label: "Bench & allocation",
      count: bench,
      title: "Bench and allocation board",
      blurb: "Every engineer on a client lane or on the bench, with roll-offs and open demands",
      icon: Armchair,
      notes: ["Each lane is a client project with the people on it. The bar under each person is how much of their week is billed.", "The bench tray at the bottom shows idle days and the salary cost ticking. Glowing demand cards match someone on the bench.", "Click any engineer to allocate, release or send to training."],
      render: () => <BenchBoard engineers={engineers} setEngineers={setEngineers} />,
    },
    { id: "sprints", label: "Sprints", count: 2, title: "Sprint burn", blurb: "Story points left against the ideal line for every project, and what is blocking them", icon: Flame, render: () => <SprintsTab /> },
    { id: "saas", label: "Vistabill SaaS", count: saasAccounts.filter((a) => a.risk === "late").length, title: "Vistabill SaaS", blurb: "Monthly recurring revenue, accounts at risk and what to do about each", icon: Repeat, render: () => <SaasTab /> },
    { id: "invoices", label: "Milestone invoices", count: milestones.filter((m) => m.status === "Ready to bill").length, title: "Milestone invoices", blurb: "What is ready to bill, what is invoiced and how old it is", icon: IndianRupee, render: () => <InvoicesTab milestones={milestones} setMilestones={setMilestones} /> },
    { id: "team", label: "People", title: "People", blurb: "Leadership, delivery and finance: who is carrying what today", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents matching the bench, reporting sprints and watching churn", icon: Bot, render: () => <AgentsModule agents={agents} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- 01 Bench & allocation ---------------- */

function matchScore(e: Eng, d: Demand) {
  const hit = d.skills.filter((s) => e.skills.includes(s)).length;
  return hit ? Math.min(98, 60 + hit * 18 + Math.min(10, e.benchDays / 3)) : 0;
}

function BenchBoard({ engineers, setEngineers }: { engineers: Eng[]; setEngineers: React.Dispatch<React.SetStateAction<Eng[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [demand, setDemand] = React.useState<string | null>(null);
  const eng = engineers.find((e) => e.id === open) ?? null;
  const bench = engineers.filter((e) => !e.project);
  const costDay = bench.reduce((a, e) => a + e.ctc / 30, 0);
  const now = useNow(1000);
  const since9 = now ? Math.min(9 * 3600, Math.max(0, now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds() - 9 * 3600)) : 0;
  const burnSince = Math.round((costDay / (9 * 3600)) * since9);
  const billable = engineers.filter((e) => e.project && e.project !== "VB").reduce((a, e) => a + e.alloc / 100, 0);
  const activeDemand = demands.find((d) => d.id === demand) ?? null;

  function allocate(e: Eng, project: string, msg: string) {
    setEngineers((cur) => cur.map((x) => (x.id === e.id ? { ...x, project, alloc: 100, benchDays: 0, rolloff: "Jun 2027" } : x)));
    toast.success(msg);
    desk.log(msg, "ok");
    setOpen(null);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Billable people (this board)" value={billable.toFixed(1)} hint={`of ${engineers.length} shown · 79 of 86 firm-wide`} icon={BriefcaseBusiness} />
        <Stat label="On bench" value={bench.length} delta={bench.length < 7 ? `-${7 - bench.length}` : "0"} deltaGood={false} hint={`${inr(costDay)} a day`} icon={Armchair} tone="warn" />
        <Stat label="Bench cost today" value={inr(burnSince)} hint="since 9 AM, salary with no billing" icon={Flame} tone="late" />
        <Stat label="Rolling off in 30 days" value="4" hint="Arun, Manoj, Revathi, Vignesh (half)" icon={AlertTriangle} tone="info" />
      </div>
      <Panel live title="Client lanes" sub="Who is where. Bar = share of the week billed. Amber date = rolling off soon.">
        <div className="space-y-2.5">
          {projects.map((p) => {
            const people = engineers.filter((e) => e.project === p.id);
            return (
              <div key={p.id} className="grid gap-3 rounded-[10px] border border-d-line bg-d-sunk/60 p-3 lg:grid-cols-[220px_1fr]">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-[13.5px] font-semibold">
                    <span className="h-2 w-2 rounded-full" style={{ background: `var(--d-${p.health})` }} />
                    {p.client}
                  </p>
                  <p className="text-[12px] text-d-mute">{p.name}</p>
                  <p className="mt-1 font-mono text-[11px] text-d-mute">
                    {p.model} · {p.billing ? `${inr(p.billing, { compact: true })}/mo` : "internal"} · {p.sprint}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {people.map((e) => {
                    const soon = /Dec|Jan/.test(e.rolloff) && !/2027/.test(e.rolloff);
                    return (
                      <button key={e.id} type="button" onClick={() => setOpen(e.id)} className="w-[150px] rounded-[8px] border border-d-line bg-d-panel p-2 text-left transition-colors hover:border-d-accent">
                        <span className="flex items-center gap-2">
                          <Avatar name={e.name} size={24} tone={soon ? "warn" : "accent"} />
                          <span className="min-w-0">
                            <span className="block truncate text-[12.5px] font-medium">{e.name}</span>
                            <span className="block truncate text-[10.5px] text-d-mute">{e.role}</span>
                          </span>
                        </span>
                        <Meter className="mt-2" height={4} value={e.alloc} tone={e.alloc < 100 ? "warn" : "accent"} />
                        <span className={cn("mt-1 block font-mono text-[10.5px]", soon ? "text-d-warn" : "text-d-mute")}>till {e.rolloff}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Panel>
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Panel icon={Armchair} title="Bench" sub="Idle days and the skills on offer. Tap to allocate.">
          <div className="grid gap-2 sm:grid-cols-2">
            {bench.map((e) => {
              const best = demands.map((d) => ({ d, s: matchScore(e, d) })).sort((a, b) => b.s - a.s)[0];
              const lit = activeDemand ? matchScore(e, activeDemand) > 0 : false;
              return (
                <button key={e.id} type="button" onClick={() => setOpen(e.id)} className={cn("rounded-[10px] border p-3 text-left transition-all hover:border-d-accent", lit ? "border-d-accent bg-d-soft shadow-[0_0_0_3px_color-mix(in_oklab,var(--d-accent)_25%,transparent)]" : "border-d-line")}>
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold">{e.name}</span>
                    <span className={cn("font-mono text-[11.5px]", e.benchDays > 20 ? "text-d-late" : "text-d-warn")}>{e.benchDays}d</span>
                  </span>
                  <span className="block text-[11.5px] text-d-mute">{e.role} · {e.skills.join(", ")}</span>
                  {best.s > 0 && <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-d-accent"><Sparkles className="h-3 w-3" /> {best.d.client} · {Math.round(best.s)}%</span>}
                </button>
              );
            })}
            {bench.length === 0 && <p className="col-span-2 py-6 text-center text-[13px] text-d-mute">Nobody on the bench.</p>}
          </div>
        </Panel>
        <Panel icon={UserPlus} title="Open demand" sub="Tap a demand to light up who fits">
          <ul className="space-y-2">
            {demands.map((d) => (
              <li key={d.id}>
                <button type="button" onClick={() => setDemand((x) => (x === d.id ? null : d.id))} className={cn("w-full rounded-[10px] border p-3 text-left transition-colors", demand === d.id ? "border-d-accent bg-d-soft" : "border-d-line hover:bg-d-sunk")}>
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold">{d.client}</span>
                    <Pill tone={d.stage === "Confirmed" ? "ok" : d.stage === "Likely" ? "info" : "neutral"}>{d.stage}</Pill>
                  </span>
                  <span className="block text-[12px] text-d-mute">{d.need}</span>
                  <span className="mt-1 block font-mono text-[11px] text-d-mute">from {d.from} · {inr(d.rate, { compact: true })}/mo per head</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <Sheet
        open={!!eng}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={eng ? `${eng.id} · ${eng.role}` : ""}
        title={eng?.name ?? ""}
        sub={eng ? (eng.project ? `${projects.find((p) => p.id === eng.project)?.client} · ${eng.alloc}% · till ${eng.rolloff}` : `On bench ${eng.benchDays} days · ${inr(eng.ctc / 30)} a day`) : ""}
        footer={
          eng && (
            <>
              {eng.project ? (
                <Btn
                  onClick={() => {
                    setEngineers((cur) => cur.map((x) => (x.id === eng.id ? { ...x, project: null, alloc: 0, benchDays: 0 } : x)));
                    toast(`${eng.name} released to bench`);
                    desk.log(`${eng.name} released to bench`, "warn");
                    setOpen(null);
                  }}
                >
                  Release to bench
                </Btn>
              ) : (
                <Btn icon={GraduationCap} onClick={() => { toast.success(`${eng.name} enrolled in training`, { description: "2-week sprint on the Vistabill codebase" }); desk.log(`${eng.name} put on Vistabill training sprint`, "info"); }}>
                  Training sprint
                </Btn>
              )}
              <Btn variant="solid" icon={Send} onClick={() => { toast.success("Profile sent", { description: `${eng.name}'s one-pager to the client` }); desk.log(`${eng.name}'s profile sent to client`); }}>
                Send profile
              </Btn>
            </>
          )
        }
      >
        {eng && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-1.5">
              {eng.skills.map((s) => (
                <Pill key={s} tone="accent">{s}</Pill>
              ))}
            </div>
            <KV items={[{ k: "Monthly cost", v: inr(eng.ctc) }, { k: "Status", v: eng.project ? "Allocated" : "Bench" }, { k: "Roll-off", v: eng.rolloff }, { k: "Note", v: eng.note ?? "—" }]} />
            {!eng.project && (
              <div>
                <p className="mb-2 text-[12px] font-medium text-d-mute">Where they fit</p>
                <ul className="space-y-2">
                  {demands
                    .map((d) => ({ d, s: matchScore(eng, d) }))
                    .filter((x) => x.s > 0)
                    .map(({ d, s }) => {
                      const pid = projects.find((p) => p.client === d.client)?.id ?? "VB";
                      return (
                        <li key={d.id} className="flex items-center gap-3 rounded-[10px] border border-d-line p-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-medium">{d.client}</p>
                            <p className="text-[11.5px] text-d-mute">{d.need} · from {d.from}</p>
                          </div>
                          <span className="font-mono text-[12px] text-d-accent">{Math.round(s)}%</span>
                          <Btn size="sm" variant="solid" disabled={d.stage === "Proposal"} onClick={() => allocate(eng, pid, `${eng.name} allocated to ${d.client} from ${d.from}`)}>
                            Allocate
                          </Btn>
                        </li>
                      );
                    })}
                </ul>
                <Btn className="mt-3" size="sm" icon={CheckCheck} onClick={() => allocate(eng, "VB", `${eng.name} moved to Vistabill product team`)}>
                  Put on Vistabill instead
                </Btn>
              </div>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- 02 Sprints ---------------- */

function SprintsTab() {
  const desk = useDesk();
  const [pid, setPid] = React.useState("COA");
  const b = burn[pid];
  const p = projects.find((x) => x.id === pid)!;
  const left = b.actual[b.actual.length - 1];
  const ideal = b.ideal[b.actual.length - 1];
  return (
    <div className="space-y-5">
      <Segmented size="sm" options={projects.map((x) => ({ value: x.id, label: x.client.replace(/ \(.*\)/, "") }))} value={pid} onChange={setPid} />
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Panel title={`${p.client} · ${p.sprint}`} sub={`${left} points left · ideal ${ideal} at day ${b.actual.length * 2 - 2} of 14`}>
          <AreaChart labels={["D0", "D2", "D4", "D6", "D8", "D10", "D12", "D14"]} series={[{ name: "Points left", data: b.actual, tone: left - ideal > 8 ? "late" : "accent" }, { name: "Ideal", data: b.ideal, tone: "neutral", dashed: true }]} height={220} />
        </Panel>
        <Panel title="Blockers" sub="From stand-ups and the board">
          {b.blockers.length === 0 ? (
            <p className="py-6 text-center text-[13px] text-d-ok">No blockers. On track.</p>
          ) : (
            <ul className="space-y-2">
              {b.blockers.map((x) => (
                <li key={x} className="flex items-start gap-2 rounded-[10px] border border-d-line p-3 text-[13px]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-d-warn" />
                  <span className="flex-1">{x}</span>
                  <Btn size="sm" onClick={() => { toast.success("Escalated to client", { description: x }); desk.log(`Blocker escalated on ${p.client}: ${x}`, "warn"); }}>
                    Escalate
                  </Btn>
                </li>
              ))}
            </ul>
          )}
          <Btn className="mt-4" icon={Send} variant="solid" onClick={() => { toast.success("Status mail sent", { description: `${p.client}: burn chart and blockers` }); desk.log(`Sprint status mail sent to ${p.client}`); }}>
            Send status to client
          </Btn>
        </Panel>
      </div>
      <Panel title="All projects" sub="Points behind the ideal line today">
        <Bars height={170} data={projects.map((x) => { const bb = burn[x.id]; const n = bb.actual.length - 1; const gap = bb.actual[n] - bb.ideal[n]; return { label: x.id, value: Math.max(0, gap), tone: gap > 8 ? "late" : gap > 3 ? "warn" : "ok" }; })} onSelect={setPid} selected={pid} />
      </Panel>
    </div>
  );
}

/* ---------------- 03 SaaS ---------------- */

function SaasTab() {
  const desk = useDesk();
  const [open, setOpen] = React.useState<SaasAcct | null>(null);
  const live = useDrift(38.6, 0.02, 3000);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="MRR" value={`₹${live.toFixed(2)} L`} delta="+3.8%" hint="412 paying businesses" icon={Repeat} trend={mrr} />
        <Stat label="New this month" value="₹2.1 L" hint="31 businesses" icon={TrendingUp} tone="ok" />
        <Stat label="Lost this month" value="₹0.7 L" delta="+0.2" deltaGood={false} hint="1.8% churn" icon={AlertTriangle} tone="late" />
        <Stat label="At high risk" value="₹46.5k" hint="2 accounts" icon={Flame} tone="warn" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Panel title="MRR, six months" sub="₹ lakh">
          <AreaChart labels={mrrMonths} series={[{ name: "MRR", data: mrr, tone: "accent" }]} height={200} format={(v) => `₹${v}L`} />
        </Panel>
        <Panel title="By plan" sub="Share of MRR">
          <Donut size={170} center={<span className="font-mono text-[20px] font-semibold">412</span>} sub="businesses" segments={[{ label: "Business", value: 19.4, tone: "accent" }, { label: "Growth", value: 13.8, tone: "info" }, { label: "Starter", value: 5.4, tone: "ok" }]} />
        </Panel>
      </div>
      <Panel title="Accounts to watch" sub="Churn Radar ranks by usage, tickets and payments">
        <DataTable
          rows={saasAccounts}
          rowKey={(a) => a.name}
          onRow={setOpen}
          filter={{ get: (a) => (a.risk === "late" ? "High" : a.risk === "warn" ? "Medium" : "Healthy"), options: ["High", "Medium", "Healthy"] }}
          columns={[
            { key: "n", label: "Business", render: (a) => <span className="font-medium">{a.name}</span> },
            { key: "p", label: "Plan", render: (a) => <span className="text-d-mute">{a.plan}</span>, wide: true },
            { key: "m", label: "MRR", align: "right", render: (a) => <span className="tnum font-mono">{inr(a.mrr)}</span>, sort: (a) => a.mrr },
            { key: "u", label: "Usage", render: (a) => <Meter value={a.usage} tone={a.usage < 40 ? "late" : a.usage < 60 ? "warn" : "ok"} className="w-24" /> },
            { key: "r", label: "Risk", render: (a) => <Pill tone={a.risk}>{a.risk === "late" ? "High" : a.risk === "warn" ? "Medium" : "Healthy"}</Pill> },
          ]}
        />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open?.plan}
        title={open?.name ?? ""}
        sub={open ? `${inr(open.mrr)} a month · ${open.seats} seats · usage ${open.usage}%` : ""}
        footer={
          open && (
            <>
              <Btn onClick={() => { toast.success("Free Tally import offered", { description: open.name }); desk.log(`Free Tally import offered to ${open.name}`, "info"); }}>Offer free import</Btn>
              <Btn variant="solid" icon={Send} onClick={() => { toast.success("Founder call booked", { description: `${open.name} · tomorrow 11 AM` }); desk.log(`Founder call booked with ${open.name}`, "accent"); setOpen(null); }}>
                Book founder call
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <p className="rounded-[10px] bg-d-soft p-3 text-[13px] leading-relaxed">{open.why}</p>
            <Bars height={140} data={["W1", "W2", "W3", "W4", "W5", "W6"].map((w, i) => ({ label: w, value: Math.round(open.usage * (1.6 - i * (open.risk === "late" ? 0.14 : 0.04))), tone: open.risk }))} />
            <p className="text-[12px] text-d-mute">Weekly active seats, last six weeks.</p>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- 04 Milestone invoices ---------------- */

const msTone: Record<Milestone["status"], Tone> = { "Ready to bill": "accent", Invoiced: "info", Paid: "ok", "Not due": "neutral" };

function InvoicesTab({ milestones, setMilestones }: { milestones: Milestone[]; setMilestones: React.Dispatch<React.SetStateAction<Milestone[]>> }) {
  const desk = useDesk();
  const unpaid = milestones.filter((m) => m.status === "Invoiced");
  const buckets = [
    { label: "0–30 days", value: unpaid.filter((m) => m.days <= 30).reduce((a, m) => a + m.amount, 0), tone: "ok" as Tone },
    { label: "31–60 days", value: unpaid.filter((m) => m.days > 30 && m.days <= 60).reduce((a, m) => a + m.amount, 0), tone: "warn" as Tone },
    { label: "60+ days", value: unpaid.filter((m) => m.days > 60).reduce((a, m) => a + m.amount, 0), tone: "late" as Tone },
  ];
  function raise(m: Milestone) {
    setMilestones((cur) => cur.map((x) => (x.id === m.id ? { ...x, status: "Invoiced", days: 0 } : x)));
    toast.success(`Invoice raised: ${inr(m.amount)}`, { description: `${m.client} · ${m.what}` });
    desk.log(`Invoice raised to ${m.client} for ${inr(m.amount)}`, "ok");
  }
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Ready to bill" value={inr(milestones.filter((m) => m.status === "Ready to bill").reduce((a, m) => a + m.amount, 0), { compact: true })} icon={FileText} tone="accent" />
        <Stat label="Invoiced, unpaid" value={inr(unpaid.reduce((a, m) => a + m.amount, 0), { compact: true })} hint={`${unpaid.length} invoices`} icon={IndianRupee} tone="info" />
        <Stat label="Over 45 days" value={inr(unpaid.filter((m) => m.days > 45).reduce((a, m) => a + m.amount, 0), { compact: true })} icon={AlertTriangle} tone="late" />
      </div>
      <Panel title="Ageing of unpaid invoices">
        <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <Panel title="Milestones and T&M" sub="Raise straight to Zoho Books">
        <DataTable
          rows={milestones}
          rowKey={(m) => m.id}
          filter={{ get: (m) => m.status, options: ["Ready to bill", "Invoiced", "Paid", "Not due"] }}
          columns={[
            { key: "id", label: "Ref", render: (m) => <span className="font-mono text-[12px]">{m.id}</span> },
            { key: "c", label: "Client", render: (m) => <span className="font-medium">{m.client}</span>, sort: (m) => m.client },
            { key: "w", label: "For", render: (m) => <span className="text-d-mute">{m.what}</span>, wide: true },
            { key: "a", label: "Amount", align: "right", render: (m) => <span className="tnum font-mono">{inr(m.amount)}</span>, sort: (m) => m.amount },
            { key: "d", label: "Age", align: "right", render: (m) => <span className="tnum font-mono" style={{ color: m.days > 60 ? "var(--d-late)" : m.days > 45 ? "var(--d-warn)" : undefined }}>{m.status === "Invoiced" ? `${m.days}d` : "—"}</span>, sort: (m) => m.days },
            {
              key: "s",
              label: "Status",
              render: (m) =>
                m.status === "Ready to bill" ? (
                  <Btn size="sm" variant="solid" onClick={() => raise(m)}>Raise invoice</Btn>
                ) : m.status === "Invoiced" && m.days > 45 ? (
                  <Btn size="sm" icon={Send} onClick={() => { toast.success(`Reminder sent to ${m.client}`); desk.log(`Payment reminder sent to ${m.client}, ${m.days} days`, "warn"); }}>Remind</Btn>
                ) : (
                  <Pill tone={msTone[m.status]}>{m.status}</Pill>
                ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}
