"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  BookOpen,
  Bot,
  CalendarClock,
  Check,
  Gift,
  GraduationCap,
  Hash,
  IndianRupee,
  MessageCircle,
  Package,
  PenLine,
  Plug,
  Send,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut, HBars } from "../charts";
import { Board, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, Field, inputClass, inr, KV, Meter, Panel, Pill, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Ankjyoti Numerology, Vijayawada. Fictional practice.
   Name numbers use the Chaldean table, as most Indian numerologists do.
   ============================================================ */

const CHALDEAN: Record<string, number> = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 8, G: 3, H: 5, I: 1, J: 1, K: 2, L: 3, M: 4, N: 5, O: 7, P: 8, Q: 1, R: 2, S: 3, T: 4, U: 6, V: 6, W: 6, X: 5, Y: 1, Z: 7 };
/** The practice's own table: name numbers that sit well with each destiny number. */
const FRIENDLY: Record<number, number[]> = { 1: [1, 3, 5, 9], 2: [1, 2, 7], 3: [1, 3, 5, 6, 9], 4: [1, 5, 6], 5: [1, 5, 6], 6: [3, 5, 6, 9], 7: [1, 2, 5, 7], 8: [3, 5, 6], 9: [1, 3, 6, 9] };
const LOSHU = [4, 9, 2, 3, 5, 7, 8, 1, 6];
const PLANES = [
  { name: "Mind", cells: [4, 9, 2] },
  { name: "Heart", cells: [3, 5, 7] },
  { name: "Action", cells: [8, 1, 6] },
  { name: "Thought", cells: [4, 3, 8] },
  { name: "Will", cells: [9, 5, 1] },
  { name: "Practical", cells: [2, 7, 6] },
  { name: "Success", cells: [4, 5, 6] },
  { name: "Property", cells: [2, 5, 8] },
];

function reduce(n: number): number {
  let v = n;
  while (v > 9) v = String(v).split("").reduce((a, d) => a + Number(d), 0);
  return v;
}
function nameCompound(name: string) {
  return name
    .toUpperCase()
    .split("")
    .reduce((a, c) => a + (CHALDEAN[c] ?? 0), 0);
}
function chartOf(dob: string, name: string) {
  const [d, m, y] = dob.split("-");
  const digits = `${d}${m}${y}`.split("").map(Number);
  const psychic = reduce(Number(d));
  const destiny = reduce(digits.reduce((a, x) => a + x, 0));
  const compound = nameCompound(name);
  const nameNo = reduce(compound);
  const grid = [...digits.filter((x) => x > 0), psychic, destiny];
  const counts: Record<number, number> = {};
  grid.forEach((x) => (counts[x] = (counts[x] ?? 0) + 1));
  const missing = LOSHU.filter((n) => !counts[n]).sort();
  const planes = PLANES.filter((p) => p.cells.every((c) => counts[c]));
  const good = FRIENDLY[destiny]?.includes(nameNo) ?? false;
  return { psychic, destiny, compound, nameNo, counts, missing, planes, good };
}

/** Spelling variants a consultant would try: a doubled letter, an extra vowel, an added H. */
function variants(name: string) {
  const words = name.split(" ");
  const first = words[0];
  const rest = words.slice(1).join(" ");
  const out = new Set<string>();
  const add = (f: string) => out.add(rest ? `${f} ${rest}` : f);
  if (/[^aeiou]$/i.test(first)) add(`${first}a`);
  add(first.replace(/[aeiou]/i, (v) => v + v.toLowerCase()));
  add(first.replace(/^([^aeiou])/i, "$1h"));
  const lastConsonant = first.search(/[^aeiou][aeiou]?$/i);
  if (lastConsonant > 0) add(first.slice(0, lastConsonant) + first[lastConsonant] + first.slice(lastConsonant));
  add(first.replace(/i/i, "ee"));
  if (rest) out.add(`${first} ${rest.split(" ").map((w) => w[0]).join(". ")}.`);
  out.delete(name);
  return Array.from(out).slice(0, 5);
}

type Purpose = "Career" | "Business name" | "Baby name" | "Marriage match" | "Signature" | "Home & vastu";
type Client = { id: string; name: string; dob: string; purpose: Purpose; city: string; phone: string; consultant: string; fee: number; paid: boolean; status: "New" | "Chart ready" | "Suggested" | "Accepted"; note: string; chosen?: string };

const seedClients: Client[] = [
  { id: "AJ-2291", name: "Ravi Teja Kommineni", dob: "14-08-1989", purpose: "Career", city: "Vijayawada", phone: "98480 21173", consultant: "Ramana", fee: 2100, paid: true, status: "Chart ready", note: "Leaving an IT job to start a cloud-kitchen; wants a launch month." },
  { id: "AJ-2294", name: "Sri Durga Enterprises", dob: "23-03-1978", purpose: "Business name", city: "Guntur", phone: "99595 40211", consultant: "Ramana", fee: 5100, paid: true, status: "Suggested", note: "Owner Anil Kumar Pothineni. Hardware shop, second branch opening Sankranti." },
  { id: "AJ-2297", name: "Anvitha Chowdary", dob: "02-12-2026", purpose: "Baby name", city: "Hyderabad", phone: "90000 61845", consultant: "Hymavathi", fee: 3100, paid: true, status: "New", note: "Parents Harika and Sandeep. Shortlist: Anvitha, Advika, Aadhya." },
  { id: "AJ-2299", name: "Lakshmi Sowjanya Vemuri", dob: "29-06-1994", purpose: "Marriage match", city: "Eluru", phone: "94401 77290", consultant: "Hymavathi", fee: 2100, paid: false, status: "Chart ready", note: "Match with Pavan Kumar, DOB 11-02-1991. Family meeting on Sunday." },
  { id: "AJ-2302", name: "Venkata Subbaiah Naidu", dob: "07-01-1961", purpose: "Home & vastu", city: "Machilipatnam", phone: "98661 30418", consultant: "Ramana", fee: 2100, paid: true, status: "Accepted", note: "New house gruhapravesam; name plate to read “Venkata S. N.”, which sits with destiny 7.", chosen: "Venkata S. N." },
  { id: "AJ-2305", name: "Kiran Kumar Annapureddy", dob: "19-11-1986", purpose: "Business name", city: "Vijayawada", phone: "97010 52260", consultant: "Sai Kiran", fee: 5100, paid: false, status: "New", note: "Pharma distribution firm, needs name before GST registration." },
  { id: "AJ-2308", name: "Pavani Tadepalli", dob: "31-05-1999", purpose: "Signature", city: "Rajahmundry", phone: "93910 88514", consultant: "Sai Kiran", fee: 1100, paid: true, status: "Suggested", note: "Dubbing artist; screen-name spelling and signature style." },
  { id: "AJ-2311", name: "Vijaya Sai Constructions", dob: "11-09-1972", purpose: "Business name", city: "Vijayawada", phone: "98490 14402", consultant: "Ramana", fee: 5100, paid: true, status: "Chart ready", note: "Owner B. Sai Prasad. Renaming before a CRDA tender." },
];

