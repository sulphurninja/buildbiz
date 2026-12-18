"use client";

import * as React from "react";
import { cn } from "cn";
import { toast } from "sonner";
import {
  BadgeCheck,
  CalendarCheck,
  Car,
  CarFront,
  Check,
  FileCheck,
  KeyRound,
  Landmark,
  MessageCircle,
  PhoneCall,
  Send,
  Sparkles,
  Users,
  Warehouse,
  Wrench,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut } from "../charts";
import { AgingBar, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, Field, inputClass, inr, KV, Modal, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Noyyal Motors, Erode. Fictional passenger-car dealership
   (showroom + workshop) for the fictional Tarra / Vela / Pixo range.
   Today is Thu 18 Dec; Margazhi month, so many buyers wait for Thai (15 Jan).
   ============================================================ */

const STAGES = ["Booked", "Finance", "Allotted", "Accessories", "Insurance & RTO", "PDI", "Delivered"] as const;
const SLOTS = ["10:00", "11:30", "1:00", "3:00", "4:30", "6:00"] as const;

type Booking = {
  id: string;
  customer: string;
  town: string;
  phone: string;
  model: string;
  colour: string;
  hex: string;
  price: number;
  stage: number;
  blocker?: string;
  financier: string;
  loan: number;
  consultant: string;
  promised: string;
  days: number;
  slot?: string;
  note: string;
};

const seedBookings: Booking[] = [
  { id: "NM-2291", customer: "S. Karthikeyan", town: "Perundurai", phone: "98427 11380", model: "Tarra SUV ZX AT", colour: "Fiery Red", hex: "#b91c1c", price: 1648000, stage: 5, financier: "Kongu Co-op Bank", loan: 1100000, consultant: "Divya", promised: "Today", days: 0, slot: "11:30", note: "Family coming with the priest at 11; wants the car facing east for pooja." },
  { id: "NM-2287", customer: "Dr. R. Malathi", town: "Erode town", phone: "94433 20761", model: "Vela Sedan VX CVT", colour: "Pearl White", hex: "#f1f1ee", price: 1189000, stage: 5, financier: "Cash", loan: 0, consultant: "Arun", promised: "Today", days: 0, slot: "4:30", note: "Cash buyer. Wants ceramic coating done before delivery." },
  { id: "NM-2302", customer: "M. Senthil Kumar", town: "Gobichettipalayam", phone: "97888 40213", model: "Pixo Hatch LX", colour: "Silky Silver", hex: "#a8adb5", price: 724000, stage: 4, blocker: "Insurance cover note pending", financier: "Cauvery Finance", loan: 560000, consultant: "Divya", promised: "Sat 20 Dec", days: 2, note: "First car. Two-wheeler exchange already valued at ₹38,000." },
  { id: "NM-2296", customer: "Lakshmi Textiles (P) Ltd", town: "Tiruppur", phone: "98430 66721", model: "Tarra SUV VX MT", colour: "Midnight Black", hex: "#16181d", price: 1512000, stage: 3, financier: "State bank, car loan", loan: 1200000, consultant: "Prakash", promised: "Mon 22 Dec", days: 4, note: "Company purchase; GST invoice in company name. Wants roof rails and seat covers." },
  { id: "NM-2305", customer: "P. Gowri Shankar", town: "Bhavani", phone: "90036 15542", model: "Tarra EV Long Range", colour: "Ocean Blue", hex: "#1f5fa8", price: 1965000, stage: 2, blocker: "Car in transit from Chennai yard", financier: "Kongu Co-op Bank", loan: 1400000, consultant: "Arun", promised: "Wed 24 Dec", days: 6, note: "Wants home charger installed before delivery; site survey done." },
  { id: "NM-2310", customer: "K. Saravanan", town: "Sathyamangalam", phone: "99946 28017", model: "Vela Sedan SX MT", colour: "Grey Metallic", hex: "#5d6068", price: 1048000, stage: 1, blocker: "Bank wants 2 more salary slips", financier: "Erode Urban Bank", loan: 850000, consultant: "Prakash", promised: "Fri 26 Dec", days: 8, note: "Government teacher. Salary slips for Oct and Nov needed." },
  { id: "NM-2314", customer: "A. Nazeer Ahmed", town: "Erode town", phone: "98652 77104", model: "Pixo Hatch ZX AMT", colour: "Fiery Red", hex: "#b91c1c", price: 812000, stage: 1, financier: "Cauvery Finance", loan: 650000, consultant: "Divya", promised: "Sat 27 Dec", days: 9, note: "Exchange: 2014 hatchback, valued ₹2.1 L, customer wants ₹2.4 L." },
  { id: "NM-2318", customer: "V. Meenakshi", town: "Kangeyam", phone: "94861 30558", model: "Tarra SUV ZX AT", colour: "Pearl White", hex: "#f1f1ee", price: 1648000, stage: 0, financier: "Kongu Co-op Bank", loan: 1200000, consultant: "Arun", promised: "Thu 15 Jan (Thai Pongal)", days: 28, note: "Wants delivery on Pongal morning. Booking amount ₹21,000 paid by UPI." },
  { id: "NM-2321", customer: "R. Balamurugan", town: "Chennimalai", phone: "97503 88216", model: "Vela Sedan VX CVT", colour: "Midnight Black", hex: "#16181d", price: 1189000, stage: 0, financier: "Cash + exchange", loan: 0, consultant: "Prakash", promised: "Thu 15 Jan (Thai Pongal)", days: 28, note: "Handloom exporter. Exchange: 2017 sedan, inspection Saturday." },
];

type StockCar = { vin: string; model: string; colour: string; age: number; status: "Free" | "Allotted" | "In transit"; cost: number };
const seedStock: StockCar[] = [
  { vin: "…K41208", model: "Tarra SUV VX MT", colour: "Midnight Black", age: 12, status: "Allotted", cost: 1310000 },
  { vin: "…K40977", model: "Tarra SUV ZX AT", colour: "Fiery Red", age: 21, status: "Allotted", cost: 1428000 },
  { vin: "…K38810", model: "Tarra SUV ZX AT", colour: "Grey Metallic", age: 74, status: "Free", cost: 1428000 },
  { vin: "…V22014", model: "Vela Sedan VX CVT", colour: "Pearl White", age: 18, status: "Allotted", cost: 1032000 },
  { vin: "…V21876", model: "Vela Sedan SX MT", colour: "Grey Metallic", age: 33, status: "Free", cost: 910000 },
  { vin: "…V20431", model: "Vela Sedan VX CVT", colour: "Ocean Blue", age: 96, status: "Free", cost: 1032000 },
  { vin: "…P66120", model: "Pixo Hatch LX", colour: "Silky Silver", age: 9, status: "Allotted", cost: 628000 },
  { vin: "…P65802", model: "Pixo Hatch ZX AMT", colour: "Fiery Red", age: 27, status: "Free", cost: 704000 },
  { vin: "…P64437", model: "Pixo Hatch LX", colour: "Pearl White", age: 63, status: "Free", cost: 628000 },
  { vin: "…E09115", model: "Tarra EV Long Range", colour: "Ocean Blue", age: 0, status: "In transit", cost: 1790000 },
];

type Service = { id: string; customer: string; car: string; due: string; kind: string; status: "To call" | "Called" | "Booked" | "Not reachable" };
const seedService: Service[] = [
  { id: "SV1", customer: "N. Prabhu", car: "Tarra SUV · TN 33 BZ 4410", due: "Overdue 9 days", kind: "1st free service", status: "Not reachable" },
  { id: "SV2", customer: "Kavitha Ramasamy", car: "Pixo Hatch · TN 36 AK 2219", due: "Today", kind: "2nd free service", status: "To call" },
  { id: "SV3", customer: "Jothi Electricals", car: "Vela Sedan · TN 33 CA 0871", due: "Tomorrow", kind: "Paid service, 20,000 km", status: "To call" },
  { id: "SV4", customer: "S. Murugesan", car: "Tarra SUV · TN 56 Y 9033", due: "22 Dec", kind: "1st free service", status: "Booked" },
  { id: "SV5", customer: "Dr. Anitha Selvan", car: "Vela Sedan · TN 33 BX 7716", due: "23 Dec", kind: "Paid service, 40,000 km", status: "Called" },
  { id: "SV6", customer: "R. Ganesan", car: "Pixo Hatch · TN 86 F 3102", due: "24 Dec", kind: "1st free service", status: "To call" },
  { id: "SV7", customer: "Sri Murugan Transport", car: "Tarra SUV · TN 33 CB 5520", due: "26 Dec", kind: "Insurance renewal + service", status: "To call" },
];

const team: TeamMember[] = [
  { name: "K. Palanisamy", role: "Dealer principal", status: "Busy", load: 90, focus: "Two deliveries today, old-stock discount call with the OEM area manager", tasks: [{ title: "Hand over keys, Karthikeyan", due: "11:30" }, { title: "Area manager call on 96-day Vela", due: "3:00" }, { title: "Sign exchange price for Nazeer", due: "today" }], week: [1, 1, 1, 1, 1, 1], since: "2008" },
  { name: "Divya Ravichandran", role: "Sales consultant", status: "On floor", load: 84, focus: "Karthikeyan's delivery and Senthil's insurance", tasks: [{ title: "Delivery pooja setup, bay 1", due: "11:00" }, { title: "Chase cover note, NM-2302", due: "1:00" }], week: [1, 1, 1, 1, 1, 0], since: "2019" },
  { name: "Arun Prakash", role: "Sales consultant", status: "On floor", load: 72, focus: "EV booking, charger install and 2 walk-ins", tasks: [{ title: "Charger install date, Gowri Shankar", due: "12:00" }, { title: "Test drive, Vela at 2", due: "2:00" }], week: [0, 1, 1, 1, 1, 1], since: "2021" },
  { name: "Prakash Natarajan", role: "Sales consultant, corporate", status: "In field", load: 68, focus: "Lakshmi Textiles accessories fitment", tasks: [{ title: "Company GST invoice", due: "today", done: true }, { title: "Collect Saravanan's salary slips", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2017" },
  { name: "Revathi S.", role: "Finance & insurance executive", status: "Busy", load: 88, focus: "9 files with 4 lenders", tasks: [{ title: "Cauvery DO for NM-2314", due: "2:00" }, { title: "Cover note, NM-2302", due: "12:00" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Manikandan V.", role: "RTO & documentation", status: "In field", load: 64, focus: "At Erode RTO for 3 registrations", tasks: [{ title: "TR numbers for 2 cars", due: "1:00" }, { title: "HSRP fitment list", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
  { name: "Suresh Babu", role: "Workshop manager", status: "On floor", load: 80, focus: "PDI for 2 deliveries, 18 cars in service", tasks: [{ title: "PDI sign-off, NM-2287 coating", due: "3:00" }, { title: "Service follow-up calls", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2010" },
];

const agents: WorkforceAgent[] = [
  { name: "Runway Watcher", role: "Follows every booking from booking amount to keys", icon: CarFront, status: "Needs you", runsToday: 12, hoursSaved: 5, accuracy: 93, last: "5 min ago", skills: ["Booking register", "Lender status", "RTO"], schedule: "Every 30 min, 9 AM – 8 PM", inbox: [{ title: "NM-2310 will miss 26 Dec", detail: "Erode Urban Bank wants 2 salary slips. Prakash collects them at 4; sanction takes 2 days after that." }], log: ["Moved NM-2296 to accessories", "Cover note for NM-2302 still pending, 2nd nudge sent", "EV for NM-2305 left Chennai yard"] },
  { name: "Finance Chaser", role: "Nudges lenders and customers for documents and DOs", icon: Landmark, status: "Running", runsToday: 9, hoursSaved: 4, accuracy: 90, last: "18 min ago", skills: ["Lender portals", "WhatsApp", "Document check"], schedule: "10 AM, 1 PM, 4 PM", log: ["Cauvery DO for NM-2314 waits on the exchange price", "Asked Saravanan for Oct/Nov slips", "Cauvery Finance sanctioned NM-2314 at 8.9%"] },
  { name: "Service Caller", role: "Reminds owners about free services and renewals", icon: Wrench, status: "Running", runsToday: 26, hoursSaved: 6, accuracy: 88, last: "2 min ago", skills: ["Service history", "Tamil voice notes", "Bay booking"], schedule: "Daily 10 AM and 5 PM", log: ["Booked S. Murugesan for 22 Dec", "N. Prabhu not reachable 3 times", "132 cars due in 30 days"] },
  { name: "Old Stock Mover", role: "Matches aged stock to waiting customers and walk-ins", icon: Warehouse, status: "Needs you", runsToday: 3, hoursSaved: 2, accuracy: 85, last: "1 h ago", skills: ["Stock age", "Lead list", "OEM schemes"], schedule: "Daily 9 AM", inbox: [{ title: "Ocean Blue Vela is 96 days old", detail: "Interest cost so far ₹25,800. 3 enquiries asked for a sedan under ₹11 L. Suggest ₹25k off plus free coating." }], log: ["Matched Grey Tarra ZX to a 2 Dec enquiry", "Flagged 3 cars over 60 days", "OEM year-end scheme: ₹15k extra on 2025 stock"] },
];

const integrations: Integration[] = [
  { name: "OEM dealer portal", category: "Bookings & stock", status: "Connected", detail: "Bookings, allotment, VIN and dispatch status.", synced: "8 min ago", records: "86 vehicles", mark: "DMS", color: "#b91c1c" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Vehicle invoices, GST, accessories and workshop bills.", synced: "12 min ago", records: "14,620 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Customer updates, delivery invites, service reminders.", synced: "just now", records: "5,210 chats", mark: "W", color: "#1f9d55" },
  { name: "Vahan / RTO", category: "Registration", status: "Syncing", detail: "Temporary and permanent registration status.", synced: "live", records: "11 in process", mark: "RTO", color: "#475569" },
  { name: "Lender portals", category: "Finance", status: "Connected", detail: "Kongu Co-op, Cauvery Finance, Erode Urban Bank.", synced: "20 min ago", records: "9 live files", mark: "L", color: "#0e7490" },
  { name: "Insurance portal", category: "Insurance", status: "Error", detail: "Login expired; cover notes going by email.", synced: "yesterday", records: "—", mark: "INS", color: "#d97706" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "auto-dealership",
  company: "Noyyal Motors",
  brand: "Noyyal",
  city: "Erode",
  state: "TN",
  icon: CarFront,
  tagline: "Showroom + 14-bay workshop on Perundurai Road · 86 cars in stock · 41 delivered this month",
  owner: { name: "K. Palanisamy", first: "Palani", initials: "KP", role: "Dealer principal" },
  theme: {
    variant: "control",
    paper: "#0e0f13",
    panel: "#16181e",
    sunk: "#111318",
    ink: "#eceef2",
    mute: "#9097a3",
    line: "#272a33",
    accent: "#e5383b",
    accentInk: "#ffffff",
    soft: "#2a1719",
    ok: "#5fcf8a",
    warn: "#f0b44c",
    late: "#ff7a59",
    info: "#6aa8f5",
    heading: "mono",
  },
  pulse: [
    { label: "Delivered, Dec", value: "41 / 58", delta: "+6", trend: [12, 18, 24, 29, 33, 37, 41], module: "runway" },
    { label: "On the runway", value: "9", delta: "2 today", trend: [7, 8, 10, 9, 11, 10, 9], tone: "info", module: "runway" },
    { label: "Finance pending", value: "3", delta: "-2", good: true, trend: [7, 6, 6, 5, 5, 4, 3], tone: "warn", module: "runway" },
    { label: "Stock value", value: "₹9.4 Cr", delta: "86 cars", trend: [10.2, 10.0, 9.9, 9.7, 9.6, 9.5, 9.4], module: "stock" },
    { label: "Service due 30d", value: "132", delta: "+14", good: false, trend: [98, 104, 110, 117, 121, 128, 132], tone: "late", module: "service" },
  ],
  agenda: [
    { at: 9.5, title: "Morning sales huddle", detail: "9 bookings, 2 deliveries", tone: "neutral", module: "runway" },
    { at: 11.5, title: "Delivery: Karthikeyan", detail: "Tarra ZX AT, Fiery Red · pooja", tone: "accent", module: "runway" },
    { at: 13, title: "RTO run", detail: "3 registrations at Erode RTO", count: 3, tone: "info", module: "runway" },
    { at: 15, title: "Area manager call", detail: "Year-end scheme on aged stock", tone: "warn", module: "stock" },
    { at: 16.5, title: "Delivery: Dr. Malathi", detail: "Vela VX CVT, with coating", tone: "accent", module: "runway" },
    { at: 17, title: "Service reminder calls", detail: "18 owners due this week", count: 18, tone: "ok", module: "service" },
  ],
  activity: [
    { time: "11:20 AM", text: "PDI passed for NM-2291, car moved to delivery bay 1", tone: "ok" },
    { time: "10:55 AM", text: "Cauvery Finance sanctioned NM-2314 at 8.9% for ₹6.5 L", tone: "ok" },
    { time: "10:30 AM", text: "Tarra EV for NM-2305 dispatched from Chennai yard", tone: "info" },
    { time: "10:05 AM", text: "Cover note still pending for NM-2302, 2nd nudge sent", tone: "warn" },
    { time: "9:40 AM", text: "Walk-in: family from Kodumudi, test drive booked for Vela at 2", tone: "neutral" },
    { time: "9:10 AM", text: "Ocean Blue Vela crossed 96 days in stock", tone: "late" },
  ],
  asks: [
    { q: "Which deliveries are at risk this month?", a: "Two of the nine on the runway:\n\n• NM-2310, K. Saravanan (Vela SX): Erode Urban Bank wants Oct and Nov salary slips. Sanction takes 2 days after that, so 26 Dec is tight.\n• NM-2302, M. Senthil Kumar (Pixo LX): insurance cover note is pending because the portal login expired. Without it, no temporary registration, so Saturday slips.\n\nEverything else is on track, including both deliveries today at 11:30 and 4:30.", sources: ["Delivery runway", "Lender portals"] },
    { q: "How are we doing against the December target?", a: "41 delivered of 58, with 13 days left. 9 are on the runway, and 7 of those can be delivered before 31 Dec.\n\nThat lands at 48, which is 10 short. Two buyers have deliberately waited for Thai Pongal (15 Jan). Moving 3 aged cars from stock with the year-end scheme gets us to about 51.", sources: ["Booking register", "OEM portal"] },
    { q: "Which cars have been in stock too long?", a: "3 cars over 60 days, holding ₹30.9 L:\n• Vela VX CVT, Ocean Blue: 96 days, about ₹25,800 of interest so far\n• Tarra ZX AT, Grey Metallic: 74 days\n• Pixo LX, Pearl White: 63 days\n\nThe OEM's year-end scheme adds ₹15,000 on 2025-built stock. With ₹25,000 off and free coating, the Vela still makes about ₹41,000.", sources: ["Stock yard", "Inventory funding"] },
    { q: "What's waiting with the lenders?", a: "3 files are still before the delivery order:\n• NM-2314, Cauvery Finance, ₹6.5 L: sanctioned this morning at 8.9%. The DO comes once you sign Nazeer's exchange price.\n• NM-2310, Erode Urban Bank, ₹8.5 L: waiting on Oct and Nov salary slips.\n• NM-2318, Kongu Co-op Bank, ₹12 L: documents being collected for the Pongal delivery.\n\nAverage time from login to DO this month: 3.4 days.", sources: ["Finance files", "Finance Chaser"] },
    { q: "How many service customers are we losing?", a: "132 cars are due in the next 30 days. Last quarter, 71% of first free services came back but only 46% of paid services did.\n\nThe drop is at the 20,000 km paid service: people go to roadside garages in Bhavani and Gobi. A ₹999 'first paid service' offer with free pickup within 15 km pays for itself if 1 in 5 adds tyres or a battery.", sources: ["Workshop DMS", "Service Caller"] },
    { q: "Draft the delivery invite for Karthikeyan", a: "Draft (not sent):\n\n“Vanakkam Karthikeyan sir! Your Fiery Red Tarra ZX is ready and waiting. Delivery is today at 11:30 AM in bay 1 at Noyyal Motors, Perundurai Road. The car will face east for the pooja as you asked. Please bring your original Aadhaar and PAN. Your family is most welcome. – Divya, Noyyal Motors”", sources: ["NM-2291"] },
  ],
  run: {
    label: "Runs every 30 minutes in showroom hours. You can also run it now.",
    title: "Runway Check",
    steps: [
      { text: "Read 9 open bookings and their 7 stages", result: "2 ready today, 2 blocked, 2 waiting for Pongal" },
      { text: "Check lender files and DO status", result: "1 DO waits on an exchange price, 1 file short of documents" },
      { text: "Check RTO, insurance and PDI for the next 7 days", result: "1 cover note missing, PDI booked for 2" },
      { text: "Match aged stock to open enquiries", result: "Grey Tarra ZX fits a 2 Dec enquiry" },
      { text: "Draft customer and lender messages", result: "3 customer updates, 2 lender nudges" },
    ],
    outcome: "Get the cover note for NM-2302 by email today to keep Saturday. Ask Prakash to bring Saravanan's slips at 4 PM. Offer the Grey Tarra ZX AT to the 2 Dec enquiry with the year-end scheme.",
    actions: ["Email insurer for NM-2302", "Send 3 customer updates", "Offer Grey Tarra to enquiry", "Book PDI for NM-2296"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function AutoDealershipDesk() {
  const [bookings, setBookings] = React.useState(seedBookings);
  const [stock, setStock] = React.useState(seedStock);
  const [service, setService] = React.useState(seedService);
  const blocked = bookings.filter((b) => b.blocker && b.stage < 6).length;

  const modules: DeskModule[] = [
    {
      id: "runway",
      label: "Delivery runway",
      count: blocked,
      title: "Delivery runway",
      blurb: "Every booking from booking amount to keys, with what's holding it up",
      icon: CarFront,
      notes: ["Each lane is a booking. The car sits at its current stage; a red tag is what's blocking it.", "The bay strip on top is today's delivery slots. Ready cars can be dropped into a free slot.", "Click a lane to move it on, nudge the lender or message the customer."],
      render: () => <RunwayHome bookings={bookings} setBookings={setBookings} />,
    },
    { id: "stock", label: "Stock yard", count: stock.filter((s) => s.age > 60).length, title: "Stock yard", blurb: "Every car in stock, how long it has waited and what it costs to hold", icon: Warehouse, render: () => <StockTab stock={stock} setStock={setStock} /> },
    { id: "finance", label: "Finance files", count: bookings.filter((b) => b.stage <= 1 && b.loan > 0).length, title: "Finance files", blurb: "Loans by lender, documents and delivery orders", icon: Landmark, render: () => <FinanceTab bookings={bookings} setBookings={setBookings} /> },
    { id: "service", label: "Service follow-ups", count: service.filter((s) => s.status === "To call").length, title: "Service follow-ups", blurb: "Free and paid services due, and who has been called", icon: Wrench, render: () => <ServiceTab service={service} setService={setService} /> },
    { id: "team", label: "People", title: "People", blurb: "Sales, finance, RTO and workshop", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI helpers chasing deliveries, lenders, services and old stock", icon: Zap, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "OEM portal, Tally, Vahan, lenders and WhatsApp", icon: Send, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Home: delivery runway ---------------- */

function RunwayHome({ bookings, setBookings }: { bookings: Booking[]; setBookings: React.Dispatch<React.SetStateAction<Booking[]>> }) {
  const walkins = useDrift(14, 1, 5000);
  const open = bookings.filter((b) => b.stage < 6);
  const value = open.reduce((a, b) => a + b.price, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Delivered this month" value="41" delta="+6" hint="target 58" icon={KeyRound} trend={[12, 18, 24, 29, 33, 37, 41]} />
        <Stat label="On the runway" value={open.length} hint={`${inr(value, { compact: true })} on-road value`} icon={CarFront} tone="info" />
        <Stat label="Blocked" value={open.filter((b) => b.blocker).length} hint="finance, insurance, transit" icon={FileCheck} tone="late" />
        <Stat label="Walk-ins today" value={Math.round(walkins)} delta="+3" hint="6 test drives" icon={Users} tone="ok" trend={[6, 8, 9, 11, 12, 13, Math.round(walkins)]} />
      </div>
      <Panel live title="Delivery runway" sub="Booking to keys. Each lane is a customer; the car moves stage by stage.">
        <Runway bookings={bookings} setBookings={setBookings} />
      </Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel icon={CalendarCheck} title="Deliveries by week" sub="December, against target">
          <Bars
            data={[
              { label: "1–7", value: 15, tone: "ok" },
              { label: "8–14", value: 14, tone: "ok" },
              { label: "15–21", value: 12, tone: "accent", note: "so far" },
              { label: "22–28", value: 5, tone: "neutral", note: "booked" },
              { label: "29–31", value: 2, tone: "neutral", note: "booked" },
            ]}
            height={150}
          />
        </Panel>
        <Panel icon={Car} title="Bookings by model" sub="Last 30 days, 64 bookings">
          <Donut
            size={130}
            segments={[
              { label: "Tarra SUV", value: 29, tone: "accent" },
              { label: "Vela Sedan", value: 17, tone: "info" },
              { label: "Pixo Hatch", value: 13, tone: "warn" },
              { label: "Tarra EV", value: 5, tone: "ok" },
            ]}
            center="64"
            sub="bookings"
          />
        </Panel>
      </div>
    </div>
  );
}

function Runway({ bookings, setBookings }: { bookings: Booking[]; setBookings: React.Dispatch<React.SetStateAction<Booking[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [slotFor, setSlotFor] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<"All" | "Blocked" | "This week">("All");
  const booking = bookings.find((b) => b.id === open) ?? null;
  const shown = bookings.filter((b) => (filter === "All" ? true : filter === "Blocked" ? !!b.blocker : b.days <= 7));
  const ready = bookings.filter((b) => b.stage === 5 && !b.slot);

  function advance(id: string) {
    setBookings((cur) => cur.map((b) => (b.id === id && b.stage < 6 ? { ...b, stage: b.stage + 1, blocker: undefined } : b)));
    const b = bookings.find((x) => x.id === id);
    if (!b) return;
    const next = STAGES[Math.min(6, b.stage + 1)];
    toast.success(`${b.id}: ${next}`, { description: next === "Delivered" ? `Keys handed to ${b.customer}. Service reminders scheduled.` : `${b.customer} told on WhatsApp` });
    desk.log(`${b.id} ${b.customer} → ${next}`, next === "Delivered" ? "ok" : "info");
  }

  return (
    <div>
      <div className="mb-4 rounded-[12px] border border-d-line bg-d-sunk p-3">
        <p className="mb-2 flex items-center justify-between text-[11.5px] font-semibold uppercase tracking-[0.12em] text-d-mute">
          <span>Delivery bays today</span>
          <span className="normal-case tracking-normal">{ready.length} ready without a slot</span>
        </p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {SLOTS.map((s) => {
            const b = bookings.find((x) => x.slot === s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => (b ? setOpen(b.id) : ready.length ? setSlotFor(s) : toast.message(`${s} slot is free`, { description: "No car has passed PDI without a slot." }))}
                className={cn("rounded-[8px] border px-2 py-2 text-left transition-colors", b ? "border-d-accent bg-d-soft" : "border-dashed border-d-line hover:border-d-accent")}
              >
                <span className="block font-mono text-[12px] font-semibold">{s}</span>
                <span className="block truncate text-[11px] text-d-mute">{b ? b.customer : "Free"}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <Segmented size="sm" options={["All", "Blocked", "This week"] as const} value={filter} onChange={setFilter} />
        <div className="desk-noscroll hidden gap-0 overflow-x-auto text-[10.5px] text-d-mute md:flex" style={{ width: "min(60%, 640px)" }}>
          {STAGES.map((s) => (
            <span key={s} className="flex-1 truncate text-center font-mono uppercase tracking-wide">
              {s}
            </span>
          ))}
        </div>
      </div>
      <ul className="space-y-2">
        {shown.map((b, i) => {
          const pct = (b.stage / (STAGES.length - 1)) * 100;
          const tone: Tone = b.blocker ? "late" : b.days === 0 ? "ok" : "accent";
          return (
            <li key={b.id} className="desk-rise" style={{ animationDelay: `${i * 35}ms` }}>
              <button type="button" onClick={() => setOpen(b.id)} className="grid w-full items-center gap-3 rounded-[10px] border border-d-line bg-d-panel px-3 py-2.5 text-left transition-colors hover:bg-d-sunk md:grid-cols-[minmax(0,1fr)_min(60%,640px)]">
                <span className="flex min-w-0 items-center gap-3">
                  <span className="h-8 w-8 shrink-0 rounded-full ring-2 ring-d-line" style={{ background: b.hex }} />
                  <span className="min-w-0">
                    <span className="block truncate text-[13.5px] font-semibold">{b.customer}</span>
                    <span className="block truncate text-[11.5px] text-d-mute">
                      {b.model} · {b.town}
                    </span>
                    <span className="mt-0.5 block font-mono text-[11px]" style={{ color: `var(--d-${tone})` }}>
                      {b.stage === 6 ? "Delivered" : b.days === 0 ? `Today ${b.slot ?? ""}` : `${b.promised} · ${b.days}d`}
                    </span>
                  </span>
                </span>
                <span className="relative block h-10">
                  <span className="absolute inset-x-3 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-d-sunk" />
                  <span className="absolute left-3 top-1/2 h-[3px] -translate-y-1/2 rounded-full transition-[width] duration-700" style={{ width: `calc((100% - 24px) * ${pct / 100})`, background: `var(--d-${tone})` }} />
                  {STAGES.map((s, si) => (
                    <span
                      key={s}
                      title={s}
                      className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
                      style={{ left: `calc(12px + (100% - 24px) * ${si / (STAGES.length - 1)})`, borderColor: si <= b.stage ? `var(--d-${tone})` : "var(--d-line)", background: si < b.stage ? `var(--d-${tone})` : "var(--d-panel)" }}
                    />
                  ))}
                  <span className="absolute top-1/2 z-[1] flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-[left] duration-700" style={{ left: `calc(12px + (100% - 24px) * ${pct / 100})`, background: `var(--d-${tone})`, color: "var(--d-paper)" }}>
                    <CarFront className="h-4 w-4" />
                  </span>
                  {b.blocker && (
                    <span className="absolute -bottom-1 z-[2] max-w-[180px] -translate-x-1/2 truncate rounded-full bg-d-late px-1.5 text-[10px] font-semibold leading-[15px] text-d-paper" style={{ left: `clamp(70px, calc(12px + (100% - 24px) * ${pct / 100}), calc(100% - 70px))` }}>
                      {b.blocker}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <BookingSheet booking={booking} onClose={() => setOpen(null)} onAdvance={advance} onSlot={() => booking && setSlotFor("pick")} />
      <SlotModal
        slot={slotFor}
        ready={slotFor === "pick" && booking ? [booking] : ready}
        taken={bookings.filter((b) => b.slot).map((b) => b.slot!)}
        onClose={() => setSlotFor(null)}
        onBook={(id, slot) => {
          setBookings((cur) => cur.map((b) => (b.id === id ? { ...b, slot, days: 0, promised: "Today" } : b)));
          const b = bookings.find((x) => x.id === id);
          toast.success(`Delivery slot ${slot} booked`, { description: `${b?.customer} gets the invite with the bay and documents list` });
          desk.log(`${id} delivery booked for ${slot}`, "ok");
        }}
      />
    </div>
  );
}

function BookingSheet({ booking: b, onClose, onAdvance, onSlot }: { booking: Booking | null; onClose: () => void; onAdvance: (id: string) => void; onSlot: () => void }) {
  const desk = useDesk();
  return (
    <Sheet
      open={!!b}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={b ? `${b.id} · consultant ${b.consultant}` : ""}
      title={b?.customer ?? ""}
      sub={b ? `${b.model} · ${b.colour} · ${b.town}` : ""}
      footer={
        b && (
          <>
            {b.loan > 0 && b.stage <= 1 && (
              <Btn
                icon={Landmark}
                onClick={() => {
                  toast.success(`${b.financier} nudged`, { description: `File ${b.id}, ${inr(b.loan, { compact: true })}. Asked for status by 4 PM.` });
                  desk.log(`Lender nudged for ${b.id}`, "info");
                }}
              >
                Nudge lender
              </Btn>
            )}
            <Btn
              icon={MessageCircle}
              onClick={() => {
                toast.success(`Update sent to ${b.customer}`, { description: `In Tamil: "${STAGES[b.stage]} done, delivery ${b.promised}"` });
                desk.log(`Customer update sent to ${b.customer}`);
              }}
            >
              Update customer
            </Btn>
            {b.stage === 5 && !b.slot && (
              <Btn icon={CalendarCheck} onClick={onSlot}>
                Book slot
              </Btn>
            )}
            {b.stage < 6 && (
              <Btn variant="solid" icon={Check} onClick={() => onAdvance(b.id)}>
                {b.stage === 5 ? "Hand over keys" : `Mark ${STAGES[b.stage + 1]}`}
              </Btn>
            )}
          </>
        )
      }
    >
      {b && (
        <div className="space-y-5">
          <KV
            items={[
              { k: "On-road price", v: inr(b.price) },
              { k: "Finance", v: b.loan ? `${b.financier} · ${inr(b.loan, { compact: true })}` : b.financier },
              { k: "Promised", v: b.promised },
              { k: "Phone", v: b.phone },
            ]}
          />
          {b.blocker && <p className="rounded-[8px] border border-d-late/40 bg-d-late/10 px-3 py-2 text-[13px] text-d-late">Blocked: {b.blocker}</p>}
          <ol className="space-y-1.5">
            {STAGES.map((s, i) => (
              <li key={s} className={cn("flex items-center gap-3 rounded-[8px] border px-3 py-2 text-[13px]", i === b.stage ? "border-d-accent bg-d-soft" : "border-d-line")}>
                <span className={cn("flex h-5 w-5 items-center justify-center rounded-full border text-[10px]", i < b.stage ? "border-d-ok bg-d-ok text-d-paper" : "border-d-line")}>{i < b.stage ? <Check className="h-3 w-3" strokeWidth={3} /> : i + 1}</span>
                <span className="flex-1">{s}</span>
                {i === b.stage && <Pill tone={b.blocker ? "late" : "accent"}>{b.blocker ? "blocked" : "now"}</Pill>}
              </li>
            ))}
          </ol>
          <p className="rounded-[8px] bg-d-sunk px-3 py-2.5 text-[13px] leading-relaxed">{b.note}</p>
        </div>
      )}
    </Sheet>
  );
}

function SlotModal({ slot, ready, taken, onClose, onBook }: { slot: string | null; ready: Booking[]; taken: string[]; onClose: () => void; onBook: (id: string, slot: string) => void }) {
  const free = SLOTS.filter((s) => !taken.includes(s));
  const [pick, setPick] = React.useState("");
  const [at, setAt] = React.useState("");
  const id = pick || ready[0]?.id || "";
  const time = slot && slot !== "pick" ? slot : at || free[0] || "";
  return (
    <Modal open={!!slot} onOpenChange={(o) => !o && onClose()} title="Book a delivery slot" sub="The customer gets a WhatsApp invite with the bay number and the documents to bring.">
      <div className="space-y-3">
        <Field label="Car">
          <select className={inputClass} value={id} onChange={(e) => setPick(e.target.value)}>
            {ready.map((b) => (
              <option key={b.id} value={b.id}>
                {b.id} · {b.customer} · {b.model}
              </option>
            ))}
          </select>
        </Field>
        {slot === "pick" && (
          <Field label="Slot">
            <select className={inputClass} value={time} onChange={(e) => setAt(e.target.value)}>
              {free.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
        )}
        <div className="flex justify-end gap-2 pt-1">
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn
            variant="solid"
            icon={KeyRound}
            disabled={!id || !time}
            onClick={() => {
              onBook(id, time);
              onClose();
            }}
          >
            Book {time}
          </Btn>
        </div>
      </div>
    </Modal>
  );
}

/* ---------------- Stock yard ---------------- */

function StockTab({ stock, setStock }: { stock: StockCar[]; setStock: React.Dispatch<React.SetStateAction<StockCar[]>> }) {
  const desk = useDesk();
  const interest = (c: StockCar) => Math.round((c.cost * 0.095 * c.age) / 365);
  return (
    <div className="space-y-5">
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Panel icon={Warehouse} title="Stock by age" sub="86 cars, ₹9.4 Cr at cost. 10 shown below.">
          <AgingBar
            format={(v) => `${v} cars`}
            buckets={[
              { label: "Under 30 days", value: 52, tone: "ok" },
              { label: "30–60 days", value: 25, tone: "warn" },
              { label: "60–90 days", value: 7, tone: "late" },
              { label: "90+ days", value: 2, tone: "accent" },
            ]}
          />
          <p className="mt-4 text-[12.5px] text-d-mute">Inventory funding at 9.5% a year. Every car over 60 days costs roughly ₹250–₹450 a day to hold.</p>
        </Panel>
        <Panel icon={Sparkles} title="AI suggestion" sub="Old Stock Mover">
          <p className="text-[13.5px] leading-relaxed">
            The Ocean Blue Vela VX CVT has waited <b>96 days</b>. Offer it at ₹25,000 off with free ceramic coating to the 3 sedan enquiries under ₹11 L. With the OEM&apos;s ₹15,000 year-end support, margin stays near ₹41,000.
          </p>
          <Btn
            className="mt-3"
            variant="solid"
            icon={Send}
            onClick={() => {
              toast.success("Offer sent to 3 enquiries", { description: "Vela VX CVT Ocean Blue · ₹25k off + coating · valid till 31 Dec" });
              desk.log("Aged Vela offered to 3 sedan enquiries", "info");
            }}
          >
            Send the offer
          </Btn>
        </Panel>
      </div>
      <Panel title="Cars in stock" sub="Click Offer to send a car to matching enquiries">
        <DataTable
          rows={stock}
          rowKey={(c) => c.vin}
          search={(c) => `${c.model} ${c.colour} ${c.vin}`}
          searchPlaceholder="Search model or colour"
          filter={{ get: (c) => c.status, options: ["Free", "Allotted", "In transit"] }}
          columns={[
            { key: "v", label: "VIN", render: (c) => <span className="font-mono text-[12px]">{c.vin}</span> },
            { key: "m", label: "Model", render: (c) => <span className="font-medium">{c.model}</span>, sort: (c) => c.model },
            { key: "c", label: "Colour", render: (c) => c.colour, wide: true },
            { key: "a", label: "Days", align: "right", sort: (c) => c.age, render: (c) => <span className={cn("tnum font-mono", c.age > 60 ? "text-d-late" : c.age > 30 ? "text-d-warn" : "")}>{c.age}</span> },
            { key: "i", label: "Holding cost", align: "right", sort: (c) => interest(c), render: (c) => <span className="tnum font-mono text-[12px]">{inr(interest(c))}</span>, wide: true },
            { key: "s", label: "Status", render: (c) => <Pill tone={c.status === "Free" ? (c.age > 60 ? "late" : "neutral") : c.status === "Allotted" ? "ok" : "info"}>{c.status}</Pill> },
            {
              key: "x",
              label: "",
              align: "right",
              render: (c) =>
                c.status === "Free" ? (
                  <Btn
                    size="sm"
                    variant={c.age > 60 ? "solid" : "ghost"}
                    onClick={() => {
                      setStock((cur) => cur.map((x) => (x.vin === c.vin ? { ...x, status: "Allotted" } : x)));
                      toast.success(`${c.model} offered and held`, { description: "Sent to the best-matching enquiry; held for 48 hours." });
                      desk.log(`${c.model} ${c.colour} held for an enquiry`, "ok");
                    }}
                  >
                    Offer
                  </Btn>
                ) : null,
            },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Finance ---------------- */

function FinanceTab({ bookings, setBookings }: { bookings: Booking[]; setBookings: React.Dispatch<React.SetStateAction<Booking[]>> }) {
  const desk = useDesk();
  const files = bookings.filter((b) => b.loan > 0);
  const status = (b: Booking) => (b.stage === 0 ? "Docs collecting" : b.stage === 1 ? (b.blocker ? "Docs short" : "Sanctioned, DO next") : "DO received");
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Loan files live" value={files.length} icon={Landmark} />
        <Stat label="Loan value" value={inr(files.reduce((a, b) => a + b.loan, 0), { compact: true })} icon={BadgeCheck} tone="info" />
        <Stat label="Login to DO" value="3.4 days" delta="-0.6" deltaGood hint="December average" icon={FileCheck} tone="ok" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <Panel title="By lender" sub="Share of loans, last 90 days">
          <Donut
            size={130}
            segments={[
              { label: "Kongu Co-op Bank", value: 38, tone: "accent" },
              { label: "Cauvery Finance", value: 24, tone: "info" },
              { label: "Erode Urban Bank", value: 17, tone: "warn" },
              { label: "Others", value: 21, tone: "neutral" },
            ]}
            center="71%"
            sub="on loan"
          />
        </Panel>
        <Panel title="Files" sub="Nudge a lender, or mark the DO received to move the booking on">
          <DataTable
            rows={files}
            rowKey={(b) => b.id}
            columns={[
              { key: "c", label: "Customer", render: (b) => <span className="font-medium">{b.customer}</span> },
              { key: "l", label: "Lender", render: (b) => <span className="text-d-mute">{b.financier}</span>, wide: true },
              { key: "a", label: "Loan", align: "right", render: (b) => <span className="tnum font-mono">{inr(b.loan, { compact: true })}</span> },
              { key: "s", label: "Status", render: (b) => <Pill tone={b.stage >= 2 ? "ok" : b.blocker ? "late" : "warn"}>{status(b)}</Pill> },
              {
                key: "x",
                label: "",
                align: "right",
                render: (b) =>
                  b.stage <= 1 ? (
                    <span className="inline-flex gap-1">
                      <Btn size="sm" variant="ghost" icon={PhoneCall} onClick={() => { toast.success(`${b.financier} nudged for ${b.id}`); desk.log(`Lender nudged: ${b.id}`); }}>
                        Nudge
                      </Btn>
                      <Btn
                        size="sm"
                        variant="soft"
                        onClick={() => {
                          setBookings((cur) => cur.map((x) => (x.id === b.id ? { ...x, stage: 2, blocker: undefined } : x)));
                          toast.success(`DO received for ${b.id}`, { description: "Booking moved to allotment" });
                          desk.log(`DO received: ${b.id} ${b.customer}`, "ok");
                        }}
                      >
                        DO in
                      </Btn>
                    </span>
                  ) : (
                    <Check className="ml-auto h-4 w-4 text-d-ok" />
                  ),
              },
            ]}
          />
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- Service ---------------- */

function ServiceTab({ service, setService }: { service: Service[]; setService: React.Dispatch<React.SetStateAction<Service[]>> }) {
  const desk = useDesk();
  function set(s: Service, status: Service["status"], msg: string) {
    setService((cur) => cur.map((x) => (x.id === s.id ? { ...x, status } : x)));
    toast.success(msg);
    desk.log(`${s.customer}: ${status}`, status === "Booked" ? "ok" : "neutral");
  }
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Due in 30 days" value="132" icon={Wrench} />
        <Stat label="Free service return" value="71%" hint="last quarter" icon={BadgeCheck} tone="ok" />
        <Stat label="Paid service return" value="46%" delta="-4%" deltaGood={false} hint="drops at 20,000 km" icon={Car} tone="late" />
      </div>
      <Panel title="Calls for this week" sub="Service Caller rings first; anything not reachable comes here">
        <DataTable
          rows={service}
          rowKey={(s) => s.id}
          filter={{ get: (s) => s.status, options: ["To call", "Called", "Booked", "Not reachable"] }}
          columns={[
            { key: "c", label: "Customer", render: (s) => <span className="font-medium">{s.customer}</span> },
            { key: "v", label: "Car", render: (s) => <span className="text-d-mute">{s.car}</span>, wide: true },
            { key: "k", label: "Service", render: (s) => s.kind },
            { key: "d", label: "Due", render: (s) => <span className={cn("font-mono text-[12px]", s.due.startsWith("Overdue") && "text-d-late")}>{s.due}</span> },
            { key: "s", label: "Status", render: (s) => <Pill tone={s.status === "Booked" ? "ok" : s.status === "Not reachable" ? "late" : s.status === "Called" ? "info" : "warn"}>{s.status}</Pill> },
            {
              key: "x",
              label: "",
              align: "right",
              render: (s) =>
                s.status === "Booked" ? (
                  <Check className="ml-auto h-4 w-4 text-d-ok" />
                ) : (
                  <span className="inline-flex gap-1">
                    <Btn size="sm" variant="ghost" icon={MessageCircle} onClick={() => set(s, "Called", `Tamil voice note sent to ${s.customer}`)}>
                      Remind
                    </Btn>
                    <Btn size="sm" variant="soft" onClick={() => set(s, "Booked", `${s.customer} booked, free pickup within 15 km`)}>
                      Book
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
