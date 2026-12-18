"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Bike,
  CheckCheck,
  Clock,
  FileText,
  FlaskConical,
  IndianRupee,
  MapPin,
  MessageCircle,
  Microscope,
  Phone,
  Send,
  Siren,
  Sparkles,
  Stethoscope,
  TestTube,
  Thermometer,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Bars, HBars, HeatGrid } from "../charts";
import { Board, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Medhavi Path Labs, Indore. Fictional NABL-style pathology lab
   with 6 collection centres and home collection across the city.
   ============================================================ */

const STAGES = ["Booked", "Collected", "In transit", "Received", "Running", "Validated", "Report out"] as const;

type Tube = "EDTA" | "SST" | "Citrate" | "Fluoride" | "Urine";
const tubeColor: Record<Tube, string> = { EDTA: "#a78bfa", SST: "#f2c14e", Citrate: "#60a5fa", Fluoride: "#9ca3af", Urine: "#fde047" };
const tubeName: Record<Tube, string> = { EDTA: "Lavender top · EDTA", SST: "Gold top · serum", Citrate: "Blue top · citrate", Fluoride: "Grey top · fluoride", Urine: "Urine container" };

type Sample = {
  id: string;
  patient: string;
  age: string;
  tests: string;
  tubes: Tube[];
  source: "Home" | "Centre" | "Hospital";
  where: string;
  doctor: string;
  stage: number;
  /** minutes since collection */
  used: number;
  /** promised turnaround in minutes */
  tat: number;
  amount: number;
  critical?: string;
};

const seedSamples: Sample[] = [
  { id: "MPL-24301", patient: "Ritu Agrawal", age: "F, 34", tests: "Thyroid profile, Vitamin D, B12", tubes: ["SST", "SST"], source: "Home", where: "Vijay Nagar", doctor: "Dr. Saxena", stage: 0, used: 0, tat: 480, amount: 2150 },
  { id: "MPL-24302", patient: "Mahesh Patidar", age: "M, 58", tests: "HbA1c, fasting sugar, lipid profile", tubes: ["EDTA", "Fluoride", "SST"], source: "Home", where: "Rau", doctor: "Dr. Mehta", stage: 1, used: 22, tat: 360, amount: 1480 },
  { id: "MPL-24303", patient: "Shruti Chouhan", age: "F, 27", tests: "CBC, dengue NS1, malaria antigen", tubes: ["EDTA", "SST"], source: "Centre", where: "Palasia centre", doctor: "Dr. Verma", stage: 2, used: 41, tat: 180, amount: 1350 },
  { id: "MPL-24304", patient: "Om Prakash Yadav", age: "M, 71", tests: "KFT, electrolytes", tubes: ["SST"], source: "Hospital", where: "Shubh Hospital, Bhawarkua", doctor: "Dr. Joshi", stage: 3, used: 64, tat: 120, amount: 880 },
  { id: "MPL-24305", patient: "Neelam Rathore", age: "F, 45", tests: "CBC, ESR, CRP", tubes: ["EDTA", "SST"], source: "Home", where: "Sudama Nagar", doctor: "Dr. Saxena", stage: 4, used: 96, tat: 240, amount: 760 },
  { id: "MPL-24306", patient: "Arjun Malviya", age: "M, 9", tests: "CBC, platelet count", tubes: ["EDTA"], source: "Hospital", where: "Shishu Care Clinic", doctor: "Dr. Khandelwal", stage: 4, used: 72, tat: 90, amount: 420, critical: "Platelets 18,000/µL" },
  { id: "MPL-24307", patient: "Fatima Qureshi", age: "F, 63", tests: "Potassium, sodium, creatinine", tubes: ["SST"], source: "Hospital", where: "Shubh Hospital, Bhawarkua", doctor: "Dr. Joshi", stage: 5, used: 88, tat: 120, amount: 690, critical: "Potassium 6.8 mmol/L" },
  { id: "MPL-24308", patient: "Kapil Sharma", age: "M, 39", tests: "Liver function, HBsAg", tubes: ["SST", "SST"], source: "Centre", where: "Vijay Nagar centre", doctor: "Dr. Mehta", stage: 5, used: 170, tat: 300, amount: 1120 },
  { id: "MPL-24309", patient: "Sunita Gupta", age: "F, 52", tests: "Full body check, 72 tests", tubes: ["EDTA", "SST", "Fluoride", "Urine"], source: "Home", where: "Scheme 54", doctor: "Self", stage: 4, used: 140, tat: 600, amount: 2999 },
  { id: "MPL-24310", patient: "Devendra Solanki", age: "M, 47", tests: "PT/INR", tubes: ["Citrate"], source: "Centre", where: "Rajwada centre", doctor: "Dr. Joshi", stage: 6, used: 75, tat: 120, amount: 450 },
  { id: "MPL-24311", patient: "Pooja Dubey", age: "F, 31", tests: "Beta hCG, CBC", tubes: ["SST", "EDTA"], source: "Centre", where: "Palasia centre", doctor: "Dr. Kothari", stage: 3, used: 52, tat: 180, amount: 1050 },
  { id: "MPL-24312", patient: "Ramesh Tiwari", age: "M, 66", tests: "Hb, sugar random", tubes: ["EDTA", "Fluoride"], source: "Hospital", where: "Arihant Nursing Home", doctor: "Dr. Jain", stage: 4, used: 58, tat: 90, amount: 340, critical: "Hb 5.4 g/dL" },
  { id: "MPL-24313", patient: "Anjali Bansal", age: "F, 29", tests: "Urine routine, culture", tubes: ["Urine"], source: "Home", where: "Nipania", doctor: "Dr. Kothari", stage: 2, used: 48, tat: 2880, amount: 790 },
  { id: "MPL-24314", patient: "Harish Choudhary", age: "M, 55", tests: "PSA, testosterone", tubes: ["SST"], source: "Home", where: "Bicholi Mardana", doctor: "Dr. Verma", stage: 1, used: 12, tat: 480, amount: 1650 },
  { id: "MPL-24315", patient: "Kiran Bhatt", age: "F, 40", tests: "Vitamin D, calcium", tubes: ["SST"], source: "Centre", where: "Sudama Nagar centre", doctor: "Self", stage: 6, used: 212, tat: 360, amount: 1290 },
  { id: "MPL-24316", patient: "Mohit Saini", age: "M, 22", tests: "Widal, CBC", tubes: ["SST", "EDTA"], source: "Centre", where: "Rajwada centre", doctor: "Dr. Verma", stage: 3, used: 205, tat: 180, amount: 520 },
];

type Booking = { id: string; patient: string; area: string; slot: string; phlebo: string; tests: string; amount: number; state: "Booked" | "On the way" | "Collected" | "At lab" };
const bookings: Booking[] = [
  { id: "HC-881", patient: "Ritu Agrawal", area: "Vijay Nagar", slot: "7:00", phlebo: "Sanjay", tests: "Thyroid, Vit D, B12", amount: 2150, state: "On the way" },
  { id: "HC-882", patient: "Mahesh Patidar", area: "Rau", slot: "7:15", phlebo: "Rekha", tests: "Diabetes panel", amount: 1480, state: "Collected" },
  { id: "HC-883", patient: "Sunita Gupta", area: "Scheme 54", slot: "6:45", phlebo: "Sanjay", tests: "Full body 72", amount: 2999, state: "At lab" },
  { id: "HC-884", patient: "Anjali Bansal", area: "Nipania", slot: "7:30", phlebo: "Imran", tests: "Urine culture", amount: 790, state: "Collected" },
  { id: "HC-885", patient: "Harish Choudhary", area: "Bicholi Mardana", slot: "8:00", phlebo: "Rekha", tests: "PSA, testosterone", amount: 1650, state: "Collected" },
  { id: "HC-886", patient: "Leela Vyas", area: "Annapurna", slot: "8:30", phlebo: "Imran", tests: "Lipid, LFT", amount: 1240, state: "Booked" },
  { id: "HC-887", patient: "Prakash Mandloi", area: "Khajrana", slot: "9:00", phlebo: "Sanjay", tests: "HbA1c, KFT", amount: 1100, state: "Booked" },
  { id: "HC-888", patient: "Seema Rawat", area: "Bhanwarkuan", slot: "9:15", phlebo: "Deepika", tests: "Pregnancy panel", amount: 1890, state: "On the way" },
  { id: "HC-889", patient: "Gopal Maheshwari", area: "Palasia", slot: "10:00", phlebo: "Deepika", tests: "Senior citizen 58", amount: 2499, state: "Booked" },
  { id: "HC-890", patient: "Nisha Raghuvanshi", area: "Rau", slot: "10:30", phlebo: "Rekha", tests: "Thyroid", amount: 450, state: "Booked" },
];

type Doctor = { name: string; clinic: string; month: number; last: number; revenue: number; share: number; reports: number };
const doctorsList: Doctor[] = [
  { name: "Dr. Alok Saxena", clinic: "Saxena Clinic, Vijay Nagar", month: 142, last: 128, revenue: 214000, share: 10, reports: 0 },
  { name: "Dr. Priti Mehta", clinic: "Diabetes & Thyroid Centre, Palasia", month: 118, last: 131, revenue: 196500, share: 10, reports: 2 },
  { name: "Dr. Vivek Joshi", clinic: "Shubh Hospital, Bhawarkua", month: 206, last: 188, revenue: 238000, share: 0, reports: 1 },
  { name: "Dr. Sameer Verma", clinic: "Verma Family Clinic, Rajwada", month: 87, last: 92, revenue: 98200, share: 10, reports: 0 },
  { name: "Dr. Neha Kothari", clinic: "Kothari Women's Clinic", month: 64, last: 41, revenue: 121400, share: 10, reports: 0 },
  { name: "Dr. R. Khandelwal", clinic: "Shishu Care Clinic", month: 53, last: 57, revenue: 46800, share: 10, reports: 1 },
  { name: "Dr. Manoj Jain", clinic: "Arihant Nursing Home", month: 71, last: 70, revenue: 84300, share: 0, reports: 0 },
];

const analysers = [
  { name: "Sysmex XN-550", dept: "Haematology", load: 72, qc: "Passed 7:10 AM", run: 148, tone: "ok" as Tone },
  { name: "Mindray BS-480", dept: "Biochemistry", load: 88, qc: "Passed 7:25 AM", run: 214, tone: "warn" as Tone },
  { name: "Roche cobas e411", dept: "Immunoassay", load: 61, qc: "Level 2 TSH out, rerun", run: 96, tone: "late" as Tone },
  { name: "Stago STart Max", dept: "Coagulation", load: 24, qc: "Passed 8:00 AM", run: 18, tone: "ok" as Tone },
];

const tatHours = ["8", "9", "10", "11", "12", "1", "2", "3"];
const tatGrid = [
  [42, 48, 55, 61, 58, 52, 49, 45],
  [95, 110, 128, 142, 131, 118, 104, 98],
  [180, 210, 246, 262, 240, 228, 205, 190],
  [62, 70, 74, 81, 77, 69, 66, 63],
];

const CRIT = seedSamples.filter((s) => s.critical).length;
const OVER = seedSamples.filter((s) => s.stage < 6 && s.used > s.tat).length;

const team: TeamMember[] = [
  { name: "Dr. Anupama Jain", role: "Founder, chief pathologist", status: "Busy", load: 90, focus: "Validating biochemistry; 3 critical values to sign", tasks: [{ title: "Sign critical reports", due: "now" }, { title: "Dr. Kothari lunch meeting", due: "1:30" }, { title: "NABL internal audit prep", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2011" },
  { name: "Dr. Rahul Bhargava", role: "Consultant microbiologist", status: "On floor", load: 66, focus: "Culture plates from yesterday", tasks: [{ title: "Read 22 culture plates", due: "12:00" }], week: [1, 1, 1, 0, 1, 1], since: "2019" },
  { name: "Swati Pandey", role: "Lab manager", status: "On floor", load: 84, focus: "cobas TSH QC rerun, Mohit Saini sample over TAT", tasks: [{ title: "TSH control rerun", due: "11:30" }, { title: "Reagent order to Transasia", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2016" },
  { name: "Sanjay Prajapat", role: "Phlebotomist, east route", status: "In field", load: 78, focus: "Khajrana next, 9:00 slot", tasks: [{ title: "Vijay Nagar pickup", due: "7:00", done: true }, { title: "Khajrana", due: "9:00" }], week: [1, 1, 1, 1, 1, 1], since: "2020" },
  { name: "Rekha Solanki", role: "Phlebotomist, west route", status: "In field", load: 72, focus: "Cold box at 6.2°C, dropping at lab 9:40", tasks: [{ title: "Rau second visit", due: "10:30" }], week: [1, 1, 1, 1, 0, 1], since: "2021" },
  { name: "Imran Khan", role: "Phlebotomist, north route", status: "In field", load: 58, focus: "Annapurna 8:30", tasks: [{ title: "Annapurna", due: "8:30" }], week: [1, 1, 1, 1, 1, 0], since: "2022" },
  { name: "Megha Tiwari", role: "Front desk and B2B billing", status: "On floor", load: 70, focus: "Shubh Hospital monthly bill ₹2.38 L", tasks: [{ title: "Send doctor statements", due: "6:00" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
];

const agents: WorkforceAgent[] = [
  { name: "TAT Watcher", role: "Watches every sample against the time promised to the patient", icon: Clock, status: "Needs you", runsToday: 38, hoursSaved: 5, accuracy: 95, last: "1 min ago", skills: ["LIS", "Analyser feed", "WhatsApp"], schedule: "Every 5 min", inbox: [{ title: "Mohit Saini's Widal is 25 min over", detail: "Sample sat in accessioning. Drafted an apology with a new time of 12:15 PM." }], log: ["Flagged MPL-24316 over TAT", "Pushed biochem queue ahead of immunoassay", "Told Shubh Hospital KFT ready in 40 min"] },
  { name: "Critical Caller", role: "Calls the doctor within 15 minutes of a critical value", icon: Siren, status: "Running", runsToday: 4, hoursSaved: 1.5, accuracy: 99, last: "6 min ago", skills: ["Critical limits", "Phone", "Audit trail"], schedule: "On every critical value", log: ["Potassium 6.8 for Fatima Qureshi: Dr. Joshi called, acknowledged", "Platelets 18,000: Dr. Khandelwal's clinic informed", "Hb 5.4 waiting for pathologist sign"] },
  { name: "Route Planner", role: "Plans phlebotomist routes and slots for home collection", icon: Bike, status: "Running", runsToday: 9, hoursSaved: 3, accuracy: 92, last: "12 min ago", skills: ["Maps", "Slots", "Cold box temp"], schedule: "Every 30 min, 6 AM – 2 PM", log: ["Moved Palasia 10:00 to Deepika, saves 22 min", "Cold box on Rekha's bike at 6.2°C"] },
  { name: "Report Sender", role: "Sends validated reports to patients and doctors on WhatsApp", icon: Send, status: "Running", runsToday: 318, hoursSaved: 6, accuracy: 99, last: "just now", skills: ["WhatsApp", "PDF", "Doctor app"], schedule: "On validation", log: ["318 reports sent today", "Dr. Mehta gets a daily 6 PM digest"] },
];

const integrations: Integration[] = [
  { name: "LIS", category: "Lab", status: "Connected", detail: "Barcodes, worklists, results and validation.", synced: "live", records: "486 samples today", mark: "L", color: "#7c3aed" },
  { name: "Analyser interfaces", category: "Lab", status: "Syncing", detail: "Sysmex, Mindray, Roche and Stago, bidirectional.", synced: "live", records: "4 machines", mark: "AI", color: "#14b8a6" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Report PDFs, booking confirmations, phlebo ETA.", synced: "just now", records: "3,940 chats", mark: "W", color: "#1f9d55" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "B2B hospital bills and doctor statements.", synced: "20 min ago", records: "6,210 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Razorpay", category: "Payments", status: "Connected", detail: "UPI links for home collection.", synced: "4 min ago", records: "1,182 payments", mark: "R", color: "#2563eb" },
  { name: "Cold box loggers", category: "Logistics", status: "Available", detail: "Bluetooth temperature tags in phlebo bags.", synced: "—", records: "—", mark: "CB", color: "#0e7490" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "diagnostic-lab",
  company: "Medhavi Path Labs",
  brand: "Medhavi",
  city: "Indore",
  state: "MP",
  icon: Microscope,
  tagline: "Main lab + 6 collection centres · 11 phlebotomists · 486 samples a day",
  owner: { name: "Dr. Anupama Jain", first: "Anupama", initials: "AJ", role: "Founder, chief pathologist" },
  theme: {
    variant: "atelier",
    paper: "#f7f5fc",
    panel: "#ffffff",
    sunk: "#efebf8",
    ink: "#1f1638",
    mute: "#6a6385",
    line: "#e4def2",
    accent: "#6d28d9",
    accentInk: "#ffffff",
    soft: "#efe7fd",
    ok: "#0f8f83",
    warn: "#c2850c",
    late: "#c2334d",
    info: "#0e7490",
    heading: "display",
  },
  brief: `${CRIT} critical values need your signature and ${OVER} sample is past its promised time. The cobas TSH control failed at 7:30, so thyroid reports are on hold until the rerun.`,
  pulse: [
    { label: "Samples today", value: "486", delta: "+8%", trend: [380, 402, 431, 418, 446, 459, 486], module: "journey" },
    { label: "On-time reports", value: "93%", delta: "+2 pts", trend: [88, 89, 91, 90, 92, 91, 93], tone: "ok", module: "tat" },
    { label: "Critical values", value: String(CRIT), delta: "+1", good: false, trend: [1, 2, 1, 3, 2, 2, CRIT], tone: "late", module: "journey" },
    { label: "Home collections", value: "132", delta: "+14", trend: [96, 104, 110, 118, 121, 118, 132], tone: "info", module: "home" },
    { label: "Billing today", value: "₹3.9 L", delta: "+6%", trend: [3.1, 3.3, 3.4, 3.2, 3.6, 3.7, 3.9], module: "doctors" },
  ],
  agenda: [
    { at: 7, title: "Home collection starts", detail: "4 phlebotomists, 41 slots before noon", count: 41, tone: "info", module: "home" },
    { at: 8, title: "QC review", detail: "cobas TSH level 2 out", tone: "late", module: "tat" },
    { at: 11, title: "Critical sign-offs", detail: `${CRIT} values, doctors already called`, count: CRIT, tone: "late", module: "journey" },
    { at: 13.5, title: "Lunch with Dr. Kothari", detail: "Referrals up 56%, discuss antenatal panel", tone: "accent", module: "doctors" },
    { at: 17, title: "NABL audit prep", detail: "Internal audit next Tuesday", tone: "neutral" },
    { at: 18, title: "Doctor statements", detail: "7 referring doctors", count: 7, tone: "ok", module: "doctors" },
  ],
  activity: [
    { time: "11:32 AM", text: "Critical Caller reached Dr. Joshi: potassium 6.8, Fatima Qureshi", tone: "late" },
    { time: "11:10 AM", text: "Rekha's cold box logged 6.2°C on the way back from Rau", tone: "ok" },
    { time: "10:48 AM", text: "TAT Watcher: Mohit Saini's Widal is over promised time", tone: "warn" },
    { time: "10:15 AM", text: "Route Planner moved the 10:00 Palasia slot to Deepika", tone: "info" },
    { time: "9:40 AM", text: "Shubh Hospital sent 18 inpatient samples", tone: "neutral" },
    { time: "7:30 AM", text: "cobas e411 TSH control level 2 out of range; rerun queued", tone: "late" },
  ],
  asks: [
    { q: "Which samples are running late?", a: `${OVER} sample is past its promise: Mohit Saini (MPL-24316, Widal + CBC) at 205 minutes against 180. It sat in accessioning at the Rajwada centre. Next closest: Om Prakash Yadav's KFT at 64 of 120 minutes, and Fatima Qureshi's electrolytes at 88 of 120 (already validated, critical).`, sources: ["LIS", "TAT Watcher"] },
    { q: "Any critical values today?", a: `${CRIT} so far:\n• Fatima Qureshi, potassium 6.8 mmol/L: Dr. Joshi called at 11:32, acknowledged.\n• Arjun Malviya (9 yrs), platelets 18,000: Shishu Care Clinic informed.\n• Ramesh Tiwari, Hb 5.4 g/dL: waiting for your signature before the call.\nAll three are logged in the critical register for NABL.`, sources: ["Critical register", "Analyser feed"] },
    { q: "How are home collections going?", a: "132 booked today, 41 before noon across 4 phlebotomists. 3 are collected and on the way back, 2 phlebotomists are on the road now. Rekha's cold box is at 6.2°C. Route Planner moved one Palasia slot to Deepika to save 22 minutes.", sources: ["Bookings", "Route Planner"] },
    { q: "Which doctors are referring less?", a: "Dr. Priti Mehta dropped from 131 to 118 referrals (−10%) and Dr. Sameer Verma from 92 to 87. Dr. Neha Kothari is up from 41 to 64 after the antenatal panel. Dr. Mehta's clinic raised 2 report complaints this month, both thyroid delays.", sources: ["Referral ledger", "Complaints"] },
    { q: "Is the TSH problem fixed?", a: "Not yet. The level 2 control read 6.9 against a target of 5.2 ± 0.8 at 7:30 AM. Swati has recalibrated and the rerun is due by 11:30. 27 thyroid samples are on hold; none has crossed its promised time yet.", sources: ["QC log", "cobas e411"] },
  ],
  run: {
    label: "Runs every 5 minutes. You can also run it now.",
    title: "TAT Watcher",
    steps: [
      { text: "Read 486 samples and their promised times", result: `${OVER} over, 6 within 20 minutes` },
      { text: "Check analyser queues and QC", result: "Biochem at 88%, cobas TSH on hold" },
      { text: "Check phlebotomist routes and cold boxes", result: "2 on the road, all boxes under 8°C" },
      { text: "Check critical values against call log", result: `${CRIT} critical, 2 doctors called` },
      { text: "Draft patient and doctor messages", result: "1 apology, 27 thyroid hold notes" },
    ],
    outcome: "Sign Ramesh Tiwari's Hb so the doctor can be called, and send Mohit Saini the new 12:15 time. Thyroid reports go out once the TSH rerun passes.",
    actions: ["Sign critical reports", "Send apology to Mohit Saini", "Hold thyroid reports", "Call Dr. Jain's nursing home"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function DiagnosticLabDesk() {
  const [samples, setSamples] = React.useState(seedSamples);
  const crit = samples.filter((s) => s.critical).length;
  const modules: DeskModule[] = [
    {
      id: "journey",
      label: "Sample journey",
      count: crit,
      title: "Sample journey",
      blurb: "Every sample from booking to report, with the clock that matters to the patient",
      icon: TestTube,
      notes: ["Each card is a sample, coloured by its tube tops. The ring is the turnaround clock: time used against time promised.", "Red rings are over the promise. A siren means a critical value.", "Click a sample to move it on, call the doctor or message the patient."],
      render: () => <Journey samples={samples} setSamples={setSamples} />,
    },
    { id: "home", label: "Home collection", count: bookings.filter((b) => b.state === "Booked").length, title: "Home collection", blurb: "Today's slots by phlebotomist, from booking to drop at the lab", icon: Bike, render: () => <HomeTab /> },
    { id: "tat", label: "TAT & machines", title: "TAT & machines", blurb: "Turnaround by department and hour, analyser load and QC", icon: Clock, render: () => <TatTab /> },
    { id: "doctors", label: "Doctor referrals", title: "Doctor referrals", blurb: "Who sends patients, how many, and who is slipping", icon: Stethoscope, render: () => <DoctorsTab /> },
    { id: "team", label: "People", title: "People", blurb: "Pathologists, lab, phlebotomists and front desk", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "AI agents watching the clock, calling doctors and sending reports", icon: Sparkles, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "LIS, analysers, WhatsApp and Tally", icon: Send, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: sample journey ---------------- */

function TatRing({ used, tat, size = 34 }: { used: number; tat: number; size?: number }) {
  const pct = Math.min(1, used / tat);
  const over = used > tat;
  const color = over ? "var(--d-late)" : pct > 0.75 ? "var(--d-warn)" : "var(--d-ok)";
  const r = size / 2 - 3;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90 shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--d-sunk)" strokeWidth="3.5" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${pct * c} ${c}`} style={{ transition: "stroke-dasharray 600ms ease" }} />
    </svg>
  );
}

const mins = (m: number) => (m >= 120 ? `${Math.floor(m / 60)}h ${Math.round(m % 60)}m` : `${Math.round(m)}m`);

function Journey({ samples, setSamples }: { samples: Sample[]; setSamples: React.Dispatch<React.SetStateAction<Sample[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [src, setSrc] = React.useState<"All" | Sample["source"]>("All");
  const [signed, setSigned] = React.useState<Set<string>>(new Set());
  const received = useDrift(486, 1.2, 2600);

  React.useEffect(() => {
    const id = window.setInterval(() => setSamples((cur) => cur.map((s) => (s.stage > 0 && s.stage < 6 ? { ...s, used: s.used + 1 } : s))), 4000);
    return () => window.clearInterval(id);
  }, [setSamples]);

  const s = samples.find((x) => x.id === open) ?? null;
  const shown = samples.filter((x) => src === "All" || x.source === src);
  const move = (id: string, stage: number) => setSamples((cur) => cur.map((x) => (x.id === id ? { ...x, stage, used: stage === 1 && x.used === 0 ? 1 : x.used } : x)));
  const crit = samples.filter((x) => x.critical);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Samples received" value={Math.round(received)} delta="+8%" hint="vs last Tuesday" icon={TestTube} trend={[380, 402, 431, 418, 446, 459, received]} />
        <Stat label="Over promised time" value={samples.filter((x) => x.stage < 6 && x.used > x.tat).length} hint="patients waiting longer than told" icon={Clock} tone="late" />
        <Stat label="Critical values" value={crit.length} hint={`${signed.size} signed by you`} icon={Siren} tone="late" />
        <Stat label="Reports out today" value="318" delta="+21" icon={FileText} tone="ok" trend={[40, 92, 150, 204, 251, 290, 318]} />
      </div>

      <Panel live title="Sample journey" sub="Live samples moving from booking to report. The ring is the turnaround clock." action={<Segmented size="sm" options={["All", "Home", "Centre", "Hospital"] as const} value={src} onChange={setSrc} />}>
        <div className="desk-scroll -mx-5 overflow-x-auto px-5 pb-1">
          <div className="grid min-w-[980px] grid-cols-7 gap-2">
            {STAGES.map((st, i) => {
              const list = shown.filter((x) => x.stage === i);
              return (
                <div key={st} className="flex flex-col rounded-[14px] bg-d-sunk/70 p-2">
                  <div className="mb-2 flex items-center justify-between px-1">
                    <span className="text-[11.5px] font-semibold">{st}</span>
                    <span className="tnum font-mono text-[11px] text-d-mute">{list.length}</span>
                  </div>
                  <div className="relative mb-2 h-[3px] rounded-full bg-d-line">
                    <span className="absolute inset-y-0 left-0 rounded-full bg-d-accent" style={{ width: `${((i + 1) / STAGES.length) * 100}%` }} />
                  </div>
                  <div className="space-y-2">
                    {list.map((x) => {
                      const over = x.used > x.tat && x.stage < 6;
                      return (
                        <button
                          key={x.id}
                          type="button"
                          onClick={() => setOpen(x.id)}
                          className="desk-rise block w-full rounded-[10px] border bg-d-panel p-2 text-left transition-transform hover:-translate-y-0.5"
                          style={{ borderColor: x.critical ? "var(--d-late)" : over ? "color-mix(in oklab, var(--d-late) 50%, var(--d-line))" : "var(--d-line)" }}
                        >
                          <div className="flex items-start gap-2">
                            <div className="relative">
                              <TatRing used={x.used} tat={x.tat} />
                              {x.critical && <Siren className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 text-d-late" />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[12px] font-semibold">{x.patient}</p>
                              <p className="truncate font-mono text-[10px] text-d-mute">{x.id.slice(4)}</p>
                            </div>
                          </div>
                          <div className="mt-1.5 flex items-center justify-between gap-1">
                            <span className="flex gap-[3px]">
                              {x.tubes.map((t, k) => (
                                <span key={k} title={tubeName[t]} className="h-3.5 w-1.5 rounded-b-full rounded-t-[1px] ring-1 ring-black/10" style={{ background: tubeColor[t] }} />
                              ))}
                            </span>
                            <span className="tnum font-mono text-[10px]" style={{ color: over ? "var(--d-late)" : "var(--d-mute)" }}>
                              {x.stage === 0 ? "slot 7:00" : `${mins(x.used)} / ${mins(x.tat)}`}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-[12px] text-d-mute">
          {(Object.keys(tubeColor) as Tube[]).map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5">
              <span className="h-3 w-1.5 rounded-b-full" style={{ background: tubeColor[t] }} /> {t}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <Siren className="h-3.5 w-3.5 text-d-late" /> critical value
          </span>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <Panel icon={Siren} title="Critical values" sub="Doctor must be told within 15 minutes; every call is logged for NABL">
          <ul className="space-y-2">
            {crit.map((x) => (
              <li key={x.id} className="flex flex-wrap items-center gap-3 rounded-[12px] border border-d-line p-3">
                <AlertTriangle className="h-4 w-4 text-d-late" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-semibold">{x.critical}</p>
                  <p className="text-[12px] text-d-mute">
                    {x.patient} ({x.age}) · {x.doctor} · {x.where}
                  </p>
                </div>
                {signed.has(x.id) ? (
                  <Pill tone="ok">Signed · doctor called</Pill>
                ) : (
                  <Btn
                    size="sm"
                    variant="solid"
                    onClick={() => {
                      setSigned((cur) => new Set(cur).add(x.id));
                      toast.success(`Signed: ${x.critical}`, { description: `Critical Caller is ringing ${x.doctor} now.` });
                      desk.log(`Critical value signed for ${x.patient}, ${x.doctor} called`, "late");
                    }}
                  >
                    Sign and call
                  </Btn>
                )}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Samples by hour" sub="Received today vs last Tuesday">
          <AreaChart
            labels={["7", "8", "9", "10", "11", "12", "1"].map((h) => `${h}:00`)}
            series={[
              { name: "Today", data: [38, 92, 118, 96, 74, 41, 27], tone: "accent" },
              { name: "Last Tuesday", data: [31, 84, 109, 92, 66, 44, 25], tone: "neutral", dashed: true },
            ]}
            height={180}
          />
        </Panel>
      </div>

      <Sheet
        open={!!s}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={s ? `${s.id} · ${s.source} · ${s.where}` : ""}
        title={s?.patient ?? ""}
        sub={s ? `${s.age} · ${s.tests} · ${s.doctor}` : ""}
        footer={
          s && (
            <>
              <Btn
                icon={MessageCircle}
                onClick={() => {
                  toast.success("Patient updated on WhatsApp", { description: s.stage === 6 ? "Report link re-sent." : `Expected report by ${s.used > s.tat ? "12:15 PM, with an apology" : "the promised time"}.` });
                  desk.log(`WhatsApp update sent to ${s.patient}`);
                }}
              >
                Message patient
              </Btn>
              {s.stage < 6 && (
                <Btn
                  variant="solid"
                  onClick={() => {
                    move(s.id, s.stage + 1);
                    toast.success(`${s.id}: ${STAGES[s.stage + 1]}`, { description: s.stage + 1 === 6 ? `Report sent to ${s.patient} and ${s.doctor}.` : "Clock keeps running." });
                    desk.log(`${s.id} moved to ${STAGES[s.stage + 1]}`, s.stage + 1 === 6 ? "ok" : "info");
                  }}
                >
                  Move to {STAGES[s.stage + 1]}
                </Btn>
              )}
            </>
          )
        }
      >
        {s && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <TatRing used={s.used} tat={s.tat} size={64} />
              <KV items={[{ k: "Time used", v: mins(s.used) }, { k: "Promised", v: mins(s.tat) }, { k: "Bill", v: inr(s.amount) }, { k: "Stage", v: <Pill tone={s.used > s.tat && s.stage < 6 ? "late" : "accent"}>{STAGES[s.stage]}</Pill> }]} />
            </div>
            {s.critical && (
              <div className="rounded-[12px] border border-d-late bg-[color-mix(in_oklab,var(--d-late)_8%,var(--d-panel))] p-3 text-[13px]">
                <p className="font-semibold text-d-late">Critical: {s.critical}</p>
                <p className="mt-1 text-d-mute">Repeat on the same sample matched. {s.doctor} to be informed before the report goes out.</p>
                <Btn
                  size="sm"
                  className="mt-2"
                  icon={Phone}
                  onClick={() => {
                    setSigned((cur) => new Set(cur).add(s.id));
                    toast.success(`Calling ${s.doctor}`, { description: "Call recorded in the critical register." });
                    desk.log(`Critical call to ${s.doctor} for ${s.patient}`, "late");
                  }}
                >
                  Call doctor now
                </Btn>
              </div>
            )}
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Journey</p>
              <ol className="space-y-1.5">
                {STAGES.map((st, i) => (
                  <li key={st} className="flex items-center gap-3 text-[13px]">
                    <span className={`h-2.5 w-2.5 rounded-full ${i < s.stage ? "bg-d-ok" : i === s.stage ? "bg-d-accent" : "bg-d-line"}`} />
                    <span className={`flex-1 ${i > s.stage ? "text-d-mute" : ""}`}>{st}</span>
                    {st === "In transit" && s.source === "Home" && i <= s.stage && (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-d-mute">
                        <Thermometer className="h-3 w-3" /> 6.2°C
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Tubes</p>
              <ul className="space-y-1 text-[12.5px]">
                {s.tubes.map((t, k) => (
                  <li key={k} className="flex items-center gap-2">
                    <span className="h-3.5 w-1.5 rounded-b-full" style={{ background: tubeColor[t] }} /> {tubeName[t]}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Home collection ---------------- */

function HomeTab() {
  const desk = useDesk();
  const [items, setItems] = React.useState(bookings);
  const [open, setOpen] = React.useState<Booking | null>(null);
  const cols: { id: Booking["state"]; label: string; tone: Tone }[] = [
    { id: "Booked", label: "Booked", tone: "neutral" },
    { id: "On the way", label: "Phlebo on the way", tone: "info" },
    { id: "Collected", label: "Collected", tone: "accent" },
    { id: "At lab", label: "Dropped at lab", tone: "ok" },
  ];
  const phlebos = ["Sanjay", "Rekha", "Imran", "Deepika"];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Booked today" value="132" delta="+14" icon={MapPin} trend={[96, 104, 110, 118, 121, 118, 132]} />
        <Stat label="On the road now" value={items.filter((b) => b.state === "On the way").length} hint="phlebotomists" icon={Bike} tone="info" />
        <Stat label="Paid by UPI link" value="84%" delta="+6 pts" icon={IndianRupee} tone="ok" />
        <Stat label="Cold box temperature" value="6.2°C" hint="safe 2–8°C" icon={Thermometer} tone="ok" />
      </div>
      <Panel title="Today's slots" sub="Drag a card to move it on. Click for the address and actions.">
        <Board
          columns={cols.map((c) => ({ id: c.id, label: c.label, tone: c.tone }))}
          items={items}
          itemKey={(b) => b.id}
          getColumn={(b) => b.state}
          onMove={(key, col) => {
            setItems((cur) => cur.map((b) => (b.id === key ? { ...b, state: col as Booking["state"] } : b)));
            desk.log(`${key} moved to ${col}`);
          }}
          renderCard={(b) => (
            <button type="button" onClick={() => setOpen(b)} className="w-full text-left">
              <p className="flex items-center justify-between text-[13px] font-semibold">
                {b.patient} <span className="font-mono text-[11px] text-d-mute">{b.slot}</span>
              </p>
              <p className="text-[12px] text-d-mute">
                {b.area} · {b.tests}
              </p>
              <p className="mt-1 flex items-center justify-between text-[11.5px]">
                <Pill tone="accent">{b.phlebo}</Pill>
                <span className="tnum font-mono">{inr(b.amount)}</span>
              </p>
            </button>
          )}
        />
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Slots by phlebotomist" sub="Before noon">
          <HBars data={phlebos.map((p) => ({ label: p, value: items.filter((b) => b.phlebo === p).length + [8, 7, 6, 7][phlebos.indexOf(p)], sub: `${items.filter((b) => b.phlebo === p && b.state === "Booked").length} still to visit` }))} />
        </Panel>
        <Panel title="Bookings by source" sub="Last 7 days">
          <Bars height={180} data={["WhatsApp", "Call", "Website", "Doctor", "Repeat"].map((l, i) => ({ label: l, value: [312, 188, 141, 96, 77][i], tone: i === 0 ? "accent" : "neutral" }))} />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.id} · slot ${open.slot}` : ""}
        title={open?.patient ?? ""}
        sub={open ? `${open.area} · ${open.tests}` : ""}
        footer={
          open && (
            <>
              <Btn
                onClick={() => {
                  const next = phlebos[(phlebos.indexOf(open.phlebo) + 1) % phlebos.length];
                  setItems((cur) => cur.map((b) => (b.id === open.id ? { ...b, phlebo: next } : b)));
                  toast.success(`${open.id} given to ${next}`, { description: "Route Planner re-sequenced both routes." });
                  desk.log(`${open.id} re-assigned to ${next}`);
                  setOpen(null);
                }}
              >
                Give to another phlebo
              </Btn>
              <Btn
                variant="solid"
                icon={MessageCircle}
                onClick={() => {
                  toast.success("ETA sent", { description: `${open.patient}: ${open.phlebo} arrives in about 15 minutes. Please stay fasting.` });
                  desk.log(`ETA sent to ${open.patient}`);
                }}
              >
                Send ETA on WhatsApp
              </Btn>
            </>
          )
        }
      >
        {open && <KV items={[{ k: "Phlebotomist", v: open.phlebo }, { k: "Status", v: open.state }, { k: "Amount", v: inr(open.amount) }, { k: "Payment", v: open.amount > 2000 ? "UPI link paid" : "Collect at home" }]} />}
      </Sheet>
    </div>
  );
}

/* ---------------- TAT & machines ---------------- */

function TatTab() {
  const desk = useDesk();
  const [qc, setQc] = React.useState(analysers);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="On-time reports" value="93%" delta="+2 pts" icon={CheckCheck} tone="ok" trend={[88, 89, 91, 90, 92, 91, 93]} />
        <Stat label="Average CBC" value="52 min" hint="promise 90" icon={Clock} />
        <Stat label="Average biochem" value="2h 6m" hint="promise 3h" icon={FlaskConical} />
        <Stat label="Samples on hold" value="27" hint="thyroid, QC rerun" icon={AlertTriangle} tone="warn" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {qc.map((a) => (
          <article key={a.name} className="desk-card desk-rise p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[15px] font-semibold">{a.name}</p>
                <p className="text-[12px] text-d-mute">{a.dept}</p>
              </div>
              <Pill tone={a.tone}>{a.tone === "late" ? "QC fail" : "Running"}</Pill>
            </div>
            <p className="mt-3 tnum font-mono text-[24px] font-semibold">
              {a.run}
              <span className="text-[12px] text-d-mute"> tests today</span>
            </p>
            <Meter value={a.load} tone={a.load > 85 ? "warn" : "accent"} className="mt-2" />
            <p className="mt-1 text-[11.5px] text-d-mute">
              {a.load}% load · QC {a.qc}
            </p>
            {a.tone === "late" && (
              <Btn
                size="sm"
                variant="solid"
                className="mt-3"
                onClick={() => {
                  setQc((cur) => cur.map((x) => (x.name === a.name ? { ...x, tone: "ok", qc: "Rerun passed 11:24 AM" } : x)));
                  toast.success("TSH control passed", { description: "27 thyroid samples released to the worklist." });
                  desk.log("cobas e411 TSH rerun passed, 27 samples released", "ok");
                }}
              >
                Record rerun passed
              </Btn>
            )}
          </article>
        ))}
      </div>
      <Panel title="Average turnaround by department and hour" sub="Minutes from receipt to validation. Click a cell for detail.">
        <HeatGrid rows={["Haematology", "Biochemistry", "Immunoassay", "Coagulation"]} cols={tatHours} values={tatGrid} format={(v) => `${v}`} onCell={(r, c) => toast(`${["Haematology", "Biochemistry", "Immunoassay", "Coagulation"][r]} at ${tatHours[c]}:00`, { description: `${tatGrid[r][c]} minutes average` })} />
      </Panel>
    </div>
  );
}

/* ---------------- Doctor referrals ---------------- */

function DoctorsTab() {
  const desk = useDesk();
  const [open, setOpen] = React.useState<Doctor | null>(null);
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Referred patients, this month" value={doctorsList.reduce((a, d) => a + d.month, 0)} delta="+5%" icon={Stethoscope} />
        <Stat label="Referred billing" value={inr(doctorsList.reduce((a, d) => a + d.revenue, 0), { compact: true })} icon={IndianRupee} tone="ok" />
        <Stat label="Doctors slipping" value={doctorsList.filter((d) => d.month < d.last).length} hint="fewer than last month" icon={AlertTriangle} tone="warn" />
        <Stat label="Report complaints" value={doctorsList.reduce((a, d) => a + d.reports, 0)} hint="all thyroid delays" icon={FileText} tone="late" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <Panel title="Referring doctors" sub="Click a doctor for their month and a statement">
          <DataTable
            rows={doctorsList}
            rowKey={(d) => d.name}
            onRow={setOpen}
            search={(d) => `${d.name} ${d.clinic}`}
            searchPlaceholder="Search doctor or clinic"
            bulk={[{ label: "Send monthly statement", run: (k) => { setSent((s) => new Set([...s, ...k])); toast.success(`${k.length} statements sent`); desk.log(`${k.length} doctor statements sent`); } }]}
            columns={[
              { key: "n", label: "Doctor", render: (d) => <span className="font-medium">{d.name}</span>, sort: (d) => d.name },
              { key: "c", label: "Clinic", render: (d) => <span className="text-d-mute">{d.clinic}</span>, wide: true },
              { key: "m", label: "This month", align: "right", render: (d) => <span className="tnum font-mono">{d.month}</span>, sort: (d) => d.month },
              { key: "t", label: "Change", align: "right", render: (d) => <span className="tnum font-mono" style={{ color: d.month >= d.last ? "var(--d-ok)" : "var(--d-late)" }}>{d.month >= d.last ? "+" : ""}{Math.round(((d.month - d.last) / d.last) * 100)}%</span>, sort: (d) => d.month / d.last },
              { key: "r", label: "Billing", align: "right", render: (d) => <span className="tnum font-mono">{inr(d.revenue, { compact: true })}</span>, sort: (d) => d.revenue },
              { key: "s", label: "", render: (d) => (sent.has(d.name) ? <Pill tone="info">Statement sent</Pill> : d.reports ? <Pill tone="late">{d.reports} complaint</Pill> : null) },
            ]}
          />
        </Panel>
        <Panel title="Referrals by doctor" sub="This month">
          <HBars data={[...doctorsList].sort((a, b) => b.month - a.month).map((d) => ({ label: d.name.replace("Dr. ", ""), value: d.month, tone: d.month < d.last ? "warn" : "accent" }))} />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow="Referring doctor"
        title={open?.name ?? ""}
        sub={open?.clinic}
        footer={
          open && (
            <>
              <Btn icon={Sparkles} onClick={() => desk.openAsk("Which doctors are referring less?")}>
                Ask why
              </Btn>
              <Btn
                variant="solid"
                icon={Send}
                onClick={() => {
                  setSent((s) => new Set(s).add(open.name));
                  toast.success("Statement sent", { description: `${open.month} patients, ${inr(open.revenue)} billed` });
                  desk.log(`Statement sent to ${open.name}`);
                  setOpen(null);
                }}
              >
                Send statement
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "This month", v: `${open.month} patients` }, { k: "Last month", v: `${open.last}` }, { k: "Billing", v: inr(open.revenue) }, { k: "Complaints", v: open.reports || "None" }]} />
            <Bars height={150} data={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m, i) => ({ label: m, value: Math.round(open.last * [0.82, 0.9, 0.95, 1.02, 1, open.month / open.last][i]), tone: i === 5 ? "accent" : "neutral" }))} />
          </div>
        )}
      </Sheet>
    </div>
  );
}
