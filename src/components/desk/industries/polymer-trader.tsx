"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  BookOpen,
  Boxes,
  CalendarDays,
  Container,
  FlaskRound,
  IndianRupee,
  MessageCircle,
  PackageCheck,
  Plug,
  ShieldAlert,
  Timer,
  TrendingDown,
  TrendingUp,
  Truck,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Bars, HBars } from "../charts";
import { AgingBar, ApprovalQueue, DataTable, Gantt, type GanttRow } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, Field, inputClass, inr, KV, Meter, Modal, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Shubham Polymers, Ahmedabad. Fictional plastics raw material
   trader. Rates are ₹ per kg ex-godown, before 18% GST. Stock in MT.
   Arrivals: day 0 = today (18 Dec).
   ============================================================ */

type Grade = { id: string; name: string; use: string; family: "PP" | "PE" | "PVC" | "Engineering"; rate: number; yday: number; week: number[]; stock: number; arriving: number; booked: number; landed: number };

const seedGrades: Grade[] = [
  { id: "PP-RF", name: "PP raffia", use: "Woven sacks, tapes", family: "PP", rate: 104.5, yday: 105.5, week: [107.0, 106.5, 106.5, 106.0, 105.5, 105.5, 104.5], stock: 86, arriving: 40, booked: 98, landed: 101.2 },
  { id: "PP-IM", name: "PP injection (homo)", use: "Buckets, crates, caps", family: "PP", rate: 106.0, yday: 106.5, week: [107.5, 107.5, 107.0, 107.0, 106.5, 106.5, 106.0], stock: 64, arriving: 20, booked: 52, landed: 102.8 },
  { id: "PP-CP", name: "PP copolymer", use: "Battery boxes, auto parts", family: "PP", rate: 111.5, yday: 111.5, week: [111.0, 111.0, 111.5, 111.5, 111.5, 111.5, 111.5], stock: 22, arriving: 0, booked: 14, landed: 107.4 },
  { id: "HD-BM", name: "HDPE blow moulding", use: "Jerry cans, oil bottles", family: "PE", rate: 108.2, yday: 107.4, week: [106.0, 106.4, 106.8, 107.0, 107.4, 107.4, 108.2], stock: 48, arriving: 25, booked: 66, landed: 104.1 },
  { id: "HD-FM", name: "HDPE film", use: "Carry bags, liners", family: "PE", rate: 106.8, yday: 106.8, week: [107.2, 107.2, 107.0, 106.8, 106.8, 106.8, 106.8], stock: 54, arriving: 0, booked: 31, landed: 103.0 },
  { id: "LL-FM", name: "LLDPE film", use: "Stretch film, milk pouches", family: "PE", rate: 101.5, yday: 100.8, week: [99.8, 100.0, 100.2, 100.5, 100.8, 100.8, 101.5], stock: 72, arriving: 50, booked: 88, landed: 97.6 },
  { id: "LD-GP", name: "LDPE general", use: "Lamination, shrink film", family: "PE", rate: 118.0, yday: 118.0, week: [117.0, 117.5, 117.5, 118.0, 118.0, 118.0, 118.0], stock: 18, arriving: 0, booked: 9, landed: 114.2 },
  { id: "PVC-67", name: "PVC resin K67", use: "Pipes, profiles", family: "PVC", rate: 78.4, yday: 79.6, week: [82.0, 81.4, 80.8, 80.2, 79.6, 79.6, 78.4], stock: 120, arriving: 60, booked: 74, landed: 76.9 },
  { id: "ABS-GP", name: "ABS general purpose", use: "Appliance housings", family: "Engineering", rate: 162.0, yday: 161.0, week: [158.0, 159.0, 159.5, 160.0, 161.0, 161.0, 162.0], stock: 12, arriving: 8, booked: 10, landed: 155.8 },
];

type Lot = { id: string; grade: string; mt: number; source: string; via: string; from: number; to: number; status: "At sea" | "At port" | "On road" | "In godown"; godown: string };
const lots: Lot[] = [
  { id: "SP-L-882", grade: "PP-RF", mt: 40, source: "Import, Saudi", via: "Mundra", from: -6, to: 2, status: "At port", godown: "Changodar" },
  { id: "SP-L-884", grade: "LL-FM", mt: 50, source: "Import, Singapore", via: "Mundra", from: -10, to: 5, status: "At sea", godown: "Changodar" },
  { id: "SP-L-885", grade: "PVC-67", mt: 60, source: "Domestic, Dahej", via: "Road", from: -1, to: 0, status: "On road", godown: "Aslali" },
  { id: "SP-L-886", grade: "HD-BM", mt: 25, source: "Domestic, Vadodara", via: "Road", from: 0, to: 1, status: "On road", godown: "Changodar" },
  { id: "SP-L-887", grade: "PP-IM", mt: 20, source: "Domestic, Jamnagar", via: "Road", from: 1, to: 3, status: "On road", godown: "Changodar" },
  { id: "SP-L-888", grade: "ABS-GP", mt: 8, source: "Import, Korea", via: "Nhava Sheva", from: -14, to: 8, status: "At sea", godown: "Aslali" },
];

