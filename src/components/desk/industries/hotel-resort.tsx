"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  BedDouble,
  Bot,
  CalendarDays,
  CheckCheck,
  ConciergeBell,
  Gauge as GaugeIcon,
  Hotel,
  IndianRupee,
  LogIn,
  LogOut,
  MessageCircle,
  PartyPopper,
  Plug,
  SprayCan,
  TrendingUp,
  Users,
  Wrench,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Bars, Donut, HBars } from "../charts";
import { ApprovalQueue, Board, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Neelgiri Hill Resort, Ooty. Fictional 48-key hill resort.
   Today is Saturday 19 Dec, start of the Christmas peak.
   ============================================================ */

type Status = "Stayover" | "Departing" | "Arriving" | "Vacant clean" | "Vacant dirty" | "Out of order";
type RoomType = "Deluxe" | "Valley View" | "Valley Suite" | "Heritage Cottage";
type Source = "MakeMyTrip" | "Booking.com" | "Agoda" | "Direct" | "Travel agent" | "Walk-in";

type Room = {
  no: string;
  floor: string;
  type: RoomType;
  status: Status;
  guest?: string;
  from?: string;
  source?: Source;
  pax?: number;
  nights?: number;
  rate: number;
  balance?: number;
  note?: string;
};

const CODE: Record<string, Status> = { O: "Stayover", D: "Departing", A: "Arriving", C: "Vacant clean", X: "Vacant dirty", B: "Out of order" };
const RACK: Record<RoomType, number> = { Deluxe: 6500, "Valley View": 8200, "Valley Suite": 10500, "Heritage Cottage": 14800 };
const STATUS_TONE: Record<Status, Tone> = { Stayover: "accent", Departing: "warn", Arriving: "info", "Vacant clean": "ok", "Vacant dirty": "late", "Out of order": "neutral" };

const GUESTS: [string, string][] = [
  ["Aravind Subramanian", "Chennai"], ["Meenakshi Iyer", "Bengaluru"], ["Rohit & Sneha Kapoor", "Delhi"], ["Faizal Rahman", "Kochi"], ["Priya Raghavan", "Coimbatore"],
  ["Vikram Shetty", "Mangaluru"], ["Lakshmi Narayanan", "Madurai"], ["The D'Souza family", "Goa"], ["Harish Gowda", "Mysuru"], ["Nandini Reddy", "Hyderabad"],
  ["Karthik Balaji", "Chennai"], ["Anjali Menon", "Thrissur"], ["Siddharth Jain", "Mumbai"], ["Deepa Krishnan", "Salem"], ["Mohammed Irfan", "Bengaluru"],
  ["Ritu & Aman Bansal", "Gurugram"], ["Suresh Pillai", "Trivandrum"], ["Gayathri Sundar", "Chennai"], ["Arjun Nair", "Kozhikode"], ["Kavya Hegde", "Udupi"],
  ["Rahul Verma", "Pune"], ["Shalini Prabhu", "Bengaluru"], ["Naveen Kumar", "Tiruppur"], ["Bhavna Shah", "Ahmedabad"], ["Ganesh Murthy", "Hosur"],
  ["Ayesha Siddiqui", "Hyderabad"], ["Prakash Raju", "Erode"], ["Sanjana Rao", "Bengaluru"], ["Thomas Mathew", "Kottayam"], ["Divya Venkatesh", "Chennai"],
  ["Manoj Agarwal", "Kolkata"], ["Revathi Selvam", "Trichy"], ["Kiran Patil", "Belagavi"], ["Neha Malhotra", "Delhi"], ["Balu Chandran", "Palakkad"],
  ["Sowmya Ramesh", "Bengaluru"], ["Ajay Thakur", "Chandigarh"], ["Ishita Bose", "Bengaluru"], ["Vignesh Kannan", "Coimbatore"], ["Farah Khan", "Mumbai"],
  ["Ramya Srinivasan", "Chennai"], ["Joseph Varghese", "Ernakulam"], ["Hemant Joshi", "Nagpur"],
];
const SOURCES: Source[] = ["MakeMyTrip", "Direct", "Booking.com", "MakeMyTrip", "Travel agent", "Agoda", "Direct"];
const NOTES = ["Anniversary, cake at 8 PM", "Late checkout asked till 1 PM", "Needs heater + extra blanket", "Jain meals", "Honeymoon, flower bed", "Early check-in 10 AM", "Toy train tickets to book", "Pet-friendly cottage asked"];

function buildRooms(): Room[] {
  const floors: { name: string; prefix: string; type: RoomType; pattern: string; nos?: string[] }[] = [
    { name: "Cottages", prefix: "C", type: "Heritage Cottage", pattern: "OAOODA", nos: ["C1", "C2", "C3", "C4", "C5", "C6"] },
    { name: "First floor", prefix: "1", type: "Deluxe", pattern: "OOXAODOAOOBAOO" },
    { name: "Second floor", prefix: "2", type: "Valley View", pattern: "OAOODOOCAOAOOD" },
    { name: "Third floor", prefix: "3", type: "Valley Suite", pattern: "OAODOOXOAOCOAD" },
  ];
  let g = 0;
  return floors.flatMap((f) =>
    f.pattern.split("").map((ch, i) => {
      const status = CODE[ch];
      const no = f.nos ? f.nos[i] : `${f.prefix}${String(i + 1).padStart(2, "0")}`;
      const rate = Math.round((RACK[f.type] * (0.92 + ((i * 7) % 5) * 0.03)) / 50) * 50;
      const base: Room = { no, floor: f.name, type: f.type, status, rate };
      if (status === "Stayover" || status === "Departing" || status === "Arriving") {
        const [guest, from] = GUESTS[g % GUESTS.length];
        const source = SOURCES[g % SOURCES.length];
        const nights = 1 + ((g * 5) % 4);
        g += 1;
        return { ...base, guest, from, source, pax: 2 + (g % 3 === 0 ? 1 : 0), nights, balance: status === "Departing" ? rate * nights * (g % 2 ? 1 : 0.4) : status === "Arriving" && source !== "Direct" ? 0 : rate, note: g % 4 === 0 ? NOTES[g % NOTES.length] : undefined };
      }
      if (status === "Out of order") return { ...base, note: "Geyser element burnt, electrician at 2 PM" };
      return base;
    }),
  );
}
const SEED_ROOMS = buildRooms();
const SELLABLE = SEED_ROOMS.length - 1;

type RateRow = { type: RoomType; ours: number; mmt: number; booking: number; agoda: number; comp: number; left: number };
const SEED_RATES: RateRow[] = [
  { type: "Deluxe", ours: 6500, mmt: 6900, booking: 6900, agoda: 6400, comp: 7200, left: 3 },
  { type: "Valley View", ours: 8200, mmt: 8600, booking: 8600, agoda: 8600, comp: 9100, left: 3 },
  { type: "Valley Suite", ours: 10500, mmt: 11200, booking: 11200, agoda: 11200, comp: 11800, left: 3 },
  { type: "Heritage Cottage", ours: 14800, mmt: 15900, booking: 15900, agoda: 15900, comp: 16500, left: 1 },
];
const NEXT14 = ["19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31", "1 Jan"];
const OCC_FWD = [79, 74, 71, 77, 86, 94, 96, 92, 88, 90, 95, 98, 100, 81];
const OCC_LY = [72, 70, 66, 70, 81, 90, 93, 85, 83, 86, 91, 97, 99, 74];

type Banquet = { id: string; event: string; host: string; date: string; venue: "Rose Lawn" | "Pine Hall" | "Terrace"; pax: number; value: number; advance: number; stage: "Enquiry" | "Quoted" | "Advance paid" | "Confirmed" };
const BANQUETS: Banquet[] = [
  { id: "BQ-211", event: "Destination wedding, 2 days", host: "Raghunathan family, Chennai", date: "27–28 Dec", venue: "Rose Lawn", pax: 240, value: 1860000, advance: 900000, stage: "Confirmed" },
  { id: "BQ-214", event: "Christmas gala dinner", host: "Open to in-house guests", date: "24 Dec", venue: "Pine Hall", pax: 110, value: 286000, advance: 132000, stage: "Advance paid" },
  { id: "BQ-216", event: "Offsite, 3 nights", host: "Kovai Pumps Ltd", date: "8–10 Jan", venue: "Pine Hall", pax: 46, value: 1240000, advance: 0, stage: "Quoted" },
  { id: "BQ-217", event: "New Year's Eve bonfire", host: "In-house + day guests", date: "31 Dec", venue: "Terrace", pax: 150, value: 412000, advance: 98000, stage: "Advance paid" },
  { id: "BQ-219", event: "Engagement lunch", host: "Shetty family, Mangaluru", date: "3 Jan", venue: "Rose Lawn", pax: 90, value: 238000, advance: 0, stage: "Enquiry" },
  { id: "BQ-220", event: "School reunion, batch of '99", host: "Lawrence School alumni", date: "16 Jan", venue: "Terrace", pax: 70, value: 196000, advance: 0, stage: "Quoted" },
];

const team: TeamMember[] = [
  { name: "Senthil Natarajan", role: "Owner", status: "Busy", load: 88, focus: "Christmas rates and the Raghunathan wedding walk-through", tasks: [{ title: "Approve Christmas rate push", due: "10:30" }, { title: "Wedding site walk with planner", due: "3:00" }, { title: "Sign Kovai Pumps quote", due: "today" }], week: [1, 1, 1, 1, 1, 1], since: "2009" },
  { name: "Rekha Bellie", role: "Front office manager", status: "On floor", load: 84, focus: "11 arrivals; 3 want early check-in", tasks: [{ title: "Pre-assign rooms for arrivals", due: "11:00", done: true }, { title: "Settle 6 departures", due: "12:00" }], week: [1, 1, 1, 1, 1, 0], since: "2015" },
  { name: "Joseph Kurian", role: "Housekeeping head", status: "On floor", load: 92, focus: "8 rooms to turn before 2 PM", tasks: [{ title: "Turn departure rooms", due: "2:00" }, { title: "Winter blanket count", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Mahesh Hegde", role: "Chef", status: "Busy", load: 76, focus: "Christmas gala menu tasting", tasks: [{ title: "Gala menu tasting", due: "4:00" }, { title: "Plum cake batch 2", due: "6:00" }], week: [1, 1, 1, 1, 0, 1], since: "2018" },
  { name: "Divya Krishnamoorthy", role: "Sales & banquets", status: "In field", load: 68, focus: "Kovai Pumps offsite follow-up", tasks: [{ title: "Send revised offsite quote", due: "1:00" }, { title: "Engagement lunch menu", due: "Mon" }], week: [1, 1, 0, 1, 1, 1], since: "2021" },
  { name: "Ravi Bhojan", role: "Maintenance", status: "Busy", load: 71, focus: "Room 111 geyser, boiler service", tasks: [{ title: "Replace geyser element in 111", due: "2:00" }, { title: "Boiler pressure check", due: "7:00", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2016" },
  { name: "Anitha Joseph", role: "Accounts", status: "Off", load: 35, focus: "Half day; OTA reconciliation Monday", tasks: [{ title: "Reconcile MMT payout", due: "Mon" }], week: [1, 1, 1, 1, 1, 0], since: "2019" },
];

const agents: WorkforceAgent[] = [
  { name: "Rate Keeper", role: "Watches demand and competitor rates, suggests price moves", icon: TrendingUp, status: "Needs you", runsToday: 9, hoursSaved: 4.5, accuracy: 91, last: "6 min ago", skills: ["OTA rates", "Comp set", "Channel manager"], schedule: "Every 2 hours", inbox: [{ title: "Raise 24–31 Dec by 12%?", detail: "Forward occupancy 94–100%, comp set 8% above us. Projected +₹3.4 L for the week." }], log: ["Agoda Deluxe ₹100 below parity, flagged", "Comp set Sterling raised NYE by 15%", "Pushed weekday rates to 3 channels"] },
  { name: "Guest Concierge", role: "Answers guest WhatsApps and sends pre-arrival notes", icon: MessageCircle, status: "Running", runsToday: 38, hoursSaved: 6, accuracy: 94, last: "just now", skills: ["WhatsApp", "Tamil, English, Hindi", "Upsell"], schedule: "On every message", log: ["Sent 11 pre-arrival notes with directions from Kallatti", "Sold 3 bonfire add-ons, ₹4,500", "Booked toy-train tickets for D'Souza family"] },
  { name: "Housekeeping Dispatcher", role: "Turns checkouts into room assignments", icon: SprayCan, status: "Running", runsToday: 14, hoursSaved: 3, accuracy: 96, last: "3 min ago", skills: ["Room status", "Attendant load", "Arrival priority"], schedule: "On every checkout", log: ["Put C2 first, arriving guest at 12:30", "Balanced 8 rooms across 4 attendants", "Flagged 111 for maintenance"] },
  { name: "Banquet Closer", role: "Follows up event enquiries and advances", icon: PartyPopper, status: "Idle", runsToday: 2, hoursSaved: 2, accuracy: 87, last: "1 h ago", skills: ["Quotes", "Advance reminders", "Menu packs"], schedule: "Daily 11 AM", log: ["Reminded Kovai Pumps on offsite quote", "Shared engagement menu pack with Shetty family"] },
];

const integrations: Integration[] = [
  { name: "Channel manager", category: "Distribution", status: "Connected", detail: "Rates and availability to MakeMyTrip, Booking.com, Agoda.", synced: "2 min ago", records: "48 rooms · 3 OTAs", mark: "CM", color: "#166534" },
  { name: "WhatsApp Business", category: "Guests", status: "Connected", detail: "Pre-arrival notes, guest requests, banquet follow-ups.", synced: "just now", records: "1,140 chats", mark: "W", color: "#1f9d55" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Folios, GST invoices and OTA commissions.", synced: "20 min ago", records: "6,420 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Restaurant POS", category: "F&B", status: "Syncing", detail: "Room-charged bills post to the guest folio.", synced: "live", records: "84 bills today", mark: "P", color: "#b45309" },
  { name: "Google Business", category: "Reviews", status: "Connected", detail: "Reviews and replies, 4.5 from 2,180.", synced: "1 h ago", records: "2,180 reviews", mark: "G", color: "#ea4335" },
  { name: "Razorpay", category: "Payments", status: "Connected", detail: "Advance links for direct and banquet bookings.", synced: "12 min ago", records: "₹9.8 L this month", mark: "R", color: "#2563eb" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "hotel-resort",
  company: "Neelgiri Hill Resort",
  brand: "Neelgiri",
  city: "Ooty",
  state: "TN",
  icon: Hotel,
  tagline: "42 rooms and 6 heritage cottages · 2 banquet venues · 68 staff · Fern Hill",
  owner: { name: "Senthil Natarajan", first: "Senthil", initials: "SN", role: "Owner" },
  theme: {
    variant: "atelier",
    paper: "#f3f4ee",
    panel: "#ffffff",
    sunk: "#e8ece1",
    ink: "#132a1c",
    mute: "#5d6d61",
    line: "#dbe2d4",
    accent: "#166534",
    accentInk: "#ffffff",
    soft: "#e0eee2",
    ok: "#2f8a4f",
    warn: "#b8862c",
    late: "#b3402f",
    info: "#3a7190",
    heading: "display",
    radius: 14,
  },
  agenda: [
    { at: 9, title: "Morning briefing", detail: "11 arrivals, 6 departures, 79% tonight", tone: "accent", module: "rooms" },
    { at: 10.5, title: "Rate review", detail: "Christmas week, comp set 8% above", tone: "warn", module: "rates" },
    { at: 12, title: "Checkout rush", detail: "6 folios to settle", count: 6, tone: "info", module: "frontdesk" },
    { at: 14, title: "Rooms ready deadline", detail: "8 rooms to turn", count: 8, tone: "late", module: "housekeeping" },
    { at: 15, title: "Wedding site walk", detail: "Raghunathan family, Rose Lawn", tone: "accent", module: "banquets" },
    { at: 19.5, title: "Bonfire dinner", detail: "62 covers, live counter", tone: "ok" },
  ],
  activity: [
    { time: "11:42 AM", text: "Room 205 checked out, folio ₹24,600 settled on UPI", tone: "ok" },
    { time: "11:25 AM", text: "Rate Keeper: Agoda Deluxe ₹100 below parity", tone: "warn" },
    { time: "11:02 AM", text: "Guest Concierge sold 3 bonfire add-ons, ₹4,500", tone: "ok" },
    { time: "10:40 AM", text: "Room 111 marked out of order: geyser element", tone: "late" },
    { time: "10:15 AM", text: "Kovai Pumps opened the offsite quote twice", tone: "info" },
    { time: "9:30 AM", text: "Night audit closed: ₹3.06 L room revenue yesterday", tone: "neutral" },
  ],
  asks: [
    { q: "How full are we tonight?", a: "37 of 47 sellable rooms, 79%.\n\n• 26 stayovers and 11 arrivals.\n• 6 departures will free rooms by noon.\n• 10 rooms are still unsold: 3 Deluxe, 3 Valley View, 3 Valley Suites and 1 cottage.\n• Room 111 is out of order (geyser) until about 4 PM.\n\nLast Saturday we closed at 74%.", sources: ["Room status grid", "Channel manager"] },
    { q: "Should we raise Christmas rates?", a: "Yes, for 24–31 Dec.\n\nForward occupancy is 94–100% for those nights against 90–99% last year, and the comp set (Sterling, Savoy, Fortune) is 6–8% above us on every room type. A 12% rise across all channels adds about ₹3.4 L for the week and still keeps us under the comp set.\n\nKeep 19–23 Dec where they are; we are at 71–86% there.", sources: ["OTA rates", "Comp set", "Forward bookings"] },
    { q: "Which rooms must be ready by 2 PM?", a: "8 rooms: the 6 departures (C5, 106, 205, 214, 304, 314) and the 2 dirty rooms (103, 307).\n\nC2 goes first; Meenakshi Iyer arrives at 12:30. Joseph has 4 attendants on, so that is 2 rooms each.", sources: ["Housekeeping", "Arrivals"] },
    { q: "Where are bookings coming from?", a: "Of the 43 rooms with guests today, MakeMyTrip has the most, then Direct (website and WhatsApp), then Booking.com, travel agents and Agoda.\n\nDirect bookings save about 18% in commission. Guest Concierge converted 9 WhatsApp enquiries to direct bookings this week.", sources: ["Front desk", "Channel manager"] },
    { q: "How are banquets looking?", a: "₹42.3 L across 6 events, ₹11.3 L of it received as advance.\n\n• Raghunathan wedding (27–28 Dec): ₹18.6 L, confirmed, ₹9 L in.\n• Kovai Pumps offsite (8–10 Jan): ₹12.4 L, quoted, they opened it twice today.\n• Christmas gala and NYE bonfire: ₹6.98 L, advances in.\n\nThe Kovai quote is the one to close this week.", sources: ["Banquets", "Razorpay"] },
  ],
  run: {
    label: "Runs at 9 AM and every 2 hours.",
    title: "Revenue Desk",
    steps: [
      { text: "Read room status and today's arrivals and departures", result: "37 of 47 tonight, 10 unsold" },
      { text: "Pull our rates on MakeMyTrip, Booking.com and Agoda", result: "Agoda Deluxe ₹100 below parity" },
      { text: "Compare 3 competitor hotels for the next 14 nights", result: "Comp set 6–8% above us" },
      { text: "Forecast occupancy from pace vs last year", result: "24–31 Dec at 94–100%" },
      { text: "Draft rate changes and a last-minute offer", result: "+12% Christmas week, tonight's offer on WhatsApp" },
    ],
    outcome: "Raise 24–31 Dec by 12% on all channels (about +₹3.4 L), fix Agoda parity, and send tonight's 10 unsold rooms as a WhatsApp offer to past guests from Coimbatore and Bengaluru.",
    actions: ["Push +12% for 24–31 Dec", "Fix Agoda parity", "Send tonight's offer to past guests"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

type Ctx = { rooms: Room[]; setRooms: React.Dispatch<React.SetStateAction<Room[]>> };

export default function HotelResortDesk() {
  const [rooms, setRooms] = React.useState(SEED_ROOMS);
  const ctx: Ctx = { rooms, setRooms };
  const toTurn = rooms.filter((r) => r.status === "Vacant dirty" || r.status === "Departing").length;
  const arriving = rooms.filter((r) => r.status === "Arriving").length;

  const modules: DeskModule[] = [
    { id: "rooms", label: "Room grid", title: "Room status grid", blurb: "Every room and cottage, who is in it, who is coming and what needs cleaning", icon: BedDouble, notes: ["Each tile is a room. Colour shows its status right now.", "Click a room to check a guest in or out, mark it clean, or take it out of order.", "Counts and occupancy update across the desk as you act."], render: () => <RoomGrid ctx={ctx} /> },
    { id: "frontdesk", label: "Arrivals", count: arriving, title: "Arrivals and departures", blurb: "Today's guests in and out, with ETA, source and what they still owe", icon: ConciergeBell, render: () => <FrontDesk ctx={ctx} /> },
    { id: "housekeeping", label: "Housekeeping", count: toTurn, title: "Housekeeping", blurb: "Rooms to turn before 2 PM. Drag a card as the attendant moves.", icon: SprayCan, render: () => <Housekeeping ctx={ctx} /> },
    { id: "rates", label: "OTA rates", title: "Rates and channels", blurb: "Our rates on every channel against the comp set, and the next 14 nights", icon: TrendingUp, render: () => <Rates /> },
    { id: "banquets", label: "Banquets", count: BANQUETS.length, title: "Banquets and events", blurb: "Weddings, offsites and gala nights with their advances", icon: PartyPopper, render: () => <Banquets /> },
    { id: "team", label: "People", title: "People", blurb: "Front office, housekeeping, kitchen and maintenance today", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents on rates, guests, rooms and events", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "Channel manager, WhatsApp, POS and Tally", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: room status grid ---------------- */

function RoomGrid({ ctx }: { ctx: Ctx }) {
  const desk = useDesk();
  const { rooms, setRooms } = ctx;
  const [filter, setFilter] = React.useState<"All" | Status>("All");
  const [open, setOpen] = React.useState<string | null>(null);
  const room = rooms.find((r) => r.no === open) ?? null;
  const count = (s: Status) => rooms.filter((r) => r.status === s).length;
  const tonight = count("Stayover") + count("Arriving");
  const revenue = useDrift(311000, 900, 2600);
  const floors = Array.from(new Set(rooms.map((r) => r.floor)));

  function update(no: string, patch: Partial<Room>, msg: string, tone: Tone = "ok") {
    setRooms((cur) => cur.map((r) => (r.no === no ? { ...r, ...patch } : r)));
    toast.success(msg);
    desk.log(msg, tone);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Occupancy tonight" value={`${Math.round((tonight / SELLABLE) * 100)}%`} delta="+5 pts" hint={`${tonight} of ${SELLABLE} rooms`} icon={BedDouble} trend={[68, 70, 74, 72, 76, 74, Math.round((tonight / SELLABLE) * 100)]} />
        <Stat label="Arrivals left" value={count("Arriving")} hint={`${count("Departing")} departures to settle`} icon={LogIn} tone="info" />
        <Stat label="Room revenue tonight" value={inr(revenue, { compact: true })} delta="+9%" hint="ADR ₹8,400" icon={IndianRupee} tone="ok" trend={[2.6, 2.8, 2.7, 2.9, 3.0, 3.06, revenue / 1e5]} />
        <Stat label="Rooms to turn" value={count("Vacant dirty") + count("Departing")} hint="before 2 PM" icon={SprayCan} tone="warn" />
      </div>
      <Panel live title="Room status grid" sub="48 keys across the cottages and three floors. Click a room." action={<Segmented size="sm" options={[{ value: "All" as const, label: "All", count: rooms.length }, ...(Object.keys(STATUS_TONE) as Status[]).map((s) => ({ value: s, label: s, count: count(s) }))]} value={filter} onChange={setFilter} />}>
        <div className="space-y-4">
          {floors.map((f) => {
            const list = rooms.filter((r) => r.floor === f);
            return (
              <div key={f} className="grid gap-3 md:grid-cols-[130px_1fr]">
                <div>
                  <p className="text-[13.5px] font-semibold">{f}</p>
                  <p className="text-[11.5px] text-d-mute">
                    {list[0].type} · {inr(RACK[list[0].type])}
                  </p>
                </div>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-7 xl:grid-cols-[repeat(14,minmax(0,1fr))]">
                  {list.map((r) => {
                    const dim = filter !== "All" && r.status !== filter;
                    const c = `var(--d-${STATUS_TONE[r.status] === "neutral" ? "mute" : STATUS_TONE[r.status]})`;
                    return (
                      <button
                        key={r.no}
                        type="button"
                        onClick={() => setOpen(r.no)}
                        title={`${r.no} · ${r.status}${r.guest ? ` · ${r.guest}` : ""}`}
                        className="desk-rise relative flex aspect-square min-h-[54px] flex-col justify-between rounded-[10px] border p-1.5 text-left transition-all hover:-translate-y-0.5"
                        style={{
                          opacity: dim ? 0.25 : 1,
                          borderColor: `color-mix(in oklab, ${c} 45%, transparent)`,
                          background: r.status === "Out of order" ? `repeating-linear-gradient(45deg, var(--d-sunk) 0 5px, var(--d-panel) 5px 10px)` : `color-mix(in oklab, ${c} ${r.status === "Stayover" ? 16 : 11}%, var(--d-panel))`,
                        }}
                      >
                        <span className="font-mono text-[12px] font-semibold">{r.no}</span>
                        <span className="flex items-center justify-between">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />
                          {r.status === "Arriving" && <LogIn className="h-3 w-3 text-d-info" />}
                          {r.status === "Departing" && <LogOut className="h-3 w-3 text-d-warn" />}
                          {r.status === "Out of order" && <Wrench className="h-3 w-3 text-d-mute" />}
                          {r.note && r.status !== "Out of order" && <span className="h-1.5 w-1.5 rounded-full bg-d-late" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-d-mute">
          {(Object.keys(STATUS_TONE) as Status[]).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: `var(--d-${STATUS_TONE[s] === "neutral" ? "mute" : STATUS_TONE[s]})` }} /> {s}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-d-late" /> guest request
          </span>
        </div>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <Panel title="Tonight by room type" sub="Rooms still to sell">
          <HBars
            data={(Object.keys(RACK) as RoomType[]).map((t) => {
              const all = rooms.filter((r) => r.type === t && r.status !== "Out of order");
              const sold = all.filter((r) => r.status === "Stayover" || r.status === "Arriving").length;
              return { label: t, value: all.length - sold, sub: `${sold} of ${all.length} sold`, tone: all.length - sold > 2 ? "warn" : "ok" };
            })}
            format={(v) => `${v} left`}
          />
        </Panel>
        <Panel title="Next 14 nights" sub="Forward occupancy against the same nights last year">
          <AreaChart labels={NEXT14} series={[{ name: "This year", data: OCC_FWD, tone: "accent" }, { name: "Last year", data: OCC_LY, tone: "neutral", dashed: true }]} format={(v) => `${v}%`} height={170} />
        </Panel>
      </div>
      <RoomSheet room={room} onClose={() => setOpen(null)} update={update} />
    </div>
  );
}

function RoomSheet({ room, onClose, update }: { room: Room | null; onClose: () => void; update: (no: string, patch: Partial<Room>, msg: string, tone?: Tone) => void }) {
  if (!room) return <Sheet open={false} onOpenChange={() => {}} title="">{null}</Sheet>;
  const r = room;
  const actions: { label: string; icon: typeof LogIn; run: () => void; solid?: boolean }[] = [];
  if (r.status === "Arriving") actions.push({ label: "Check in", icon: LogIn, solid: true, run: () => update(r.no, { status: "Stayover" }, `${r.guest} checked in to ${r.no}`) });
  if (r.status === "Departing") actions.push({ label: `Settle ${inr(r.balance ?? 0)} and check out`, icon: LogOut, solid: true, run: () => update(r.no, { status: "Vacant dirty", guest: undefined, source: undefined, balance: 0, note: undefined }, `${r.no} checked out, folio settled`) });
  if (r.status === "Vacant dirty") actions.push({ label: "Mark cleaned and inspected", icon: CheckCheck, solid: true, run: () => update(r.no, { status: "Vacant clean" }, `${r.no} is ready to sell`) });
  if (r.status === "Out of order") actions.push({ label: "Back in service", icon: Wrench, solid: true, run: () => update(r.no, { status: "Vacant dirty", note: undefined }, `${r.no} back in service, sent to housekeeping`) });
  if (r.status === "Vacant clean") actions.push({ label: "Sell as walk-in", icon: ConciergeBell, solid: true, run: () => update(r.no, { status: "Stayover", guest: "Walk-in guest", source: "Walk-in", nights: 1, pax: 2, balance: r.rate }, `${r.no} sold to a walk-in at ${inr(r.rate)}`) });
  if (r.guest) actions.push({ label: "WhatsApp guest", icon: MessageCircle, run: () => { toast.success(`Message sent to ${r.guest}`, { description: r.status === "Arriving" ? "Directions from Kallatti ghat and check-in time" : "Anything we can arrange for this evening?" }); } });
  if (r.status !== "Out of order" && r.status !== "Stayover") actions.push({ label: "Out of order", icon: Wrench, run: () => update(r.no, { status: "Out of order", note: "Reported from desk, maintenance called" }, `${r.no} taken out of order`, "late") });

  return (
    <Sheet
      open
      onOpenChange={(o) => !o && onClose()}
      eyebrow={`${r.floor} · ${r.type}`}
      title={`Room ${r.no}`}
      sub={r.guest ? `${r.guest}, ${r.from ?? ""}` : r.status}
      footer={actions.map((a) => (
        <Btn key={a.label} icon={a.icon} variant={a.solid ? "solid" : "outline"} onClick={() => { a.run(); if (a.solid) onClose(); }}>
          {a.label}
        </Btn>
      ))}
    >
      <div className="space-y-5">
        <Pill tone={STATUS_TONE[r.status]}>{r.status}</Pill>
        <KV
          items={[
            { k: "Tonight's rate", v: inr(r.rate) },
            { k: "Rack rate", v: inr(RACK[r.type]) },
            { k: "Booked via", v: r.source ?? "—" },
            { k: "Guests", v: r.pax ? `${r.pax} adults` : "—" },
            { k: "Nights", v: r.nights ?? "—" },
            { k: "Balance due", v: r.balance ? <span className="text-d-warn">{inr(r.balance)}</span> : "Nil" },
          ]}
        />
        {r.note && <p className="rounded-[10px] border border-d-line bg-d-sunk px-3 py-2 text-[13px]">{r.note}</p>}
        {r.guest && (
          <div>
            <p className="mb-2 text-[12px] font-medium text-d-mute">Folio so far</p>
            <ul className="space-y-1.5 text-[13px]">
              {[["Room", r.rate * Math.max(1, (r.nights ?? 1) - 1)], ["Restaurant (POS)", 2840], ["Bonfire add-on", 1500], ["GST on room 12%", Math.round(r.rate * 0.12)]].map(([k, v]) => (
                <li key={k as string} className="flex justify-between rounded-[8px] border border-d-line px-3 py-1.5">
                  <span>{k}</span>
                  <span className="tnum font-mono">{inr(v as number)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Sheet>
  );
}

/* ---------------- Arrivals and departures ---------------- */

function FrontDesk({ ctx }: { ctx: Ctx }) {
  const desk = useDesk();
  const [view, setView] = React.useState<"Arrivals" | "Departures" | "In house">("Arrivals");
  const status: Status = view === "Arrivals" ? "Arriving" : view === "Departures" ? "Departing" : "Stayover";
  const rows = ctx.rooms.filter((r) => r.status === status);
  const sourceMix = ctx.rooms.filter((r) => r.source).reduce<Record<string, number>>((a, r) => ({ ...a, [r.source!]: (a[r.source!] ?? 0) + 1 }), {});
  const tones: Tone[] = ["accent", "ok", "info", "warn", "late", "neutral"];

  function act(r: Room) {
    if (r.status === "Arriving") ctx.setRooms((cur) => cur.map((x) => (x.no === r.no ? { ...x, status: "Stayover" } : x)));
    else if (r.status === "Departing") ctx.setRooms((cur) => cur.map((x) => (x.no === r.no ? { ...x, status: "Vacant dirty", guest: undefined, source: undefined, balance: 0 } : x)));
    const msg = r.status === "Arriving" ? `${r.guest} checked in to ${r.no}` : `${r.no} checked out, ${inr(r.balance ?? 0)} collected`;
    toast.success(msg);
    desk.log(msg, "ok");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Arrivals" value={ctx.rooms.filter((r) => r.status === "Arriving").length} hint="3 asked for early check-in" icon={LogIn} tone="info" />
        <Stat label="Departures" value={ctx.rooms.filter((r) => r.status === "Departing").length} hint="checkout by 11 AM" icon={LogOut} tone="warn" />
        <Stat label="To collect at checkout" value={inr(ctx.rooms.filter((r) => r.status === "Departing").reduce((a, r) => a + (r.balance ?? 0), 0), { compact: true })} hint="UPI, card or cash" icon={IndianRupee} />
        <Stat label="Guest rating, 30 days" value="4.5" delta="+0.1" hint="Google, 2,180 reviews" icon={CheckCheck} tone="ok" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <Panel title={view} sub="Click a row to check in or check out" action={<Segmented size="sm" options={["Arrivals", "Departures", "In house"] as const} value={view} onChange={setView} />}>
          <DataTable
            rows={rows}
            rowKey={(r) => r.no}
            search={(r) => `${r.no} ${r.guest} ${r.from}`}
            searchPlaceholder="Search guest or room"
            filter={{ get: (r) => r.source ?? "", options: ["MakeMyTrip", "Direct", "Booking.com", "Agoda", "Travel agent"] }}
            onRow={(r) => (r.status === "Stayover" ? toast(`${r.guest} · ${r.no}`, { description: `${r.nights} nights via ${r.source}` }) : act(r))}
            bulk={view === "Arrivals" ? [{ label: "Send pre-arrival WhatsApp", run: (k) => { toast.success(`${k.length} pre-arrival notes sent`, { description: "Directions, check-in time and the bonfire add-on" }); desk.log(`${k.length} pre-arrival notes sent`); } }] : undefined}
            columns={[
              { key: "no", label: "Room", render: (r) => <span className="font-mono font-semibold">{r.no}</span>, sort: (r) => r.no },
              { key: "guest", label: "Guest", render: (r) => <span className="font-medium">{r.guest}</span>, sort: (r) => r.guest ?? "" },
              { key: "from", label: "From", render: (r) => <span className="text-d-mute">{r.from}</span>, wide: true },
              { key: "src", label: "Source", render: (r) => <Pill tone={r.source === "Direct" ? "ok" : "neutral"}>{r.source}</Pill> },
              { key: "n", label: "Nights", align: "right", render: (r) => <span className="tnum font-mono">{r.nights}</span> },
              { key: "bal", label: "Due", align: "right", render: (r) => <span className="tnum font-mono">{r.balance ? inr(r.balance) : "Paid"}</span>, sort: (r) => r.balance ?? 0 },
              { key: "act", label: "", align: "right", render: (r) => (r.status === "Stayover" ? null : <Btn size="sm" variant="soft" icon={r.status === "Arriving" ? LogIn : LogOut} onClick={(e) => { e.stopPropagation(); act(r); }}>{r.status === "Arriving" ? "Check in" : "Check out"}</Btn>) },
            ]}
          />
        </Panel>
        <Panel title="Guests by source" sub="Everyone in house or arriving today">
          <Donut center={String(Object.values(sourceMix).reduce((a, b) => a + b, 0))} sub="rooms" segments={Object.entries(sourceMix).sort((a, b) => b[1] - a[1]).map(([label, value], i) => ({ label, value, tone: tones[i % tones.length] }))} />
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- Housekeeping ---------------- */

const ATTENDANTS = ["Selvi", "Mary", "Kumar", "Lakshmi"];
type HkStage = "todo" | "cleaning" | "inspect" | "ready";

function Housekeeping({ ctx }: { ctx: Ctx }) {
  const desk = useDesk();
  const [stage, setStage] = React.useState<Record<string, HkStage>>({});
  const list = ctx.rooms.filter((r) => r.status === "Vacant dirty" || r.status === "Departing" || stage[r.no]);
  const stageOf = (r: Room): HkStage => stage[r.no] ?? (r.status === "Departing" ? "todo" : r.status === "Vacant clean" ? "ready" : "todo");
  const ready = list.filter((r) => stageOf(r) === "ready").length;

  function move(no: string, col: string) {
    setStage((s) => ({ ...s, [no]: col as HkStage }));
    if (col === "ready") ctx.setRooms((cur) => cur.map((r) => (r.no === no && r.status === "Vacant dirty" ? { ...r, status: "Vacant clean" } : r)));
    desk.log(`Room ${no} moved to ${col}`, col === "ready" ? "ok" : "info");
    if (col === "ready") toast.success(`Room ${no} ready`, { description: "Front desk can now assign it" });
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Rooms on the board" value={list.length} hint="departures and dirty rooms" icon={SprayCan} />
        <Stat label="Ready" value={`${ready} / ${list.length}`} icon={CheckCheck} tone="ok" />
        <Stat label="Average turn time" value="34 min" delta="-4 min" deltaGood={false} hint="target 40" icon={GaugeIcon} />
      </div>
      <Panel title="Turn board" sub="Departure rooms go to the to-clean column once the guest is out. Drag as the work moves.">
        <Board
          columns={[
            { id: "todo", label: "To clean", tone: "late" },
            { id: "cleaning", label: "Cleaning", tone: "warn", limit: 4 },
            { id: "inspect", label: "Inspect", tone: "info" },
            { id: "ready", label: "Ready", tone: "ok" },
          ]}
          items={list}
          itemKey={(r) => r.no}
          getColumn={stageOf}
          onMove={move}
          minColumnWidth={200}
          renderCard={(r) => {
            const i = ctx.rooms.indexOf(r);
            const next = ({ todo: "cleaning", cleaning: "inspect", inspect: "ready", ready: "ready" } as const)[stageOf(r)];
            return (
              <div>
                <p className="flex items-center justify-between">
                  <span className="font-mono text-[14px] font-semibold">{r.no}</span>
                  <Pill tone={r.status === "Departing" ? "warn" : "neutral"}>{r.status === "Departing" ? "Guest out by 11" : r.type}</Pill>
                </p>
                <p className="mt-1 text-[12px] text-d-mute">Attendant: {ATTENDANTS[i % ATTENDANTS.length]}</p>
                {stageOf(r) !== "ready" && (
                  <Btn size="sm" variant="ghost" className="mt-2" onClick={() => move(r.no, next)}>
                    Move to {next}
                  </Btn>
                )}
              </div>
            );
          }}
        />
      </Panel>
      <Panel title="Attendant load" sub="Rooms assigned today, including stayover service">
        <HBars data={ATTENDANTS.map((a, i) => ({ label: a, value: [11, 9, 10, 8][i], sub: `${[2, 2, 2, 2][i]} checkouts`, tone: [11, 9, 10, 8][i] > 10 ? "warn" : "accent" }))} format={(v) => `${v} rooms`} />
      </Panel>
    </div>
  );
}

/* ---------------- Rates ---------------- */

function Rates() {
  const desk = useDesk();
  const [rates, setRates] = React.useState(SEED_RATES);
  const [pushed, setPushed] = React.useState(false);

  function bump(type: RoomType, by: number) {
    setRates((cur) => cur.map((r) => (r.type === type ? { ...r, ours: r.ours + by, mmt: r.mmt + by, booking: r.booking + by, agoda: r.agoda + by } : r)));
    toast.success(`${type} ${by > 0 ? "+" : ""}${inr(by)} on all channels`, { description: "Channel manager pushed to MakeMyTrip, Booking.com and Agoda" });
    desk.log(`${type} rate changed by ${inr(by)}`, "info");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="ADR this week" value="₹8,400" delta="+6%" icon={IndianRupee} trend={[7.6, 7.8, 7.9, 8.1, 8.2, 8.3, 8.4]} />
        <Stat label="RevPAR" value="₹6,640" delta="+11%" hint="ADR × 79%" icon={TrendingUp} tone="ok" />
        <Stat label="Parity issues" value={rates.filter((r) => r.agoda < r.mmt).length} hint="Agoda below MMT" icon={GaugeIcon} tone="warn" />
        <Stat label="OTA commission, Dec" value="₹2.9 L" hint="18% average" icon={CalendarDays} />
      </div>
      <Panel title="Rates tonight" sub="Our direct rate, each OTA and the comp set average (Sterling, Savoy, Fortune)">
        <DataTable
          rows={rates}
          rowKey={(r) => r.type}
          columns={[
            { key: "type", label: "Room type", render: (r) => <span className="font-medium">{r.type}</span> },
            { key: "ours", label: "Direct", align: "right", render: (r) => <span className="tnum font-mono font-semibold">{inr(r.ours)}</span> },
            { key: "mmt", label: "MakeMyTrip", align: "right", render: (r) => <span className="tnum font-mono">{inr(r.mmt)}</span> },
            { key: "bk", label: "Booking.com", align: "right", render: (r) => <span className="tnum font-mono">{inr(r.booking)}</span>, wide: true },
            { key: "ag", label: "Agoda", align: "right", render: (r) => <span className="tnum font-mono" style={{ color: r.agoda < r.mmt ? "var(--d-late)" : undefined }}>{inr(r.agoda)}</span> },
            { key: "comp", label: "Comp set", align: "right", render: (r) => <span className="tnum font-mono text-d-mute">{inr(r.comp)}</span> },
            { key: "left", label: "Left", align: "right", render: (r) => <span className="tnum font-mono">{r.left}</span> },
            {
              key: "act",
              label: "",
              align: "right",
              render: (r) => (
                <span className="inline-flex gap-1">
                  {r.agoda < r.mmt && (
                    <Btn size="sm" variant="soft" onClick={() => { setRates((cur) => cur.map((x) => (x.type === r.type ? { ...x, agoda: x.mmt } : x))); toast.success("Agoda parity fixed"); desk.log(`Agoda ${r.type} matched to ${inr(r.mmt)}`); }}>
                      Fix parity
                    </Btn>
                  )}
                  <Btn size="sm" onClick={() => bump(r.type, 500)}>+₹500</Btn>
                  <Btn size="sm" variant="ghost" onClick={() => bump(r.type, -500)}>−₹500</Btn>
                </span>
              ),
            },
          ]}
        />
      </Panel>
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Panel title="Christmas week" sub="Rate Keeper suggests +12% on 24–31 Dec" live>
          <AreaChart labels={NEXT14} series={[{ name: "Forward occupancy", data: OCC_FWD, tone: "accent" }, { name: "Last year", data: OCC_LY, tone: "neutral", dashed: true }]} format={(v) => `${v}%`} height={160} marker={{ index: 5, label: "Christmas Eve" }} />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px]">
              Projected gain <b>+₹3.4 L</b>, still 4% under the comp set.
            </p>
            {pushed ? (
              <Pill tone="ok">Pushed to 3 channels</Pill>
            ) : (
              <Btn variant="solid" icon={TrendingUp} onClick={() => { setPushed(true); toast.success("Christmas rates pushed", { description: "+12% for 24–31 Dec on all channels" }); desk.log("Christmas week +12% pushed to all channels", "ok"); }}>
                Push +12% for 24–31 Dec
              </Btn>
            )}
          </div>
        </Panel>
        <Panel title="Room nights by channel, December" sub="Commission-free direct is growing">
          <Bars height={190} data={[{ label: "MMT", value: 412, tone: "accent" }, { label: "Direct", value: 368, tone: "ok" }, { label: "Booking", value: 241, tone: "info" }, { label: "Agents", value: 132, tone: "warn" }, { label: "Agoda", value: 96, tone: "neutral" }]} />
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- Banquets ---------------- */

function Banquets() {
  const desk = useDesk();
  const [open, setOpen] = React.useState<Banquet | null>(null);
  const [stages, setStages] = React.useState<Record<string, Banquet["stage"]>>({});
  const stageOf = (b: Banquet) => stages[b.id] ?? b.stage;
  const total = BANQUETS.reduce((a, b) => a + b.value, 0);
  const adv = BANQUETS.reduce((a, b) => a + b.advance, 0);
  const tone: Record<Banquet["stage"], Tone> = { Enquiry: "neutral", Quoted: "warn", "Advance paid": "info", Confirmed: "ok" };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Events booked and quoted" value={inr(total, { compact: true })} hint={`${BANQUETS.length} events`} icon={PartyPopper} />
        <Stat label="Advances received" value={inr(adv, { compact: true })} hint={`${Math.round((adv / total) * 100)}% of value`} icon={IndianRupee} tone="ok" />
        <Stat label="Waiting on a yes" value={inr(BANQUETS.filter((b) => stageOf(b) === "Quoted").reduce((a, b) => a + b.value, 0), { compact: true })} hint="2 quotes out" icon={CalendarDays} tone="warn" />
      </div>
      <Panel title="Event book" sub="Click an event for its sheet">
        <DataTable
          rows={BANQUETS}
          rowKey={(b) => b.id}
          onRow={setOpen}
          columns={[
            { key: "date", label: "Date", render: (b) => <span className="font-mono text-[12px]">{b.date}</span> },
            { key: "ev", label: "Event", render: (b) => <span className="font-medium">{b.event}</span> },
            { key: "host", label: "Host", render: (b) => <span className="text-d-mute">{b.host}</span>, wide: true },
            { key: "venue", label: "Venue", render: (b) => b.venue },
            { key: "pax", label: "Pax", align: "right", render: (b) => <span className="tnum font-mono">{b.pax}</span> },
            { key: "val", label: "Value", align: "right", render: (b) => <span className="tnum font-mono">{inr(b.value, { compact: true })}</span>, sort: (b) => b.value },
            { key: "st", label: "Stage", render: (b) => <Pill tone={tone[stageOf(b)]}>{stageOf(b)}</Pill> },
          ]}
        />
      </Panel>
      <Panel title="Waiting on Senthil" sub="Quotes and discounts that need the owner">
        <ApprovalQueue
          items={[
            { id: "q1", title: "Kovai Pumps offsite: 6% corporate discount", sub: "46 pax, 3 nights, Pine Hall. Competing with a Kodaikanal resort.", amount: "₹11.66 L", meta: "Quote" },
            { id: "q2", title: "Raghunathan wedding: extra 8 rooms on 28 Dec", sub: "At ₹9,200 each, includes breakfast", amount: "₹73,600", meta: "Rooms" },
            { id: "q3", title: "Engagement lunch: waive lawn hire", sub: "If they confirm with 50% advance this week", amount: "₹35,000", meta: "Waiver" },
          ]}
        />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open?.id}
        title={open?.event ?? ""}
        sub={open ? `${open.host} · ${open.date} · ${open.venue}` : ""}
        footer={
          <>
            <Btn icon={MessageCircle} onClick={() => { toast.success("Advance link sent on WhatsApp", { description: open?.host }); desk.log(`Advance link sent for ${open?.id}`); }}>
              Send advance link
            </Btn>
            <Btn
              variant="solid"
              icon={CheckCheck}
              onClick={() => {
                if (!open) return;
                setStages((s) => ({ ...s, [open.id]: "Confirmed" }));
                toast.success(`${open.id} confirmed`, { description: "Rooms blocked and kitchen notified" });
                desk.log(`${open.event} confirmed`, "ok");
                setOpen(null);
              }}
            >
              Mark confirmed
            </Btn>
          </>
        }
      >
        {open && (
          <div className="space-y-5">
            <KV items={[{ k: "Guests", v: open.pax }, { k: "Value", v: inr(open.value) }, { k: "Advance", v: inr(open.advance) }, { k: "Balance", v: inr(open.value - open.advance) }]} />
            <div>
              <p className="mb-1.5 text-[12px] font-medium text-d-mute">Advance received</p>
              <Meter value={open.advance} max={open.value} tone="ok" />
            </div>
            <ul className="space-y-1.5 text-[13px]">
              {["Menu: South Indian + continental, 2 live counters", "Décor: florist from Mettupalayam", "Room block: guests get 15% off", "Generator backup booked"].map((x) => (
                <li key={x} className="rounded-[8px] border border-d-line px-3 py-2">
                  {x}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Sheet>
    </div>
  );
}
