"use client";

import * as React from "react";
import { cn } from "cn";
import { toast } from "sonner";
import {
  AlertTriangle,
  Bot,
  CalendarClock,
  CheckCheck,
  ClipboardCheck,
  FileBadge,
  Flame,
  FlameKindling,
  IndianRupee,
  MapPin,
  MessageCircle,
  Plug,
  Route,
  Send,
  Users,
  Wrench,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars } from "../charts";
import { AgingBar, ApprovalQueue, Checklist, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat, toneVar } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Agnirakshak Safety Services, Gurugram. Fictional fire
   safety AMC and EHS audit firm. 64 sites under contract; the map
   shows the 12 with something due inside 30 days.
   ============================================================ */

type Due = { what: string; days: number; count?: number; kind: "Refill" | "NOC" | "Test" | "Audit" | "Drill" };
type Site = { id: string; name: string; kind: string; area: string; x: number; y: number; ext: number; amc: number; contact: string; tech: TechId; dues: Due[] };
type TechId = "Ravinder" | "Mukesh" | "Sunil" | "Deepak";

const SITES: Site[] = [
  { id: "AGM", name: "Aravali Galleria Mall", kind: "Mall", area: "MG Road", x: 440, y: 140, ext: 186, amc: 420000, contact: "Rohit Malhotra, facility head", tech: "Ravinder", dues: [{ what: "Hydrant pump test", days: -3, kind: "Test" }, { what: "ABC 6 kg refills", days: 5, count: 42, kind: "Refill" }, { what: "Fire NOC renewal", days: 22, kind: "NOC" }] },
  { id: "SMH", name: "Sanjivani Multispeciality Hospital", kind: "Hospital", area: "Sector 38", x: 405, y: 238, ext: 214, amc: 380000, contact: "Dr. Neeraj Kapoor, admin", tech: "Sunil", dues: [{ what: "Mock evacuation drill", days: 9, kind: "Drill" }, { what: "Fire NOC renewal", days: 12, kind: "NOC" }, { what: "CO2 4.5 kg refills", days: 14, count: 18, kind: "Refill" }] },
  { id: "KFP", name: "Kaveri Foods Pvt Ltd", kind: "Food plant", area: "IMT Manesar", x: 112, y: 300, ext: 96, amc: 190000, contact: "Anil Bhardwaj, EHS", tech: "Mukesh", dues: [{ what: "Annual safety audit report", days: -6, kind: "Audit" }, { what: "ABC refills", days: 18, count: 20, kind: "Refill" }] },
  { id: "PAC", name: "Pragati Auto Components", kind: "Factory", area: "IMT Manesar Sec 8", x: 80, y: 252, ext: 132, amc: 240000, contact: "Sanjay Rathee, plant head", tech: "Mukesh", dues: [{ what: "Cylinder hydro test", days: 7, count: 24, kind: "Test" }, { what: "ABC refills", days: 25, count: 30, kind: "Refill" }] },
  { id: "SBP", name: "Skyline Business Park, Tower B", kind: "Office tower", area: "Cyber City", x: 335, y: 118, ext: 156, amc: 310000, contact: "Kavita Arora, FM", tech: "Ravinder", dues: [{ what: "Smoke detector test, floors 14–15", days: 4, kind: "Test" }, { what: "ABC refills", days: 28, count: 12, kind: "Refill" }] },
  { id: "SRV", name: "Shri Ram Vidya Niketan", kind: "School", area: "Sector 56", x: 478, y: 262, ext: 64, amc: 85000, contact: "Anjali Sehgal, principal", tech: "Sunil", dues: [{ what: "Fire drill with 1,400 students", days: 6, kind: "Drill" }, { what: "Fire NOC renewal", days: 41, kind: "NOC" }] },
  { id: "NCC", name: "Northstar Call Centre", kind: "BPO", area: "Udyog Vihar Ph 4", x: 248, y: 92, ext: 88, amc: 120000, contact: "Manoj Tiwari, admin", tech: "Ravinder", dues: [{ what: "Annual refill, all units", days: -2, count: 88, kind: "Refill" }] },
  { id: "BLP", name: "Bilaspur Logistics Park, Shed 3", kind: "Warehouse", area: "Bilaspur", x: 58, y: 378, ext: 74, amc: 140000, contact: "Gurmeet Singh, warehouse manager", tech: "Mukesh", dues: [{ what: "Sprinkler flow test", days: 16, kind: "Test" }, { what: "ABC refills", days: 30, count: 14, kind: "Refill" }] },
  { id: "HSC", name: "Hotel Saffron Courtyard", kind: "Hotel", area: "Sohna Road", x: 372, y: 330, ext: 58, amc: 95000, contact: "Ashish Chauhan, chief engineer", tech: "Sunil", dues: [{ what: "Kitchen hood suppression service", days: 3, kind: "Test" }, { what: "K-class refills", days: 20, count: 10, kind: "Refill" }] },
  { id: "PVA", name: "Palm Vista Apartments RWA", kind: "Housing society", area: "Sector 84", x: 168, y: 188, ext: 120, amc: 110000, contact: "Col. R.S. Dahiya (retd), RWA president", tech: "Sunil", dues: [{ what: "Fire NOC renewal", days: -9, kind: "NOC" }, { what: "Wet riser pump test", days: 10, kind: "Test" }] },
  { id: "SPL", name: "Shakti Paints Ltd", kind: "Chemical plant", area: "Faridabad Sec 24", x: 662, y: 330, ext: 168, amc: 360000, contact: "Ritesh Garg, EHS", tech: "Deepak", dues: [{ what: "Foam concentrate top-up", days: 13, count: 6, kind: "Refill" }, { what: "Quarterly EHS audit", days: 27, kind: "Audit" }] },
  { id: "IDC", name: "Ironvault Data Centre", kind: "Data centre", area: "Sector 37", x: 300, y: 252, ext: 42, amc: 260000, contact: "Pranav Iyer, DC ops", tech: "Ravinder", dues: [{ what: "FM-200 cylinder weighing", days: 8, kind: "Test" }, { what: "VESDA detector test", days: 8, kind: "Test" }] },
];

