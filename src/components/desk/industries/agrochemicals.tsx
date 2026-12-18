"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRightLeft,
  Bot,
  Bug,
  CalendarDays,
  ClipboardList,
  IndianRupee,
  MapPinned,
  MessageCircle,
  Plug,
  Sprout,
  Tractor,
  Truck,
  Undo2,
  Users,
  Warehouse,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, HBars, HeatGrid } from "../charts";
import { AgingBar, ApprovalQueue, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Krishna Crop Sciences, Guntur. Fictional agrochemical formulator.
   Rabi season. Week 0 = week of 14 Dec. Need is in cases (10 L / 10 kg).
   ============================================================ */

const WEEKS = ["14 Dec", "21 Dec", "28 Dec", "4 Jan", "11 Jan", "18 Jan", "25 Jan", "1 Feb"];
const STAGES = ["Sowing", "Vegetative", "Flowering", "Fruiting", "Harvest"] as const;
type CropStage = (typeof STAGES)[number];

type District = {
  id: string;
  name: string;
  state: "AP" | "TS";
  col: number;
  row: number;
  crop: string;
  product: string;
  pest: string;
  dealers: number;
  officer: string;
  stock: number;
  need: number[];
  /** weeks since sowing at week 0, and crop length in weeks */
  since: number;
  len: number;
};

const DISTRICTS: District[] = [
  { id: "WGL", name: "Warangal", state: "TS", col: 0, row: 0, crop: "Rabi maize", product: "Krishna Emma 5 SG", pest: "Fall armyworm in whorls", dealers: 19, officer: "Mahesh Goud", stock: 500, need: [200, 250, 250, 220, 180, 140, 90, 40], since: 5, len: 16 },
  { id: "KMM", name: "Khammam", state: "TS", col: 1, row: 0, crop: "Chilli", product: "ThripStop 11.7 SC", pest: "Black thrips on flowers", dealers: 27, officer: "Mahesh Goud", stock: 700, need: [450, 480, 420, 380, 300, 220, 150, 80], since: 17, len: 30 },
  { id: "VSP", name: "Visakhapatnam", state: "AP", col: 3, row: 0, crop: "Rabi maize", product: "Krishna Emma 5 SG", pest: "Fall armyworm", dealers: 16, officer: "Ravi Teja", stock: 400, need: [150, 180, 200, 210, 160, 120, 80, 40], since: 3, len: 16 },
  { id: "SKL", name: "Srikakulam", state: "AP", col: 4, row: 0, crop: "Black gram (rice fallow)", product: "Pod Raksha 18.5 SC", pest: "Maruca pod borer", dealers: 14, officer: "Ravi Teja", stock: 350, need: [80, 100, 120, 140, 130, 90, 50, 20], since: 3, len: 12 },
  { id: "NLG", name: "Nalgonda", state: "TS", col: 0, row: 1, crop: "Rabi paddy", product: "PaddyShield 75 WP", pest: "Blast in nursery", dealers: 20, officer: "Mahesh Goud", stock: 600, need: [100, 200, 300, 350, 380, 360, 300, 220], since: 1, len: 18 },
  { id: "WGD", name: "West Godavari", state: "AP", col: 2, row: 1, crop: "Rabi paddy", product: "PaddyShield 75 WP", pest: "Blast after transplanting", dealers: 48, officer: "Ravi Teja", stock: 1100, need: [400, 600, 700, 800, 820, 760, 600, 420], since: 2, len: 18 },
  { id: "EGD", name: "East Godavari", state: "AP", col: 3, row: 1, crop: "Rabi paddy", product: "PaddyShield 75 WP", pest: "Blast in nursery", dealers: 44, officer: "Ravi Teja", stock: 1900, need: [350, 500, 650, 700, 720, 680, 540, 380], since: 1, len: 18 },
  { id: "KNL", name: "Kurnool", state: "AP", col: 0, row: 2, crop: "Bengal gram", product: "Pod Raksha 18.5 SC", pest: "Helicoverpa on pods", dealers: 41, officer: "Prasad Reddy", stock: 900, need: [250, 300, 350, 400, 450, 400, 300, 200], since: 4, len: 14 },
  { id: "GNT", name: "Guntur", state: "AP", col: 1, row: 2, crop: "Chilli", product: "ThripStop 11.7 SC", pest: "Black thrips outbreak", dealers: 64, officer: "Srinivas Rao", stock: 1800, need: [1400, 1500, 1300, 1100, 900, 600, 400, 200], since: 18, len: 30 },
  { id: "KRI", name: "Krishna", state: "AP", col: 2, row: 2, crop: "Rabi paddy", product: "PaddyShield 75 WP", pest: "Blast in nursery", dealers: 52, officer: "Naga Lakshmi", stock: 2600, need: [300, 500, 700, 800, 900, 900, 700, 500], since: 1, len: 18 },
  { id: "KDP", name: "Kadapa", state: "AP", col: 0, row: 3, crop: "Bengal gram", product: "Pod Raksha 18.5 SC", pest: "Helicoverpa", dealers: 18, officer: "Prasad Reddy", stock: 500, need: [120, 150, 180, 210, 220, 180, 120, 60], since: 3, len: 14 },
  { id: "PKM", name: "Prakasam", state: "AP", col: 1, row: 3, crop: "Bengal gram", product: "Weedout 30 EC", pest: "Weeds before emergence", dealers: 38, officer: "Suresh Babu", stock: 450, need: [700, 600, 300, 200, 400, 500, 500, 300], since: 0, len: 14 },
  { id: "ATP", name: "Anantapur", state: "AP", col: 0, row: 4, crop: "Rabi groundnut", product: "Krishna Emma 5 SG", pest: "Leaf miner", dealers: 22, officer: "Prasad Reddy", stock: 300, need: [150, 200, 250, 260, 220, 160, 90, 40], since: 3, len: 16 },
  { id: "NLR", name: "Nellore", state: "AP", col: 1, row: 4, crop: "Rabi paddy", product: "PaddyShield 75 WP", pest: "Blast after transplanting", dealers: 30, officer: "Suresh Babu", stock: 1200, need: [200, 300, 400, 450, 480, 440, 360, 250], since: 2, len: 18 },
];

const TOTAL_DEALERS = DISTRICTS.reduce((a, d) => a + d.dealers, 0);

function stageAt(d: District, w: number): CropStage {
  const f = (d.since + w) / d.len;
  return f < 0.12 ? "Sowing" : f < 0.4 ? "Vegetative" : f < 0.56 ? "Flowering" : f < 0.9 ? "Fruiting" : "Harvest";
}
function needAhead(d: District, w: number) {
  return d.need.slice(w, w + 3).reduce((a, n) => a + n, 0);
}
function coverTone(c: number): Tone {
  return c >= 1 ? "ok" : c >= 0.7 ? "warn" : "late";
}
const STAGE_TINT: Record<CropStage, string> = { Sowing: "#c9b27a", Vegetative: "#7fae4e", Flowering: "#d4a017", Fruiting: "#c0562f", Harvest: "#9a8f7a" };

const DEALER_STEMS = ["Sri Lakshmi Fertilisers", "Venkateswara Agro Agencies", "Rythu Mitra Traders", "Annapurna Pesticides", "Sai Krishna Agri Clinic", "Durga Seeds & Pesticides"];
const TOWNS: Record<string, string[]> = {
  GNT: ["Narasaraopet", "Chilakaluripet", "Sattenapalli"],
  KMM: ["Madhira", "Wyra", "Sathupalli"],
  PKM: ["Ongole", "Addanki", "Kandukur"],
  WGD: ["Bhimavaram", "Tanuku", "Eluru"],
};
function dealersOf(d: District) {
  const towns = TOWNS[d.id] ?? [d.name, `${d.name} Rural`, `${d.name} Mandi`];
  return towns.map((t, i) => ({ name: `${DEALER_STEMS[(i + d.dealers) % DEALER_STEMS.length]}, ${t}`, stock: Math.round((d.stock / d.dealers) * (6 - i * 1.6)), orders: Math.round((d.need[0] / d.dealers) * (7 - i * 2)) }));
}

type Order = { no: string; dealer: string; district: string; product: string; cases: number; value: number; status: "Credit hold" | "Ready" | "Loading" | "In transit" | "Delivered"; placed: string; via: string };
const ORDERS: Order[] = [
  { no: "SO-8841", dealer: "Sri Lakshmi Fertilisers, Narasaraopet", district: "Guntur", product: "ThripStop 11.7 SC", cases: 120, value: 480000, status: "Credit hold", placed: "Today 9:10", via: "WhatsApp" },
  { no: "SO-8838", dealer: "Rythu Mitra Traders, Ongole", district: "Prakasam", product: "Weedout 30 EC", cases: 180, value: 324000, status: "Ready", placed: "Today 8:40", via: "Field officer" },
  { no: "SO-8836", dealer: "Annapurna Pesticides, Madhira", district: "Khammam", product: "ThripStop 11.7 SC", cases: 60, value: 240000, status: "Credit hold", placed: "Yesterday", via: "WhatsApp" },
  { no: "SO-8833", dealer: "Venkateswara Agro Agencies, Bhimavaram", district: "West Godavari", product: "PaddyShield 75 WP", cases: 150, value: 247500, status: "Loading", placed: "Yesterday", via: "Dealer app" },
  { no: "SO-8830", dealer: "Sai Krishna Agri Clinic, Chilakaluripet", district: "Guntur", product: "ThripStop 11.7 SC", cases: 90, value: 360000, status: "In transit", placed: "16 Dec", via: "Field officer" },
  { no: "SO-8827", dealer: "Durga Seeds & Pesticides, Addanki", district: "Prakasam", product: "Weedout 30 EC", cases: 140, value: 252000, status: "Credit hold", placed: "16 Dec", via: "Phone" },
  { no: "SO-8824", dealer: "Sri Lakshmi Fertilisers, Tanuku", district: "West Godavari", product: "PaddyShield 75 WP", cases: 110, value: 181500, status: "In transit", placed: "16 Dec", via: "WhatsApp" },
  { no: "SO-8819", dealer: "Rythu Mitra Traders, Nandyal", district: "Kurnool", product: "Pod Raksha 18.5 SC", cases: 70, value: 315000, status: "Ready", placed: "15 Dec", via: "Dealer app" },
  { no: "SO-8815", dealer: "Annapurna Pesticides, Hanamkonda", district: "Warangal", product: "Krishna Emma 5 SG", cases: 50, value: 185000, status: "Delivered", placed: "14 Dec", via: "Field officer" },
  { no: "SO-8812", dealer: "Venkateswara Agro Agencies, Sattenapalli", district: "Guntur", product: "Kavach M-45", cases: 200, value: 196000, status: "Delivered", placed: "14 Dec", via: "WhatsApp" },
  { no: "SO-8809", dealer: "Sai Krishna Agri Clinic, Gudur", district: "Nellore", product: "PaddyShield 75 WP", cases: 90, value: 148500, status: "Delivered", placed: "13 Dec", via: "Phone" },
  { no: "SO-8806", dealer: "Durga Seeds & Pesticides, Kadiri", district: "Anantapur", product: "Krishna Emma 5 SG", cases: 40, value: 148000, status: "Loading", placed: "13 Dec", via: "Dealer app" },
];
const ORDER_TONE: Record<Order["status"], Tone> = { "Credit hold": "late", Ready: "warn", Loading: "info", "In transit": "accent", Delivered: "ok" };

type Account = { dealer: string; district: string; limit: number; due: number; days: number; returns: number; promise?: string };
const ACCOUNTS: Account[] = [
  { dealer: "Sri Lakshmi Fertilisers, Narasaraopet", district: "Guntur", limit: 1500000, due: 1390000, days: 74, returns: 62000, promise: "PDC dated 26 Dec" },
  { dealer: "Annapurna Pesticides, Madhira", district: "Khammam", limit: 800000, due: 910000, days: 96, returns: 0 },
  { dealer: "Durga Seeds & Pesticides, Addanki", district: "Prakasam", limit: 600000, due: 540000, days: 58, returns: 18000, promise: "UPI after chilli payment" },
  { dealer: "Rythu Mitra Traders, Ongole", district: "Prakasam", limit: 1000000, due: 420000, days: 31, returns: 0 },
  { dealer: "Venkateswara Agro Agencies, Bhimavaram", district: "West Godavari", limit: 1200000, due: 860000, days: 45, returns: 24000 },
  { dealer: "Sai Krishna Agri Clinic, Chilakaluripet", district: "Guntur", limit: 1000000, due: 1020000, days: 112, returns: 88000 },
  { dealer: "Rythu Mitra Traders, Nandyal", district: "Kurnool", limit: 700000, due: 310000, days: 22, returns: 0 },
  { dealer: "Annapurna Pesticides, Hanamkonda", district: "Warangal", limit: 500000, due: 265000, days: 39, returns: 9000 },
  { dealer: "Sri Lakshmi Fertilisers, Tanuku", district: "West Godavari", limit: 900000, due: 640000, days: 67, returns: 0, promise: "RTGS Monday" },
  { dealer: "Durga Seeds & Pesticides, Kadiri", district: "Anantapur", limit: 400000, due: 370000, days: 88, returns: 41000 },
];

const OFFICERS = ["Srinivas Rao", "Naga Lakshmi", "Ravi Teja", "Suresh Babu", "Mahesh Goud", "Prasad Reddy"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const VISITS = [
  [9, 11, 8, 12, 10, 6],
  [7, 8, 9, 7, 8, 4],
  [6, 9, 7, 8, 5, 3],
  [8, 7, 10, 9, 0, 0],
  [5, 6, 7, 6, 7, 5],
  [6, 5, 6, 8, 7, 4],
];
type Demo = { id: string; village: string; district: string; crop: string; product: string; farmers: number; officer: string; when: string; done?: boolean };
const DEMOS: Demo[] = [
  { id: "D1", village: "Yadlapadu", district: "Guntur", crop: "Chilli", product: "ThripStop 11.7 SC", farmers: 64, officer: "Srinivas Rao", when: "Today 4 PM" },
  { id: "D2", village: "Inkollu", district: "Prakasam", crop: "Bengal gram", product: "Weedout 30 EC", farmers: 38, officer: "Suresh Babu", when: "Today 5 PM" },
  { id: "D3", village: "Kankipadu", district: "Krishna", crop: "Paddy nursery", product: "PaddyShield 75 WP", farmers: 41, officer: "Naga Lakshmi", when: "Tomorrow 10 AM" },
  { id: "D4", village: "Bonakal", district: "Khammam", crop: "Chilli", product: "ThripStop 11.7 SC", farmers: 52, officer: "Mahesh Goud", when: "Sat 9 AM" },
  { id: "D5", village: "Akividu", district: "West Godavari", crop: "Paddy", product: "PaddyShield 75 WP", farmers: 33, officer: "Ravi Teja", when: "Yesterday", done: true },
];

const team: TeamMember[] = [
  { name: "P. Venkata Ramana Reddy", role: "Managing Director", status: "Busy", load: 90, focus: "ThripStop batch priority and three credit-hold calls", tasks: [{ title: "Decide 3 credit holds (₹9.7 L)", due: "11:00" }, { title: "Call Annapurna, Madhira on ₹9.1 L", due: "2:00" }, { title: "Bank: CC limit renewal papers", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "1998" },
  { name: "K. Srinivas Rao", role: "Sales head, Guntur zone", status: "In field", load: 86, focus: "Black thrips meetings around Narasaraopet", tasks: [{ title: "Yadlapadu farmer meeting", due: "4:00" }, { title: "Collect PDC from Sri Lakshmi", due: "6:00" }], week: [1, 1, 1, 1, 1, 1], since: "2006" },
  { name: "B. Naga Lakshmi", role: "Field officer, Krishna", status: "In field", load: 64, focus: "Paddy nursery visits, Kankipadu demo tomorrow", tasks: [{ title: "Book demo plot at Kankipadu", due: "today", done: true }, { title: "Collect 6 dealer orders", due: "5:00" }], week: [1, 1, 1, 1, 1, 0], since: "2017" },
  { name: "M. Ravi Teja", role: "Field officer, Godavari & north", status: "In field", load: 72, focus: "West Godavari dealers asking for PaddyShield", tasks: [{ title: "Confirm Bhimavaram stock", due: "12:00" }, { title: "Akividu demo photos to WhatsApp", due: "done", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "T. Suresh Babu", role: "Field officer, Prakasam & Nellore", status: "On leave", load: 20, focus: "Back Monday; Inkollu meeting moved to Naveen", tasks: [{ title: "Inkollu meeting handover", due: "today" }], week: [1, 1, 1, 0, 0, 0], since: "2015" },
  { name: "Y. Lakshmi Prasanna", role: "Formulation plant in-charge", status: "On floor", load: 88, focus: "ThripStop 11.7 SC batch of 3,000 cases, filling Saturday", tasks: [{ title: "Release batch TS-2612 QC", due: "3:00" }, { title: "Label stock for 1 L bottles", due: "Thu" }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "G. Anil Kumar", role: "Depot & dispatch, Guntur", status: "On floor", load: 77, focus: "Four trucks loading; Kurnool depot transfer", tasks: [{ title: "Load SO-8833 Bhimavaram", due: "11:30" }, { title: "Transfer 600 cases PaddyShield to WG", due: "today" }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
  { name: "S. Padmavathi", role: "Accounts & credit", status: "Busy", load: 70, focus: "Season-end dealer reconciliations in Tally", tasks: [{ title: "Return credit notes, 4 dealers", due: "today" }, { title: "Dues list to field officers", due: "5:00" }], week: [1, 1, 1, 1, 1, 0], since: "2011" },
];

const agents: WorkforceAgent[] = [
  { name: "Stock Balancer", role: "Matches depot and dealer stock to the sowing calendar", icon: ArrowRightLeft, status: "Needs you", runsToday: 6, hoursSaved: 5, accuracy: 92, last: "12 min ago", skills: ["Sowing calendar", "Depot stock", "Transfers"], schedule: "Every 3 hours", inbox: [{ title: "Move 600 cases PaddyShield, Krishna → West Godavari", detail: "Krishna is covered 173% for 3 weeks; West Godavari at 65%." }], log: ["Guntur ThripStop short 2,400 cases for 3 weeks", "Prakasam Weedout short 1,150 cases", "Krishna PaddyShield surplus 1,100 cases"] },
  { name: "Credit Watcher", role: "Checks every order against limit, days and returns", icon: IndianRupee, status: "Needs you", runsToday: 14, hoursSaved: 4, accuracy: 95, last: "3 min ago", skills: ["Tally ledgers", "Credit limits", "PDC register"], schedule: "On every new order", inbox: [{ title: "3 orders on hold, ₹9.7 L", detail: "Sri Lakshmi has a PDC for 26 Dec; Annapurna is 96 days and over limit." }], log: ["Held SO-8841, SO-8836, SO-8827", "Logged Sri Lakshmi PDC ₹6 L", "Flagged Sai Krishna 112 days"] },
  { name: "Field Visit Planner", role: "Plans officer routes around pest alerts and dealers due", icon: Tractor, status: "Running", runsToday: 4, hoursSaved: 3, accuracy: 90, last: "40 min ago", skills: ["Pest alerts", "Routes", "WhatsApp"], schedule: "Daily 6 AM", log: ["Moved Inkollu meeting to Naveen", "Added 3 thrips villages to Srinivas", "Sent 6 officers their day plan"] },
  { name: "Scheme Calculator", role: "Works out dealer slab and cash-discount payouts", icon: ClipboardList, status: "Idle", runsToday: 1, hoursSaved: 2, accuracy: 97, last: "yesterday", skills: ["Slabs", "Cash discount", "Credit notes"], schedule: "Monthly, and on request", log: ["Rabi slab: 38 dealers crossed tier 2", "Drafted ₹4.2 L credit notes", "Flagged 6 returns past expiry window"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Dealer ledgers, invoices, credit notes and PDC register.", synced: "4 min ago", records: "31,200 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Dealer orders, scheme messages and field officer groups.", synced: "just now", records: "6,480 chats", mark: "W", color: "#1f9d55" },
  { name: "Dealer app", category: "Orders", status: "Connected", detail: "Orders, stock and returns from 210 dealers.", synced: "live", records: "212 dealers", mark: "D", color: "#4d7c2a" },
  { name: "IMD agromet bulletins", category: "Weather", status: "Syncing", detail: "District rain and humidity, read twice a week.", synced: "Tue", records: "14 districts", mark: "IM", color: "#2f7491" },
  { name: "E-way bill portal", category: "Logistics", status: "Connected", detail: "E-way bills for every depot dispatch.", synced: "22 min ago", records: "1,940 bills", mark: "EW", color: "#6b4f2a" },
  { name: "Google Sheets", category: "Planning", status: "Error", detail: "Old sowing calendar sheet; sharing permission removed.", synced: "5 days ago", records: "—", mark: "GS", color: "#0f9d58" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "agrochemicals",
  company: "Krishna Crop Sciences",
  brand: "Krishna",
  city: "Guntur",
  state: "AP",
  icon: Sprout,
  tagline: `${TOTAL_DEALERS} dealers · 14 districts · 18 field officers · 2 depots`,
  owner: { name: "P. Venkata Ramana Reddy", first: "Ramana", initials: "VR", role: "Managing Director" },
  theme: {
    variant: "atelier",
    paper: "#f6f5ee",
    panel: "#ffffff",
    sunk: "#eeede2",
    ink: "#1f2a17",
    mute: "#656e58",
    line: "#e2e1d2",
    accent: "#4d7c2a",
    accentInk: "#ffffff",
    soft: "#eaf1df",
    ok: "#2f8a5b",
    warn: "#b8860b",
    late: "#b8452f",
    info: "#2f7491",
    heading: "display",
  },
  pulse: [
    { label: "Districts short, 3 wks", value: "8 of 14", delta: "+2", good: false, trend: [4, 4, 5, 6, 6, 7, 8], tone: "late", module: "season" },
    { label: "Rabi order book", value: "₹14.6 Cr", delta: "+11%", trend: [8.2, 9.4, 10.6, 11.8, 12.9, 13.8, 14.6], module: "orders" },
    { label: "Dealer dues", value: "₹6.2 Cr", delta: "+4%", good: false, trend: [5.4, 5.6, 5.7, 5.9, 6.0, 6.1, 6.2], tone: "warn", module: "credit" },
    { label: "Farmer meetings this week", value: "11", delta: "+3", trend: [5, 6, 8, 7, 9, 8, 11], tone: "ok", module: "field" },
  ],
  agenda: [
    { at: 9, title: "Depot call", detail: "4 trucks loading, Kurnool transfer", tone: "info", module: "orders" },
    { at: 11, title: "Credit holds", detail: "3 orders, ₹9.7 L", count: 3, tone: "late", module: "credit" },
    { at: 12.5, title: "ThripStop batch review", detail: "3,000 cases, filling Saturday", tone: "warn", module: "season" },
    { at: 16, title: "Yadlapadu farmer meeting", detail: "Srinivas · 64 chilli farmers", tone: "accent", module: "field" },
    { at: 18, title: "Day close", detail: "Dispatches, collections, tomorrow's routes", tone: "ok" },
  ],
  activity: [
    { time: "11:20 AM", text: "Stock Balancer: Guntur ThripStop cover down to 43%", tone: "late" },
    { time: "10:58 AM", text: "SO-8833 PaddyShield 150 cases loading for Bhimavaram", tone: "info" },
    { time: "10:30 AM", text: "Sri Lakshmi, Narasaraopet gave a PDC for ₹6 L dated 26 Dec", tone: "ok" },
    { time: "9:45 AM", text: "IMD: humidity above 80% in Guntur and Khammam, thrips risk high", tone: "warn" },
    { time: "9:10 AM", text: "New WhatsApp order SO-8841, 120 cases ThripStop", tone: "info" },
  ],
  asks: [
    { q: "Where will dealers run short in the next 3 weeks?", a: "8 of 14 districts are under cover. The four that matter:\n\n• Guntur, ThripStop 11.7 SC: 1,800 cases with dealers against 4,200 needed. Short 2,400. Black thrips on chilli.\n• Prakasam, Weedout 30 EC: 450 against 1,600. Short 1,150. Bengal gram sowing this week.\n• Khammam, ThripStop: 700 against 1,350. Short 650.\n• West Godavari, PaddyShield 75 WP: 1,100 against 1,700. Short 600.\n\nKrishna has 1,100 cases of PaddyShield more than it needs, so the West Godavari gap can close today with a transfer. ThripStop needs the Saturday batch of 3,000 cases.", sources: ["Season sowing map", "Dealer stock", "Depot stock"] },
    { q: "Which orders are stuck on credit?", a: "3 orders, ₹9.7 L:\n• SO-8841 Sri Lakshmi, Narasaraopet: ₹4.8 L ThripStop. ₹13.9 L due against a ₹15 L limit, 74 days. Has given a PDC for ₹6 L dated 26 Dec.\n• SO-8836 Annapurna, Madhira: ₹2.4 L. ₹9.1 L due against ₹8 L, 96 days. No promise.\n• SO-8827 Durga, Addanki: ₹2.5 L Weedout. ₹5.4 L due, 58 days, will pay after chilli sale.\n\nSuggestion: release Sri Lakshmi against the PDC, hold Annapurna until a part payment, release Durga for 100 cases now.", sources: ["Tally ledgers", "Credit Watcher", "PDC register"] },
    { q: "How much is outstanding with dealers?", a: "₹6.2 Cr across all dealers. ₹1.1 Cr is over 90 days, mostly Guntur chilli dealers waiting on cold-storage sales. The ten biggest accounts hold ₹2.4 L in pending season returns, which should be netted before reminders go out.", sources: ["Tally ledgers", "Returns register"] },
    { q: "Is the ThripStop batch on time?", a: "Batch TS-2612, 3,000 cases, is in QC now. Filling is set for Saturday, so Guntur dealers get stock on Monday 22 Dec. Until then Guntur is short about 1,400 cases for this week's sprays. Lakshmi Prasanna can pull 500 cases forward on Friday if 1 L labels arrive Thursday.", sources: ["Plant schedule", "Label stock"] },
    { q: "Draft a WhatsApp to Guntur dealers about thrips", a: "Draft (not sent):\n\n\"Namaskaram. Black thrips is rising in chilli around Narasaraopet and Chilakaluripet. ThripStop 11.7 SC at 180 ml per acre gives 12–14 days control. Fresh stock reaches you Monday. Book today and get 2% extra cash discount on payment within 15 days. Srinivas Rao, Krishna Crop Sciences\"", sources: ["Scheme sheet", "Agronomy notes"] },
  ],
  run: {
    label: "Runs every 3 hours. You can also run it now.",
    title: "Stock Balancer",
    steps: [
      { text: "Read crop stages for 14 districts from the sowing calendar", result: "Chilli fruiting, rabi paddy nursery, Bengal gram sowing" },
      { text: "Pull dealer and depot stock by product", result: `${TOTAL_DEALERS} dealers, 2 depots` },
      { text: "Compare 3-week spray need to stock", result: "8 districts short, 2 with surplus" },
      { text: "Find transfers and batch priorities", result: "PaddyShield Krishna → WG 600 cases; ThripStop batch first" },
      { text: "Draft dealer messages and approvals", result: "3 transfers, 2 dealer broadcasts" },
    ],
    outcome: "A 600-case PaddyShield transfer from Krishna closes West Godavari today. Guntur and Khammam need Saturday's ThripStop batch; Prakasam needs 1,150 cases of Weedout from the Kurnool depot before Monday.",
    actions: ["Approve Krishna → WG transfer", "Pull ThripStop filling to Friday", "Send Kurnool Weedout to Ongole", "Broadcast thrips advisory"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function AgrochemicalsDesk() {
  const [extra, setExtra] = React.useState<Record<string, number>>({});
  const [orders, setOrders] = React.useState(ORDERS);
  const short = DISTRICTS.filter((d) => (d.stock + (extra[d.id] ?? 0)) / needAhead(d, 0) < 1).length;

  const modules: DeskModule[] = [
    { id: "season", label: "Season map", count: short, title: "Season sowing map", blurb: "Every district's crop stage against the stock its dealers hold for the next three weeks of spraying", icon: MapPinned, notes: ["Each tile is a district. Its colour is how well dealer stock covers the next 3 weeks of need.", "Slide the week to see how demand moves as crops reach flowering and fruiting.", "Click a district to transfer stock, book a farmer meeting or message its dealers."], render: () => <SeasonHome extra={extra} setExtra={setExtra} orders={orders} setOrders={setOrders} /> },
    { id: "orders", label: "Dealer orders", count: orders.filter((o) => o.status !== "Delivered").length, title: "Dealer orders", blurb: "Orders from WhatsApp, the dealer app and field officers, through credit check to delivery", icon: Truck, render: () => <OrdersModule orders={orders} setOrders={setOrders} /> },
    { id: "credit", label: "Credit & returns", count: ACCOUNTS.filter((a) => a.due > a.limit || a.days > 90).length, title: "Credit & season returns", blurb: "Dealer limits, how long they've owed, PDCs and the stock coming back at season end", icon: IndianRupee, render: () => <CreditModule /> },
    { id: "field", label: "Field officers", count: DEMOS.filter((d) => !d.done).length, title: "Field officers", blurb: "Dealer visits, farmer meetings and demo plots, by officer and day", icon: Tractor, render: () => <FieldModule /> },
    { id: "team", label: "People", title: "People", blurb: "Sales, plant, depot and accounts: who is carrying what today", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents balancing stock, checking credit and planning field days", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "Tally, WhatsApp, the dealer app, IMD bulletins and e-way bills", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- 01 Season map (signature) ---------------- */

function SeasonHome({
  extra,
  setExtra,
  orders,
  setOrders,
}: {
  extra: Record<string, number>;
  setExtra: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
}) {
  const desk = useDesk();
  const dispatched = useDrift(1284, 8, 2600);
  const holds = orders.filter((o) => o.status === "Credit hold");
  const short = DISTRICTS.filter((d) => (d.stock + (extra[d.id] ?? 0)) / needAhead(d, 0) < 1);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Districts short, next 3 weeks" value={`${short.length} / 14`} delta="+2" deltaGood={false} hint="Guntur and Prakasam worst" icon={AlertTriangle} tone="late" trend={[4, 4, 5, 6, 6, 7, 8, short.length]} />
        <Stat label="Cases dispatched this week" value={Math.round(dispatched).toLocaleString("en-IN")} delta="+9%" hint="from Guntur and Kurnool depots" icon={Truck} tone="ok" trend={[310, 520, 760, 940, 1110, 1220, dispatched]} />
        <Stat label="Rabi order book" value="₹14.6 Cr" delta="+11%" hint="₹9.8 Cr dispatched" icon={ClipboardList} trend={[8.2, 9.4, 10.6, 11.8, 12.9, 13.8, 14.6]} />
        <Stat label="Dealer dues" value="₹6.2 Cr" delta="+4%" deltaGood={false} hint="₹1.1 Cr over 90 days" icon={IndianRupee} tone="warn" onClick={() => desk.goTab("credit")} />
      </div>
      <Panel live title="Season sowing map" sub="Crop stage and stock cover by district. Slide the week; click a district.">
        <SowingMap extra={extra} setExtra={setExtra} />
      </Panel>
      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <Panel icon={IndianRupee} title="Orders waiting on credit" sub="Credit Watcher held these. Approve to release to the depot." action={<Pill tone="late" mono>{holds.length} · {inr(holds.reduce((a, o) => a + o.value, 0), { compact: true })}</Pill>}>
          <ApprovalQueue
            approveLabel="Release"
            items={ORDERS.filter((o) => o.status === "Credit hold").map((o) => ({ id: o.no, title: `${o.no} · ${o.dealer}`, sub: `${o.cases} cases ${o.product} · ${ACCOUNTS.find((a) => a.dealer === o.dealer)?.promise ?? "no payment promise"}`, amount: inr(o.value), meta: o.district }))}
            onDecide={(id, d) => {
              setOrders((cur) => cur.map((o) => (o.no === id ? { ...o, status: d === "approved" ? "Ready" : "Credit hold" } : o)));
              if (d === "approved") desk.log(`${id} released from credit hold`, "ok");
            }}
          />
        </Panel>
        <Panel icon={Sprout} title="Need by product, next 3 weeks" sub="All districts, cases">
          <HBars
            data={Object.entries(
              DISTRICTS.reduce<Record<string, { need: number; stock: number }>>((acc, d) => {
                const cur = acc[d.product] ?? { need: 0, stock: 0 };
                acc[d.product] = { need: cur.need + needAhead(d, 0), stock: cur.stock + d.stock + (extra[d.id] ?? 0) };
                return acc;
              }, {}),
            ).map(([label, v]) => ({ label, value: v.need, sub: `${v.stock.toLocaleString("en-IN")} in stock`, tone: coverTone(v.stock / v.need) }))}
          />
        </Panel>
      </div>
    </div>
  );
}

function SowingMap({ extra, setExtra }: { extra: Record<string, number>; setExtra: React.Dispatch<React.SetStateAction<Record<string, number>>> }) {
  const desk = useDesk();
  const [week, setWeek] = React.useState(0);
  const [open, setOpen] = React.useState<string | null>(null);
  const [meetings, setMeetings] = React.useState<Set<string>>(new Set());
  const [crop, setCrop] = React.useState("All crops");
  const d = DISTRICTS.find((x) => x.id === open) ?? null;
  const crops = ["All crops", "Chilli", "Rabi paddy", "Bengal gram", "Rabi maize"];

  const stockOf = (x: District) => x.stock + (extra[x.id] ?? 0);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented size="sm" options={crops} value={crop} onChange={setCrop} />
        <label className="flex items-center gap-3 text-[12.5px] text-d-mute">
          Week of <b className="font-mono text-d-ink">{WEEKS[week]}</b>
          <input type="range" min={0} max={5} value={week} onChange={(e) => setWeek(Number(e.target.value))} className="w-40 accent-[var(--d-accent)]" aria-label="Week" />
        </label>
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_260px]">
        <div className="desk-dots rounded-[16px] border border-d-line p-3">
          <div className="grid grid-cols-5 gap-2.5" style={{ gridTemplateRows: "repeat(5, minmax(108px, auto))" }}>
            {DISTRICTS.map((x) => {
              const need = needAhead(x, week);
              const cover = stockOf(x) / need;
              const tone = coverTone(cover);
              const stage = stageAt(x, week);
              const dim = crop !== "All crops" && !x.crop.includes(crop.replace("Rabi ", ""));
              return (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => setOpen(x.id)}
                  className="desk-rise group relative flex flex-col justify-between overflow-hidden rounded-[12px] border bg-d-panel p-2.5 text-left transition-all hover:-translate-y-0.5 hover:shadow-md"
                  style={{ gridColumn: x.col + 1, gridRow: x.row + 1, borderColor: `var(--d-${tone})`, opacity: dim ? 0.3 : 1 }}
                >
                  <span className="absolute inset-x-0 bottom-0 transition-all" style={{ height: `${Math.min(100, cover * 100)}%`, background: `color-mix(in oklab, var(--d-${tone}) 13%, transparent)` }} />
                  <span className="relative flex items-start justify-between gap-1">
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-semibold leading-tight">{x.name}</span>
                      <span className="block truncate text-[11px] text-d-mute">{x.crop}</span>
                    </span>
                    <span className="font-mono text-[10px] text-d-mute">{x.state}</span>
                  </span>
                  <span className="relative mt-2 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ background: STAGE_TINT[stage] }} />
                    <span className="text-[11px] font-medium">{stage}</span>
                  </span>
                  <span className="relative mt-1 flex items-baseline justify-between">
                    <span className="tnum font-mono text-[17px] font-semibold" style={{ color: `var(--d-${tone})` }}>
                      {Math.round(cover * 100)}%
                    </span>
                    <span className="font-mono text-[10.5px] text-d-mute">{need.toLocaleString("en-IN")} need</span>
                  </span>
                  {meetings.has(x.id) && <span className="absolute right-1.5 top-6 rounded-full bg-d-accent px-1.5 text-[9.5px] font-semibold text-d-accent-ink">meeting</span>}
                </button>
              );
            })}
            <div className="flex flex-col justify-center rounded-[12px] border border-dashed border-d-line p-3 text-[11.5px] text-d-mute" style={{ gridColumn: "3 / span 3", gridRow: 4 }}>
              <span className="font-medium text-d-ink">Bay of Bengal coast →</span>
              Tiles sit roughly where the districts do. Fill height shows cover.
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-[12px] font-medium text-d-mute">Crop stage</p>
            <ul className="space-y-1.5 text-[12.5px]">
              {STAGES.map((s) => (
                <li key={s} className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: STAGE_TINT[s] }} /> {s}
                  <span className="ml-auto font-mono text-d-mute">{DISTRICTS.filter((x) => stageAt(x, week) === s).length}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 text-[12px] font-medium text-d-mute">Biggest gaps, week of {WEEKS[week]}</p>
            <ul className="space-y-2">
              {[...DISTRICTS]
                .map((x) => ({ x, gap: needAhead(x, week) - stockOf(x) }))
                .filter((g) => g.gap > 0)
                .sort((a, b) => b.gap - a.gap)
                .slice(0, 4)
                .map(({ x, gap }) => (
                  <li key={x.id}>
                    <button type="button" onClick={() => setOpen(x.id)} className="w-full rounded-[10px] border border-d-line p-2.5 text-left hover:bg-d-sunk">
                      <p className="flex justify-between text-[13px] font-semibold">
                        {x.name} <span className="font-mono text-d-late">−{gap.toLocaleString("en-IN")}</span>
                      </p>
                      <p className="truncate text-[11.5px] text-d-mute">{x.product} · {x.pest}</p>
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>
      <Sheet
        open={!!d}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={d ? `${d.state} · field officer ${d.officer}` : ""}
        title={d ? `${d.name} · ${d.crop}` : ""}
        sub={d ? `${stageAt(d, week)} in the week of ${WEEKS[week]} · ${d.pest}` : ""}
        footer={
          d && (
            <>
              <Btn
                icon={MessageCircle}
                onClick={() => {
                  toast.success(`Advisory sent to ${d.dealers} dealers`, { description: `${d.product} dose, stock date and cash discount, on WhatsApp` });
                  desk.log(`${d.name}: ${d.product} advisory sent to ${d.dealers} dealers`);
                }}
              >
                Message dealers
              </Btn>
              <Btn
                icon={CalendarDays}
                onClick={() => {
                  setMeetings((s) => new Set(s).add(d.id));
                  toast.success("Farmer meeting booked", { description: `${d.officer} · ${d.crop} · Saturday 4 PM` });
                  desk.log(`Farmer meeting booked in ${d.name} for ${d.officer}`, "info");
                }}
              >
                Book meeting
              </Btn>
              <Btn
                variant="solid"
                icon={ArrowRightLeft}
                disabled={needAhead(d, week) <= stockOf(d)}
                onClick={() => {
                  const gap = needAhead(d, week) - stockOf(d);
                  const move = Math.min(gap, 600);
                  setExtra((cur) => ({ ...cur, [d.id]: (cur[d.id] ?? 0) + move }));
                  toast.success(`${move} cases on the way to ${d.name}`, { description: `${d.product} from the ${d.col === 0 ? "Kurnool" : "Guntur"} depot · e-way bill drafted` });
                  desk.log(`Transfer: ${move} cases ${d.product} to ${d.name}`, "ok");
                }}
              >
                Transfer stock
              </Btn>
            </>
          )
        }
      >
        {d && (
          <div className="space-y-5">
            <KV
              items={[
                { k: "Main product now", v: d.product },
                { k: "Dealers", v: d.dealers },
                { k: "Stock with dealers", v: `${stockOf(d).toLocaleString("en-IN")} cases` },
                { k: "Need, next 3 weeks", v: `${needAhead(d, week).toLocaleString("en-IN")} cases` },
              ]}
            />
            <div>
              <p className="mb-1.5 flex justify-between text-[12px] text-d-mute">
                Cover <span className="font-mono">{Math.round((stockOf(d) / needAhead(d, week)) * 100)}%</span>
              </p>
              <Meter value={Math.min(stockOf(d), needAhead(d, week))} max={needAhead(d, week)} tone={coverTone(stockOf(d) / needAhead(d, week))} height={8} />
            </div>
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Spray need by week (cases)</p>
              <Bars height={130} data={d.need.map((n, i) => ({ label: WEEKS[i], value: n, tone: i >= week && i < week + 3 ? "accent" : "neutral" }))} />
            </div>
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Top dealers</p>
              <ul className="space-y-1.5">
                {dealersOf(d).map((x) => (
                  <li key={x.name} className="flex items-center justify-between gap-3 rounded-[10px] border border-d-line px-3 py-2 text-[13px]">
                    <span className="min-w-0 truncate font-medium">{x.name}</span>
                    <span className="shrink-0 font-mono text-[11.5px] text-d-mute">{x.stock} in stock · {x.orders} on order</span>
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

/* ---------------- 02 Dealer orders ---------------- */

function OrdersModule({ orders, setOrders }: { orders: Order[]; setOrders: React.Dispatch<React.SetStateAction<Order[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<Order | null>(null);
  const next: Partial<Record<Order["status"], Order["status"]>> = { Ready: "Loading", Loading: "In transit", "In transit": "Delivered", "Credit hold": "Ready" };
  const move = (o: Order) => {
    const to = next[o.status];
    if (!to) return;
    setOrders((cur) => cur.map((x) => (x.no === o.no ? { ...x, status: to } : x)));
    toast.success(`${o.no} → ${to}`, { description: to === "In transit" ? "E-way bill generated, dealer told on WhatsApp" : o.dealer });
    desk.log(`${o.no} moved to ${to}`, to === "Delivered" ? "ok" : "info");
    setOpen(null);
  };
  const open$ = orders.filter((o) => o.status !== "Delivered");
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Open orders" value={open$.length} hint={`${open$.reduce((a, o) => a + o.cases, 0).toLocaleString("en-IN")} cases`} icon={ClipboardList} />
        <Stat label="On credit hold" value={orders.filter((o) => o.status === "Credit hold").length} hint="Waiting on Ramana" icon={AlertTriangle} tone="late" />
        <Stat label="Trucks out today" value="4" hint="2 Guntur, 1 Kurnool, 1 transfer" icon={Truck} tone="ok" />
        <Stat label="Orders via WhatsApp" value="46%" delta="+8 pts" hint="this season" icon={MessageCircle} trend={[28, 31, 35, 38, 41, 44, 46]} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <Panel title="Dealer orders" sub="Click an order to move it along">
          <DataTable
            rows={orders}
            rowKey={(o) => o.no}
            search={(o) => `${o.no} ${o.dealer} ${o.product} ${o.district}`}
            searchPlaceholder="Search order, dealer or product"
            filter={{ get: (o) => o.status, options: ["Credit hold", "Ready", "Loading", "In transit", "Delivered"] }}
            onRow={setOpen}
            bulk={[{ label: "Send dispatch update", run: (k) => { toast.success(`Update sent to ${k.length} dealers`); desk.log(`Dispatch update sent for ${k.length} orders`); } }]}
            columns={[
              { key: "no", label: "Order", render: (o) => <span className="font-mono text-[12.5px] font-medium">{o.no}</span>, sort: (o) => o.no },
              { key: "dealer", label: "Dealer", render: (o) => <span className="font-medium">{o.dealer}</span>, sort: (o) => o.dealer },
              { key: "product", label: "Product", render: (o) => <span className="text-d-mute">{o.product}</span>, wide: true },
              { key: "cases", label: "Cases", align: "right", render: (o) => <span className="tnum font-mono">{o.cases}</span>, sort: (o) => o.cases },
              { key: "value", label: "Value", align: "right", render: (o) => <span className="tnum font-mono">{inr(o.value, { compact: true })}</span>, sort: (o) => o.value },
              { key: "status", label: "Status", render: (o) => <Pill tone={ORDER_TONE[o.status]}>{o.status}</Pill> },
            ]}
          />
        </Panel>
        <Panel title="Open value by district" sub="Not yet delivered">
          <HBars
            format={(v) => inr(v, { compact: true })}
            data={Object.entries(open$.reduce<Record<string, number>>((acc, o) => ({ ...acc, [o.district]: (acc[o.district] ?? 0) + o.value }), {}))
              .sort((a, b) => b[1] - a[1])
              .map(([label, value]) => ({ label, value }))}
          />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.no} · via ${open.via}` : ""}
        title={open?.dealer ?? ""}
        sub={open ? `${open.cases} cases ${open.product} · ${open.district}` : ""}
        footer={
          open && (
            <>
              <Btn icon={MessageCircle} onClick={() => { toast.success("Status sent on WhatsApp", { description: open.dealer }); desk.log(`Status sent to ${open.dealer}`); }}>
                Tell dealer
              </Btn>
              {next[open.status] && (
                <Btn variant="solid" icon={Truck} onClick={() => move(open)}>
                  Move to {next[open.status]}
                </Btn>
              )}
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Value", v: inr(open.value) }, { k: "Placed", v: open.placed }, { k: "Status", v: <Pill tone={ORDER_TONE[open.status]}>{open.status}</Pill> }, { k: "Rate per case", v: inr(open.value / open.cases) }]} />
            {(() => {
              const a = ACCOUNTS.find((x) => x.dealer === open.dealer);
              return a ? (
                <div className="rounded-[12px] border border-d-line p-3">
                  <p className="mb-2 text-[12px] font-medium text-d-mute">Dealer credit</p>
                  <Meter value={Math.min(a.due, a.limit)} max={a.limit} tone={a.due > a.limit ? "late" : a.due / a.limit > 0.85 ? "warn" : "ok"} />
                  <p className="mt-2 text-[12.5px]">
                    {inr(a.due, { compact: true })} due of {inr(a.limit, { compact: true })} limit · {a.days} days{a.promise ? ` · ${a.promise}` : ""}
                  </p>
                </div>
              ) : null;
            })()}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- 03 Credit & returns ---------------- */

function CreditModule() {
  const desk = useDesk();
  const [held, setHeld] = React.useState<Set<string>>(new Set(ACCOUNTS.filter((a) => a.due > a.limit).map((a) => a.dealer)));
  const [open, setOpen] = React.useState<Account | null>(null);
  const [view, setView] = React.useState<"Dues" | "Returns">("Dues");
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Dealer dues" value="₹6.2 Cr" delta="+4%" deltaGood={false} hint="vs last week" icon={IndianRupee} tone="warn" trend={[5.4, 5.6, 5.7, 5.9, 6.0, 6.1, 6.2]} />
        <Stat label="Over 90 days" value="₹1.1 Cr" hint="mostly chilli dealers" icon={AlertTriangle} tone="late" />
        <Stat label="PDCs in hand" value="₹38.4 L" hint="14 cheques, next on 26 Dec" icon={ClipboardList} tone="ok" />
        <Stat label="Season returns expected" value="₹42 L" hint="near-expiry and unsold" icon={Undo2} />
      </div>
      <Panel title="Ageing, all dealers" sub="From Tally. Field officers get their list at 5 PM.">
        <AgingBar
          format={(v) => `₹${v} L`}
          buckets={[
            { label: "0-30 days", value: 240, tone: "ok" },
            { label: "31-60 days", value: 160, tone: "info" },
            { label: "61-90 days", value: 110, tone: "warn" },
            { label: "90+ days", value: 110, tone: "late" },
          ]}
        />
      </Panel>
      <Panel title="Top dealer accounts" sub="Click a dealer for the ledger and a reminder" action={<Segmented size="sm" options={["Dues", "Returns"] as const} value={view} onChange={setView} />}>
        {view === "Dues" ? (
          <DataTable
            rows={ACCOUNTS}
            rowKey={(a) => a.dealer}
            onRow={setOpen}
            search={(a) => `${a.dealer} ${a.district}`}
            searchPlaceholder="Search dealer"
            columns={[
              { key: "dealer", label: "Dealer", render: (a) => <span className="font-medium">{a.dealer}</span>, sort: (a) => a.dealer },
              { key: "district", label: "District", render: (a) => <span className="text-d-mute">{a.district}</span>, wide: true },
              { key: "use", label: "Limit used", render: (a) => <div className="flex min-w-[130px] items-center gap-2"><Meter value={Math.min(a.due, a.limit)} max={a.limit} tone={a.due > a.limit ? "late" : a.due / a.limit > 0.85 ? "warn" : "ok"} /><span className="font-mono text-[11px] text-d-mute">{Math.round((a.due / a.limit) * 100)}%</span></div>, sort: (a) => a.due / a.limit },
              { key: "due", label: "Due", align: "right", render: (a) => <span className="tnum font-mono">{inr(a.due, { compact: true })}</span>, sort: (a) => a.due },
              { key: "days", label: "Days", align: "right", render: (a) => <span className="tnum font-mono" style={{ color: a.days > 90 ? "var(--d-late)" : a.days > 60 ? "var(--d-warn)" : undefined }}>{a.days}</span>, sort: (a) => a.days },
              {
                key: "hold",
                label: "",
                align: "right",
                render: (a) => (
                  <Btn
                    size="sm"
                    variant={held.has(a.dealer) ? "danger" : "ghost"}
                    onClick={(e) => {
                      e.stopPropagation();
                      const on = !held.has(a.dealer);
                      setHeld((s) => {
                        const n = new Set(s);
                        if (on) n.add(a.dealer);
                        else n.delete(a.dealer);
                        return n;
                      });
                      toast(on ? "New orders on hold" : "Hold lifted", { description: a.dealer });
                      desk.log(`${on ? "Hold placed on" : "Hold lifted for"} ${a.dealer}`, on ? "late" : "ok");
                    }}
                  >
                    {held.has(a.dealer) ? "On hold" : "Hold"}
                  </Btn>
                ),
              },
            ]}
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            <HBars format={(v) => inr(v, { compact: true })} data={ACCOUNTS.filter((a) => a.returns > 0).sort((a, b) => b.returns - a.returns).map((a) => ({ label: a.dealer.split(",")[0], value: a.returns, sub: a.district, tone: a.returns > 50000 ? "warn" : "accent" }))} />
            <div className="rounded-[12px] border border-d-line p-4 text-[13px] leading-relaxed">
              <p className="font-semibold">Season-end returns rule</p>
              <p className="mt-1 text-d-mute">Sealed stock with more than 9 months of shelf life comes back at full credit. Under 9 months, 50%. Expired stock is not accepted. Scheme Calculator flagged 6 returns past the window.</p>
              <Btn
                size="sm"
                variant="soft"
                className="mt-3"
                onClick={() => {
                  toast.success("Credit notes drafted in Tally", { description: "6 dealers · ₹2.42 L net of short-expiry cuts" });
                  desk.log("Return credit notes drafted for 6 dealers", "info");
                }}
              >
                Draft credit notes
              </Btn>
            </div>
          </div>
        )}
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open?.district}
        title={open?.dealer ?? ""}
        sub={open ? `${inr(open.due)} due · ${open.days} days · limit ${inr(open.limit, { compact: true })}` : ""}
        footer={
          open && (
            <Btn
              variant="solid"
              icon={MessageCircle}
              onClick={() => {
                toast.success("Reminder sent on WhatsApp", { description: `${open.dealer} · copy to field officer` });
                desk.log(`Dues reminder sent to ${open.dealer}`);
                setOpen(null);
              }}
            >
              Send reminder
            </Btn>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <div className="rounded-[14px] bg-[#e7f6e9] p-4 text-[13.5px] leading-relaxed text-[#1d3b22]">
              Namaskaram, a reminder from Krishna Crop Sciences. {inr(open.due)} is due on your account, the oldest bill {open.days} days old. {open.returns ? `Your season return of ${inr(open.returns)} will be adjusted once received at the depot. ` : ""}UPI and bank details below. — Padmavathi, Accounts
            </div>
            <KV items={[{ k: "Limit", v: inr(open.limit) }, { k: "Pending returns", v: open.returns ? inr(open.returns) : "None" }, { k: "Promise", v: open.promise ?? "None" }, { k: "Orders", v: held.has(open.dealer) ? "On hold" : "Open" }]} />
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- 04 Field officers ---------------- */

function FieldModule() {
  const desk = useDesk();
  const [demos, setDemos] = React.useState(DEMOS);
  const visits = useDrift(43, 1, 4000);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Dealer visits today" value={Math.round(visits)} hint="target 60 across 18 officers" icon={Warehouse} trend={[8, 15, 22, 29, 35, 40, visits]} />
        <Stat label="Farmer meetings this week" value={demos.filter((d) => !d.done).length + 6} delta="+3" icon={Users} tone="ok" />
        <Stat label="Pest alerts open" value="3" hint="thrips ×2, armyworm ×1" icon={Bug} tone="warn" />
        <Stat label="Orders from field" value="₹1.9 Cr" hint="this season" icon={ClipboardList} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Panel title="Visits by officer, this week" sub="Hover a cell. Suresh is on leave from Thursday.">
          <HeatGrid rows={OFFICERS} cols={DAYS} values={VISITS} onCell={(r, c) => toast(`${OFFICERS[r]} · ${DAYS[c]}`, { description: `${VISITS[r][c]} dealer visits logged` })} />
        </Panel>
        <Panel title="Farmer meetings and demo plots" sub="Tick when done. Photos go to the dealer group.">
          <ul className="space-y-2">
            {demos.map((d) => (
              <li key={d.id} className="flex items-center gap-3 rounded-[12px] border border-d-line p-3">
                <Sprout className="h-4 w-4 shrink-0" style={{ color: d.done ? "var(--d-ok)" : "var(--d-accent)" }} />
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-[13.5px] font-semibold ${d.done ? "text-d-mute line-through" : ""}`}>
                    {d.village}, {d.district}
                  </p>
                  <p className="truncate text-[12px] text-d-mute">
                    {d.crop} · {d.product} · {d.farmers} farmers · {d.officer}
                  </p>
                </div>
                <span className="font-mono text-[11.5px] text-d-mute">{d.when}</span>
                {!d.done && (
                  <Btn
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      setDemos((cur) => cur.map((x) => (x.id === d.id ? { ...x, done: true, when: "Done" } : x)));
                      toast.success(`${d.village} meeting done`, { description: `${d.farmers} farmers · photos shared with dealers` });
                      desk.log(`Farmer meeting done at ${d.village}`, "ok");
                    }}
                  >
                    Done
                  </Btn>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
