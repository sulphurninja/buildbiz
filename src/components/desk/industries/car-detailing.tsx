"use client";

import * as React from "react";
import { cn } from "cn";
import { toast } from "sonner";
import {
  BadgeCheck,
  Bot,
  Camera,
  Car,
  CheckCheck,
  Clock3,
  Droplets,
  FlaskConical,
  IndianRupee,
  MessageCircle,
  Package,
  Plug,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Timer,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Donut, HBars } from "../charts";
import { DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat, toneVar } from "../ui";
import { useDrift, useNow } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Chamak Auto Spa, Hyderabad. Fictional detailing studio.
   Bay timeline runs 8 AM to 9 PM. Simulated clock starts at 1:24 PM.
   ============================================================ */

const OPEN = 8;
const CLOSE = 21;
const SIM_NOW = 13.4;

type Bay = { id: string; name: string; kind: string; tech: string };
const BAYS: Bay[] = [
  { id: "W1", name: "Wash bay 1", kind: "Foam wash · interior", tech: "Ramesh" },
  { id: "W2", name: "Wash bay 2", kind: "Foam wash · underbody", tech: "Salim" },
  { id: "P1", name: "Polish bay", kind: "Paint correction", tech: "Naveen" },
  { id: "F1", name: "PPF bay 1", kind: "Full-body film", tech: "Arjun + Imran" },
  { id: "F2", name: "PPF bay 2", kind: "Partial film", tech: "Venkatesh" },
  { id: "C1", name: "Ceramic booth", kind: "Coating + IR cure", tech: "Sandeep" },
];

type JobState = "done" | "live" | "queued" | "late";
type Job = {
  id: string;
  bay: string;
  start: number;
  end: number;
  car: string;
  reg: string;
  customer: string;
  pkg: string;
  stages: string[];
  at: number;
  state: JobState;
  value: number;
  warranty?: string;
  note?: string;
};

const SEED_JOBS: Job[] = [
  { id: "J-2401", bay: "W1", start: 8.5, end: 9.5, car: "Maruti Swift Dzire", reg: "TS 08 EZ 2214", customer: "Prakash Goud", pkg: "Foam wash + interior vacuum", stages: ["Wash", "Interior", "QC"], at: 3, state: "done", value: 899 },
  { id: "J-2402", bay: "W1", start: 10, end: 11.5, car: "Hyundai Creta", reg: "TS 09 FN 7730", customer: "Shravani Rao", pkg: "Interior deep clean + steam", stages: ["Vacuum", "Steam", "Leather care", "QC"], at: 4, state: "done", value: 3499 },
  { id: "J-2403", bay: "W1", start: 12.5, end: 14, car: "Mahindra Thar", reg: "TS 07 GK 0912", customer: "Abhishek Reddy", pkg: "Foam wash + underbody + engine bay", stages: ["Pre-rinse", "Foam", "Underbody", "Engine bay", "QC"], at: 2, state: "live", value: 1999 },
  { id: "J-2404", bay: "W1", start: 15, end: 16, car: "Kia Seltos", reg: "TS 10 EV 5521", customer: "Farhan Ali", pkg: "Ceramic maintenance wash", stages: ["Wash", "Topper", "QC"], at: 0, state: "queued", value: 1499, note: "Repeat visit, coated in June" },
  { id: "J-2405", bay: "W1", start: 17, end: 18.5, car: "Honda City", reg: "TS 09 FB 3388", customer: "Lakshmi Prasanna", pkg: "Interior deep clean", stages: ["Vacuum", "Steam", "QC"], at: 0, state: "queued", value: 2999 },
  { id: "J-2406", bay: "W2", start: 9, end: 10.5, car: "Kia Carens", reg: "TS 11 EA 6402", customer: "Raghav Sharma", pkg: "Foam wash + underbody", stages: ["Foam", "Underbody", "QC"], at: 3, state: "done", value: 1299 },
  { id: "J-2407", bay: "W2", start: 11, end: 12, car: "Tata Nexon EV", reg: "TS 09 GH 1180", customer: "Divya Menon", pkg: "Waterless wash + glass coat", stages: ["Wash", "Glass coat", "QC"], at: 3, state: "done", value: 1799 },
  { id: "J-2408", bay: "W2", start: 13, end: 14.5, car: "Toyota Innova Hycross", reg: "TS 08 HA 4410", customer: "Srinivas Yadav", pkg: "Foam wash + interior", stages: ["Foam", "Interior", "QC"], at: 1, state: "live", value: 1599 },
  { id: "J-2409", bay: "W2", start: 16, end: 17, car: "Maruti Brezza", reg: "TS 12 EM 9087", customer: "Pooja Agarwal", pkg: "Foam wash", stages: ["Foam", "QC"], at: 0, state: "queued", value: 699 },
  { id: "J-2410", bay: "P1", start: 9, end: 13, car: "BMW 330Li", reg: "TS 09 FX 0003", customer: "Dr. Vamshi Krishna", pkg: "2-step paint correction", stages: ["Decon", "Clay", "Compound", "Polish", "IPA wipe"], at: 5, state: "done", value: 14000, note: "Goes to ceramic booth next" },
  { id: "J-2411", bay: "P1", start: 13.5, end: 18, car: "Hyundai Verna", reg: "TS 07 GL 6615", customer: "Nikhil Jain", pkg: "Paint correction + swirl removal", stages: ["Decon", "Clay", "Compound", "Polish", "IPA wipe"], at: 0, state: "queued", value: 11500 },
  { id: "J-2412", bay: "F1", start: 8.5, end: 19, car: "Toyota Fortuner Legender", reg: "TS 09 FT 7777", customer: "Venkat Rao", pkg: "Full-body PPF, gloss TPU 8.5 mil", stages: ["Wash", "Decon", "Polish", "Film panels", "Edges + wraps", "Cure", "QC"], at: 3, state: "live", value: 185000, warranty: "8 years", note: "Day 1 of 2. Bonnet, roof and doors done." },
  { id: "J-2413", bay: "F2", start: 9, end: 13, car: "Tata Harrier", reg: "TS 10 FA 2290", customer: "Mohammed Rafiq", pkg: "Front-half PPF (bonnet, bumper, fenders)", stages: ["Wash", "Decon", "Film panels", "Edges", "QC"], at: 3, state: "late", value: 42000, warranty: "5 years", note: "Bumper sensor cut-outs took 70 min extra" },
  { id: "J-2414", bay: "F2", start: 15.5, end: 20, car: "Mahindra XUV700", reg: "TS 08 GY 1404", customer: "Anusha Reddy", pkg: "Door edges, cups and bumper PPF", stages: ["Wash", "Film panels", "Edges", "QC"], at: 0, state: "queued", value: 24500, warranty: "5 years" },
  { id: "J-2415", bay: "C1", start: 10, end: 13, car: "MG Hector", reg: "TS 11 EF 8124", customer: "Kiran Kumar", pkg: "Ceramic coating, 3 layers + IR cure", stages: ["Panel wipe", "Layer 1", "Layer 2", "Layer 3", "IR cure", "QC"], at: 6, state: "done", value: 32000, warranty: "3 years" },
  { id: "J-2416", bay: "C1", start: 13.5, end: 17, car: "BMW 330Li", reg: "TS 09 FX 0003", customer: "Dr. Vamshi Krishna", pkg: "9H ceramic, 2 layers + IR cure", stages: ["Panel wipe", "Layer 1", "Layer 2", "IR cure", "QC"], at: 0, state: "queued", value: 38000, warranty: "5 years" },
  { id: "J-2417", bay: "C1", start: 18, end: 20, car: "Mercedes GLA", reg: "TS 09 FM 4545", customer: "Harika Chowdary", pkg: "Ceramic top-up + glass coat", stages: ["Wash", "Top-up", "Glass", "QC"], at: 0, state: "queued", value: 9500 },
];

