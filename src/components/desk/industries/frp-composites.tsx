"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Bot,
  CalendarClock,
  Container,
  FlaskConical,
  Flame,
  Hourglass,
  IndianRupee,
  Layers,
  MessageCircle,
  Plug,
  ScrollText,
  Thermometer,
  Timer,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, HBars } from "../charts";
import { DataTable, Gantt, type GanttRow } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Narmada Fibreglass Industries, Vadodara. Fictional FRP moulder.
   The cure clock runs fast: one second on screen is one minute on the floor.
   ============================================================ */

const PHASES = ["Waxing", "Gelcoat", "Lay-up", "Curing", "Ready", "Idle"] as const;
type Phase = (typeof PHASES)[number];
const PHASE_TONE: Record<Phase, Tone> = { Waxing: "neutral", Gelcoat: "info", "Lay-up": "warn", Curing: "accent", Ready: "ok", Idle: "late" };
const NEXT: Partial<Record<Phase, Phase>> = { Waxing: "Gelcoat", Gelcoat: "Lay-up", "Lay-up": "Curing", Curing: "Ready" };
const DUR: Record<Phase, number> = { Waxing: 30, Gelcoat: 25, "Lay-up": 60, Curing: 120, Ready: 0, Idle: 0 };

type Mould = {
  id: string;
  name: string;
  bay: "Bay 1" | "Bay 2" | "Oven";
  phase: Phase;
  elapsed: number;
  dur: number;
  job?: string;
  customer?: string;
  resin: string;
  gelcoat: string;
  operator: string;
  shots: number;
  note?: string;
  /** bookings today, hours on a 6 AM – 10 PM day */
  book: { from: number; to: number; label: string }[];
};

const SEED: Mould[] = [
  { id: "M01", name: "Vertical tank 10 KL", bay: "Bay 1", phase: "Curing", elapsed: 140, dur: 240, job: "SO-512", customer: "Sabarmati Chemicals", resin: "VE-1121 vinyl ester", gelcoat: "GC-2210 white", operator: "Ramesh Vasava", shots: 212, book: [{ from: 6, to: 15, label: "SO-512 tank 2 of 4" }, { from: 16, to: 22, label: "SO-512 tank 3" }] },
  { id: "M02", name: "Vertical tank 5 KL", bay: "Bay 1", phase: "Lay-up", elapsed: 35, dur: 75, job: "SO-514", customer: "Vapi Effluent Co-op", resin: "IS-0934 isophthalic", gelcoat: "GC-2210 white", operator: "Dinesh Rathwa", shots: 388, book: [{ from: 9, to: 17, label: "SO-514 tank 4 of 6" }, { from: 18, to: 22, label: "Wax + gelcoat tank 5" }] },
  { id: "M03", name: "Grating 38 mm, panel A", bay: "Oven", phase: "Curing", elapsed: 52, dur: 90, job: "SO-517", customer: "Dahej Petrochem Terminals", resin: "IS-0934 isophthalic", gelcoat: "Grey pigment", operator: "Kalpesh Baria", shots: 1420, book: [{ from: 6, to: 22, label: "SO-517 grating, 4 shots" }] },
  { id: "M04", name: "Grating 25 mm", bay: "Oven", phase: "Gelcoat", elapsed: 10, dur: 25, job: "SO-517", customer: "Dahej Petrochem Terminals", resin: "IS-0934 isophthalic", gelcoat: "Grey pigment", operator: "Kalpesh Baria", shots: 980, book: [{ from: 8, to: 20, label: "SO-517 stair treads" }] },
  { id: "M05", name: "Manhole cover 600 mm", bay: "Bay 2", phase: "Ready", elapsed: 145, dur: 120, job: "SO-520", customer: "Mahi Nagar Palika", resin: "IS-0934 isophthalic", gelcoat: "GC-2214 grey", operator: "Sanjay Tadvi", shots: 2210, note: "Cured 25 minutes ago, waiting for demould", book: [{ from: 6, to: 12, label: "SO-520 covers ×8" }, { from: 13, to: 21, label: "SO-520 covers ×8" }] },
  { id: "M06", name: "Cable tray 300 mm", bay: "Bay 2", phase: "Curing", elapsed: 30, dur: 120, job: "SO-519", customer: "Halol Pharma Park", resin: "IS-0934 isophthalic", gelcoat: "GC-2210 white", operator: "Sanjay Tadvi", shots: 640, book: [{ from: 10, to: 18, label: "SO-519 trays" }] },
  { id: "M07", name: "Scrubber shell 1.5 m", bay: "Bay 1", phase: "Lay-up", elapsed: 80, dur: 150, job: "SO-509", customer: "Bharuch Salt & Chem", resin: "VE-1108 vinyl ester", gelcoat: "C-veil liner", operator: "Ramesh Vasava", shots: 46, note: "Using VE-1108, which expires in 9 days", book: [{ from: 7, to: 19, label: "SO-509 shell 2 of 2" }] },
  { id: "M08", name: "Fan stack, 2.4 m", bay: "Bay 1", phase: "Idle", elapsed: 0, dur: 0, job: "SO-521", customer: "Shreeji Cooling Systems", resin: "IS-0934 isophthalic", gelcoat: "GC-2210 white", operator: "Dinesh Rathwa", shots: 118, note: "Booked from 2 PM", book: [{ from: 14, to: 22, label: "SO-521 fan stack 3 of 8" }] },
  { id: "M09", name: "Septic tank 2 KL", bay: "Bay 2", phase: "Curing", elapsed: 200, dur: 240, resin: "IS-0934 isophthalic", gelcoat: "GC-2210 white", operator: "Mukesh Rathod", shots: 530, note: "Stock build for dealers", book: [{ from: 6, to: 14, label: "Stock tank" }] },
  { id: "M10", name: "Door skin 7 ft", bay: "Bay 2", phase: "Waxing", elapsed: 15, dur: 30, job: "SO-522", customer: "Anand Builders", resin: "IS-0934 isophthalic", gelcoat: "GC-2210 white", operator: "Mukesh Rathod", shots: 760, book: [{ from: 11, to: 20, label: "SO-522 door skins ×6" }] },
  { id: "M11", name: "Dome cover 2 m", bay: "Bay 1", phase: "Idle", elapsed: 0, dur: 0, resin: "—", gelcoat: "—", operator: "—", shots: 304, note: "Gelcoat surface cracked; needs mould repair", book: [] },
  { id: "M12", name: "Grating 38 mm, panel B", bay: "Oven", phase: "Lay-up", elapsed: 20, dur: 45, job: "SO-517", customer: "Dahej Petrochem Terminals", resin: "IS-0934 isophthalic", gelcoat: "Grey pigment", operator: "Kalpesh Baria", shots: 1310, book: [{ from: 6, to: 22, label: "SO-517 grating, 4 shots" }] },
];

