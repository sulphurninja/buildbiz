"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Activity,
  AlertTriangle,
  BedDouble,
  Boxes,
  CheckCheck,
  ClipboardList,
  Clock,
  FileText,
  HeartPulse,
  Hospital,
  IndianRupee,
  MessageCircle,
  Scissors,
  Send,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Bars, Donut, HBars } from "../charts";
import { AgingBar, ApprovalQueue, Checklist, DataTable, Gantt, type GanttRow } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Arogya Sadan Hospital, Nashik. Fictional 120-bed multi-specialty.
   Bed codes: O occupied · D discharge today · C cleaning · F free · R reserved
   ============================================================ */

type BedState = "O" | "D" | "C" | "F" | "R";
type Payer = "Cash" | "TPA" | "MJPJAY" | "CGHS";

const WARDS: { id: string; name: string; floor: string; rate: number; map: string }[] = [
  { id: "ICU", name: "ICU", floor: "2nd floor", rate: 14500, map: "OOOOODOOOOFO" },
  { id: "HDU", name: "HDU", floor: "2nd floor", rate: 8200, map: "OODOOOCF" },
  { id: "MG", name: "General male", floor: "1st floor", rate: 2400, map: "OOODOOOOOFOOOCOODOOOORFO" },
  { id: "FG", name: "General female", floor: "1st floor", rate: 2400, map: "OOOOOODOOFOOOOOCOOOOODOO" },
  { id: "PV", name: "Private rooms", floor: "3rd floor", rate: 5600, map: "OOODOOOFOOROOODOOO" },
  { id: "MT", name: "Maternity", floor: "3rd floor", rate: 4200, map: "OOOODOOOOCOOFO" },
  { id: "PD", name: "Paediatric", floor: "1st floor", rate: 3100, map: "OOOFOOODOO" },
  { id: "DC", name: "Day care", floor: "Ground", rate: 1800, map: "OODDOOFFOO" },
];

const maleNames = ["Rajendra", "Prakash", "Dattatray", "Sudhir", "Bhausaheb", "Nitin", "Ganesh", "Arun", "Kishor", "Santosh", "Vilas", "Rahul"];
const femaleNames = ["Sunanda", "Vaishali", "Meena", "Kavita", "Asha", "Ujwala", "Shobha", "Pooja", "Lata", "Rekha", "Savita", "Jyoti"];

/** Insurance files the TPA desk is working on, pinned to their beds. */
const pinned: Record<string, Partial<Bed>> = {
  "PV-04": { patient: "Prakash Gaikwad", payer: "TPA", insurer: "Star Health", bill: 186400, step: 4 },
  "MG-04": { patient: "Kishor Thorat", payer: "TPA", insurer: "Niva Bupa", bill: 92300, step: 4 },
  "FG-07": { patient: "Meena Bhosale", payer: "TPA", insurer: "Care Health", bill: 64800, step: 4 },
  "PV-15": { patient: "Asha Kale", payer: "TPA", insurer: "Niva Bupa", bill: 118900, step: 3 },
  "ICU-03": { patient: "Sudhir Pawar", payer: "TPA", insurer: "ICICI Lombard", day: 6 },
  "HDU-02": { patient: "Ujwala Patil", payer: "TPA", insurer: "HDFC Ergo", day: 5 },
  "MG-12": { patient: "Ganesh Wagh", payer: "TPA", insurer: "Star Health", day: 1, dx: "Fracture femur, ORIF" },
};
const lastNames = ["Jadhav", "Pawar", "Gaikwad", "Deshmukh", "Shinde", "Bhosale", "Kale", "Thorat", "Wagh", "Sonawane", "Patil", "More"];
const doctors = ["Dr. Kulkarni (Medicine)", "Dr. Aher (Ortho)", "Dr. Nikam (Surgery)", "Dr. Joshi (Cardio)", "Dr. Bhamre (Gynae)", "Dr. Khairnar (Paeds)", "Dr. Deore (Neuro)"];
const diagnoses = ["Dengue with low platelets", "Post-op TKR, day 3", "Lap cholecystectomy", "Acute MI, post-PTCA", "LSCS, day 2", "Bronchiolitis", "Stroke, under observation", "Pneumonia", "Fracture femur, ORIF", "Uncontrolled diabetes", "Appendicectomy", "Typhoid fever"];
const payers: Payer[] = ["TPA", "Cash", "MJPJAY", "TPA", "Cash", "TPA", "CGHS", "Cash"];
const insurers = ["Star Health", "Niva Bupa", "HDFC Ergo", "ICICI Lombard", "Care Health"];

const STEPS = ["Doctor's order", "Summary typed", "Pharmacy return", "Final bill", "TPA final nod", "Gate pass"] as const;

type Bed = {
  id: string;
  ward: string;
  state: BedState;
  patient?: string;
  age?: number;
  doctor?: string;
  dx?: string;
  payer?: Payer;
  insurer?: string;
  day?: number;
  bill?: number;
  step?: number;
};

function seedBeds(): Bed[] {
  let k = 0;
  const out: Bed[] = [];
  WARDS.forEach((w) => {
    w.map.split("").forEach((c, i) => {
      const s = c as BedState;
      const n = k++;
      const bed: Bed = { id: `${w.id}-${String(i + 1).padStart(2, "0")}`, ward: w.id, state: s };
      if (s === "O" || s === "D") {
        const payer = w.id === "DC" ? "Cash" : payers[n % payers.length];
        const day = 1 + ((n * 7) % 6);
        const pool = w.id === "MG" ? maleNames : w.id === "FG" || w.id === "MT" ? femaleNames : n % 2 ? maleNames : femaleNames;
        bed.patient = `${pool[n % pool.length]} ${lastNames[(n * 5) % lastNames.length]}`;
        bed.age = w.id === "PD" ? 2 + (n % 11) : w.id === "MT" ? 22 + (n % 12) : 28 + ((n * 13) % 50);
        bed.doctor = w.id === "MT" ? doctors[4] : w.id === "PD" ? doctors[5] : doctors[(n * 3) % doctors.length];
        bed.dx = w.id === "MT" ? "LSCS, day 2" : w.id === "PD" ? (n % 2 ? "Bronchiolitis" : "Typhoid fever") : diagnoses[(n * 5) % diagnoses.length];
        bed.payer = payer;
        bed.insurer = payer === "TPA" ? insurers[n % insurers.length] : undefined;
        bed.day = day;
        bed.bill = Math.round((w.rate * day + 6000 + ((n * 3791) % 42000)) / 100) * 100;
        if (s === "D") bed.step = n % 4;
        Object.assign(bed, pinned[bed.id]);
      }
      out.push(bed);
    });
  });
  return out;
}

const seed = seedBeds();
const TOTAL = seed.length;
const count = (s: BedState) => seed.filter((b) => b.state === s).length;
const OCC = count("O") + count("D");
const DIS = count("D");
const FREE = count("F");
const CLEAN = count("C");
const TPA_DIS = seed.filter((b) => b.state === "D" && b.payer === "TPA").length;