const stateTone: Record<JobState, Tone> = { done: "ok", live: "accent", queued: "neutral", late: "late" };

type Repeat = { id: string; customer: string; car: string; service: string; last: string; due: string; days: number; phone: string; spend: number; sent?: boolean };
const SEED_REPEATS: Repeat[] = [
  { id: "R1", customer: "Farhan Ali", car: "Kia Seltos", service: "Ceramic maintenance wash", last: "Jun 2026", due: "Today", days: 0, phone: "98480 21173", spend: 36500 },
  { id: "R2", customer: "Sneha Kulkarni", car: "Skoda Slavia", service: "Ceramic 6-month check", last: "Jun 2026", due: "20 Dec", days: 2, phone: "99087 55410", spend: 31999 },
  { id: "R3", customer: "Ravi Teja", car: "Mahindra Scorpio-N", service: "PPF annual inspection", last: "Dec 2025", due: "22 Dec", days: 4, phone: "90300 11872", spend: 128000 },
  { id: "R4", customer: "Ayesha Siddiqui", car: "Hyundai Alcazar", service: "Ceramic maintenance wash", last: "Jul 2026", due: "26 Dec", days: 8, phone: "70135 99021", spend: 29500 },
  { id: "R5", customer: "Gautham Varma", car: "Toyota Camry", service: "PPF annual inspection", last: "Dec 2025", due: "28 Dec", days: 10, phone: "98490 33215", spend: 162000 },
  { id: "R6", customer: "Meghana Rao", car: "Kia Sonet", service: "Interior re-protection", last: "Jun 2026", due: "2 Jan", days: 15, phone: "96666 40218", spend: 8999 },
  { id: "R7", customer: "Prateek Bansal", car: "Volkswagen Virtus", service: "Ceramic 6-month check", last: "Jul 2026", due: "4 Jan", days: 17, phone: "95501 77320", spend: 27999 },
  { id: "R8", customer: "Sai Charan", car: "Hyundai Venue", service: "Ceramic maintenance wash", last: "Jul 2026", due: "Lapsed 12 days", days: -12, phone: "93910 08876", spend: 24999 },
  { id: "R9", customer: "Bhavana Reddy", car: "Jeep Compass", service: "PPF annual inspection", last: "Nov 2025", due: "Lapsed 21 days", days: -21, phone: "98665 12093", spend: 96000 },
];

type StockItem = { id: string; item: string; brand: string; unit: string; left: number; reorder: number; perJob: string; cost: number };
const STOCK: StockItem[] = [
  { id: "S1", item: "Gloss PPF 60\" roll", brand: "XPEL Ultimate Plus", unit: "ft", left: 38, reorder: 60, perJob: "~55 ft full body", cost: 1650 },
  { id: "S2", item: "Gloss PPF 60\" roll", brand: "Garware Premium", unit: "ft", left: 142, reorder: 60, perJob: "~55 ft full body", cost: 820 },
  { id: "S3", item: "Matte PPF 60\" roll", brand: "3M Scotchgard Pro", unit: "ft", left: 48, reorder: 30, perJob: "~58 ft full body", cost: 1380 },
  { id: "S4", item: "9H ceramic kit 50 ml", brand: "Gtechniq Crystal Serum", unit: "kits", left: 3, reorder: 5, perJob: "1 per car", cost: 6200 },
  { id: "S5", item: "Ceramic kit 30 ml", brand: "Koch-Chemie 1K-Nano", unit: "kits", left: 11, reorder: 6, perJob: "1 per car", cost: 3100 },
  { id: "S6", item: "Cutting compound 1 L", brand: "Menzerna 400", unit: "bottles", left: 4, reorder: 3, perJob: "~120 ml", cost: 2850 },
  { id: "S7", item: "Snow foam 5 L", brand: "Koch-Chemie Gsf", unit: "cans", left: 2, reorder: 3, perJob: "~80 ml", cost: 2400 },
  { id: "S8", item: "Slip solution concentrate", brand: "In-house", unit: "L", left: 9, reorder: 4, perJob: "~1.2 L full body", cost: 180 },
];