type Order = { no: string; customer: string; city: string; item: string; qty: number; done: number; unit: string; value: number; due: string; status: "In moulding" | "Finishing" | "Ready to ship" | "Quoted" | "Hold"; via: string };
const ORDERS: Order[] = [
  { no: "SO-509", customer: "Bharuch Salt & Chem", city: "Bharuch", item: "Scrubber shell 1.5 m, VE liner", qty: 2, done: 1, unit: "nos", value: 1480000, due: "24 Dec", status: "In moulding", via: "Repeat" },
  { no: "SO-512", customer: "Sabarmati Chemicals", city: "Ankleshwar", item: "Vertical HCl tank 10 KL", qty: 4, done: 1, unit: "nos", value: 2240000, due: "31 Dec", status: "In moulding", via: "Tender" },
  { no: "SO-514", customer: "Vapi Effluent Co-op", city: "Vapi", item: "Vertical tank 5 KL", qty: 6, done: 3, unit: "nos", value: 1920000, due: "28 Dec", status: "In moulding", via: "IndiaMART" },
  { no: "SO-517", customer: "Dahej Petrochem Terminals", city: "Dahej", item: "Moulded grating 38 mm + treads", qty: 1400, done: 620, unit: "sq m", value: 4620000, due: "10 Jan", status: "In moulding", via: "Repeat" },
  { no: "SO-519", customer: "Halol Pharma Park", city: "Halol", item: "Cable tray 300 mm with covers", qty: 900, done: 380, unit: "m", value: 810000, due: "5 Jan", status: "In moulding", via: "Contractor" },
  { no: "SO-520", customer: "Mahi Nagar Palika", city: "Anand", item: "Manhole cover 600 mm, heavy", qty: 240, done: 168, unit: "nos", value: 1680000, due: "22 Dec", status: "Finishing", via: "Tender" },
  { no: "SO-521", customer: "Shreeji Cooling Systems", city: "Kalol", item: "Fan stack 2.4 m", qty: 8, done: 2, unit: "nos", value: 1200000, due: "15 Jan", status: "In moulding", via: "Repeat" },
  { no: "SO-522", customer: "Anand Builders", city: "Vadodara", item: "FRP door skin 7 ft", qty: 120, done: 120, unit: "nos", value: 660000, due: "19 Dec", status: "Ready to ship", via: "Walk-in" },
  { no: "Q-318", customer: "Kutch Salt Works", city: "Gandhidham", item: "Brine tank 20 KL × 3", qty: 3, done: 0, unit: "nos", value: 3800000, due: "—", status: "Quoted", via: "IndiaMART" },
];
const ORDER_TONE: Record<Order["status"], Tone> = { "In moulding": "accent", Finishing: "info", "Ready to ship": "ok", Quoted: "neutral", Hold: "late" };
const BOOK_VALUE = ORDERS.filter((o) => o.status !== "Quoted").reduce((a, o) => a + o.value, 0);

type Lot = { lot: string; item: string; kind: "Resin" | "Gelcoat" | "Glass" | "Chemicals"; qty: number; unit: string; need: number; expiresIn: number; test: "Passed" | "Failed" | "Not needed"; supplier: string };
const LOTS: Lot[] = [
  { lot: "IS-0934", item: "Isophthalic resin", kind: "Resin", qty: 3600, unit: "kg", need: 2900, expiresIn: 112, test: "Passed", supplier: "Vadodara Polychem" },
  { lot: "VE-1108", item: "Vinyl ester resin", kind: "Resin", qty: 400, unit: "kg", need: 260, expiresIn: 9, test: "Passed", supplier: "Ankleshwar Resins" },
  { lot: "VE-1121", item: "Vinyl ester resin", kind: "Resin", qty: 700, unit: "kg", need: 820, expiresIn: 128, test: "Passed", supplier: "Ankleshwar Resins" },
  { lot: "GC-2210", item: "Gelcoat, white ISO-NPG", kind: "Gelcoat", qty: 180, unit: "kg", need: 140, expiresIn: 64, test: "Passed", supplier: "Vadodara Polychem" },
  { lot: "GC-2214", item: "Gelcoat, grey", kind: "Gelcoat", qty: 95, unit: "kg", need: 120, expiresIn: 71, test: "Failed", supplier: "Surat Coatings" },
  { lot: "CSM-450", item: "Chopped strand mat 450 gsm", kind: "Glass", qty: 2400, unit: "kg", need: 1900, expiresIn: 999, test: "Not needed", supplier: "Glassfab, Silvassa" },
  { lot: "WR-610", item: "Woven roving 610 gsm", kind: "Glass", qty: 1100, unit: "kg", need: 1250, expiresIn: 999, test: "Not needed", supplier: "Glassfab, Silvassa" },
  { lot: "MEKP-22", item: "MEKP catalyst", kind: "Chemicals", qty: 120, unit: "kg", need: 70, expiresIn: 140, test: "Passed", supplier: "Vadodara Polychem" },
  { lot: "ST-09", item: "Styrene monomer", kind: "Chemicals", qty: 300, unit: "kg", need: 180, expiresIn: 60, test: "Not needed", supplier: "Ankleshwar Resins" },
];