const HQ = { x: 285, y: 150 };
const ROUTES: Record<Exclude<TechId, "Deepak">, { color: string; stops: string[] }> = {
  Ravinder: { color: "var(--d-accent)", stops: ["NCC", "SBP", "AGM"] },
  Mukesh: { color: "var(--d-warn)", stops: ["PAC", "KFP", "BLP"] },
  Sunil: { color: "var(--d-info)", stops: ["HSC", "SMH", "SRV"] },
};

function urgency(s: Site) {
  return Math.min(...s.dues.map((d) => d.days));
}
function urgencyTone(days: number): Tone {
  return days < 0 ? "late" : days <= 7 ? "warn" : days <= 30 ? "info" : "ok";
}
function dueLabel(days: number) {
  return days < 0 ? `${-days}d overdue` : days === 0 ? "today" : `in ${days}d`;
}

type Bill = { id: string; site: string; work: string; amount: number; days: number };
const BILLS: Bill[] = [
  { id: "AG/Q3/118", site: "Aravali Galleria Mall", work: "AMC Q3 + 38 refills", amount: 142800, days: 41 },
  { id: "AG/Q3/121", site: "Skyline Business Park", work: "AMC Q3", amount: 77500, days: 36 },
  { id: "AG/Q2/096", site: "Palm Vista Apartments RWA", work: "AMC Q2 + pump repair", amount: 64200, days: 98 },
  { id: "AG/Q3/127", site: "Kaveri Foods Pvt Ltd", work: "AMC Q3 + audit fee", amount: 112500, days: 22 },
  { id: "AG/Q3/130", site: "Shakti Paints Ltd", work: "AMC Q3 + foam test", amount: 128000, days: 18 },
  { id: "AG/Q2/104", site: "Hotel Saffron Courtyard", work: "Hood suppression refill", amount: 46800, days: 77 },
  { id: "AG/Q3/134", site: "Ironvault Data Centre", work: "AMC Q3", amount: 65000, days: 12 },
  { id: "AG/Q3/112", site: "Northstar Call Centre", work: "AMC Q3", amount: 30000, days: 63 },
];
const TO_RAISE = [
  { id: "TR1", title: "Sanjivani Hospital · Q3 AMC + 22 CO2 refills", sub: "Service sheets signed 14 Dec", amount: "₹1,18,400" },
  { id: "TR2", title: "Pragati Auto · cylinder hydro test advance", sub: "50% before 24 cylinders go to the test centre", amount: "₹21,600" },
  { id: "TR3", title: "Shri Ram Vidya Niketan · fire drill + training", sub: "1,400 students, 2 sessions", amount: "₹18,000" },
];