type Slot = { id: string; at: number; consultant: string; client: string; kind: "Full chart" | "Follow-up" | "Business name" | "Baby name" | "Match"; mode: "In person" | "Video" | "Phone"; fee: number; paid: boolean };
const CONSULTANTS = ["Ramana", "Hymavathi", "Sai Kiran"];
const seedSlots: Slot[] = [
  { id: "B1", at: 10, consultant: "Ramana", client: "Ravi Teja Kommineni", kind: "Full chart", mode: "In person", fee: 2100, paid: true },
  { id: "B2", at: 11, consultant: "Ramana", client: "Sri Durga Enterprises", kind: "Business name", mode: "In person", fee: 5100, paid: true },
  { id: "B3", at: 12, consultant: "Ramana", client: "Padmaja Rani (Dubai)", kind: "Follow-up", mode: "Video", fee: 1100, paid: true },
  { id: "B4", at: 15, consultant: "Ramana", client: "Vijaya Sai Constructions", kind: "Business name", mode: "In person", fee: 5100, paid: true },
  { id: "B5", at: 17, consultant: "Ramana", client: "Srikanth Movva (USA)", kind: "Full chart", mode: "Video", fee: 3100, paid: false },
  { id: "B6", at: 10.5, consultant: "Hymavathi", client: "Anvitha Chowdary", kind: "Baby name", mode: "Video", fee: 3100, paid: true },
  { id: "B7", at: 12, consultant: "Hymavathi", client: "Lakshmi Sowjanya Vemuri", kind: "Match", mode: "In person", fee: 2100, paid: false },
  { id: "B8", at: 16, consultant: "Hymavathi", client: "Rama Devi Gutta", kind: "Follow-up", mode: "Phone", fee: 1100, paid: true },
  { id: "B9", at: 11, consultant: "Sai Kiran", client: "Kiran Kumar Annapureddy", kind: "Business name", mode: "Phone", fee: 5100, paid: false },
  { id: "B10", at: 14, consultant: "Sai Kiran", client: "Pavani Tadepalli", kind: "Follow-up", mode: "Video", fee: 1100, paid: true },
  { id: "B11", at: 18, consultant: "Sai Kiran", client: "Nagarjuna Bollineni", kind: "Full chart", mode: "Video", fee: 2100, paid: true },
];
const HOURS = [10, 11, 12, 13, 14, 15, 16, 17, 18];

type Kit = { id: string; client: string; items: string; amount: number; stage: "Paid" | "Making" | "Packed" | "Shipped"; courier?: string };
const seedKits: Kit[] = [
  { id: "K-618", client: "Venkata Subbaiah Naidu", items: "Brass name plate, corrected spelling", amount: 1450, stage: "Making" },
  { id: "K-619", client: "Sri Durga Enterprises", items: "Shop board artwork + Sri Yantra frame", amount: 3250, stage: "Paid" },
  { id: "K-620", client: "Pavani Tadepalli", items: "Signature practice book + green bracelet", amount: 900, stage: "Packed" },
  { id: "K-621", client: "Padmaja Rani (Dubai)", items: "Navagraha kit, international post", amount: 3900, stage: "Shipped", courier: "India Post EMS" },
  { id: "K-622", client: "Rama Devi Gutta", items: "Lucky-colour bracelet set", amount: 650, stage: "Shipped", courier: "Shiprocket" },
  { id: "K-623", client: "Ravi Teja Kommineni", items: "Business card redesign, 500 pcs", amount: 1200, stage: "Paid" },
  { id: "K-624", client: "Nagarjuna Bollineni", items: "Sri Yantra frame", amount: 1800, stage: "Packed" },
];
const stock = [
  { label: "Brass name plates (blank)", value: 14, tone: "accent" as Tone },
  { label: "Sri Yantra frames", value: 6, tone: "warn" as Tone },
  { label: "Navagraha kits", value: 3, tone: "late" as Tone },
  { label: "Lucky-colour bracelets", value: 46, tone: "ok" as Tone },
  { label: "Signature practice books", value: 120, tone: "ok" as Tone },
];

