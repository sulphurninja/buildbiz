"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Bot,
  CalendarClock,
  Check,
  Droplets,
  FileCheck2,
  FlaskConical,
  Gauge as GaugeIcon,
  HardHat,
  IndianRupee,
  Microscope,
  Plug,
  Send,
  Timer,
  Users,
  Wheat,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut, HeatGrid } from "../charts";
import { AgingBar, ApprovalQueue, Board, Countdown, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Shuddhi Testing Laboratory, Nagpur. Fictional NABL lab.
   TAT clocks are in hours left against what we promised the client.
   ============================================================ */

type Section = "Water" | "Food" | "Materials" | "Effluent";
type Stage = "Received" | "Prep" | "Testing" | "Review" | "Ready";
type Param = { name: string; method: string; state: "done" | "running" | "queued"; result?: string; flag?: boolean };
type Sample = { id: string; client: string; matrix: string; section: Section; stage: Stage; tat: number; left: number; nabl: boolean; priority?: boolean; amount: number; analyst: string; params: Param[] };

const STAGES: Stage[] = ["Received", "Prep", "Testing", "Review", "Ready"];
const sectionIcon = { Water: Droplets, Food: Wheat, Materials: HardHat, Effluent: FlaskConical };

const seedSamples: Sample[] = [
  { id: "SW-24871", client: "Sai Sparsh Housing Society", matrix: "Borewell water, IS 10500", section: "Water", stage: "Review", tat: 72, left: 5.5, nabl: true, amount: 3800, analyst: "Pallavi", params: [{ name: "pH", method: "IS 3025 P11", state: "done", result: "7.4" }, { name: "TDS", method: "IS 3025 P16", state: "done", result: "1,240 mg/L", flag: true }, { name: "Total hardness", method: "IS 3025 P21", state: "done", result: "410 mg/L", flag: true }, { name: "Nitrate", method: "APHA 4500", state: "done", result: "38 mg/L" }, { name: "Total coliform", method: "IS 15185", state: "done", result: "Present", flag: true }, { name: "E. coli", method: "IS 15185", state: "done", result: "Present", flag: true }] },
  { id: "SW-24880", client: "Shree Ganesh Aqua", matrix: "Packaged drinking water, IS 14543", section: "Water", stage: "Testing", tat: 96, left: 30, nabl: true, amount: 6500, analyst: "Pallavi", params: [{ name: "pH", method: "IS 3025 P11", state: "done", result: "7.1" }, { name: "TDS", method: "IS 3025 P16", state: "done", result: "86 mg/L" }, { name: "Bromate", method: "IC", state: "running" }, { name: "Yeast & mould", method: "IS 5403", state: "running" }, { name: "Pseudomonas", method: "IS 13428 Annex", state: "queued" }] },
  { id: "SW-24885", client: "NMC Ward 14 tanker point", matrix: "Tanker water", section: "Water", stage: "Prep", tat: 48, left: 31, nabl: true, amount: 2200, analyst: "Rohit", params: [{ name: "Residual chlorine", method: "IS 3025 P26", state: "done", result: "0.1 mg/L", flag: true }, { name: "Turbidity", method: "IS 3025 P10", state: "queued" }, { name: "Total coliform", method: "IS 15185", state: "queued" }] },
  { id: "SF-11402", client: "Saoji Spices Pvt Ltd", matrix: "Red chilli powder", section: "Food", stage: "Testing", tat: 72, left: 5, nabl: true, priority: true, amount: 5400, analyst: "Mrunal", params: [{ name: "Moisture", method: "IS 1797", state: "done", result: "9.2%" }, { name: "Sudan I–IV dyes", method: "LC-MS/MS", state: "running" }, { name: "Aflatoxin B1", method: "AOAC 991.31", state: "running" }, { name: "Total ash", method: "IS 1797", state: "done", result: "6.1%" }] },
  { id: "SF-11406", client: "Vidarbha Dairy Co-op", matrix: "Cow ghee", section: "Food", stage: "Testing", tat: 72, left: 22, nabl: true, amount: 4200, analyst: "Mrunal", params: [{ name: "RM value", method: "IS 3508", state: "done", result: "26.4" }, { name: "BR reading", method: "IS 3508", state: "done", result: "42.1" }, { name: "Vegetable fat (Baudouin)", method: "FSSAI manual", state: "running" }, { name: "FFA", method: "IS 3508", state: "queued" }] },
  { id: "SF-11410", client: "Annapurna Sweets, Sitabuldi", matrix: "Paneer", section: "Food", stage: "Received", tat: 72, left: 68, nabl: true, amount: 3600, analyst: "Mrunal", params: [{ name: "Fat on dry basis", method: "IS 10484", state: "queued" }, { name: "Starch", method: "FSSAI manual", state: "queued" }, { name: "Moisture", method: "IS 10484", state: "queued" }] },
  { id: "SF-11398", client: "Nagpur Orange Growers FPO", matrix: "Orange juice concentrate", section: "Food", stage: "Ready", tat: 120, left: 40, nabl: false, amount: 7200, analyst: "Mrunal", params: [{ name: "Brix", method: "Refractometer", state: "done", result: "65.2°" }, { name: "Pesticide residue (LC)", method: "QuEChERS", state: "done", result: "Below LOQ" }] },
  { id: "SM-30318", client: "Orange City Builders", matrix: "Concrete cubes M25, 28-day", section: "Materials", stage: "Testing", tat: 24, left: 3, nabl: true, amount: 1800, analyst: "Ganesh", params: [{ name: "Compressive strength (3 cubes)", method: "IS 516", state: "running" }] },
  { id: "SM-30321", client: "Kamptee Road Infra", matrix: "TMT bar Fe 550D, 16 mm", section: "Materials", stage: "Review", tat: 48, left: 14, nabl: true, amount: 2600, analyst: "Ganesh", params: [{ name: "Yield stress", method: "IS 1608", state: "done", result: "588 N/mm²" }, { name: "UTS / YS ratio", method: "IS 1786", state: "done", result: "1.12" }, { name: "Elongation", method: "IS 1608", state: "done", result: "17.4%" }, { name: "Bend / rebend", method: "IS 1599", state: "done", result: "Pass" }] },
  { id: "SM-30325", client: "Wardha Road Developers", matrix: "OPC 53 cement", section: "Materials", stage: "Prep", tat: 168, left: 150, nabl: true, amount: 4800, analyst: "Ganesh", params: [{ name: "Setting time", method: "IS 4031 P5", state: "queued" }, { name: "Compressive strength 3/7/28 d", method: "IS 4031 P6", state: "queued" }, { name: "Fineness", method: "IS 4031 P2", state: "done", result: "312 m²/kg" }] },
  { id: "SM-30327", client: "Orange City Builders", matrix: "Concrete cubes M30, 7-day", section: "Materials", stage: "Received", tat: 24, left: 20, nabl: true, amount: 1800, analyst: "Ganesh", params: [{ name: "Compressive strength (3 cubes)", method: "IS 516", state: "queued" }] },
  { id: "SE-07714", client: "Vidarbha Textiles, Butibori MIDC", matrix: "ETP outlet, MPCB consent", section: "Effluent", stage: "Testing", tat: 120, left: 26, nabl: true, amount: 8400, analyst: "Rohit", params: [{ name: "BOD 3-day", method: "IS 3025 P44", state: "running" }, { name: "COD", method: "IS 3025 P58", state: "done", result: "212 mg/L" }, { name: "TSS", method: "IS 3025 P17", state: "done", result: "64 mg/L" }, { name: "Colour", method: "APHA 2120", state: "done", result: "Pt-Co 180" }] },
  { id: "SE-07719", client: "Hingna Pharma Park ETP", matrix: "ETP inlet + outlet", section: "Effluent", stage: "Review", tat: 120, left: 18, nabl: true, amount: 9600, analyst: "Rohit", params: [{ name: "BOD 3-day", method: "IS 3025 P44", state: "done", result: "28 mg/L" }, { name: "COD", method: "IS 3025 P58", state: "done", result: "196 mg/L" }, { name: "Oil & grease", method: "IS 3025 P39", state: "done", result: "6 mg/L" }] },
  { id: "SW-24877", client: "Ramdaspeth Residency", matrix: "Overhead tank water", section: "Water", stage: "Ready", tat: 72, left: 12, nabl: true, amount: 2800, analyst: "Pallavi", params: [{ name: "pH", method: "IS 3025 P11", state: "done", result: "7.6" }, { name: "Total coliform", method: "IS 15185", state: "done", result: "Absent" }] },
];
// 14 cards here are the ones due in the next week, out of 64 samples in the lab

const stageTone: Record<Stage, Tone> = { Received: "neutral", Prep: "info", Testing: "accent", Review: "warn", Ready: "ok" };
function riskOf(s: Sample, minutes: number): Tone {
  if (s.stage === "Ready") return "ok";
  const left = s.left - minutes / 60;
  if (left <= 6) return "late";
  if (left / s.tat < 0.3) return "warn";
  return "ok";
}
function fmtLeft(h: number) {
  if (h <= 0) return "overdue";
  const d = Math.floor(h / 24);
  const hh = Math.floor(h % 24);
  const mm = Math.floor((h * 60) % 60);
  return d ? `${d}d ${hh}h` : `${hh}h ${String(mm).padStart(2, "0")}m`;
}

type Instrument = { name: string; id: string; section: Section | "All"; dueIn: number; agency: string; tests: number; status: "OK" | "Due soon" | "Booked" };
const instruments: Instrument[] = [
  { name: "UV-Vis spectrophotometer", id: "INS-04", section: "Water", dueIn: 6, agency: "Vidarbha Metrology Services", tests: 41, status: "Due soon" },
  { name: "Compression testing machine, 2000 kN", id: "INS-11", section: "Materials", dueIn: 19, agency: "Precise Calibration Labs, Pune", tests: 26, status: "Due soon" },
  { name: "LC-MS/MS", id: "INS-01", section: "Food", dueIn: 94, agency: "OEM service, Mumbai", tests: 12, status: "OK" },
  { name: "Universal testing machine, 1000 kN", id: "INS-12", section: "Materials", dueIn: 41, agency: "Precise Calibration Labs, Pune", tests: 9, status: "OK" },
  { name: "BOD incubator", id: "INS-08", section: "Effluent", dueIn: 12, agency: "Vidarbha Metrology Services", tests: 7, status: "Booked" },
  { name: "Analytical balance, 0.1 mg", id: "INS-02", section: "All", dueIn: 63, agency: "Vidarbha Metrology Services", tests: 58, status: "OK" },
  { name: "pH meter", id: "INS-05", section: "Water", dueIn: 28, agency: "In-house, buffer check daily", tests: 33, status: "OK" },
  { name: "Autoclave", id: "INS-09", section: "Water", dueIn: 150, agency: "OEM service", tests: 14, status: "OK" },
];

type Bill = { no: string; client: string; amount: number; days: number; samples: number };
const bills: Bill[] = [
  { no: "STL/2612/0418", client: "Orange City Builders", amount: 186400, days: 74, samples: 96 },
  { no: "STL/2612/0431", client: "Vidarbha Textiles", amount: 142000, days: 38, samples: 14 },
  { no: "STL/2612/0435", client: "Kamptee Road Infra", amount: 118600, days: 33, samples: 41 },
  { no: "STL/2612/0440", client: "Saoji Spices Pvt Ltd", amount: 96200, days: 27, samples: 18 },
  { no: "STL/2612/0444", client: "Hingna Pharma Park", amount: 192000, days: 21, samples: 20 },
  { no: "STL/2612/0402", client: "Wardha Road Developers", amount: 88400, days: 96, samples: 30 },
  { no: "STL/2612/0451", client: "Shree Ganesh Aqua", amount: 52000, days: 12, samples: 8 },
  { no: "STL/2612/0453", client: "Vidarbha Dairy Co-op", amount: 64400, days: 9, samples: 16 },
];
// ₹9.40 L outstanding · over 60 days ₹2.75 L (Orange City, Wardha Road)

const team: TeamMember[] = [
  { name: "Dr. Shrikant Wankhede", role: "Lab director, authorised signatory", status: "Busy", load: 88, focus: "6 reports waiting for signature; NABL surveillance in 34 days", tasks: [{ title: "Sign reports", due: "11:00" }, { title: "Call Sai Sparsh chairman", due: "now" }, { title: "Internal audit plan", due: "Fri" }], week: [1, 1, 1, 1, 1, 1], since: "2008" },
  { name: "Pallavi Thakre", role: "Microbiologist, water", status: "On floor", load: 90, focus: "Sai Sparsh E. coli confirmed; Ganesh Aqua yeast & mould plates", tasks: [{ title: "Read yeast & mould plates", due: "4:00" }, { title: "Media prep for Monday", due: "Sat" }], week: [1, 1, 1, 1, 0, 1], since: "2015" },
  { name: "Mrunal Kale", role: "Chemist, food", status: "On floor", load: 86, focus: "Saoji Sudan dye on LC-MS/MS, priority", tasks: [{ title: "Sudan dye run", due: "1:00" }, { title: "Ghee Baudouin test", due: "3:30" }], week: [1, 1, 1, 1, 1, 1], since: "2017" },
  { name: "Ganesh Bawane", role: "Materials engineer", status: "On floor", load: 74, focus: "28-day cubes for Orange City at 2 PM", tasks: [{ title: "Crush M25 cubes", due: "2:00" }, { title: "TMT report review", due: "12:00", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2016" },
  { name: "Rohit Meshram", role: "Environmental chemist", status: "On floor", load: 69, focus: "BOD bottles for Vidarbha Textiles", tasks: [{ title: "BOD day-3 reading", due: "Sat 10:00" }], week: [1, 1, 1, 1, 1, 0], since: "2020" },
  { name: "Sneha Gawande", role: "Quality manager", status: "Busy", load: 72, focus: "Calibration schedule and NABL documents", tasks: [{ title: "Book UV-Vis calibration", due: "today" }, { title: "PT scheme results upload", due: "Mon" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Amol Dhote", role: "Sample receipt & billing", status: "On floor", load: 64, focus: "11 samples logged this morning", tasks: [{ title: "Orange City dues call", due: "12:30" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
];

const agents: WorkforceAgent[] = [
  { name: "TAT Keeper", role: "Watches every sample's clock against the promise", icon: Timer, status: "Needs you", runsToday: 26, hoursSaved: 4, accuracy: 97, last: "1 min ago", skills: ["TAT", "Bench queues", "Priority"], schedule: "Every 10 minutes", inbox: [{ title: "Orange City M25 cubes: 3 hours left", detail: "CTM is free at 1:30. Ganesh can crush at 1:30 instead of 2." }], log: ["Saoji chilli moved to the top of the LC-MS/MS queue", "SW-24877 ready 12h early", "3 samples under 6 hours"] },
  { name: "Critical Caller", role: "Flags results outside limits and drafts the client call", icon: AlertTriangle, status: "Needs you", runsToday: 3, hoursSaved: 1.5, accuracy: 99, last: "22 min ago", skills: ["IS 10500 limits", "FSSAI limits", "Client contacts"], schedule: "On every result entered", inbox: [{ title: "Sai Sparsh borewell: E. coli present", detail: "Drinking-water limit is absent in 100 mL. Advise the society to stop drinking use and chlorinate." }], log: ["SW-24871 E. coli and coliform present", "NMC tanker chlorine 0.1 mg/L, below 0.2", "SW-24871 TDS 1,240, above 500 acceptable"] },
  { name: "Report Drafter", role: "Builds NABL-format reports from bench data for the signatory", icon: FileCheck2, status: "Running", runsToday: 14, hoursSaved: 6, accuracy: 96, last: "8 min ago", skills: ["ULR numbers", "Scope check", "Uncertainty"], schedule: "When a sample reaches review", log: ["6 reports waiting for Dr. Wankhede", "Marked orange juice brix as outside NABL scope", "Added uncertainty to TMT yield stress"] },
  { name: "Calibration Clerk", role: "Keeps instrument calibration and checks on time", icon: GaugeIcon, status: "Running", runsToday: 1, hoursSaved: 2, accuracy: 100, last: "9:00 AM", skills: ["Certificates", "Intermediate checks", "Agencies"], schedule: "Daily 9 AM", log: ["UV-Vis due in 6 days, 41 tests depend on it", "BOD incubator booked for 30 Dec", "CTM due in 19 days"] },
];

const integrations: Integration[] = [
  { name: "LIMS", category: "Lab", status: "Connected", detail: "Sample IDs, bench results, ULR numbers.", synced: "live", records: "64 open samples", mark: "L", color: "#0e7490" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Test invoices and receipts.", synced: "18 min ago", records: "2,140 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Clients", status: "Connected", detail: "Sample pickup, interim results, report PDFs.", synced: "just now", records: "1,320 chats", mark: "W", color: "#1f9d55" },
  { name: "LC-MS/MS software", category: "Instruments", status: "Syncing", detail: "Pulls peak tables into the sample file.", synced: "running", records: "12 runs today", mark: "MS", color: "#7c3aed" },
  { name: "Gmail", category: "Clients", status: "Connected", detail: "Test requests from builders and FBOs.", synced: "6 min ago", records: "780 threads", mark: "G", color: "#ea4335" },
  { name: "FSSAI FoSCoRIS", category: "Regulator", status: "Available", detail: "Upload food results for official samples.", synced: "—", records: "—", mark: "FS", color: "#4d7c0f" },
];

/* ============================================================
   Config
   ============================================================ */

const baseConfig: DeskConfig = {
  slug: "testing-lab",
  company: "Shuddhi Testing Laboratory",
  brand: "Shuddhi",
  city: "Nagpur",
  state: "MH",
  icon: Microscope,
  tagline: "NABL-accredited water, food and materials testing · 1,180 samples a month · 4 sections",
  owner: { name: "Dr. Shrikant Wankhede", first: "Shrikant", initials: "SW", role: "Lab director" },
  theme: {
    variant: "inbox",
    paper: "#f2f7f8",
    panel: "#ffffff",
    sunk: "#e8f0f2",
    ink: "#0f2a30",
    mute: "#5a7177",
    line: "#d8e6e9",
    accent: "#0e7490",
    accentInk: "#ffffff",
    soft: "#e0f2f6",
    ok: "#4d7c0f",
    warn: "#b7791f",
    late: "#c0392b",
    info: "#2563a8",
    heading: "sans",
  },
  brief:
    "One critical result needs a call before the report goes out: E. coli in Sai Sparsh's borewell. Three samples have under 6 hours on their clock, led by Orange City's 28-day cubes. Six reports are waiting for your signature, and the UV-Vis calibration runs out in 6 days.",
  pulse: [
    { label: "Samples in the lab", value: "64", delta: "+9", trend: [51, 55, 58, 60, 57, 55, 64], module: "tat" },
    { label: "On time, this month", value: "93%", delta: "+2%", trend: [88, 89, 91, 90, 92, 91, 93], tone: "ok", module: "tat" },
    { label: "Under 6 hours left", value: "3", delta: "+1", good: false, trend: [1, 2, 1, 3, 2, 2, 3], tone: "late", module: "tat" },
    { label: "Reports to sign", value: "6", trend: [4, 7, 5, 6, 8, 5, 6], tone: "warn", module: "reports" },
    { label: "Client dues", value: "₹9.4 L", delta: "-6%", good: true, trend: [11.2, 10.8, 10.4, 10.1, 9.9, 9.6, 9.4], module: "reports" },
  ],
  decisions: [
    { id: "t1", kind: "Risk", from: "Critical Caller", title: "Sai Sparsh borewell has E. coli: call the society first", context: "SW-24871: total coliform and E. coli present, TDS 1,240 mg/L. 180 flats drink this water after an RO in some homes only.", recommendation: "You call the chairman now, then the report goes with a note to stop drinking use and chlorinate. Offer a free retest after 72 hours.", impact: "180 flats", module: "tat", approveLabel: "I've called, release report" },
    { id: "t2", kind: "Approve", from: "Report Drafter", title: "Sign 6 reports waiting in review", context: "TMT bars (Kamptee Road), Hingna ETP, Sai Sparsh water and 3 more. All inside NABL scope, uncertainty added.", recommendation: "Sign the 5 routine ones now; open Sai Sparsh separately after the call.", module: "reports", approveLabel: "Sign 5" },
    { id: "t3", kind: "Risk", from: "Calibration Clerk", title: "UV-Vis calibration runs out in 6 days", context: "41 tests in the water section use it (nitrate, fluoride, iron). An expired certificate is a major finding in the NABL surveillance on 21 Jan.", recommendation: "Book Vidarbha Metrology for Monday morning, ₹6,800. Move nitrate tests to the morning before.", impact: "₹6,800", module: "calibration", approveLabel: "Book Monday" },
    { id: "t4", kind: "Money", from: "Amol Dhote", title: "Orange City Builders owes ₹1.86 L for 74 days", context: "96 cube samples on one invoice. Two more cube sets are on the bench today.", recommendation: "Release today's results, but hold the PDF until they pay half. Their engineer needs the 28-day result for the slab pour.", impact: "₹1.86 L", module: "reports", approveLabel: "Hold PDFs till 50%" },
    { id: "t5", kind: "Reply", from: "Saoji Spices", title: "\"Can the Sudan dye result come by tonight? Export container closes tomorrow.\"", context: "SF-11402 is already priority; LC-MS/MS run finishes around 1 PM.", recommendation: "Yes, with an interim result by 6 PM and the signed report tomorrow at 10. Priority charge ₹1,500 already applied.", module: "tat", approveLabel: "Promise 6 PM" },
    { id: "t6", kind: "People", from: "Pallavi Thakre", title: "Leave on Friday: micro bench will be uncovered", context: "Yeast & mould plates for Ganesh Aqua are read on Friday afternoon.", recommendation: "Approve; Rohit reads the plates (he is trained) and Pallavi reviews on Saturday.", module: "team", approveLabel: "Approve with cover" },
  ],
  agenda: [
    { at: 9.5, title: "Bench huddle", detail: "3 samples under 6 hours", tone: "late", module: "tat" },
    { at: 11, title: "Report signing", detail: "6 in review", count: 6, tone: "warn", module: "reports" },
    { at: 13.5, title: "Crush Orange City cubes", detail: "M25 28-day, due by 4 PM", tone: "accent", module: "tat" },
    { at: 15, title: "Calibration booking", detail: "UV-Vis, due in 6 days", tone: "info", module: "calibration" },
    { at: 18, title: "Saoji interim result", detail: "Sudan dyes, export container", tone: "accent", module: "tat" },
  ],
  activity: [
    { time: "10:18 AM", text: "Critical Caller: E. coli present in SW-24871 (Sai Sparsh)", tone: "late" },
    { time: "9:52 AM", text: "TMT bars for Kamptee Road passed all four tests", tone: "ok" },
    { time: "9:30 AM", text: "11 samples logged at receipt, 4 by courier", tone: "info" },
    { time: "9:05 AM", text: "Saoji chilli moved to the top of the LC-MS/MS queue", tone: "warn" },
    { time: "Yesterday", text: "Hingna Pharma Park paid ₹1.2 L by NEFT", tone: "ok" },
  ],
  asks: [
    { q: "Which samples are about to miss their TAT?", a: "Three have under 6 hours:\n• SM-30318 Orange City M25 cubes, 3 hours. The CTM is free at 1:30, so crush then.\n• SF-11402 Saoji chilli powder, 5 hours. Sudan dye run ends around 1 PM; send an interim by 6.\n• SW-24871 Sai Sparsh borewell, 5½ hours, but it only needs your signature after the call.\n\n93% of samples met their TAT this month, against a 95% target.", sources: ["TAT board", "LIMS"] },
    { q: "Is anything outside NABL scope?", a: "One open sample: SF-11398, the orange juice concentrate for the Orange Growers FPO. Brix by refractometer is not in our scope, so that report carries the non-NABL line and no ULR number. Everything else on the board is in scope.", sources: ["Scope schedule", "Report Drafter"] },
    { q: "Which instruments need calibration soon?", a: "Two in the next 3 weeks:\n• UV-Vis spectrophotometer (INS-04), 6 days. 41 water tests use it.\n• Compression testing machine (INS-11), 19 days. 26 cube and block tests.\n\nThe BOD incubator is already booked for 30 Dec. The NABL surveillance audit is on 21 Jan.", sources: ["Calibration register"] },
    { q: "Who owes us money?", a: "₹9.4 L across 8 invoices. ₹2.75 L is over 60 days: Orange City Builders ₹1.86 L (74 days) and Wardha Road Developers ₹88,400 (96 days). Hingna Pharma Park is the biggest current bill at ₹1.92 L, 21 days old, and they usually pay in 30.", sources: ["Tally"] },
    { q: "Draft the note for Sai Sparsh", a: "Draft (not sent):\n\n“Dear Chairman, our test of your borewell sample (SW-24871, collected 15 Dec) found coliform bacteria and E. coli, which must be absent in drinking water under IS 10500. TDS is 1,240 mg/L against 500 acceptable. Please stop using this water for drinking, chlorinate the sump and tank, and we will retest free of charge after 72 hours. Dr. Shrikant Wankhede, Shuddhi Testing Laboratory”", sources: ["SW-24871 results"] },
  ],
  run: {
    label: "Runs every 10 minutes during lab hours.",
    title: "TAT Keeper",
    steps: [
      { text: "Read 64 open samples from LIMS", result: "14 due in the next week" },
      { text: "Compare each clock with bench queues", result: "3 under 6 hours, 2 under 30% of TAT" },
      { text: "Check instruments those tests need", result: "CTM free at 1:30, LC-MS/MS busy till 1 PM" },
      { text: "Check results against limits", result: "1 critical: E. coli in SW-24871" },
      { text: "Draft bench moves and client notes", result: "2 moves, 2 client drafts" },
    ],
    outcome: "Crushing Orange City's cubes at 1:30 and an interim for Saoji at 6 PM keeps all three tight samples on time. Sai Sparsh needs your call before its report goes out.",
    actions: ["Move cube crushing to 1:30", "Send Saoji interim promise", "Open Sai Sparsh note"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

type Store = { samples: Sample[]; setSamples: React.Dispatch<React.SetStateAction<Sample[]>>; minutes: number };

/** Simulated lab clock: one lab minute every 4 seconds. */
function useLabMinutes() {
  const [m, setM] = React.useState(0);
  React.useEffect(() => {
    const id = window.setInterval(() => setM((x) => x + 1), 4000);
    return () => window.clearInterval(id);
  }, []);
  return m;
}

export default function TestingLabDesk() {
  const [samples, setSamples] = React.useState(seedSamples);
  const minutes = useLabMinutes();
  const store: Store = { samples, setSamples, minutes };
  const tight = samples.filter((s) => riskOf(s, minutes) === "late").length;

  const config: DeskConfig = {
    ...baseConfig,
    signature: {
      title: "TAT board",
      sub: "Samples due this week, by stage. Each clock runs against the turnaround we promised.",
      module: "tat",
      render: () => <TatBoard store={store} compact />,
    },
    homeExtras: () => <HomeExtras store={store} />,
  };

  const modules: DeskModule[] = [
    { id: "tat", group: "Lab", label: "TAT board", count: tight, title: "TAT board", blurb: "Every sample against its promised turnaround, stage by stage", icon: Timer, notes: ["Cards are samples. The bar shows how much of the promised TAT is used.", "Red means under 6 hours left. Drag a card or use its button to move it on.", "Click a card for parameters, results and the client actions."], render: () => <TatModule store={store} /> },
    { id: "reports", group: "Lab", label: "Reports & dues", count: samples.filter((s) => s.stage === "Review").length, title: "Reports & dues", blurb: "Reports waiting for signature and what clients owe", icon: FileCheck2, render: () => <ReportsModule store={store} /> },
    { id: "calibration", group: "Quality", label: "Calibration", count: instruments.filter((i) => i.status === "Due soon").length, title: "Instrument calibration", blurb: "Every instrument's certificate, what depends on it and the NABL audit", icon: GaugeIcon, render: () => <CalibrationModule /> },
    { id: "team", group: "Team", label: "People", title: "People", blurb: "Analysts, quality and receipt", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", group: "Team", label: "Agents", title: "Agents", blurb: "Four AI agents watching clocks, limits, reports and calibration", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", group: "Team", label: "Connections", title: "Connections", blurb: "LIMS, Tally, WhatsApp and instrument software", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: TAT board ---------------- */

function TatBoard({ store, compact }: { store: Store; compact?: boolean }) {
  const desk = useDesk();
  const [section, setSection] = React.useState<"All" | Section>("All");
  const [open, setOpen] = React.useState<string | null>(null);
  const shown = store.samples.filter((s) => section === "All" || s.section === section).sort((a, b) => a.left - b.left);
  function move(id: string, stage: Stage) {
    store.setSamples((cur) => cur.map((s) => (s.id === id ? { ...s, stage, params: stage === "Ready" ? s.params.map((p) => ({ ...p, state: "done" as const })) : s.params } : s)));
    desk.log(`${id} moved to ${stage}`, stage === "Ready" ? "ok" : "info");
  }
  return (
    <div>
      <div className="mb-3">
        <Segmented size="sm" options={["All", "Water", "Food", "Materials", "Effluent"] as const} value={section} onChange={setSection} />
      </div>
      <Board
        columns={STAGES.map((s) => ({ id: s, label: s, tone: stageTone[s] }))}
        items={shown}
        itemKey={(s) => s.id}
        getColumn={(s) => s.stage}
        minColumnWidth={compact ? 190 : 220}
        onMove={(id, col) => move(id, col as Stage)}
        renderCard={(s) => {
          const left = Math.max(0, s.left - store.minutes / 60);
          const risk = riskOf(s, store.minutes);
          const Icon = sectionIcon[s.section];
          const done = s.params.filter((p) => p.state === "done").length;
          const next = STAGES[STAGES.indexOf(s.stage) + 1];
          return (
            <button type="button" onClick={() => setOpen(s.id)} className="block w-full text-left">
              <div className="flex items-center gap-1.5 pr-4">
                <Icon className="h-3.5 w-3.5 text-d-mute" />
                <span className="font-mono text-[11px] text-d-mute">{s.id}</span>
                {s.priority && <Zap className="h-3 w-3 text-d-warn" />}
                {s.params.some((p) => p.flag) && <AlertTriangle className="h-3 w-3 text-d-late" />}
              </div>
              <p className="mt-1 text-[13px] font-semibold leading-snug">{s.matrix}</p>
              <p className="truncate text-[11.5px] text-d-mute">{s.client}</p>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="tnum font-mono text-[15px] font-semibold" style={{ color: `var(--d-${risk})` }}>
                  {s.stage === "Ready" ? "ready" : fmtLeft(left)}
                </span>
                <span className="font-mono text-[10.5px] text-d-mute">{done}/{s.params.length} · TAT {s.tat}h</span>
              </div>
              <Meter className="mt-1.5" height={4} value={s.stage === "Ready" ? s.tat : s.tat - left} max={s.tat} tone={risk} />
              {!compact && next && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => { e.stopPropagation(); move(s.id, next); toast.success(`${s.id} → ${next}`); }}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); move(s.id, next); } }}
                  className="mt-2 inline-flex h-7 items-center rounded-full border border-d-line px-2.5 text-[11.5px] font-medium hover:bg-d-sunk"
                >
                  Move to {next}
                </span>
              )}
            </button>
          );
        }}
      />
      <SampleSheet store={store} id={open} onClose={() => setOpen(null)} />
    </div>
  );
}

function SampleSheet({ store, id, onClose }: { store: Store; id: string | null; onClose: () => void }) {
  const desk = useDesk();
  const s = store.samples.find((x) => x.id === id) ?? null;
  const next = s ? STAGES[STAGES.indexOf(s.stage) + 1] : undefined;
  return (
    <Sheet
      open={!!s}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={s ? `${s.id} · ${s.section} · ${s.nabl ? "NABL scope" : "outside NABL scope"}` : ""}
      title={s?.matrix ?? ""}
      sub={s ? `${s.client} · analyst ${s.analyst} · ${inr(s.amount)}` : ""}
      width={520}
      footer={
        <>
          <Btn icon={Send} onClick={() => { toast.success("Interim result sent", { description: `${s?.client} on WhatsApp, marked “not a final report”` }); desk.log(`Interim sent for ${s?.id}`); }}>
            Send interim
          </Btn>
          <Btn
            variant="solid"
            disabled={!next}
            onClick={() => {
              if (!s || !next) return;
              store.setSamples((cur) => cur.map((x) => (x.id === s.id ? { ...x, stage: next, params: next === "Ready" ? x.params.map((p) => ({ ...p, state: "done" as const })) : x.params } : x)));
              toast.success(`${s.id} → ${next}`);
              desk.log(`${s.id} moved to ${next}`, "info");
            }}
          >
            {next ? `Move to ${next}` : "Report ready"}
          </Btn>
        </>
      }
    >
      {s && (
        <div className="space-y-5">
          <div className="flex items-center justify-between rounded-[14px] bg-d-sunk p-4">
            <div>
              <p className="text-[12px] text-d-mute">Time left on the promise</p>
              <Countdown inHours={Math.max(0, s.left - store.minutes / 60)} />
            </div>
            <Pill tone={riskOf(s, store.minutes)}>{s.stage}</Pill>
          </div>
          <ul className="space-y-1.5">
            {s.params.map((p) => (
              <li key={p.name} className="flex items-center gap-3 rounded-[10px] border border-d-line px-3 py-2">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: p.state === "done" ? (p.flag ? "var(--d-late)" : "var(--d-ok)") : p.state === "running" ? "var(--d-accent)" : "var(--d-line)" }} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium">{p.name}</p>
                  <p className="text-[11px] text-d-mute">{p.method}</p>
                </div>
                <span className="font-mono text-[12px]" style={{ color: p.flag ? "var(--d-late)" : undefined }}>
                  {p.result ?? p.state}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            {!s.priority && (
              <Btn size="sm" variant="soft" icon={Zap} onClick={() => { store.setSamples((cur) => cur.map((x) => (x.id === s.id ? { ...x, priority: true } : x))); toast.success("Moved to the top of every bench queue", { description: "₹1,500 priority charge added" }); desk.log(`${s.id} made priority`, "warn"); }}>
                Make priority
              </Btn>
            )}
            {s.params.some((p) => p.flag) && (
              <Btn size="sm" variant="danger" icon={AlertTriangle} onClick={() => { toast("Calling client contact", { description: s.client }); desk.log(`Critical result call to ${s.client}`, "late"); }}>
                Call about flagged result
              </Btn>
            )}
          </div>
        </div>
      )}
    </Sheet>
  );
}

function HomeExtras({ store }: { store: Store }) {
  const desk = useDesk();
  const sections: Section[] = ["Water", "Food", "Materials", "Effluent"];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel icon={GaugeIcon} title="Calibration due" sub="Next 30 days" action={<Btn size="sm" onClick={() => desk.goTab("calibration")}>All instruments</Btn>}>
        <ul className="space-y-2.5">
          {instruments.filter((i) => i.dueIn <= 30).sort((a, b) => a.dueIn - b.dueIn).map((i) => (
            <li key={i.id} className="flex items-center gap-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium">{i.name}</span>
                <span className="block text-[11.5px] text-d-mute">{i.tests} tests depend on it</span>
              </span>
              <Pill tone={i.status === "Booked" ? "info" : i.dueIn <= 7 ? "late" : i.dueIn <= 20 ? "warn" : "ok"} mono>{i.dueIn}d</Pill>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel icon={FlaskConical} title="Open samples by section" sub="On this week's board">
        <Bars height={150} data={sections.map((s) => ({ label: s, value: store.samples.filter((x) => x.section === s && x.stage !== "Ready").length, tone: s === "Water" ? "accent" : s === "Food" ? "warn" : s === "Materials" ? "info" : "ok" }))} />
      </Panel>
    </div>
  );
}

/* ---------------- 01 TAT module ---------------- */

function TatModule({ store }: { store: Store }) {
  const received = useDrift(11, 0.25, 5000);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="On time, this month" value="93%" delta="+2%" hint="target 95%" icon={Timer} tone="ok" trend={[88, 89, 91, 90, 92, 91, 93]} />
        <Stat label="Under 6 hours" value={store.samples.filter((s) => riskOf(s, store.minutes) === "late").length} icon={AlertTriangle} tone="late" />
        <Stat label="Received today" value={Math.round(received)} hint="4 by courier" icon={FlaskConical} />
        <Stat label="Results outside limits" value={store.samples.filter((s) => s.params.some((p) => p.flag)).length} hint="client call before report" icon={Microscope} tone="warn" />
      </div>
      <Panel live title="TAT board" sub="Sorted by time left within each stage">
        <TatBoard store={store} />
      </Panel>
      <Panel title="Bench load by hour" sub="Tests running on each bench today">
        <HeatGrid
          rows={["Water micro", "Water chem", "Food chem", "LC-MS/MS", "CTM / UTM", "Effluent"]}
          cols={["9", "10", "11", "12", "1", "2", "3", "4", "5"]}
          values={[
            [4, 6, 6, 5, 3, 4, 5, 6, 2],
            [5, 7, 8, 6, 4, 6, 7, 5, 3],
            [3, 5, 6, 6, 2, 5, 6, 4, 2],
            [1, 2, 2, 2, 1, 2, 2, 2, 1],
            [2, 3, 1, 2, 0, 6, 4, 3, 1],
            [2, 3, 3, 2, 1, 2, 3, 2, 1],
          ]}
          onCell={(r, c) => toast(`Bench load at ${["9", "10", "11", "12", "1", "2", "3", "4", "5"][c]}:00`, { description: `${["Water micro", "Water chem", "Food chem", "LC-MS/MS", "CTM / UTM", "Effluent"][r]}` })}
        />
      </Panel>
    </div>
  );
}

/* ---------------- 02 Reports & dues ---------------- */

function ReportsModule({ store }: { store: Store }) {
  const desk = useDesk();
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  const review = store.samples.filter((s) => s.stage === "Review");
  const total = bills.reduce((a, b) => a + b.amount, 0);
  const bucket = (d: number) => (d <= 30 ? "0-30 days" : d <= 60 ? "31-60 days" : d <= 90 ? "61-90 days" : "90+ days");
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Reports to sign" value={6} hint={`${review.length} on this week's board`} icon={FileCheck2} tone="warn" />
        <Stat label="Reports issued, Dec" value="742" delta="+8%" icon={Check} tone="ok" />
        <Stat label="Outstanding" value={inr(total, { compact: true })} icon={IndianRupee} />
        <Stat label="Over 60 days" value={inr(bills.filter((b) => b.days > 60).reduce((a, b) => a + b.amount, 0), { compact: true })} icon={AlertTriangle} tone="late" />
      </div>
      <Panel icon={FileCheck2} title="Waiting for the authorised signatory" sub="Drafted in NABL format with ULR numbers and uncertainty">
        <ApprovalQueue
          approveLabel="Sign"
          items={[
            ...review.map((s) => ({ id: s.id, title: `${s.id} · ${s.matrix}`, sub: `${s.client} · ${s.params.length} parameters${s.params.some((p) => p.flag) ? " · has a result outside limits" : ""}`, amount: inr(s.amount), tone: (s.params.some((p) => p.flag) ? "late" : "neutral") as Tone })),
            { id: "SW-24862", title: "SW-24862 · RO permeate", sub: "Trimurti Nagar Clinic · 8 parameters", amount: inr(3200) },
            { id: "SM-30309", title: "SM-30309 · Fly ash bricks", sub: "Koradi Bricks · 3 parameters", amount: inr(2400) },
            { id: "SF-11391", title: "SF-11391 · Turmeric powder", sub: "Saoji Spices · 5 parameters", amount: inr(4800) },
          ]}
          onDecide={(id, d) => d && desk.log(`Report ${id} ${d === "approved" ? "signed and sent" : "held"}`, d === "approved" ? "ok" : "warn")}
        />
      </Panel>
      <Panel title="Ageing" sub="From Tally">
        <AgingBar buckets={["0-30 days", "31-60 days", "61-90 days", "90+ days"].map((label, i) => ({ label, value: bills.filter((b) => bucket(b.days) === label).reduce((a, b) => a + b.amount, 0), tone: (["ok", "info", "warn", "late"] as const)[i] }))} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <Panel title="Client invoices" sub="Select to send reminders">
        <DataTable
          rows={bills}
          rowKey={(b) => b.no}
          search={(b) => `${b.no} ${b.client}`}
          searchPlaceholder="Search client"
          bulk={[{ label: "Send reminders", run: (k) => { setSent((s) => new Set([...s, ...k])); toast.success(`${k.length} reminders sent`); desk.log(`${k.length} lab dues reminders sent`); } }]}
          columns={[
            { key: "no", label: "Invoice", render: (b) => <span className="font-mono text-[12px]">{b.no}</span> },
            { key: "c", label: "Client", render: (b) => <span className="font-medium">{b.client}</span>, sort: (b) => b.client },
            { key: "s", label: "Samples", align: "right", render: (b) => b.samples, wide: true },
            { key: "a", label: "Amount", align: "right", render: (b) => <span className="tnum font-mono">{inr(b.amount)}</span>, sort: (b) => b.amount },
            { key: "d", label: "Days", align: "right", render: (b) => <span className="tnum font-mono" style={{ color: b.days > 60 ? "var(--d-late)" : undefined }}>{b.days}</span>, sort: (b) => b.days },
            { key: "x", label: "", render: (b) => (sent.has(b.no) ? <Pill tone="info">Reminded</Pill> : null) },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- 03 Calibration ---------------- */

function CalibrationModule() {
  const desk = useDesk();
  const [list, setList] = React.useState(instruments);
  const [open, setOpen] = React.useState<Instrument | null>(null);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Instruments" value={list.length} hint="on the calibration register" icon={GaugeIcon} />
        <Stat label="Due in 30 days" value={list.filter((i) => i.dueIn <= 30 && i.status !== "Booked").length} icon={CalendarClock} tone="warn" />
        <Stat label="NABL surveillance" value={<Countdown compact inHours={34 * 24} />} hint="21 Jan" icon={FileCheck2} tone="accent" />
        <Stat label="PT schemes passed" value="11 / 12" hint="z-score within ±2" icon={Check} tone="ok" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Calibration register" sub="Click an instrument to book or record a check">
          <DataTable
            rows={list}
            rowKey={(i) => i.id}
            onRow={setOpen}
            filter={{ get: (i) => i.status, options: ["Due soon", "Booked", "OK"] }}
            columns={[
              { key: "n", label: "Instrument", render: (i) => <span className="font-medium">{i.name}</span>, sort: (i) => i.name },
              { key: "s", label: "Section", render: (i) => <span className="text-d-mute">{i.section}</span>, wide: true },
              { key: "t", label: "Tests", align: "right", render: (i) => i.tests, sort: (i) => i.tests },
              { key: "d", label: "Due in", render: (i) => <div className="flex min-w-[110px] items-center gap-2"><Meter value={Math.min(i.dueIn, 90)} max={90} tone={i.dueIn <= 7 ? "late" : i.dueIn <= 20 ? "warn" : "ok"} /><span className="font-mono text-[11px]">{i.dueIn}d</span></div>, sort: (i) => i.dueIn },
              { key: "st", label: "", render: (i) => <Pill tone={i.status === "OK" ? "ok" : i.status === "Booked" ? "info" : "warn"}>{i.status}</Pill> },
            ]}
          />
        </Panel>
        <Panel title="Tests by section, this month" sub="1,180 samples, 4,260 tests">
          <Donut center="4,260" sub="tests" segments={[{ label: "Water", value: 1720, tone: "accent" }, { label: "Food", value: 1140, tone: "warn" }, { label: "Materials", value: 940, tone: "info" }, { label: "Effluent", value: 460, tone: "ok" }]} />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.id} · ${open.section}` : ""}
        title={open?.name ?? ""}
        sub={open ? `Calibrated by ${open.agency}` : ""}
        footer={
          <>
            <Btn icon={Check} onClick={() => { toast.success("Intermediate check recorded", { description: "Within tolerance, logged for NABL" }); desk.log(`Intermediate check on ${open?.name}`); }}>
              Record check
            </Btn>
            <Btn
              variant="solid"
              icon={CalendarClock}
              disabled={open?.status === "Booked"}
              onClick={() => {
                if (!open) return;
                setList((cur) => cur.map((i) => (i.id === open.id ? { ...i, status: "Booked" } : i)));
                toast.success("Calibration booked", { description: `${open.agency}, Monday 10 AM` });
                desk.log(`Calibration booked: ${open.name}`, "ok");
                setOpen(null);
              }}
            >
              Book calibration
            </Btn>
          </>
        }
      >
        {open && <KV items={[{ k: "Due in", v: `${open.dueIn} days` }, { k: "Tests that depend on it", v: open.tests }, { k: "Agency", v: open.agency }, { k: "Status", v: open.status }]} />}
      </Sheet>
    </div>
  );
}
