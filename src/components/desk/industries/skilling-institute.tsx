"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  BadgeCheck,
  Bot,
  Briefcase,
  CalendarRange,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Fingerprint,
  GraduationCap,
  IndianRupee,
  MessageCircle,
  Phone,
  Plug,
  Send,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Donut, HBars } from "../charts";
import { AgingBar, Checklist, DataTable, Gantt, type GanttRow } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Kaushal Path Academy, Bhubaneswar. Fictional skilling
   institute running central and state scheme batches in 3 centres.
   ============================================================ */

const STAGES = ["Enquiry", "Counselled", "Enrolled", "In training", "Assessed", "Certified", "Placed", "Retained 3 mo"] as const;
type Stage = (typeof STAGES)[number];

type Person = { id: string; name: string; from: string; course: string; stage: Stage; phone: string; note: string; days: number };
const seedPeople: Person[] = [
  { id: "E-4418", name: "Sasmita Behera", from: "Jajpur", course: "Sewing Machine Operator", stage: "Enquiry", phone: "70080 21194", note: "Came through the gram panchayat camp; asks if hostel is free.", days: 2 },
  { id: "E-4421", name: "Rakesh Nayak", from: "Khurda", course: "Assistant Electrician", stage: "Enquiry", phone: "93370 41286", note: "ITI dropout, wants a job within 4 months.", days: 1 },
  { id: "E-4402", name: "Pinky Sahoo", from: "Cuttack", course: "General Duty Assistant", stage: "Counselled", phone: "78940 66120", note: "Parents agreed; Aadhaar–bank seeding pending.", days: 5 },
  { id: "E-4397", name: "Amit Kumar Das", from: "Puri", course: "Solar PV Installer", stage: "Counselled", phone: "96680 10453", note: "Class 12 pass. Waiting for the next solar batch in Jan.", days: 7 },
  { id: "E-4380", name: "Laxmipriya Swain", from: "Dhenkanal", course: "Data Entry Operator", stage: "Enrolled", phone: "89170 23310", note: "Documents verified; batch DEO-B14 starts 2 Jan.", days: 4 },
  { id: "T-2291", name: "Bikash Pradhan", from: "Ganjam", course: "Solar PV Installer", stage: "In training", phone: "63700 81922", note: "SPV-B03. Attendance 74%, below the 80% needed to sit the assessment.", days: 52 },
  { id: "T-2307", name: "Rashmita Mallick", from: "Kendrapara", course: "Sewing Machine Operator", stage: "In training", phone: "70771 30488", note: "SMO-B15. Top of the batch on the speed test.", days: 40 },
  { id: "T-2188", name: "Sudhir Jena", from: "Khurda", course: "General Duty Assistant", stage: "Assessed", phone: "90400 55217", note: "GDA-B06. Assessed 9 Dec; result due from the assessment agency.", days: 9 },
  { id: "T-2154", name: "Mamata Rout", from: "Cuttack", course: "Sewing Machine Operator", stage: "Certified", phone: "77350 19064", note: "SMO-B14 certified. Open to Kalinga Garments; not to Tiruppur.", days: 18 },
  { id: "T-2160", name: "Satyajit Barik", from: "Balasore", course: "Sewing Machine Operator", stage: "Certified", phone: "80180 77241", note: "SMO-B14 certified. Willing to move to Tiruppur with hostel.", days: 18 },
  { id: "T-2102", name: "Priyanka Nayak", from: "Bhubaneswar", course: "General Duty Assistant", stage: "Placed", phone: "93480 66103", note: "Sparsh Hospital, Patia, ₹12,500. Day 41 of 90 for retention.", days: 41 },
  { id: "T-2049", name: "Deepak Majhi", from: "Koraput", course: "Warehouse Packer", stage: "Placed", phone: "70081 41239", note: "Odisha Logistics Park, Jatni. Missed 4 days; call before day 60.", days: 57 },
  { id: "T-1988", name: "Smrutirekha Das", from: "Cuttack", course: "Retail Sales Associate", stage: "Retained 3 mo", phone: "98612 30775", note: "Utkal Mart, 3 months done. Salary slips uploaded for tranche 3.", days: 96 },
];

const seedCounts: Record<Stage, number> = { Enquiry: 128, Counselled: 74, Enrolled: 46, "In training": 210, Assessed: 28, Certified: 64, Placed: 92, "Retained 3 mo": 58 };
const stageTone: Record<Stage, Tone> = { Enquiry: "neutral", Counselled: "info", Enrolled: "info", "In training": "accent", Assessed: "warn", Certified: "warn", Placed: "ok", "Retained 3 mo": "ok" };
const stageMoney: Partial<Record<Stage, string>> = { Enrolled: "Tranche 1 on batch start", Certified: "Tranche 2 on certificate", "Retained 3 mo": "Tranche 3 on 3-month salary proof" };

type Batch = { id: string; course: string; centre: string; trainees: number; day: number; length: number; attendance: number; below80: number; assessment: number; trainer: string };
const batches: Batch[] = [
  { id: "SPV-B03", course: "Solar PV Installer", centre: "Patia", trainees: 30, day: 52, length: 60, attendance: 81, below80: 6, assessment: 2, trainer: "Manas Ranjan Sethi" },
  { id: "AE-B10", course: "Assistant Electrician", centre: "Khurda", trainees: 30, day: 8, length: 90, attendance: 94, below80: 0, assessment: 84, trainer: "Gopal Krushna Panda" },
  { id: "SMO-B15", course: "Sewing Machine Operator", centre: "Cuttack", trainees: 35, day: 40, length: 60, attendance: 88, below80: 2, assessment: 22, trainer: "Sabita Mohanty" },
  { id: "GDA-B07", course: "General Duty Assistant", centre: "Patia", trainees: 30, day: 75, length: 120, attendance: 91, below80: 1, assessment: 47, trainer: "Sister Ranjita Kar" },
  { id: "DEO-B13", course: "Data Entry Operator", centre: "Cuttack", trainees: 30, day: 21, length: 60, attendance: 85, below80: 3, assessment: 41, trainer: "Ashutosh Mishra" },
  { id: "RSA-B12", course: "Retail Sales Associate", centre: "Khurda", trainees: 30, day: 33, length: 45, attendance: 90, below80: 1, assessment: 14, trainer: "Lipsa Patnaik" },
  { id: "WHP-B06", course: "Warehouse Packer", centre: "Khurda", trainees: 25, day: 12, length: 30, attendance: 76, below80: 9, assessment: 20, trainer: "Gopal Krushna Panda" },
];
// 7 batches · 210 trainees in training