type Student = { name: string; course: string; city: string; paid: number; fee: number; attendance: number; lang: "Telugu" | "English" };
const students: Student[] = [
  { name: "Sravani Kolli", course: "Foundation", city: "Vijayawada", paid: 8000, fee: 8000, attendance: 92, lang: "Telugu" },
  { name: "Mahesh Babu Ch.", course: "Foundation", city: "Ongole", paid: 4000, fee: 8000, attendance: 75, lang: "Telugu" },
  { name: "Deepthi Reddy", course: "Advanced", city: "Hyderabad", paid: 15000, fee: 15000, attendance: 88, lang: "English" },
  { name: "Ramakrishna Prasad", course: "Practitioner", city: "Guntur", paid: 12000, fee: 24000, attendance: 81, lang: "Telugu" },
  { name: "Swathi Nalluri", course: "Practitioner", city: "Chicago", paid: 24000, fee: 24000, attendance: 96, lang: "English" },
  { name: "Bhaskar Rao P.", course: "Lo Shu & Vastu", city: "Nellore", paid: 3000, fee: 6000, attendance: 60, lang: "Telugu" },
  { name: "Anusha Mandava", course: "Advanced", city: "Bengaluru", paid: 7500, fee: 15000, attendance: 70, lang: "English" },
  { name: "Gopi Krishna T.", course: "Foundation", city: "Kakinada", paid: 8000, fee: 8000, attendance: 84, lang: "Telugu" },
  { name: "Hema Latha V.", course: "Lo Shu & Vastu", city: "Tenali", paid: 6000, fee: 6000, attendance: 90, lang: "Telugu" },
];
// 4 instalments pending across these 9: ₹26,500 due