type Waiting = { id: string; name: string; from: string; need: string; doctor: string; since: string };
const waitlist: Waiting[] = [
  { id: "W1", name: "Hemant Chavan, 61", from: "Casualty", need: "ICU", doctor: "Dr. Joshi (Cardio)", since: "40 min" },
  { id: "W2", name: "Sarika Borse, 34", from: "OPD", need: "Private rooms", doctor: "Dr. Nikam (Surgery)", since: "1 h 10 min" },
  { id: "W3", name: "Yash Ahire, 7", from: "Casualty", need: "Paediatric", doctor: "Dr. Khairnar (Paeds)", since: "25 min" },
  { id: "W4", name: "Mangala Gite, 56", from: "Planned, TKR", need: "General female", doctor: "Dr. Aher (Ortho)", since: "booked 2 PM" },
];

type PreAuth = { id: string; patient: string; insurer: string; kind: "Pre-auth" | "Enhancement" | "Final"; asked: number; approved?: number; hours: number; bed: string; status: "Pending" | "Query raised" | "Approved" | "Partly approved" };
const preauths: PreAuth[] = [
  { id: "PA-4471", patient: "Prakash Gaikwad", insurer: "Star Health", kind: "Final", asked: 186400, hours: 5.5, bed: "PV-04", status: "Pending" },
  { id: "PA-4468", patient: "Kishor Thorat", insurer: "Niva Bupa", kind: "Final", asked: 92300, hours: 3, bed: "MG-04", status: "Query raised" },
  { id: "PA-4475", patient: "Hemant Chavan", insurer: "HDFC Ergo", kind: "Pre-auth", asked: 240000, hours: 0.7, bed: "Casualty", status: "Pending" },
  { id: "PA-4462", patient: "Sudhir Pawar", insurer: "ICICI Lombard", kind: "Enhancement", asked: 75000, hours: 9, bed: "ICU-03", status: "Pending" },
  { id: "PA-4459", patient: "Meena Bhosale", insurer: "Care Health", kind: "Final", asked: 64800, approved: 58100, hours: 2, bed: "FG-07", status: "Partly approved" },
  { id: "PA-4466", patient: "Ganesh Wagh", insurer: "Star Health", kind: "Pre-auth", asked: 138000, approved: 138000, hours: 1.5, bed: "MG-12", status: "Approved" },
  { id: "PA-4473", patient: "Asha Kale", insurer: "Niva Bupa", kind: "Final", asked: 118900, hours: 4, bed: "PV-15", status: "Pending" },
  { id: "PA-4451", patient: "Ujwala Patil", insurer: "HDFC Ergo", kind: "Enhancement", asked: 52000, hours: 26, bed: "HDU-02", status: "Query raised" },
  { id: "PA-4477", patient: "Mangala Gite", insurer: "Care Health", kind: "Pre-auth", asked: 210000, hours: 0.3, bed: "Planned", status: "Pending" },
];
const TPA_PENDING = preauths.filter((p) => p.status === "Pending" || p.status === "Query raised").length;

type Surgery = { id: string; ot: string; patient: string; proc: string; surgeon: string; from: number; to: number; state: "Done" | "In OT" | "Next" | "Planned" };
const surgeries: Surgery[] = [
  { id: "S1", ot: "OT 1", patient: "Rajendra Shinde", proc: "TKR right knee", surgeon: "Dr. Aher", from: 8, to: 10.5, state: "Done" },
  { id: "S2", ot: "OT 1", patient: "Lata Deshmukh", proc: "Hip hemiarthroplasty", surgeon: "Dr. Aher", from: 11, to: 13.5, state: "In OT" },
  { id: "S3", ot: "OT 1", patient: "Mangala Gite", proc: "TKR left knee", surgeon: "Dr. Aher", from: 15, to: 17.5, state: "Planned" },
  { id: "S4", ot: "OT 2", patient: "Sarika Borse", proc: "Lap cholecystectomy", surgeon: "Dr. Nikam", from: 9, to: 10.5, state: "Done" },
  { id: "S5", ot: "OT 2", patient: "Nitin More", proc: "Hernia mesh repair", surgeon: "Dr. Nikam", from: 11, to: 12.25, state: "Done" },
  { id: "S6", ot: "OT 2", patient: "Shobha Jadhav", proc: "Appendicectomy", surgeon: "Dr. Nikam", from: 12.75, to: 14, state: "Next" },
  { id: "S7", ot: "OT 2", patient: "Kishor Sonawane", proc: "Piles, stapler", surgeon: "Dr. Nikam", from: 16, to: 17, state: "Planned" },
  { id: "S8", ot: "OT 3", patient: "Pooja Pawar", proc: "LSCS", surgeon: "Dr. Bhamre", from: 8.5, to: 9.5, state: "Done" },
  { id: "S9", ot: "OT 3", patient: "Rekha Kale", proc: "Hysterectomy, lap", surgeon: "Dr. Bhamre", from: 10.5, to: 12.5, state: "In OT" },
  { id: "S10", ot: "OT 3", patient: "Emergency hold", proc: "Kept free for LSCS", surgeon: "On call", from: 13, to: 15, state: "Planned" },
  { id: "S11", ot: "Cath lab", patient: "Arun Wagh", proc: "Angiography", surgeon: "Dr. Joshi", from: 9, to: 9.75, state: "Done" },
  { id: "S12", ot: "Cath lab", patient: "Hemant Chavan", proc: "Primary PTCA", surgeon: "Dr. Joshi", from: 12.5, to: 14, state: "Next" },
  { id: "S13", ot: "Cath lab", patient: "Santosh Gite", proc: "Angiography", surgeon: "Dr. Joshi", from: 16.5, to: 17.25, state: "Planned" },
];

type Indent = { id: string; ward: string; items: string; amount: number; by: string; urgent?: boolean };
const indents: Indent[] = [
  { id: "IND-882", ward: "ICU", items: "Meropenem 1g ×20, noradrenaline ×10, ET tubes", amount: 41800, by: "Sr. Mary, ICU", urgent: true },
  { id: "IND-884", ward: "OT", items: "TKR implant set (Dr. Aher, 3 PM), bone cement ×2", amount: 96500, by: "OT store" },
  { id: "IND-879", ward: "Maternity", items: "Oxytocin ×30, sutures vicryl 1-0 ×24", amount: 8650, by: "Sr. Shalini" },
  { id: "IND-886", ward: "General male", items: "Platelet kits ×6, IV sets ×60", amount: 12400, by: "Br. Rahul" },
];

const lowStock = [
  { label: "Meropenem 1g", value: 18, sub: "2 days left", tone: "late" as Tone },
  { label: "Human albumin 20%", value: 6, sub: "3 days", tone: "late" as Tone },
  { label: "Enoxaparin 40mg", value: 42, sub: "5 days", tone: "warn" as Tone },
  { label: "Ceftriaxone 1g", value: 160, sub: "6 days", tone: "warn" as Tone },
  { label: "Paracetamol IV", value: 220, sub: "9 days", tone: "ok" as Tone },
];