type Claim = { id: string; batch: string; tranche: "T1" | "T2" | "T3"; amount: number; status: "Submitted" | "Under review" | "Query raised"; days: number; query?: string };
const claims: Claim[] = [
  { id: "CL-0911", batch: "SMO-B14", tranche: "T2", amount: 480000, status: "Query raised", days: 46, query: "Attendance below 70% for 4 trainees in week 3" },
  { id: "CL-0904", batch: "AE-B09", tranche: "T3", amount: 360000, status: "Under review", days: 38 },
  { id: "CL-0926", batch: "GDA-B06", tranche: "T2", amount: 540000, status: "Submitted", days: 12 },
  { id: "CL-0889", batch: "DEO-B12", tranche: "T2", amount: 420000, status: "Query raised", days: 61, query: "Geo-tagged class photos missing for 6 days" },
  { id: "CL-0918", batch: "SPV-B03", tranche: "T1", amount: 610000, status: "Under review", days: 22 },
  { id: "CL-0930", batch: "WHP-B05", tranche: "T3", amount: 290000, status: "Submitted", days: 9 },
  { id: "CL-0872", batch: "RSA-B10", tranche: "T3", amount: 330000, status: "Under review", days: 74 },
  { id: "CL-0851", batch: "SMO-B13", tranche: "T3", amount: 410000, status: "Query raised", days: 95, query: "Salary slips missing for 3 placed candidates" },
  { id: "CL-0934", batch: "AE-B10", tranche: "T1", amount: 420000, status: "Submitted", days: 5 },
];
// ₹38.6 L pending · ₹13.1 L on queries (3 claims) · ₹11.6 L over 60 days

type Employer = { name: string; role: string; where: string; openings: number; pay: string; sent: number; joined: number; retained: number };
const employers: Employer[] = [
  { name: "Kalinga Garments", role: "Sewing operator", where: "Khurda", openings: 40, pay: "₹11,200 + PF/ESI", sent: 0, joined: 0, retained: 0 },
  { name: "Tiruppur Knitwear Cluster", role: "Sewing operator", where: "Tamil Nadu, with hostel", openings: 30, pay: "₹13,500 + hostel", sent: 12, joined: 9, retained: 6 },
  { name: "Sparsh Hospital", role: "General duty assistant", where: "Patia", openings: 12, pay: "₹12,500", sent: 9, joined: 6, retained: 4 },
  { name: "SunGrid Solar EPC", role: "Solar installer", where: "Bhubaneswar + sites", openings: 15, pay: "₹14,000 + site allowance", sent: 0, joined: 0, retained: 0 },
  { name: "Utkal Mart Retail", role: "Sales associate", where: "Bhubaneswar, Cuttack", openings: 20, pay: "₹10,800 + incentive", sent: 18, joined: 14, retained: 9 },
  { name: "Odisha Logistics Park", role: "Packer", where: "Jatni", openings: 25, pay: "₹11,000", sent: 22, joined: 19, retained: 11 },
  { name: "Shree Jagannath Electricals", role: "Assistant electrician", where: "Bhubaneswar", openings: 8, pay: "₹12,000", sent: 6, joined: 5, retained: 4 },
];