const team: TeamMember[] = [
  { name: "K. Venkata Ramana", role: "Founder, numerologist", status: "Busy", load: 92, focus: "Four consultations today, two of them business names", tasks: [{ title: "Sri Durga name finalisation", due: "11:00" }, { title: "Record Practitioner lesson 9", due: "8:00 PM" }], week: [1, 1, 1, 1, 1, 1], since: "2004" },
  { name: "Hymavathi Kandula", role: "Astrologer, match & baby names", status: "Busy", load: 80, focus: "Anvitha baby-name chart; Sowjanya match", tasks: [{ title: "Baby-name shortlist PDF", due: "12:00" }, { title: "Match report for Sunday", due: "Sat" }], week: [1, 1, 1, 1, 1, 0], since: "2013" },
  { name: "Sai Kiran Battula", role: "Numerologist, junior", status: "On floor", load: 68, focus: "Business-name drafts and signature reviews", tasks: [{ title: "Annapureddy name options", due: "11:00" }, { title: "Pavani signature follow-up", due: "2:00", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
  { name: "Swapna Kolli", role: "Front desk & bookings", status: "On floor", load: 74, focus: "WhatsApp enquiries and UPI confirmations", tasks: [{ title: "Confirm 3 unpaid slots", due: "10:30" }, { title: "Send course reminders", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Raju Gaddam", role: "Remedy kits & dispatch", status: "On floor", load: 55, focus: "2 kits to pack, Navagraha stock low", tasks: [{ title: "Pack K-620 and K-624", due: "1:00" }, { title: "Order 10 Navagraha kits", due: "today" }], week: [1, 1, 1, 0, 1, 1], since: "2017" },
];

const agents: WorkforceAgent[] = [
  { name: "Chart Builder", role: "Draws Lo Shu grid and name numbers from every new booking", icon: Hash, status: "Running", runsToday: 9, hoursSaved: 3, accuracy: 99, last: "6 min ago", skills: ["Chaldean", "Lo Shu", "PDF report"], schedule: "On every paid booking", log: ["Built chart for Anvitha Chowdary", "Flagged Annapureddy: name 5 vs destiny 9", "Sent Ravi Teja's chart to Ramana's tablet"] },
  { name: "Spelling Scout", role: "Tries spelling variants and ranks them for the consultant", icon: PenLine, status: "Needs you", runsToday: 5, hoursSaved: 2.5, accuracy: 94, last: "15 min ago", skills: ["Variants", "Friendly numbers", "Shop boards"], schedule: "Before every name consultation", inbox: [{ title: "3 options ready for Kiran Kumar Annapureddy", detail: "Consultant must pick; the client meets Sai Kiran at 11." }], log: ["5 variants for Sri Durga Enterprises", "Pavani's screen-name options shortlisted", "Settled “Venkata S. N.” for the Naidu name plate"] },
  { name: "Booking Desk", role: "Answers WhatsApp enquiries, collects UPI, books slots", icon: MessageCircle, status: "Running", runsToday: 23, hoursSaved: 5, accuracy: 91, last: "just now", skills: ["WhatsApp", "UPI", "Calendar"], schedule: "Always on, 7 AM – 10 PM", log: ["Booked Srikanth Movva (USA) at 5 PM video", "3 slots unpaid, reminders sent", "Answered 14 fee questions"] },
  { name: "Course Tutor", role: "Sends lessons, quizzes and fee reminders to students", icon: GraduationCap, status: "Running", runsToday: 4, hoursSaved: 3, accuracy: 92, last: "2 h ago", skills: ["Lessons", "Quizzes", "Instalments"], schedule: "Daily 7 PM", log: ["Lesson 8 sent to 64 Foundation students", "6 instalment reminders queued", "Quiz scores posted, average 78%"] },
];

const integrations: Integration[] = [
  { name: "WhatsApp Business", category: "Bookings", status: "Connected", detail: "Enquiries, slot links and chart PDFs.", synced: "just now", records: "4,920 chats", mark: "W", color: "#1f9d55" },
  { name: "UPI (PhonePe for Business)", category: "Payments", status: "Connected", detail: "Consultation and course fees.", synced: "2 min ago", records: "612 payments", mark: "₹", color: "#5f259f" },
  { name: "Google Meet", category: "Consultations", status: "Connected", detail: "Video slots for NRI clients.", synced: "today", records: "38 calls this month", mark: "GM", color: "#0f9d58" },
  { name: "YouTube (members)", category: "Courses", status: "Connected", detail: "Recorded lessons for course students.", synced: "1 h ago", records: "57 members", mark: "YT", color: "#dc2626" },
  { name: "Shiprocket", category: "Kits", status: "Connected", detail: "Remedy kit dispatch and tracking.", synced: "20 min ago", records: "214 shipments", mark: "S", color: "#7c3aed" },
  { name: "Tally Prime", category: "Accounts", status: "Available", detail: "Daily fee totals as receipts.", synced: "—", records: "—", mark: "T", color: "#1c4f9c" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "numerology-astrology",
  company: "Ankjyoti Numerology",
  brand: "Ankjyoti",
  city: "Vijayawada",
  state: "AP",
  icon: Sparkles,
  tagline: "Numerology and astrology consultations · 1,840 client charts · 3 consultants · 212 course students",
  owner: { name: "K. Venkata Ramana", first: "Ramana", initials: "VR", role: "Founder" },
  theme: {
    variant: "ledger",
    paper: "#f7f4ee",
    panel: "#fffdf8",
    sunk: "#efe9df",
    ink: "#241c2f",
    mute: "#6f6679",
    line: "#e3dccf",
    accent: "#5b21b6",
    accentInk: "#ffffff",
    soft: "#efe7fb",
    ok: "#3f7d4e",
    warn: "#b86e0b",
    late: "#b4232c",
    info: "#2f6f9f",
    heading: "serif",
  },
  agenda: [
    { at: 10, title: "Ravi Teja Kommineni", detail: "Full chart, career change", tone: "accent", module: "studio" },
    { at: 11, title: "Sri Durga Enterprises", detail: "Business name, ₹5,100", tone: "accent", module: "studio" },
    { at: 12, title: "Sowjanya match", detail: "Hymavathi · fee unpaid", tone: "warn", module: "slots" },
    { at: 13, title: "Kit dispatch", detail: "2 to pack, Navagraha stock 3", count: 2, tone: "info", module: "kits" },
    { at: 17, title: "Srikanth Movva (USA)", detail: "Video, ₹3,100 unpaid", tone: "warn", module: "slots" },
    { at: 19, title: "Practitioner class", detail: "Lesson 9, 22 students", tone: "ok", module: "courses" },
  ],
  activity: [
    { time: "9:42 AM", text: "Booking Desk confirmed ₹3,100 UPI for Anvitha's baby-name chart", tone: "ok" },
    { time: "9:20 AM", text: "Spelling Scout: 3 options ready for Kiran Kumar Annapureddy", tone: "info" },
    { time: "8:55 AM", text: "Chart Builder: Annapureddy name number 5 does not sit with destiny 9", tone: "warn" },
    { time: "8:30 AM", text: "K-621 Navagraha kit reached Dubai sorting centre", tone: "ok" },
    { time: "Yesterday", text: "Lesson 8 sent to 64 Foundation students", tone: "neutral" },
  ],
  asks: [
    { q: "Who is coming in today and what do they need?", a: "11 consultations today, ₹31,100 in fees:\n• Ramana: 5 (two business names, Sri Durga at 11 and Vijaya Sai at 3)\n• Hymavathi: 3 (Anvitha baby name at 10:30, Sowjanya match at 12)\n• Sai Kiran: 3 (Annapureddy business name at 11)\n\n3 slots are still unpaid: Sowjanya Vemuri ₹2,100, Kiran Kumar Annapureddy ₹5,100 and Srikanth Movva ₹3,100. Booking Desk has sent UPI links.", sources: ["Slot book", "UPI"] },
    { q: "Does Kiran Kumar Annapureddy's name need correction?", a: "By our table, yes. Born 19-11-1986: psychic number 1, destiny 9. The name as spelt totals 68, which reduces to 5, and 5 is not in the friendly list for destiny 9 (1, 3, 6, 9).\n\nSpelling Scout's best options keep the surname untouched: Khiran or Kirann (both total 73, reducing to 1), or Kirana (69, reducing to 6). They are ranked in the Chart studio. Sai Kiran should pick one with him at 11; the GST registration can wait a day.", sources: ["Chart studio", "Spelling Scout"] },
    { q: "How are the courses doing?", a: "212 students across 5 courses. Foundation (Telugu) has 64, Lo Shu & Vastu 41, Advanced 28, Practitioner 22 and the recorded course 57. Average quiz score is 78%. In the live batches 4 students owe instalments, ₹26,500 in all; the biggest is Ramakrishna Prasad (Practitioner, ₹12,000).", sources: ["Course register", "Course Tutor"] },
    { q: "Which remedy kits are stuck?", a: "5 kit orders are open and 2 are in transit, ₹13,150 in all. Two are paid but not started (Sri Durga's shop board artwork and Ravi Teja's cards), two are packed and waiting for pickup. Navagraha kits are down to 3, and two NRI orders usually come in every week. Raju should order 10 today.", sources: ["Kit board", "Stock"] },
    { q: "What did we earn this month?", a: "₹4.86 L so far this month: consultations ₹2.94 L (142 sittings), courses ₹1.38 L and remedy kits ₹54,000. Business-name consultations are 18% of sittings but 31% of consultation fees.", sources: ["UPI", "Slot book"] },
  ],
  run: {
    label: "Runs every morning at 8 and before each name consultation.",
    title: "Chart Builder",
    steps: [
      { text: "Read today's 11 bookings and dates of birth", result: "8 clients have charts, 3 are follow-ups" },
      { text: "Draw Lo Shu grids and Chaldean name numbers", result: "2 names do not sit with their destiny number" },
      { text: "Try spelling variants for those names", result: "Ranked options for the consultant" },
      { text: "Check payment status for every slot", result: "3 unpaid, ₹10,300" },
      { text: "Send each consultant their day sheet", result: "PDFs on WhatsApp to 3 tablets" },
    ],
    outcome: "Ramana and Sai Kiran have charts and spelling options ready before their 11 AM sittings. Three unpaid slots got UPI links; Srikanth Movva's 5 PM video call is held until he pays.",
    actions: ["Send day sheets", "Remind 3 unpaid clients", "Open Annapureddy options"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function NumerologyDesk() {
  const [clients, setClients] = React.useState(seedClients);
  const [slots, setSlots] = React.useState(seedSlots);
  const pendingNames = clients.filter((c) => c.status !== "Accepted" && !chartOf(c.dob, c.name).good).length;

  const modules: DeskModule[] = [
    { id: "studio", label: "Number chart studio", count: pendingNames, title: "Number chart studio", blurb: "Lo Shu grid, psychic, destiny and name numbers for every client, with spelling options ranked", icon: Hash, notes: ["Pick a client to see their Lo Shu grid from the date of birth. Missing numbers are dotted.", "The name number uses the Chaldean table. Green means it sits with the destiny number by the practice's table.", "Type in the box to test any spelling live, then save it to the client."], render: () => <StudioModule clients={clients} setClients={setClients} /> },
    { id: "slots", label: "Consultations", count: slots.filter((s) => !s.paid).length, title: "Consultations", blurb: "Today's sittings by consultant, fees and video links", icon: CalendarClock, render: () => <SlotsModule slots={slots} setSlots={setSlots} /> },
    { id: "kits", label: "Remedy kits", count: seedKits.filter((k) => k.stage === "Paid").length, title: "Remedy kits", blurb: "Name plates, yantra frames and kits from payment to dispatch", icon: Gift, render: () => <KitsModule /> },
    { id: "courses", label: "Course students", count: students.filter((s) => s.paid < s.fee).length, title: "Course students", blurb: "Five courses, attendance and instalments", icon: GraduationCap, render: () => <CoursesModule /> },
    { id: "team", label: "People", title: "People", blurb: "Consultants, front desk and dispatch", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents drawing charts, booking slots and teaching", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "WhatsApp, UPI, Meet, YouTube and Shiprocket", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- 01 Number chart studio ---------------- */

function LoShu({ counts, size = 64 }: { counts: Record<number, number>; size?: number }) {
  return (
    <div className="grid grid-cols-3 gap-1.5" style={{ width: size * 3 + 12 }}>
      {LOSHU.map((n) => {
        const c = counts[n] ?? 0;
        return (
          <div
            key={n}
            className="desk-rise flex flex-col items-center justify-center rounded-[4px] border"
            style={{
              height: size,
              borderStyle: c ? "solid" : "dashed",
              borderColor: c ? "var(--d-accent)" : "var(--d-line)",
              background: c ? `color-mix(in oklab, var(--d-accent) ${Math.min(30, 8 + c * 7)}%, var(--d-panel))` : "transparent",
              animationDelay: `${n * 30}ms`,
            }}
          >
            <span className="desk-h text-[22px] font-semibold" style={{ color: c ? "var(--d-accent)" : "var(--d-line)" }}>
              {c ? String(n).repeat(Math.min(c, 3)) : n}
            </span>
            {c > 3 && <span className="text-[10px] text-d-mute">×{c}</span>}
          </div>
        );
      })}
    </div>
  );
}

function StudioModule({ clients, setClients }: { clients: Client[]; setClients: React.Dispatch<React.SetStateAction<Client[]>> }) {
  const desk = useDesk();
  const [pick, setPick] = React.useState(clients[0].id);
  const [open, setOpen] = React.useState<string | null>(null);
  const [trial, setTrial] = React.useState("");
  const charts = useDrift(1840, 0.4, 4000);
  const client = clients.find((c) => c.id === pick) ?? clients[0];
  const ch = chartOf(client.dob, client.name);
  const tested = trial.trim() ? chartOf(client.dob, trial.trim()) : null;
  const options = variants(client.name)
    .map((v) => ({ v, ...chartOf(client.dob, v) }))
    .sort((a, b) => Number(b.good) - Number(a.good));

  function choose(name: string) {
    setClients((cur) => cur.map((c) => (c.id === client.id ? { ...c, chosen: name, status: "Suggested" } : c)));
    toast.success("Spelling suggested", { description: `${name} · goes on the report for ${client.name}` });
    desk.log(`Suggested “${name}” for ${client.id}`, "info");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Client charts on file" value={Math.round(charts).toLocaleString("en-IN")} delta="+42" hint="this month" icon={BookOpen} />
        <Stat label="Names needing a look" value={clients.filter((c) => c.status !== "Accepted" && !chartOf(c.dob, c.name).good).length} hint="by the practice's table" icon={PenLine} tone="warn" />
        <Stat label="Suggestions accepted" value="71%" delta="+4%" hint="last 90 days" icon={Check} tone="ok" />
        <Stat label="Business names this month" value="23" hint="₹1.17 L in fees" icon={IndianRupee} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[280px_1fr]">
        <Panel title="Clients" sub="Today's and open charts">
          <ul className="space-y-1">
            {clients.map((c) => {
              const x = chartOf(c.dob, c.status === "Accepted" && c.chosen ? c.chosen : c.name);
              return (
                <li key={c.id}>
                  <button type="button" onClick={() => { setPick(c.id); setTrial(""); }} className={`flex w-full items-center gap-3 rounded-[4px] px-2.5 py-2 text-left transition-colors ${c.id === pick ? "bg-d-soft" : "hover:bg-d-sunk"}`}>
                    <span className="desk-h flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[14px] font-semibold" style={{ borderColor: x.good ? "var(--d-ok)" : "var(--d-warn)", color: x.good ? "var(--d-ok)" : "var(--d-warn)" }}>
                      {x.nameNo}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{c.name}</span>
                      <span className="block truncate text-[11.5px] text-d-mute">{c.purpose} · {c.consultant}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel
          live
          title={client.name}
          sub={`${client.id} · born ${client.dob} · ${client.purpose} · ${client.city}`}
          action={<Btn size="sm" onClick={() => setOpen(client.id)}>Client file</Btn>}
        >
          <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
            <div>
              <LoShu counts={ch.counts} />
              <p className="mt-2 text-[11.5px] text-d-mute">Lo Shu grid · date digits + psychic + destiny</p>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { k: "Psychic", v: ch.psychic, s: "from the day" },
                  { k: "Destiny", v: ch.destiny, s: "full date" },
                  { k: "Name", v: `${ch.compound}/${ch.nameNo}`, s: ch.good ? "sits well" : "does not sit" },
                ].map((x) => (
                  <div key={x.k} className="rounded-[4px] border border-d-line p-3">
                    <p className="text-[11.5px] text-d-mute">{x.k}</p>
                    <p className="desk-h text-[26px] font-semibold leading-tight" style={{ color: x.k === "Name" ? (ch.good ? "var(--d-ok)" : "var(--d-warn)") : "var(--d-ink)" }}>
                      {x.v}
                    </p>
                    <p className="text-[11px] text-d-mute">{x.s}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ch.planes.map((p) => (
                  <Pill key={p.name} tone="accent">{p.name} plane {p.cells.join("-")}</Pill>
                ))}
                {ch.missing.length > 0 && <Pill tone="neutral">Missing {ch.missing.join(", ")}</Pill>}
              </div>
              <p className="text-[13px] leading-relaxed text-d-mute">{client.note}</p>
            </div>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Spelling options, best first</p>
              <ul className="space-y-1.5">
                {options.map((o) => (
                  <li key={o.v} className="flex items-center gap-3 rounded-[4px] border border-d-line px-3 py-2">
                    <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium">{o.v}</span>
                    <span className="tnum font-mono text-[12px] text-d-mute">{o.compound}/{o.nameNo}</span>
                    {o.good ? <Pill tone="ok">sits well</Pill> : <Pill tone="neutral">no</Pill>}
                    <Btn size="sm" variant={client.chosen === o.v ? "solid" : "ghost"} onClick={() => choose(o.v)}>
                      {client.chosen === o.v ? "Chosen" : "Suggest"}
                    </Btn>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <Field label="Try a spelling">
                <input className={inputClass} value={trial} onChange={(e) => setTrial(e.target.value.replace(/[^a-zA-Z .]/g, ""))} placeholder={`e.g. ${client.name.split(" ")[0]}h`} />
              </Field>
              {tested ? (
                <div className="mt-3 rounded-[4px] border border-d-line p-3">
                  <p className="text-[13px]">
                    <b>{trial.trim()}</b> totals <b className="tnum font-mono">{tested.compound}</b>, reduces to <b className="tnum font-mono">{tested.nameNo}</b>
                  </p>
                  <p className="mt-1 text-[12.5px]" style={{ color: tested.good ? "var(--d-ok)" : "var(--d-warn)" }}>
                    {tested.good ? `Sits with destiny ${ch.destiny}.` : `Destiny ${ch.destiny} prefers ${FRIENDLY[ch.destiny].join(", ")}.`}
                  </p>
                  <Btn size="sm" variant="soft" className="mt-3" onClick={() => choose(trial.trim())}>
                    Suggest this spelling
                  </Btn>
                </div>
              ) : (
                <p className="mt-3 text-[12.5px] text-d-mute">Letters are scored on the Chaldean table: A=1, B=2, C=3, D=4, E=5, F=8, G=3, H=5 and so on.</p>
              )}
            </div>
          </div>
        </Panel>
      </div>

      <ClientSheet client={clients.find((c) => c.id === open) ?? null} onClose={() => setOpen(null)} setClients={setClients} />
    </div>
  );
}

function ClientSheet({ client, onClose, setClients }: { client: Client | null; onClose: () => void; setClients: React.Dispatch<React.SetStateAction<Client[]>> }) {
  const desk = useDesk();
  const ch = client ? chartOf(client.dob, client.chosen ?? client.name) : null;
  return (
    <Sheet
      open={!!client}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={client ? `${client.id} · ${client.purpose}` : ""}
      title={client?.name ?? ""}
      sub={client ? `${client.city} · ${client.phone} · consultant ${client.consultant}` : ""}
      footer={
        <>
          <Btn icon={Send} onClick={() => { toast.success("Report sent on WhatsApp", { description: `PDF chart to ${client?.phone}` }); desk.log(`Chart PDF sent to ${client?.name}`); }}>
            Send report
          </Btn>
          <Btn
            variant="solid"
            icon={Check}
            onClick={() => {
              if (!client) return;
              setClients((cur) => cur.map((c) => (c.id === client.id ? { ...c, status: "Accepted" } : c)));
              toast.success("Marked accepted", { description: "Name plate and kit can be ordered." });
              desk.log(`${client.name} accepted the suggestion`, "ok");
              onClose();
            }}
          >
            Client accepted
          </Btn>
        </>
      }
    >
      {client && ch && (
        <div className="space-y-5">
          <KV
            items={[
              { k: "Date of birth", v: client.dob },
              { k: "Fee", v: <span>{inr(client.fee)} {client.paid ? <Pill tone="ok">paid</Pill> : <Pill tone="warn">unpaid</Pill>}</span> },
              { k: "Status", v: client.status },
              { k: "Suggested spelling", v: client.chosen ?? "Not yet" },
            ]}
          />
          <LoShu counts={ch.counts} size={48} />
          <p className="text-[13px] leading-relaxed">{client.note}</p>
          <div className="flex flex-wrap gap-2">
            <Btn size="sm" icon={CalendarClock} onClick={() => { toast.success("Follow-up booked", { description: "Next Thursday 11 AM, ₹1,100" }); desk.log(`Follow-up booked for ${client.name}`); }}>
              Book follow-up
            </Btn>
            <Btn size="sm" icon={Package} onClick={() => { toast.success("Name plate kit added", { description: `${client.chosen ?? client.name} · ₹1,450` }); desk.log(`Kit order for ${client.name}`); }}>
              Order name plate
            </Btn>
            {!client.paid && (
              <Btn size="sm" icon={IndianRupee} onClick={() => { setClients((cur) => cur.map((c) => (c.id === client.id ? { ...c, paid: true } : c))); toast.success("UPI received", { description: inr(client.fee) }); }}>
                Mark paid
              </Btn>
            )}
          </div>
        </div>
      )}
    </Sheet>
  );
}

/* ---------------- 02 Consultations ---------------- */

function SlotsModule({ slots, setSlots }: { slots: Slot[]; setSlots: React.Dispatch<React.SetStateAction<Slot[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<Slot | null>(null);
  const fees = slots.reduce((a, s) => a + s.fee, 0);
  const unpaid = slots.filter((s) => !s.paid);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sittings today" value={slots.length} hint="3 consultants" icon={CalendarClock} />
        <Stat label="Fees today" value={inr(fees)} icon={IndianRupee} tone="ok" />
        <Stat label="Unpaid slots" value={unpaid.length} hint={inr(unpaid.reduce((a, s) => a + s.fee, 0))} icon={IndianRupee} tone="warn" />
        <Stat label="Video (NRI)" value={slots.filter((s) => s.mode === "Video").length} hint="USA, Dubai, Hyderabad" icon={Video} />
      </div>
      <Panel title="Today's book" sub="One row per consultant. Click a sitting for details.">
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <div className="min-w-[760px]">
            <div className="grid grid-cols-[120px_repeat(9,1fr)] gap-1 pb-1 text-[11px] text-d-mute">
              <span />
              {HOURS.map((h) => (
                <span key={h} className="font-mono">{h > 12 ? h - 12 : h}{h >= 12 ? " PM" : " AM"}</span>
              ))}
            </div>
            {CONSULTANTS.map((c) => (
              <div key={c} className="relative grid grid-cols-[120px_repeat(9,1fr)] gap-1 border-t border-d-line py-2">
                <span className="desk-h text-[14px] font-semibold">{c}</span>
                {HOURS.map((h) => (
                  <span key={h} className="h-14 rounded-[3px] bg-d-sunk/60" />
                ))}
                {slots
                  .filter((s) => s.consultant === c)
                  .map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setOpen(s)}
                      className="desk-rise absolute top-2 h-14 overflow-hidden rounded-[3px] border-l-[3px] px-2 py-1 text-left text-[11.5px] leading-tight"
                      style={{
                        left: `calc(120px + (100% - 120px) * ${(s.at - 10) / 9} + 4px)`,
                        width: `calc((100% - 120px) / 9 * 0.95)`,
                        borderColor: s.paid ? "var(--d-accent)" : "var(--d-warn)",
                        background: s.paid ? "var(--d-soft)" : "color-mix(in oklab, var(--d-warn) 14%, var(--d-panel))",
                      }}
                    >
                      <span className="block truncate font-semibold">{s.client}</span>
                      <span className="block truncate text-d-mute">{s.kind} · {s.mode}</span>
                    </button>
                  ))}
              </div>
            ))}
          </div>
        </div>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Sittings by type" sub="This month, 142 so far">
          <Donut center="142" sub="sittings" segments={[{ label: "Full chart", value: 58, tone: "accent" }, { label: "Follow-up", value: 34, tone: "info" }, { label: "Business name", value: 26, tone: "warn" }, { label: "Baby name", value: 14, tone: "ok" }, { label: "Match", value: 10, tone: "neutral" }]} />
        </Panel>
        <Panel title="Bookings by weekday" sub="Last 8 weeks">
          <Bars height={180} data={[{ label: "Mon", value: 9 }, { label: "Tue", value: 8 }, { label: "Wed", value: 7 }, { label: "Thu", value: 12, tone: "warn", note: "Guruvaram" }, { label: "Fri", value: 10 }, { label: "Sat", value: 13 }, { label: "Sun", value: 15, tone: "ok" }]} />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.consultant} · ${open.at > 12 ? open.at - 12 : Math.floor(open.at)}:${open.at % 1 ? "30" : "00"} ${open.at >= 12 ? "PM" : "AM"}` : ""}
        title={open?.client ?? ""}
        sub={open ? `${open.kind} · ${open.mode} · ${inr(open.fee)}` : ""}
        footer={
          <>
            <Btn icon={Video} onClick={() => { toast.success("Meet link sent on WhatsApp", { description: open?.client }); desk.log(`Video link sent to ${open?.client}`); }}>
              Send link
            </Btn>
            {open && !open.paid ? (
              <Btn variant="solid" icon={IndianRupee} onClick={() => { setSlots((cur) => cur.map((s) => (s.id === open.id ? { ...s, paid: true } : s))); toast.success("Marked paid", { description: `${inr(open.fee)} by UPI` }); desk.log(`${open.client} paid ${inr(open.fee)}`, "ok"); setOpen(null); }}>
                Mark paid
              </Btn>
            ) : (
              <Btn variant="solid" onClick={() => setOpen(null)}>Done</Btn>
            )}
          </>
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Consultant", v: open.consultant }, { k: "Mode", v: open.mode }, { k: "Fee", v: inr(open.fee) }, { k: "Payment", v: open.paid ? "UPI received" : "Link sent, waiting" }]} />
            <Btn size="sm" variant="ghost" onClick={() => { toast("Moved to tomorrow, same time", { description: "Client informed on WhatsApp" }); desk.log(`${open.client} rescheduled to tomorrow`, "warn"); setSlots((cur) => cur.filter((s) => s.id !== open.id)); setOpen(null); }}>
              Move to tomorrow
            </Btn>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- 03 Remedy kits ---------------- */

function KitsModule() {
  const desk = useDesk();
  const [kits, setKits] = React.useState(seedKits);
  const order: Kit["stage"][] = ["Paid", "Making", "Packed", "Shipped"];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Open kit orders" value={kits.filter((k) => k.stage !== "Shipped").length} icon={Package} />
        <Stat label="Kit value, this week" value={inr(kits.reduce((a, k) => a + k.amount, 0))} icon={IndianRupee} />
        <Stat label="Kit sales this month" value="₹54,000" delta="+9%" icon={Gift} tone="ok" />
        <Stat label="Low stock" value="2 items" hint="Navagraha, Sri Yantra" icon={Package} tone="late" />
      </div>
      <Panel title="Kit board" sub="Drag a card to move it along, or use the button on the card">
        <Board
          columns={order.map((s) => ({ id: s, label: s, tone: s === "Shipped" ? "ok" : s === "Paid" ? "warn" : "accent" }))}
          items={kits}
          itemKey={(k) => k.id}
          getColumn={(k) => k.stage}
          minColumnWidth={210}
          onMove={(id, col) => { setKits((cur) => cur.map((k) => (k.id === id ? { ...k, stage: col as Kit["stage"] } : k))); desk.log(`${id} moved to ${col}`); }}
          renderCard={(k) => {
            const next = order[order.indexOf(k.stage) + 1];
            return (
              <div className="space-y-1.5">
                <p className="font-mono text-[11px] text-d-mute">{k.id}</p>
                <p className="text-[13px] font-semibold">{k.client}</p>
                <p className="text-[12px] text-d-mute">{k.items}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="tnum font-mono text-[12px]">{inr(k.amount)}</span>
                  {next ? (
                    <Btn size="sm" variant="ghost" onClick={() => { setKits((cur) => cur.map((x) => (x.id === k.id ? { ...x, stage: next, courier: next === "Shipped" ? "Shiprocket" : x.courier } : x))); toast.success(`${k.id} → ${next}`); desk.log(`${k.id} ${next}`); }}>
                      {next === "Shipped" ? "Ship" : next}
                    </Btn>
                  ) : (
                    <Pill tone="ok">{k.courier}</Pill>
                  )}
                </div>
              </div>
            );
          }}
        />
      </Panel>
      <Panel title="Stock" sub="Units on the shelf" action={<Btn size="sm" variant="soft" onClick={() => { toast.success("Order sent to Kanaka Durga Handicrafts", { description: "10 Navagraha kits + 6 Sri Yantra frames" }); desk.log("Restock order placed for kits"); }}>Restock low items</Btn>}>
        <HBars data={stock} />
      </Panel>
    </div>
  );
}

/* ---------------- 04 Course students ---------------- */

function CoursesModule() {
  const desk = useDesk();
  const [reminded, setReminded] = React.useState<Set<string>>(new Set());
  const due = students.reduce((a, s) => a + (s.fee - s.paid), 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Students" value="212" hint="5 courses" icon={GraduationCap} />
        <Stat label="Instalments pending" value={inr(due)} hint={`${students.filter((s) => s.paid < s.fee).length} students`} icon={IndianRupee} tone="warn" />
        <Stat label="Average quiz score" value="78%" delta="+3%" icon={Check} tone="ok" />
        <Stat label="Course fees this month" value="₹1.38 L" icon={IndianRupee} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Students with a live batch" sub="Select rows to send instalment reminders">
          <DataTable
            rows={students}
            rowKey={(s) => s.name}
            search={(s) => `${s.name} ${s.city} ${s.course}`}
            searchPlaceholder="Search student or city"
            filter={{ get: (s) => s.course, options: ["Foundation", "Advanced", "Practitioner", "Lo Shu & Vastu"] }}
            bulk={[{ label: "Send fee reminder", run: (k) => { setReminded((r) => new Set([...r, ...k])); toast.success(`${k.length} reminders sent`); desk.log(`${k.length} course fee reminders sent`); } }]}
            columns={[
              { key: "n", label: "Student", render: (s) => <span className="font-medium">{s.name}</span>, sort: (s) => s.name },
              { key: "c", label: "Course", render: (s) => s.course },
              { key: "city", label: "City", render: (s) => <span className="text-d-mute">{s.city} · {s.lang}</span>, wide: true },
              { key: "att", label: "Attendance", render: (s) => <div className="flex min-w-[90px] items-center gap-2"><Meter value={s.attendance} tone={s.attendance >= 80 ? "ok" : s.attendance >= 70 ? "warn" : "late"} /><span className="font-mono text-[11px]">{s.attendance}%</span></div>, sort: (s) => s.attendance },
              { key: "due", label: "Due", align: "right", render: (s) => (s.paid >= s.fee ? <Pill tone="ok">Paid</Pill> : reminded.has(s.name) ? <Pill tone="info">Reminded</Pill> : <span className="tnum font-mono text-d-warn">{inr(s.fee - s.paid)}</span>), sort: (s) => s.fee - s.paid },
            ]}
          />
        </Panel>
        <Panel title="Students by course" sub="All 212">
          <HBars data={[{ label: "Foundation (Telugu)", value: 64 }, { label: "Recorded course", value: 57, tone: "info" }, { label: "Lo Shu & Vastu", value: 41 }, { label: "Advanced", value: 28 }, { label: "Practitioner", value: 22, tone: "warn" }]} />
        </Panel>
      </div>
    </div>
  );
}
