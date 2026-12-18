"use client";

import * as React from "react";
import { cn } from "cn";
import { toast } from "sonner";
import {
  Activity,
  CalendarCheck,
  Check,
  Dumbbell,
  HeartPulse,
  House,
  IndianRupee,
  MessageCircle,
  Repeat,
  Route,
  Send,
  Timer,
  TrendingDown,
  Users,
  Video,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut, Sparkline } from "../charts";
import { AgingBar, Board, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, Field, inputClass, inr, KV, Meter, Modal, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Punarvas Physio Care, Kochi. Fictional physiotherapy and rehab practice.
   Two centres (Kadavanthra, Edappally) plus home visits across the city.
   ============================================================ */

const PHASES = ["Protect", "Mobilise", "Strengthen", "Return"] as const;
type Group = "Post-op" | "Spine & joints" | "Sports" | "Neuro";

type Plan = {
  id: string;
  name: string;
  age: number;
  condition: string;
  group: Group;
  therapist: string;
  centre: "Kadavanthra" | "Edappally" | "Home";
  planned: number;
  done: number;
  missed: number;
  pain: number[];
  goal: { label: string; now: number; target: number; unit: string };
  next: string;
  phone: string;
  note: string;
};

const seedPlans: Plan[] = [
  { id: "PV-1182", name: "Thomas Kurian", age: 58, condition: "Total knee replacement, right", group: "Post-op", therapist: "Nikhil Varghese", centre: "Edappally", planned: 24, done: 14, missed: 1, pain: [7, 6, 6, 5, 4, 4, 3], goal: { label: "Knee bend", now: 98, target: 120, unit: "°" }, next: "Today 10:30", phone: "98470 21844", note: "Stairs still painful going down. Started step-ups this week." },
  { id: "PV-1191", name: "Fathima Rasheed", age: 34, condition: "Frozen shoulder, left", group: "Spine & joints", therapist: "Reshma Thomas", centre: "Kadavanthra", planned: 20, done: 9, missed: 2, pain: [8, 7, 7, 6, 6, 5], goal: { label: "Arm lift sideways", now: 110, target: 170, unit: "°" }, next: "Today 4:00", phone: "95443 10297", note: "Missed 2 sessions during Ramzan. Home exercises not being done at night." },
  { id: "PV-1164", name: "Arjun Menon", age: 24, condition: "ACL reconstruction, left knee", group: "Sports", therapist: "Anoop Krishnan", centre: "Kadavanthra", planned: 30, done: 19, missed: 0, pain: [5, 4, 3, 3, 2, 2, 1], goal: { label: "Single-leg hop", now: 78, target: 90, unit: "%" }, next: "Today 6:30", phone: "97461 55320", note: "State-level footballer. Return-to-play test planned for week 26." },
  { id: "PV-1149", name: "Mary Joseph", age: 67, condition: "Stroke, right side weakness", group: "Neuro", therapist: "Lakshmi Prasad", centre: "Home", planned: 36, done: 12, missed: 3, pain: [3, 3, 2, 3, 2, 2], goal: { label: "Balance score", now: 32, target: 48, unit: "/56" }, next: "Today 11:00 · Kakkanad", phone: "94470 83126", note: "Daughter-in-law is the carer. Walks with a quad cane; wants to reach church on her own." },
  { id: "PV-1203", name: "Rahul Pillai", age: 41, condition: "Slipped disc, L4-L5", group: "Spine & joints", therapist: "Dr. Anju Mathew", centre: "Edappally", planned: 12, done: 10, missed: 0, pain: [8, 7, 5, 4, 3, 3, 2], goal: { label: "Straight-leg raise", now: 74, target: 90, unit: "°" }, next: "Thu 7:30 AM", phone: "98950 44712", note: "IT job, 10 hours sitting. Ergonomic chair advice given. 2 sessions left in package." },
  { id: "PV-1210", name: "Sneha Nair", age: 29, condition: "Ankle sprain, grade 2", group: "Sports", therapist: "Anoop Krishnan", centre: "Kadavanthra", planned: 10, done: 4, missed: 0, pain: [6, 5, 4, 4], goal: { label: "Ankle bend up", now: 12, target: 20, unit: "°" }, next: "Today 5:30", phone: "90373 61205", note: "Marathon runner, Kochi half in 9 weeks. Wants a running plan." },
  { id: "PV-1172", name: "K. Gopalakrishnan", age: 72, condition: "Hip replacement, left", group: "Post-op", therapist: "Jibin Joseph", centre: "Home", planned: 24, done: 6, missed: 2, pain: [7, 7, 6, 6, 5], goal: { label: "Hip bend", now: 70, target: 100, unit: "°" }, next: "Today 9:00 · Vyttila", phone: "94461 20033", note: "Diabetic. Son abroad, pays by UPI. Walker at home, aiming for a stick by week 8." },
  { id: "PV-1155", name: "Aisha Beevi", age: 51, condition: "Neck spondylosis", group: "Spine & joints", therapist: "Reshma Thomas", centre: "Kadavanthra", planned: 10, done: 9, missed: 0, pain: [7, 6, 5, 4, 3, 3, 3], goal: { label: "Neck turn", now: 66, target: 80, unit: "°" }, next: "Today 12:00", phone: "98472 90418", note: "Teacher. Last session of package today; renewal needed to finish the plan." },
  { id: "PV-1198", name: "Devika Suresh", age: 16, condition: "Mild scoliosis, school posture", group: "Spine & joints", therapist: "Nikhil Varghese", centre: "Edappally", planned: 20, done: 11, missed: 1, pain: [3, 3, 2, 2, 2], goal: { label: "Plank hold", now: 55, target: 90, unit: "s" }, next: "Sat 9:30", phone: "94953 27716", note: "Board exams in March. Parents want weekend slots only." },
  { id: "PV-1137", name: "Benny Chacko", age: 63, condition: "Parkinson's, walking and balance", group: "Neuro", therapist: "Lakshmi Prasad", centre: "Home", planned: 40, done: 22, missed: 1, pain: [2, 2, 2, 2, 2], goal: { label: "10 m walk speed", now: 0.86, target: 1.2, unit: " m/s" }, next: "Tomorrow 10:00 · Aluva", phone: "98461 77290", note: "Two falls in August, none since starting. Freezing at doorways improving with cues." },
];

function phaseOf(p: Plan) {
  return Math.min(PHASES.length - 1, Math.floor((p.done / p.planned) * PHASES.length));
}
function riskOf(p: Plan): Tone {
  if (p.missed >= 2) return "late";
  const trend = p.pain[p.pain.length - 1] - p.pain[Math.max(0, p.pain.length - 3)];
  if (trend >= 0 && p.pain[p.pain.length - 1] >= 5) return "warn";
  return "ok";
}

type SessionStatus = "Booked" | "Checked in" | "In session" | "Done" | "No-show";
type Session = { id: string; at: string; patient: string; therapist: string; where: string; kind: string; status: SessionStatus };
const seedSessions: Session[] = [
  { id: "S1", at: "7:30 AM", patient: "Vinod Thampi", therapist: "Nikhil Varghese", where: "Edappally", kind: "Back pain, follow-up", status: "Done" },
  { id: "S2", at: "9:00 AM", patient: "K. Gopalakrishnan", therapist: "Jibin Joseph", where: "Home · Vyttila", kind: "Hip rehab", status: "Done" },
  { id: "S3", at: "9:30 AM", patient: "Leena Abraham", therapist: "Reshma Thomas", where: "Kadavanthra", kind: "Plantar fasciitis", status: "No-show" },
  { id: "S4", at: "10:30 AM", patient: "Thomas Kurian", therapist: "Nikhil Varghese", where: "Edappally", kind: "Knee replacement", status: "In session" },
  { id: "S5", at: "11:00 AM", patient: "Mary Joseph", therapist: "Lakshmi Prasad", where: "Home · Kakkanad", kind: "Stroke rehab", status: "Checked in" },
  { id: "S6", at: "11:30 AM", patient: "Joseph Mathai", therapist: "Dr. Anju Mathew", where: "Edappally", kind: "New assessment, shoulder", status: "Booked" },
  { id: "S7", at: "12:00 PM", patient: "Aisha Beevi", therapist: "Reshma Thomas", where: "Kadavanthra", kind: "Neck, last of package", status: "Booked" },
  { id: "S8", at: "4:00 PM", patient: "Fathima Rasheed", therapist: "Reshma Thomas", where: "Kadavanthra", kind: "Frozen shoulder", status: "Booked" },
  { id: "S9", at: "5:00 PM", patient: "Shibu Varkey", therapist: "Nikhil Varghese", where: "Edappally", kind: "Tennis elbow", status: "Booked" },
  { id: "S10", at: "5:30 PM", patient: "Sneha Nair", therapist: "Anoop Krishnan", where: "Kadavanthra", kind: "Ankle sprain", status: "Booked" },
  { id: "S11", at: "6:30 PM", patient: "Arjun Menon", therapist: "Anoop Krishnan", where: "Kadavanthra", kind: "ACL, agility drills", status: "Booked" },
  { id: "S12", at: "7:00 PM", patient: "Priya Varma", therapist: "Dr. Anju Mathew", where: "Edappally", kind: "Post-natal back care", status: "Booked" },
];
const NEXT_STATUS: Record<SessionStatus, SessionStatus | null> = { Booked: "Checked in", "Checked in": "In session", "In session": "Done", Done: null, "No-show": "Booked" };
const statusTone: Record<SessionStatus, Tone> = { Booked: "neutral", "Checked in": "info", "In session": "accent", Done: "ok", "No-show": "late" };

type Visit = { id: string; patient: string; area: string; therapist: string; at: string; fee: number; km: number; col: string };
const seedVisits: Visit[] = [
  { id: "HV-418", patient: "K. Gopalakrishnan", area: "Vyttila", therapist: "Jibin Joseph", at: "9:00 AM", fee: 900, km: 6, col: "done" },
  { id: "HV-419", patient: "Mary Joseph", area: "Kakkanad", therapist: "Lakshmi Prasad", at: "11:00 AM", fee: 1100, km: 11, col: "way" },
  { id: "HV-420", patient: "Saramma Varghese", area: "Thrippunithura", therapist: "Jibin Joseph", at: "12:30 PM", fee: 1000, km: 9, col: "assigned" },
  { id: "HV-421", patient: "P. K. Raghavan", area: "Fort Kochi", therapist: "Jibin Joseph", at: "3:00 PM", fee: 1200, km: 14, col: "assigned" },
  { id: "HV-422", patient: "Annamma Kurian", area: "Kaloor", therapist: "Lakshmi Prasad", at: "4:00 PM", fee: 900, km: 5, col: "assigned" },
  { id: "HV-423", patient: "Ravi Shankar", area: "Aluva", therapist: "—", at: "Requested 5 PM", fee: 1300, km: 18, col: "requested" },
  { id: "HV-424", patient: "Elsy Paul", area: "Palarivattom", therapist: "—", at: "Requested tomorrow AM", fee: 900, km: 4, col: "requested" },
];
const VISIT_COLS = [
  { id: "requested", label: "Requested", tone: "warn" as Tone, hint: "From WhatsApp and calls" },
  { id: "assigned", label: "Assigned", tone: "info" as Tone },
  { id: "way", label: "On the way", tone: "accent" as Tone },
  { id: "done", label: "Visited", tone: "ok" as Tone },
];

type Pack = { id: string; patient: string; pack: string; total: number; used: number; price: number; paid: number; days: number };
const seedPacks: Pack[] = [
  { id: "PK-301", patient: "Aisha Beevi", pack: "10-session clinic", total: 10, used: 9, price: 6500, paid: 6500, days: 0 },
  { id: "PK-298", patient: "Rahul Pillai", pack: "12-session spine", total: 12, used: 10, price: 8400, paid: 8400, days: 0 },
  { id: "PK-305", patient: "K. Gopalakrishnan", pack: "12 home visits", total: 12, used: 6, price: 10800, paid: 5400, days: 18 },
  { id: "PK-287", patient: "Mary Joseph", pack: "24 home visits, neuro", total: 24, used: 12, price: 24000, paid: 12000, days: 34 },
  { id: "PK-311", patient: "Fathima Rasheed", pack: "20-session clinic", total: 20, used: 9, price: 12000, paid: 6000, days: 12 },
  { id: "PK-276", patient: "Benny Chacko", pack: "24 home visits, neuro", total: 24, used: 22, price: 24000, paid: 24000, days: 0 },
  { id: "PK-309", patient: "Thomas Kurian", pack: "24-session post-op", total: 24, used: 14, price: 14400, paid: 14400, days: 0 },
  { id: "PK-292", patient: "Arjun Menon", pack: "Sports rehab 30", total: 30, used: 19, price: 21000, paid: 10500, days: 46 },
  { id: "PK-313", patient: "Sneha Nair", pack: "10-session clinic", total: 10, used: 4, price: 6500, paid: 6500, days: 0 },
  { id: "PK-280", patient: "Devika Suresh", pack: "20-session clinic", total: 20, used: 11, price: 12000, paid: 4000, days: 63 },
];

const team: TeamMember[] = [
  { name: "Dr. Anju Mathew", role: "Founder, physiotherapist (MPT Ortho)", status: "Busy", load: 90, focus: "New assessments and the two tough spine cases", tasks: [{ title: "Assess Joseph Mathai, shoulder", due: "11:30" }, { title: "Sign 3 discharge summaries", due: "2:00" }, { title: "Ortho referral lunch, Dr. Prem", due: "1:00", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
  { name: "Nikhil Varghese", role: "Senior physio, Edappally", status: "On floor", load: 84, focus: "Thomas Kurian's knee; 2 post-op plans ending this week", tasks: [{ title: "Re-measure knee bend for PV-1182", due: "11:00" }, { title: "Update Devika's plank plan", due: "Sat" }], week: [1, 1, 1, 1, 1, 0], since: "2017" },
  { name: "Reshma Thomas", role: "Physio, Kadavanthra", status: "On floor", load: 78, focus: "Shoulder and neck caseload; Leena no-showed at 9:30", tasks: [{ title: "Call Leena Abraham to rebook", due: "now" }, { title: "Aisha's renewal talk", due: "12:30" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Anoop Krishnan", role: "Sports physio", status: "Busy", load: 70, focus: "Evening sports block; Arjun's hop test next week", tasks: [{ title: "Running plan for Sneha Nair", due: "5:00" }, { title: "Book force-plate at college lab", due: "Fri" }], week: [0, 1, 1, 1, 1, 1], since: "2021" },
  { name: "Lakshmi Prasad", role: "Neuro physio, home visits", status: "In field", load: 82, focus: "Mary Joseph at Kakkanad, then Kaloor", tasks: [{ title: "Carer training video for Mary", due: "today" }, { title: "Benny's fall diary review", due: "tomorrow" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Jibin Joseph", role: "Home visit physio", status: "In field", load: 88, focus: "3 visits after lunch, 29 km of driving", tasks: [{ title: "Thrippunithura 12:30", due: "12:30" }, { title: "Fort Kochi 3:00", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2022" },
  { name: "Sruthi Babu", role: "Front desk and billing", status: "On floor", load: 66, focus: "Package renewals and Google reviews", tasks: [{ title: "Send 9 renewal reminders", due: "5:00" }, { title: "Collect ₹6,000 from Fathima", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2020" },
];

const agents: WorkforceAgent[] = [
  { name: "Plan Keeper", role: "Watches every recovery plan for missed sessions and stalled progress", icon: Activity, status: "Needs you", runsToday: 8, hoursSaved: 4, accuracy: 92, last: "6 min ago", skills: ["Session log", "Pain scores", "Goal tracking"], schedule: "After every session", inbox: [{ title: "Fathima has missed 2 of her last 5 sessions", detail: "Shoulder lift is stuck at 110°. Suggest a call from Dr. Anju and moving her to 7 PM slots." }], log: ["Flagged Gopalakrishnan's 2 missed home visits", "Moved Thomas Kurian to the Strengthen phase", "Arjun's hop test due in 6 sessions"] },
  { name: "Exercise Coach", role: "Sends home exercise videos and checks they were done", icon: Video, status: "Running", runsToday: 31, hoursSaved: 5.5, accuracy: 95, last: "just now", skills: ["WhatsApp", "Malayalam + English", "Video library"], schedule: "8 AM and 7 PM", log: ["Sent 31 evening exercise reminders", "Benny's carer replied 'done' with a video", "4 patients haven't opened this week's videos"] },
  { name: "Renewal Desk", role: "Spots packages ending and drafts renewal offers", icon: Repeat, status: "Needs you", runsToday: 3, hoursSaved: 2, accuracy: 89, last: "40 min ago", skills: ["Packages", "UPI links", "Tally"], schedule: "Daily 5 PM", inbox: [{ title: "9 packages end this week", detail: "Aisha, Rahul and Benny finish within 2 sessions. Drafted offers with the 5% loyalty discount." }], log: ["Drafted 9 renewal messages", "Logged ₹5,400 UPI from Gopalakrishnan's son", "Flagged Devika ₹8,000 balance, 63 days"] },
  { name: "Visit Router", role: "Plans home-visit routes and tells patients when the physio will arrive", icon: Route, status: "Running", runsToday: 7, hoursSaved: 3, accuracy: 94, last: "12 min ago", skills: ["Google Maps", "WhatsApp", "Kochi traffic"], schedule: "7 AM and on every new request", log: ["Saved 11 km by swapping Fort Kochi and Kaloor", "Told Mary's family: Lakshmi 10 min away", "Aluva request needs a physio assigned"] },
];

const integrations: Integration[] = [
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Reminders, exercise videos, renewals and home-visit ETAs.", synced: "just now", records: "1,940 chats", mark: "W", color: "#1f9d55" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Package invoices, receipts and GST-exempt healthcare billing.", synced: "15 min ago", records: "3,212 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Google Business Profile", category: "Reviews", status: "Connected", detail: "Reviews for both centres; replies drafted for Anju.", synced: "1 h ago", records: "412 reviews · 4.8★", mark: "G", color: "#4285f4" },
  { name: "PhonePe for Business", category: "Payments", status: "Connected", detail: "UPI QR at both counters and payment links.", synced: "2 min ago", records: "₹38,600 today", mark: "P", color: "#5f259f" },
  { name: "Google Maps", category: "Routes", status: "Syncing", detail: "Home-visit routing and travel time.", synced: "live", records: "7 visits today", mark: "M", color: "#34a853" },
  { name: "Insurance TPA portal", category: "Claims", status: "Available", detail: "Post-op physio claims for cashless patients.", synced: "—", records: "—", mark: "TPA", color: "#b45309" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "physio-wellness",
  company: "Punarvas Physio Care",
  brand: "Punarvas",
  city: "Kochi",
  state: "KL",
  icon: HeartPulse,
  tagline: "2 centres, Kadavanthra and Edappally · 7 physios · 64 active recovery plans",
  owner: { name: "Dr. Anju Mathew", first: "Anju", initials: "AM", role: "Founder, physiotherapist" },
  theme: {
    variant: "atelier",
    paper: "#f1f7fb",
    panel: "#ffffff",
    sunk: "#e4eff6",
    ink: "#0c2534",
    mute: "#557081",
    line: "#d3e3ec",
    accent: "#0272ab",
    accentInk: "#ffffff",
    soft: "#dcedf8",
    ok: "#4d8a12",
    warn: "#cc8417",
    late: "#c2453b",
    info: "#5b6fc4",
    heading: "sans",
    radius: 16,
  },
  agenda: [
    { at: 7.5, title: "Early slots open", detail: "Office-goers before work, Edappally", tone: "neutral", module: "schedule" },
    { at: 9, title: "Home visits start", detail: "5 visits, 45 km across Kochi", count: 5, tone: "info", module: "visits" },
    { at: 11.5, title: "New assessment", detail: "Joseph Mathai, shoulder, ortho referral", tone: "accent", module: "schedule" },
    { at: 12, title: "Aisha's last session", detail: "Package ends, renewal talk", tone: "warn", module: "packages" },
    { at: 17, title: "Evening rush, Kadavanthra", detail: "Sports block with Anoop", count: 6, tone: "accent", module: "schedule" },
    { at: 19, title: "Exercise reminders go out", detail: "31 patients on WhatsApp", count: 31, tone: "ok", module: "plans" },
  ],
  activity: [
    { time: "11:12 AM", text: "Mary Joseph checked in at home, Lakshmi started the session", tone: "info" },
    { time: "10:58 AM", text: "Thomas Kurian's knee bend measured 98°, up from 92° last week", tone: "ok" },
    { time: "10:20 AM", text: "Gopalakrishnan's son paid ₹5,400 by UPI from Dubai", tone: "ok" },
    { time: "9:45 AM", text: "Leena Abraham no-show at Kadavanthra, rebook call pending", tone: "late" },
    { time: "9:10 AM", text: "Visit Router swapped Fort Kochi and Kaloor, saving 11 km", tone: "neutral" },
    { time: "8:30 AM", text: "Benny Chacko's carer sent the morning walk video", tone: "ok" },
  ],
  asks: [
    { q: "Which patients are falling behind on their plan?", a: "Three need attention:\n\n• Fathima Rasheed (frozen shoulder): missed 2 sessions, arm lift stuck at 110° of 170°. Night exercises aren't being done.\n• K. Gopalakrishnan (hip replacement, home): missed 2 visits, hip bend 70° of 100°. His son is abroad; the carer cancels when it rains.\n• Mary Joseph (stroke, home): 3 missed, but balance is improving, 32 of 48.\n\nA 5-minute call from you to Fathima usually works better than another WhatsApp.", sources: ["Recovery plans", "Session log"] },
    { q: "How many renewals are coming up and what are they worth?", a: "9 packages end within 7 days. The three closest:\n• Aisha Beevi: last session today, neck turn 66° of 80°. A 6-session top-up at ₹3,900 would finish the plan.\n• Rahul Pillai: 2 sessions left, pain down from 8 to 2.\n• Benny Chacko: 2 home visits left; neuro plans usually renew.\n\nIf 7 of 9 renew at the usual sizes, that's about ₹74,000 over the next two weeks.", sources: ["Packages", "Renewal Desk"] },
    { q: "How much money is pending?", a: "₹41,900 in package balances across 5 patients:\n• Mary Joseph ₹12,000 (34 days)\n• Arjun Menon ₹10,500 (46 days, sponsor club pays quarterly)\n• Devika Suresh ₹8,000 (63 days, the oldest)\n• Fathima Rasheed ₹6,000 (12 days)\n• K. Gopalakrishnan ₹5,400 (18 days)\n\nGopalakrishnan's son already paid one ₹5,400 instalment this morning.", sources: ["Tally", "PhonePe"] },
    { q: "Is Arjun ready to go back to football?", a: "Not yet. He is at 78% on the single-leg hop test against the other leg; we clear players at 90%. Pain is 1 of 10 and swelling is gone.\n\nAt the current rate he reaches 90% in about 6 sessions, so the return-to-play test fits week 26 as planned. Anoop wants to add cutting drills from Monday.", sources: ["PV-1164 plan", "Hop test log"] },
    { q: "Are home visits worth the travel?", a: "Yes, but only with routing. This month: 132 home visits, ₹1.38 L billed, average ₹1,045 a visit against about 9 km of driving.\n\nJibin does 3 visits a day and drives 29 km today. Two Aluva requests a week cost an hour each way; an Aluva-only morning on Tuesdays would fix that.", sources: ["Home visits", "Visit Router"] },
    { q: "Draft a WhatsApp to Fathima about her missed sessions", a: "Draft (not sent):\n\n“Hi Fathima, this is Dr. Anju from Punarvas. Your shoulder has improved from 90° to 110°, which is real progress! Missing sessions now can let it stiffen again. We have 7 PM slots at Kadavanthra on Tuesday and Thursday. Shall I book those? And please do the 3 night stretches from the video, 5 minutes is enough.”", sources: ["PV-1191 plan"] },
  ],
  run: {
    label: "Runs after every session block. You can also run it now.",
    title: "Recovery Watch",
    steps: [
      { text: "Read 64 active recovery plans and today's 46 sessions", result: "3 plans behind, 2 ahead of schedule" },
      { text: "Compare pain and goal scores to the expected curve", result: "Fathima flat for 2 weeks, Thomas on track" },
      { text: "Check packages against sessions left", result: "9 end this week, ₹74k likely renewals" },
      { text: "Plan tomorrow's home-visit route", result: "6 visits, 41 km, Aluva request unassigned" },
      { text: "Draft messages for patients and physios", result: "3 nudges, 9 renewals, 1 rebook" },
    ],
    outcome: "Call Fathima today and move her to 7 PM slots. Send 9 renewal offers before 5 PM. Assign the Aluva visit to Jibin tomorrow morning with Elsy Paul at Palarivattom on the way.",
    actions: ["Send 9 renewal offers", "Book Fathima 7 PM Tue/Thu", "Assign Aluva visit to Jibin", "Rebook Leena Abraham"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function PhysioWellnessDesk() {
  const [plans, setPlans] = React.useState(seedPlans);
  const [sessions, setSessions] = React.useState(seedSessions);
  const [visits, setVisits] = React.useState(seedVisits);
  const [packs, setPacks] = React.useState(seedPacks);
  const behind = plans.filter((p) => riskOf(p) === "late").length;
  const ending = packs.filter((p) => p.total - p.used <= 2).length;

  const modules: DeskModule[] = [
    {
      id: "plans",
      label: "Recovery plans",
      count: behind,
      title: "Recovery plan tracker",
      blurb: "Every patient's plan against sessions done, pain and their own goal",
      icon: Activity,
      notes: ["Each row is a patient. Dots are sessions: filled done, red missed, hollow still to come, in four phases.", "The ring on the right is their personal goal, like knee bend or balance score.", "Click a patient to log a session, move them to the next phase or send exercises."],
      render: () => <PlansHome plans={plans} setPlans={setPlans} sessions={sessions} />,
    },
    { id: "schedule", label: "Today's sessions", count: sessions.filter((s) => s.status === "Booked").length, title: "Today's sessions", blurb: "Both centres and home visits, by the hour", icon: CalendarCheck, render: () => <ScheduleTab sessions={sessions} setSessions={setSessions} /> },
    { id: "visits", label: "Home visits", count: visits.filter((v) => v.col === "requested").length, title: "Home visits", blurb: "Requests, routes and who is on the way", icon: House, render: () => <VisitsTab visits={visits} setVisits={setVisits} /> },
    { id: "packages", label: "Packages", count: ending, title: "Packages & renewals", blurb: "Sessions left, balances due and who should renew", icon: Repeat, render: () => <PackagesTab packs={packs} setPacks={setPacks} /> },
    { id: "team", label: "Physios", title: "Physios & front desk", blurb: "Who is treating whom, and who is on the road", icon: Users, render: () => <PeopleModule members={team} unit="sessions" /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI helpers keeping plans, exercises and renewals moving", icon: Zap, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "WhatsApp, Tally, UPI and Google reviews", icon: Send, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Home: recovery plan tracker ---------------- */

function PlansHome({ plans, setPlans, sessions }: { plans: Plan[]; setPlans: React.Dispatch<React.SetStateAction<Plan[]>>; sessions: Session[] }) {
  const inClinic = useDrift(9, 1, 4000);
  const doneToday = sessions.filter((s) => s.status === "Done").length;
  const behind = plans.filter((p) => riskOf(p) === "late").length;
  const avgDrop = plans.reduce((a, p) => a + (p.pain[0] - p.pain[p.pain.length - 1]), 0) / plans.length;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Active recovery plans" value="64" delta="+5" hint="this month" icon={Activity} trend={[52, 55, 57, 58, 60, 62, 64]} />
        <Stat label="Patients in the clinics now" value={Math.round(inClinic)} hint={`${doneToday} sessions done of 46 today`} icon={Dumbbell} tone="info" trend={[2, 5, 8, 7, 9, 8, Math.round(inClinic)]} />
        <Stat label="Behind on their plan" value={behind} delta="+1" deltaGood={false} hint="2+ missed sessions" icon={Timer} tone="late" trend={[1, 1, 2, 2, 3, 2, behind]} />
        <Stat label="Average pain drop" value={`${avgDrop.toFixed(1)} pts`} delta="+0.4" hint="out of 10, since start" icon={TrendingDown} tone="ok" trend={[2.1, 2.3, 2.6, 2.8, 2.9, 3.0, avgDrop]} />
      </div>
      <Panel live title="Recovery plan tracker" sub="Sessions done against the plan, in four phases · ring shows each patient's own goal">
        <PlanTracker plans={plans} setPlans={setPlans} />
      </Panel>
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Panel icon={CalendarCheck} title="Sessions by hour" sub="Today, both centres plus home visits">
          <Bars
            data={[
              { label: "7", value: 4 },
              { label: "8", value: 5 },
              { label: "9", value: 6 },
              { label: "10", value: 6 },
              { label: "11", value: 5 },
              { label: "12", value: 3 },
              { label: "2", value: 2 },
              { label: "4", value: 4 },
              { label: "5", value: 6, tone: "warn", note: "evening rush" },
              { label: "6", value: 5, tone: "warn" },
              { label: "7", value: 0 },
            ]}
            height={150}
          />
        </Panel>
        <Panel icon={HeartPulse} title="Where patients come from" sub="New plans, last 90 days">
          <Donut
            size={140}
            segments={[
              { label: "Ortho referrals", value: 41, tone: "accent" },
              { label: "Google search", value: 22, tone: "info" },
              { label: "Old patients", value: 18, tone: "ok" },
              { label: "Sports clubs", value: 9, tone: "warn" },
            ]}
            center="90"
            sub="new plans"
          />
        </Panel>
      </div>
    </div>
  );
}

function PlanTracker({ plans, setPlans }: { plans: Plan[]; setPlans: React.Dispatch<React.SetStateAction<Plan[]>> }) {
  const desk = useDesk();
  const [group, setGroup] = React.useState<"All" | Group>("All");
  const [open, setOpen] = React.useState<string | null>(null);
  const plan = plans.find((p) => p.id === open) ?? null;
  const shown = plans.filter((p) => group === "All" || p.group === group);

  function logSession(id: string) {
    setPlans((cur) =>
      cur.map((p) => {
        if (p.id !== id || p.done >= p.planned) return p;
        const lastPain = p.pain[p.pain.length - 1];
        const step = p.goal.target > 10 ? Math.max(1, Math.round((p.goal.target - p.goal.now) / 6)) : Math.round(((p.goal.target - p.goal.now) / 6) * 100) / 100;
        return { ...p, done: p.done + 1, pain: [...p.pain, Math.max(0, lastPain - (lastPain > 2 ? 1 : 0))], goal: { ...p.goal, now: Math.min(p.goal.target, Math.round((p.goal.now + step) * 100) / 100) } };
      }),
    );
    const p = plans.find((x) => x.id === id);
    toast.success(`Session logged for ${p?.name}`, { description: "Pain and goal updated. Exercise video for tonight queued." });
    desk.log(`Session logged: ${p?.name}`, "ok");
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented size="sm" options={["All", "Post-op", "Spine & joints", "Sports", "Neuro"] as const} value={group} onChange={setGroup} />
        <div className="flex flex-wrap gap-3 text-[11.5px] text-d-mute">
          {PHASES.map((ph, i) => (
            <span key={ph} className="inline-flex items-center gap-1.5">
              <span className="h-2 w-4 rounded-full" style={{ background: `color-mix(in oklab, var(--d-accent) ${25 + i * 20}%, var(--d-sunk))` }} />
              {ph}
            </span>
          ))}
        </div>
      </div>
      <ul className="space-y-2">
        {shown.map((p, idx) => {
          const per = p.planned / PHASES.length;
          const missedAt = new Set(Array.from({ length: p.missed }, (_, i) => Math.max(0, p.done - 1 - i * 3)));
          const pct = Math.min(1, p.goal.now / p.goal.target);
          const risk = riskOf(p);
          const painNow = p.pain[p.pain.length - 1];
          return (
            <li key={p.id} className="desk-rise" style={{ animationDelay: `${idx * 35}ms` }}>
              <button type="button" onClick={() => setOpen(p.id)} className="grid w-full grid-cols-1 items-center gap-3 rounded-[14px] border border-d-line bg-d-panel px-3 py-3 text-left transition-colors hover:bg-d-sunk/60 md:grid-cols-[210px_minmax(0,1fr)_150px]">
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-[13.5px] font-semibold">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: `var(--d-${risk})` }} />
                    <span className="truncate">{p.name}</span>
                    {p.centre === "Home" && <House className="h-3.5 w-3.5 shrink-0 text-d-info" />}
                  </span>
                  <span className="block truncate text-[12px] text-d-mute">
                    {p.condition} · {p.therapist.replace("Dr. ", "")}
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="flex gap-1">
                    {PHASES.map((ph, pi) => (
                      <span key={ph} className="flex flex-1 flex-wrap items-center gap-[3px] rounded-full px-1.5 py-1" style={{ background: `color-mix(in oklab, var(--d-accent) ${6 + pi * 5}%, var(--d-sunk))` }}>
                        {Array.from({ length: Math.round(per * (pi + 1)) - Math.round(per * pi) }, (_, k) => {
                          const n = Math.round(per * pi) + k;
                          const done = n < p.done;
                          const missed = done && missedAt.has(n);
                          return (
                            <span
                              key={n}
                              className={cn("h-[7px] w-[7px] rounded-full", !done && "border border-d-mute/50")}
                              style={{ background: missed ? "var(--d-late)" : done ? "var(--d-accent)" : "transparent" }}
                            />
                          );
                        })}
                      </span>
                    ))}
                  </span>
                  <span className="mt-1 flex items-center justify-between text-[11.5px] text-d-mute">
                    <span>
                      {p.done} of {p.planned} sessions · <b className="font-semibold text-d-ink">{PHASES[phaseOf(p)]}</b>
                    </span>
                    <span>Next: {p.next}</span>
                  </span>
                </span>
                <span className="flex items-center justify-end gap-3">
                  <span className="text-right">
                    <span className="block text-[11px] text-d-mute">Pain</span>
                    <span className="tnum font-mono text-[15px] font-semibold" style={{ color: painNow >= 5 ? "var(--d-warn)" : "var(--d-ok)" }}>
                      {painNow}
                      <span className="text-[11px] text-d-mute">/10</span>
                    </span>
                  </span>
                  <span className="relative h-12 w-12 shrink-0" title={`${p.goal.label}: ${p.goal.now}${p.goal.unit} of ${p.goal.target}${p.goal.unit}`}>
                    <svg viewBox="0 0 48 48" className="-rotate-90">
                      <circle cx="24" cy="24" r="19" fill="none" stroke="var(--d-sunk)" strokeWidth="5" />
                      <circle cx="24" cy="24" r="19" fill="none" stroke="var(--d-ok)" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${pct * 119.4} 119.4`} style={{ transition: "stroke-dasharray 600ms ease" }} />
                    </svg>
                    <span className="tnum absolute inset-0 flex items-center justify-center font-mono text-[10.5px] font-semibold">{Math.round(pct * 100)}%</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <PlanSheet plan={plan} onClose={() => setOpen(null)} onLog={logSession} setPlans={setPlans} />
    </div>
  );
}

function PlanSheet({ plan, onClose, onLog, setPlans }: { plan: Plan | null; onClose: () => void; onLog: (id: string) => void; setPlans: React.Dispatch<React.SetStateAction<Plan[]>> }) {
  const desk = useDesk();
  return (
    <Sheet
      open={!!plan}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={plan ? `${plan.id} · ${plan.group}` : ""}
      title={plan?.name ?? ""}
      sub={plan ? `${plan.age} yrs · ${plan.condition} · ${plan.therapist}` : ""}
      footer={
        plan && (
          <>
            <Btn
              icon={Video}
              onClick={() => {
                toast.success("Exercise videos sent on WhatsApp", { description: `${PHASES[phaseOf(plan)]} set, in Malayalam and English, to ${plan.phone}` });
                desk.log(`Home exercises sent to ${plan.name}`);
              }}
            >
              Send exercises
            </Btn>
            <Btn
              icon={Zap}
              onClick={() => {
                const target = Math.min(plan.planned, Math.ceil((plan.planned / PHASES.length) * (phaseOf(plan) + 1)));
                setPlans((cur) => cur.map((p) => (p.id === plan.id ? { ...p, done: Math.max(p.done, target) } : p)));
                toast.success(`${plan.name} moved on a phase`, { description: "Plan re-drawn; the physio gets the new exercise set." });
                desk.log(`${plan.name} advanced to the next phase`, "info");
              }}
            >
              Next phase
            </Btn>
            <Btn variant="solid" icon={Check} onClick={() => onLog(plan.id)}>
              Log today&apos;s session
            </Btn>
          </>
        )
      }
    >
      {plan && (
        <div className="space-y-5">
          <KV
            items={[
              { k: "Centre", v: plan.centre === "Home" ? "Home visits" : plan.centre },
              { k: "Next session", v: plan.next },
              { k: "Sessions", v: `${plan.done} of ${plan.planned}` },
              { k: "Missed", v: plan.missed ? <span className="text-d-late">{plan.missed}</span> : "None" },
            ]}
          />
          <div>
            <p className="mb-1 flex justify-between text-[12px] text-d-mute">
              <span>{plan.goal.label}</span>
              <span className="tnum font-mono text-d-ink">
                {plan.goal.now}
                {plan.goal.unit} → {plan.goal.target}
                {plan.goal.unit}
              </span>
            </p>
            <Meter value={plan.goal.now} max={plan.goal.target} tone="ok" height={8} />
          </div>
          <div>
            <p className="mb-1 text-[12px] text-d-mute">Pain score, each session (0–10)</p>
            <Sparkline data={plan.pain} tone="warn" height={56} />
            <p className="mt-1 font-mono text-[11.5px] text-d-mute">{plan.pain.join(" → ")}</p>
          </div>
          <div className="rounded-[12px] bg-d-sunk px-3 py-2.5 text-[13px] leading-relaxed">{plan.note}</div>
          <ol className="grid grid-cols-4 gap-1.5">
            {PHASES.map((ph, i) => (
              <li key={ph} className={cn("rounded-[10px] border px-2 py-2 text-center text-[12px] font-medium", i === phaseOf(plan) ? "border-d-accent bg-d-soft text-d-accent" : i < phaseOf(plan) ? "border-d-line text-d-mute line-through" : "border-d-line")}>
                {ph}
              </li>
            ))}
          </ol>
        </div>
      )}
    </Sheet>
  );
}

/* ---------------- Today's sessions ---------------- */

function ScheduleTab({ sessions, setSessions }: { sessions: Session[]; setSessions: React.Dispatch<React.SetStateAction<Session[]>> }) {
  const desk = useDesk();
  function advance(s: Session) {
    const next = NEXT_STATUS[s.status];
    if (!next) return;
    setSessions((cur) => cur.map((x) => (x.id === s.id ? { ...x, status: next } : x)));
    toast.success(`${s.patient}: ${next}`, { description: next === "Done" ? "Session added to the recovery plan." : `${s.at} with ${s.therapist}` });
    desk.log(`${s.patient} → ${next}`, next === "Done" ? "ok" : "info");
  }
  const counts = (st: SessionStatus) => sessions.filter((s) => s.status === st).length;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-4">
        <Stat label="Booked today" value="46" hint="12 shown, rest in group classes" icon={CalendarCheck} />
        <Stat label="Done" value={counts("Done")} icon={Check} tone="ok" />
        <Stat label="In clinic now" value={counts("In session") + counts("Checked in")} icon={Dumbbell} tone="info" />
        <Stat label="No-shows" value={counts("No-show")} icon={Timer} tone="late" hint="₹650 each, lost" />
      </div>
      <Panel title="Session list" sub="Tap the button to move a patient along. No-shows get a rebook message.">
        <DataTable
          rows={sessions}
          rowKey={(s) => s.id}
          search={(s) => `${s.patient} ${s.therapist} ${s.kind}`}
          searchPlaceholder="Search patient or physio"
          filter={{ get: (s) => (s.where.startsWith("Home") ? "Home" : s.where), options: ["Kadavanthra", "Edappally", "Home"] }}
          columns={[
            { key: "at", label: "Time", render: (s) => <span className="font-mono text-[12px]">{s.at}</span> },
            { key: "p", label: "Patient", render: (s) => <span className="font-medium">{s.patient}</span> },
            { key: "k", label: "For", render: (s) => <span className="text-d-mute">{s.kind}</span>, wide: true },
            { key: "t", label: "Physio", render: (s) => s.therapist, wide: true },
            { key: "w", label: "Where", render: (s) => s.where },
            { key: "s", label: "Status", render: (s) => <Pill tone={statusTone[s.status]}>{s.status}</Pill> },
            {
              key: "a",
              label: "",
              align: "right",
              render: (s) =>
                s.status === "Booked" ? (
                  <span className="inline-flex gap-1">
                    <Btn
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setSessions((cur) => cur.map((x) => (x.id === s.id ? { ...x, status: "No-show" } : x)));
                        toast.message(`${s.patient} marked no-show`, { description: "Rebook message sent on WhatsApp with 3 free slots." });
                        desk.log(`${s.patient} no-show, rebook sent`, "late");
                      }}
                    >
                      No-show
                    </Btn>
                    <Btn size="sm" variant="soft" onClick={() => advance(s)}>
                      Check in
                    </Btn>
                  </span>
                ) : NEXT_STATUS[s.status] ? (
                  <Btn size="sm" variant="soft" onClick={() => advance(s)}>
                    {s.status === "No-show" ? "Rebook" : NEXT_STATUS[s.status] === "Done" ? "Finish" : "Start"}
                  </Btn>
                ) : (
                  <Check className="ml-auto h-4 w-4 text-d-ok" />
                ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Home visits ---------------- */

function VisitsTab({ visits, setVisits }: { visits: Visit[]; setVisits: React.Dispatch<React.SetStateAction<Visit[]>> }) {
  const desk = useDesk();
  const order = VISIT_COLS.map((c) => c.id);
  function move(v: Visit, col: string) {
    setVisits((cur) => cur.map((x) => (x.id === v.id ? { ...x, col, therapist: x.therapist === "—" ? "Jibin Joseph" : x.therapist } : x)));
    const label = VISIT_COLS.find((c) => c.id === col)?.label;
    toast.success(`${v.patient}: ${label}`, { description: col === "way" ? "Family told on WhatsApp: physio 15 min away." : col === "assigned" ? "Added to Jibin's route." : undefined });
    desk.log(`Home visit ${v.id} → ${label}`, "info");
  }
  const km = visits.reduce((a, v) => a + v.km, 0);
  const billed = visits.filter((v) => v.col === "done").reduce((a, v) => a + v.fee, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Visits today" value={visits.length} icon={House} />
        <Stat label="Planned driving" value={`${km} km`} hint="after Visit Router swap" icon={Route} tone="info" />
        <Stat label="Billed so far" value={inr(billed)} icon={IndianRupee} tone="ok" />
      </div>
      <Panel title="Visit board" sub="Drag a card, or use the button to move it along">
        <Board
          columns={VISIT_COLS}
          items={visits}
          itemKey={(v) => v.id}
          getColumn={(v) => v.col}
          onMove={(key, col) => {
            const v = visits.find((x) => x.id === key);
            if (v) move(v, col);
          }}
          minColumnWidth={210}
          renderCard={(v) => {
            const i = order.indexOf(v.col);
            return (
              <div>
                <p className="text-[13px] font-semibold">{v.patient}</p>
                <p className="text-[12px] text-d-mute">
                  {v.area} · {v.km} km · {inr(v.fee)}
                </p>
                <p className="mt-1 text-[12px]">
                  {v.at} · <span className={v.therapist === "—" ? "text-d-late" : ""}>{v.therapist === "—" ? "No physio yet" : v.therapist}</span>
                </p>
                {i < order.length - 1 && (
                  <Btn size="sm" variant="soft" className="mt-2 w-full" onClick={() => move(v, order[i + 1])}>
                    {v.col === "requested" ? "Assign" : v.col === "assigned" ? "Leaving now" : "Mark visited"}
                  </Btn>
                )}
              </div>
            );
          }}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Packages ---------------- */

function PackagesTab({ packs, setPacks }: { packs: Pack[]; setPacks: React.Dispatch<React.SetStateAction<Pack[]>> }) {
  const desk = useDesk();
  const [renew, setRenew] = React.useState<Pack | null>(null);
  const [choice, setChoice] = React.useState("6-session top-up · ₹3,900");
  const dues = packs.map((p) => ({ ...p, bal: p.price - p.paid })).filter((p) => p.bal > 0);
  const totalDue = dues.reduce((a, p) => a + p.bal, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Panel icon={IndianRupee} title="Balances due" sub={`${inr(totalDue)} across ${dues.length} patients`}>
          <AgingBar
            format={(v) => inr(v, { compact: true })}
            buckets={[
              { label: "Under 30 days", value: dues.filter((p) => p.days < 30).reduce((a, p) => a + p.bal, 0), tone: "ok" },
              { label: "30–60 days", value: dues.filter((p) => p.days >= 30 && p.days < 60).reduce((a, p) => a + p.bal, 0), tone: "warn" },
              { label: "60+ days", value: dues.filter((p) => p.days >= 60).reduce((a, p) => a + p.bal, 0), tone: "late" },
            ]}
          />
          <Btn
            className="mt-4"
            icon={MessageCircle}
            onClick={() => {
              toast.success(`${dues.length} UPI reminders sent`, { description: "Polite note with a PhonePe link, from Sruthi's number." });
              desk.log(`Balance reminders sent to ${dues.length} patients`);
            }}
          >
            Send balance reminders
          </Btn>
        </Panel>
        <Panel icon={Repeat} title="Package mix" sub="Active packages by type">
          <Donut
            size={130}
            segments={[
              { label: "Clinic 10–20 sessions", value: 34, tone: "accent" },
              { label: "Home visit packs", value: 17, tone: "info" },
              { label: "Sports rehab", value: 8, tone: "warn" },
              { label: "Single sessions", value: 5, tone: "neutral" },
            ]}
            center="64"
            sub="active"
          />
        </Panel>
      </div>
      <Panel title="All packages" sub="Sessions left and money due. Renew before the last session.">
        <DataTable
          rows={packs}
          rowKey={(p) => p.id}
          search={(p) => `${p.patient} ${p.pack}`}
          searchPlaceholder="Search patient"
          columns={[
            { key: "p", label: "Patient", render: (p) => <span className="font-medium">{p.patient}</span>, sort: (p) => p.patient },
            { key: "k", label: "Package", render: (p) => <span className="text-d-mute">{p.pack}</span>, wide: true },
            {
              key: "l",
              label: "Sessions left",
              sort: (p) => p.total - p.used,
              render: (p) => (
                <span className="flex min-w-[120px] items-center gap-2">
                  <Meter value={p.used} max={p.total} tone={p.total - p.used <= 2 ? "warn" : "accent"} className="w-16" />
                  <span className="tnum font-mono text-[12px]">{p.total - p.used}</span>
                </span>
              ),
            },
            { key: "b", label: "Balance", align: "right", sort: (p) => p.price - p.paid, render: (p) => (p.price - p.paid > 0 ? <span className="tnum font-mono text-d-late">{inr(p.price - p.paid)}</span> : <span className="text-d-ok">Paid</span>) },
            {
              key: "a",
              label: "",
              align: "right",
              render: (p) =>
                p.total - p.used <= 2 ? (
                  <Btn size="sm" variant="solid" icon={Repeat} onClick={() => setRenew(p)}>
                    Renew
                  </Btn>
                ) : (
                  <Btn size="sm" variant="ghost" onClick={() => toast.message(`${p.patient}: ${p.total - p.used} sessions left`, { description: "Renewal Desk will remind 2 sessions before the end." })}>
                    View
                  </Btn>
                ),
            },
          ]}
        />
      </Panel>
      <Modal open={!!renew} onOpenChange={(o) => !o && setRenew(null)} title={`Renew for ${renew?.patient ?? ""}`} sub="Sends a WhatsApp offer with a UPI link. The package starts when they pay.">
        <div className="space-y-3">
          <Field label="Offer">
            <select className={inputClass} value={choice} onChange={(e) => setChoice(e.target.value)}>
              {["6-session top-up · ₹3,900", "10-session clinic · ₹6,175 (5% loyalty off)", "12 home visits · ₹10,260 (5% loyalty off)"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
          <p className="rounded-[10px] bg-d-sunk px-3 py-2 text-[12.5px] text-d-mute">AI note: {renew?.patient} is close to their goal. A short top-up finishes the plan; a longer pack is likely to be refused.</p>
          <div className="flex justify-end gap-2 pt-1">
            <Btn onClick={() => setRenew(null)}>Cancel</Btn>
            <Btn
              variant="solid"
              icon={Send}
              onClick={() => {
                if (!renew) return;
                const [label, price] = choice.split(" · ");
                const amount = Number(price.match(/₹([\d,]+)/)?.[1].replace(/,/g, "")) || 3900;
                const sessions = Number(label.match(/\d+/)?.[0] ?? 6);
                setPacks((cur) => cur.map((p) => (p.id === renew.id ? { ...p, total: p.total + sessions, price: p.price + amount } : p)));
                toast.success("Renewal offer sent", { description: `${label} to ${renew.patient}, UPI link attached` });
                desk.log(`Renewal sent to ${renew.patient}: ${label}`, "ok");
                setRenew(null);
              }}
            >
              Send offer
            </Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}