const team: TeamMember[] = [
  { name: "Dr. Sameer Kulkarni", role: "Medical director", status: "Busy", load: 92, focus: "Rounds, then the Star Health query call", tasks: [{ title: "ICU round", due: "9:00", done: true }, { title: "TPA query on PA-4468", due: "12:00" }, { title: "Board meeting prep", due: "6:00" }], week: [1, 1, 1, 1, 1, 1], since: "2009" },
  { name: "Sr. Mary Fernandes", role: "Nursing superintendent", status: "On floor", load: 88, focus: "Two ICU nurses short on night shift", tasks: [{ title: "Night roster", due: "4:00" }, { title: "Bed turnover audit", due: "5:00" }], week: [1, 1, 1, 1, 1, 0], since: "2012" },
  { name: "Swapnil Gade", role: "TPA desk lead", status: "Busy", load: 94, focus: `${TPA_PENDING} files open, PA-4451 at 26 hours`, tasks: [{ title: "Reply Niva Bupa query", due: "11:30" }, { title: "Final bills to Star", due: "1:00" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Rohini Shewale", role: "Billing in-charge", status: "On floor", load: 76, focus: "Clearing final bills for today's discharges", tasks: [{ title: "Close 4 final bills", due: "12:30" }, { title: "Cash counter handover", due: "8:00" }], week: [1, 1, 1, 1, 0, 1], since: "2016" },
  { name: "Ajay Nikumbh", role: "Pharmacy manager", status: "On floor", load: 70, focus: "Meropenem from Apex Pharma by 4 PM", tasks: [{ title: "Issue OT implant set", due: "2:00" }, { title: "Ward returns for discharges", due: "1:00" }], week: [1, 1, 1, 1, 1, 1], since: "2015" },
  { name: "Dr. Neha Aher", role: "RMO, casualty", status: "On floor", load: 81, focus: "Two casualty patients waiting for beds", tasks: [{ title: "Shift Hemant Chavan to ICU", due: "now" }], week: [1, 0, 1, 1, 1, 1], since: "2021" },
  { name: "Prashant Bagul", role: "Housekeeping supervisor", status: "In field", load: 64, focus: "Bed turnaround, target 45 min", tasks: [{ title: "Clean HDU-07, MG-14, FG-16, MT-10", due: "11:45" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
];

const agents: WorkforceAgent[] = [
  { name: "Discharge Runner", role: "Pushes every discharge through summary, returns, bill and gate pass", icon: CheckCheck, status: "Needs you", runsToday: 22, hoursSaved: 7, accuracy: 94, last: "3 min ago", skills: ["Discharge checklist", "HIS", "WhatsApp"], schedule: "Every 15 min, 7 AM – 10 PM", inbox: [{ title: "Prakash Gaikwad's final is 5.5 h with Star Health", detail: "Patient family is waiting in the lobby. Drafted an escalation to the Star Health hospital desk." }], log: ["Summary for MG-04 typed from Dr. Kulkarni's voice note", "Pharmacy return for FG-07 posted, ₹2,140 credit", "Gate pass issued for PD-04"] },
  { name: "TPA Desk", role: "Fills pre-auths and answers insurer queries from case papers", icon: ShieldCheck, status: "Running", runsToday: 14, hoursSaved: 6, accuracy: 91, last: "9 min ago", skills: ["Insurer portals", "ICD codes", "Case papers"], schedule: "On every admission and query", log: ["PA-4477 pre-auth filed for Mangala Gite's TKR", "Answered Niva Bupa query on PA-4468 with lab reports", "PA-4466 approved in full, ₹1.38 L"] },
  { name: "Bed Allocator", role: "Matches the waiting list to clean beds", icon: BedDouble, status: "Running", runsToday: 31, hoursSaved: 4, accuracy: 97, last: "just now", skills: ["Bed board", "Housekeeping", "Casualty"], schedule: "Live", log: ["ICU-11 held for Hemant Chavan from casualty", "Told housekeeping HDU-07 is next", "Private room PV-11 reserved for 2 PM TKR"] },
  { name: "Indent Checker", role: "Checks ward indents against usage and stock", icon: Boxes, status: "Idle", runsToday: 6, hoursSaved: 2, accuracy: 89, last: "40 min ago", skills: ["Pharmacy stock", "Usage norms"], schedule: "On every indent", log: ["IND-884 matches the TKR implant list", "Meropenem at 2 days of stock, PO drafted"] },
];

const integrations: Integration[] = [
  { name: "Hospital HIS", category: "Clinical", status: "Connected", detail: "Admissions, beds, orders and discharge summaries.", synced: "live", records: "18,420 IPD files", mark: "H", color: "#0f766e" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Final bills, TPA receivables and vendor bills.", synced: "8 min ago", records: "9,610 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Family updates, discharge timings, OPD reminders.", synced: "just now", records: "4,120 chats", mark: "W", color: "#1f9d55" },
  { name: "Insurer portals", category: "TPA", status: "Syncing", detail: "Star, Niva Bupa, HDFC Ergo, ICICI Lombard, Care.", synced: "2 min ago", records: "612 claims", mark: "IP", color: "#e11d48" },
  { name: "MJPJAY portal", category: "Scheme", status: "Error", detail: "Session expired. 3 pre-auths waiting to upload.", synced: "yesterday", records: "—", mark: "MJ", color: "#d97706" },
  { name: "Lab analyser feed", category: "Clinical", status: "Available", detail: "Push critical values straight to the ward.", synced: "—", records: "—", mark: "L", color: "#7c3aed" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "hospital",
  company: "Arogya Sadan Hospital",
  brand: "Arogya Sadan",
  city: "Nashik",
  state: "MH",
  icon: Hospital,
  tagline: `${TOTAL} beds · 3 OTs and a cath lab · 14 consultants · 286 staff`,
  owner: { name: "Dr. Sameer Kulkarni", first: "Sameer", initials: "SK", role: "Medical director" },
  theme: {
    variant: "control",
    paper: "#071412",
    panel: "#0d1d1a",
    sunk: "#0a1816",
    ink: "#e2efec",
    mute: "#8ba49e",
    line: "#1d3430",
    accent: "#2dd4bf",
    accentInk: "#04201c",
    soft: "#10302b",
    ok: "#5fd39a",
    warn: "#f0b85a",
    late: "#fb7185",
    info: "#7cb7f0",
    heading: "mono",
  },
  pulse: [
    { label: "Beds occupied", value: `${OCC} / ${TOTAL}`, delta: "+4", trend: [96, 99, 101, 98, 100, 102, OCC], module: "beds" },
    { label: "Discharges today", value: String(DIS), delta: "+2", trend: [8, 9, 7, 10, 9, 10, DIS], tone: "warn", module: "beds" },
    { label: "TPA files open", value: String(TPA_PENDING), delta: "+1", good: false, trend: [5, 6, 4, 6, 7, 6, TPA_PENDING], tone: "late", module: "tpa" },
    { label: "OT cases today", value: String(surgeries.length), delta: "+2", trend: [9, 11, 10, 12, 11, 12, 13], tone: "info", module: "ot" },
    { label: "Billed today", value: "₹18.6 L", delta: "+7%", trend: [12, 14, 15, 13, 16, 17, 18.6], tone: "ok", module: "tpa" },
  ],
  agenda: [
    { at: 8.5, title: "Bed huddle", detail: `${DIS} discharges, ${waitlist.length} waiting`, count: DIS, tone: "warn", module: "beds" },
    { at: 9, title: "ICU round", detail: "Dr. Kulkarni with Sr. Mary", tone: "info" },
    { at: 12, title: "TPA escalations", detail: "PA-4471 Star Health 5.5 h, PA-4451 26 h", count: 2, tone: "late", module: "tpa" },
    { at: 12.5, title: "Cath lab: primary PTCA", detail: "Hemant Chavan, Dr. Joshi", tone: "accent", module: "ot" },
    { at: 14, title: "Planned TKR admission", detail: "Mangala Gite, PV-11 reserved", tone: "info", module: "beds" },
    { at: 17, title: "Pharmacy indent window", detail: `${indents.length} indents, ₹1.59 L`, count: indents.length, tone: "neutral", module: "pharmacy" },
  ],
  activity: [
    { time: "11:38 AM", text: "Bed Allocator held ICU-11 for Hemant Chavan from casualty", tone: "info" },
    { time: "11:20 AM", text: "Star Health query on PA-4468 answered with lab reports", tone: "ok" },
    { time: "10:55 AM", text: "OT 1 running 30 min behind: hip case started at 11:30", tone: "warn" },
    { time: "10:30 AM", text: "PD-04 discharged, gate pass issued, bed made up", tone: "ok" },
    { time: "9:45 AM", text: "Meropenem stock at 2 days; PO drafted to Apex Pharma", tone: "late" },
    { time: "9:05 AM", text: "Night census closed: 4 admissions, 2 ICU shifts", tone: "neutral" },
  ],
  asks: [
    { q: "How many beds will I have free by evening?", a: `Right now ${FREE} beds are free and ${CLEAN} are being cleaned, out of ${TOTAL}. ${DIS} patients are going home today. If every discharge clears by 4 PM you will have about ${FREE + CLEAN + DIS - waitlist.length} beds after the ${waitlist.length} waiting patients are admitted.\n\nThe risk is TPA: ${TPA_DIS} of today's discharges are insurance cases, and Star Health's final for PV-04 has been pending 5.5 hours.`, sources: ["Bed board", "Discharge pipeline", "Insurer portals"] },
    { q: "Which TPA files are stuck?", a: `${TPA_PENDING} files are open. The two that hurt:\n• PA-4451 Ujwala Patil, HDFC Ergo enhancement ₹52,000: query raised 26 hours ago, still unanswered.\n• PA-4471 Prakash Gaikwad, Star Health final ₹1,86,400: 5.5 hours, family waiting in the lobby.\n\nTPA Desk has drafted replies for both. Approving them sends the case papers to the insurer portal.`, sources: ["TPA desk", "Insurer portals"] },
    { q: "Why is OT 1 running late?", a: "The 8 AM TKR (Rajendra Shinde) finished at 10:30, then cleaning and implant set issue took an hour, so the hip case started at 11:30 instead of 11:00. Mangala Gite's TKR at 3 PM still fits if the implant set (IND-884, ₹96,500) is approved before 2 PM.", sources: ["OT log", "Pharmacy indents"] },
    { q: "What's our ICU position?", a: "ICU: 11 of 12 occupied (one discharge today), 1 free and held for Hemant Chavan from casualty. HDU has 6 of 8 occupied with one bed being cleaned. Two ICU nurses are short on tonight's roster; Sr. Mary is moving one from HDU.", sources: ["Bed board", "Nursing roster"] },
    { q: "What needs my approval today?", a: `${indents.length} pharmacy indents worth ₹1,59,350, the urgent one is the ICU (₹41,800, meropenem at 2 days of stock). Also two TPA escalations and the night roster change.`, sources: ["Pharmacy", "TPA desk"] },
  ],
  run: {
    label: "Runs every 15 minutes. You can also run it now.",
    title: "Discharge Runner",
    steps: [
      { text: `Read ${OCC} occupied beds and ${DIS} discharge orders`, result: `${DIS} going home, ${TPA_DIS} on insurance` },
      { text: "Check discharge summaries and pharmacy returns", result: "3 summaries pending, 2 returns not posted" },
      { text: "Match final bills against TPA approvals", result: "PA-4471 Star Health 5.5 h, PA-4468 query open" },
      { text: "Line up housekeeping and the waiting list", result: `${waitlist.length} patients matched to beds` },
      { text: "Draft family updates on WhatsApp", result: `${DIS} messages with expected time` },
    ],
    outcome: "Escalating PA-4471 and approving the ICU indent now gets every discharge out before 4 PM and admits all four waiting patients without a corridor bed.",
    actions: ["Escalate PA-4471 to Star Health", "Approve ICU indent", "Send family updates", "Move HDU-07 to top of cleaning"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function HospitalDesk() {
  const [beds, setBeds] = React.useState<Bed[]>(seed);
  const [pendingIndents, setPendingIndents] = React.useState(indents.length);
  const dis = beds.filter((b) => b.state === "D").length;

  const modules: DeskModule[] = [
    {
      id: "beds",
      label: "Beds & discharges",
      count: dis,
      title: "Bed & discharge board",
      blurb: "Every bed in every ward, who is in it, who goes home today and what's holding them",
      icon: BedDouble,
      notes: ["Each square is a bed. Amber beds go home today; the bar under them shows how far the discharge has got.", "Click any bed: discharge steps, bill so far, insurer, and actions.", "Free beds can take a patient from the waiting list in one click."],
      render: () => <BedBoard beds={beds} setBeds={setBeds} />,
    },
    { id: "tpa", label: "TPA & insurance", count: TPA_PENDING, title: "TPA & insurance", blurb: "Pre-auths, enhancements and final approvals, with the hours each has been waiting", icon: ShieldCheck, render: () => <TpaTab /> },
    { id: "ot", label: "OT schedule", count: surgeries.filter((s) => s.state !== "Done").length, title: "OT schedule", blurb: "Three theatres and the cath lab, case by case through the day", icon: Scissors, render: () => <OtTab /> },
    { id: "pharmacy", label: "Pharmacy indents", count: pendingIndents, title: "Pharmacy indents", blurb: "Ward indents waiting for approval and medicines running low", icon: Boxes, render: () => <PharmacyTab onDecide={setPendingIndents} /> },
    { id: "team", label: "People", title: "People", blurb: "Doctors, nursing, TPA, billing and housekeeping today", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "AI agents chasing discharges, TPA files and beds", icon: Sparkles, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "HIS, Tally, insurer portals and WhatsApp", icon: Send, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: bed & discharge board ---------------- */

const bedLook: Record<BedState, { label: string; bg: string; border: string; tone: Tone }> = {
  O: { label: "Occupied", bg: "color-mix(in oklab, var(--d-accent) 30%, var(--d-panel))", border: "var(--d-accent)", tone: "accent" },
  D: { label: "Going home today", bg: "color-mix(in oklab, var(--d-warn) 30%, var(--d-panel))", border: "var(--d-warn)", tone: "warn" },
  C: { label: "Being cleaned", bg: "color-mix(in oklab, var(--d-info) 22%, var(--d-panel))", border: "var(--d-info)", tone: "info" },
  F: { label: "Free", bg: "var(--d-panel)", border: "var(--d-ok)", tone: "ok" },
  R: { label: "Reserved", bg: "repeating-linear-gradient(135deg, color-mix(in oklab, var(--d-late) 25%, var(--d-panel)) 0 4px, var(--d-panel) 4px 8px)", border: "var(--d-late)", tone: "late" },
};

function BedBoard({ beds, setBeds }: { beds: Bed[]; setBeds: React.Dispatch<React.SetStateAction<Bed[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [only, setOnly] = React.useState<"All" | "Going home" | "Free" | "Insurance">("All");
  const [waiting, setWaiting] = React.useState(waitlist);
  const bed = beds.find((b) => b.id === open) ?? null;
  const by = (s: BedState) => beds.filter((b) => b.state === s).length;
  const occ = by("O") + by("D");
  const census = useDrift(occ, 0.6, 3000);

  const update = (id: string, patch: Partial<Bed>) => setBeds((cur) => cur.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const dim = (b: Bed) => (only === "Going home" ? b.state !== "D" : only === "Free" ? b.state !== "F" && b.state !== "C" : only === "Insurance" ? b.payer !== "TPA" : false);

  function admit(b: Bed) {
    const w = waiting.find((x) => x.need === WARDS.find((wd) => wd.id === b.ward)?.name) ?? waiting[0];
    if (!w) return toast("Nobody waiting", { description: "Waiting list is empty." });
    const [name, age] = w.name.split(", ");
    update(b.id, { state: "O", patient: name, age: Number(age), doctor: w.doctor, dx: `Admitted from ${w.from.toLowerCase()}`, payer: "Cash", day: 1, bill: 6000, step: undefined, insurer: undefined });
    setWaiting((cur) => cur.filter((x) => x.id !== w.id));
    toast.success(`${name} admitted to ${b.id}`, { description: `${w.doctor} informed, family sent the room number on WhatsApp.` });
    desk.log(`${name} admitted to ${b.id} from ${w.from}`, "info");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Census" value={`${Math.round(census)} / ${beds.length}`} delta={`${Math.round((occ / beds.length) * 100)}%`} hint="occupancy" icon={BedDouble} trend={[96, 99, 101, 98, 100, 102, occ]} />
        <Stat label="Going home today" value={by("D")} hint={`${beds.filter((b) => b.state === "D" && b.payer === "TPA").length} waiting on insurers`} icon={CheckCheck} tone="warn" />
        <Stat label="Free + being cleaned" value={`${by("F")} + ${by("C")}`} hint="turnaround target 45 min" icon={Activity} tone="ok" />
        <Stat label="Waiting for a bed" value={waiting.length} hint="casualty and planned" icon={Clock} tone={waiting.length > 2 ? "late" : "info"} />
      </div>

      <Panel live title="Bed board" sub="Every bed, live from the HIS. Click a bed for the patient and the discharge steps." action={<Segmented size="sm" options={["All", "Going home", "Free", "Insurance"] as const} value={only} onChange={setOnly} />}>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {WARDS.map((w) => {
            const list = beds.filter((b) => b.ward === w.id);
            const o = list.filter((b) => b.state === "O" || b.state === "D").length;
            return (
              <div key={w.id} className="rounded-[10px] border border-d-line p-3">
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <p className="text-[13px] font-semibold">{w.name}</p>
                  <span className="tnum font-mono text-[11.5px] text-d-mute">
                    {o}/{list.length} · {w.floor}
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {list.map((b) => {
                    const look = bedLook[b.state];
                    return (
                      <button
                        key={b.id}
                        type="button"
                        title={`${b.id} · ${look.label}${b.patient ? ` · ${b.patient}` : ""}`}
                        onClick={() => setOpen(b.id)}
                        className="desk-rise relative flex h-9 flex-col items-center justify-center overflow-hidden rounded-[5px] border font-mono text-[9.5px] transition-transform hover:scale-110"
                        style={{ background: look.bg, borderColor: look.border, opacity: dim(b) ? 0.22 : 1 }}
                      >
                        {b.id.split("-")[1]}
                        {b.state === "D" && (
                          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-d-sunk">
                            <span className="block h-full bg-d-warn" style={{ width: `${(((b.step ?? 0) + 1) / STEPS.length) * 100}%` }} />
                          </span>
                        )}
                        {b.payer === "TPA" && (b.state === "O" || b.state === "D") && <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-d-late" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-[12px] text-d-mute">
          {(Object.keys(bedLook) as BedState[]).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span className="h-3 w-4 rounded-[3px] border" style={{ background: bedLook[s].bg, borderColor: bedLook[s].border }} /> {bedLook[s].label}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-d-late" /> insurance patient
          </span>
        </div>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Panel icon={CheckCheck} title="Discharge pipeline" sub="Where today's discharges are stuck. Click a name to open the bed.">
          <div className="desk-scroll -mx-5 overflow-x-auto px-5">
            <div className="grid min-w-[640px] grid-cols-6 gap-2">
              {STEPS.map((st, i) => {
                const at = beds.filter((b) => b.state === "D" && (b.step ?? 0) === i);
                return (
                  <div key={st} className="rounded-[8px] bg-d-sunk p-2">
                    <p className="text-[11px] font-medium text-d-mute">{st}</p>
                    <p className="tnum font-mono text-[20px] font-semibold">{at.length}</p>
                    <ul className="mt-1 space-y-1">
                      {at.map((b) => (
                        <li key={b.id}>
                          <button type="button" onClick={() => setOpen(b.id)} className="w-full truncate rounded-[5px] border border-d-line bg-d-panel px-1.5 py-1 text-left text-[11px] hover:border-d-warn">
                            {b.patient?.split(" ")[0]} · {b.id}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </Panel>
        <Panel icon={Clock} title="Waiting for a bed" sub="Bed Allocator matches them as beds turn free">
          <ul className="space-y-2">
            {waiting.map((w) => {
              const free = beds.find((b) => b.state === "F" && WARDS.find((wd) => wd.id === b.ward)?.name === w.need);
              return (
                <li key={w.id} className="flex items-center gap-3 rounded-[8px] border border-d-line p-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold">{w.name}</p>
                    <p className="truncate text-[11.5px] text-d-mute">
                      {w.from} → {w.need} · {w.since}
                    </p>
                  </div>
                  {free ? (
                    <Btn size="sm" variant="solid" onClick={() => admit(free)}>
                      Admit to {free.id}
                    </Btn>
                  ) : (
                    <Pill tone="warn">No bed yet</Pill>
                  )}
                </li>
              );
            })}
            {!waiting.length && <p className="py-4 text-center text-[13px] text-d-mute">Nobody waiting. Casualty is clear.</p>}
          </ul>
        </Panel>
      </div>

      <BedSheet bed={bed} onClose={() => setOpen(null)} update={update} admit={admit} />
    </div>
  );
}

function BedSheet({ bed, onClose, update, admit }: { bed: Bed | null; onClose: () => void; update: (id: string, patch: Partial<Bed>) => void; admit: (b: Bed) => void }) {
  const desk = useDesk();
  const ward = bed ? WARDS.find((w) => w.id === bed.ward) : null;
  const occupied = bed && (bed.state === "O" || bed.state === "D");
  return (
    <Sheet
      open={!!bed}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={bed ? `${bed.id} · ${ward?.name} · ${ward?.floor}` : ""}
      title={bed?.patient ?? (bed ? bedLook[bed.state].label : "")}
      sub={bed && occupied ? `${bed.age} yrs · ${bed.dx} · ${bed.doctor}` : bed ? `Bed rate ${inr(ward?.rate ?? 0)} a day` : ""}
      footer={
        bed && (
          <>
            {bed.state === "O" && (
              <Btn
                onClick={() => {
                  update(bed.id, { state: "D", step: 0 });
                  toast.success(`${bed.id} marked for discharge`, { description: "Summary, pharmacy return and billing started." });
                  desk.log(`Discharge started for ${bed.patient} (${bed.id})`, "warn");
                }}
              >
                Start discharge
              </Btn>
            )}
            {bed.state === "D" && (bed.step ?? 0) < STEPS.length - 1 && (
              <Btn
                variant="solid"
                onClick={() => {
                  const next = (bed.step ?? 0) + 1;
                  update(bed.id, { step: next });
                  toast.success(`${bed.patient}: ${STEPS[next]}`, { description: "Family updated on WhatsApp." });
                  desk.log(`${bed.id} discharge → ${STEPS[next]}`);
                }}
              >
                Next: {STEPS[(bed.step ?? 0) + 1]}
              </Btn>
            )}
            {bed.state === "D" && (bed.step ?? 0) === STEPS.length - 1 && (
              <Btn
                variant="solid"
                onClick={() => {
                  update(bed.id, { state: "C", patient: undefined, payer: undefined, step: undefined });
                  toast.success(`${bed.patient} gone home`, { description: `${bed.id} sent to housekeeping.` });
                  desk.log(`${bed.patient} discharged from ${bed.id}`, "ok");
                  onClose();
                }}
              >
                Patient left, clean bed
              </Btn>
            )}
            {bed.state === "C" && (
              <Btn
                variant="solid"
                onClick={() => {
                  update(bed.id, { state: "F" });
                  toast.success(`${bed.id} is ready`, { description: "Bed Allocator will offer it to the waiting list." });
                  desk.log(`${bed.id} cleaned and free`, "ok");
                }}
              >
                Mark cleaned
              </Btn>
            )}
            {(bed.state === "F" || bed.state === "R") && (
              <Btn
                variant="solid"
                onClick={() => {
                  admit(bed);
                  onClose();
                }}
              >
                Admit next waiting patient
              </Btn>
            )}
            <Btn variant="ghost" onClick={onClose}>
              Close
            </Btn>
          </>
        )
      }
    >
      {bed && occupied && (
        <div className="space-y-5">
          <KV
            items={[
              { k: "Day of stay", v: `Day ${bed.day}` },
              { k: "Bill so far", v: inr(bed.bill ?? 0) },
              { k: "Payer", v: bed.payer === "TPA" ? `${bed.insurer} (TPA)` : bed.payer },
              { k: "Status", v: <Pill tone={bedLook[bed.state].tone}>{bedLook[bed.state].label}</Pill> },
            ]}
          />
          {bed.state === "D" && (
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Discharge steps</p>
              <ol className="space-y-1.5">
                {STEPS.map((st, i) => {
                  const done = i < (bed.step ?? 0) + 1;
                  const skip = st === "TPA final nod" && bed.payer !== "TPA";
                  return (
                    <li key={st} className="flex items-center gap-3 rounded-[8px] border border-d-line px-3 py-2 text-[13px]">
                      <span className={`h-2.5 w-2.5 rounded-full ${done ? "bg-d-ok" : i === (bed.step ?? 0) + 1 ? "bg-d-warn" : "bg-d-sunk"}`} />
                      <span className={`flex-1 ${skip ? "text-d-mute line-through" : ""}`}>{st}</span>
                      <span className="font-mono text-[11px] text-d-mute">{skip ? "not needed" : done ? "done" : i === (bed.step ?? 0) + 1 ? "now" : "next"}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
          <div>
            <p className="mb-2 text-[12px] font-medium text-d-mute">Bill so far</p>
            <Meter value={bed.bill ?? 0} max={bed.payer === "TPA" ? 250000 : (bed.bill ?? 0) * 1.4} tone={bed.payer === "TPA" ? "warn" : "accent"} />
            <p className="mt-1 text-[11.5px] text-d-mute">{bed.payer === "TPA" ? "Against a ₹2.5 L sum insured; enhancement needed above ₹2 L." : "Deposit ₹40,000 collected at admission."}</p>
          </div>
          <Btn
            icon={MessageCircle}
            onClick={() => {
              toast.success("Update sent to family", { description: `${bed.patient}'s family gets the expected discharge time and bill estimate.` });
              desk.log(`Family update sent for ${bed.id}`);
            }}
          >
            Send family update
          </Btn>
        </div>
      )}
      {bed && !occupied && <p className="text-[13.5px] text-d-mute">{bed.state === "C" ? "Housekeeping is on it. Average turnaround today: 38 minutes." : bed.state === "R" ? "Held for a planned admission at 2 PM. You can release it to the waiting list." : "Clean, made up and ready. The waiting list is matched by ward."}</p>}
    </Sheet>
  );
}

/* ---------------- TPA ---------------- */

function TpaTab() {
  const desk = useDesk();
  const [rows, setRows] = React.useState(preauths);
  const [open, setOpen] = React.useState<PreAuth | null>(null);
  const tone: Record<PreAuth["status"], Tone> = { Pending: "warn", "Query raised": "late", Approved: "ok", "Partly approved": "info" };
  const openRows = rows.filter((r) => r.status === "Pending" || r.status === "Query raised");
  const buckets = [
    { label: "Under 2 h", value: openRows.filter((r) => r.hours < 2).reduce((a, r) => a + r.asked, 0), tone: "ok" as Tone },
    { label: "2–6 h", value: openRows.filter((r) => r.hours >= 2 && r.hours < 6).reduce((a, r) => a + r.asked, 0), tone: "warn" as Tone },
    { label: "6–24 h", value: openRows.filter((r) => r.hours >= 6 && r.hours < 24).reduce((a, r) => a + r.asked, 0), tone: "late" as Tone },
    { label: "Over a day", value: openRows.filter((r) => r.hours >= 24).reduce((a, r) => a + r.asked, 0), tone: "late" as Tone },
  ];
  function set(id: string, status: PreAuth["status"], msg: string) {
    setRows((cur) => cur.map((r) => (r.id === id ? { ...r, status, approved: status === "Approved" ? r.asked : r.approved } : r)));
    toast.success(msg);
    desk.log(msg);
  }
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Files open" value={openRows.length} hint={`${rows.filter((r) => r.status === "Query raised").length} with insurer queries`} icon={ShieldCheck} tone="warn" />
        <Stat label="Amount waiting" value={inr(openRows.reduce((a, r) => a + r.asked, 0), { compact: true })} icon={IndianRupee} />
        <Stat label="Average final approval" value="4.2 h" delta="-0.6 h" hint="this week" icon={Clock} tone="ok" trend={[5.6, 5.1, 4.9, 4.8, 4.6, 4.4, 4.2]} />
        <Stat label="Deductions this month" value="₹3.1 L" delta="+0.4 L" deltaGood={false} hint="mostly room-rent capping" icon={AlertTriangle} tone="late" />
      </div>
      <Panel title="Money waiting by hours pending" sub="Insurance amounts in open files">
        <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <Panel title="Insurance files" sub="Click a file for the papers and the insurer's query">
          <DataTable
            rows={rows}
            rowKey={(r) => r.id}
            search={(r) => `${r.id} ${r.patient} ${r.insurer}`}
            searchPlaceholder="Search patient, insurer or file"
            filter={{ get: (r) => r.status, options: ["Pending", "Query raised", "Partly approved", "Approved"] }}
            onRow={setOpen}
            bulk={[{ label: "Escalate to insurer desk", run: (k) => { toast.success(`${k.length} files escalated`); desk.log(`${k.length} TPA files escalated`, "warn"); } }]}
            columns={[
              { key: "id", label: "File", render: (r) => <span className="font-mono text-[12px]">{r.id}</span> },
              { key: "p", label: "Patient", render: (r) => <span className="font-medium">{r.patient}</span>, sort: (r) => r.patient },
              { key: "i", label: "Insurer", render: (r) => <span className="text-d-mute">{r.insurer}</span>, wide: true },
              { key: "k", label: "Type", render: (r) => r.kind, wide: true },
              { key: "a", label: "Asked", align: "right", render: (r) => <span className="tnum font-mono">{inr(r.asked)}</span>, sort: (r) => r.asked },
              { key: "h", label: "Waiting", align: "right", render: (r) => <span className="tnum font-mono" style={{ color: r.hours >= 6 ? "var(--d-late)" : r.hours >= 2 ? "var(--d-warn)" : undefined }}>{r.hours < 1 ? `${Math.round(r.hours * 60)} min` : `${r.hours} h`}</span>, sort: (r) => r.hours },
              { key: "s", label: "Status", render: (r) => <Pill tone={tone[r.status]}>{r.status}</Pill> },
            ]}
          />
        </Panel>
        <Panel title="Open amount by insurer" sub="Final + pre-auth">
          <HBars format={(v) => inr(v, { compact: true })} data={insurers.map((i) => ({ label: i, value: openRows.filter((r) => r.insurer === i).reduce((a, r) => a + r.asked, 0) })).sort((a, b) => b.value - a.value)} />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.id} · ${open.kind}` : ""}
        title={open?.patient ?? ""}
        sub={open ? `${open.insurer} · bed ${open.bed} · ${inr(open.asked)}` : ""}
        footer={
          open && (
            <>
              <Btn icon={Send} onClick={() => { set(open.id, "Pending", `${open.id}: reply sent to ${open.insurer}`); setOpen(null); }}>
                Send TPA Desk&apos;s reply
              </Btn>
              <Btn variant="solid" onClick={() => { set(open.id, "Approved", `${open.id} approved, ${inr(open.asked)}`); setOpen(null); }}>
                Mark approved
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Asked", v: inr(open.asked) }, { k: "Approved", v: open.approved ? inr(open.approved) : "—" }, { k: "Waiting", v: `${open.hours} h` }, { k: "Status", v: <Pill tone={tone[open.status]}>{open.status}</Pill> }]} />
            <div className="rounded-[10px] border border-d-line bg-d-sunk p-3 text-[13px] leading-relaxed">
              <p className="mb-1 flex items-center gap-1.5 text-[11.5px] font-medium text-d-accent">
                <Sparkles className="h-3.5 w-3.5" /> TPA Desk drafted
              </p>
              {open.status === "Query raised"
                ? `Insurer asked for the indoor case papers and the latest CBC. Attached: case papers (14 pages), CBC dated today, treating doctor's note on why ${open.kind === "Enhancement" ? "the stay was extended" : "the procedure was needed"}.`
                : `Final bill ${inr(open.asked)} with itemised pharmacy, discharge summary and investigation reports. Room-rent within the policy limit, no non-payables billed.`}
            </div>
            <Checklist
              items={[
                { id: "a", label: "Discharge summary signed", done: true },
                { id: "b", label: "Itemised bill with pharmacy returns", done: open.kind === "Final" },
                { id: "c", label: "KYC and policy copy", done: true },
                { id: "d", label: "Investigation reports", done: open.status !== "Query raised" },
              ]}
              onToggle={(id) => toast(`Checklist item ${id.toUpperCase()} updated`)}
            />
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- OT schedule ---------------- */

function OtTab() {
  const desk = useDesk();
  const [cases, setCases] = React.useState(surgeries);
  const [open, setOpen] = React.useState<string | null>(null);
  const ots = ["OT 1", "OT 2", "OT 3", "Cath lab"];
  const toneOf: Record<Surgery["state"], Tone> = { Done: "ok", "In OT": "accent", Next: "warn", Planned: "neutral" };
  const rows: GanttRow[] = ots.map((ot) => {
    const list = cases.filter((c) => c.ot === ot);
    return { id: ot, title: ot, sub: `${list.length} cases · ${list.filter((c) => c.state === "Done").length} done`, bars: list.map((c) => ({ from: c.from - 8, to: c.to - 8, tone: toneOf[c.state], dashed: c.state === "Planned", label: c.proc })) };
  });
  const sel = cases.filter((c) => c.ot === open);
  const hrs = (h: number) => `${Math.floor(h) > 12 ? Math.floor(h) - 12 : Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Cases today" value={cases.length} hint={`${cases.filter((c) => c.state === "Done").length} done`} icon={Scissors} />
        <Stat label="In theatre now" value={cases.filter((c) => c.state === "In OT").length} icon={HeartPulse} tone="accent" />
        <Stat label="OT 1 delay" value="30 min" hint="implant set issue" icon={Clock} tone="warn" />
        <Stat label="Theatre use" value="78%" delta="+5%" hint="vs last week" icon={Activity} tone="ok" trend={[66, 70, 71, 73, 72, 75, 78]} />
      </div>
      <Panel live title="Theatre timeline" sub="8 AM to 9 PM. Click a theatre to manage its cases.">
        <Gantt
          rows={rows}
          days={13}
          labelWidth={170}
          ticks={[0, 2, 4, 6, 8, 10, 12].map((h) => ({ at: h, label: `${hrs(h + 8)}${h + 8 >= 12 ? " PM" : " AM"}` }))}
          today={{ at: 3.9, label: "Now" }}
          onRow={(r) => setOpen(r.id)}
        />
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Cases by speciality" sub="This month">
          <Donut center="312" sub="cases" segments={[{ label: "Ortho", value: 84, tone: "accent" }, { label: "General surgery", value: 92, tone: "info" }, { label: "Gynae", value: 71, tone: "warn" }, { label: "Cardiac", value: 46, tone: "late" }, { label: "Others", value: 19, tone: "neutral" }]} />
        </Panel>
        <Panel title="Theatre hours used" sub="Last 7 days">
          <Bars height={180} format={(v) => `${v}h`} data={["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Today"].map((d, i) => ({ label: d, value: [31, 34, 28, 9, 36, 33, 35][i], tone: i === 6 ? "accent" : "neutral" }))} />
        </Panel>
      </div>
      <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)} eyebrow="Theatre" title={open ?? ""} sub={`${sel.length} cases today`} footer={<Btn variant="solid" onClick={() => setOpen(null)}>Done</Btn>}>
        <ul className="space-y-2">
          {sel.map((c) => (
            <li key={c.id} className="rounded-[10px] border border-d-line p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[13.5px] font-semibold">{c.proc}</p>
                  <p className="text-[12px] text-d-mute">
                    {c.patient} · {c.surgeon} · {hrs(c.from)}–{hrs(c.to)}
                  </p>
                </div>
                <Pill tone={toneOf[c.state]}>{c.state}</Pill>
              </div>
              {c.state !== "Done" && (
                <div className="mt-2 flex gap-2">
                  <Btn
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      setCases((cur) => cur.map((x) => (x.id === c.id ? { ...x, state: c.state === "In OT" ? "Done" : "In OT" } : x)));
                      toast.success(`${c.proc}: ${c.state === "In OT" ? "done" : "started"}`);
                      desk.log(`${c.ot} ${c.proc} ${c.state === "In OT" ? "finished" : "started"}`);
                    }}
                  >
                    {c.state === "In OT" ? "Mark done" : "Start"}
                  </Btn>
                  <Btn
                    size="sm"
                    onClick={() => {
                      setCases((cur) => cur.map((x) => (x.id === c.id ? { ...x, from: x.from + 0.5, to: x.to + 0.5 } : x)));
                      toast(`${c.proc} pushed 30 min`, { description: `${c.surgeon} and the ward informed.` });
                      desk.log(`${c.ot} ${c.proc} pushed 30 min`, "warn");
                    }}
                  >
                    Push 30 min
                  </Btn>
                </div>
              )}
            </li>
          ))}
        </ul>
      </Sheet>
    </div>
  );
}

/* ---------------- Pharmacy ---------------- */

function PharmacyTab({ onDecide }: { onDecide: React.Dispatch<React.SetStateAction<number>> }) {
  const desk = useDesk();
  const [ordered, setOrdered] = React.useState<Set<string>>(new Set());
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Indents waiting" value={indents.length} hint="₹1.59 L" icon={ClipboardList} tone="warn" />
        <Stat label="IPD pharmacy today" value="₹4.8 L" delta="+9%" icon={IndianRupee} trend={[3.6, 3.9, 4.1, 4.4, 4.2, 4.5, 4.8]} />
        <Stat label="Ward returns pending" value="6" hint="for today's discharges" icon={FileText} />
        <Stat label="Items under 3 days" value={lowStock.filter((l) => l.tone === "late").length} icon={AlertTriangle} tone="late" />
      </div>
      <Panel icon={ClipboardList} title="Indents waiting on you" sub="Indent Checker compared each one to usage and stock">
        <ApprovalQueue
          items={indents.map((i) => ({ id: i.id, title: `${i.id} · ${i.ward}`, sub: `${i.items} · ${i.by}`, amount: inr(i.amount), meta: i.urgent ? "Urgent" : undefined, tone: i.urgent ? "late" : undefined }))}
          onDecide={(_, d) => onDecide((n) => Math.max(0, n + (d ? -1 : 1)))}
        />
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Running low" sub="Units left in the main store">
          <ul className="divide-y divide-d-line">
            {lowStock.map((l) => (
              <li key={l.label} className="flex items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium">{l.label}</p>
                  <p className="text-[11.5px] text-d-mute">
                    {l.value} left · {l.sub}
                  </p>
                </div>
                {ordered.has(l.label) ? (
                  <Pill tone="info">PO sent</Pill>
                ) : (
                  <Btn
                    size="sm"
                    variant={l.tone === "late" ? "solid" : "outline"}
                    onClick={() => {
                      setOrdered((s) => new Set(s).add(l.label));
                      toast.success(`PO sent for ${l.label}`, { description: "Apex Pharma, Nashik · delivery by 4 PM" });
                      desk.log(`PO raised: ${l.label}`);
                    }}
                  >
                    Order
                  </Btn>
                )}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Pharmacy sales by hour" sub="IPD issues vs OPD counter">
          <AreaChart
            labels={["8", "9", "10", "11", "12", "1", "2"].map((h) => `${h}:00`)}
            series={[
              { name: "IPD", data: [22, 48, 61, 74, 58, 66, 52], tone: "accent" },
              { name: "OPD counter", data: [8, 26, 41, 38, 33, 24, 29], tone: "info" },
            ]}
            format={(v) => `₹${v}k`}
            height={180}
          />
        </Panel>
      </div>
      <Panel icon={Stethoscope} title="Ask the copilot" sub="Questions the pharmacy manager asks every morning">
        <div className="flex flex-wrap gap-2">
          {["What's our ICU position?", "What needs my approval today?"].map((q) => (
            <Btn key={q} size="sm" variant="soft" icon={Sparkles} onClick={() => desk.openAsk(q)}>
              {q}
            </Btn>
          ))}
        </div>
      </Panel>
    </div>
  );
}