type Booking = { id: string; buyer: string; town: string; grade: string; mt: number; rate: number; lift: string; status: "Booked" | "Part lifted" | "Delivered" };
const seedBookings: Booking[] = [
  { id: "BK-3301", buyer: "Navkar Woven Sacks", town: "Ahmedabad", grade: "PP-RF", mt: 36, rate: 105.0, lift: "Today", status: "Part lifted" },
  { id: "BK-3304", buyer: "Rajhans Plast", town: "Rajkot", grade: "PP-IM", mt: 18, rate: 106.5, lift: "Tomorrow", status: "Booked" },
  { id: "BK-3306", buyer: "Umiya Containers", town: "Sanand", grade: "HD-BM", mt: 24, rate: 107.4, lift: "20 Dec", status: "Booked" },
  { id: "BK-3307", buyer: "Siddhivinayak Pipes", town: "Mehsana", grade: "PVC-67", mt: 50, rate: 79.6, lift: "21 Dec", status: "Booked" },
  { id: "BK-3309", buyer: "Gokul Packaging", town: "Daman", grade: "LL-FM", mt: 40, rate: 100.8, lift: "After SP-L-884", status: "Booked" },
  { id: "BK-3310", buyer: "Shreeji Polyfilms", town: "Vatva", grade: "HD-FM", mt: 16, rate: 106.8, lift: "Today", status: "Booked" },
  { id: "BK-3311", buyer: "Mahavir Plastic Industries", town: "Odhav", grade: "PP-RF", mt: 30, rate: 104.5, lift: "22 Dec", status: "Booked" },
  { id: "BK-3312", buyer: "Ambica Appliances", town: "Vapi", grade: "ABS-GP", mt: 6, rate: 161.0, lift: "After SP-L-888", status: "Booked" },
  { id: "BK-3296", buyer: "Rajhans Plast", town: "Rajkot", grade: "PP-IM", mt: 20, rate: 107.0, lift: "16 Dec", status: "Delivered" },
];

type Buyer = { name: string; town: string; limit: number; due: number; days: number; terms: number };
const buyers: Buyer[] = [
  { name: "Navkar Woven Sacks", town: "Ahmedabad", limit: 6000000, due: 5420000, days: 28, terms: 30 },
  { name: "Siddhivinayak Pipes", town: "Mehsana", limit: 5000000, due: 5860000, days: 46, terms: 30 },
  { name: "Rajhans Plast", town: "Rajkot", limit: 3500000, due: 2140000, days: 19, terms: 30 },
  { name: "Gokul Packaging", town: "Daman", limit: 4000000, due: 3720000, days: 38, terms: 45 },
  { name: "Umiya Containers", town: "Sanand", limit: 3000000, due: 1880000, days: 22, terms: 30 },
  { name: "Shreeji Polyfilms", town: "Vatva", limit: 2500000, due: 2960000, days: 64, terms: 30 },
  { name: "Mahavir Plastic Industries", town: "Odhav", limit: 2500000, due: 1460000, days: 15, terms: 21 },
  { name: "Ambica Appliances", town: "Vapi", limit: 2000000, due: 1140000, days: 33, terms: 45 },
  { name: "Krishna Moulders", town: "Kathwada", limit: 1500000, due: 1420000, days: 92, terms: 30 },
];