const team: TeamMember[] = [
  { name: "Vikas Yadav", role: "Managing director, ex-Haryana Fire Service", status: "Busy", load: 90, focus: "Two NOC files and the Kaveri audit report", tasks: [{ title: "Sign Kaveri audit report", due: "11:00" }, { title: "CFO office for Palm Vista NOC", due: "2:30" }, { title: "Sanjivani NOC documents", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2011" },
  { name: "Ravinder Kumar", role: "Senior technician", status: "In field", load: 86, focus: "Udyog Vihar → Cyber City → MG Road", tasks: [{ title: "Northstar annual refill, 88 units", due: "11:30" }, { title: "Skyline smoke detector test", due: "2:00" }, { title: "Galleria pump test", due: "4:30" }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
  { name: "Mukesh Saini", role: "Technician", status: "In field", load: 78, focus: "Manesar loop and Bilaspur", tasks: [{ title: "Pragati cylinder pickup", due: "10:30", done: true }, { title: "Kaveri refill survey", due: "1:00" }, { title: "Bilaspur sprinkler pre-check", due: "4:00" }], week: [1, 1, 1, 1, 0, 1], since: "2018" },
  { name: "Sunil Rawat", role: "Technician", status: "In field", load: 82, focus: "Sohna Road, Sector 38, Sector 56", tasks: [{ title: "Saffron hood suppression", due: "10:00", done: true }, { title: "Sanjivani drill rehearsal", due: "1:30" }, { title: "Shri Ram drill plan", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Deepak Bhati", role: "Technician, Faridabad", status: "On leave", load: 10, focus: "Back Monday", tasks: [{ title: "Shakti foam top-up", due: "Mon" }], week: [1, 1, 1, 0, 0, 0], since: "2021" },
  { name: "Shalini Verma", role: "EHS auditor", status: "Busy", load: 88, focus: "Kaveri Foods report, 6 gaps found", tasks: [{ title: "Final report to Vikas", due: "10:30", done: true }, { title: "Quote for 6 gaps", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2020" },
  { name: "Pooja Kataria", role: "Office, AMC billing and NOC files", status: "On floor", load: 74, focus: "3 invoices to raise, NOC paperwork", tasks: [{ title: "Raise Sanjivani invoice", due: "today" }, { title: "Palm Vista NOC challan", due: "12:00" }], week: [1, 1, 1, 1, 1, 0], since: "2017" },
];

const agents: WorkforceAgent[] = [
  { name: "Due Watcher", role: "Tracks every refill, test, NOC and audit date across 64 sites", icon: CalendarClock, status: "Needs you", runsToday: 4, hoursSaved: 6, accuracy: 96, last: "8 min ago", skills: ["Due register", "NBC 2016", "WhatsApp"], schedule: "Daily 7 AM", inbox: [{ title: "Palm Vista NOC lapsed 9 days ago", detail: "Insurer may refuse a claim. CFO inspection slot available Tuesday 11 AM." }], log: ["4 sites overdue, 9 due this week", "Sent 30-day notices to 3 NOC clients", "Added 240 refills to December plan"] },
  { name: "Route Planner", role: "Builds technician routes around the most urgent dues", icon: Route, status: "Running", runsToday: 2, hoursSaved: 3, accuracy: 91, last: "6:45 AM", skills: ["Google Maps", "Traffic", "Van stock"], schedule: "Daily 6:30 AM", log: ["3 routes, 9 stops, 142 km", "Kept Manesar loop off NH-48 till 10", "Loaded 60 ABC cylinders on Ravinder's van"] },
  { name: "Audit Writer", role: "Turns site checklists and photos into the audit report", icon: ClipboardCheck, status: "Running", runsToday: 1, hoursSaved: 5, accuracy: 92, last: "10:20 AM", skills: ["Photos", "IS 2190", "Factory Act"], schedule: "After every site audit", log: ["Kaveri Foods report: 6 gaps, 2 critical", "Drafted ₹2.8 L quote for the gaps", "Shared photos with Anil Bhardwaj"] },
  { name: "AMC Biller", role: "Raises AMC and service invoices from signed service sheets", icon: IndianRupee, status: "Needs you", runsToday: 3, hoursSaved: 2.5, accuracy: 98, last: "11:00 AM", skills: ["Tally", "GST", "Service sheets"], schedule: "When a service sheet is signed", inbox: [{ title: "3 invoices ready, ₹1.58 L", detail: "Sanjivani, Pragati advance, Shri Ram drill." }], log: ["Palm Vista at 98 days, escalated", "Reminded Saffron for ₹46,800", "Matched Kaveri RTGS"] },
];

const integrations: Integration[] = [
  { name: "Haryana Fire Service portal", category: "Compliance", status: "Connected", detail: "NOC applications and inspection slots.", synced: "30 min ago", records: "21 NOC files", mark: "HFS", color: "#dc2626" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "AMC invoices, receipts and GST.", synced: "6 min ago", records: "3,210 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Client reminders, service sheets, technician groups.", synced: "just now", records: "1,620 chats", mark: "W", color: "#1f9d55" },
  { name: "Google Maps", category: "Routes", status: "Connected", detail: "Live traffic for technician routes.", synced: "live", records: "3 vans", mark: "M", color: "#4285f4" },
  { name: "QR tags on extinguishers", category: "Field", status: "Syncing", detail: "Technicians scan each unit on service.", synced: "running", records: "4,860 units", mark: "QR", color: "#f59e0b" },
  { name: "Insurer risk portal", category: "Insurance", status: "Available", detail: "Share NOC and audit status with clients' insurers.", synced: "—", records: "—", mark: "IN", color: "#64748b" },
];

/* ============================================================
   Config
   ============================================================ */

const baseConfig: DeskConfig = {
  slug: "fire-safety-ehs",
  company: "Agnirakshak Safety Services",
  brand: "Agnirakshak",
  city: "Gurugram",
  state: "HR",
  icon: Flame,
  tagline: "64 client sites · 4,860 extinguishers under AMC · 4 technicians and 2 auditors",
  owner: { name: "Vikas Yadav", first: "Vikas", initials: "VY", role: "Managing director" },
  theme: {
    variant: "inbox",
    paper: "#faf6f3",
    panel: "#ffffff",
    sunk: "#f3ece7",
    ink: "#241a17",
    mute: "#74665f",
    line: "#eadfd8",
    accent: "#d32f2f",
    accentInk: "#ffffff",
    soft: "#fce8e6",
    ok: "#2e7d4f",
    warn: "#c77700",
    late: "#8b1a1a",
    info: "#3b5b8c",
    heading: "display",
    radius: 14,
  },
  brief:
    "Palm Vista's fire NOC lapsed 9 days ago and Sanjivani Hospital's runs out in 12. Both need a CFO inspection booked this week. The Kaveri Foods audit report is 6 days late; it found 6 gaps and the ₹2.8 L quote is ready. Three technicians are out on 9 stops.",
  pulse: [
    { label: "Sites overdue", value: "4", delta: "+1", good: false, trend: [2, 2, 3, 3, 3, 3, 4], tone: "late", module: "map" },
    { label: "NOCs in 30 days", value: "2 + 1 lapsed", delta: "+1", good: false, trend: [1, 1, 2, 2, 2, 3, 3], tone: "warn", module: "dues" },
    { label: "Refills due in 30 days", value: "240", delta: "+52", trend: [140, 160, 172, 190, 205, 220, 240], module: "dues" },
    { label: "Stops today", value: "9", delta: "142 km", trend: [7, 8, 9, 8, 10, 9, 9], tone: "info", module: "routes" },
    { label: "AMC dues", value: "₹6.67 L", delta: "-5%", good: true, trend: [7.6, 7.4, 7.2, 7.0, 6.9, 6.8, 6.67], tone: "warn", module: "amc" },
  ],
  decisions: [
    { id: "f1", kind: "Risk", from: "Due Watcher", title: "Palm Vista's fire NOC lapsed 9 days ago", context: "16-storey society, 480 flats. The insurer can refuse a claim without a valid NOC. Pump test is also due in 10 days.", recommendation: "Book Tuesday's 11 AM CFO slot and do the pump test Monday so it's on record for the inspection.", module: "map", approveLabel: "Book CFO slot" },
    { id: "f2", kind: "Money", from: "Audit Writer", title: "Send Kaveri Foods the ₹2.8 L quote for 6 audit gaps", context: "2 critical: blocked exit near the fryer line and no flame detector in the LPG bank. The report is 6 days late already.", recommendation: "Send the report and quote together today, with the 2 critical fixes priced separately so they can approve those first.", impact: "₹2.8 L", module: "dues", approveLabel: "Send report + quote" },
    { id: "f3", kind: "Approve", from: "Pooja Kataria", title: "Aravali Galleria AMC renewal at +8%", context: "₹4.2 L a year now. Refill prices from the cylinder vendor went up 11% in October. They renew on 1 Jan.", recommendation: "Offer +6% with a free quarterly drill. They have been with us 7 years and pay in 40 days.", impact: "₹25,200 a year", module: "amc", approveLabel: "Offer +6%" },
    { id: "f4", kind: "People", from: "Route Planner", title: "Saturday overtime for Ravinder and Mukesh", context: "Northstar's 88 refills and Galleria's 42 can't both fit Friday. Deepak is on leave till Monday.", recommendation: "Approve 6 hours each on Saturday, ₹3,600. Clears all overdue refills before Monday.", impact: "₹3,600", module: "routes", approveLabel: "Approve OT" },
    { id: "f5", kind: "Reply", from: "Dr. Neeraj Kapoor", title: "\"Can the mock drill move to after the NOC inspection?\"", context: "Sanjivani wants to avoid disturbing ICU patients twice. NOC runs out in 12 days.", recommendation: "No: the CFO will ask for the drill record. Offer a non-ICU drill on Wednesday at 7 AM instead.", module: "map", approveLabel: "Send reply" },
  ],
  agenda: [
    { at: 8, title: "Vans out", detail: "3 routes, 9 stops", tone: "accent", module: "routes" },
    { at: 11, title: "Sign Kaveri audit report", detail: "6 gaps, 2 critical", tone: "late", module: "dues" },
    { at: 14.5, title: "CFO office, Sector 29", detail: "Palm Vista NOC file", tone: "warn", module: "map" },
    { at: 16.5, title: "Galleria pump test", detail: "Ravinder, overdue 3 days", tone: "late", module: "map" },
    { at: 18, title: "Day close", detail: "Service sheets, invoices", tone: "ok", module: "amc" },
  ],
  activity: [
    { time: "11:32 AM", text: "Ravinder scanned 46 of 88 units at Northstar Call Centre", tone: "info" },
    { time: "11:00 AM", text: "AMC Biller: 3 invoices ready, ₹1.58 L", tone: "warn" },
    { time: "10:20 AM", text: "Audit Writer finished the Kaveri Foods report", tone: "ok" },
    { time: "10:05 AM", text: "Hotel Saffron kitchen hood suppression serviced", tone: "ok" },
    { time: "7:00 AM", text: "Due Watcher: Palm Vista NOC now 9 days lapsed", tone: "late" },
  ],
  asks: [
    { q: "Which sites are overdue right now?", a: "4 sites have something past its date.\n\n• Palm Vista Apartments: fire NOC lapsed 9 days\n• Kaveri Foods: annual audit report 6 days late\n• Aravali Galleria Mall: hydrant pump test 3 days late (Ravinder today at 4:30)\n• Northstar Call Centre: annual refill of 88 units 2 days late (in progress, 46 done)\n\nPalm Vista is the serious one. The other three clear by Saturday with overtime.", sources: ["Site due map", "Due register"] },
    { q: "Which fire NOCs need renewing?", a: "3 in the next 30 days, one already lapsed.\n\n• Palm Vista Apartments, Sector 84: lapsed 9 days\n• Sanjivani Hospital, Sector 38: 12 days\n• Aravali Galleria Mall, MG Road: 22 days\n\nShri Ram Vidya Niketan is next at 41 days. Each needs a CFO inspection; Tuesday and Thursday slots are open on the Haryana Fire Service portal.", sources: ["NOC register", "HFS portal"] },
    { q: "How many refills do we need this month?", a: "240 cylinders across 9 sites in the next 30 days.\n\n• Northstar 88 (annual, overdue)\n• Galleria 42, Pragati 30, Kaveri 20, Sanjivani 18 CO2\n• Bilaspur 14, Skyline 12, Saffron 10 K-class, Shakti 6 foam\n\nAt today's vendor rates that's about ₹1.9 L of powder and CO2. Order ABC powder for 180 units this week.", sources: ["Due register", "Van stock"] },
    { q: "Who owes us money?", a: "₹6.67 L across 8 AMC and service bills.\n\n• Palm Vista RWA: ₹64,200, 98 days\n• Hotel Saffron: ₹46,800, 77 days\n• Northstar: ₹30,000, 63 days\n• Galleria: ₹1.43 L, 41 days\n\nAnd ₹1.58 L is ready to invoice today: Sanjivani, Pragati's advance and the Shri Ram drill.", sources: ["Tally", "AMC billing"] },
  ],
  run: {
    label: "Runs every morning at 6:30. You can also run it now.",
    title: "Morning due sweep",
    steps: [
      { text: "Read due dates for 4,860 units across 64 sites", result: "4 sites overdue, 9 due this week" },
      { text: "Check NOC expiry on the HFS portal", result: "1 lapsed, 2 inside 30 days" },
      { text: "Load van stock and technician availability", result: "Deepak on leave, 60 ABC on Ravinder's van" },
      { text: "Build routes around the most urgent", result: "3 routes, 9 stops, 142 km" },
      { text: "Draft client notices and invoices", result: "3 NOC notices, 3 invoices" },
    ],
    outcome: "Book Palm Vista's CFO slot for Tuesday, send Kaveri its report and quote, and approve Saturday overtime. That clears every overdue item by Monday.",
    actions: ["Book Palm Vista CFO slot", "Send Kaveri report + quote", "Approve Saturday OT", "Raise 3 invoices"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

type Store = {
  done: Set<string>;
  setDone: React.Dispatch<React.SetStateAction<Set<string>>>;
  extra: Record<string, TechId>;
  setExtra: React.Dispatch<React.SetStateAction<Record<string, TechId>>>;
};

export default function FireSafetyDesk() {
  const [done, setDone] = React.useState<Set<string>>(new Set());
  const [extra, setExtra] = React.useState<Record<string, TechId>>({});
  const store: Store = { done, setDone, extra, setExtra };
  const overdue = SITES.filter((s) => s.dues.some((d) => d.days < 0 && !done.has(`${s.id}:${d.what}`))).length;

  const config: DeskConfig = {
    ...baseConfig,
    signature: {
      title: "Site due map",
      sub: "Every site with something due in 30 days. Pin size is the number of extinguishers; colour is the most urgent due. Lines are today's technician routes.",
      module: "map",
      render: () => <DueMap store={store} compact />,
    },
  };

  const modules: DeskModule[] = [
    { id: "map", group: "Field", label: "Site due map", count: overdue, title: "Site due map", blurb: "Client sites by urgency, with today's technician routes", icon: MapPin, render: () => <MapModule store={store} /> },
    { id: "dues", group: "Field", label: "Due register", count: SITES.reduce((a, s) => a + s.dues.filter((d) => d.days <= 7).length, 0), title: "Due register", blurb: "Every refill, test, NOC, audit and drill, by date", icon: CalendarClock, render: () => <DuesModule store={store} /> },
    { id: "routes", group: "Field", label: "Technician routes", title: "Technician routes", blurb: "Today's stops per van. Tick a stop when the service sheet is signed.", icon: Route, render: () => <RoutesModule store={store} /> },
    { id: "amc", group: "Money", label: "AMC billing", count: TO_RAISE.length, title: "AMC billing", blurb: "Invoices to raise from signed service sheets, and what clients owe", icon: IndianRupee, render: () => <AmcModule /> },
    { id: "team", group: "Team", label: "People", title: "People", blurb: "Technicians, auditors and the office", icon: Users, render: () => <PeopleModule members={team} unit="jobs" /> },
    { id: "agents", group: "Team", label: "Agents", title: "Agents", blurb: "Four AI agents watching dates, planning routes, writing audits and billing", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", group: "Business", label: "Connections", title: "Connections", blurb: "Fire service portal, Tally, WhatsApp, Maps and QR tags", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: site due map ---------------- */

function DueMap({ store, compact }: { store: Store; compact?: boolean }) {
  const [route, setRoute] = React.useState<"All routes" | "Ravinder" | "Mukesh" | "Sunil" | "Off">("All routes");
  const [open, setOpen] = React.useState<string | null>(null);
  const site = SITES.find((s) => s.id === open) ?? null;
  const live = (s: Site) => {
    const pending = s.dues.filter((d) => !store.done.has(`${s.id}:${d.what}`));
    return pending.length ? Math.min(...pending.map((d) => d.days)) : 99;
  };
  const shownRoutes = (Object.keys(ROUTES) as (keyof typeof ROUTES)[]).filter((t) => route === "All routes" || route === t);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <Segmented size="sm" options={["All routes", "Ravinder", "Mukesh", "Sunil", "Off"] as const} value={route} onChange={setRoute} />
        <div className="flex flex-wrap gap-3 text-[11.5px] text-d-mute">
          {[
            ["Overdue", "late"],
            ["7 days", "warn"],
            ["30 days", "info"],
            ["Done", "ok"],
          ].map(([l, t]) => (
            <span key={l} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: toneVar(t as Tone) }} /> {l}
            </span>
          ))}
        </div>
      </div>
      <div className="overflow-hidden rounded-[12px] border border-d-line" style={{ background: "color-mix(in oklab, var(--d-sunk) 70%, var(--d-panel))" }}>
        <svg viewBox="0 0 720 420" className="block w-full" role="img" aria-label="Map of client sites around Gurugram">
          <defs>
            <pattern id="fs-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M24 0H0V24" fill="none" stroke="var(--d-line)" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="720" height="420" fill="url(#fs-grid)" />
          {/* Aravalli ridge */}
          <path d="M520 20 C 560 120, 540 220, 600 300 S 640 400, 700 410" fill="none" stroke="color-mix(in oklab, var(--d-ok) 30%, transparent)" strokeWidth="26" strokeLinecap="round" />
          {/* NH-48 */}
          <path d="M520 10 L 330 140 L 200 220 L 30 390" fill="none" stroke="var(--d-mute)" strokeOpacity="0.45" strokeWidth="5" />
          {/* Golf Course Road, Sohna Road, Dwarka Expressway, Faridabad road */}
          <path d="M420 120 L 470 280" fill="none" stroke="var(--d-mute)" strokeOpacity="0.3" strokeWidth="3" />
          <path d="M360 160 L 380 400" fill="none" stroke="var(--d-mute)" strokeOpacity="0.3" strokeWidth="3" />
          <path d="M300 30 L 150 230" fill="none" stroke="var(--d-mute)" strokeOpacity="0.3" strokeWidth="3" />
          <path d="M470 200 L 700 320" fill="none" stroke="var(--d-mute)" strokeOpacity="0.3" strokeWidth="3" />
          <text x="470" y="34" fontSize="11" fill="var(--d-mute)">NH-48 to Delhi</text>
          <text x="40" y="410" fontSize="11" fill="var(--d-mute)">to Jaipur</text>
          <text x="560" y="250" fontSize="10.5" fill="var(--d-mute)" opacity="0.8">Aravallis</text>
          {route !== "Off" &&
            shownRoutes.map((t) => {
              const pts = [HQ, ...ROUTES[t].stops.map((id) => SITES.find((s) => s.id === id)!)];
              return (
                <polyline
                  key={t}
                  points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
                  fill="none"
                  stroke={ROUTES[t].color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="desk-flow"
                  opacity="0.85"
                />
              );
            })}
          <g>
            <rect x={HQ.x - 9} y={HQ.y - 9} width="18" height="18" rx="4" fill="var(--d-ink)" />
            <text x={HQ.x + 13} y={HQ.y + 4} fontSize="11" fontWeight="600" fill="var(--d-ink)">
              HQ
            </text>
          </g>
          {SITES.map((s) => {
            const u = live(s);
            const tone = u === 99 ? "ok" : urgencyTone(u);
            const r = 6 + Math.sqrt(s.ext) * 0.75;
            return (
              <g key={s.id} className="cursor-pointer" onClick={() => setOpen(s.id)}>
                {u < 0 && (
                  <circle cx={s.x} cy={s.y} r={r} fill="none" stroke={toneVar(tone)} strokeWidth="2">
                    <animate attributeName="r" from={r} to={r + 12} dur="1.6s" repeatCount="indefinite" />
                    <animate attributeName="opacity" from="0.7" to="0" dur="1.6s" repeatCount="indefinite" />
                  </circle>
                )}
                <circle cx={s.x} cy={s.y} r={r} fill={toneVar(tone)} fillOpacity="0.9" stroke="var(--d-panel)" strokeWidth="2.5" />
                <text x={s.x} y={s.y + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fff">
                  {s.ext}
                </text>
                {!compact && (
                  <text x={s.x + r + 5} y={s.y + 4} fontSize="11" fill="var(--d-ink)">
                    {s.name.split(" ").slice(0, 2).join(" ")}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      {compact && (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {[...SITES]
            .sort((a, b) => live(a) - live(b))
            .slice(0, 4)
            .map((s) => (
              <li key={s.id}>
                <button type="button" onClick={() => setOpen(s.id)} className="flex w-full items-center gap-2 rounded-[10px] border border-d-line px-3 py-2 text-left text-[12.5px] hover:bg-d-sunk">
                  <span className="h-2 w-2 rounded-full" style={{ background: toneVar(urgencyTone(live(s))) }} />
                  <span className="min-w-0 flex-1 truncate font-medium">{s.name}</span>
                  <span className="font-mono text-[11px] text-d-mute">{live(s) === 99 ? "done" : dueLabel(live(s))}</span>
                </button>
              </li>
            ))}
        </ul>
      )}
      <SiteSheet site={site} store={store} onClose={() => setOpen(null)} />
    </div>
  );
}

function SiteSheet({ site, store, onClose }: { site: Site | null; store: Store; onClose: () => void }) {
  const desk = useDesk();
  const routed = site ? (Object.keys(ROUTES) as (keyof typeof ROUTES)[]).find((t) => ROUTES[t].stops.includes(site.id)) ?? store.extra[site.id] : undefined;
  return (
    <Sheet
      open={!!site}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={site ? `${site.kind} · ${site.area}` : ""}
      title={site?.name ?? ""}
      sub={site ? `${site.ext} extinguishers · AMC ${inr(site.amc)} a year · ${site.contact}` : ""}
      footer={
        site && (
          <>
            <Btn
              icon={Route}
              disabled={!!routed}
              onClick={() => {
                store.setExtra((e) => ({ ...e, [site.id]: site.tech }));
                toast.success(`Added to ${site.tech}'s route`, { description: "Route Planner re-ordered the stops for traffic." });
                desk.log(`${site.name} added to ${site.tech}'s route`, "info");
              }}
            >
              {routed ? `On ${routed}'s route today` : `Add to ${site.tech}'s route`}
            </Btn>
            <Btn
              variant="solid"
              icon={Send}
              onClick={() => {
                toast.success("Notice sent on WhatsApp", { description: `${site.contact.split(",")[0]} gets the due list, our quote and a slot to confirm.` });
                desk.log(`Due notice sent to ${site.name}`, "info");
              }}
            >
              Send due notice + quote
            </Btn>
          </>
        )
      }
    >
      {site && (
        <div className="space-y-5">
          <KV items={[{ k: "Technician", v: site.tech }, { k: "Most urgent", v: dueLabel(urgency(site)) }, { k: "Extinguishers", v: site.ext }, { k: "AMC", v: inr(site.amc) }]} />
          <div>
            <p className="mb-2 text-[12px] font-medium text-d-mute">What&apos;s due</p>
            <ul className="space-y-1.5">
              {site.dues.map((d) => {
                const key = `${site.id}:${d.what}`;
                const isDone = store.done.has(key);
                return (
                  <li key={d.what} className={cn("flex items-center gap-3 rounded-[10px] border border-d-line px-3 py-2", isDone && "opacity-60")}>
                    <span className="min-w-0 flex-1">
                      <span className={cn("block text-[13px] font-medium", isDone && "line-through")}>
                        {d.what}
                        {d.count ? ` · ${d.count} units` : ""}
                      </span>
                      <span className="block text-[11.5px] text-d-mute">{d.kind}</span>
                    </span>
                    <Pill tone={isDone ? "ok" : urgencyTone(d.days)}>{isDone ? "done" : dueLabel(d.days)}</Pill>
                    {!isDone && (
                      <Btn
                        size="sm"
                        variant="soft"
                        icon={CheckCheck}
                        onClick={() => {
                          store.setDone((s) => new Set(s).add(key));
                          toast.success(`${d.what} done`, { description: `${site.name} · service sheet signed, next date set` });
                          desk.log(`${site.name}: ${d.what} done`, "ok");
                        }}
                      >
                        Done
                      </Btn>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </Sheet>
  );
}

function MapModule({ store }: { store: Store }) {
  const vans = useDrift(142, 1.5, 3000);
  const overdue = SITES.filter((s) => s.dues.some((d) => d.days < 0 && !store.done.has(`${s.id}:${d.what}`))).length;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sites overdue" value={overdue} hint="of 64 under contract" icon={AlertTriangle} tone="late" />
        <Stat label="Due in 7 days" value={SITES.filter((s) => s.dues.some((d) => d.days >= 0 && d.days <= 7)).length + " sites"} icon={CalendarClock} tone="warn" />
        <Stat label="NOCs in 30 days" value="2 + 1 lapsed" icon={FileBadge} />
        <Stat label="Van km today" value={`${Math.round(vans)} km`} hint="3 vans out" icon={Route} tone="info" />
      </div>
      <Panel live title="Site due map" sub="Click a pin for its dues. Toggle routes to see each technician's day.">
        <DueMap store={store} />
      </Panel>
    </div>
  );
}

/* ---------------- Due register ---------------- */

type DueRow = Due & { key: string; site: Site };

function DuesModule({ store }: { store: Store }) {
  const desk = useDesk();
  const rows: DueRow[] = SITES.flatMap((s) => s.dues.map((d) => ({ ...d, key: `${s.id}:${d.what}`, site: s }))).sort((a, b) => a.days - b.days);
  const kinds = ["Refill", "NOC", "Test", "Audit", "Drill"] as const;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Items in 30 days" value={rows.filter((r) => r.days <= 30).length} icon={CalendarClock} />
        <Stat label="Cylinders to refill" value={rows.filter((r) => r.kind === "Refill").reduce((a, r) => a + (r.count ?? 0), 0)} hint="about ₹1.9 L of powder and CO2" icon={FlameKindling} tone="warn" />
        <Stat label="Done this week" value={38 + store.done.size} delta="+12%" icon={CheckCheck} tone="ok" />
      </div>
      <Panel title="Everything due" sub="Select rows to send clients a notice in one go">
        <DataTable
          rows={rows}
          rowKey={(r) => r.key}
          search={(r) => `${r.site.name} ${r.what} ${r.site.area}`}
          searchPlaceholder="Search site or item"
          filter={{ get: (r) => r.kind, options: [...kinds] }}
          bulk={[{ label: "Send due notices", run: (k) => { toast.success(`${k.length} notices sent`, { description: "On WhatsApp with dates and quotes." }); desk.log(`${k.length} due notices sent`, "info"); } }]}
          columns={[
            { key: "site", label: "Site", render: (r) => <span className="font-medium">{r.site.name}</span>, sort: (r) => r.site.name },
            { key: "what", label: "Due", render: (r) => <span>{r.what}{r.count ? <span className="text-d-mute"> · {r.count}</span> : null}</span> },
            { key: "kind", label: "Type", render: (r) => <Pill tone="neutral">{r.kind}</Pill>, wide: true },
            { key: "tech", label: "Technician", render: (r) => <span className="text-d-mute">{r.site.tech}</span>, wide: true },
            { key: "when", label: "When", align: "right", render: (r) => (store.done.has(r.key) ? <Pill tone="ok">done</Pill> : <Pill tone={urgencyTone(r.days)}>{dueLabel(r.days)}</Pill>), sort: (r) => r.days },
          ]}
        />
      </Panel>
      <Panel title="Due by week" sub="All 64 sites, next 6 weeks">
        <Bars height={180} data={["Overdue", "This wk", "Next wk", "Wk 3", "Wk 4", "Wk 5"].map((label, i) => ({ label, value: [4, 11, 9, 14, 8, 12][i], tone: i === 0 ? ("late" as const) : i === 1 ? ("warn" as const) : ("accent" as const) }))} />
      </Panel>
    </div>
  );
}

/* ---------------- Technician routes ---------------- */

function RoutesModule({ store }: { store: Store }) {
  const desk = useDesk();
  const [visited, setVisited] = React.useState<Set<string>>(new Set(["Mukesh:PAC", "Sunil:HSC"]));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-3">
        {(Object.keys(ROUTES) as (keyof typeof ROUTES)[]).map((t) => {
          const stops = [...ROUTES[t].stops, ...Object.entries(store.extra).filter(([id, tech]) => tech === t && !ROUTES[t].stops.includes(id)).map(([id]) => id)];
          const done = stops.filter((id) => visited.has(`${t}:${id}`)).length;
          return (
            <Panel key={t} title={t} sub={`${stops.length} stops · ${done} done`} action={<span className="h-3 w-3 rounded-full" style={{ background: ROUTES[t].color }} />}>
              <Meter value={done} max={stops.length} className="mb-3" />
              <Checklist
                items={stops.map((id) => {
                  const s = SITES.find((x) => x.id === id)!;
                  return { id, label: s.name, sub: `${s.area} · ${s.dues.map((d) => d.what).join(", ")}`, done: visited.has(`${t}:${id}`) };
                })}
                onToggle={(id) => {
                  const key = `${t}:${id}`;
                  setVisited((v) => {
                    const n = new Set(v);
                    if (n.has(key)) n.delete(key);
                    else n.add(key);
                    return n;
                  });
                  if (!visited.has(key)) {
                    toast.success(`${t} closed a stop`, { description: `${SITES.find((x) => x.id === id)?.name}: service sheet signed on the app.` });
                    desk.log(`${t} finished at ${SITES.find((x) => x.id === id)?.name}`, "ok");
                  }
                }}
              />
              <Btn
                size="sm"
                variant="ghost"
                icon={MessageCircle}
                className="mt-2"
                onClick={() => {
                  toast(`Message sent to ${t}`, { description: "Next stop details and client contact on WhatsApp." });
                }}
              >
                Message {t}
              </Btn>
            </Panel>
          );
        })}
      </div>
      <Panel title="Van stock" sub="Loaded at 7:30 AM">
        <ul className="grid gap-3 sm:grid-cols-3">
          {[
            { v: "Ravinder · HR 26 FK 4471", items: [["ABC 6 kg", 60, 80], ["CO2 4.5 kg", 8, 20], ["Smoke detectors", 12, 20]] },
            { v: "Mukesh · HR 55 AQ 2190", items: [["ABC 6 kg", 34, 80], ["CO2 4.5 kg", 14, 20], ["Hydro test caps", 24, 30]] },
            { v: "Sunil · HR 26 EV 8812", items: [["K-class 6 L", 10, 12], ["CO2 4.5 kg", 18, 20], ["Drill kit", 1, 1]] },
          ].map((van) => (
            <li key={van.v} className="rounded-[12px] border border-d-line p-3">
              <p className="mb-2 flex items-center gap-2 text-[13px] font-semibold">
                <Wrench className="h-3.5 w-3.5 text-d-accent" /> {van.v}
              </p>
              {van.items.map(([l, n, m]) => (
                <div key={String(l)} className="mb-1.5 text-[12px]">
                  <p className="flex justify-between">
                    <span>{l}</span>
                    <span className="font-mono">{n}</span>
                  </p>
                  <Meter value={Number(n)} max={Number(m)} height={4} />
                </div>
              ))}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

/* ---------------- AMC billing ---------------- */

function AmcModule() {
  const desk = useDesk();
  const total = BILLS.reduce((a, b) => a + b.amount, 0);
  const bucket = (d: number) => (d <= 30 ? "0–30 days" : d <= 60 ? "31–60 days" : d <= 90 ? "61–90 days" : "90+ days");
  const buckets = ["0–30 days", "31–60 days", "61–90 days", "90+ days"].map((label, i) => ({ label, value: BILLS.filter((b) => bucket(b.days) === label).reduce((a, b) => a + b.amount, 0), tone: (["ok", "info", "warn", "late"] as const)[i] }));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="AMC book" value="₹96 L / yr" delta="+14%" icon={FileBadge} tone="ok" />
        <Stat label="Outstanding" value={inr(total, { compact: true })} hint={`${BILLS.length} bills`} icon={IndianRupee} tone="warn" />
        <Stat label="Ready to invoice" value="₹1.58 L" hint="3 signed service sheets" icon={ClipboardCheck} />
        <Stat label="Renewals in Jan" value="9" hint="₹14.6 L a year" icon={CalendarClock} />
      </div>
      <Panel icon={ClipboardCheck} title="Ready to invoice" sub="From signed service sheets. Approve to raise in Tally with GST and send on WhatsApp.">
        <ApprovalQueue items={TO_RAISE.map((t) => ({ ...t, meta: "signed", tone: "ok" as const }))} approveLabel="Raise invoice" onDecide={(id, d) => d && desk.log(`${id} ${d === "approved" ? "invoiced" : "held"}`, d === "approved" ? "ok" : "warn")} />
      </Panel>
      <Panel title="Ageing" sub="AMC and service bills">
        <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <Panel title="Open bills">
        <DataTable
          rows={BILLS}
          rowKey={(b) => b.id}
          search={(b) => `${b.id} ${b.site}`}
          searchPlaceholder="Search bill or site"
          bulk={[{ label: "Send reminders", run: (k) => { toast.success(`${k.length} reminders sent`); desk.log(`${k.length} AMC reminders sent`, "info"); } }]}
          columns={[
            { key: "id", label: "Bill", render: (b) => <span className="font-mono text-[12px]">{b.id}</span> },
            { key: "site", label: "Site", render: (b) => <span className="font-medium">{b.site}</span>, sort: (b) => b.site },
            { key: "work", label: "For", render: (b) => <span className="text-d-mute">{b.work}</span>, wide: true },
            { key: "amt", label: "Amount", align: "right", render: (b) => <span className="tnum font-mono">{inr(b.amount)}</span>, sort: (b) => b.amount },
            { key: "days", label: "Days", align: "right", render: (b) => <span className="tnum font-mono" style={{ color: b.days > 90 ? "var(--d-late)" : b.days > 60 ? "var(--d-warn)" : undefined }}>{b.days}</span>, sort: (b) => b.days },
          ]}
        />
      </Panel>
    </div>
  );
}