const team: TeamMember[] = [
  { name: "Bhavesh Thakkar", role: "Proprietor", status: "Busy", load: 88, focus: "Kutch brine tank quote and the grey gelcoat failure", tasks: [{ title: "Kutch Salt quote, ₹38 L", due: "12:00" }, { title: "Call Surat Coatings on GC-2214", due: "2:00" }, { title: "Sign Mahi Nagar Palika bill", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2001" },
  { name: "Nilesh Parmar", role: "Production supervisor", status: "On floor", load: 84, focus: "M05 waiting for demould; tank moulds on vinyl ester", tasks: [{ title: "Demould M05", due: "now" }, { title: "Heater on in Bay 2", due: "11:30", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2010" },
  { name: "Ramesh Vasava", role: "Lay-up lead, tanks", status: "On floor", load: 90, focus: "SO-512 tank 2 and SO-509 scrubber", tasks: [{ title: "C-veil liner on scrubber", due: "1:00" }], week: [1, 1, 1, 1, 1, 1], since: "2008" },
  { name: "Kalpesh Baria", role: "Oven & grating line", status: "On floor", load: 78, focus: "4 grating shots today for Dahej", tasks: [{ title: "Barcol check panel A", due: "12:30" }], week: [1, 1, 1, 1, 1, 0], since: "2015" },
  { name: "Pooja Shah", role: "Quality & lab", status: "Busy", load: 72, focus: "Gel time and Barcol tests; GC-2214 failed tack", tasks: [{ title: "Gel time test VE-1121", due: "11:00", done: true }, { title: "Hydro test tank 1 SO-512", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Hiren Joshi", role: "Sales & IndiaMART", status: "In field", load: 66, focus: "Dahej site measurement for phase 2 grating", tasks: [{ title: "Follow up 6 IndiaMART leads", due: "6:00" }], week: [1, 1, 0, 1, 1, 1], since: "2019" },
  { name: "Meena Patel", role: "Accounts & dispatch", status: "Busy", load: 62, focus: "Anand Builders dispatch and tender EMD refunds", tasks: [{ title: "E-way bill SO-522", due: "3:00" }], week: [1, 1, 1, 1, 1, 0], since: "2012" },
];

const agents: WorkforceAgent[] = [
  { name: "Cure Watcher", role: "Tracks every mould's gel and cure time against shop temperature", icon: Timer, status: "Running", runsToday: 64, hoursSaved: 4, accuracy: 93, last: "just now", skills: ["Cure timers", "Temperature", "Barcol"], schedule: "Every 5 minutes", log: ["M05 ready 25 min, idle", "Shop at 18°C, cure times +20%", "M09 ready in about 40 min"] },
  { name: "Mould Booker", role: "Books moulds by the hour against order due dates", icon: CalendarClock, status: "Needs you", runsToday: 5, hoursSaved: 3, accuracy: 90, last: "20 min ago", skills: ["Mould calendar", "Orders", "Shifts"], schedule: "After every demould", inbox: [{ title: "Run M02 on night shift for Vapi?", detail: "Tanks 5 and 6 are due 28 Dec. One night shift saves 2 days." }], log: ["Booked M08 from 2 PM for SO-521", "Moved septic stock tank to tomorrow", "Flagged M11 for repair"] },
  { name: "Shelf-life Keeper", role: "Watches resin and gelcoat lots for expiry and test results", icon: FlaskConical, status: "Needs you", runsToday: 2, hoursSaved: 2, accuracy: 96, last: "9:10 AM", skills: ["Lot register", "Gel time", "Supplier claims"], schedule: "Daily 9 AM", inbox: [{ title: "Use VE-1108 on SO-509 first", detail: "400 kg expires in 9 days; scrubber needs 260 kg." }], log: ["GC-2214 grey failed tack test", "VE-1108: 9 days left", "WR-610 short 150 kg for SO-517"] },
  { name: "Quote Builder", role: "Turns IndiaMART and email enquiries into priced quotes", icon: ScrollText, status: "Running", runsToday: 4, hoursSaved: 3, accuracy: 88, last: "1 h ago", skills: ["Resin rates", "Glass rates", "IndiaMART"], schedule: "On every enquiry", log: ["Kutch Salt 3 × 20 KL: ₹38 L draft", "Answered 6 IndiaMART leads", "Updated resin rate +3%"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Sales bills, purchase and tender EMDs.", synced: "15 min ago", records: "7,640 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "IndiaMART lead manager", category: "Leads", status: "Connected", detail: "Enquiries straight into the quote queue.", synced: "5 min ago", records: "1,320 leads", mark: "IM", color: "#2e3192" },
  { name: "Shop thermometers", category: "Production", status: "Syncing", detail: "Temperature and humidity in both bays and the oven.", synced: "live", records: "3 sensors", mark: "°C", color: "#b7832a" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Customer photos and dispatch updates.", synced: "just now", records: "860 chats", mark: "W", color: "#1f9d55" },
  { name: "GeM / tender portal", category: "Tenders", status: "Available", detail: "Track municipal and PSU tenders for tanks and covers.", synced: "—", records: "—", mark: "GeM", color: "#21667f" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "frp-composites",
  company: "Narmada Fibreglass Industries",
  brand: "Narmada",
  city: "Vadodara",
  state: "GJ",
  icon: Layers,
  tagline: "Tanks, gratings and covers · 12 moulds · 2 shifts · 46 people",
  owner: { name: "Bhavesh Thakkar", first: "Bhavesh", initials: "BT", role: "Proprietor" },
  theme: {
    variant: "ledger",
    paper: "#f3efe4",
    panel: "#faf7ef",
    sunk: "#ebe4d2",
    ink: "#16313b",
    mute: "#5b686d",
    line: "#d8cfb8",
    accent: "#21667f",
    accentInk: "#fffaf0",
    soft: "#dcebef",
    ok: "#3f7d4e",
    warn: "#a87520",
    late: "#b0413e",
    info: "#2a7f9e",
    heading: "serif",
  },
  agenda: [
    { at: 8, title: "Shift start", detail: "Shop at 18°C, heater on in Bay 2", tone: "info", module: "clock" },
    { at: 11, title: "Gel time test", detail: "VE-1121 before tank 3", tone: "accent", module: "materials" },
    { at: 12, title: "Kutch Salt quote", detail: "3 × 20 KL brine tanks, ₹38 L", tone: "warn", module: "orders" },
    { at: 14, title: "M08 fan stack starts", detail: "SO-521, Dinesh", tone: "info", module: "bookings" },
    { at: 16, title: "Hydro test, SO-512 tank 1", detail: "Pooja · 24 h water fill", tone: "ok", module: "orders" },
  ],
  activity: [
    { time: "11:42 AM", text: "Cure Watcher: M05 manhole cover ready, 25 min idle", tone: "warn" },
    { time: "11:10 AM", text: "VE-1121 gel time 18 min at 25°C, passed", tone: "ok" },
    { time: "10:35 AM", text: "GC-2214 grey gelcoat failed tack test; lot on hold", tone: "late" },
    { time: "10:02 AM", text: "IndiaMART: Kutch Salt Works asked for 3 × 20 KL brine tanks", tone: "info" },
    { time: "9:20 AM", text: "Anand Builders: 120 door skins packed", tone: "ok" },
  ],
  asks: [
    { q: "Which moulds are free next?", a: "M05 manhole cover is cured and has sat idle for 25 minutes; demould it now and it's free. M09 septic tank is ready in about 40 minutes, then M01 10 KL tank in about 100. M11 dome cover is out for repair: its gelcoat surface is cracked.\n\nM08 fan stack is booked from 2 PM for Shreeji Cooling.", sources: ["Mould cure clock", "Mould bookings"] },
    { q: "Why are cure times long today?", a: "The shop is at 18°C. Below about 22°C, our isophthalic resin cures roughly 20% slower at the same catalyst level. Bay 2's heater went on at 11:30. The oven line for gratings isn't affected. Pooja suggests 1.8% MEKP instead of 1.5% on tanks until noon temperatures cross 22°C.", sources: ["Shop thermometers", "Lab log"] },
    { q: "What materials will run out first?", a: "Three things:\n• VE-1108 vinyl ester: 400 kg expires in 9 days. Use 260 kg on the Bharuch scrubber first.\n• VE-1121 vinyl ester: 700 kg against 820 kg needed for the Sabarmati HCl tanks. Order 200 kg.\n• Woven roving 610: 1,100 kg against 1,250 kg for Dahej grating.\n\nGC-2214 grey gelcoat failed its tack test and is on hold; Surat Coatings owes a replacement.", sources: ["Resin & gelcoat lots", "Orders"] },
    { q: "Is Dahej on track?", a: "620 of 1,400 sq m of 38 mm grating is done, due 10 Jan. With 3 oven moulds at 4 shots a day we make about 48 sq m a day, so the remaining 780 sq m takes about 16 working days. That lands on 7 Jan, 3 days early, if the grey pigment holds out.", sources: ["Orders", "Mould bookings"] },
    { q: "Draft the Kutch Salt quote note", a: "Draft (not sent):\n\n\"Dear Sir, thank you for your enquiry. For 3 vertical brine tanks of 20 KL, hand lay-up in isophthalic resin with a 2.5 mm C-glass liner, we quote ₹12.67 L each, ₹38.0 L for three, ex-works Vadodara, GST extra. Delivery 5 weeks from PO and drawing approval. Hydro test certificate included. Hiren Joshi, Narmada Fibreglass Industries\"", sources: ["Quote Builder", "Resin rates"] },
  ],
  run: {
    label: "Runs every 5 minutes. You can also run it now.",
    title: "Cure Watcher",
    steps: [
      { text: "Read phase and timer for 12 moulds", result: "5 curing, 3 in lay-up, 1 ready, 2 idle" },
      { text: "Pull shop and oven temperature", result: "Bay 1 18°C, Bay 2 21°C, oven 60°C" },
      { text: "Correct cure times for temperature", result: "Tanks +20%, gratings unchanged" },
      { text: "Match freed moulds to the booking calendar", result: "M05 next shot 12 PM, M08 2 PM" },
      { text: "Alert the floor", result: "1 demould call, 1 catalyst change" },
    ],
    outcome: "M05 has been ready for 25 minutes; demoulding now keeps Mahi Nagar Palika's covers on 22 Dec. Raising MEKP to 1.8% on tank moulds until noon wins back about 30 minutes a shot.",
    actions: ["Demould M05 now", "MEKP 1.8% on tanks", "Book M02 night shift", "Order 200 kg vinyl ester"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function FrpCompositesDesk() {
  const [moulds, setMoulds] = React.useState(SEED);
  const modules: DeskModule[] = [
    { id: "clock", group: "Moulding", label: "Mould cure clock", count: moulds.filter((m) => m.phase === "Ready").length, title: "Mould cure clock", blurb: "Every mould's phase and timer, live, with the shop temperature that drives it", icon: Hourglass, notes: ["Each dial is a mould. The ring fills as the current phase runs; a green dial is cured and waiting to be demoulded.", "One second here is one minute on the floor.", "Click a mould to demould it, extend its cure or move it to the next phase."], render: () => <ClockHome moulds={moulds} setMoulds={setMoulds} /> },
    { id: "bookings", group: "Moulding", label: "Mould bookings", title: "Mould bookings", blurb: "Who has which mould, hour by hour, today", icon: CalendarClock, render: () => <BookingsModule moulds={moulds} /> },
    { id: "orders", group: "Orders", label: "Tank & grating orders", count: ORDERS.filter((o) => o.status !== "Quoted").length, title: "Tank & grating orders", blurb: "Every order with what's moulded, what's left and its due date", icon: Container, render: () => <OrdersModule /> },
    { id: "materials", group: "Orders", label: "Resin & gelcoat", count: LOTS.filter((l) => l.expiresIn < 15 || l.test === "Failed" || l.qty < l.need).length, title: "Resin & gelcoat lots", blurb: "Lots in stock, their shelf life, lab tests and what open orders need", icon: FlaskConical, render: () => <MaterialsModule /> },
    { id: "team", group: "Team", label: "People", title: "People", blurb: "Lay-up, oven, lab, sales and accounts", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", group: "Team", label: "Agents", title: "Agents", blurb: "Four AI agents watching cures, booking moulds and pricing quotes", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", group: "Team", label: "Connections", title: "Connections", blurb: "Tally, IndiaMART, shop thermometers and WhatsApp", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: mould cure clock ---------------- */

function fmtMin(m: number) {
  const v = Math.max(0, Math.round(m));
  return v >= 60 ? `${Math.floor(v / 60)}h ${String(v % 60).padStart(2, "0")}m` : `${v}m`;
}

function Dial({ m }: { m: Mould }) {
  const pct = m.dur ? Math.min(1, m.elapsed / m.dur) : m.phase === "Ready" ? 1 : 0;
  const tone = PHASE_TONE[m.phase];
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 84 84" className="h-[84px] w-[84px] shrink-0" aria-hidden>
      <circle cx="42" cy="42" r={r} fill="none" stroke="var(--d-sunk)" strokeWidth="7" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="42" y1="4" x2="42" y2="8" stroke="var(--d-line)" strokeWidth="1.2" transform={`rotate(${i * 30} 42 42)`} />
      ))}
      <circle cx="42" cy="42" r={r} fill="none" stroke={`var(--d-${tone === "neutral" ? "mute" : tone})`} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${pct * c} ${c}`} transform="rotate(-90 42 42)" style={{ transition: "stroke-dasharray 900ms linear" }} />
      <line x1="42" y1="42" x2="42" y2="16" stroke="var(--d-ink)" strokeWidth="1.6" strokeLinecap="round" transform={`rotate(${pct * 360} 42 42)`} style={{ transition: "transform 900ms linear" }} />
      <circle cx="42" cy="42" r="2.6" fill="var(--d-ink)" />
    </svg>
  );
}

function ClockHome({ moulds, setMoulds }: { moulds: Mould[]; setMoulds: React.Dispatch<React.SetStateAction<Mould[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [heater, setHeater] = React.useState(true);
  const [bay, setBay] = React.useState<"All" | Mould["bay"]>("All");
  const m = moulds.find((x) => x.id === open) ?? null;

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setMoulds((cur) =>
        cur.map((x) => {
          if (x.phase === "Idle") return x;
          const step = x.bay === "Bay 1" && !heater && x.phase === "Curing" ? 0.8 : 1;
          const elapsed = x.elapsed + step;
          if (x.phase === "Curing" && elapsed >= x.dur && x.elapsed < x.dur) return { ...x, phase: "Ready", elapsed };
          if (x.phase !== "Curing" && x.phase !== "Ready" && elapsed >= x.dur) {
            const next = NEXT[x.phase]!;
            return { ...x, phase: next, elapsed: 0, dur: next === "Curing" ? (x.bay === "Oven" ? 90 : 150) : DUR[next] };
          }
          return { ...x, elapsed };
        }),
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [heater, setMoulds]);

  const update = (id: string, patch: Partial<Mould>) => setMoulds((cur) => cur.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const shown = moulds.filter((x) => bay === "All" || x.bay === bay);
  const ready = moulds.filter((x) => x.phase === "Ready");
  const curing = moulds.filter((x) => x.phase === "Curing");

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Moulds working" value={`${moulds.filter((x) => x.phase !== "Idle").length} / 12`} hint={`${curing.length} curing`} icon={Hourglass} />
        <Stat label="Cured, waiting to demould" value={ready.length} hint={ready.length ? ready.map((x) => x.id).join(", ") : "none"} icon={AlertTriangle} tone={ready.length ? "warn" : "ok"} />
        <Stat label="Shop temperature" value={heater ? "21°C" : "18°C"} hint={heater ? "Bay 2 heater on" : "cure +20%"} icon={Thermometer} tone={heater ? "ok" : "warn"} onClick={() => setHeater((h) => !h)} />
        <Stat label="Order book" value={inr(BOOK_VALUE, { compact: true })} hint="8 open orders" icon={IndianRupee} onClick={() => desk.goTab("orders")} />
      </div>
      <Panel
        live
        title="Mould cure clock"
        sub="One second here is one minute on the floor. Click a dial."
        action={
          <>
            <Segmented size="sm" options={["All", "Bay 1", "Bay 2", "Oven"] as const} value={bay} onChange={setBay} />
            <Btn size="sm" icon={Flame} variant={heater ? "soft" : "outline"} onClick={() => { setHeater((h) => !h); toast(heater ? "Heater off" : "Heater on in Bay 1 and 2"); desk.log(`Shop heater ${heater ? "off" : "on"}`); }}>
              Heater {heater ? "on" : "off"}
            </Btn>
          </>
        }
      >
        <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((x) => {
            const left = x.dur - x.elapsed;
            return (
              <button key={x.id} type="button" onClick={() => setOpen(x.id)} className="desk-rise flex items-center gap-4 border-b border-d-line py-3 text-left transition-colors hover:bg-d-sunk/60">
                <div className="relative">
                  <Dial m={x} />
                  <span className="absolute inset-0 flex items-center justify-center pt-9 font-mono text-[10px] text-d-mute">{x.id}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="desk-h truncate text-[15.5px] font-semibold">{x.name}</p>
                  <p className="truncate text-[12px] text-d-mute">{x.customer ? `${x.job} · ${x.customer}` : x.note}</p>
                  <p className="mt-1 flex items-center gap-2">
                    <Pill tone={PHASE_TONE[x.phase]}>{x.phase}</Pill>
                    <span className={`tnum font-mono text-[12.5px] ${x.phase === "Ready" ? "desk-ping rounded-full px-1 text-d-ok" : ""}`}>
                      {x.phase === "Ready" ? `idle ${fmtMin(x.elapsed - x.dur)}` : x.phase === "Idle" ? "—" : `${fmtMin(left)} left`}
                    </span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Today's demould queue" sub="In the order moulds will come free">
          <ol className="space-y-2">
            {moulds
              .filter((x) => x.phase === "Curing" || x.phase === "Ready")
              .sort((a, b) => a.dur - a.elapsed - (b.dur - b.elapsed))
              .map((x, i) => (
                <li key={x.id} className="flex items-center gap-3 text-[13.5px]">
                  <span className="desk-h w-5 text-d-mute">{i + 1}.</span>
                  <span className="flex-1 truncate">
                    <b>{x.id}</b> {x.name}
                  </span>
                  <span className="tnum font-mono text-[12px]" style={{ color: x.phase === "Ready" ? "var(--d-ok)" : undefined }}>
                    {x.phase === "Ready" ? "now" : `in ${fmtMin(x.dur - x.elapsed)}`}
                  </span>
                </li>
              ))}
          </ol>
        </Panel>
        <Panel title="Mould life" sub="Shots taken since the last refurbishment">
          <HBars data={[...moulds].sort((a, b) => b.shots - a.shots).slice(0, 6).map((x) => ({ label: `${x.id} ${x.name}`, value: x.shots, tone: x.shots > 2000 ? "warn" : "accent" }))} />
        </Panel>
      </div>
      <Sheet
        open={!!m}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={m ? `${m.id} · ${m.bay} · ${m.operator}` : ""}
        title={m?.name ?? ""}
        sub={m ? (m.customer ? `${m.job} · ${m.customer}` : m.note) : ""}
        footer={
          m && (
            <>
              {m.phase === "Curing" && (
                <Btn
                  icon={Timer}
                  onClick={() => {
                    update(m.id, { dur: m.dur + 30 });
                    toast(`${m.id} cure extended 30 min`, { description: "Barcol below 35 on the last check" });
                    desk.log(`${m.id} cure extended by 30 minutes`, "warn");
                  }}
                >
                  Extend 30 min
                </Btn>
              )}
              {m.phase === "Ready" ? (
                <Btn
                  variant="solid"
                  onClick={() => {
                    update(m.id, { phase: "Waxing", elapsed: 0, dur: DUR.Waxing, shots: m.shots + 1 });
                    toast.success(`${m.id} demoulded`, { description: "Part to trimming; mould waxed for the next shot" });
                    desk.log(`${m.id} ${m.name} demoulded`, "ok");
                    setOpen(null);
                  }}
                >
                  Demould now
                </Btn>
              ) : m.phase === "Idle" ? (
                <Btn
                  variant="solid"
                  disabled={m.id === "M11"}
                  onClick={() => {
                    update(m.id, { phase: "Waxing", elapsed: 0, dur: DUR.Waxing });
                    toast.success(`${m.id} started`, { description: m.job ? `${m.job} · ${m.customer}` : "Stock build" });
                    desk.log(`${m.id} started early`, "info");
                  }}
                >
                  {m.id === "M11" ? "Under repair" : "Start now"}
                </Btn>
              ) : (
                <Btn
                  variant="solid"
                  disabled={m.phase === "Curing"}
                  onClick={() => {
                    const next = NEXT[m.phase]!;
                    update(m.id, { phase: next, elapsed: 0, dur: next === "Curing" ? (m.bay === "Oven" ? 90 : 150) : DUR[next] });
                    toast.success(`${m.id} → ${next}`);
                    desk.log(`${m.id} moved to ${next}`);
                  }}
                >
                  {m.phase === "Curing" ? "Curing…" : `Move to ${NEXT[m.phase]}`}
                </Btn>
              )}
            </>
          )
        }
      >
        {m && (
          <div className="space-y-5">
            <div className="flex items-center gap-5">
              <Dial m={m} />
              <KV
                items={[
                  { k: "Phase", v: m.phase },
                  { k: m.phase === "Ready" ? "Idle for" : "Time left", v: m.phase === "Ready" ? fmtMin(m.elapsed - m.dur) : fmtMin(m.dur - m.elapsed) },
                  { k: "Resin lot", v: m.resin },
                  { k: "Gelcoat", v: m.gelcoat },
                ]}
              />
            </div>
            {m.note && <p className="border-l-2 border-d-warn pl-3 text-[13px]">{m.note}</p>}
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Phases</p>
              <div className="flex gap-1">
                {PHASES.slice(0, 5).map((p) => (
                  <span key={p} className="flex-1 border-t-2 pt-1 text-center text-[11px]" style={{ borderColor: PHASES.indexOf(p) <= PHASES.indexOf(m.phase) && m.phase !== "Idle" ? "var(--d-accent)" : "var(--d-line)" }}>
                    {p}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Booked today</p>
              {m.book.length ? (
                <ul className="space-y-1 text-[13px]">
                  {m.book.map((b) => (
                    <li key={b.label} className="flex justify-between border-b border-d-line py-1.5">
                      {b.label}
                      <span className="font-mono text-[12px] text-d-mute">
                        {b.from}:00–{b.to}:00
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-d-mute">Nothing booked.</p>
              )}
            </div>
            <KV items={[{ k: "Shots since refurb", v: m.shots.toLocaleString("en-IN") }, { k: "Operator", v: m.operator }]} />
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Mould bookings ---------------- */

function BookingsModule({ moulds }: { moulds: Mould[] }) {
  const desk = useDesk();
  const rows: GanttRow[] = moulds.map((m) => ({
    id: m.id,
    title: `${m.id} ${m.name}`,
    sub: m.bay,
    bars: m.book.map((b, i) => ({ from: b.from - 6, to: b.to - 6, label: b.label, tone: (i === 0 ? "accent" : "info") as Tone })),
    badge: m.id === "M11" ? { at: 6, label: "Under repair", tone: "late" as Tone } : undefined,
  }));
  const booked = moulds.reduce((a, m) => a + m.book.reduce((s, b) => s + (b.to - b.from), 0), 0);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Mould hours booked today" value={`${booked} / 192`} hint="12 moulds × 16 hours" icon={CalendarClock} />
        <Stat label="Utilisation" value={`${Math.round((booked / 192) * 100)}%`} delta="+6 pts" hint="vs last week" icon={Hourglass} tone="ok" />
        <Stat label="Free mould hours" value={192 - booked} hint="M11 out for repair" icon={Timer} tone="warn" />
      </div>
      <Panel title="Today, 6 AM to 10 PM" sub="Click a row to offer free hours to the next order">
        <Gantt
          rows={rows}
          days={16}
          ticks={[0, 2, 4, 6, 8, 10, 12, 14, 16].map((h) => ({ at: h, label: `${((h + 5) % 12) + 1} ${h + 6 < 12 ? "AM" : "PM"}` }))}
          today={{ at: 5.8, label: "Now" }}
          onRow={(r) => {
            toast(`${r.title}`, { description: "Mould Booker suggests the next order for its free hours" });
            desk.log(`Looked for free hours on ${r.id}`);
          }}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Orders ---------------- */

function OrdersModule() {
  const desk = useDesk();
  const [orders, setOrders] = React.useState(ORDERS);
  const [open, setOpen] = React.useState<Order | null>(null);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Order book" value={inr(BOOK_VALUE, { compact: true })} delta="+9%" icon={IndianRupee} trend={[1.1, 1.2, 1.25, 1.3, 1.38, 1.46]} />
        <Stat label="Due in 7 days" value="3 orders" hint="SO-520, SO-509, SO-522" icon={CalendarClock} tone="warn" />
        <Stat label="Quotes out" value="₹38 L" hint="Kutch Salt brine tanks" icon={ScrollText} />
        <Stat label="Ready to ship" value={orders.filter((o) => o.status === "Ready to ship").length} hint="Anand Builders" icon={Container} tone="ok" />
      </div>
      <Panel title="Orders" sub="Click an order for progress and a customer update">
        <DataTable
          rows={orders}
          rowKey={(o) => o.no}
          onRow={setOpen}
          search={(o) => `${o.no} ${o.customer} ${o.item}`}
          searchPlaceholder="Search order or customer"
          filter={{ get: (o) => o.status, options: ["In moulding", "Finishing", "Ready to ship", "Quoted"] }}
          columns={[
            { key: "no", label: "Order", render: (o) => <span className="font-mono text-[12px]">{o.no}</span> },
            { key: "c", label: "Customer", render: (o) => <span className="font-medium">{o.customer}</span>, sort: (o) => o.customer },
            { key: "i", label: "Item", render: (o) => <span className="text-d-mute">{o.item}</span>, wide: true },
            { key: "p", label: "Done", render: (o) => <div className="flex min-w-[120px] items-center gap-2"><Meter value={o.done} max={o.qty} tone={o.done >= o.qty ? "ok" : "accent"} /><span className="font-mono text-[11px] text-d-mute">{o.done}/{o.qty}</span></div>, sort: (o) => o.done / o.qty },
            { key: "v", label: "Value", align: "right", render: (o) => <span className="tnum font-mono">{inr(o.value, { compact: true })}</span>, sort: (o) => o.value },
            { key: "d", label: "Due", render: (o) => <span className="font-mono text-[12px]">{o.due}</span> },
            { key: "s", label: "Status", render: (o) => <Pill tone={ORDER_TONE[o.status]}>{o.status}</Pill> },
          ]}
        />
      </Panel>
      <Panel title="Order value by customer" sub="Open orders">
        <Bars height={180} format={(v) => `₹${v}L`} data={orders.filter((o) => o.status !== "Quoted").map((o) => ({ label: o.no, value: Math.round(o.value / 1e5), note: o.customer, tone: ORDER_TONE[o.status] }))} />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.no} · via ${open.via}` : ""}
        title={open?.customer ?? ""}
        sub={open ? `${open.item} · ${open.city}` : ""}
        footer={
          open && (
            <>
              <Btn icon={MessageCircle} onClick={() => { toast.success("Progress photos sent on WhatsApp", { description: open.customer }); desk.log(`Progress update sent to ${open.customer}`); }}>
                Send update
              </Btn>
              {open.status === "Ready to ship" ? (
                <Btn variant="solid" onClick={() => { setOrders((c) => c.map((x) => (x.no === open.no ? { ...x, status: "Hold" } : x))); toast.success(`${open.no} dispatched`, { description: "E-way bill and LR made" }); desk.log(`${open.no} dispatched to ${open.customer}`, "ok"); setOpen(null); }}>
                  Dispatch
                </Btn>
              ) : open.status === "Quoted" ? (
                <Btn variant="solid" onClick={() => { setOrders((c) => c.map((x) => (x.no === open.no ? { ...x, status: "In moulding" } : x))); toast.success("Marked as won", { description: "Moulds will be booked by Mould Booker" }); desk.log(`${open.no} ${open.customer} won`, "ok"); setOpen(null); }}>
                  Mark won
                </Btn>
              ) : (
                <Btn variant="solid" onClick={() => setOpen(null)}>
                  Done
                </Btn>
              )}
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Quantity", v: `${open.qty.toLocaleString("en-IN")} ${open.unit}` }, { k: "Done", v: `${open.done.toLocaleString("en-IN")} ${open.unit}` }, { k: "Value", v: inr(open.value) }, { k: "Due", v: open.due }]} />
            <Meter value={open.done} max={open.qty} height={8} />
            <p className="text-[13px] text-d-mute">Every tank gets a 24-hour hydro test and a Barcol reading before dispatch. Certificates go with the e-way bill.</p>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Materials ---------------- */

function MaterialsModule() {
  const desk = useDesk();
  const [held, setHeld] = React.useState<Set<string>>(new Set(["GC-2214"]));
  const [ordered, setOrdered] = React.useState<Set<string>>(new Set());
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Resin in stock" value="4,700 kg" hint="iso 3,600 · VE 1,100" icon={FlaskConical} />
        <Stat label="Expiring in 15 days" value="400 kg" hint="VE-1108, 9 days" icon={Hourglass} tone="warn" />
        <Stat label="Lots on hold" value={held.size} hint="failed lab test" icon={AlertTriangle} tone="late" />
        <Stat label="Short for open orders" value={LOTS.filter((l) => l.qty < l.need).length} hint="VE-1121, WR-610, GC-2214" icon={Layers} />
      </div>
      <Panel title="Lots" sub="Stock against what open orders need. Hold a lot to keep it off the floor.">
        <DataTable
          rows={LOTS}
          rowKey={(l) => l.lot}
          filter={{ get: (l) => l.kind, options: ["Resin", "Gelcoat", "Glass", "Chemicals"] }}
          columns={[
            { key: "lot", label: "Lot", render: (l) => <span className="font-mono text-[12px]">{l.lot}</span> },
            { key: "item", label: "Item", render: (l) => <span className="font-medium">{l.item}</span> },
            { key: "sup", label: "Supplier", render: (l) => <span className="text-d-mute">{l.supplier}</span>, wide: true },
            { key: "cover", label: "Stock / need", render: (l) => <div className="flex min-w-[140px] items-center gap-2"><Meter value={Math.min(l.qty, l.need)} max={l.need} tone={l.qty >= l.need ? "ok" : "late"} /><span className="font-mono text-[11px] text-d-mute">{l.qty}/{l.need}</span></div>, sort: (l) => l.qty / l.need },
            { key: "exp", label: "Shelf life", align: "right", render: (l) => <span className="tnum font-mono" style={{ color: l.expiresIn < 15 ? "var(--d-late)" : undefined }}>{l.expiresIn > 900 ? "—" : `${l.expiresIn}d`}</span>, sort: (l) => l.expiresIn },
            { key: "test", label: "Lab", render: (l) => <Pill tone={l.test === "Failed" ? "late" : l.test === "Passed" ? "ok" : "neutral"}>{held.has(l.lot) ? "On hold" : l.test}</Pill> },
            {
              key: "act",
              label: "",
              align: "right",
              render: (l) => (
                <span className="inline-flex gap-1">
                  {l.qty < l.need && (
                    <Btn
                      size="sm"
                      variant="soft"
                      disabled={ordered.has(l.lot)}
                      onClick={() => {
                        setOrdered((s) => new Set(s).add(l.lot));
                        toast.success(`PO for ${l.need - l.qty} ${l.unit} ${l.item}`, { description: l.supplier });
                        desk.log(`PO raised: ${l.item} ${l.need - l.qty} ${l.unit}`, "info");
                      }}
                    >
                      {ordered.has(l.lot) ? "Ordered" : "Order"}
                    </Btn>
                  )}
                  <Btn
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      const on = !held.has(l.lot);
                      setHeld((s) => {
                        const n = new Set(s);
                        if (on) n.add(l.lot);
                        else n.delete(l.lot);
                        return n;
                      });
                      toast(on ? `${l.lot} on hold` : `${l.lot} released`);
                      desk.log(`${l.lot} ${on ? "held" : "released"}`, on ? "late" : "ok");
                    }}
                  >
                    {held.has(l.lot) ? "Release" : "Hold"}
                  </Btn>
                </span>
              ),
            },
          ]}
        />
      </Panel>
      <Panel title="Gel time by lot" sub="Minutes at 25°C with 1.5% MEKP. Spec 15–25.">
        <Bars height={170} format={(v) => `${v} min`} data={[{ label: "IS-0934", value: 19, tone: "ok" }, { label: "VE-1108", value: 23, tone: "warn" }, { label: "VE-1121", value: 18, tone: "ok" }, { label: "GC-2210", value: 14, tone: "ok" }, { label: "GC-2214", value: 31, tone: "late" }]} />
      </Panel>
    </div>
  );
}
