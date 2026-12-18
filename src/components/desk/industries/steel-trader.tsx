"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Boxes,
  Factory,
  Grid3x3,
  IndianRupee,
  MessageCircle,
  PackagePlus,
  Plug,
  Scale,
  ShieldAlert,
  Timer,
  TrendingUp,
  Truck,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, HBars } from "../charts";
import { AgingBar, Board, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, Field, inputClass, inr, KV, Meter, Modal, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { Decision, DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Sarvottam Steel Traders, Mandi Gobindgarh. Fictional
   stockist of TMT bars, structurals and sheets. Rates are ₹ per tonne
   ex-godown, before 18% GST.
   ============================================================ */

type Family = "TMT bars" | "Structurals" | "Sheets & plates";
type Section = { id: string; family: Family; name: string; size: string; grade: string; stock: number; booked: number; rate: number; dailyT: number; mill: string };

const seedSections: Section[] = [
  { id: "T8", family: "TMT bars", name: "TMT", size: "8 mm", grade: "Fe 500D", stock: 64, booked: 38, rate: 54200, dailyT: 12, mill: "Gobind Ispat" },
  { id: "T10", family: "TMT bars", name: "TMT", size: "10 mm", grade: "Fe 500D", stock: 112, booked: 46, rate: 53400, dailyT: 18, mill: "Gobind Ispat" },
  { id: "T12", family: "TMT bars", name: "TMT", size: "12 mm", grade: "Fe 500D", stock: 138, booked: 61, rate: 52800, dailyT: 22, mill: "Gobind Ispat" },
  { id: "T16", family: "TMT bars", name: "TMT", size: "16 mm", grade: "Fe 500D", stock: 96, booked: 72, rate: 52600, dailyT: 16, mill: "Khanna Re-Rollers" },
  { id: "T20", family: "TMT bars", name: "TMT", size: "20 mm", grade: "Fe 500D", stock: 58, booked: 22, rate: 52600, dailyT: 8, mill: "Khanna Re-Rollers" },
  { id: "T25", family: "TMT bars", name: "TMT", size: "25 mm", grade: "Fe 550D", stock: 14, booked: 26, rate: 53900, dailyT: 5, mill: "Khanna Re-Rollers" },
  { id: "T32", family: "TMT bars", name: "TMT", size: "32 mm", grade: "Fe 550D", stock: 22, booked: 4, rate: 54100, dailyT: 2, mill: "Khanna Re-Rollers" },
  { id: "A50", family: "Structurals", name: "Angle", size: "50×50×5", grade: "E250", stock: 46, booked: 12, rate: 55800, dailyT: 6, mill: "Northern Structurals" },
  { id: "A65", family: "Structurals", name: "Angle", size: "65×65×6", grade: "E250", stock: 38, booked: 21, rate: 55600, dailyT: 5, mill: "Northern Structurals" },
  { id: "A75", family: "Structurals", name: "Angle", size: "75×75×6", grade: "E250", stock: 9, booked: 18, rate: 56100, dailyT: 4, mill: "Northern Structurals" },
  { id: "C100", family: "Structurals", name: "Channel", size: "ISMC 100", grade: "E250", stock: 42, booked: 10, rate: 56400, dailyT: 4, mill: "Northern Structurals" },
  { id: "C150", family: "Structurals", name: "Channel", size: "ISMC 150", grade: "E250", stock: 31, booked: 16, rate: 56900, dailyT: 3, mill: "Northern Structurals" },
  { id: "B150", family: "Structurals", name: "Beam", size: "ISMB 150", grade: "E250", stock: 27, booked: 8, rate: 58200, dailyT: 3, mill: "Bhilai stockyard" },
  { id: "B200", family: "Structurals", name: "Beam", size: "ISMB 200", grade: "E250", stock: 18, booked: 14, rate: 58600, dailyT: 2, mill: "Bhilai stockyard" },
  { id: "F50", family: "Structurals", name: "Flat", size: "50×6", grade: "E250", stock: 24, booked: 5, rate: 55200, dailyT: 2, mill: "Northern Structurals" },
  { id: "HR2", family: "Sheets & plates", name: "HR sheet", size: "2 mm", grade: "IS 2062", stock: 52, booked: 19, rate: 57400, dailyT: 5, mill: "JSW (via Ludhiana depot)" },
  { id: "HR3", family: "Sheets & plates", name: "HR sheet", size: "3 mm", grade: "IS 2062", stock: 44, booked: 24, rate: 56800, dailyT: 4, mill: "JSW (via Ludhiana depot)" },
  { id: "CR1", family: "Sheets & plates", name: "CR sheet", size: "1 mm", grade: "IS 513", stock: 21, booked: 6, rate: 63200, dailyT: 2, mill: "JSW (via Ludhiana depot)" },
  { id: "GP", family: "Sheets & plates", name: "GP coil", size: "0.5 mm", grade: "Z120", stock: 16, booked: 3, rate: 68800, dailyT: 1, mill: "Ludhiana depot" },
  { id: "PL10", family: "Sheets & plates", name: "Plate", size: "10 mm", grade: "E250", stock: 36, booked: 28, rate: 58900, dailyT: 3, mill: "Bhilai stockyard" },
];

type MillBooking = { id: string; mill: string; section: string; booked: number; lifted: number; rate: number; validTill: string; status: "Open" | "Lifting" | "Closed" };
const bookings: MillBooking[] = [
  { id: "MB-412", mill: "Gobind Ispat Rolling Mills", section: "TMT 8–12 mm", booked: 300, lifted: 184, rate: 51200, validTill: "24 Dec", status: "Lifting" },
  { id: "MB-415", mill: "Khanna Re-Rollers", section: "TMT 16–25 mm", booked: 200, lifted: 62, rate: 50900, validTill: "28 Dec", status: "Lifting" },
  { id: "MB-417", mill: "Northern Structurals, Mandi", section: "Angles + channels", booked: 120, lifted: 0, rate: 53600, validTill: "31 Dec", status: "Open" },
  { id: "MB-409", mill: "Bhilai stockyard, Ludhiana", section: "Beams + plates", booked: 80, lifted: 80, rate: 56100, validTill: "15 Dec", status: "Closed" },
  { id: "MB-418", mill: "JSW depot, Ludhiana", section: "HR sheets 2–3 mm", booked: 60, lifted: 18, rate: 55200, validTill: "26 Dec", status: "Lifting" },
];

type TruckLoad = { id: string; party: string; town: string; items: string; tonnes: number; col: "Waiting" | "Loading" | "Weighbridge" | "Gone" };
const seedTrucks: TruckLoad[] = [
  { id: "PB23-K-4410", party: "Bansal Hardware", town: "Ludhiana", items: "TMT 10, 12 mm", tonnes: 16, col: "Loading" },
  { id: "HR58-A-2201", party: "Jindal Builders", town: "Ambala", items: "TMT 16 mm", tonnes: 22, col: "Waiting" },
  { id: "PB10-GH-9012", party: "Shree Ganesh Steel Fab", town: "Jalandhar", items: "Angles 65, ISMC 100", tonnes: 9, col: "Weighbridge" },
  { id: "HP12-C-1188", party: "Himgiri Constructions", town: "Baddi", items: "TMT 8, 10, 12 mm", tonnes: 18, col: "Waiting" },
  { id: "PB65-L-3307", party: "Arora Steel Works", town: "Mohali", items: "HR 2 mm, plates", tonnes: 12, col: "Loading" },
  { id: "CH01-B-7720", party: "Sukhmani Infra", town: "Chandigarh", items: "TMT 20, 25 mm", tonnes: 20, col: "Gone" },
  { id: "PB11-AA-4545", party: "Goyal Traders", town: "Patiala", items: "TMT 12 mm", tonnes: 15, col: "Gone" },
];

type Party = { name: string; town: string; limit: number; due: number; days: number; monthT: number; held?: boolean };
const seedParties: Party[] = [
  { name: "Jindal Builders", town: "Ambala", limit: 4000000, due: 4620000, days: 52, monthT: 164 },
  { name: "Bansal Hardware", town: "Ludhiana", limit: 3000000, due: 1840000, days: 21, monthT: 142 },
  { name: "Himgiri Constructions", town: "Baddi", limit: 2500000, due: 2780000, days: 68, monthT: 96 },
  { name: "Sukhmani Infra", town: "Chandigarh", limit: 5000000, due: 3920000, days: 34, monthT: 188 },
  { name: "Shree Ganesh Steel Fab", town: "Jalandhar", limit: 1500000, due: 640000, days: 18, monthT: 58 },
  { name: "Arora Steel Works", town: "Mohali", limit: 2000000, due: 1260000, days: 27, monthT: 74 },
  { name: "Goyal Traders", town: "Patiala", limit: 2500000, due: 2210000, days: 44, monthT: 112 },
  { name: "Kapoor Engineering", town: "Rajpura", limit: 1000000, due: 1380000, days: 96, monthT: 12 },
  { name: "Dhillon Agri Implements", town: "Moga", limit: 1500000, due: 890000, days: 31, monthT: 46 },
  { name: "Saini Gates & Grills", town: "Khanna", limit: 800000, due: 640000, days: 58, monthT: 22 },
];

const team: TeamMember[] = [
  { name: "Harish Mittal", role: "Owner", status: "Busy", load: 88, focus: "Mill rate call at 11, Jindal over limit", tasks: [{ title: "Book 120 t TMT 16–25 if mill drops ₹500", due: "11:00" }, { title: "Jindal credit decision", due: "12:00" }], week: [1, 1, 1, 1, 1, 1], since: "1996" },
  { name: "Rohit Mittal", role: "Sales, builders & contractors", status: "In field", load: 80, focus: "Sukhmani Infra site, Zirakpur", tasks: [{ title: "Sukhmani 60 t order", due: "today" }, { title: "Himgiri payment follow-up", due: "4:00" }], week: [1, 1, 1, 1, 1, 0], since: "2017" },
  { name: "Gurpreet Kaur", role: "Accounts & credit", status: "Busy", load: 76, focus: "Kapoor Engineering 96 days", tasks: [{ title: "Party ledgers to 10 parties", due: "1:00" }, { title: "E-invoices for 5 trucks", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Balwant Singh", role: "Godown in-charge", status: "On floor", load: 90, focus: "2 trucks loading, 1 on the weighbridge", tasks: [{ title: "Bundle count TMT 16 mm", due: "now" }, { title: "Stack ISMB 200 arrival", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2005" },
  { name: "Sandeep Kumar", role: "Purchase & mill liaison", status: "On floor", load: 68, focus: "MB-415 lifting, 138 t balance", tasks: [{ title: "Lift 40 t from Khanna Re-Rollers", due: "Fri" }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
  { name: "Ravinder Pal", role: "Loading supervisor", status: "On floor", load: 72, focus: "Crane and hamals for 7 trucks", tasks: [{ title: "Jindal truck after Bansal", due: "12:30" }], week: [1, 1, 1, 0, 1, 1], since: "2010" },
];

const agents: WorkforceAgent[] = [
  { name: "Rate Watcher", role: "Tracks mill and market rates and updates the day's price list", icon: TrendingUp, status: "Running", runsToday: 8, hoursSaved: 3, accuracy: 91, last: "15 min ago", skills: ["Mill rates", "Mandi Gobindgarh market", "Price list"], schedule: "Every hour, 9 AM – 7 PM", log: ["Gobind Ispat cut TMT ₹300/t", "Updated price list for 38 parties", "Angle rates flat for 4 days"] },
  { name: "Order Taker", role: "Turns party WhatsApp orders into loading slips", icon: MessageCircle, status: "Needs you", runsToday: 21, hoursSaved: 6, accuracy: 93, last: "just now", skills: ["WhatsApp", "Section names in Punjabi/Hindi", "Credit check"], schedule: "On every message", inbox: [{ title: "Jindal Builders wants 22 t TMT 16 mm", detail: "₹46.2 L due on a ₹40 L limit. Truck is already at the gate." }], log: ["Booked 16 t for Bansal Hardware", "Read '25 sutar 8 ton' as TMT 25 mm, 8 t", "Sent loading slip to Ravinder"] },
  { name: "Stock Counter", role: "Matches godown stock to orders and mill bookings", icon: Boxes, status: "Needs you", runsToday: 6, hoursSaved: 2.5, accuracy: 96, last: "40 min ago", skills: ["Bundle count", "Weighbridge", "Bookings"], schedule: "After every truck", inbox: [{ title: "TMT 25 mm short by 12 t", detail: "26 t booked, 14 t in godown. Khanna MB-415 has balance; lift 20 t Friday." }], log: ["Angle 75 short 9 t", "Weighbridge variance 0.4% on PB10-GH-9012", "Updated stock after 2 trucks"] },
  { name: "Credit Guard", role: "Checks every order against party limits and payment habits", icon: ShieldAlert, status: "Running", runsToday: 14, hoursSaved: 3.5, accuracy: 90, last: "8 min ago", skills: ["Tally", "Limits", "Cheque history"], schedule: "On every order", log: ["Held Kapoor Engineering, 96 days", "Himgiri over limit by ₹2.8 L", "Bansal cleared ₹6 L by RTGS"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Sales, e-invoices, party ledgers and stock.", synced: "4 min ago", records: "21,480 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Party orders, rate lists, loading photos.", synced: "just now", records: "3,920 chats", mark: "W", color: "#1f9d55" },
  { name: "Weighbridge", category: "Godown", status: "Connected", detail: "Truck gross and tare for every loading.", synced: "live", records: "11 tickets today", mark: "WB", color: "#334155" },
  { name: "GST e-invoice / e-way bill", category: "Compliance", status: "Connected", detail: "IRN and e-way bill on every dispatch.", synced: "12 min ago", records: "5 today", mark: "GST", color: "#dc2626" },
  { name: "Bank statements", category: "Accounts", status: "Syncing", detail: "RTGS and cheque receipts matched to parties.", synced: "30 min ago", records: "86 this week", mark: "₹", color: "#0f766e" },
  { name: "IndiaMART", category: "Sales", status: "Available", detail: "New buyer enquiries for TMT and structurals.", synced: "—", records: "—", mark: "IM", color: "#2e3192" },
];

const decisions: Decision[] = [
  { id: "d1", kind: "Money", title: "Jindal Builders wants 22 t TMT 16 mm, but is ₹6.2 L over limit", context: "₹46.2 L due on a ₹40 L limit, 52 days. They pay, but late. Truck is at the gate.", recommendation: "Load after an RTGS of ₹10 L today. Rohit has spoken to their accountant.", impact: "₹11.6 L", from: "Credit Guard", module: "credit", approveLabel: "Load on ₹10 L" },
  { id: "d2", kind: "Approve", title: "Book 120 t TMT 16–25 mm at ₹50,400 from Khanna Re-Rollers", context: "TMT 25 mm is 12 t short for booked orders. Mill offers ₹500 below MB-415.", recommendation: "Book 120 t, lift 40 t this week. Rates are expected to firm up in January.", impact: "₹60.5 L", from: "Stock Counter", module: "mills", approveLabel: "Book 120 t" },
  { id: "d3", kind: "Risk", title: "Kapoor Engineering at 96 days, ₹13.8 L", context: "Two cheques returned this year. They lifted only 12 t this month.", recommendation: "Stop supply and send a legal-notice draft through the CA if nothing by Friday.", impact: "₹13.8 L", from: "Credit Guard", module: "credit", approveLabel: "Stop supply" },
  { id: "d4", kind: "Reply", title: "Sukhmani Infra asks ₹52,000/t for 60 t TMT 12 mm", context: "List rate is ₹52,800. They're a top party, 188 t this month, pay in 34 days.", recommendation: "Offer ₹52,300 delivered, with payment in 21 days.", impact: "₹31.4 L", from: "Order Taker", module: "sections", approveLabel: "Send ₹52,300" },
  { id: "d5", kind: "People", title: "Hamals ask for ₹20/t more for loading after 7 PM", context: "Evening trucks have doubled since November. Current rate ₹120/t.", recommendation: "Agree for after-7 PM loads only, about ₹6,000 a month.", from: "Ravinder Pal", module: "loading", approveLabel: "Agree ₹140/t" },
];

/* ============================================================
   Helpers
   ============================================================ */

const free = (s: Section) => s.stock - s.booked;
const coverTone = (s: Section): Tone => (free(s) < 0 ? "late" : free(s) / s.dailyT < 2 ? "warn" : "ok");

/* ============================================================
   Desk
   ============================================================ */

export default function SteelTraderDesk() {
  const [sections, setSections] = React.useState(seedSections);
  const [parties, setParties] = React.useState(seedParties);
  const short = sections.filter((s) => free(s) < 0).length;
  const overLimit = parties.filter((p) => p.due > p.limit).length;

  const config: DeskConfig = {
    slug: "steel-trader",
    company: "Sarvottam Steel Traders",
    brand: "Sarvottam",
    city: "Mandi Gobindgarh",
    state: "PB",
    icon: Factory,
    tagline: "TMT, structurals and sheets · 1,100 t godown · 38 regular parties · 22 people",
    owner: { name: "Harish Mittal", first: "Harish", initials: "HM", role: "Owner" },
    theme: {
      variant: "inbox",
      paper: "#f4f5f7",
      panel: "#ffffff",
      sunk: "#eaecf0",
      ink: "#1b2230",
      mute: "#5f6878",
      line: "#dde1e7",
      accent: "#c81e1e",
      accentInk: "#ffffff",
      soft: "#fbe4e4",
      ok: "#2f7d55",
      warn: "#b7791f",
      late: "#9a3412",
      info: "#334155",
      heading: "sans",
      radius: 10,
    },
    brief: "Jindal's truck is at the gate but they're ₹6.2 L over limit; load after ₹10 L comes in. TMT 25 mm and angle 75 are short for booked orders, and Khanna Re-Rollers is offering ₹500 below your last booking.",
    pulse: [
      { label: "Godown stock", value: `${sections.reduce((a, s) => a + s.stock, 0)} t`, delta: "-48 t", good: false, trend: [1040, 1010, 990, 968, 950, 924, 908], module: "sections" },
      { label: "Sold today", value: "112 t", delta: "+14%", trend: [60, 78, 84, 92, 98, 104, 112], tone: "ok", module: "loading" },
      { label: "TMT 12 mm rate", value: "₹52,800", delta: "-₹300", good: true, trend: [53400, 53300, 53300, 53100, 53100, 53100, 52800], tone: "info", module: "sections" },
      { label: "Party dues", value: "₹2.02 Cr", delta: "+₹9 L", good: false, trend: [1.82, 1.86, 1.88, 1.93, 1.96, 1.98, 2.02], tone: "warn", module: "credit" },
    ],
    agenda: [
      { at: 9.5, title: "Rate list out", detail: "38 parties on WhatsApp", tone: "info", module: "sections" },
      { at: 11, title: "Mill rate call", detail: "Khanna Re-Rollers, TMT 16–25", tone: "accent", module: "mills" },
      { at: 12, title: "Jindal credit decision", detail: "Truck at the gate", tone: "late", module: "credit" },
      { at: 14, title: "Lift from Gobind Ispat", detail: "MB-412, 40 t", tone: "neutral", module: "mills" },
      { at: 16, title: "Collections call round", detail: "3 parties over limit", count: 3, tone: "warn", module: "credit" },
      { at: 19, title: "Evening trucks", detail: "3 booked after 7 PM", count: 3, tone: "neutral", module: "loading" },
    ],
    activity: [
      { time: "11:40 AM", text: "PB10-GH-9012 on the weighbridge: 9.04 t, 0.4% over slip", tone: "info" },
      { time: "11:22 AM", text: "Order Taker: Jindal Builders 22 t TMT 16 mm, held for credit", tone: "warn" },
      { time: "10:55 AM", text: "Bansal Hardware paid ₹6 L by RTGS", tone: "ok" },
      { time: "10:30 AM", text: "Gobind Ispat cut TMT ₹300/t; price list updated", tone: "info" },
      { time: "9:45 AM", text: "Rate list sent to 38 parties", tone: "neutral" },
      { time: "9:10 AM", text: "Kapoor Engineering crossed 90 days", tone: "late" },
    ],
    asks: [
      { q: "Which sections are short?", a: "Three sections have more booked than in the godown:\n• TMT 25 mm: 14 t in stock, 26 t booked, short 12 t\n• Angle 75×75×6: 9 t in stock, 18 t booked, short 9 t\n• TMT 16 mm is tight: 96 t stock, 72 t booked, 1.5 days of sales left\n\nKhanna MB-415 has 138 t balance for 16–25 mm. Lift 40 t on Friday and book the new 120 t at ₹50,400.", sources: ["Section order desk", "Mill bookings"] },
      { q: "Who is over their credit limit?", a: "Three parties, ₹12.8 L over in total:\n• Jindal Builders: ₹46.2 L on ₹40 L, 52 days\n• Himgiri Constructions: ₹27.8 L on ₹25 L, 68 days\n• Kapoor Engineering: ₹13.8 L on ₹10 L, 96 days, 2 bounced cheques this year\n\nSaini Gates is within limit but at 58 days. Total party dues are ₹2.02 Cr.", sources: ["Party credit", "Tally"] },
      { q: "Should I book the Khanna offer?", a: "Yes. ₹50,400 is ₹500 below MB-415 and ₹2,200 under today's selling rate for 16 mm. You sell 16–25 mm at about 29 t a day, so 120 t moves in about 4 days once the 12 t shortfall is covered. At today's list that's about ₹2.6 L gross on 120 t before freight and hamali.", sources: ["Mill bookings", "Section order desk"] },
      { q: "How much did we sell today?", a: "112 t so far across 7 trucks: 2 gone, 1 on the weighbridge, 2 loading and 2 waiting. That's about ₹60 L before GST. TMT is about 80% of it.", sources: ["Truck loading", "Weighbridge"] },
      { q: "Draft today's rate list", a: "Draft (not sent):\n\n“Sarvottam Steel, Mandi Gobindgarh — rates per tonne ex-godown + GST:\nTMT Fe 500D 8 mm ₹54,200 · 10 mm ₹53,400 · 12 mm ₹52,800 · 16/20 mm ₹52,600\nAngle 50×5 ₹55,800 · ISMC 100 ₹56,400 · ISMB 150 ₹58,200\nHR 2 mm ₹57,400 · Plate 10 mm ₹58,900\nValid till 6 PM. Loading same day.”", sources: ["Section order desk"] },
    ],
    run: {
      label: "Runs every hour. You can also run it now.",
      title: "Stock Counter",
      steps: [
        { text: "Read godown stock for 20 sections", result: "908 t on hand" },
        { text: "Match against booked orders", result: "2 sections short, 1 tight" },
        { text: "Check mill booking balances", result: "MB-415 has 138 t, MB-417 untouched" },
        { text: "Check every pending order against credit", result: "Jindal and Himgiri over limit" },
        { text: "Draft owner decisions", result: "1 mill booking, 1 credit call" },
      ],
      outcome: "Book 120 t from Khanna at ₹50,400 and lift 40 t on Friday to cover TMT 25 mm. Load Jindal's truck only after ₹10 L RTGS.",
      actions: ["Book 120 t from Khanna", "Ask Jindal for ₹10 L RTGS", "Schedule Friday lift", "Send rate list"],
    },
    decisions,
    signature: { title: "Section order desk", sub: "Every section and size with stock, booked and free tonnes at today's rate. Red tiles are already oversold.", module: "sections", render: () => <SectionDesk sections={sections} setSections={setSections} compact /> },
    homeExtras: () => <HomeExtras parties={parties} />,
  };

  const modules: DeskModule[] = [
    { id: "sections", label: "Section desk", group: "Trade", count: short, title: "Section order desk", blurb: "TMT, structurals and sheets by size: stock, booked, free and the day's rate", icon: Grid3x3, notes: ["Each tile is a section and size. The bar is stock; the dark part is already booked to parties.", "Red means more is booked than is in the godown; amber means under 2 days of sales left.", "Click a tile to book an order, change the rate or raise a mill booking."], render: () => <SectionDesk sections={sections} setSections={setSections} /> },
    { id: "mills", label: "Mill bookings", group: "Trade", count: bookings.filter((b) => b.status !== "Closed").length, title: "Mill bookings", blurb: "What's booked with each mill, what's lifted and what's still to come", icon: Factory, render: () => <MillsTab /> },
    { id: "loading", label: "Truck loading", group: "Trade", count: 2, title: "Truck loading", blurb: "Every truck from the gate to the weighbridge and out", icon: Truck, render: () => <LoadingTab /> },
    { id: "credit", label: "Party credit", group: "Money", count: overLimit, title: "Party credit", blurb: "Limits, dues and who should not get the next truck", icon: IndianRupee, render: () => <CreditTab parties={parties} setParties={setParties} /> },
    { id: "team", label: "People", group: "Company", title: "People", blurb: "Sales, accounts, godown and loading", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", group: "Company", title: "Agents", blurb: "Four AI agents on rates, orders, stock and credit", icon: Timer, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", group: "Company", title: "Connections", blurb: "Tally, WhatsApp, weighbridge and GST", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- 01 Section order desk ---------------- */

function SectionDesk({ sections, setSections, compact }: { sections: Section[]; setSections: React.Dispatch<React.SetStateAction<Section[]>>; compact?: boolean }) {
  const desk = useDesk();
  const [family, setFamily] = React.useState<Family>("TMT bars");
  const [open, setOpen] = React.useState<string | null>(null);
  const [booking, setBooking] = React.useState(false);
  const [party, setParty] = React.useState("Sukhmani Infra");
  const [qty, setQty] = React.useState("10");
  const [rate, setRate] = React.useState("");
  const tick = useDrift(0, 40, 3000);
  const sec = sections.find((s) => s.id === open) ?? null;
  const shown = sections.filter((s) => s.family === family);

  function patch(id: string, p: Partial<Section>) {
    setSections((cur) => cur.map((s) => (s.id === id ? { ...s, ...p } : s)));
  }

  return (
    <div className="space-y-5">
      {!compact && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Godown stock" value={`${sections.reduce((a, s) => a + s.stock, 0)} t`} icon={Boxes} />
          <Stat label="Booked to parties" value={`${sections.reduce((a, s) => a + s.booked, 0)} t`} hint="not yet loaded" icon={PackagePlus} />
          <Stat label="Oversold sections" value={sections.filter((s) => free(s) < 0).length} hint={sections.filter((s) => free(s) < 0).map((s) => `${s.name} ${s.size}`).join(", ")} icon={AlertTriangle} tone="late" />
          <Stat label="Stock value" value={inr(sections.reduce((a, s) => a + s.stock * s.rate, 0), { compact: true })} hint="at today's rates" icon={IndianRupee} />
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented size="sm" options={(["TMT bars", "Structurals", "Sheets & plates"] as const).map((f) => ({ value: f, label: f, count: sections.filter((s) => s.family === f && free(s) < 0).length || undefined }))} value={family} onChange={setFamily} />
        <span className="font-mono text-[11.5px] text-d-mute">Mandi Gobindgarh market {tick >= 0 ? "▲" : "▼"} ₹{Math.abs(Math.round(tick))}/t today</span>
      </div>
      <div className={compact ? "grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4" : "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"}>
        {shown.map((s, i) => {
          const tone = coverTone(s);
          const color = `var(--d-${tone})`;
          return (
            <button key={s.id} type="button" onClick={() => setOpen(s.id)} className="desk-card desk-rise relative overflow-hidden p-3 text-left transition-transform hover:-translate-y-0.5" style={{ animationDelay: `${i * 30}ms`, boxShadow: tone === "late" ? `inset 0 0 0 1.5px ${color}` : undefined }}>
              <p className="flex items-baseline justify-between gap-2">
                <span className="text-[11px] uppercase tracking-wide text-d-mute">{s.name}</span>
                <span className="font-mono text-[10.5px] text-d-mute">{s.grade}</span>
              </p>
              <p className="desk-h text-[20px] font-semibold leading-tight">{s.size}</p>
              <p className="tnum mt-1 font-mono text-[12px]">{inr(s.rate)}/t</p>
              <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-d-sunk">
                <span className="h-full" style={{ width: `${Math.min(100, (Math.min(s.booked, s.stock) / Math.max(s.stock, s.booked)) * 100)}%`, background: "var(--d-ink)", opacity: 0.7 }} />
                <span className="h-full" style={{ width: `${Math.max(0, (free(s) / Math.max(s.stock, s.booked)) * 100)}%`, background: color }} />
              </div>
              <p className="mt-1.5 flex justify-between font-mono text-[11px]">
                <span className="text-d-mute">{s.stock} t</span>
                <span style={{ color }}>{free(s) < 0 ? `short ${-free(s)} t` : `${free(s)} t free`}</span>
              </p>
            </button>
          );
        })}
      </div>
      <Sheet
        open={!!sec}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={sec ? `${sec.family} · ${sec.grade}` : ""}
        title={sec ? `${sec.name} ${sec.size}` : ""}
        sub={sec ? `${sec.mill} · sells about ${sec.dailyT} t a day` : ""}
        footer={
          sec && (
            <>
              <Btn
                icon={Factory}
                onClick={() => {
                  toast.success("Mill booking request sent", { description: `${Math.max(20, -free(sec) + sec.dailyT * 5)} t ${sec.name} ${sec.size} to ${sec.mill}` });
                  desk.log(`Mill booking requested: ${sec.name} ${sec.size}`, "info");
                }}
              >
                Ask mill
              </Btn>
              <Btn variant="solid" icon={PackagePlus} onClick={() => { setRate(String(sec.rate)); setBooking(true); }}>
                Book an order
              </Btn>
            </>
          )
        }
      >
        {sec && (
          <div className="space-y-5">
            <KV items={[{ k: "In godown", v: `${sec.stock} t` }, { k: "Booked", v: `${sec.booked} t` }, { k: "Free", v: <span style={{ color: `var(--d-${coverTone(sec)})` }}>{free(sec)} t</span> }, { k: "Days of sales", v: free(sec) > 0 ? (free(sec) / sec.dailyT).toFixed(1) : "0" }]} />
            <Meter value={Math.max(0, free(sec))} max={sec.stock} tone={coverTone(sec)} />
            <div className="rounded-[12px] border border-d-line p-3">
              <p className="text-[12px] font-medium text-d-mute">Today&apos;s rate</p>
              <p className="desk-h tnum text-[26px] font-semibold">{inr(sec.rate)}<span className="text-[13px] text-d-mute"> /t + GST</span></p>
              <div className="mt-2 flex flex-wrap gap-2">
                {[-500, -200, 200, 500].map((d) => (
                  <Btn key={d} size="sm" variant={d < 0 ? "ghost" : "soft"} onClick={() => { patch(sec.id, { rate: sec.rate + d }); desk.log(`${sec.name} ${sec.size} rate ${d > 0 ? "+" : ""}${d} → ${inr(sec.rate + d)}`); }}>
                    {d > 0 ? "+" : "−"}₹{Math.abs(d)}
                  </Btn>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Booked by</p>
              <ul className="space-y-1.5 text-[13px]">
                {seedParties.slice(0, 3).map((p, i) => (
                  <li key={p.name} className="flex items-center justify-between rounded-[10px] border border-d-line px-3 py-2">
                    {p.name}
                    <span className="font-mono text-[12px]">{Math.round(sec.booked * [0.5, 0.3, 0.2][i])} t</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Sheet>
      <Modal open={booking} onOpenChange={setBooking} title={sec ? `Book ${sec.name} ${sec.size}` : "Book order"} sub="Credit Guard checks the party limit before the loading slip goes out.">
        {sec && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const t = Number(qty) || 0;
              const p = seedParties.find((x) => x.name === party);
              patch(sec.id, { booked: sec.booked + t });
              const over = p && p.due + t * (Number(rate) || sec.rate) * 1.18 > p.limit;
              toast[over ? "warning" : "success"](`${t} t booked for ${party}`, { description: over ? "Over credit limit: held for your approval" : `${inr(t * (Number(rate) || sec.rate))} + GST · loading slip sent` });
              desk.log(`Order: ${t} t ${sec.name} ${sec.size} for ${party}`, over ? "warn" : "ok");
              setBooking(false);
            }}
          >
            <Field label="Party">
              <select className={inputClass} value={party} onChange={(e) => setParty(e.target.value)}>
                {seedParties.map((p) => (
                  <option key={p.name}>{p.name}</option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Tonnes">
                <input className={inputClass} inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value.replace(/[^\d.]/g, ""))} />
              </Field>
              <Field label="Rate ₹/t">
                <input className={inputClass} inputMode="numeric" value={rate} onChange={(e) => setRate(e.target.value.replace(/\D/g, ""))} />
              </Field>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Btn onClick={() => setBooking(false)}>Cancel</Btn>
              <Btn variant="solid" type="submit">
                Book
              </Btn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

function HomeExtras({ parties }: { parties: Party[] }) {
  const desk = useDesk();
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel icon={TrendingUp} title="TMT 12 mm, last 3 weeks" sub="Our selling rate vs mill rate, ₹/t">
        <AreaChart labels={["27 Nov", "1 Dec", "4 Dec", "7 Dec", "10 Dec", "13 Dec", "16 Dec", "18 Dec"]} series={[{ name: "Our rate", data: [54100, 53900, 53800, 53600, 53400, 53100, 53100, 52800], tone: "accent" }, { name: "Mill rate", data: [52300, 52100, 51900, 51800, 51600, 51400, 51200, 50900], tone: "info" }]} format={(v) => inr(v)} height={170} />
      </Panel>
      <Panel icon={ShieldAlert} title="Over the limit" sub="Credit Guard holds their next truck" action={<Btn size="sm" onClick={() => desk.goTab("credit")}>Credit</Btn>}>
        <HBars format={(v) => inr(v, { compact: true })} data={parties.filter((p) => p.due > p.limit).map((p) => ({ label: p.name, sub: `${p.days}d`, value: p.due - p.limit, tone: "late" as const }))} />
      </Panel>
    </div>
  );
}

/* ---------------- 02 Mill bookings ---------------- */

function MillsTab() {
  const desk = useDesk();
  const [lifted, setLifted] = React.useState<Record<string, number>>({});
  const bal = (b: MillBooking) => b.booked - b.lifted - (lifted[b.id] ?? 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Booked with mills" value={`${bookings.filter((b) => b.status !== "Closed").reduce((a, b) => a + b.booked, 0)} t`} icon={Factory} />
        <Stat label="Still to lift" value={`${bookings.reduce((a, b) => a + Math.max(0, bal(b)), 0)} t`} hint="before booking expiry" icon={Truck} tone="warn" />
        <Stat label="Average booked rate" value="₹51,640" hint="TMT, weighted" icon={Scale} />
        <Stat label="Spread on TMT" value="₹1,900/t" delta="-₹200" deltaGood icon={TrendingUp} tone="ok" />
      </div>
      <Panel title="Bookings" sub="Lift against a booking before it expires, or the mill re-prices it">
        <DataTable
          rows={bookings}
          rowKey={(b) => b.id}
          columns={[
            { key: "id", label: "Booking", render: (b) => <span className="font-mono text-[12.5px]">{b.id}</span> },
            { key: "m", label: "Mill", render: (b) => <span className="font-medium">{b.mill}</span>, sort: (b) => b.mill },
            { key: "s", label: "Sections", render: (b) => <span className="text-d-mute">{b.section}</span>, wide: true },
            { key: "r", label: "Rate", align: "right", render: (b) => <span className="tnum font-mono">{inr(b.rate)}</span>, sort: (b) => b.rate },
            { key: "l", label: "Lifted", render: (b) => (
              <div className="flex min-w-[130px] items-center gap-2">
                <Meter value={b.booked - bal(b)} max={b.booked} tone={b.status === "Closed" ? "ok" : "accent"} />
                <span className="tnum font-mono text-[11px] text-d-mute">{b.booked - bal(b)}/{b.booked}</span>
              </div>
            ) },
            { key: "v", label: "Valid till", render: (b) => <span className="font-mono text-[12px]">{b.validTill}</span> },
            {
              key: "a",
              label: "",
              align: "right",
              render: (b) =>
                bal(b) > 0 ? (
                  <Btn size="sm" variant="soft" onClick={(e) => { e.stopPropagation(); setLifted((cur) => ({ ...cur, [b.id]: (cur[b.id] ?? 0) + Math.min(20, bal(b)) })); toast.success(`Lift of ${Math.min(20, bal(b))} t scheduled`, { description: b.mill }); desk.log(`Lift scheduled on ${b.id}`); }}>
                    Lift {Math.min(20, bal(b))} t
                  </Btn>
                ) : (
                  <Pill tone="ok">Closed</Pill>
                ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- 03 Truck loading ---------------- */

function LoadingTab() {
  const desk = useDesk();
  const [trucks, setTrucks] = React.useState(seedTrucks);
  const cols = ["Waiting", "Loading", "Weighbridge", "Gone"] as const;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Trucks today" value={trucks.length} icon={Truck} />
        <Stat label="Tonnes out" value={`${trucks.filter((t) => t.col === "Gone").reduce((a, t) => a + t.tonnes, 0)} t`} hint="left the gate" icon={Scale} tone="ok" />
        <Stat label="Tonnes in yard" value={`${trucks.filter((t) => t.col !== "Gone").reduce((a, t) => a + t.tonnes, 0)} t`} icon={Boxes} />
        <Stat label="Average turn" value="1 h 40 m" delta="-12 m" deltaGood={false} hint="gate to gate" icon={Timer} />
      </div>
      <Panel title="Yard" sub="Drag a truck forward. Moving to Gone raises the e-invoice and e-way bill.">
        <Board
          columns={cols.map((c) => ({ id: c, label: c, tone: c === "Gone" ? "ok" : c === "Weighbridge" ? "info" : c === "Loading" ? "accent" : "warn" }))}
          items={trucks}
          itemKey={(t) => t.id}
          getColumn={(t) => t.col}
          minColumnWidth={210}
          onMove={(id, col) => {
            const t = trucks.find((x) => x.id === id);
            setTrucks((cur) => cur.map((x) => (x.id === id ? { ...x, col: col as TruckLoad["col"] } : x)));
            if (col === "Gone" && t) toast.success(`${t.id} out`, { description: `E-invoice and e-way bill raised for ${t.party}` });
            else toast(`${id} → ${col}`);
            desk.log(`Truck ${id} → ${col}`, col === "Gone" ? "ok" : "info");
          }}
          renderCard={(t) => (
            <div>
              <p className="font-mono text-[11px] text-d-mute">{t.id}</p>
              <p className="text-[13px] font-semibold">{t.party}</p>
              <p className="text-[11.5px] text-d-mute">
                {t.town} · {t.items}
              </p>
              <p className="mt-1 font-mono text-[12px]">{t.tonnes} t</p>
            </div>
          )}
        />
      </Panel>
    </div>
  );
}

/* ---------------- 04 Party credit ---------------- */

function CreditTab({ parties, setParties }: { parties: Party[]; setParties: React.Dispatch<React.SetStateAction<Party[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const party = parties.find((p) => p.name === open) ?? null;
  const total = parties.reduce((a, p) => a + p.due, 0);
  const bucket = (d: number) => (d <= 30 ? "0-30 days" : d <= 60 ? "31-60 days" : d <= 90 ? "61-90 days" : "90+ days");
  const buckets = ["0-30 days", "31-60 days", "61-90 days", "90+ days"].map((label, i) => ({ label, value: parties.filter((p) => bucket(p.days) === label).reduce((a, p) => a + p.due, 0), tone: (["ok", "info", "warn", "late"] as const)[i] }));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Party dues" value={inr(total, { compact: true })} delta="+₹9 L" deltaGood={false} icon={IndianRupee} tone="warn" />
        <Stat label="Over limit" value={parties.filter((p) => p.due > p.limit).length} hint={inr(parties.filter((p) => p.due > p.limit).reduce((a, p) => a + p.due - p.limit, 0), { compact: true }) + " over"} icon={ShieldAlert} tone="late" />
        <Stat label="On hold" value={parties.filter((p) => p.held).length} icon={AlertTriangle} />
        <Stat label="Average days" value="42" delta="+3" deltaGood={false} icon={Timer} />
      </div>
      <Panel title="Ageing" sub="From Tally">
        <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <Panel title="Parties" sub="Click a party for the ledger, hold or remind">
        <DataTable
          rows={parties}
          rowKey={(p) => p.name}
          search={(p) => `${p.name} ${p.town}`}
          searchPlaceholder="Search party or town"
          onRow={(p) => setOpen(p.name)}
          bulk={[{ label: "Send WhatsApp reminders", run: (k) => { toast.success(`${k.length} reminders sent`); desk.log(`${k.length} party reminders sent`); } }]}
          columns={[
            { key: "n", label: "Party", render: (p) => <span className="font-medium">{p.name}</span>, sort: (p) => p.name },
            { key: "t", label: "Town", render: (p) => <span className="text-d-mute">{p.town}</span>, wide: true },
            { key: "m", label: "This month", align: "right", render: (p) => <span className="tnum font-mono">{p.monthT} t</span>, sort: (p) => p.monthT, wide: true },
            { key: "u", label: "Use of limit", render: (p) => (
              <div className="flex min-w-[130px] items-center gap-2">
                <Meter value={p.due} max={p.limit} tone={p.due > p.limit ? "late" : p.due / p.limit > 0.8 ? "warn" : "ok"} />
                <span className="tnum font-mono text-[11px]">{Math.round((p.due / p.limit) * 100)}%</span>
              </div>
            ), sort: (p) => p.due / p.limit },
            { key: "d", label: "Due", align: "right", render: (p) => <span className="tnum font-mono">{inr(p.due, { compact: true })}</span>, sort: (p) => p.due },
            { key: "days", label: "Days", align: "right", render: (p) => <span className="tnum font-mono" style={{ color: p.days > 90 ? "var(--d-late)" : p.days > 60 ? "var(--d-warn)" : undefined }}>{p.days}</span>, sort: (p) => p.days },
            { key: "h", label: "", render: (p) => (p.held ? <Pill tone="late">On hold</Pill> : null) },
          ]}
        />
      </Panel>
      <Sheet
        open={!!party}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={party?.town}
        title={party?.name ?? ""}
        sub={party ? `${inr(party.due)} due · limit ${inr(party.limit)} · ${party.days} days` : ""}
        footer={
          party && (
            <>
              <Btn icon={MessageCircle} onClick={() => { toast.success("Ledger and reminder sent", { description: party.name }); desk.log(`Reminder sent to ${party.name}`); }}>
                Send ledger
              </Btn>
              <Btn
                variant={party.held ? "solid" : "danger"}
                onClick={() => {
                  setParties((cur) => cur.map((p) => (p.name === party.name ? { ...p, held: !p.held } : p)));
                  toast(party.held ? `${party.name} released` : `${party.name} put on hold`);
                  desk.log(`${party.name} ${party.held ? "released from" : "put on"} credit hold`, party.held ? "ok" : "late");
                }}
              >
                {party.held ? "Release" : "Hold supply"}
              </Btn>
            </>
          )
        }
      >
        {party && (
          <div className="space-y-4">
            <Meter value={party.due} max={party.limit} tone={party.due > party.limit ? "late" : "ok"} height={10} />
            <KV items={[{ k: "Lifted this month", v: `${party.monthT} t` }, { k: "Over limit by", v: party.due > party.limit ? inr(party.due - party.limit) : "—" }, { k: "Usual payment", v: party.days > 60 ? "Slow, 60+ days" : "Within 45 days" }, { k: "Cheque returns (12 mo)", v: party.name === "Kapoor Engineering" ? "2" : "0" }]} />
            <Btn variant="soft" onClick={() => { setParties((cur) => cur.map((p) => (p.name === party.name ? { ...p, limit: p.limit + 500000 } : p))); toast.success("Limit raised by ₹5 L"); desk.log(`${party.name} limit raised by ₹5 L`, "info"); }}>
              Raise limit by ₹5 L
            </Btn>
          </div>
        )}
      </Sheet>
    </div>
  );
}