const team: TeamMember[] = [
  { name: "Shubham Shah", role: "Owner", status: "Busy", load: 90, focus: "PVC falling, LLDPE firming; Siddhivinayak over limit", tasks: [{ title: "Fix today's rate board", due: "10:00", done: true }, { title: "Siddhivinayak credit call", due: "12:30" }, { title: "Decide on 100 MT PVC import", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2006" },
  { name: "Nirali Shah", role: "Bookings & buyers", status: "Busy", load: 82, focus: "Gokul LLDPE booking against SP-L-884", tasks: [{ title: "Confirm Gokul lift date", due: "1:00" }, { title: "Rate list to 64 buyers", due: "10:30", done: true }], week: [1, 1, 1, 1, 1, 0], since: "2015" },
  { name: "Hitesh Patel", role: "Imports & CHA", status: "In field", load: 70, focus: "Mundra: SP-L-882 customs, BOE filed", tasks: [{ title: "Duty payment SP-L-882", due: "today" }, { title: "Container release", due: "Sat" }], week: [1, 1, 1, 1, 1, 1], since: "2013" },
  { name: "Mehul Desai", role: "Godown, Changodar", status: "On floor", load: 76, focus: "2 trucks out, PVC lot arriving", tasks: [{ title: "Unload SP-L-885 at Aslali", due: "3:00" }, { title: "Load Navkar 12 MT", due: "12:00" }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Kinjal Trivedi", role: "Accounts & credit", status: "On floor", load: 74, focus: "Krishna Moulders 92 days", tasks: [{ title: "Post-dated cheques due this week", due: "today" }, { title: "GSTR-2B match", due: "Fri" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
];

const agents: WorkforceAgent[] = [
  { name: "Rate Reader", role: "Reads producer price circulars and market chatter into the rate board", icon: TrendingUp, status: "Running", runsToday: 9, hoursSaved: 3.5, accuracy: 92, last: "18 min ago", skills: ["Producer circulars", "Import offers", "WhatsApp market groups"], schedule: "8 AM and every 2 h", log: ["PVC producers cut ₹1.2/kg", "LLDPE import offer up $15/t", "Board updated for 9 grades"] },
  { name: "Booking Clerk", role: "Turns buyer WhatsApp bookings into booking slips against stock or arrivals", icon: BookOpen, status: "Needs you", runsToday: 14, hoursSaved: 5, accuracy: 94, last: "just now", skills: ["WhatsApp", "Stock + arrivals", "Rates"], schedule: "On every message", inbox: [{ title: "PP raffia is overbooked by 12 MT until SP-L-882 clears", detail: "98 MT booked, 86 MT in godown, 40 MT at Mundra. Move Mahavir's 30 MT to 22 Dec?" }], log: ["Booked 16 MT HDPE film for Shreeji", "Linked Gokul 40 MT to SP-L-884", "Sent 64 buyers today's rates"] },
  { name: "Port Tracker", role: "Follows containers from vessel to godown", icon: Container, status: "Running", runsToday: 6, hoursSaved: 2.5, accuracy: 90, last: "1 h ago", skills: ["Vessel ETA", "BOE", "CFS"], schedule: "Every 4 h", log: ["SP-L-882 BOE filed at Mundra", "SP-L-884 vessel ETA 21 Dec", "SP-L-888 delayed 2 days at Busan"] },
  { name: "Credit Guard", role: "Checks every booking against buyer limits and cheque history", icon: ShieldAlert, status: "Needs you", runsToday: 11, hoursSaved: 3, accuracy: 91, last: "25 min ago", skills: ["Tally", "PDCs", "Limits"], schedule: "On every booking", inbox: [{ title: "Siddhivinayak Pipes ₹8.6 L over limit", detail: "50 MT PVC booked for 21 Dec. Ask for ₹15 L before release." }], log: ["Shreeji Polyfilms at 64 days", "Krishna Moulders held", "Navkar PDC ₹12 L cleared"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Sales, purchase, GST and buyer ledgers.", synced: "7 min ago", records: "16,920 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Rate list, bookings and delivery photos.", synced: "just now", records: "4,410 chats", mark: "W", color: "#1f9d55" },
  { name: "ICEGATE", category: "Imports", status: "Connected", detail: "Bill of entry and duty status for import lots.", synced: "1 h ago", records: "6 BOEs", mark: "IG", color: "#0f766e" },
  { name: "Gmail", category: "Messaging", status: "Connected", detail: "Producer price circulars and import offers.", synced: "20 min ago", records: "1,260 threads", mark: "G", color: "#ea4335" },
  { name: "Bank statements", category: "Accounts", status: "Syncing", detail: "RTGS and PDC clearance matched to buyers.", synced: "35 min ago", records: "142 this month", mark: "₹", color: "#e11d48" },
  { name: "Shipping line portal", category: "Imports", status: "Available", detail: "Vessel ETAs and container tracking.", synced: "—", records: "—", mark: "SL", color: "#3a5a8c" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "polymer-trader",
  company: "Shubham Polymers",
  brand: "Shubham",
  city: "Ahmedabad",
  state: "GJ",
  icon: FlaskRound,
  tagline: "9 polymer grades · 2 godowns · 64 processor buyers · 3,200 MT a year",
  owner: { name: "Shubham Shah", first: "Shubham", initials: "SS", role: "Proprietor" },
  theme: {
    variant: "ledger",
    paper: "#f6f3ec",
    panel: "#fbf8f2",
    sunk: "#eee8dc",
    ink: "#1d2423",
    mute: "#666b65",
    line: "#ddd4c3",
    accent: "#0f766e",
    accentInk: "#ffffff",
    soft: "#dceee9",
    ok: "#2f7d4f",
    warn: "#b7791f",
    late: "#e11d48",
    info: "#3a5a8c",
    heading: "serif",
  },
  pulse: [
    { label: "Godown stock", value: "496 MT", delta: "-22", good: false, trend: [540, 532, 526, 518, 510, 504, 496], module: "board" },
    { label: "Booked today", value: "86 MT", delta: "+18%", trend: [44, 52, 61, 58, 70, 73, 86], tone: "ok", module: "bookings" },
    { label: "Buyer dues", value: "₹2.6 Cr", delta: "+₹14 L", good: false, trend: [2.3, 2.35, 2.4, 2.46, 2.5, 2.54, 2.6], tone: "warn", module: "credit" },
    { label: "Arriving this week", value: "203 MT", trend: [80, 120, 160, 180, 190, 203], tone: "info", module: "arrivals" },
  ],
  agenda: [
    { at: 9.5, title: "Rate board fixed", detail: "PVC −₹1.2, LLDPE +₹0.7", tone: "accent", module: "board" },
    { at: 10.5, title: "Rate list to buyers", detail: "64 processors", count: 64, tone: "info", module: "board" },
    { at: 12.5, title: "Siddhivinayak credit call", detail: "₹8.6 L over limit", tone: "late", module: "credit" },
    { at: 14, title: "SP-L-882 duty", detail: "PP raffia at Mundra", tone: "warn", module: "arrivals" },
    { at: 16, title: "PVC import decision", detail: "100 MT offer at ₹74.8 landed", tone: "accent", module: "board" },
    { at: 18, title: "Day book close", detail: "Bookings, lifts, cheques", tone: "neutral", module: "bookings" },
  ],
  activity: [
    { time: "11:50 AM", text: "Shreeji Polyfilms booked 16 MT HDPE film at ₹106.8", tone: "ok" },
    { time: "11:20 AM", text: "Booking Clerk: PP raffia overbooked by 12 MT until SP-L-882 clears", tone: "warn" },
    { time: "10:40 AM", text: "Rate list sent to 64 buyers", tone: "info" },
    { time: "10:05 AM", text: "Navkar Woven Sacks PDC ₹12 L cleared", tone: "ok" },
    { time: "9:30 AM", text: "Producers cut PVC K67 by ₹1.2/kg", tone: "late" },
    { time: "9:00 AM", text: "Port Tracker: SP-L-888 delayed 2 days at Busan", tone: "warn" },
  ],
  asks: [
    { q: "What moved on the board today?", a: "Four grades moved:\n• PVC K67 down ₹1.2 to ₹78.4/kg, its fifth cut in a week (−₹3.6 since Friday)\n• HDPE blow up ₹0.8 to ₹108.2\n• LLDPE film up ₹0.7 to ₹101.5, import offers firming\n• PP raffia down ₹1.0 to ₹104.5\n\nPVC is the one to watch: you hold 120 MT and 60 MT more lands today, while 74 MT is booked.", sources: ["Rate & booking board", "Producer circulars"] },
    { q: "Which grade is overbooked?", a: "Three, until arrivals land:\n• PP raffia: 98 MT booked, 86 MT in godown. SP-L-882 (40 MT) is at Mundra with duty due today, so the gap closes by 20 Dec.\n• HDPE blow: 66 MT booked, 48 MT in godown, 25 MT arriving tomorrow from Vadodara.\n\n• LLDPE film: 88 MT booked, 72 MT in godown. SP-L-884 (50 MT) is at sea and reaches Changodar about 23 Dec; Gokul's 40 MT is already tied to it.", sources: ["Rate & booking board", "Arrivals"] },
    { q: "Should I take the PVC import at ₹74.8?", a: "Not yet. You already hold 120 MT plus 60 MT arriving today against 74 MT booked, so 106 MT is unsold. At today's ₹78.4 that's a margin of ₹1.5/kg on your current stock, and producers have cut 5 times this week.\n\nWait for the next circular on Monday. If it's another cut, book 50 MT, not 100.", sources: ["Rate board", "Import offers"] },
    { q: "Who owes us the most?", a: "Total buyer dues are ₹2.6 Cr. Over limit:\n• Siddhivinayak Pipes ₹58.6 L on ₹50 L, 46 days\n• Shreeji Polyfilms ₹29.6 L on ₹25 L, 64 days\n\nKrishna Moulders is at 92 days with ₹14.2 L and is on hold.", sources: ["Tally", "Credit Guard"] },
    { q: "Draft today's rate message", a: "Draft (not sent):\n\n“Shubham Polymers, Ahmedabad — today's rates ₹/kg + GST, ex-Changodar:\nPP raffia 104.5 · PP injection 106.0 · HDPE blow 108.2 · HDPE film 106.8\nLLDPE film 101.5 · LDPE 118.0 · PVC K67 78.4 · ABS 162.0\nBook on WhatsApp. Delivery same day within Ahmedabad.”", sources: ["Rate board"] },
  ],
  run: {
    label: "Runs at 8 AM and every 2 hours. You can also run it now.",
    title: "Rate Reader",
    steps: [
      { text: "Read 4 producer circulars and 2 import offers", result: "PVC −₹1.2, LLDPE import +$15/t" },
      { text: "Check market groups for dealer rates", result: "PP raffia selling ₹104–105" },
      { text: "Update the board against landed cost", result: "Margins ₹1.5–6.2/kg" },
      { text: "Match bookings to stock and arrivals", result: "PP raffia, HDPE blow and LLDPE film overbooked" },
      { text: "Draft the buyer rate list", result: "Ready for 64 buyers" },
    ],
    outcome: "Board updated. Pay SP-L-882 duty today so PP raffia bookings are covered by 20 Dec, push Mahavir's lift to 22 Dec, and hold off on the PVC import until Monday's circular.",
    actions: ["Send rate list", "Pay SP-L-882 duty", "Move Mahavir lift to 22 Dec", "Snooze PVC import till Monday"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

const days = (d: number) => {
  const date = new Date(Date.UTC(2026, 11, 18 + d));
  return `${date.getUTCDate()} ${date.toLocaleString("en-IN", { month: "short", timeZone: "UTC" })}`;
};

export default function PolymerTraderDesk() {
  const [grades, setGrades] = React.useState(seedGrades);
  const [bookings, setBookings] = React.useState(seedBookings);
  const over = grades.filter((g) => g.booked > g.stock).length;

  const modules: DeskModule[] = [
    {
      id: "board",
      label: "Rate & booking board",
      group: "Desk",
      count: over,
      title: "Rate & booking board",
      blurb: "Today's rate for every grade, how it moved, and what's booked against godown stock and arrivals",
      icon: BookOpen,
      notes: ["Each line is a grade: today's rate, the change from yesterday and the week's trend.", "The bar on the right is godown stock and arrivals; the dark tick is what buyers have booked. Past the tick is free to sell.", "Click a grade to revise the rate, book a buyer or send the rate out."],
      render: () => <RateBoard grades={grades} setGrades={setGrades} setBookings={setBookings} />,
    },
    { id: "bookings", label: "Bookings", group: "Desk", count: bookings.filter((b) => b.status !== "Delivered").length, title: "Buyer bookings", blurb: "Every booking, its rate, its lift date and whether stock is there for it", icon: PackageCheck, render: () => <BookingsTab bookings={bookings} setBookings={setBookings} /> },
    { id: "arrivals", label: "Arrivals & lots", group: "Desk", count: lots.filter((l) => l.status !== "In godown").length, title: "Arrivals & godown lots", blurb: "Import containers and domestic lorries on their way to Changodar and Aslali", icon: Container, render: () => <ArrivalsTab /> },
    { id: "credit", label: "Buyer credit", group: "Money", count: buyers.filter((b) => b.due > b.limit).length, title: "Buyer credit", blurb: "Limits, dues, post-dated cheques and who gets the next truck", icon: IndianRupee, render: () => <CreditTab /> },
    { id: "team", label: "People", group: "Office", title: "People", blurb: "Bookings, imports, godown and accounts", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", group: "Office", title: "Agents", blurb: "Four AI agents on rates, bookings, ports and credit", icon: Timer, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", group: "Office", title: "Connections", blurb: "Tally, WhatsApp, ICEGATE and the bank", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- 01 Rate & booking board ---------------- */

function MiniSpark({ data, tone }: { data: number[]; tone: Tone }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const span = max - min || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 60},${18 - ((v - min) / span) * 16}`).join(" ");
  return (
    <svg viewBox="0 0 60 20" className="h-5 w-[60px] overflow-visible">
      <polyline points={pts} fill="none" stroke={`var(--d-${tone === "neutral" ? "mute" : tone})`} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function RateBoard({ grades, setGrades, setBookings }: { grades: Grade[]; setGrades: React.Dispatch<React.SetStateAction<Grade[]>>; setBookings: React.Dispatch<React.SetStateAction<Booking[]>> }) {
  const desk = useDesk();
  const [family, setFamily] = React.useState<"All" | Grade["family"]>("All");
  const [open, setOpen] = React.useState<string | null>(null);
  const [booking, setBooking] = React.useState(false);
  const [buyer, setBuyer] = React.useState(buyers[2].name);
  const [mt, setMt] = React.useState("10");
  const crude = useDrift(73.4, 0.12, 2600);
  const grade = grades.find((g) => g.id === open) ?? null;
  const shown = grades.filter((g) => family === "All" || g.family === family);
  const stock = grades.reduce((a, g) => a + g.stock, 0);

  function revise(g: Grade, d: number) {
    setGrades((cur) => cur.map((x) => (x.id === g.id ? { ...x, rate: Math.round((x.rate + d) * 10) / 10, week: [...x.week.slice(1), Math.round((x.rate + d) * 10) / 10] } : x)));
    desk.log(`${g.name} rate ${d > 0 ? "+" : ""}${d.toFixed(1)} → ₹${(g.rate + d).toFixed(1)}/kg`, d > 0 ? "ok" : "warn");
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Godown stock" value={`${stock} MT`} hint="Changodar + Aslali" icon={Boxes} />
        <Stat label="Booked, not lifted" value={`${grades.reduce((a, g) => a + g.booked, 0)} MT`} icon={PackageCheck} />
        <Stat label="Overbooked grades" value={grades.filter((g) => g.booked > g.stock).length} hint={grades.filter((g) => g.booked > g.stock).map((g) => g.name).join(", ")} icon={AlertTriangle} tone="late" />
        <Stat label="Brent crude" value={`$${crude.toFixed(2)}`} delta="+0.6%" hint="sets the mood for PE" icon={TrendingUp} />
      </div>

      <Panel live title={`Board for ${days(0)}`} sub="₹ per kg ex-godown + GST. Click any line." action={<Segmented size="sm" options={["All", "PP", "PE", "PVC", "Engineering"] as const} value={family} onChange={setFamily} />}>
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <table className="w-full min-w-[760px] text-[13.5px]">
            <thead>
              <tr className="border-b border-d-ink text-left text-[11.5px] uppercase tracking-[0.12em] text-d-mute">
                <th className="py-2 font-medium">Grade</th>
                <th className="py-2 text-right font-medium">Rate</th>
                <th className="py-2 text-right font-medium">Change</th>
                <th className="py-2 pl-4 font-medium">7 days</th>
                <th className="py-2 text-right font-medium">Margin</th>
                <th className="py-2 pl-6 font-medium">Stock + arriving vs booked</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((g, i) => {
                const ch = g.rate - g.yday;
                const tone: Tone = ch > 0 ? "ok" : ch < 0 ? "late" : "neutral";
                const cover = g.stock + g.arriving;
                const scale = Math.max(cover, g.booked) * 1.08;
                return (
                  <tr key={g.id} onClick={() => setOpen(g.id)} className="desk-rise cursor-pointer border-b border-d-line hover:bg-d-sunk/60" style={{ animationDelay: `${i * 30}ms` }}>
                    <td className="py-2.5 pr-3">
                      <p className="desk-h text-[16px] font-semibold leading-tight">{g.name}</p>
                      <p className="text-[11.5px] text-d-mute">{g.use}</p>
                    </td>
                    <td className="tnum py-2.5 text-right font-mono text-[15px] font-semibold">₹{g.rate.toFixed(1)}</td>
                    <td className="py-2.5 text-right">
                      <span className="inline-flex items-center gap-1 font-mono text-[12px]" style={{ color: `var(--d-${tone === "neutral" ? "mute" : tone})` }}>
                        {ch > 0 ? <TrendingUp className="h-3.5 w-3.5" /> : ch < 0 ? <TrendingDown className="h-3.5 w-3.5" /> : null}
                        {ch === 0 ? "—" : `${ch > 0 ? "+" : "−"}${Math.abs(ch).toFixed(1)}`}
                      </span>
                    </td>
                    <td className="py-2.5 pl-4">
                      <MiniSpark data={g.week} tone={tone} />
                    </td>
                    <td className="tnum py-2.5 text-right font-mono text-[12.5px]">₹{(g.rate - g.landed).toFixed(1)}</td>
                    <td className="py-2.5 pl-6">
                      <div className="relative h-4 w-full min-w-[200px] overflow-visible rounded-[3px] bg-d-sunk">
                        <span className="absolute inset-y-0 left-0 rounded-l-[3px] bg-d-accent/70" style={{ width: `${(g.stock / scale) * 100}%` }} />
                        <span className="absolute inset-y-0 bg-d-accent/25" style={{ left: `${(g.stock / scale) * 100}%`, width: `${(g.arriving / scale) * 100}%`, backgroundImage: "repeating-linear-gradient(135deg, transparent 0 3px, rgba(255,255,255,.5) 3px 5px)" }} />
                        <span className="absolute -bottom-1 -top-1 w-[3px] rounded-full" style={{ left: `${(g.booked / scale) * 100}%`, background: g.booked > g.stock ? "var(--d-late)" : "var(--d-ink)" }} />
                      </div>
                      <p className="mt-1 font-mono text-[10.5px] text-d-mute">
                        {g.stock} + {g.arriving} MT · booked {g.booked}
                        {g.booked > g.stock && <span className="text-d-late"> · short {g.booked - g.stock} till arrival</span>}
                      </p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Btn
            variant="solid"
            icon={MessageCircle}
            onClick={() => {
              toast.success("Rate list sent to 64 buyers", { description: "On WhatsApp, valid till 6 PM" });
              desk.log("Rate list sent to 64 buyers", "info");
            }}
          >
            Send rate list
          </Btn>
          <span className="text-[12px] text-d-mute">Solid = in godown · striped = arriving · tick = booked</span>
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel icon={CalendarDays} title="PVC K67, two weeks" sub="Our rate against landed cost">
          <AreaChart labels={["5", "6", "8", "9", "10", "11", "12", "13", "15", "16", "17", "18"].map((d) => `${d} Dec`)} series={[{ name: "Our rate", data: [83.6, 83.6, 83.2, 82.8, 82.4, 82.0, 82.0, 81.4, 80.8, 80.2, 79.6, 78.4], tone: "accent" }, { name: "Landed cost", data: [79.8, 79.8, 79.6, 79.4, 79.0, 78.6, 78.6, 78.2, 77.8, 77.5, 77.2, 76.9], tone: "late", dashed: true }]} format={(v) => `₹${v.toFixed(1)}`} height={170} />
        </Panel>
        <Panel icon={IndianRupee} title="Margin per kg" sub="Today's rate minus landed cost">
          <HBars format={(v) => `₹${v.toFixed(1)}`} data={grades.map((g) => ({ label: g.name, value: Math.round((g.rate - g.landed) * 10) / 10, tone: g.rate - g.landed < 2 ? "late" : g.rate - g.landed < 3.5 ? "warn" : "ok" }))} />
        </Panel>
      </div>

      <Sheet
        open={!!grade}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={grade ? `${grade.family} · ${grade.id}` : ""}
        title={grade?.name ?? ""}
        sub={grade ? `${grade.use} · landed ₹${grade.landed.toFixed(1)}/kg` : ""}
        footer={
          grade && (
            <>
              <Btn icon={MessageCircle} onClick={() => { toast.success(`${grade.name} rate sent`, { description: `₹${grade.rate.toFixed(1)}/kg to buyers of this grade` }); desk.log(`${grade.name} rate sent to buyers`); }}>
                Send this rate
              </Btn>
              <Btn variant="solid" icon={PackageCheck} onClick={() => setBooking(true)}>
                Book a buyer
              </Btn>
            </>
          )
        }
      >
        {grade && (
          <div className="space-y-5">
            <div className="flex items-end justify-between gap-3 rounded-[4px] border-t-2 border-d-ink pt-3">
              <div>
                <p className="text-[12px] text-d-mute">Today</p>
                <p className="desk-h tnum text-[34px] font-semibold leading-none">₹{grade.rate.toFixed(1)}</p>
              </div>
              <div className="flex gap-1.5">
                {[-1, -0.5, 0.5, 1].map((d) => (
                  <Btn key={d} size="sm" variant={d < 0 ? "ghost" : "soft"} onClick={() => revise(grade, d)}>
                    {d > 0 ? "+" : "−"}
                    {Math.abs(d)}
                  </Btn>
                ))}
              </div>
            </div>
            <Bars height={110} format={(v) => `₹${v}`} data={grade.week.map((v, i) => ({ label: i === 6 ? "Today" : days(i - 6), value: v, tone: i === 6 ? "accent" : "info" }))} />
            <KV items={[{ k: "In godown", v: `${grade.stock} MT` }, { k: "Arriving", v: `${grade.arriving} MT` }, { k: "Booked", v: `${grade.booked} MT` }, { k: "Free to sell", v: <span style={{ color: grade.stock + grade.arriving - grade.booked < 0 ? "var(--d-late)" : undefined }}>{grade.stock + grade.arriving - grade.booked} MT</span> }]} />
            <Meter value={grade.booked} max={grade.stock + grade.arriving} tone={grade.booked > grade.stock ? "late" : "accent"} />
          </div>
        )}
      </Sheet>

      <Modal open={booking} onOpenChange={setBooking} title={grade ? `Book ${grade.name}` : "Book"} sub={grade ? `At ₹${grade.rate.toFixed(1)}/kg. Credit Guard checks the limit.` : ""}>
        {grade && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const q = Number(mt) || 0;
              const b = buyers.find((x) => x.name === buyer)!;
              const value = q * 1000 * grade.rate * 1.18;
              setGrades((cur) => cur.map((x) => (x.id === grade.id ? { ...x, booked: x.booked + q } : x)));
              setBookings((cur) => [{ id: `BK-${3313 + cur.length}`, buyer, town: b.town, grade: grade.id, mt: q, rate: grade.rate, lift: grade.stock - grade.booked >= q ? "Tomorrow" : "After arrival", status: "Booked" }, ...cur]);
              const over = b.due + value > b.limit;
              toast[over ? "warning" : "success"](`${q} MT ${grade.name} booked for ${buyer}`, { description: over ? "Over credit limit: release needs your OK" : `${inr(value, { compact: true })} incl. GST` });
              desk.log(`Booking: ${q} MT ${grade.name} for ${buyer} at ₹${grade.rate.toFixed(1)}`, over ? "warn" : "ok");
              setBooking(false);
            }}
          >
            <Field label="Buyer">
              <select className={inputClass} value={buyer} onChange={(e) => setBuyer(e.target.value)}>
                {buyers.map((b) => (
                  <option key={b.name}>{b.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Quantity (MT)">
              <input className={inputClass} inputMode="decimal" value={mt} onChange={(e) => setMt(e.target.value.replace(/[^\d.]/g, ""))} />
            </Field>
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

/* ---------------- 02 Bookings ---------------- */

function BookingsTab({ bookings, setBookings }: { bookings: Booking[]; setBookings: React.Dispatch<React.SetStateAction<Booking[]>> }) {
  const desk = useDesk();
  const tone: Record<Booking["status"], Tone> = { Booked: "info", "Part lifted": "warn", Delivered: "ok" };
  const open = bookings.filter((b) => b.status !== "Delivered");
  const nameOf = (id: string) => seedGrades.find((g) => g.id === id)?.name ?? id;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Open bookings" value={open.length} hint={`${open.reduce((a, b) => a + b.mt, 0)} MT`} icon={PackageCheck} />
        <Stat label="Value booked" value={inr(open.reduce((a, b) => a + b.mt * 1000 * b.rate, 0), { compact: true })} hint="before GST" icon={IndianRupee} />
        <Stat label="Lifting today" value={open.filter((b) => b.lift === "Today").reduce((a, b) => a + b.mt, 0) + " MT"} icon={Truck} tone="ok" />
        <Stat label="Waiting on arrivals" value={open.filter((b) => b.lift.startsWith("After")).length} icon={Container} tone="warn" />
      </div>
      <Panel title="Booking register" sub="Mark delivered when the truck leaves; the invoice goes from Tally">
        <DataTable
          rows={bookings}
          rowKey={(b) => b.id}
          search={(b) => `${b.id} ${b.buyer} ${nameOf(b.grade)}`}
          searchPlaceholder="Search booking, buyer or grade"
          filter={{ get: (b) => b.status, options: ["Booked", "Part lifted", "Delivered"] }}
          bulk={[{ label: "Send lift reminders", run: (k) => { toast.success(`${k.length} lift reminders sent`); desk.log(`${k.length} lift reminders sent`); } }]}
          columns={[
            { key: "id", label: "Booking", render: (b) => <span className="font-mono text-[12.5px]">{b.id}</span> },
            { key: "buyer", label: "Buyer", render: (b) => <span className="font-medium">{b.buyer}</span>, sort: (b) => b.buyer },
            { key: "g", label: "Grade", render: (b) => nameOf(b.grade), sort: (b) => b.grade },
            { key: "mt", label: "MT", align: "right", render: (b) => <span className="tnum font-mono">{b.mt}</span>, sort: (b) => b.mt },
            { key: "r", label: "Rate", align: "right", render: (b) => <span className="tnum font-mono">₹{b.rate.toFixed(1)}</span>, wide: true },
            { key: "l", label: "Lift", render: (b) => <span className="text-d-mute">{b.lift}</span> },
            {
              key: "s",
              label: "Status",
              render: (b) =>
                b.status === "Delivered" ? (
                  <Pill tone="ok">Delivered</Pill>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <Pill tone={tone[b.status]}>{b.status}</Pill>
                    <Btn
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        setBookings((cur) => cur.map((x) => (x.id === b.id ? { ...x, status: "Delivered" } : x)));
                        toast.success(`${b.id} delivered`, { description: `Invoice raised for ${b.buyer}` });
                        desk.log(`${b.id} delivered to ${b.buyer}`, "ok");
                      }}
                    >
                      Deliver
                    </Btn>
                  </span>
                ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- 03 Arrivals ---------------- */

function ArrivalsTab() {
  const desk = useDesk();
  const [open, setOpen] = React.useState<Lot | null>(null);
  const tone: Record<Lot["status"], Tone> = { "At sea": "info", "At port": "warn", "On road": "accent", "In godown": "ok" };
  const rows: GanttRow[] = lots.map((l) => ({
    id: l.id,
    title: `${l.id} · ${l.mt} MT`,
    sub: `${seedGrades.find((g) => g.id === l.grade)?.name} · ${l.source}`,
    bars: [{ from: l.from + 14, to: l.to + 14, tone: tone[l.status], dashed: l.status === "At sea", label: l.status }],
    points: [{ at: l.to + 14, state: "key", label: `${l.godown} ${days(l.to)}` }],
  }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Arriving in 10 days" value={`${lots.reduce((a, l) => a + l.mt, 0)} MT`} icon={Container} />
        <Stat label="At port" value={lots.filter((l) => l.status === "At port").length} hint="duty due today" icon={AlertTriangle} tone="warn" />
        <Stat label="On the road" value={`${lots.filter((l) => l.status === "On road").reduce((a, l) => a + l.mt, 0)} MT`} icon={Truck} tone="ok" />
        <Stat label="Duty + CHA this month" value="₹18.4 L" icon={IndianRupee} />
      </div>
      <Panel title="On the way" sub="Import lots by sea, domestic lots by road. Click a lot for its papers.">
        <Gantt rows={rows} days={24} labelWidth={220} ticks={[0, 7, 14, 21].map((d) => ({ at: d, label: days(d - 14) }))} today={{ at: 14, label: "Today" }} onRow={(r) => setOpen(lots.find((l) => l.id === r.id) ?? null)} />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.source} · via ${open.via}` : ""}
        title={open ? `${open.id} · ${open.mt} MT` : ""}
        sub={open ? `${seedGrades.find((g) => g.id === open.grade)?.name} to ${open.godown}, ETA ${days(open.to)}` : ""}
        footer={
          open && (
            <>
              <Btn icon={MessageCircle} onClick={() => { toast.success("Buyers told about arrival", { description: `${seedBookings.filter((b) => b.grade === open.grade).length} bookings on this grade` }); desk.log(`Arrival update sent for ${open.id}`); }}>
                Tell buyers
              </Btn>
              {open.status === "At port" && (
                <Btn variant="solid" onClick={() => { toast.success("Duty payment sent to CHA", { description: "ICEGATE challan raised" }); desk.log(`Duty paid on ${open.id}`, "ok"); setOpen(null); }}>
                  Pay duty
                </Btn>
              )}
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Status", v: <Pill tone={tone[open.status]}>{open.status}</Pill> }, { k: "Godown", v: open.godown }, { k: "Booked against it", v: `${seedBookings.filter((b) => b.grade === open.grade && b.lift.includes(open.id)).reduce((a, b) => a + b.mt, 0)} MT` }, { k: "Papers", v: open.via === "Road" ? "Invoice, e-way bill" : "BL, BOE, COO" }]} />
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- 04 Buyer credit ---------------- */

function CreditTab() {
  const desk = useDesk();
  const total = buyers.reduce((a, b) => a + b.due, 0);
  const bucket = (d: number) => (d <= 30 ? "0-30 days" : d <= 45 ? "31-45 days" : d <= 60 ? "46-60 days" : "60+ days");
  const buckets = ["0-30 days", "31-45 days", "46-60 days", "60+ days"].map((label, i) => ({ label, value: buyers.filter((b) => bucket(b.days) === label).reduce((a, b) => a + b.due, 0), tone: (["ok", "info", "warn", "late"] as const)[i] }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Buyer dues" value={inr(total, { compact: true })} delta="+₹14 L" deltaGood={false} icon={IndianRupee} tone="warn" />
        <Stat label="Over limit" value={buyers.filter((b) => b.due > b.limit).length} hint="Siddhivinayak, Shreeji" icon={ShieldAlert} tone="late" />
        <Stat label="PDCs this week" value="₹36 L" hint="7 cheques" icon={CalendarDays} />
        <Stat label="On hold" value="1" hint="Krishna Moulders, 92 days" icon={AlertTriangle} />
      </div>
      <Panel icon={ShieldAlert} title="Releases waiting on Shubham" sub="Bookings held by Credit Guard">
        <ApprovalQueue
          approveLabel="Release"
          items={[
            { id: "c1", title: "Siddhivinayak Pipes · 50 MT PVC K67", sub: "₹8.6 L over a ₹50 L limit. Suggest release after ₹15 L RTGS.", amount: inr(4680000), meta: "21 Dec", tone: "late" },
            { id: "c2", title: "Shreeji Polyfilms · 16 MT HDPE film", sub: "64 days on ₹29.6 L. A PDC of ₹10 L is dated 22 Dec.", amount: inr(2016000), meta: "Today", tone: "late" },
          ]}
          onDecide={(id, d) => d && desk.log(`Credit release ${id}: ${d}`, d === "approved" ? "ok" : "warn")}
        />
      </Panel>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <Panel title="Ageing" sub="From Tally">
          <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
        </Panel>
        <Panel title="Use of limit" sub="Due as a share of each buyer's limit">
          <HBars format={(v) => `${v}%`} data={buyers.map((b) => ({ label: b.name, sub: `${b.days}d`, value: Math.round((b.due / b.limit) * 100), tone: b.due > b.limit ? "late" : b.due / b.limit > 0.85 ? "warn" : "ok" }))} />
        </Panel>
      </div>
    </div>
  );
}
