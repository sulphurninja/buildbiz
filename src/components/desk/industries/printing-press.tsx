"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  BookOpen,
  Boxes,
  CalendarDays,
  ClipboardList,
  Gauge as GaugeIcon,
  IndianRupee,
  Layers,
  MessageCircle,
  Pause,
  Play,
  Plug,
  Printer,
  Receipt,
  ScrollText,
  Send,
  Timer,
  Truck,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut, HBars } from "../charts";
import { AgingBar, Board, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, Field, inputClass, inr, KV, Meter, Modal, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Kalpana Offset, Sivakasi. Fictional offset press.
   Rail x-axis is today's clock: 6 AM to 10 PM, two shifts. Now = 1:15 PM.
   ============================================================ */

const NOW = 13.25;
const RAIL_FROM = 6;
const RAIL_TO = 22;

type PressId = "P1" | "P2" | "P3" | "P4";
type TicketState = "done" | "running" | "makeready" | "queued" | "blocked";

const presses: { id: PressId; name: string; kind: string; operator: string; speed: number }[] = [
  { id: "P1", name: "Press 1 · SM 102", kind: "4-colour, 28×40", operator: "Selvam", speed: 9500 },
  { id: "P2", name: "Press 2 · Lithrone", kind: "5-colour + coater", operator: "Arumugam", speed: 11000 },
  { id: "P3", name: "Press 3 · SORM", kind: "Single colour, book text", operator: "Karthik", speed: 6500 },
  { id: "P4", name: "Press 4 · Ryobi", kind: "2-colour, 19×25", operator: "Manikandan", speed: 7000 },
];

type Ticket = {
  id: string;
  press: PressId;
  title: string;
  customer: string;
  from: number;
  to: number;
  sheets: number;
  done: number;
  colours: string;
  paper: string;
  plates: number;
  state: TicketState;
  note?: string;
};

const seedTickets: Ticket[] = [
  { id: "K-4412", press: "P1", title: "2027 wall calendar, 12 leaves", customer: "Sri Murugan Traders, Madurai", from: 6, to: 10.5, sheets: 36000, done: 36000, colours: "4+0", paper: "Art paper 130 gsm, 28×40", plates: 4, state: "done" },
  { id: "K-4415", press: "P1", title: "Daily sheet calendar backing board", customer: "Lakshmi Agencies, Tirunelveli", from: 10.75, to: 15.5, sheets: 42000, done: 24600, colours: "4+0", paper: "Art card 300 gsm, 28×40", plates: 4, state: "running" },
  { id: "K-4421", press: "P1", title: "Temple diary covers", customer: "Arulmigu Prints, Palani", from: 15.75, to: 19, sheets: 18000, done: 0, colours: "4+0 + spot gold", paper: "Art card 300 gsm", plates: 5, state: "queued" },
  { id: "K-4409", press: "P2", title: "Sweet box cartons, 1 kg", customer: "Anand Sweets, Coimbatore", from: 6, to: 11, sheets: 30000, done: 30000, colours: "5+0 + aqueous", paper: "Duplex board 350 gsm, grey back", plates: 5, state: "done" },
  { id: "K-4418", press: "P2", title: "Fireworks gift box wraps", customer: "Ayyan Crackers, Sivakasi", from: 11.25, to: 14, sheets: 24000, done: 0, colours: "4+1 + UV varnish", paper: "Duplex board 300 gsm", plates: 5, state: "makeready", note: "Shade match on brand red, customer on video call" },
  { id: "K-4424", press: "P2", title: "Pharma mono cartons, 10s strip", customer: "Medisun Labs, Madurai", from: 14.5, to: 18.5, sheets: 28000, done: 0, colours: "3+0 + varnish", paper: "SBS board 280 gsm", plates: 4, state: "queued" },
  { id: "K-4405", press: "P3", title: "Class 6 Tamil workbook, text", customer: "Vidya Publishers, Chennai", from: 6, to: 16, sheets: 64000, done: 49800, colours: "1+1", paper: "Maplitho 70 gsm, 23×36", plates: 2, state: "running" },
  { id: "K-4426", press: "P3", title: "Account book ruling, 200 pages", customer: "Ganesh Stationers, Virudhunagar", from: 16.25, to: 21, sheets: 30000, done: 0, colours: "1+1", paper: "Maplitho 58 gsm", plates: 2, state: "queued" },
  { id: "K-4419", press: "P4", title: "Diary inner pages, 2 colour", customer: "Arulmigu Prints, Palani", from: 7, to: 12.5, sheets: 20000, done: 20000, colours: "2+2", paper: "Maplitho 70 gsm", plates: 4, state: "done" },
  { id: "K-4422", press: "P4", title: "Hospital OPD booklets", customer: "Meenakshi Hospital supplies", from: 12.75, to: 16, sheets: 12000, done: 0, colours: "2+1", paper: "Maplitho 70 gsm", plates: 3, state: "blocked", note: "Plates for side B failed — scratch on cyan, CTP remaking" },
  { id: "K-4427", press: "P4", title: "Wedding invitation inserts", customer: "Thangam Cards, Sivakasi", from: 16.5, to: 19.5, sheets: 8000, done: 0, colours: "2+0", paper: "Art card 250 gsm", plates: 2, state: "queued" },
];

const STAGES = ["Pre-press", "Plates", "On press", "Post-press", "Packed", "Dispatched"] as const;
type Stage = (typeof STAGES)[number];
type Docket = { id: string; title: string; customer: string; qty: string; value: number; due: string; stage: Stage; post: string; rush?: boolean };

const seedDockets: Docket[] = [
  { id: "K-4430", title: "2027 table calendar, 6 leaves", customer: "Kumaran Silks, Chennai", qty: "15,000 pcs", value: 412000, due: "24 Dec", stage: "Pre-press", post: "Wiro + easel", rush: true },
  { id: "K-4431", title: "Matchbox outer labels", customer: "Vel Match Works, Kovilpatti", qty: "4.8 lakh", value: 96000, due: "27 Dec", stage: "Pre-press", post: "Guillotine" },
  { id: "K-4428", title: "School notebook covers", customer: "Ganesh Stationers, Virudhunagar", qty: "60,000", value: 238000, due: "26 Dec", stage: "Plates", post: "Matt lamination" },
  { id: "K-4422", title: "Hospital OPD booklets", customer: "Meenakshi Hospital supplies", qty: "6,000 books", value: 144000, due: "21 Dec", stage: "Plates", post: "Centre pin" },
  { id: "K-4415", title: "Daily calendar backing board", customer: "Lakshmi Agencies, Tirunelveli", qty: "42,000", value: 356000, due: "22 Dec", stage: "On press", post: "Die-cut + eyelet" },
  { id: "K-4405", title: "Class 6 Tamil workbook", customer: "Vidya Publishers, Chennai", qty: "16,000 books", value: 688000, due: "28 Dec", stage: "On press", post: "Perfect binding" },
  { id: "K-4418", title: "Fireworks gift box wraps", customer: "Ayyan Crackers, Sivakasi", qty: "24,000", value: 264000, due: "20 Dec", stage: "On press", post: "UV + die-cut", rush: true },
  { id: "K-4412", title: "2027 wall calendar", customer: "Sri Murugan Traders, Madurai", qty: "3,000 sets", value: 540000, due: "19 Dec", stage: "Post-press", post: "Wiro + hanger" },
  { id: "K-4409", title: "Sweet box cartons, 1 kg", customer: "Anand Sweets, Coimbatore", qty: "30,000", value: 315000, due: "19 Dec", stage: "Post-press", post: "Die-cut + pasting" },
  { id: "K-4419", title: "Temple diary 2027", customer: "Arulmigu Prints, Palani", qty: "5,000", value: 465000, due: "23 Dec", stage: "Post-press", post: "Case binding" },
  { id: "K-4401", title: "Fireworks price lists", customer: "Sri Kaliswari Agencies", qty: "40,000", value: 82000, due: "18 Dec", stage: "Packed", post: "Folding" },
  { id: "K-4398", title: "Bank calendar, 12 leaves", customer: "Pandian Co-op Bank", qty: "8,000", value: 612000, due: "17 Dec", stage: "Dispatched", post: "Wiro + hanger" },
];

type Paper = { item: string; mill: string; gsm: number; size: string; stockKg: number; reservedKg: number; reorderKg: number; rate: number };
const papers: Paper[] = [
  { item: "Maplitho", mill: "TNPL, Karur", gsm: 70, size: "23×36", stockKg: 18400, reservedKg: 11200, reorderKg: 8000, rate: 78 },
  { item: "Maplitho", mill: "TNPL, Karur", gsm: 58, size: "23×36", stockKg: 6200, reservedKg: 5400, reorderKg: 5000, rate: 76 },
  { item: "Art paper", mill: "JK Paper", gsm: 130, size: "28×40", stockKg: 7600, reservedKg: 3100, reorderKg: 4000, rate: 96 },
  { item: "Art card", mill: "ITC Cyber XL", gsm: 300, size: "28×40", stockKg: 2100, reservedKg: 3400, reorderKg: 3000, rate: 112 },
  { item: "Art card", mill: "ITC Cyber XL", gsm: 250, size: "25×36", stockKg: 1900, reservedKg: 900, reorderKg: 1500, rate: 110 },
  { item: "Duplex board, grey back", mill: "Sripathi Boards", gsm: 350, size: "28×40", stockKg: 9800, reservedKg: 4200, reorderKg: 5000, rate: 58 },
  { item: "Duplex board", mill: "Sripathi Boards", gsm: 300, size: "25×36", stockKg: 5400, reservedKg: 4600, reorderKg: 4000, rate: 57 },
  { item: "SBS board", mill: "ITC Safire", gsm: 280, size: "25×36", stockKg: 3600, reservedKg: 2800, reorderKg: 2500, rate: 118 },
];

type Due = { customer: string; town: string; job: string; amount: number; days: number; promise?: string };
const dues: Due[] = [
  { customer: "Pandian Co-op Bank", town: "Madurai", job: "K-4398 bank calendar", amount: 612000, days: 2, promise: "RTGS on 20 Dec" },
  { customer: "Sri Murugan Traders", town: "Madurai", job: "K-4388 wall calendar 2026 balance", amount: 186000, days: 74 },
  { customer: "Vidya Publishers", town: "Chennai", job: "K-4371 workbooks, term 2", amount: 482000, days: 58, promise: "After govt order release" },
  { customer: "Ayyan Crackers", town: "Sivakasi", job: "K-4360 gift box wraps", amount: 228000, days: 96 },
  { customer: "Anand Sweets", town: "Coimbatore", job: "K-4379 Deepavali cartons", amount: 264000, days: 41 },
  { customer: "Kumaran Silks", town: "Chennai", job: "K-4430 advance due", amount: 206000, days: 6 },
  { customer: "Ganesh Stationers", town: "Virudhunagar", job: "K-4356 notebook covers", amount: 158000, days: 112 },
  { customer: "Medisun Labs", town: "Madurai", job: "K-4383 mono cartons", amount: 172000, days: 33 },
  { customer: "Thangam Cards", town: "Sivakasi", job: "K-4369 invitation inserts", amount: 94000, days: 81 },
  { customer: "Lakshmi Agencies", town: "Tirunelveli", job: "K-4385 daily sheet pads", amount: 338000, days: 27 },
  { customer: "Arulmigu Prints", town: "Palani", job: "K-4390 diary advance balance", amount: 0, days: 0 },
].filter((d) => d.amount > 0);

const team: TeamMember[] = [
  { name: "R. Ponraj", role: "Owner", status: "Busy", load: 90, focus: "Shade approval with Ayyan Crackers, art card order", tasks: [{ title: "Approve brand red on K-4418", due: "1:30" }, { title: "Call ITC dealer for 300 gsm", due: "3:00" }, { title: "Pandian bank calendar bill", due: "5:00", done: true }], week: [1, 1, 1, 1, 1, 1], since: "1998" },
  { name: "Kalpana Ponraj", role: "Partner, accounts & dues", status: "On floor", load: 72, focus: "Ganesh Stationers at 112 days", tasks: [{ title: "Follow up Ganesh Stationers", due: "12:00" }, { title: "GST R1 draft", due: "Fri" }], week: [1, 1, 1, 1, 1, 0], since: "1998" },
  { name: "Selvam M.", role: "Press 1 operator", status: "On floor", load: 88, focus: "K-4415 backing board, 24,600 of 42,000", tasks: [{ title: "Blanket wash after K-4415", due: "3:30" }], week: [1, 1, 1, 1, 1, 1], since: "2006" },
  { name: "Arumugam S.", role: "Press 2 operator", status: "Busy", load: 94, focus: "Make-ready on Ayyan wraps, 38 min so far", tasks: [{ title: "Get OK sheet signed", due: "1:45" }, { title: "Coater blanket change", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2009" },
  { name: "Divya R.", role: "Pre-press & CTP", status: "Busy", load: 86, focus: "Remaking cyan plate for K-4422", tasks: [{ title: "Remake K-4422 side B cyan", due: "1:40" }, { title: "Imposition K-4430 table calendar", due: "5:00" }], week: [1, 1, 1, 0, 1, 1], since: "2016" },
  { name: "Muthu Pandi", role: "Post-press supervisor", status: "On floor", load: 78, focus: "Wiro binding K-4412, 1,900 of 3,000 sets", tasks: [{ title: "Die-cut K-4409 cartons", due: "4:00" }, { title: "Pack K-4412 for Madurai lorry", due: "6:30" }], week: [1, 1, 1, 1, 1, 1], since: "2011" },
  { name: "Jeyaraj K.", role: "Paper godown & dispatch", status: "In field", load: 60, focus: "At Sripathi Boards for duplex lot", tasks: [{ title: "GRN duplex 300 gsm", due: "4:30" }, { title: "Book lorry to Chennai", due: "6:00" }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
];

const agents: WorkforceAgent[] = [
  { name: "Rail Planner", role: "Sequences press tickets to save wash-ups and make-ready", icon: Printer, status: "Needs you", runsToday: 12, hoursSaved: 5.5, accuracy: 92, last: "3 min ago", skills: ["Colour sequence", "Plate status", "Press speeds"], schedule: "Every 20 min, 6 AM – 10 PM", inbox: [{ title: "Swap K-4427 onto Press 4 now while K-4422 waits for plates?", detail: "Invitation inserts are 2-colour and plates are ready. Saves 1 h 50 min of idle press." }], log: ["Put K-4421 after K-4415: same art card, no paper change", "Flagged K-4422 blocked on cyan plate", "Pulled K-4424 forward 30 min on Press 2"] },
  { name: "Paper Keeper", role: "Matches job paper to godown stock and raises mill orders", icon: Layers, status: "Needs you", runsToday: 5, hoursSaved: 3, accuracy: 90, last: "25 min ago", skills: ["Godown stock", "Job cards", "Mill rates"], schedule: "After every new docket", inbox: [{ title: "Art card 300 gsm is 1,300 kg short", detail: "K-4415 and K-4421 need 3,400 kg; 2,100 kg in godown. ITC dealer quoted ₹112/kg, 2-day delivery." }], log: ["Reserved 3,100 kg art paper for K-4430", "Duplex 300 gsm below reorder", "Matched TNPL invoice to GRN 1182"] },
  { name: "Proof Chaser", role: "Sends proofs and OK sheets on WhatsApp and chases sign-off", icon: MessageCircle, status: "Running", runsToday: 9, hoursSaved: 4, accuracy: 95, last: "just now", skills: ["PDF proofs", "WhatsApp", "Colour notes"], schedule: "On every new proof", log: ["Kumaran Silks approved table calendar proof v3", "Reminded Vel Match Works for label artwork", "Ayyan Crackers joined video call for shade"] },
  { name: "Dues Collector", role: "Follows up customer payments before the season ends", icon: IndianRupee, status: "Running", runsToday: 4, hoursSaved: 3.5, accuracy: 89, last: "1 h ago", skills: ["Tally", "Ageing", "WhatsApp"], schedule: "Daily 11 AM and 5 PM", log: ["Ganesh Stationers at 112 days, escalated", "Pandian Bank promised RTGS 20 Dec", "Queued 5 reminders for 5 PM"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Job bills, GST, customer ledgers.", synced: "8 min ago", records: "9,410 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Proofs, OK sheets, dispatch photos and reminders.", synced: "just now", records: "1,860 chats", mark: "W", color: "#1f9d55" },
  { name: "CTP plate setter", category: "Pre-press", status: "Syncing", detail: "Plate output log, remakes and plate count per job.", synced: "live", records: "64 plates today", mark: "CTP", color: "#be123c" },
  { name: "Press counters", category: "Production", status: "Connected", detail: "Impression counters on all four presses.", synced: "live", records: "4 presses", mark: "PC", color: "#1e3a8a" },
  { name: "Gmail", category: "Messaging", status: "Connected", detail: "Artwork and PO mails turned into dockets.", synced: "14 min ago", records: "720 threads", mark: "G", color: "#ea4335" },
  { name: "IndiaMART", category: "Sales", status: "Available", detail: "Carton and calendar enquiries into quotes.", synced: "—", records: "—", mark: "IM", color: "#2e3192" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "printing-press",
  company: "Kalpana Offset",
  brand: "Kalpana",
  city: "Sivakasi",
  state: "TN",
  icon: Printer,
  tagline: "Books, cartons and calendars · 4 offset presses · 86 people",
  owner: { name: "R. Ponraj", first: "Ponraj", initials: "RP", role: "Owner" },
  theme: {
    variant: "atelier",
    paper: "#f7f4f3",
    panel: "#ffffff",
    sunk: "#f0ebea",
    ink: "#1d1a2b",
    mute: "#6c6676",
    line: "#e7e0df",
    accent: "#be123c",
    accentInk: "#ffffff",
    soft: "#fbe8ed",
    ok: "#2f8a5f",
    warn: "#c2821f",
    late: "#d9480f",
    info: "#1e3a8a",
    heading: "display",
  },
  brief:
    "Press 4 is idle because a cyan plate failed; run the invitation inserts there now. Art card 300 gsm is 1,300 kg short for tomorrow, and ₹3.9 L is stuck past 90 days.",
  pulse: [
    { label: "Presses running", value: "2 of 4", delta: "-1", good: false, trend: [4, 4, 3, 4, 3, 3, 2], module: "rail" },
    { label: "Sheets today", value: "1.6 L", delta: "+8%", trend: [20, 46, 72, 98, 120, 142, 160], tone: "ok", module: "rail" },
    { label: "Jobs due this week", value: "9", delta: "+2", good: false, trend: [5, 6, 6, 7, 8, 8, 9], tone: "warn", module: "dockets" },
    { label: "Customer dues", value: "₹27.4 L", delta: "-4%", good: true, trend: [31, 30, 30, 29, 28, 28, 27.4], tone: "warn", module: "money" },
  ],
  agenda: [
    { at: 6, title: "Shift A starts", detail: "4 presses, 2 jobs on make-ready", tone: "neutral", module: "rail" },
    { at: 11, title: "Paper indent", detail: "Art card 300 gsm short", tone: "warn", module: "paper" },
    { at: 13.5, title: "OK sheet: Ayyan wraps", detail: "Brand red shade on video call", tone: "accent", module: "rail" },
    { at: 15, title: "Dues review with Kalpana", detail: "10 customers, 3 past 75 days", count: 10, tone: "late", module: "money" },
    { at: 18.5, title: "Madurai lorry", detail: "K-4412 wall calendars, 3,000 sets", tone: "ok", module: "dockets" },
    { at: 22, title: "Shift B close", detail: "Counters, plate log, tomorrow's rail", tone: "neutral", module: "rail" },
  ],
  activity: [
    { time: "1:02 PM", text: "CTP: cyan plate for K-4422 side B failed, remake started", tone: "late" },
    { time: "12:40 PM", text: "Press 1 crossed 24,000 sheets on K-4415", tone: "ok" },
    { time: "12:15 PM", text: "Kumaran Silks approved table calendar proof v3", tone: "ok" },
    { time: "11:30 AM", text: "Paper Keeper: art card 300 gsm below what's booked", tone: "warn" },
    { time: "10:50 AM", text: "K-4412 wall calendar off press, 36,000 sheets", tone: "info" },
    { time: "9:20 AM", text: "Pandian Co-op Bank promised RTGS of ₹6.1 L on 20 Dec", tone: "info" },
  ],
  asks: [
    { q: "Why is Press 4 standing?", a: "K-4422 hospital booklets is blocked: the cyan plate for side B came out scratched and Divya is remaking it, about 25 minutes.\n\nPress 4 has been idle since 12:45. The invitation inserts K-4427 (Thangam Cards, 8,000 sheets, 2-colour) have plates ready and the same 70-gsm-friendly setup. Running them now and K-4422 after saves about 1 h 50 min of idle press.", sources: ["Press ticket rail", "CTP log"] },
    { q: "Do we have paper for tomorrow?", a: "Mostly. One gap:\n• Art card 300 gsm: 2,100 kg in godown, 3,400 kg booked for K-4415 and K-4421. Short 1,300 kg.\n\nDuplex 300 gsm and Maplitho 58 gsm are under reorder level but cover booked jobs. The ITC dealer quoted ₹112/kg with 2-day delivery; order 2,000 kg (₹2.24 L) today so Press 1 doesn't stop on Saturday.", sources: ["Paper godown", "Job dockets"] },
    { q: "How much money is stuck with customers?", a: "₹27.4 L across 10 customers. ₹3.9 L is past 90 days: Ganesh Stationers ₹1.58 L at 112 days and Ayyan Crackers ₹2.28 L at 96 days. Ayyan has a fresh job on Press 2 today, so this is the moment to ask.\n\nPandian Co-op Bank's ₹6.1 L is promised by RTGS on 20 Dec.", sources: ["Tally ledgers", "Dues Collector log"] },
    { q: "Which jobs are at risk this week?", a: "Three:\n• K-4418 Ayyan gift wraps, due 20 Dec: still on make-ready, UV and die-cut after. Tight but doable if the OK sheet is signed by 2 PM.\n• K-4422 OPD booklets, due 21 Dec: blocked on a plate.\n• K-4430 Kumaran table calendar, due 24 Dec: still in pre-press with wiro and easel after printing.", sources: ["Job dockets", "Press ticket rail"] },
    { q: "What did plates cost us this month?", a: "620 plates so far, ₹1.86 L at about ₹300 a plate. 14 were remakes (₹4,200), 9 of them on Press 2 carton jobs where the customer changed artwork after the proof was signed. Charging a ₹350 remake fee after sign-off would have covered most of it.", sources: ["CTP log", "Costing"] },
  ],
  run: {
    label: "Runs every 20 minutes. You can also run it now.",
    title: "Rail Planner",
    steps: [
      { text: "Read 11 tickets across 4 presses", result: "4 done, 2 running, 1 on make-ready, 1 blocked" },
      { text: "Check plate status from the CTP log", result: "K-4422 side B cyan failed, remake in 25 min" },
      { text: "Match paper on each ticket to the godown", result: "Art card 300 gsm short 1,300 kg" },
      { text: "Re-sequence idle presses", result: "Press 4: run K-4427 now, K-4422 after" },
      { text: "Draft customer and mill messages", result: "1 mill order, 1 proof nudge" },
    ],
    outcome: "Move the invitation inserts onto Press 4 now and order 2,000 kg of art card 300 gsm today. That keeps all four presses busy through Saturday and K-4418 on its 20 Dec date.",
    actions: ["Run K-4427 on Press 4", "Order 2,000 kg art card", "Nudge Ayyan for OK sheet", "Send K-4412 dispatch note"],
  },
};

/* ============================================================
   Helpers
   ============================================================ */

function clock(h: number) {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  const h12 = ((hh + 11) % 12) + 1;
  return `${h12}:${String(mm).padStart(2, "0")} ${hh >= 12 ? "PM" : "AM"}`;
}
const pct = (h: number) => ((h - RAIL_FROM) / (RAIL_TO - RAIL_FROM)) * 100;
const stateTone: Record<TicketState, Tone> = { done: "ok", running: "accent", makeready: "warn", queued: "neutral", blocked: "late" };
const stateLabel: Record<TicketState, string> = { done: "Done", running: "Running", makeready: "Make-ready", queued: "Queued", blocked: "Blocked" };

/* ============================================================
   Desk
   ============================================================ */

export default function PrintingPressDesk() {
  const [tickets, setTickets] = React.useState(seedTickets);
  const [dockets, setDockets] = React.useState(seedDockets);
  const blocked = tickets.filter((t) => t.state === "blocked").length;
  const shortPaper = papers.filter((p) => p.stockKg < p.reservedKg).length;

  const modules: DeskModule[] = [
    {
      id: "rail",
      label: "Press rail",
      count: blocked,
      title: "Press ticket rail",
      blurb: "Every job ticket hanging on its press across today's two shifts, with plates, paper and progress",
      icon: Printer,
      notes: ["Each row is a press; each ticket is a job hung on the rail for its planned hours. The red line is now.", "Filled part of a ticket is sheets printed. Amber is make-ready, red is blocked on plates or paper.", "Click a ticket to start, pause, finish or move it to another press."],
      render: () => <RailHome tickets={tickets} setTickets={setTickets} />,
    },
    { id: "dockets", label: "Job dockets", count: dockets.filter((d) => d.rush).length, title: "Job dockets", blurb: "Every job from artwork to lorry: pre-press, plates, press, post-press and dispatch", icon: ClipboardList, render: () => <DocketsTab dockets={dockets} setDockets={setDockets} /> },
    { id: "paper", label: "Paper godown", count: shortPaper, title: "Paper godown", blurb: "Board and paper by mill and GSM, what's booked against jobs and what to reorder", icon: Layers, render: () => <PaperTab /> },
    { id: "money", label: "Costs & dues", count: dues.filter((d) => d.days > 75).length, title: "Press hours, plates and dues", blurb: "Where press time and plate money went, and who still owes for printed work", icon: Receipt, render: () => <MoneyTab /> },
    { id: "team", label: "People", title: "People", blurb: "Press operators, pre-press, binding and the godown", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents planning the rail and chasing proofs, paper and payments", icon: Timer, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "Tally, WhatsApp, the CTP and press counters", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- 01 Press ticket rail ---------------- */

function RailHome({ tickets, setTickets }: { tickets: Ticket[]; setTickets: React.Dispatch<React.SetStateAction<Ticket[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [moveTo, setMoveTo] = React.useState<PressId>("P1");
  const live1 = useDrift(24600, 60, 1800);
  const live3 = useDrift(49800, 40, 2000);
  const ticket = tickets.find((t) => t.id === open) ?? null;

  const printed = (t: Ticket) => (t.state === "running" ? Math.min(t.sheets, Math.round(t.press === "P1" ? live1 : t.press === "P3" ? live3 : t.done)) : t.done);
  const sheetsToday = tickets.reduce((a, t) => a + printed(t), 0);
  const running = tickets.filter((t) => t.state === "running").length;
  const idle = presses.filter((p) => !tickets.some((t) => t.press === p.id && (t.state === "running" || t.state === "makeready"))).length;

  function update(id: string, patch: Partial<Ticket>, msg: string, tone: Tone = "info") {
    setTickets((cur) => cur.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    toast.success(msg);
    desk.log(msg, tone);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sheets printed today" value={sheetsToday.toLocaleString("en-IN")} delta="+8%" hint="vs last Thursday" icon={Printer} trend={[20, 46, 72, 98, 120, 142, sheetsToday / 1000]} />
        <Stat label="Presses running" value={`${running} / 4`} hint={idle ? `${idle} press idle now` : "all busy"} icon={GaugeIcon} tone={idle ? "warn" : "ok"} />
        <Stat label="Tickets blocked" value={tickets.filter((t) => t.state === "blocked").length} hint="plates or paper" icon={AlertTriangle} tone="late" />
        <Stat label="Plates burnt today" value="64" delta="+2" deltaGood={false} hint="2 remakes" icon={Layers} />
      </div>

      <Panel live title="Today's rail" sub={`6 AM – 10 PM · two shifts · now ${clock(NOW)}`}>
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <div className="min-w-[860px]">
            <div className="relative ml-[170px] h-6 text-[11px] text-d-mute">
              {[6, 8, 10, 12, 14, 16, 18, 20, 22].map((h) => (
                <span key={h} className="absolute -translate-x-1/2 font-mono" style={{ left: `${pct(h)}%` }}>
                  {h > 12 ? h - 12 : h}
                  {h >= 12 ? "p" : "a"}
                </span>
              ))}
            </div>
            <div className="space-y-2.5">
              {presses.map((p) => {
                const row = tickets.filter((t) => t.press === p.id);
                return (
                  <div key={p.id} className="flex items-stretch gap-2.5">
                    <div className="w-[160px] shrink-0 rounded-[12px] border border-d-line bg-d-sunk/60 px-3 py-2">
                      <p className="text-[13px] font-semibold leading-tight">{p.name}</p>
                      <p className="text-[11px] text-d-mute">{p.kind}</p>
                      <p className="mt-0.5 text-[11px] text-d-mute">{p.operator} · {p.speed.toLocaleString("en-IN")}/h</p>
                    </div>
                    <div className="relative h-[78px] flex-1 rounded-[12px] border border-dashed border-d-line">
                      <div className="absolute inset-x-0 top-2 h-[3px] rounded-full bg-d-line" />
                      {row.map((t) => {
                        const done = printed(t);
                        const color = `var(--d-${stateTone[t.state] === "neutral" ? "mute" : stateTone[t.state]})`;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setOpen(t.id)}
                            className="desk-rise absolute bottom-1.5 top-4 overflow-hidden rounded-b-[10px] rounded-t-[3px] border bg-d-panel px-2 py-1 text-left shadow-[0_6px_14px_-10px_rgba(0,0,0,0.5)] transition-transform hover:-translate-y-0.5"
                            style={{ left: `calc(${pct(t.from)}% + 2px)`, width: `calc(${pct(t.to) - pct(t.from)}% - 4px)`, borderColor: color }}
                          >
                            <span className="absolute -top-[3px] left-1/2 h-2 w-2 -translate-x-1/2 rounded-full" style={{ background: color }} />
                            <span className="absolute inset-y-0 left-0 opacity-[0.13]" style={{ width: `${(done / t.sheets) * 100}%`, background: color }} />
                            <span className="relative block truncate font-mono text-[10.5px]" style={{ color }}>
                              {t.id} · {stateLabel[t.state]}
                            </span>
                            <span className="relative block truncate text-[12px] font-medium leading-tight">{t.title}</span>
                            <span className="relative block truncate text-[10.5px] text-d-mute">
                              {t.colours} · {done.toLocaleString("en-IN")}/{t.sheets.toLocaleString("en-IN")}
                            </span>
                          </button>
                        );
                      })}
                      <span className="pointer-events-none absolute -bottom-1 -top-1 w-[2px] bg-d-accent" style={{ left: `${pct(NOW)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3 text-[12px] text-d-mute">
          {(Object.keys(stateLabel) as TicketState[]).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-5 rounded-full" style={{ background: `var(--d-${stateTone[s] === "neutral" ? "mute" : stateTone[s]})` }} />
              {stateLabel[s]}
            </span>
          ))}
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Panel icon={Timer} title="Make-ready vs run time" sub="Hours today by press. Make-ready is where the money leaks.">
          <Bars
            height={180}
            format={(v) => `${v}h`}
            data={presses.map((p, i) => ({ label: p.id, value: [7.3, 5.6, 7.2, 5.5][i], stack: [{ name: "Run", value: [6.1, 3.9, 6.6, 4.8][i], tone: "accent" as const }, { name: "Make-ready", value: [1.2, 1.7, 0.6, 0.7][i], tone: "warn" as const }] }))}
          />
        </Panel>
        <Panel icon={AlertTriangle} title="Needs a decision" sub="From the Rail Planner">
          <div className="space-y-3">
            <div className="rounded-[14px] border border-d-line p-3">
              <p className="text-[13.5px] font-semibold">Press 4 idle: run K-4427 now?</p>
              <p className="mt-0.5 text-[12.5px] text-d-mute">Invitation inserts have plates ready. K-4422 runs once the cyan remake is out.</p>
              <Btn
                size="sm"
                variant="solid"
                className="mt-2"
                icon={Play}
                disabled={tickets.find((t) => t.id === "K-4427")?.state !== "queued"}
                onClick={() => {
                  setTickets((cur) => cur.map((t) => (t.id === "K-4427" ? { ...t, from: 13.25, to: 16, state: "running", done: 400 } : t.id === "K-4422" ? { ...t, from: 16.25, to: 19.5 } : t)));
                  toast.success("K-4427 started on Press 4", { description: "K-4422 moved to 4:15 PM. Manikandan notified." });
                  desk.log("Rail Planner: K-4427 moved ahead on Press 4", "ok");
                }}
              >
                Run K-4427 now
              </Btn>
            </div>
            <div className="rounded-[14px] border border-d-line p-3">
              <p className="text-[13.5px] font-semibold">OK sheet for K-4418 not signed</p>
              <p className="mt-0.5 text-[12.5px] text-d-mute">Make-ready at 2 h. Ayyan Crackers wants the red closer to their pantone.</p>
              <Btn size="sm" className="mt-2" icon={MessageCircle} onClick={() => { toast.success("OK sheet photo sent to Ayyan Crackers"); desk.log("Proof Chaser sent K-4418 OK sheet on WhatsApp"); }}>
                Send OK sheet photo
              </Btn>
            </div>
          </div>
        </Panel>
      </div>

      <Sheet
        open={!!ticket}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={ticket ? `${ticket.id} · ${presses.find((p) => p.id === ticket.press)?.name}` : ""}
        title={ticket?.title ?? ""}
        sub={ticket ? `${ticket.customer} · ${clock(ticket.from)} – ${clock(ticket.to)}` : ""}
        footer={
          ticket && (
            <>
              {ticket.state === "running" ? (
                <Btn icon={Pause} onClick={() => update(ticket.id, { state: "makeready", done: printed(ticket) }, `${ticket.id} paused on press`, "warn")}>
                  Pause
                </Btn>
              ) : ticket.state !== "done" ? (
                <Btn icon={Play} onClick={() => update(ticket.id, { state: "running", note: undefined }, `${ticket.id} started`, "ok")}>
                  {ticket.state === "blocked" ? "Plates ready, start" : "Start run"}
                </Btn>
              ) : null}
              {ticket.state !== "done" && (
                <Btn variant="solid" onClick={() => { update(ticket.id, { state: "done", done: ticket.sheets }, `${ticket.id} off press, sent to post-press`, "ok"); setOpen(null); }}>
                  Mark off press
                </Btn>
              )}
            </>
          )
        }
      >
        {ticket && (
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <Pill tone={stateTone[ticket.state]}>{stateLabel[ticket.state]}</Pill>
              {ticket.note && <span className="text-[12.5px] text-d-late">{ticket.note}</span>}
            </div>
            <KV
              items={[
                { k: "Sheets", v: `${printed(ticket).toLocaleString("en-IN")} of ${ticket.sheets.toLocaleString("en-IN")}` },
                { k: "Colours", v: ticket.colours },
                { k: "Paper", v: ticket.paper },
                { k: "Plates", v: `${ticket.plates} · ${inr(ticket.plates * 300)}` },
                { k: "Planned hours", v: `${(ticket.to - ticket.from).toFixed(1)} h` },
                { k: "Wastage allowed", v: `${Math.round(ticket.sheets * 0.03).toLocaleString("en-IN")} sheets (3%)` },
              ]}
            />
            <Meter value={printed(ticket)} max={ticket.sheets} tone={stateTone[ticket.state]} />
            <div className="rounded-[14px] border border-d-line p-3">
              <p className="text-[12px] font-medium text-d-mute">Move to another press</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Segmented size="sm" options={presses.filter((p) => p.id !== ticket.press).map((p) => p.id)} value={moveTo === ticket.press ? presses.find((p) => p.id !== ticket.press)!.id : moveTo} onChange={(v) => setMoveTo(v)} />
                <Btn
                  size="sm"
                  variant="soft"
                  onClick={() => {
                    const target = moveTo === ticket.press ? presses.find((p) => p.id !== ticket.press)!.id : moveTo;
                    update(ticket.id, { press: target }, `${ticket.id} moved to ${presses.find((p) => p.id === target)?.name}`);
                    setOpen(null);
                  }}
                >
                  Move ticket
                </Btn>
              </div>
            </div>
            <Btn icon={Send} onClick={() => { toast.success("Progress sent on WhatsApp", { description: ticket.customer }); desk.log(`${ticket.id} progress sent to ${ticket.customer}`); }}>
              Send progress to customer
            </Btn>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- 02 Job dockets ---------------- */

function DocketsTab({ dockets, setDockets }: { dockets: Docket[]; setDockets: React.Dispatch<React.SetStateAction<Docket[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [adding, setAdding] = React.useState(false);
  const docket = dockets.find((d) => d.id === open) ?? null;
  const tone: Record<Stage, Tone> = { "Pre-press": "info", Plates: "warn", "On press": "accent", "Post-press": "info", Packed: "ok", Dispatched: "ok" };
  const openValue = dockets.filter((d) => d.stage !== "Dispatched").reduce((a, d) => a + d.value, 0);

  function move(id: string, stage: Stage) {
    setDockets((cur) => cur.map((d) => (d.id === id ? { ...d, stage } : d)));
    toast.success(`${id} → ${stage}`);
    desk.log(`${id} moved to ${stage}`);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Open dockets" value={dockets.filter((d) => d.stage !== "Dispatched").length} hint="23 incl. small jobs" icon={ClipboardList} />
        <Stat label="Order value on floor" value={inr(openValue, { compact: true })} delta="+18%" hint="calendar season" icon={IndianRupee} trend={[22, 25, 28, 31, 34, 37, openValue / 100000]} />
        <Stat label="Rush jobs" value={dockets.filter((d) => d.rush).length} hint="due in 6 days or less" icon={AlertTriangle} tone="late" />
        <Stat label="Dispatched this week" value="7" hint="all on promised date" icon={Truck} tone="ok" />
      </div>
      <Panel
        title="Docket board"
        sub="Drag a docket to move it, or click for the job card"
        action={
          <Btn size="sm" variant="solid" icon={ScrollText} onClick={() => setAdding(true)}>
            New docket
          </Btn>
        }
      >
        <Board
          columns={STAGES.map((s) => ({ id: s, label: s, tone: tone[s], limit: s === "On press" ? 4 : undefined }))}
          items={dockets}
          itemKey={(d) => d.id}
          getColumn={(d) => d.stage}
          onMove={(id, col) => move(id, col as Stage)}
          minColumnWidth={200}
          renderCard={(d) => (
            <button type="button" onClick={() => setOpen(d.id)} className="block w-full text-left">
              <p className="flex items-center justify-between font-mono text-[11px] text-d-mute">
                {d.id}
                {d.rush && <Pill tone="late">Rush</Pill>}
              </p>
              <p className="mt-0.5 text-[13px] font-semibold leading-snug">{d.title}</p>
              <p className="truncate text-[11.5px] text-d-mute">{d.customer}</p>
              <p className="mt-1.5 flex items-center justify-between text-[11.5px]">
                <span className="font-mono">{inr(d.value, { compact: true })}</span>
                <span className="text-d-mute">due {d.due}</span>
              </p>
            </button>
          )}
        />
      </Panel>
      <Sheet
        open={!!docket}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={docket?.id}
        title={docket?.title ?? ""}
        sub={docket ? `${docket.customer} · due ${docket.due}` : ""}
        footer={
          docket && (
            <>
              <Btn icon={MessageCircle} onClick={() => { toast.success("Proof link sent", { description: docket.customer }); desk.log(`Proof sent for ${docket.id}`); }}>
                Send proof
              </Btn>
              {docket.stage !== "Dispatched" && (
                <Btn variant="solid" onClick={() => { move(docket.id, STAGES[STAGES.indexOf(docket.stage) + 1]); setOpen(null); }}>
                  Move to {STAGES[STAGES.indexOf(docket.stage) + 1]}
                </Btn>
              )}
            </>
          )
        }
      >
        {docket && (
          <div className="space-y-5">
            <KV items={[{ k: "Quantity", v: docket.qty }, { k: "Value", v: inr(docket.value) }, { k: "Post-press", v: docket.post }, { k: "Stage", v: <Pill tone={tone[docket.stage]}>{docket.stage}</Pill> }]} />
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Route</p>
              <ol className="space-y-1.5">
                {STAGES.map((s, i) => {
                  const at = STAGES.indexOf(docket.stage);
                  return (
                    <li key={s} className="flex items-center gap-3 rounded-[10px] border border-d-line px-3 py-2 text-[13px]">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: i < at ? "var(--d-ok)" : i === at ? "var(--d-accent)" : "var(--d-line)" }} />
                      <span className="flex-1">{s}</span>
                      <span className="text-[11.5px] text-d-mute">{i < at ? "done" : i === at ? "here" : ""}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
            <Btn variant="soft" onClick={() => { setDockets((cur) => cur.map((d) => (d.id === docket.id ? { ...d, rush: !d.rush } : d))); toast(docket.rush ? "Rush flag removed" : "Flagged rush, Rail Planner will pull it forward"); }}>
              {docket.rush ? "Remove rush" : "Flag as rush"}
            </Btn>
          </div>
        )}
      </Sheet>
      <NewDocket
        open={adding}
        onOpenChange={setAdding}
        onAdd={(d) => {
          setDockets((cur) => [d, ...cur]);
          toast.success("Docket opened", { description: `${d.id} · ${d.title}` });
          desk.log(`New docket ${d.id} for ${d.customer}`, "info");
        }}
      />
    </div>
  );
}

function NewDocket({ open, onOpenChange, onAdd }: { open: boolean; onOpenChange: (o: boolean) => void; onAdd: (d: Docket) => void }) {
  const [title, setTitle] = React.useState("2027 pocket calendar");
  const [customer, setCustomer] = React.useState("Vel Match Works, Kovilpatti");
  const [qty, setQty] = React.useState("20000");
  const [rate, setRate] = React.useState("4.5");
  return (
    <Modal open={open} onOpenChange={onOpenChange} title="New job docket" sub="Opens in pre-press. Proof Chaser sends the first proof once Divya uploads it.">
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const q = Number(qty) || 1000;
          onAdd({ id: `K-${4432 + Math.floor(Math.random() * 20)}`, title, customer, qty: `${q.toLocaleString("en-IN")} pcs`, value: Math.round(q * (Number(rate) || 1)), due: "30 Dec", stage: "Pre-press", post: "Guillotine" });
          onOpenChange(false);
        }}
      >
        <Field label="Job">
          <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label="Customer">
          <input className={inputClass} value={customer} onChange={(e) => setCustomer(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Quantity">
            <input className={inputClass} inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value.replace(/\D/g, ""))} />
          </Field>
          <Field label="Rate per piece (₹)">
            <input className={inputClass} inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value.replace(/[^\d.]/g, ""))} />
          </Field>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Btn onClick={() => onOpenChange(false)}>Cancel</Btn>
          <Btn variant="solid" type="submit">
            Open docket
          </Btn>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------- 03 Paper godown ---------------- */

function PaperTab() {
  const desk = useDesk();
  const [order, setOrder] = React.useState<Paper | null>(null);
  const [kg, setKg] = React.useState("2000");
  const [ordered, setOrdered] = React.useState<Set<string>>(new Set());
  const key = (p: Paper) => `${p.item}-${p.gsm}`;
  const value = papers.reduce((a, p) => a + p.stockKg * p.rate, 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Godown value" value={inr(value, { compact: true })} hint="at last purchase rate" icon={Boxes} />
        <Stat label="Tonnes on hand" value={(papers.reduce((a, p) => a + p.stockKg, 0) / 1000).toFixed(1)} hint="8 grades" icon={Layers} />
        <Stat label="Short for booked jobs" value={papers.filter((p) => p.stockKg < p.reservedKg).length} hint="art card 300 gsm" icon={AlertTriangle} tone="late" />
        <Stat label="Below reorder level" value={papers.filter((p) => p.stockKg - p.reservedKg < p.reorderKg).length} icon={Truck} tone="warn" />
      </div>
      <Panel title="Stock by grade" sub="Free = on hand minus what's booked against dockets">
        <DataTable
          rows={papers}
          rowKey={key}
          search={(p) => `${p.item} ${p.mill} ${p.gsm}`}
          searchPlaceholder="Search grade or mill"
          onRow={(p) => setOrder(p)}
          columns={[
            { key: "item", label: "Grade", render: (p) => <span className="font-medium">{p.item} {p.gsm} gsm</span>, sort: (p) => p.item },
            { key: "mill", label: "Mill", render: (p) => <span className="text-d-mute">{p.mill}</span>, wide: true },
            { key: "size", label: "Size", render: (p) => <span className="font-mono text-[12px]">{p.size}</span>, wide: true },
            { key: "stock", label: "On hand", align: "right", render: (p) => <span className="tnum font-mono">{p.stockKg.toLocaleString("en-IN")} kg</span>, sort: (p) => p.stockKg },
            { key: "res", label: "Booked", align: "right", render: (p) => <span className="tnum font-mono text-d-mute">{p.reservedKg.toLocaleString("en-IN")}</span>, sort: (p) => p.reservedKg },
            {
              key: "free",
              label: "Free",
              render: (p) => {
                const free = p.stockKg - p.reservedKg;
                return (
                  <div className="flex min-w-[120px] items-center gap-2">
                    <Meter value={Math.max(0, free)} max={p.reorderKg * 2} tone={free < 0 ? "late" : free < p.reorderKg ? "warn" : "ok"} />
                    <span className="tnum font-mono text-[11px]" style={{ color: free < 0 ? "var(--d-late)" : undefined }}>{free.toLocaleString("en-IN")}</span>
                  </div>
                );
              },
              sort: (p) => p.stockKg - p.reservedKg,
            },
            { key: "act", label: "", align: "right", render: (p) => (ordered.has(key(p)) ? <Pill tone="info">Ordered</Pill> : p.stockKg - p.reservedKg < p.reorderKg ? <Pill tone="warn">Reorder</Pill> : <Pill tone="ok">OK</Pill>) },
          ]}
        />
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Godown by type" sub="Kilos on hand">
          <Donut
            center={`${(papers.reduce((a, p) => a + p.stockKg, 0) / 1000).toFixed(0)} t`}
            sub="on hand"
            segments={[
              { label: "Maplitho", value: 24600, tone: "info" },
              { label: "Duplex board", value: 15200, tone: "accent" },
              { label: "Art paper & card", value: 11600, tone: "warn" },
              { label: "SBS board", value: 3600, tone: "ok" },
            ]}
          />
        </Panel>
        <Panel title="Used this month" sub="Kilos issued to presses, by grade">
          <HBars format={(v) => `${v.toLocaleString("en-IN")} kg`} data={[{ label: "Maplitho 70", value: 21400 }, { label: "Duplex 350", value: 12800 }, { label: "Art paper 130", value: 9600 }, { label: "Art card 300", value: 7900, tone: "late" }, { label: "SBS 280", value: 3100 }]} />
        </Panel>
      </div>
      <Modal open={!!order} onOpenChange={(o) => !o && setOrder(null)} title={order ? `Order ${order.item} ${order.gsm} gsm` : ""} sub={order ? `${order.mill} · last rate ${inr(order.rate)}/kg` : ""}>
        {order && (
          <div className="space-y-3">
            <Field label="Kilos">
              <input className={inputClass} inputMode="numeric" value={kg} onChange={(e) => setKg(e.target.value.replace(/\D/g, ""))} />
            </Field>
            <p className="text-[13px] text-d-mute">
              Order value {inr((Number(kg) || 0) * order.rate)} + 12% GST. Free after booked jobs today: {(order.stockKg - order.reservedKg).toLocaleString("en-IN")} kg.
            </p>
            <div className="flex justify-end gap-2">
              <Btn onClick={() => setOrder(null)}>Cancel</Btn>
              <Btn
                variant="solid"
                icon={Send}
                onClick={() => {
                  setOrdered((s) => new Set(s).add(key(order)));
                  toast.success("Mill order sent on WhatsApp", { description: `${Number(kg).toLocaleString("en-IN")} kg ${order.item} ${order.gsm} gsm` });
                  desk.log(`Paper order: ${kg} kg ${order.item} ${order.gsm} gsm from ${order.mill}`, "info");
                  setOrder(null);
                }}
              >
                Send order
              </Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ---------------- 04 Costs & dues ---------------- */

function MoneyTab() {
  const desk = useDesk();
  const [view, setView] = React.useState<"Press hours" | "Plates">("Press hours");
  const [remind, setRemind] = React.useState<Due | null>(null);
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  const total = dues.reduce((a, d) => a + d.amount, 0);
  const bucket = (d: number) => (d <= 30 ? "0-30 days" : d <= 60 ? "31-60 days" : d <= 90 ? "61-90 days" : "90+ days");
  const buckets = ["0-30 days", "31-60 days", "61-90 days", "90+ days"].map((label, i) => ({ label, value: dues.filter((d) => bucket(d.days) === label).reduce((a, d) => a + d.amount, 0), tone: (["ok", "info", "warn", "late"] as const)[i] }));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Customer dues" value={inr(total, { compact: true })} delta="-4%" deltaGood={false} icon={IndianRupee} tone="warn" trend={[31, 30, 30, 29, 28, 28, total / 100000]} />
        <Stat label="Past 90 days" value={inr(dues.filter((d) => d.days > 90).reduce((a, d) => a + d.amount, 0), { compact: true })} hint="Ganesh, Ayyan" icon={AlertTriangle} tone="late" />
        <Stat label="Plates this month" value="₹1.86 L" hint="620 plates · 14 remakes" icon={Layers} />
        <Stat label="Press hour earned" value="₹3,940" delta="+₹210" hint="average across presses" icon={GaugeIcon} tone="ok" />
      </div>
      <Panel title="Where press money goes" sub="This month, by press" action={<Segmented size="sm" options={["Press hours", "Plates"] as const} value={view} onChange={setView} />}>
        {view === "Press hours" ? (
          <Bars height={190} format={(v) => `${v}h`} data={presses.map((p, i) => ({ label: p.name.split(" · ")[1], value: [312, 268, 330, 241][i], stack: [{ name: "Running", value: [248, 188, 290, 196][i], tone: "accent" as const }, { name: "Make-ready", value: [44, 58, 22, 31][i], tone: "warn" as const }, { name: "Idle / breakdown", value: [20, 22, 18, 14][i], tone: "late" as const }] }))} />
        ) : (
          <Bars height={190} format={(v) => inr(v, { compact: true })} data={presses.map((p, i) => ({ label: p.name.split(" · ")[1], value: [62000, 71000, 21000, 32000][i], tone: i === 1 ? "warn" : "accent" }))} />
        )}
      </Panel>
      <Panel title="Ageing" sub="From Tally. Reminders go out at 5 PM unless you stop them.">
        <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <Panel title="Who owes" sub="Click a row to send a reminder">
        <DataTable
          rows={dues}
          rowKey={(d) => d.customer}
          search={(d) => `${d.customer} ${d.job}`}
          searchPlaceholder="Search customer or job"
          filter={{ get: (d) => bucket(d.days), options: ["0-30 days", "31-60 days", "61-90 days", "90+ days"] }}
          onRow={setRemind}
          bulk={[{ label: "Send WhatsApp reminders", run: (keys) => { setSent((s) => new Set([...s, ...keys])); toast.success(`${keys.length} reminders sent`); desk.log(`${keys.length} dues reminders sent`); } }]}
          columns={[
            { key: "c", label: "Customer", render: (d) => <span className="font-medium">{d.customer}</span>, sort: (d) => d.customer },
            { key: "t", label: "Town", render: (d) => <span className="text-d-mute">{d.town}</span>, wide: true },
            { key: "j", label: "For", render: (d) => <span className="text-d-mute">{d.job}</span>, wide: true },
            { key: "a", label: "Amount", align: "right", render: (d) => <span className="tnum font-mono">{inr(d.amount)}</span>, sort: (d) => d.amount },
            { key: "d", label: "Days", align: "right", render: (d) => <span className="tnum font-mono" style={{ color: d.days > 90 ? "var(--d-late)" : d.days > 60 ? "var(--d-warn)" : undefined }}>{d.days}</span>, sort: (d) => d.days },
            { key: "p", label: "Promise", render: (d) => (sent.has(d.customer) ? <Pill tone="info">Reminded</Pill> : d.promise ? <Pill tone="ok">{d.promise}</Pill> : <span className="text-d-mute">—</span>) },
          ]}
        />
      </Panel>
      <Sheet
        open={!!remind}
        onOpenChange={(o) => !o && setRemind(null)}
        eyebrow={remind?.job}
        title={remind?.customer ?? ""}
        sub={remind ? `${inr(remind.amount)} · ${remind.days} days` : ""}
        footer={
          <Btn
            variant="solid"
            icon={MessageCircle}
            onClick={() => {
              if (!remind) return;
              setSent((s) => new Set(s).add(remind.customer));
              toast.success("Reminder sent on WhatsApp", { description: remind.customer });
              desk.log(`Reminder sent to ${remind.customer} for ${inr(remind.amount)}`);
              setRemind(null);
            }}
          >
            Send on WhatsApp
          </Btn>
        }
      >
        {remind && (
          <div className="space-y-4">
            <div className="rounded-[14px] bg-[#e7f6e9] p-4 text-[13.5px] leading-relaxed text-[#1d3b22]">
              Vanakkam, a reminder from Kalpana Offset, Sivakasi. {inr(remind.amount)} for {remind.job} is pending for {remind.days} days. UPI and bank details are below. Calendar season is heavy for us, so an early transfer helps a lot. Nandri. — Kalpana, Accounts
            </div>
            <KV items={[{ k: "Last promise", v: remind.promise ?? "None" }, { k: "Reminders sent", v: remind.days > 60 ? "3" : "1" }, { k: "Open jobs with us", v: remind.customer === "Ayyan Crackers" ? "K-4418 on press" : "—" }, { k: "Usual payer", v: remind.days > 90 ? "Slow" : "Regular" }]} />
            <Btn variant="soft" icon={BookOpen} onClick={() => { toast("Ledger statement shared", { description: "PDF from Tally, last 12 months" }); desk.log(`Ledger sent to ${remind.customer}`); }}>
              Share ledger statement
            </Btn>
          </div>
        )}
      </Sheet>
      <Panel icon={CalendarDays} title="Season view" sub="Calendar and diary orders peak Oct–Dec">
        <Bars height={150} format={(v) => inr(v * 100000, { compact: true })} data={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m, i) => ({ label: m, value: [28, 34, 52, 88, 112, 96][i], tone: i >= 3 ? "accent" : "info" }))} />
      </Panel>
    </div>
  );
}