const team: TeamMember[] = [
  { name: "Karthik Reddy", role: "Owner", status: "Busy", load: 88, focus: "Fortuner PPF quality and the Harrier delay", tasks: [{ title: "QC Fortuner bonnet edges", due: "2:00" }, { title: "Call Mohammed Rafiq about delay", due: "now" }, { title: "Approve XPEL order", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Arjun Naik", role: "PPF lead installer", status: "On floor", load: 94, focus: "Fortuner full body, day 1", tasks: [{ title: "Doors and roof", due: "done", done: true }, { title: "Bumpers with sensor cut-outs", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Venkatesh B", role: "PPF installer", status: "On floor", load: 90, focus: "Harrier running 70 min late", tasks: [{ title: "Finish Harrier edges", due: "2:30" }, { title: "XUV700 partial", due: "3:30" }], week: [1, 1, 1, 1, 0, 1], since: "2021" },
  { name: "Naveen Kumar", role: "Polisher", status: "On floor", load: 72, focus: "Verna paint correction from 1:30", tasks: [{ title: "Verna paint depth readings", due: "1:45" }], week: [1, 1, 1, 1, 1, 1], since: "2020" },
  { name: "Sandeep Goud", role: "Ceramic specialist", status: "Busy", load: 76, focus: "BMW 330Li two-layer coat", tasks: [{ title: "Booth prep and IR lamps", due: "1:30" }, { title: "GLA top-up", due: "6:00" }], week: [1, 1, 1, 1, 1, 1], since: "2022" },
  { name: "Ramesh & Salim", role: "Wash team", status: "On floor", load: 81, focus: "2 cars in wash bays", tasks: [{ title: "Thar underbody", due: "2:00" }, { title: "Hycross interior", due: "2:30" }], week: [1, 1, 1, 1, 1, 1], since: "2023" },
  { name: "Nazia Begum", role: "Front desk & advisor", status: "On floor", load: 68, focus: "Walk-ins, warranty cards, reminders", tasks: [{ title: "Warranty card for MG Hector", due: "now" }, { title: "Call 3 lapsed customers", due: "5:00" }], week: [1, 1, 1, 1, 1, 0], since: "2022" },
];

const agents: WorkforceAgent[] = [
  { name: "Bay Planner", role: "Fits bookings into bays and moves jobs when one runs over", icon: Clock3, status: "Needs you", runsToday: 18, hoursSaved: 3.5, accuracy: 92, last: "3 min ago", skills: ["Bay timeline", "Job times", "WhatsApp"], schedule: "Every 15 min while open", inbox: [{ title: "Harrier is 70 min over", detail: "XUV700 can start in PPF bay 2 at 3:30 instead of 3:00 if Anusha agrees. Draft message ready." }], log: ["Moved Verna polish to 1:30", "Kept BMW ceramic slot after polish", "Flagged Harrier overrun"] },
  { name: "Progress Messenger", role: "Sends customers photos at every stage", icon: Camera, status: "Running", runsToday: 26, hoursSaved: 2.5, accuracy: 97, last: "just now", skills: ["Photos", "WhatsApp", "Stage tracking"], schedule: "On every stage change", log: ["Fortuner: roof film photos to Venkat Rao", "Thar: underbody before/after", "Hector: ready for pickup"] },
  { name: "Warranty Clerk", role: "Issues warranty cards and registers film rolls with the brand", icon: ShieldCheck, status: "Running", runsToday: 2, hoursSaved: 1.5, accuracy: 99, last: "40 min ago", skills: ["Roll numbers", "Brand portals", "PDF cards"], schedule: "When a coating or film job passes QC", log: ["MG Hector: 3-year ceramic card", "Registered XPEL roll XU-88231 to Fortuner", "Sent card PDF to Kiran Kumar"] },
  { name: "Repeat Caller", role: "Brings coated cars back for maintenance on time", icon: RefreshCw, status: "Idle", runsToday: 1, hoursSaved: 3, accuracy: 89, last: "9 AM", skills: ["Due dates", "WhatsApp", "Google reviews"], schedule: "Daily 10 AM", log: ["9 reminders queued", "Farhan Ali booked for today 3 PM", "2 lapsed: Sai Charan, Bhavana Reddy"] },
];

const integrations: Integration[] = [
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Bookings, stage photos, warranty cards.", synced: "just now", records: "4,812 chats", mark: "W", color: "#25d366" },
  { name: "Google Business Profile", category: "Reviews", status: "Connected", detail: "4.8 stars, 1,214 reviews. Replies drafted.", synced: "20 min ago", records: "1,214 reviews", mark: "G", color: "#4285f4" },
  { name: "Petpooja POS", category: "Billing", status: "Connected", detail: "Job cards and GST invoices at the counter.", synced: "2 min ago", records: "312 bills this month", mark: "P", color: "#ef4444" },
  { name: "XPEL dealer portal", category: "Warranty", status: "Syncing", detail: "Roll numbers and warranty registration.", synced: "running", records: "86 cars registered", mark: "X", color: "#a3a3a3" },
  { name: "Razorpay", category: "Payments", status: "Connected", detail: "UPI and card links for advances.", synced: "5 min ago", records: "₹4.6 L this month", mark: "R", color: "#3395ff" },
  { name: "Instagram", category: "Marketing", status: "Available", detail: "Post before/after reels from stage photos.", synced: "—", records: "—", mark: "IG", color: "#e1306c" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "car-detailing",
  company: "Chamak Auto Spa",
  brand: "Chamak",
  city: "Hyderabad",
  state: "TS",
  icon: Car,
  tagline: "6 bays · PPF, ceramic and detailing · 14 staff · Jubilee Hills Road No. 36",
  owner: { name: "Karthik Reddy", first: "Karthik", initials: "KR", role: "Owner" },
  theme: {
    variant: "control",
    paper: "#0b1120",
    panel: "#111a2e",
    sunk: "#0d1527",
    ink: "#e6edf7",
    mute: "#8a9bb5",
    line: "#1f2b44",
    accent: "#22d3ee",
    accentInk: "#04222a",
    soft: "#0f2a35",
    ok: "#4ade80",
    warn: "#fbbf24",
    late: "#f87171",
    info: "#a78bfa",
    heading: "mono",
  },
  pulse: [
    { label: "Bays busy", value: "4 / 6", delta: "+1", trend: [2, 3, 5, 6, 5, 4, 4], module: "bays" },
    { label: "Billing today", value: "₹3.73 L", delta: "+22%", trend: [0.2, 0.6, 1.1, 1.9, 2.6, 3.3, 3.73], tone: "ok", module: "sales" },
    { label: "Running late", value: "1 car", delta: "+70 min", good: false, trend: [0, 0, 0, 1, 1, 1, 1], tone: "late", module: "bays" },
    { label: "Repeat visits due", value: "9", delta: "2 lapsed", good: false, trend: [5, 6, 6, 7, 8, 8, 9], tone: "warn", module: "repeat" },
    { label: "Google rating", value: "4.8", delta: "+0.1", trend: [4.6, 4.6, 4.7, 4.7, 4.7, 4.8, 4.8], tone: "info" },
  ],
  agenda: [
    { at: 9, title: "Bay huddle", detail: "17 jobs, 2 full PPF days", tone: "accent", module: "bays" },
    { at: 13.5, title: "BMW to ceramic booth", detail: "After polish, IPA wipe done", tone: "info", module: "bays" },
    { at: 14, title: "Fortuner QC walk", detail: "Bonnet and roof edges", tone: "warn", module: "bays" },
    { at: 16, title: "XPEL roll order", detail: "38 ft left, 1 full body", tone: "late", module: "stock" },
    { at: 19.5, title: "Day close", detail: "Billing, photos, warranty cards", tone: "ok", module: "sales" },
  ],
  activity: [
    { time: "1:18 PM", text: "Bay Planner: Harrier is 70 min over in PPF bay 2", tone: "late" },
    { time: "1:05 PM", text: "BMW 330Li polish done, paint depth 118 µm average", tone: "ok" },
    { time: "12:52 PM", text: "MG Hector ceramic passed QC, 3-year card issued", tone: "ok" },
    { time: "12:30 PM", text: "Walk-in: Mahindra Thar foam wash + underbody", tone: "info" },
    { time: "11:40 AM", text: "Venkat Rao paid ₹90,000 advance for Fortuner PPF", tone: "info" },
  ],
  asks: [
    { q: "What's happening in the bays right now?", a: "4 of 6 bays are busy.\n\n• PPF bay 1: Fortuner full body, film on panels (step 4 of 7), finishes tomorrow\n• PPF bay 2: Harrier front-half, 70 min over because of bumper sensor cut-outs\n• Wash bays: Thar underbody and Hycross interior, both done by 2:30\n• Polish bay frees at 1:30 for the Verna; ceramic booth takes the BMW at 1:30\n\nThe Harrier overrun pushes the XUV700 to 3:30 unless Venkatesh skips lunch.", sources: ["Bay timeline", "Bay Planner"] },
    { q: "Will we run out of PPF film?", a: "XPEL Ultimate Plus is the risk: 38 ft left, and a full body uses about 55 ft. The Fortuner finishes tomorrow on what's already cut, but the Camry booked for Monday would not.\n\nGarware has 142 ft, enough for two full bodies. Order one 60\" × 100 ft XPEL roll today (₹1.65 L) and it lands Saturday from the Bengaluru distributor.", sources: ["Film & chemicals", "Bookings"] },
    { q: "Who is due for a maintenance visit?", a: "9 customers in the next 3 weeks, 2 already lapsed.\n\n• Today: Farhan Ali's Seltos, booked at 3 PM\n• This week: Sneha Kulkarni (Slavia), Ravi Teja (Scorpio-N PPF check)\n• Lapsed: Sai Charan (12 days) and Bhavana Reddy (21 days). Her PPF warranty needs the annual check to stay valid.\n\nThe 9 together spent ₹5.46 L with us; a maintenance visit is ₹1,499–₹4,999 each.", sources: ["Warranty & repeats"] },
    { q: "How much did we bill today?", a: "₹3.73 L across 17 job cards, including the full Fortuner PPF (₹1.85 L, ₹90,000 advance received).\n\n• PPF: ₹2.52 L (3 cars)\n• Ceramic: ₹79,500 (3 cars)\n• Paint correction: ₹25,500\n• Washes and interiors: ₹16,291\n\nIt's 22% above a normal Friday because of the Fortuner.", sources: ["Petpooja POS", "Job cards"] },
    { q: "Draft a message to Mohammed Rafiq about the delay", a: "Draft (not sent):\n\n“Salaam Rafiq bhai, your Harrier's front PPF is looking great. The bumper has 4 parking sensors, and we cut each one by hand so the film sits flush, which took a little longer. It will be ready by 2:45 PM instead of 1:00 PM. Photos attached. Sorry for the wait. — Nazia, Chamak Auto Spa”", sources: ["Bay timeline", "Progress photos"] },
  ],
  run: {
    label: "Runs every 15 minutes while the studio is open.",
    title: "Bay Planner",
    steps: [
      { text: "Read 17 job cards across 6 bays", result: "4 live, 1 late, 8 queued" },
      { text: "Compare stage times with the standard", result: "Harrier edges +70 min" },
      { text: "Re-fit the afternoon around the overrun", result: "XUV700 moves to 3:30, nothing else shifts" },
      { text: "Check film and coating stock for the next 5 days", result: "XPEL short for Monday's Camry" },
      { text: "Draft customer updates", result: "2 delay messages, 3 progress photo sets" },
    ],
    outcome: "Only the XUV700 moves, by 30 minutes. Order the XPEL roll today so Monday's Camry is safe, and send Rafiq and Anusha the drafts.",
    actions: ["Send Rafiq the delay note", "Move XUV700 to 3:30", "Order XPEL roll", "Book Sai Charan and Bhavana"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function CarDetailingDesk() {
  const [jobs, setJobs] = React.useState(SEED_JOBS);
  const [repeats, setRepeats] = React.useState(SEED_REPEATS);
  const late = jobs.filter((j) => j.state === "late").length;
  const modules: DeskModule[] = [
    { id: "bays", label: "Bay timeline", count: late, title: "Bay timeline", blurb: "Every car in every bay from 8 AM to 9 PM, stage by stage", icon: Clock3, notes: ["Each row is a bay; each block is a car and its package.", "The cyan line is now. A red block has run over its slot.", "Click a car to move it to the next stage, send photos or issue the warranty card."], render: () => <BaysModule jobs={jobs} setJobs={setJobs} /> },
    { id: "repeat", label: "Warranty & repeats", count: repeats.filter((r) => !r.sent && r.days <= 7).length, title: "Warranty & repeat visits", blurb: "Coated and filmed cars due for maintenance, and their warranty cards", icon: ShieldCheck, render: () => <RepeatModule repeats={repeats} setRepeats={setRepeats} /> },
    { id: "stock", label: "Film & chemicals", count: STOCK.filter((s) => s.left < s.reorder).length, title: "Film & chemicals", blurb: "PPF rolls, coating kits and compounds against what's booked", icon: Package, render: () => <StockModule /> },
    { id: "sales", label: "Sales", title: "Sales", blurb: "Billing by day and by service", icon: IndianRupee, render: () => <SalesModule jobs={jobs} /> },
    { id: "team", label: "People", title: "People", blurb: "Installers, polishers, wash team and front desk", icon: Users, render: () => <PeopleModule members={team} unit="jobs" /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents planning bays, sending photos and bringing cars back", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "WhatsApp, Google reviews, POS and the film brand portal", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: bay timeline ---------------- */

function useSimHour() {
  const now = useNow(20000);
  const [start] = React.useState(() => (typeof window === "undefined" ? 0 : performance.timeOrigin));
  const elapsed = now && start ? (now.getTime() - start) / 3.6e6 : 0;
  return Math.min(CLOSE - 0.5, SIM_NOW + elapsed);
}

function fmtHour(h: number) {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return `${hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, "0")} ${hh >= 12 ? "PM" : "AM"}`;
}

function BaysModule({ jobs, setJobs }: { jobs: Job[]; setJobs: React.Dispatch<React.SetStateAction<Job[]>> }) {
  const desk = useDesk();
  const nowH = useSimHour();
  const [open, setOpen] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<"All" | "PPF" | "Ceramic" | "Wash">("All");
  const job = jobs.find((j) => j.id === open) ?? null;
  const pct = (h: number) => `${((h - OPEN) / (CLOSE - OPEN)) * 100}%`;
  const hours = Array.from({ length: CLOSE - OPEN }, (_, i) => OPEN + i);
  const matches = (j: Job) => filter === "All" || (filter === "PPF" ? j.bay.startsWith("F") : filter === "Ceramic" ? j.bay === "C1" || j.bay === "P1" : j.bay.startsWith("W"));
  const billed = jobs.reduce((a, j) => a + j.value, 0);
  const busy = BAYS.filter((b) => jobs.some((j) => j.bay === b.id && (j.state === "live" || j.state === "late"))).length;
  const foam = useDrift(62, 1.5, 2400);

  const update = (id: string, patch: Partial<Job>) => setJobs((cur) => cur.map((j) => (j.id === id ? { ...j, ...patch } : j)));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Bays busy" value={`${busy} / 6`} hint="2 free till 1:30" icon={Car} />
        <Stat label="Job cards today" value={jobs.length} hint={`${jobs.filter((j) => j.state === "done").length} done`} icon={CheckCheck} tone="ok" />
        <Stat label="Billed today" value={inr(billed, { compact: true })} delta="+22%" icon={IndianRupee} tone="ok" trend={[0.2, 0.6, 1.1, 1.9, 2.6, 3.3, billed / 1e5]} />
        <Stat label="Water recycled" value={`${Math.round(foam)}%`} hint="RO + settling tank" icon={Droplets} tone="info" />
      </div>
      <Panel live title="Bay timeline" sub={`Now ${fmtHour(nowH)} · ${jobs.filter((j) => j.state === "queued").length} cars still to come in`} action={<Segmented size="sm" options={["All", "PPF", "Ceramic", "Wash"] as const} value={filter} onChange={setFilter} />}>
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <div className="min-w-[860px]">
            <div className="flex pb-2">
              <div className="w-[150px] shrink-0" />
              <div className="relative h-5 flex-1">
                {hours.map((h) => (
                  <span key={h} className="absolute top-0 font-mono text-[10.5px] text-d-mute" style={{ left: pct(h) }}>
                    {h > 12 ? h - 12 : h}
                    {h >= 12 ? "p" : "a"}
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              {BAYS.map((b) => (
                <div key={b.id} className="flex items-stretch">
                  <div className="w-[150px] shrink-0 py-1.5 pr-3">
                    <p className="text-[12.5px] font-semibold">{b.name}</p>
                    <p className="truncate text-[10.5px] text-d-mute">{b.tech}</p>
                  </div>
                  <div className="relative h-[58px] flex-1 rounded-[6px] bg-d-sunk">
                    {hours.map((h) => (
                      <span key={h} className="absolute inset-y-0 w-px bg-d-line/60" style={{ left: pct(h) }} />
                    ))}
                    {jobs
                      .filter((j) => j.bay === b.id)
                      .map((j) => {
                        const color = toneVar(stateTone[j.state]);
                        const end = j.state === "late" ? Math.max(j.end, nowH + 1.2) : j.end;
                        return (
                          <button
                            key={j.id}
                            type="button"
                            onClick={() => setOpen(j.id)}
                            className={cn("absolute inset-y-1 overflow-hidden rounded-[5px] px-2 text-left transition-all hover:brightness-125", !matches(j) && "opacity-25")}
                            style={{
                              left: pct(j.start),
                              width: `calc(${pct(end)} - ${pct(j.start)})`,
                              background: j.state === "queued" ? "transparent" : `color-mix(in oklab, ${color} 20%, var(--d-panel))`,
                              boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${color} ${j.state === "queued" ? 35 : 60}%, transparent)`,
                              borderStyle: j.state === "queued" ? "dashed" : undefined,
                            }}
                          >
                            <span className="flex h-full flex-col justify-center">
                              <span className="truncate text-[11.5px] font-semibold" style={{ color: j.state === "queued" ? "var(--d-mute)" : "var(--d-ink)" }}>
                                {j.car}
                              </span>
                              <span className="truncate font-mono text-[10px] text-d-mute">{j.stages[Math.min(j.at, j.stages.length - 1)]}{j.state === "done" ? " ✓" : ""}</span>
                              <span className="mt-0.5 flex gap-[2px]">
                                {j.stages.map((s, i) => (
                                  <span key={s} className="h-[3px] flex-1 rounded-full" style={{ background: i < j.at ? color : "color-mix(in oklab, var(--d-mute) 30%, transparent)" }} />
                                ))}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    <span className="absolute inset-y-0 z-[2] w-[2px] bg-d-accent shadow-[0_0_10px_var(--d-accent)]" style={{ left: pct(nowH) }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-[11.5px] text-d-mute">
          {(["live", "done", "late", "queued"] as JobState[]).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-5 rounded-[3px]" style={{ background: s === "queued" ? "transparent" : toneVar(stateTone[s]), boxShadow: `inset 0 0 0 1px ${toneVar(stateTone[s])}` }} />
              {s === "live" ? "in bay now" : s}
            </span>
          ))}
        </div>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Next cars in" sub="Bookings for the rest of today">
          <ul className="divide-y divide-d-line">
            {jobs
              .filter((j) => j.state === "queued")
              .sort((a, b) => a.start - b.start)
              .map((j) => (
                <li key={j.id} className="flex items-center gap-3 py-2.5">
                  <span className="w-16 font-mono text-[12px] text-d-accent">{fmtHour(j.start)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{j.car}</p>
                    <p className="truncate text-[11.5px] text-d-mute">{j.pkg}</p>
                  </div>
                  <span className="tnum font-mono text-[12px]">{inr(j.value)}</span>
                </li>
              ))}
          </ul>
        </Panel>
        <Panel title="Bay hours used today" sub="Booked hours out of 13">
          <HBars
            format={(v) => `${v.toFixed(1)} h`}
            max={13}
            data={BAYS.map((b) => ({ label: b.name, value: jobs.filter((j) => j.bay === b.id).reduce((a, j) => a + (j.end - j.start), 0), tone: b.id.startsWith("F") ? ("accent" as const) : b.id === "C1" ? ("info" as const) : ("ok" as const) }))}
          />
        </Panel>
      </div>
      <JobSheet
        job={job}
        onClose={() => setOpen(null)}
        onAdvance={(j) => {
          const at = Math.min(j.stages.length, j.at + 1);
          const done = at >= j.stages.length;
          update(j.id, { at, state: done ? "done" : j.state === "queued" ? "live" : j.state });
          toast.success(done ? `${j.car} passed QC` : `${j.car}: ${j.stages[at - 1]} done`, { description: done ? "Ready for pickup. Customer notified." : `Next: ${j.stages[at]}` });
          desk.log(`${j.car} ${done ? "ready for pickup" : `${j.stages[at - 1]} done`}`, done ? "ok" : "info");
        }}
        onDelay={(j) => {
          update(j.id, { end: j.end + 0.5, state: j.state === "queued" ? "queued" : "late" });
          toast(`${j.car} pushed 30 min`, { description: "Bay Planner re-fit the rest of the bay." });
          desk.log(`${j.car} pushed 30 min`, "warn");
        }}
      />
    </div>
  );
}

function JobSheet({ job, onClose, onAdvance, onDelay }: { job: Job | null; onClose: () => void; onAdvance: (j: Job) => void; onDelay: (j: Job) => void }) {
  const desk = useDesk();
  const bay = BAYS.find((b) => b.id === job?.bay);
  const finished = job ? job.at >= job.stages.length : false;
  return (
    <Sheet
      open={!!job}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={job ? `${job.id} · ${bay?.name} · ${bay?.tech}` : ""}
      title={job?.car ?? ""}
      sub={job ? `${job.reg} · ${job.customer}` : ""}
      footer={
        job && (
          <>
            <Btn
              icon={Camera}
              onClick={() => {
                toast.success("Progress photos sent", { description: `${job.customer} on WhatsApp, stage: ${job.stages[Math.max(0, job.at - 1)]}` });
                desk.log(`Photos sent to ${job.customer}`, "info");
              }}
            >
              Send photos
            </Btn>
            {finished && job.warranty ? (
              <Btn
                variant="solid"
                icon={BadgeCheck}
                onClick={() => {
                  toast.success("Warranty card issued", { description: `${job.warranty} · PDF sent to ${job.customer}, registered with the brand` });
                  desk.log(`Warranty card issued for ${job.car}`, "ok");
                  onClose();
                }}
              >
                Issue warranty card
              </Btn>
            ) : (
              <Btn variant="solid" icon={CheckCheck} disabled={finished} onClick={() => onAdvance(job)}>
                {finished ? "Ready for pickup" : `Mark ${job.stages[job.at]} done`}
              </Btn>
            )}
          </>
        )
      }
    >
      {job && (
        <div className="space-y-5">
          <KV
            items={[
              { k: "Package", v: job.pkg },
              { k: "Bill", v: inr(job.value) },
              { k: "Slot", v: `${fmtHour(job.start)} – ${fmtHour(job.end)}` },
              { k: "Status", v: <Pill tone={stateTone[job.state]}>{job.state === "live" ? "In bay" : job.state}</Pill> },
              ...(job.warranty ? [{ k: "Warranty", v: job.warranty }] : []),
            ]}
          />
          {job.note && <p className="rounded-[8px] bg-d-sunk p-3 text-[13px]">{job.note}</p>}
          <div>
            <p className="mb-2 text-[12px] font-medium text-d-mute">Stages</p>
            <ol className="space-y-1.5">
              {job.stages.map((s, i) => (
                <li key={s} className="flex items-center gap-3 rounded-[8px] border border-d-line px-3 py-2 text-[13px]">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full font-mono text-[10px]" style={{ background: i < job.at ? "var(--d-ok)" : i === job.at ? "var(--d-accent)" : "var(--d-sunk)", color: i <= job.at ? "var(--d-paper)" : "var(--d-mute)" }}>
                    {i < job.at ? "✓" : i + 1}
                  </span>
                  <span className={cn("flex-1", i < job.at && "text-d-mute line-through")}>{s}</span>
                  {i === job.at && !finished && <Pill tone="accent">now</Pill>}
                </li>
              ))}
            </ol>
          </div>
          {!finished && (
            <Btn size="sm" variant="ghost" icon={Timer} onClick={() => onDelay(job)}>
              Push 30 min
            </Btn>
          )}
        </div>
      )}
    </Sheet>
  );
}

/* ---------------- Warranty & repeat visits ---------------- */

function RepeatModule({ repeats, setRepeats }: { repeats: Repeat[]; setRepeats: React.Dispatch<React.SetStateAction<Repeat[]>> }) {
  const desk = useDesk();
  const send = (ids: string[]) => {
    setRepeats((cur) => cur.map((r) => (ids.includes(r.id) ? { ...r, sent: true } : r)));
    toast.success(`${ids.length} reminder${ids.length > 1 ? "s" : ""} sent`, { description: "WhatsApp with a 1-tap booking link and the warranty terms." });
    desk.log(`Repeat Caller sent ${ids.length} maintenance reminders`, "info");
  };
  const lapsed = repeats.filter((r) => r.days < 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Due in 3 weeks" value={repeats.filter((r) => r.days >= 0).length} icon={RefreshCw} />
        <Stat label="Lapsed" value={lapsed.length} hint="warranty at risk" icon={ShieldCheck} tone="late" />
        <Stat label="Came back on time" value="71%" delta="+9 pts" hint="since reminders started" icon={Sparkles} tone="ok" />
        <Stat label="Warranty cards live" value="412" hint="PPF 168 · ceramic 244" icon={BadgeCheck} tone="info" />
      </div>
      <Panel title="Maintenance due" sub="Ceramic washes every 6 months, PPF checks every year. Missing them voids the warranty.">
        <DataTable
          rows={repeats}
          rowKey={(r) => r.id}
          search={(r) => `${r.customer} ${r.car}`}
          searchPlaceholder="Search customer or car"
          filter={{ get: (r) => (r.days < 0 ? "Lapsed" : r.days <= 7 ? "This week" : "Later"), options: ["Lapsed", "This week", "Later"] }}
          bulk={[{ label: "Send reminders", run: send }]}
          columns={[
            { key: "c", label: "Customer", render: (r) => <span className="font-medium">{r.customer}</span>, sort: (r) => r.customer },
            { key: "car", label: "Car", render: (r) => r.car },
            { key: "svc", label: "Service", render: (r) => <span className="text-d-mute">{r.service}</span>, wide: true },
            { key: "due", label: "Due", render: (r) => <span className="font-mono text-[12px]" style={{ color: r.days < 0 ? "var(--d-late)" : r.days <= 2 ? "var(--d-warn)" : undefined }}>{r.due}</span>, sort: (r) => r.days },
            { key: "spend", label: "Lifetime", align: "right", render: (r) => <span className="tnum font-mono">{inr(r.spend, { compact: true })}</span>, sort: (r) => r.spend },
            {
              key: "act",
              label: "",
              align: "right",
              render: (r) =>
                r.sent ? (
                  <Pill tone="ok">Reminded</Pill>
                ) : (
                  <Btn size="sm" variant="soft" icon={MessageCircle} onClick={(e) => { e.stopPropagation(); send([r.id]); }}>
                    Remind
                  </Btn>
                ),
            },
          ]}
        />
      </Panel>
      <Panel title="Reviews after pickup" sub="Google reviews asked for and received this month">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2">
            <Star className="h-7 w-7 fill-[var(--d-warn)] text-d-warn" />
            <span className="desk-h text-[34px] font-semibold">4.8</span>
          </div>
          <div className="min-w-[220px] flex-1 space-y-2">
            {[
              ["5 stars", 88],
              ["4 stars", 9],
              ["3 or less", 3],
            ].map(([l, v]) => (
              <div key={l} className="flex items-center gap-3 text-[12.5px]">
                <span className="w-16 text-d-mute">{l}</span>
                <Meter value={Number(v)} tone={l === "3 or less" ? "late" : "accent"} />
                <span className="w-8 font-mono">{v}%</span>
              </div>
            ))}
          </div>
        </div>
      </Panel>
    </div>
  );
}

/* ---------------- Film & chemicals ---------------- */

function StockModule() {
  const desk = useDesk();
  const [ordered, setOrdered] = React.useState<Set<string>>(new Set());
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Below reorder" value={STOCK.filter((s) => s.left < s.reorder).length} icon={Package} tone="late" />
        <Stat label="Film on hand" value={`${STOCK.filter((s) => s.unit === "ft").reduce((a, s) => a + s.left, 0)} ft`} hint="about 4 full bodies" icon={ShieldCheck} />
        <Stat label="Stock value" value="₹4.1 L" hint="film ₹3.2 L, chemicals ₹0.9 L" icon={IndianRupee} />
      </div>
      <Panel title="Film & chemicals" sub="Counted Monday, used stock deducted from job cards">
        <ul className="divide-y divide-d-line">
          {STOCK.map((s) => {
            const low = s.left < s.reorder;
            return (
              <li key={s.id} className="flex flex-wrap items-center gap-4 py-3">
                <FlaskConical className="h-4 w-4 text-d-mute" />
                <div className="min-w-[200px] flex-1">
                  <p className="text-[13.5px] font-medium">
                    {s.item} <span className="text-d-mute">· {s.brand}</span>
                  </p>
                  <p className="text-[11.5px] text-d-mute">
                    {s.perJob} · {inr(s.cost)}/{s.unit === "ft" ? "ft" : s.unit.replace(/s$/, "")}
                  </p>
                </div>
                <div className="w-[180px]">
                  <p className="flex justify-between font-mono text-[11.5px]">
                    <span>
                      {s.left} {s.unit}
                    </span>
                    <span className="text-d-mute">min {s.reorder}</span>
                  </p>
                  <Meter value={s.left} max={s.reorder * 2.5} tone={low ? "late" : "ok"} className="mt-1" />
                </div>
                {low ? (
                  ordered.has(s.id) ? (
                    <Pill tone="info">Ordered</Pill>
                  ) : (
                    <Btn
                      size="sm"
                      variant="solid"
                      onClick={() => {
                        setOrdered((o) => new Set(o).add(s.id));
                        toast.success(`Order placed: ${s.brand}`, { description: "PO sent to the distributor on WhatsApp. Arrives in 2 days." });
                        desk.log(`Reorder: ${s.brand} ${s.item}`, "info");
                      }}
                    >
                      Reorder
                    </Btn>
                  )
                ) : (
                  <Pill tone="ok">OK</Pill>
                )}
              </li>
            );
          })}
        </ul>
      </Panel>
    </div>
  );
}

/* ---------------- Sales ---------------- */

function SalesModule({ jobs }: { jobs: Job[] }) {
  const [range, setRange] = React.useState<"14 days" | "6 weeks">("14 days");
  const by = (pred: (j: Job) => boolean) => jobs.filter(pred).reduce((a, j) => a + j.value, 0);
  const days = range === "14 days" ? 14 : 42;
  const series = Array.from({ length: days }, (_, i) => Math.round(1.1 + Math.sin(i / 2.3) * 0.5 + (i % 7 === 5 ? 1.4 : 0) + i * 0.015 + (i === days - 1 ? 1.6 : 0)));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="This month" value="₹38.6 L" delta="+18%" icon={IndianRupee} tone="ok" />
        <Stat label="Average bill" value="₹11,840" delta="+₹1,200" hint="more PPF" icon={Sparkles} />
        <Stat label="PPF share of sales" value="58%" icon={ShieldCheck} tone="info" />
        <Stat label="Advances held" value="₹2.6 L" hint="7 bookings" icon={Clock3} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Billing by day" sub="₹ lakh" action={<Segmented size="sm" options={["14 days", "6 weeks"] as const} value={range} onChange={setRange} />}>
          <AreaChart labels={series.map((_, i) => `D${i + 1}`)} series={[{ name: "Billing", data: series, tone: "accent" }]} format={(v) => `₹${v} L`} height={200} />
        </Panel>
        <Panel title="Today by service" sub="From the job cards">
          <Donut
            center={inr(by(() => true), { compact: true })}
            sub="today"
            segments={[
              { label: "PPF", value: by((j) => j.bay.startsWith("F")), tone: "accent" },
              { label: "Ceramic", value: by((j) => j.bay === "C1"), tone: "info" },
              { label: "Paint correction", value: by((j) => j.bay === "P1"), tone: "warn" },
              { label: "Wash & interior", value: by((j) => j.bay.startsWith("W")), tone: "ok" },
            ]}
          />
        </Panel>
      </div>
    </div>
  );
}