const team: TeamMember[] = [
  { name: "Subhashree Mohapatra", role: "Founder & centre head", status: "Busy", load: 91, focus: "Claim queries worth ₹13.1 L and the Kalinga Garments tie-up", tasks: [{ title: "Reply to 3 claim queries", due: "1:00" }, { title: "Kalinga Garments HR call", due: "3:00" }, { title: "District skill committee", due: "Fri" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Manas Ranjan Sethi", role: "Trainer, solar", status: "On floor", load: 84, focus: "SPV-B03 assessment on Friday, 6 trainees under 80%", tasks: [{ title: "Extra practical for 6 trainees", due: "Wed" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
  { name: "Sabita Mohanty", role: "Trainer, sewing", status: "On floor", load: 80, focus: "SMO-B15 speed tests", tasks: [{ title: "Speed test round 2", due: "Thu" }], week: [1, 1, 1, 1, 1, 0], since: "2020" },
  { name: "Gopal Krushna Panda", role: "Trainer, electrical & warehouse", status: "Busy", load: 95, focus: "Two batches at Khurda; WHP-B06 attendance 76%", tasks: [{ title: "Home visits, 9 WHP trainees", due: "Sat" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Itishree Rath", role: "Mobiliser & counsellor", status: "In field", load: 76, focus: "Panchayat camp at Jajpur, 41 enquiries", tasks: [{ title: "Call back 18 enquiries", due: "today" }, { title: "Parent meeting, Khurda", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2022" },
  { name: "Bibhuti Bhusan Nanda", role: "MIS & claims", status: "On floor", load: 88, focus: "Geo-tagged photos and salary slips for claim queries", tasks: [{ title: "Upload DEO-B12 photos", due: "12:00" }, { title: "Collect 3 salary slips", due: "Thu" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
  { name: "Ankita Pattnaik", role: "Placement officer", status: "In field", load: 82, focus: "64 certified, 2 employers with 55 openings", tasks: [{ title: "Interview day at Kalinga Garments", due: "Mon" }, { title: "Day-60 calls for placed candidates", due: "today" }], week: [1, 1, 1, 1, 0, 1], since: "2022" },
];

const agents: WorkforceAgent[] = [
  { name: "Enquiry Follow-up", role: "Calls back every enquiry and books counselling", icon: Phone, status: "Running", runsToday: 34, hoursSaved: 6, accuracy: 88, last: "just now", skills: ["WhatsApp", "IVR call-back", "Odia & Hindi"], schedule: "Within 1 hour of every enquiry", log: ["41 Jajpur camp enquiries logged", "12 counselling slots booked for Thursday", "9 asked about hostel; sent the hostel note"] },
  { name: "Attendance Guard", role: "Reads biometric punches and warns before a trainee drops below 80%", icon: Fingerprint, status: "Needs you", runsToday: 7, hoursSaved: 3, accuracy: 97, last: "15 min ago", skills: ["Biometric", "Geo-tagged photos", "Parent SMS"], schedule: "After every session", inbox: [{ title: "6 SPV-B03 trainees can't sit Friday's assessment", detail: "All between 72% and 79%. Two extra practical days bring 5 of them over 80%." }], log: ["WHP-B06 at 76% average, 9 trainees below 80%", "Geo-tagged photos uploaded for 7 batches", "Bikash Pradhan at 74%, parents told"] },
  { name: "Claim Clerk", role: "Prepares tranche claims and answers portal queries", icon: FileText, status: "Needs you", runsToday: 3, hoursSaved: 7, accuracy: 93, last: "1 h ago", skills: ["Scheme portal", "Evidence packs", "Tranches"], schedule: "Daily 10 AM", inbox: [{ title: "3 queries, ₹13.1 L", detail: "Replies drafted with evidence for DEO-B12 and SMO-B14; SMO-B13 still needs 3 salary slips." }], log: ["CL-0934 submitted for AE-B10, ₹4.2 L", "Evidence pack ready for DEO-B12", "Chased 3 salary slips for SMO-B13"] },
  { name: "Placement Matcher", role: "Matches certified candidates to openings and tracks 90-day retention", icon: Briefcase, status: "Running", runsToday: 5, hoursSaved: 4, accuracy: 90, last: "40 min ago", skills: ["Openings", "Preferences", "Retention calls"], schedule: "On every new opening", log: ["28 sewing candidates fit Kalinga Garments", "Deepak Majhi missed 4 days; call before day 60", "Utkal Mart: 9 of 14 still working at 3 months"] },
];

const integrations: Integration[] = [
  { name: "Scheme portal", category: "Claims", status: "Syncing", detail: "Batches, trainee records and tranche claims.", synced: "uploading", records: "1,860 trainees", mark: "SP", color: "#0f766e" },
  { name: "Aadhaar biometric (AEBAS)", category: "Attendance", status: "Connected", detail: "Trainee and trainer punches in 3 centres.", synced: "live", records: "198 punches today", mark: "AB", color: "#b8860b" },
  { name: "WhatsApp Business", category: "Trainees", status: "Connected", detail: "Enquiries, parents and alumni in Odia.", synced: "just now", records: "6,240 chats", mark: "W", color: "#1f9d55" },
  { name: "Assessment agency", category: "Assessment", status: "Connected", detail: "Schedules and results by batch.", synced: "yesterday", records: "42 batches", mark: "AA", color: "#2f5fa8" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Scheme receipts and trainer pay.", synced: "2 h ago", records: "3,120 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Job portal (employer side)", category: "Placement", status: "Available", detail: "Post certified candidates to employers.", synced: "—", records: "—", mark: "JP", color: "#64748b" },
];

/* ============================================================
   Config
   ============================================================ */

const baseConfig: DeskConfig = {
  slug: "skilling-institute",
  company: "Kaushal Path Academy",
  brand: "Kaushal Path",
  city: "Bhubaneswar",
  state: "OD",
  icon: GraduationCap,
  tagline: "Scheme-funded skill training · 3 centres · 210 in training · 1,860 trained since 2019",
  owner: { name: "Subhashree Mohapatra", first: "Subhashree", initials: "SM", role: "Founder" },
  theme: {
    variant: "inbox",
    paper: "#f3f7f5",
    panel: "#ffffff",
    sunk: "#e7efec",
    ink: "#102a26",
    mute: "#5a706b",
    line: "#d6e4df",
    accent: "#0f766e",
    accentInk: "#ffffff",
    soft: "#dff1ed",
    ok: "#2f8a4c",
    warn: "#b8860b",
    late: "#c0392b",
    info: "#2f5fa8",
    heading: "display",
  },
  brief:
    "₹13.1 L of scheme money is stuck on three portal queries; two can be answered today with the evidence Bibhuti has ready. Six solar trainees will miss Friday's assessment unless they get two extra practical days, and Kalinga Garments wants 40 sewing operators, which is your best placement opening this quarter.",
  pulse: [
    { label: "Enquiries this month", value: "128", delta: "+31", trend: [62, 71, 80, 88, 97, 112, 128], module: "pipeline" },
    { label: "In training", value: "210", trend: [188, 194, 201, 205, 210, 210, 210], module: "batches" },
    { label: "Placed after certificate", value: "71%", delta: "+4%", trend: [61, 63, 66, 67, 68, 70, 71], tone: "ok", module: "placement" },
    { label: "Claims pending", value: "₹38.6 L", delta: "+₹4.2 L", good: false, trend: [29, 31, 33, 34, 35, 34.4, 38.6], tone: "warn", module: "claims" },
    { label: "Below 80% attendance", value: "22", delta: "+5", good: false, trend: [12, 14, 15, 17, 16, 17, 22], tone: "late", module: "batches" },
  ],
  decisions: [
    { id: "k1", kind: "Money", from: "Claim Clerk", title: "Answer 2 claim queries today, ₹9.0 L", context: "DEO-B12 needs geo-tagged photos for 6 days; SMO-B14 needs an attendance explanation for 4 trainees in week 3 (flood closure, collector's order attached).", recommendation: "Submit both replies now. SMO-B13 (₹4.1 L) waits for 3 salary slips; Ankita is collecting them.", impact: "₹9.0 L", module: "claims", approveLabel: "Submit 2 replies" },
    { id: "k2", kind: "Risk", from: "Attendance Guard", title: "6 solar trainees will miss Friday's assessment", context: "SPV-B03 needs 80% attendance to sit. These 6 are between 72% and 79%. Missing it delays tranche 2 for the whole batch.", recommendation: "Run extra practical on Wednesday and Thursday; 5 of 6 cross 80%. Bikash Pradhan moves to the January batch.", impact: "₹6.1 L tranche", module: "batches", approveLabel: "Add 2 practical days" },
    { id: "k3", kind: "Approve", from: "Placement Matcher", title: "Send 28 sewing candidates to Kalinga Garments", context: "40 openings at ₹11,200 plus PF and ESI, 9 km from the Khurda centre. 28 of the 64 certified fit and prefer to stay in Odisha.", recommendation: "Approve the interview day on Monday. The other 12 openings go to SMO-B15 when it certifies in January.", impact: "28 jobs", module: "placement", approveLabel: "Book interview day" },
    { id: "k4", kind: "Reply", from: "Sasmita Behera's father", title: "\"Is the hostel free for girls? She is from Jajpur.\"", context: "Sewing batch SMO-B16 starts 8 Jan at Cuttack. The scheme covers boarding for trainees from other districts.", recommendation: "Reply in Odia: hostel and food are free under the scheme, the warden is a woman, and parents can visit on Sundays.", module: "pipeline", approveLabel: "Send reply" },
    { id: "k5", kind: "People", from: "Gopal Krushna Panda", title: "Gopal is teaching two batches at 95% load", context: "AE-B10 and WHP-B06 both at Khurda. WHP-B06 attendance has slipped to 76%.", recommendation: "Move WHP-B06 afternoons to Lipsa Patnaik after RSA-B12 finishes on the 30th; Gopal keeps electrical.", module: "team", approveLabel: "Reassign afternoons" },
  ],
  agenda: [
    { at: 10, title: "Claims check", detail: "3 queries, ₹13.1 L", count: 3, tone: "warn", module: "claims" },
    { at: 11, title: "Enquiry call-backs", detail: "41 from the Jajpur camp", count: 41, tone: "info", module: "pipeline" },
    { at: 13, title: "Reply to portal queries", detail: "DEO-B12 and SMO-B14", tone: "accent", module: "claims" },
    { at: 15, title: "Kalinga Garments HR call", detail: "40 sewing openings", tone: "ok", module: "placement" },
    { at: 17, title: "Parent meeting, Khurda", detail: "WHP-B06 attendance", tone: "late", module: "batches" },
  ],
  activity: [
    { time: "10:40 AM", text: "Enquiry Follow-up booked 12 counselling slots for Thursday", tone: "ok" },
    { time: "10:05 AM", text: "Claim Clerk submitted CL-0934 for AE-B10, ₹4.2 L", tone: "info" },
    { time: "9:20 AM", text: "Attendance Guard: 9 WHP-B06 trainees under 80%", tone: "late" },
    { time: "Yesterday", text: "Kalinga Garments asked for 40 sewing operators", tone: "ok" },
    { time: "Yesterday", text: "Utkal Mart confirmed 9 of 14 placed are still working", tone: "neutral" },
  ],
  asks: [
    { q: "How much scheme money is stuck?", a: "₹38.6 L across 9 claims. ₹13.1 L is on 3 queries:\n• DEO-B12 tranche 2, ₹4.2 L: geo-tagged photos missing for 6 days. Bibhuti has them.\n• SMO-B14 tranche 2, ₹4.8 L: 4 trainees under 70% in week 3. The flood-closure order explains it.\n• SMO-B13 tranche 3, ₹4.1 L: 3 salary slips missing.\n\n₹11.6 L is over 60 days old, including RSA-B10 (₹3.3 L, 74 days, under review).", sources: ["Scheme portal", "Claim Clerk"] },
    { q: "Where do we lose people between enquiry and job?", a: "This month: 128 enquiries, 74 counselled (58%), 46 enrolled (62% of counselled). After training, 71% of certified candidates are placed and 63% of those stay 3 months. The biggest leak is enquiry to counselling; most drop-offs are girls from other districts asking about the hostel. A hostel note in Odia sent the same day lifted counselling from 49% to 58% in November.", sources: ["Pipeline", "Enquiry Follow-up"] },
    { q: "Which batches have attendance trouble?", a: "Two:\n• WHP-B06 Warehouse Packer (Khurda): 76% average, 9 of 25 below 80%. Assessment in 20 days.\n• SPV-B03 Solar PV Installer (Patia): 81% average but 6 trainees below 80%, assessment in 2 days.\n\n22 trainees across all 7 batches are under 80% today.", sources: ["Biometric", "Batches"] },
    { q: "What placements are open?", a: "150 openings with 7 employers. The two that matter now:\n• Kalinga Garments, Khurda: 40 sewing operators at ₹11,200 + PF/ESI. 28 certified candidates fit.\n• SunGrid Solar EPC: 15 installers at ₹14,000 + site allowance, for SPV-B03 after Friday's assessment.\n\nOdisha Logistics Park has the weakest retention: 11 of 19 still working after 3 months.", sources: ["Placement tracker"] },
    { q: "Draft the reply for Sasmita's father", a: "Draft (not sent, will go in Odia):\n\n“Namaskar. Sasmita's sewing course at our Cuttack centre starts on 8 January. For trainees from other districts, the hostel and meals are free under the scheme. The hostel warden is a woman, and parents can visit on Sundays. Please bring Aadhaar, the bank passbook and the class 8 certificate. Itishree, Kaushal Path Academy”", sources: ["Batch calendar", "Hostel rules"] },
  ],
  run: {
    label: "Runs every morning at 9.",
    title: "Pipeline Watcher",
    steps: [
      { text: "Read 128 enquiries and 46 enrolled candidates", result: "18 enquiries not called back within a day" },
      { text: "Check biometric attendance for 7 batches", result: "22 trainees below 80%, 6 in a batch with assessment in 2 days" },
      { text: "Check 9 tranche claims on the portal", result: "3 queries, ₹13.1 L" },
      { text: "Match 64 certified candidates to openings", result: "28 fit Kalinga Garments, 7 fit SunGrid" },
      { text: "Draft replies, parent SMS and employer lists", result: "2 query replies, 9 parent SMS, 1 shortlist" },
    ],
    outcome: "Answering two queries today unlocks ₹9.0 L. Two extra practical days keep SPV-B03's tranche on time, and Monday's interview day at Kalinga Garments can place 28 candidates.",
    actions: ["Submit 2 query replies", "Add practical days for SPV-B03", "Send 28 profiles to Kalinga"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

type Store = {
  people: Person[];
  counts: Record<Stage, number>;
  advance: (id: string) => void;
};

export default function SkillingDesk() {
  const [people, setPeople] = React.useState(seedPeople);
  const [counts, setCounts] = React.useState(seedCounts);
  const advance = React.useCallback(
    (id: string) => {
      const person = people.find((p) => p.id === id);
      const next = person ? STAGES[STAGES.indexOf(person.stage) + 1] : undefined;
      if (!person || !next) return;
      setPeople((cur) => cur.map((p) => (p.id === id ? { ...p, stage: next, days: 0 } : p)));
      setCounts((c) => ({ ...c, [person.stage]: c[person.stage] - 1, [next]: c[next] + 1 }));
    },
    [people],
  );
  const store: Store = { people, counts, advance };

  const config: DeskConfig = {
    ...baseConfig,
    signature: {
      title: "Enquiry-to-job pipeline",
      sub: "Everyone at each stage right now, from first enquiry to three months in a job. Scheme tranches sit on three of the stages.",
      module: "pipeline",
      render: () => <Pipeline store={store} />,
    },
    homeExtras: () => <HomeExtras />,
  };

  const modules: DeskModule[] = [
    { id: "pipeline", group: "Trainees", label: "Enquiry-to-job pipeline", count: counts.Enquiry, title: "Enquiry-to-job pipeline", blurb: "Every person from enquiry to job, and where the scheme pays", icon: ChevronRight, notes: ["Each band is a stage; its width is how many people are there now.", "The percent between bands is how many move on.", "Click a band to see named people and move them on, call them or send them to an employer."], render: () => <PipelineModule store={store} /> },
    { id: "batches", group: "Trainees", label: "Batches & attendance", count: batches.reduce((a, b) => a + b.below80, 0), title: "Batches & attendance", blurb: "Seven running batches, days done, biometric attendance and assessment dates", icon: CalendarRange, render: () => <BatchesModule /> },
    { id: "claims", group: "Money", label: "Scheme claims", count: claims.filter((c) => c.status === "Query raised").length, title: "Scheme claims", blurb: "Tranche claims by batch, portal queries and the evidence they need", icon: IndianRupee, render: () => <ClaimsModule /> },
    { id: "placement", group: "Money", label: "Placements", count: employers.filter((e) => e.sent === 0).length, title: "Placements", blurb: "Employer openings, who was sent, who joined and who stayed three months", icon: Briefcase, render: () => <PlacementModule /> },
    { id: "team", group: "Team", label: "People", title: "People", blurb: "Trainers, mobilisers, MIS and placement", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", group: "Team", label: "Agents", title: "Agents", blurb: "Four AI agents on enquiries, attendance, claims and placements", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", group: "Team", label: "Connections", title: "Connections", blurb: "Scheme portal, biometric, WhatsApp and the assessment agency", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: pipeline ---------------- */

function Pipeline({ store }: { store: Store }) {
  const [open, setOpen] = React.useState<Stage | null>(null);
  const max = Math.max(...Object.values(store.counts));
  return (
    <div>
      <ol className="space-y-1.5">
        {STAGES.map((s, i) => {
          const n = store.counts[s];
          const prev = i > 0 ? store.counts[STAGES[i - 1]] : 0;
          const conv = i > 0 && i !== 3 && i !== 6 ? Math.round((n / prev) * 100) : null;
          const named = store.people.filter((p) => p.stage === s);
          return (
            <li key={s}>
              {conv !== null && <p className="pl-[132px] font-mono text-[10.5px] text-d-mute">↓ {conv}% move on</p>}
              <button type="button" onClick={() => setOpen(s)} className="group flex w-full items-center gap-3 text-left">
                <span className="w-[120px] shrink-0 text-right text-[12.5px] font-medium">{s}</span>
                <span className="relative flex h-10 flex-1 items-center">
                  <span
                    className="desk-growx flex h-full items-center justify-between gap-2 rounded-[10px] px-3 transition-[filter] group-hover:brightness-95"
                    style={{ width: `${Math.max(14, (n / max) * 100)}%`, background: `color-mix(in oklab, var(--d-${stageTone[s]}) 18%, var(--d-panel))`, boxShadow: `inset 3px 0 0 var(--d-${stageTone[s]})`, animationDelay: `${i * 50}ms` }}
                  >
                    <span className="tnum font-mono text-[15px] font-semibold">{n}</span>
                    <span className="flex -space-x-1.5">
                      {named.slice(0, 3).map((p) => (
                        <span key={p.id} className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-d-panel text-[9.5px] font-semibold text-white" style={{ background: `var(--d-${stageTone[s] === "neutral" ? "mute" : stageTone[s]})` }} title={p.name}>
                          {p.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                        </span>
                      ))}
                    </span>
                  </span>
                  {stageMoney[s] && (
                    <span className="ml-2 hidden shrink-0 items-center gap-1 rounded-full border border-d-line px-2 py-0.5 text-[11px] text-d-mute sm:inline-flex">
                      <IndianRupee className="h-3 w-3" /> {stageMoney[s]}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <StageSheet stage={open} store={store} onClose={() => setOpen(null)} />
    </div>
  );
}

function StageSheet({ stage, store, onClose }: { stage: Stage | null; store: Store; onClose: () => void }) {
  const desk = useDesk();
  const list = store.people.filter((p) => p.stage === stage);
  const next = stage ? STAGES[STAGES.indexOf(stage) + 1] : undefined;
  return (
    <Sheet
      open={!!stage}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={stage ? `${store.counts[stage]} people at this stage` : ""}
      title={stage ?? ""}
      sub={stage && stageMoney[stage] ? stageMoney[stage] : "Named people who need a step today"}
      width={520}
      footer={
        <>
          <Btn icon={MessageCircle} onClick={() => { toast.success(`WhatsApp sent to ${stage} group`, { description: `${store.counts[stage ?? "Enquiry"]} people, in Odia` }); desk.log(`Message sent to everyone at ${stage}`); }}>
            Message all
          </Btn>
          <Btn variant="solid" onClick={onClose}>Done</Btn>
        </>
      }
    >
      <ul className="space-y-2.5">
        {list.map((p) => (
          <li key={p.id} className="rounded-[14px] border border-d-line p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[14px] font-semibold">{p.name}</p>
                <p className="text-[12px] text-d-mute">{p.id} · {p.from} · {p.course}</p>
              </div>
              <Pill tone={stageTone[p.stage]}>{p.days}d</Pill>
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed">{p.note}</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {next && (
                <Btn size="sm" variant="solid" onClick={() => { store.advance(p.id); toast.success(`${p.name} → ${next}`, { description: stageMoney[next] ?? "Updated on the scheme portal" }); desk.log(`${p.name} moved to ${next}`, "ok"); }}>
                  Move to {next}
                </Btn>
              )}
              <Btn size="sm" icon={Phone} onClick={() => { toast(`Calling ${p.name}`, { description: p.phone }); desk.log(`Called ${p.name}`); }}>
                Call
              </Btn>
              {p.stage === "Certified" && (
                <Btn size="sm" variant="soft" icon={Send} onClick={() => { toast.success("Profile sent to Kalinga Garments", { description: p.name }); desk.log(`${p.name} profile sent to Kalinga Garments`); }}>
                  Send to employer
                </Btn>
              )}
            </div>
          </li>
        ))}
        {!list.length && <li className="text-[13px] text-d-mute">Nobody here needs a step today.</li>}
      </ul>
    </Sheet>
  );
}

function HomeExtras() {
  const desk = useDesk();
  const soon = [...batches].sort((a, b) => a.assessment - b.assessment).slice(0, 3);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel icon={ClipboardCheck} title="Next assessments" sub="Trainees under 80% can't sit" action={<Btn size="sm" onClick={() => desk.goTab("batches")}>Batches</Btn>}>
        <ul className="space-y-3">
          {soon.map((b) => (
            <li key={b.id} className="flex items-center gap-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium">{b.id} · {b.course}</span>
                <span className="block text-[11.5px] text-d-mute">{b.centre} · {b.below80} under 80%</span>
              </span>
              <Pill tone={b.assessment <= 3 ? "late" : b.assessment <= 20 ? "warn" : "info"} mono>{b.assessment}d</Pill>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel icon={IndianRupee} title="Claims by status" sub="₹38.6 L pending" action={<Btn size="sm" onClick={() => desk.goTab("claims")}>Claims</Btn>}>
        <Donut
          size={140}
          center="₹38.6L"
          segments={(["Submitted", "Under review", "Query raised"] as const).map((s) => ({ label: s, value: claims.filter((c) => c.status === s).reduce((a, c) => a + c.amount, 0) / 1e5, tone: s === "Query raised" ? "late" : s === "Under review" ? "warn" : "info" }))}
        />
      </Panel>
    </div>
  );
}

function PipelineModule({ store }: { store: Store }) {
  const enquiries = useDrift(128, 0.3, 4000);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Enquiries this month" value={Math.round(enquiries)} delta="+31" hint="41 from the Jajpur camp" icon={MessageCircle} />
        <Stat label="Enquiry → counselled" value={`${Math.round((store.counts.Counselled / store.counts.Enquiry) * 100)}%`} delta="+9%" hint="hostel note helped" icon={ChevronRight} tone="ok" />
        <Stat label="Certified → placed" value="71%" icon={Briefcase} tone="ok" />
        <Stat label="Placed → 3 months" value="63%" delta="-3%" deltaGood={false} icon={BadgeCheck} tone="warn" />
      </div>
      <Panel live title="Enquiry-to-job pipeline" sub="Click a stage for the people in it">
        <Pipeline store={store} />
      </Panel>
      <Panel title="Where enquiries come from" sub="This month">
        <HBars data={[{ label: "Panchayat & block camps", value: 52 }, { label: "Alumni referrals", value: 31, tone: "ok" }, { label: "WhatsApp & Facebook", value: 24, tone: "info" }, { label: "Walk-in", value: 14, tone: "neutral" }, { label: "Employment exchange", value: 7, tone: "neutral" }]} />
      </Panel>
    </div>
  );
}

/* ---------------- Batches & attendance ---------------- */

function BatchesModule() {
  const desk = useDesk();
  const [open, setOpen] = React.useState<Batch | null>(null);
  const rows: GanttRow[] = batches.map((b) => ({
    id: b.id,
    title: `${b.id} · ${b.course}`,
    sub: `${b.centre} · ${b.trainees} trainees · ${b.attendance}%`,
    bars: [
      { from: 0, to: b.day, tone: "accent" },
      { from: b.day, to: b.length, tone: "neutral", dashed: true },
    ],
    badge: { at: b.length, label: `assess in ${b.assessment}d`, tone: b.assessment <= 3 ? "late" : "info" },
  }));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Trainees in batches" value={batches.reduce((a, b) => a + b.trainees, 0)} hint="7 batches, 3 centres" icon={Users} />
        <Stat label="Attendance today" value="89%" hint="biometric" icon={Fingerprint} tone="ok" trend={[87, 88, 90, 86, 89, 88, 89]} />
        <Stat label="Below 80%" value={batches.reduce((a, b) => a + b.below80, 0)} icon={AlertTriangle} tone="late" />
        <Stat label="Assessment this week" value="SPV-B03" hint="Friday, 30 trainees" icon={ClipboardCheck} tone="warn" />
      </div>
      <Panel title="Batch progress" sub="Days done of course length. Click a batch.">
        <Gantt
          rows={rows}
          days={120}
          labelWidth={250}
          ticks={[0, 30, 60, 90].map((d) => ({ at: d, label: `day ${d}` }))}
          onRow={(r) => setOpen(batches.find((b) => b.id === r.id) ?? null)}
        />
      </Panel>
      <Panel title="Attendance by batch" sub="Average, and trainees under the 80% line">
        <HBars format={(v) => `${v}%`} max={100} onSelect={(label) => setOpen(batches.find((b) => label.startsWith(b.id)) ?? null)} data={batches.map((b) => ({ label: `${b.id} ${b.course}`, value: b.attendance, sub: `${b.below80} under 80%`, tone: b.attendance < 80 ? "late" : b.below80 > 3 ? "warn" : "ok" }))} />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.centre} centre · trainer ${open.trainer}` : ""}
        title={open ? `${open.id} · ${open.course}` : ""}
        sub={open ? `Day ${open.day} of ${open.length} · assessment in ${open.assessment} days` : ""}
        footer={
          <>
            <Btn icon={Send} onClick={() => { toast.success(`SMS to parents of ${open?.below80} trainees`, { description: "Attendance below 80%, in Odia" }); desk.log(`Parents of ${open?.below80} ${open?.id} trainees told about attendance`); }}>
              Tell parents
            </Btn>
            <Btn variant="solid" icon={CalendarRange} onClick={() => { toast.success("2 extra practical days added", { description: `${open?.id}, Wednesday and Thursday` }); desk.log(`Extra practical days added for ${open?.id}`, "ok"); setOpen(null); }}>
              Add practical days
            </Btn>
          </>
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Trainees", v: open.trainees }, { k: "Average attendance", v: `${open.attendance}%` }, { k: "Under 80%", v: open.below80 }, { k: "Trainer", v: open.trainer }]} />
            <div>
              <p className="mb-1 text-[12px] text-d-mute">Course done</p>
              <Meter value={open.day} max={open.length} />
            </div>
            <Btn size="sm" variant="ghost" onClick={() => { toast.success("Geo-tagged class photos uploaded", { description: `${open.id}, today's 2 sessions` }); desk.log(`Class photos uploaded for ${open.id}`); }}>
              Upload today&apos;s class photos
            </Btn>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Scheme claims ---------------- */

function ClaimsModule() {
  const desk = useDesk();
  const [open, setOpen] = React.useState<Claim | null>(null);
  const [replied, setReplied] = React.useState<Set<string>>(new Set());
  const [docs, setDocs] = React.useState([
    { id: "d1", label: "DEO-B12 geo-tagged photos, 6 days", sub: "Bibhuti has them on the centre phone", done: true },
    { id: "d2", label: "SMO-B14 flood-closure order", sub: "Collector's office letter, 3 days in week 3", done: true },
    { id: "d3", label: "SMO-B13 salary slips, 3 candidates", sub: "Ankita collecting from Tiruppur employer", done: false },
    { id: "d4", label: "SPV-B03 trainer certificate renewal", sub: "Needed before tranche 1 review closes", done: false },
  ]);
  const total = claims.reduce((a, c) => a + c.amount, 0);
  const tone: Record<Claim["status"], Tone> = { Submitted: "info", "Under review": "warn", "Query raised": "late" };
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Claims pending" value={inr(total, { compact: true })} hint={`${claims.length} claims`} icon={IndianRupee} tone="warn" />
        <Stat label="On queries" value={inr(claims.filter((c) => c.status === "Query raised").reduce((a, c) => a + c.amount, 0), { compact: true })} hint="3 claims" icon={AlertTriangle} tone="late" />
        <Stat label="Over 60 days" value={inr(claims.filter((c) => c.days > 60).reduce((a, c) => a + c.amount, 0), { compact: true })} icon={CalendarRange} />
        <Stat label="Received this year" value="₹1.42 Cr" delta="+22%" icon={BadgeCheck} tone="ok" />
      </div>
      <Panel title="Age of pending claims" sub="Days since submitted">
        <AgingBar
          buckets={[
            { label: "0-30 days", value: claims.filter((c) => c.days <= 30).reduce((a, c) => a + c.amount, 0), tone: "ok" },
            { label: "31-60 days", value: claims.filter((c) => c.days > 30 && c.days <= 60).reduce((a, c) => a + c.amount, 0), tone: "warn" },
            { label: "60+ days", value: claims.filter((c) => c.days > 60).reduce((a, c) => a + c.amount, 0), tone: "late" },
          ]}
          format={(v) => inr(v, { compact: true })}
        />
      </Panel>
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Claims" sub="Click a claim to see the query and reply">
          <DataTable
            rows={claims}
            rowKey={(c) => c.id}
            onRow={setOpen}
            filter={{ get: (c) => c.status, options: ["Submitted", "Under review", "Query raised"] }}
            columns={[
              { key: "id", label: "Claim", render: (c) => <span className="font-mono text-[12px]">{c.id}</span> },
              { key: "b", label: "Batch", render: (c) => <span className="font-medium">{c.batch}</span>, sort: (c) => c.batch },
              { key: "t", label: "Tranche", render: (c) => c.tranche },
              { key: "a", label: "Amount", align: "right", render: (c) => <span className="tnum font-mono">{inr(c.amount)}</span>, sort: (c) => c.amount },
              { key: "d", label: "Days", align: "right", render: (c) => <span className="tnum font-mono" style={{ color: c.days > 60 ? "var(--d-late)" : undefined }}>{c.days}</span>, sort: (c) => c.days, wide: true },
              { key: "s", label: "Status", render: (c) => (replied.has(c.id) ? <Pill tone="info">Reply sent</Pill> : <Pill tone={tone[c.status]}>{c.status}</Pill>) },
            ]}
          />
        </Panel>
        <Panel title="Evidence to finish" sub={`${docs.filter((d) => d.done).length} of ${docs.length} ready`}>
          <Checklist items={docs} onToggle={(id) => { setDocs((cur) => cur.map((d) => (d.id === id ? { ...d, done: !d.done } : d))); desk.log(`Evidence updated: ${docs.find((d) => d.id === id)?.label}`); }} />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.id} · ${open.tranche}` : ""}
        title={open ? `${open.batch} · ${inr(open.amount)}` : ""}
        sub={open ? `${open.status} · ${open.days} days` : ""}
        footer={
          <>
            <Btn icon={FileText} onClick={() => toast.success("Evidence pack downloaded", { description: "Attendance, photos, assessment results" })}>
              Evidence pack
            </Btn>
            <Btn
              variant="solid"
              icon={Send}
              disabled={!open?.query || replied.has(open.id)}
              onClick={() => {
                if (!open) return;
                setReplied((s) => new Set(s).add(open.id));
                toast.success("Query reply submitted on the portal", { description: `${open.batch}, ${inr(open.amount)}` });
                desk.log(`Claim query answered for ${open.batch}`, "ok");
                setOpen(null);
              }}
            >
              Submit reply
            </Btn>
          </>
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Batch", v: open.batch }, { k: "Tranche", v: open.tranche }, { k: "Amount", v: inr(open.amount) }, { k: "Days pending", v: open.days }]} />
            {open.query ? (
              <div className="rounded-[14px] border border-d-late/40 p-3">
                <p className="text-[12px] font-medium text-d-late">Portal query</p>
                <p className="mt-1 text-[13px]">{open.query}</p>
              </div>
            ) : (
              <p className="text-[13px] text-d-mute">No query. The portal shows it as {open.status.toLowerCase()}.</p>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Placements ---------------- */

function PlacementModule() {
  const desk = useDesk();
  const [list, setList] = React.useState(employers);
  const openings = list.reduce((a, e) => a + e.openings, 0);
  const joined = list.reduce((a, e) => a + e.joined, 0);
  const retained = list.reduce((a, e) => a + e.retained, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Open positions" value={openings} hint={`${list.length} employers`} icon={Briefcase} />
        <Stat label="Certified, waiting" value="64" hint="ready to place" icon={BadgeCheck} tone="warn" />
        <Stat label="Joined this quarter" value={joined} icon={Users} tone="ok" />
        <Stat label="Still working at 3 months" value={`${Math.round((retained / Math.max(1, joined)) * 100)}%`} hint={`${retained} of ${joined}`} icon={CalendarRange} />
      </div>
      <Panel title="Employers" sub="Send a shortlist and track who joins and who stays">
        <DataTable
          rows={list}
          rowKey={(e) => e.name}
          search={(e) => `${e.name} ${e.role} ${e.where}`}
          searchPlaceholder="Search employer or role"
          columns={[
            { key: "n", label: "Employer", render: (e) => <span><span className="font-medium">{e.name}</span><span className="block text-[11px] text-d-mute">{e.where}</span></span>, sort: (e) => e.name },
            { key: "r", label: "Role", render: (e) => <span>{e.role}<span className="block text-[11px] text-d-mute">{e.pay}</span></span>, wide: true },
            { key: "o", label: "Openings", align: "right", render: (e) => e.openings, sort: (e) => e.openings },
            { key: "j", label: "Sent / joined / stayed", render: (e) => <span className="font-mono text-[12px]">{e.sent} / {e.joined} / {e.retained}</span> },
            {
              key: "x",
              label: "",
              align: "right",
              render: (e) =>
                e.sent === 0 ? (
                  <Btn
                    size="sm"
                    variant="soft"
                    icon={Send}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      const n = Math.min(e.openings, e.role.includes("Sewing") ? 28 : 7);
                      setList((cur) => cur.map((x) => (x.name === e.name ? { ...x, sent: n } : x)));
                      toast.success(`${n} profiles sent to ${e.name}`, { description: "Interview day request on Monday" });
                      desk.log(`${n} candidate profiles sent to ${e.name}`, "ok");
                    }}
                  >
                    Send shortlist
                  </Btn>
                ) : (
                  <Pill tone={e.retained / Math.max(1, e.joined) >= 0.75 ? "ok" : "warn"}>{Math.round((e.retained / Math.max(1, e.joined)) * 100)}% stay</Pill>
                ),
            },
          ]}
        />
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Starting salary by trade" sub="Median offer, ₹ a month">
          <HBars format={(v) => inr(v)} data={[{ label: "Solar PV Installer", value: 14000, tone: "ok" }, { label: "Sewing (Tiruppur)", value: 13500 }, { label: "General Duty Assistant", value: 12500 }, { label: "Assistant Electrician", value: 12000 }, { label: "Sewing (Khurda)", value: 11200 }, { label: "Warehouse Packer", value: 11000 }, { label: "Retail Sales", value: 10800 }]} />
        </Panel>
        <Panel title="Day-60 calls due" sub="Retention proof for tranche 3 needs 90 days">
          <ul className="space-y-2">
            {[
              { n: "Deepak Majhi", w: "Odisha Logistics Park", d: 57, t: "late" as Tone, note: "missed 4 days" },
              { n: "Priyanka Nayak", w: "Sparsh Hospital", d: 41, t: "ok" as Tone, note: "doing well" },
              { n: "Jyoti Ranjan Biswal", w: "Utkal Mart", d: 59, t: "warn" as Tone, note: "asked for a transfer" },
            ].map((x) => (
              <li key={x.n} className="flex items-center gap-3 rounded-[12px] border border-d-line px-3 py-2">
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-medium">{x.n}</span>
                  <span className="block text-[11.5px] text-d-mute">{x.w} · day {x.d} · {x.note}</span>
                </span>
                <Btn size="sm" variant="ghost" icon={Phone} onClick={() => { toast(`Calling ${x.n}`); desk.log(`Retention call to ${x.n}`); }}>
                  Call
                </Btn>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
