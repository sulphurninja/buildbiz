"use client";

import * as React from "react";
import { cn } from "cn";
import { toast } from "sonner";
import {
  Armchair,
  Building2,
  Coffee,
  DoorOpen,
  IdCard,
  IndianRupee,
  LogIn,
  LogOut,
  MessageCircle,
  Phone,
  Plus,
  Presentation,
  QrCode,
  Send,
  Users,
  Wifi,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Donut } from "../charts";
import { AgingBar, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, Field, inputClass, inr, KV, Modal, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Sahyog Commons, Indore. Fictional coworking space on two floors
   in Vijay Nagar: hot desks, dedicated desks, private cabins, 3 meeting rooms.
   ============================================================ */

type SeatState = "in" | "booked" | "free" | "dues" | "daypass";
type Seat = { id: string; floor: 3 | 4; kind: "Hot desk" | "Dedicated"; state: SeatState; member?: string; company?: string; since?: string };
type Cabin = { id: string; floor: 3 | 4; seats: number; inNow: number; company: string; rent: number; till: string; dues: number };

const PEOPLE = [
  ["Ritesh Agrawal", "Freelance, UI design"],
  ["Sneha Joshi", "Poha Labs"],
  ["Aditya Mandloi", "Malwa Analytics"],
  ["Farheen Sheikh", "Freelance, content"],
  ["Nikhil Patidar", "Kalpvriksh Tech"],
  ["Priyanka Chouhan", "Narmada Legal LLP"],
  ["Vaibhav Jain", "Freelance, CA"],
  ["Ankita Rathore", "Poha Labs"],
  ["Saurabh Dubey", "Kalpvriksh Tech"],
  ["Mehul Khandelwal", "Ahilya Design Co"],
  ["Tanya Gupta", "Freelance, recruiter"],
  ["Harshit Porwal", "Malwa Analytics"],
  ["Ruchika Sen", "Indie game studio"],
  ["Kunal Sethi", "Freelance, video"],
] as const;

/** deterministic seat states so server and client match */
function buildSeats(): Seat[] {
  const out: Seat[] = [];
  ([3, 4] as const).forEach((floor) => {
    for (let i = 0; i < 24; i++) {
      const p = PEOPLE[(i * 5 + floor) % PEOPLE.length];
      const r = (i * 7 + floor * 3) % 10;
      const state: SeatState = r === 0 ? "dues" : r < 7 ? "in" : r < 9 ? "booked" : "free";
      out.push({ id: `${floor}D${i + 1}`, floor, kind: "Dedicated", state, member: state === "free" ? undefined : p[0], company: state === "free" ? undefined : p[1], since: state === "in" ? `${8 + (i % 3)}:${String((i * 13) % 60).padStart(2, "0")} AM` : undefined });
    }
    for (let i = 0; i < 32; i++) {
      const p = PEOPLE[(i * 3 + floor * 2) % PEOPLE.length];
      const r = (i * 11 + floor) % 12;
      const state: SeatState = r < 5 ? "in" : r < 6 ? "daypass" : r < 7 ? "booked" : "free";
      out.push({ id: `${floor}H${i + 1}`, floor, kind: "Hot desk", state, member: state === "free" ? undefined : state === "daypass" ? `Day pass #${410 + i}` : p[0], company: state === "free" ? undefined : state === "daypass" ? "Walk-in" : p[1], since: state === "in" || state === "daypass" ? `${9 + (i % 3)}:${String((i * 17) % 60).padStart(2, "0")} AM` : undefined });
    }
  });
  return out;
}

const seedCabins: Cabin[] = [
  { id: "301", floor: 3, seats: 4, inNow: 3, company: "Narmada Legal LLP", rent: 38000, till: "Mar 2027", dues: 0 },
  { id: "302", floor: 3, seats: 6, inNow: 5, company: "Malwa Analytics", rent: 54000, till: "Jun 2027", dues: 0 },
  { id: "303", floor: 3, seats: 6, inNow: 2, company: "Ahilya Design Co", rent: 52000, till: "Jan 2027", dues: 104000 },
  { id: "304", floor: 3, seats: 8, inNow: 7, company: "Kalpvriksh Tech", rent: 70000, till: "Dec 2027", dues: 0 },
  { id: "305", floor: 3, seats: 10, inNow: 0, company: "Vacant, 2 viewings this week", rent: 84000, till: "—", dues: 0 },
  { id: "401", floor: 4, seats: 6, inNow: 6, company: "Poha Labs", rent: 54000, till: "Sep 2027", dues: 0 },
  { id: "402", floor: 4, seats: 8, inNow: 5, company: "TrueNorth Insurance Brokers", rent: 68000, till: "Feb 2027", dues: 68000 },
  { id: "403", floor: 4, seats: 12, inNow: 9, company: "Sankalp EdTech (sales team)", rent: 98000, till: "Aug 2027", dues: 0 },
  { id: "404", floor: 4, seats: 14, inNow: 12, company: "Bharat Freight Systems", rent: 1.12e5, till: "Nov 2027", dues: 0 },
];

const ROOMS = [
  { id: "rajwada", name: "Rajwada", seats: 8, floor: 3, rate: 600 },
  { id: "sarafa", name: "Sarafa", seats: 4, floor: 3, rate: 350 },
  { id: "lalbagh", name: "Lalbagh", seats: 14, floor: 4, rate: 900 },
] as const;
const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
type RoomBooking = { id: string; room: string; from: number; to: number; who: string };
const seedRoomBookings: RoomBooking[] = [
  { id: "R1", room: "rajwada", from: 10, to: 11.5, who: "Kalpvriksh Tech · sprint review" },
  { id: "R2", room: "rajwada", from: 14, to: 15, who: "Narmada Legal · client meeting" },
  { id: "R3", room: "rajwada", from: 16, to: 18, who: "Poha Labs · investor call" },
  { id: "R4", room: "sarafa", from: 9, to: 10, who: "Vaibhav Jain · audit client" },
  { id: "R5", room: "sarafa", from: 11, to: 13, who: "Interviews · Malwa Analytics" },
  { id: "R6", room: "sarafa", from: 17, to: 18, who: "Tanya Gupta · candidate call" },
  { id: "R7", room: "lalbagh", from: 11, to: 13, who: "Sankalp EdTech · sales training" },
  { id: "R8", room: "lalbagh", from: 15, to: 17, who: "Alumni meetup (external)" },
  { id: "R9", room: "lalbagh", from: 9, to: 10.5, who: "Bharat Freight · weekly review" },
  { id: "R10", room: "rajwada", from: 12, to: 13, who: "Malwa Analytics · client demo" },
];

type Invoice = { no: string; member: string; plan: string; amount: number; due: string; days: number; status: "Paid" | "Due" | "Overdue" };
const seedInvoices: Invoice[] = [
  { no: "SC/DEC/112", member: "TrueNorth Insurance Brokers", plan: "Cabin 402, 8 seats", amount: 80240, due: "5 Dec", days: 13, status: "Overdue" },
  { no: "SC/DEC/108", member: "Ahilya Design Co", plan: "Cabin 303, 6 seats", amount: 61360, due: "5 Dec", days: 13, status: "Overdue" },
  { no: "SC/NOV/097", member: "Ahilya Design Co", plan: "Cabin 303, 6 seats", amount: 61360, due: "5 Nov", days: 43, status: "Overdue" },
  { no: "SC/DEC/131", member: "Kunal Sethi", plan: "Dedicated desk", amount: 10030, due: "5 Dec", days: 13, status: "Overdue" },
  { no: "SC/DEC/134", member: "Farheen Sheikh", plan: "Dedicated desk", amount: 10030, due: "5 Dec", days: 13, status: "Overdue" },
  { no: "SC/DEC/140", member: "Indie game studio (Ruchika Sen)", plan: "2 dedicated desks", amount: 20060, due: "20 Dec", days: 0, status: "Due" },
  { no: "SC/DEC/141", member: "Poha Labs", plan: "Cabin 401 + 2 hot desks", amount: 79060, due: "20 Dec", days: 0, status: "Due" },
  { no: "SC/DEC/103", member: "Kalpvriksh Tech", plan: "Cabin 304, 8 seats", amount: 82600, due: "5 Dec", days: 0, status: "Paid" },
  { no: "SC/DEC/105", member: "Bharat Freight Systems", plan: "Cabin 404, 14 seats", amount: 132160, due: "5 Dec", days: 0, status: "Paid" },
  { no: "SC/DEC/150", member: "Tanya Gupta", plan: "Hot desk, monthly", amount: 7670, due: "22 Dec", days: 0, status: "Due" },
];

type Visitor = { id: string; name: string; host: string; purpose: string; at: string; state: "Expected" | "In" | "Left" };
const seedVisitors: Visitor[] = [
  { id: "V-2201", name: "Amit Bhandari", host: "Poha Labs", purpose: "Investor meeting", at: "4:00 PM", state: "Expected" },
  { id: "V-2198", name: "Shweta Vyas", host: "Narmada Legal LLP", purpose: "Client", at: "2:00 PM", state: "Expected" },
  { id: "V-2195", name: "Rohan Tiwari", host: "Malwa Analytics", purpose: "Interview", at: "11:00 AM", state: "In" },
  { id: "V-2194", name: "Pallavi Nema", host: "Malwa Analytics", purpose: "Interview", at: "11:45 AM", state: "In" },
  { id: "V-2190", name: "Courier, Blue Dart", host: "Front desk", purpose: "Delivery", at: "10:20 AM", state: "Left" },
  { id: "V-2188", name: "Deepak Solanki", host: "Kalpvriksh Tech", purpose: "Vendor demo", at: "10:00 AM", state: "Left" },
];

const team: TeamMember[] = [
  { name: "Ruchi Khandelwal", role: "Co-founder", status: "Busy", load: 86, focus: "Cabin 305 viewings and the TrueNorth overdue", tasks: [{ title: "Show cabin 305 to a fintech team", due: "12:30" }, { title: "Call TrueNorth on ₹80k overdue", due: "3:00" }, { title: "Approve January price list", due: "today" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
  { name: "Abhishek Nagar", role: "Community manager", status: "On floor", load: 78, focus: "Member requests and Friday's chai-and-demo evening", tasks: [{ title: "Fix 4D7 monitor request", due: "12:00", done: true }, { title: "Friday demo night invites", due: "5:00" }], week: [1, 1, 1, 1, 1, 0], since: "2022" },
  { name: "Komal Yadav", role: "Front desk", status: "On floor", load: 72, focus: "Visitor passes and meeting-room bookings", tasks: [{ title: "Pass for 4 PM investor", due: "3:45" }, { title: "Day-pass sales", due: "all day" }], week: [1, 1, 1, 1, 1, 1], since: "2023" },
  { name: "Manoj Verma", role: "Facilities & IT", status: "Busy", load: 80, focus: "4th floor Wi-Fi access point and AC service", tasks: [{ title: "Replace AP near Lalbagh", due: "1:00" }, { title: "AC AMC visit", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
  { name: "Sakshi Mehta", role: "Accounts & billing", status: "On floor", load: 64, focus: "December reminders and GST invoices", tasks: [{ title: "Send 5 overdue reminders", due: "11:00", done: true }, { title: "GSTR-1 data to CA", due: "Sat" }], week: [1, 1, 1, 1, 0, 1], since: "2022" },
];

const agents: WorkforceAgent[] = [
  { name: "Seat Steward", role: "Matches check-ins to bookings and frees no-show desks", icon: Armchair, status: "Running", runsToday: 18, hoursSaved: 3, accuracy: 95, last: "just now", skills: ["Door access", "Wi-Fi logins", "Bookings"], schedule: "Every 15 min", log: ["Freed 3 hot desks booked but not used by 11", "Sold 2 of them as day passes", "4D7 monitor request logged for Manoj"] },
  { name: "Billing Chaser", role: "Sends GST invoices, reminders and UPI links", icon: IndianRupee, status: "Needs you", runsToday: 5, hoursSaved: 4, accuracy: 92, last: "40 min ago", skills: ["Invoices", "UPI links", "Tally"], schedule: "Daily 11 AM", inbox: [{ title: "Ahilya Design owes 2 months, ₹1.23 L", detail: "Cabin 303 contract ends Jan. Suggest a call from Ruchi before the 3rd reminder." }], log: ["Sent 5 reminders on WhatsApp", "TrueNorth opened the invoice twice, no payment", "Kalpvriksh paid ₹82,600 on time"] },
  { name: "Room Desk", role: "Books meeting rooms on WhatsApp and tracks credits", icon: Presentation, status: "Running", runsToday: 11, hoursSaved: 2, accuracy: 97, last: "12 min ago", skills: ["Room calendar", "Member credits", "WhatsApp"], schedule: "On request", log: ["Booked Lalbagh 3–5 PM for the alumni meetup", "Poha Labs used 14 of 20 credits", "Moved an interview from Rajwada to Sarafa"] },
  { name: "Tour Guide", role: "Replies to enquiries and books viewings for vacant cabins", icon: Building2, status: "Needs you", runsToday: 4, hoursSaved: 2.5, accuracy: 88, last: "1 h ago", skills: ["Website chat", "Google Maps listing", "Price list"], schedule: "On every enquiry", inbox: [{ title: "Fintech team of 9 wants cabin 305", detail: "They asked for ₹78,000 a month on a 12-month lock-in. List price is ₹84,000." }], log: ["2 viewings booked for cabin 305", "Sent price list to 6 enquiries", "Day-pass enquiries up 30% this week"] },
];

const integrations: Integration[] = [
  { name: "Door access (RFID)", category: "Access", status: "Connected", detail: "Check-ins and check-outs at both floors.", synced: "live", records: "142 entries today", mark: "ID", color: "#f97316" },
  { name: "Wi-Fi controller", category: "Network", status: "Syncing", detail: "Logins by member; one 4th-floor access point down.", synced: "live", records: "211 devices", mark: "Wi", color: "#60a5fa" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Monthly GST invoices and receipts.", synced: "30 min ago", records: "4,410 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Razorpay", category: "Payments", status: "Connected", detail: "UPI links, auto-debit for desks, day passes.", synced: "3 min ago", records: "₹4.1 L this month", mark: "R", color: "#2563eb" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Room bookings, visitor passes and billing reminders.", synced: "just now", records: "1,320 chats", mark: "W", color: "#1f9d55" },
  { name: "Google Calendar", category: "Rooms", status: "Connected", detail: "Meeting rooms visible to cabin members.", synced: "5 min ago", records: "3 rooms", mark: "C", color: "#4285f4" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "coworking",
  company: "Sahyog Commons",
  brand: "Sahyog",
  city: "Indore",
  state: "MP",
  icon: Building2,
  tagline: "Vijay Nagar · 2 floors · 186 seats · 9 cabins · 132 members",
  owner: { name: "Ruchi Khandelwal", first: "Ruchi", initials: "RK", role: "Co-founder" },
  theme: {
    variant: "control",
    paper: "#0f141c",
    panel: "#161d28",
    sunk: "#121821",
    ink: "#e8edf4",
    mute: "#8b97a8",
    line: "#243041",
    accent: "#f97316",
    accentInk: "#1a0d03",
    soft: "#2b1d12",
    ok: "#5cc98a",
    warn: "#e8b84a",
    late: "#f26464",
    info: "#60a5fa",
    heading: "mono",
  },
  pulse: [
    { label: "In the building", value: "116", delta: "+9", trend: [34, 61, 88, 101, 108, 104, 116], module: "map" },
    { label: "Seats sold", value: "158 / 186", delta: "85%", trend: [140, 144, 147, 150, 153, 156, 158], tone: "ok", module: "map" },
    { label: "Rooms booked today", value: "15 h", delta: "of 33", trend: [9, 11, 12, 14, 13, 15, 15], tone: "info", module: "rooms" },
    { label: "Overdue", value: "₹2.23 L", delta: "+₹80k", good: false, trend: [1.1, 1.3, 1.4, 1.43, 1.43, 2.23, 2.23], tone: "late", module: "billing" },
    { label: "Monthly billing", value: "₹14.6 L", delta: "+6%", trend: [12.4, 12.9, 13.2, 13.6, 13.9, 14.2, 14.6], module: "billing" },
  ],
  agenda: [
    { at: 9, title: "Doors open", detail: "Day passes at the front desk", tone: "neutral", module: "map" },
    { at: 11, title: "No-show sweep", detail: "Free hot desks not checked in by 11", tone: "info", module: "map" },
    { at: 12.5, title: "Cabin 305 viewing", detail: "Fintech team of 9", tone: "accent", module: "map" },
    { at: 15, title: "Billing call", detail: "TrueNorth, ₹80,240 overdue", tone: "late", module: "billing" },
    { at: 15, title: "Alumni meetup", detail: "Lalbagh, 40 visitors expected", count: 40, tone: "warn", module: "visitors" },
    { at: 16, title: "Investor visit, Poha Labs", detail: "Pass ready at the desk", tone: "ok", module: "visitors" },
  ],
  activity: [
    { time: "11:40 AM", text: "2 freed hot desks sold as day passes (₹499 each)", tone: "ok" },
    { time: "11:05 AM", text: "Seat Steward freed 3 hot desks: booked, not checked in", tone: "info" },
    { time: "10:50 AM", text: "4th floor access point near Lalbagh dropped; Manoj on it", tone: "late" },
    { time: "10:30 AM", text: "Kalpvriksh Tech booked Rajwada for a sprint review", tone: "neutral" },
    { time: "10:10 AM", text: "Fintech team asked to view cabin 305 at 12:30", tone: "info" },
    { time: "9:20 AM", text: "Bharat Freight paid ₹1,32,160 for December", tone: "ok" },
  ],
  asks: [
    { q: "How full are we right now?", a: "116 people are in the building. 158 of 186 seats are sold (85%).\n\n• Cabins: 8 of 9 let; 305 (10 seats) is vacant with 2 viewings this week.\n• Dedicated desks: 48 on two floors, 6 free.\n• Hot desks: 64 seats, 27 free right now; members on flexi plans come and go.\n\nThe 3rd floor is busier; the 4th has the free hot desks today.", sources: ["Live seat map", "Door access"] },
    { q: "Who owes us money?", a: "₹2.23 L overdue across 4 members:\n• Ahilya Design Co, cabin 303: ₹1.23 L, two months (Nov and Dec). Their contract ends in January.\n• TrueNorth Insurance Brokers, cabin 402: ₹80,240, 13 days late.\n• Kunal Sethi and Farheen Sheikh: ₹10,030 each for dedicated desks.\n\nAnother ₹1.07 L falls due on 20–22 Dec.", sources: ["Member billing", "Razorpay"] },
    { q: "Should we give the fintech team ₹78,000 for cabin 305?", a: "Yes, if they take a 12-month lock-in. Cabin 305 has been empty for 7 weeks, which has cost about ₹1.4 L at list price.\n\nAt ₹78,000 you give up ₹72,000 a year against list, but fill 10 seats from January. Ask for 2 months' deposit and fixed meeting-room credits (20 hours) instead of unlimited.", sources: ["Cabins", "Tour Guide"] },
    { q: "Are the meeting rooms worth it?", a: "Today 15 of 33 bookable hours are taken (45%). Lalbagh earns the most from outside bookings like the alumni meetup.\n\nThis month: ₹62,400 from paid room hours and day users, plus credits used by cabin members. Sarafa is busy all afternoon. A second small room for interviews would fill.", sources: ["Room calendar"] },
    { q: "Draft a reminder for Ahilya Design", a: "Draft (not sent):\n\n“Hi Mehul, hope the studio is doing well! A gentle reminder that the invoices for cabin 303 for November and December (₹61,360 each, including GST) are still open. Here's a UPI link for both. Your contract is up for renewal in January; happy to sit down over chai and talk about it. – Ruchi, Sahyog Commons”", sources: ["SC/NOV/097", "SC/DEC/108"] },
  ],
  run: {
    label: "Runs every 15 minutes in open hours. You can also run it now.",
    title: "Floor Check",
    steps: [
      { text: "Read door check-ins and Wi-Fi logins", result: "116 in, 3rd floor 58, 4th floor 58" },
      { text: "Match hot-desk bookings to check-ins", result: "3 booked desks unused since 9" },
      { text: "Check meeting rooms against the calendar", result: "Lalbagh setup for 40 people at 3" },
      { text: "Scan overdue invoices", result: "₹2.23 L overdue, 1 member at 43 days" },
      { text: "Draft actions", result: "Free 3 desks, 2 reminders, 1 visitor pass" },
    ],
    outcome: "Free the 3 unused hot desks for walk-ins (about ₹1,500 in day passes). Ruchi to call Ahilya Design before the 3rd reminder, and print 40 visitor passes for the 3 PM meetup.",
    actions: ["Free 3 hot desks", "Send 2 billing reminders", "Print 40 meetup passes", "Book Ruchi's call with Mehul"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function CoworkingDesk() {
  const [seats, setSeats] = React.useState<Seat[]>(buildSeats);
  const [cabins, setCabins] = React.useState(seedCabins);
  const [invoices, setInvoices] = React.useState(seedInvoices);
  const [rooms, setRooms] = React.useState(seedRoomBookings);
  const [visitors, setVisitors] = React.useState(seedVisitors);

  // simulated door check-ins: a booked seat checks in every few seconds
  React.useEffect(() => {
    const id = window.setInterval(() => {
      setSeats((cur) => {
        const i = cur.findIndex((s) => s.state === "booked");
        if (i < 0) return cur;
        const next = [...cur];
        next[i] = { ...next[i], state: "in", since: "just now" };
        return next;
      });
    }, 9000);
    return () => window.clearInterval(id);
  }, []);

  const overdue = invoices.filter((i) => i.status === "Overdue").length;

  const modules: DeskModule[] = [
    {
      id: "map",
      label: "Live seat map",
      count: seats.filter((s) => s.state === "free").length,
      title: "Live seat map",
      blurb: "Every desk, cabin and room on both floors, as people badge in",
      icon: Armchair,
      notes: ["Green is checked in, blue is booked but not here yet, red is a member with an overdue bill, orange is a day pass. Empty squares are free.", "Click a desk or cabin to see who it belongs to, sell a day pass or send a reminder.", "Seats turn green on their own as people badge in at the door."],
      render: () => <MapHome seats={seats} setSeats={setSeats} cabins={cabins} setCabins={setCabins} rooms={rooms} />,
    },
    { id: "billing", label: "Member billing", count: overdue, title: "Member billing", blurb: "Monthly invoices with GST, what's paid and what's late", icon: IndianRupee, render: () => <BillingTab invoices={invoices} setInvoices={setInvoices} /> },
    { id: "rooms", label: "Meeting rooms", title: "Meeting rooms", blurb: "Today's bookings in Rajwada, Sarafa and Lalbagh", icon: Presentation, render: () => <RoomsTab rooms={rooms} setRooms={setRooms} /> },
    { id: "visitors", label: "Visitor passes", count: visitors.filter((v) => v.state === "Expected").length, title: "Visitor passes", blurb: "Who's expected, who's in and who has left", icon: IdCard, render: () => <VisitorsTab visitors={visitors} setVisitors={setVisitors} /> },
    { id: "team", label: "People", title: "People", blurb: "Community, front desk, facilities and billing", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI helpers for seats, billing, rooms and enquiries", icon: Zap, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "Door access, Wi-Fi, Tally, Razorpay and WhatsApp", icon: Send, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Home: live seat map ---------------- */

const seatTone: Record<SeatState, Tone | "free"> = { in: "ok", booked: "info", dues: "late", daypass: "accent", free: "free" };
const seatLabel: Record<SeatState, string> = { in: "Checked in", booked: "Booked, not in yet", dues: "Overdue bill", daypass: "Day pass", free: "Free" };

function MapHome({
  seats,
  setSeats,
  cabins,
  setCabins,
  rooms,
}: {
  seats: Seat[];
  setSeats: React.Dispatch<React.SetStateAction<Seat[]>>;
  cabins: Cabin[];
  setCabins: React.Dispatch<React.SetStateAction<Cabin[]>>;
  rooms: RoomBooking[];
}) {
  const desk = useDesk();
  const [floor, setFloor] = React.useState<"3" | "4">("3");
  const [seatId, setSeatId] = React.useState<string | null>(null);
  const [cabinId, setCabinId] = React.useState<string | null>(null);
  const [sell, setSell] = React.useState<string | null>(null);
  const f = Number(floor) as 3 | 4;
  const fs = seats.filter((s) => s.floor === f);
  const ded = fs.filter((s) => s.kind === "Dedicated");
  const hot = fs.filter((s) => s.kind === "Hot desk");
  const fc = cabins.filter((c) => c.floor === f);
  const seat = seats.find((s) => s.id === seatId) ?? null;
  const cabin = cabins.find((c) => c.id === cabinId) ?? null;
  const inDesks = seats.filter((s) => s.state === "in" || s.state === "daypass" || s.state === "dues").length;
  const inCabins = cabins.reduce((a, c) => a + c.inNow, 0);
  const wifi = useDrift(211, 3, 3000);
  const nowHour = 12;

  function seatBox(s: Seat) {
    const t = seatTone[s.state];
    return (
      <button
        key={s.id}
        type="button"
        title={`${s.id} · ${seatLabel[s.state]}${s.member ? ` · ${s.member}` : ""}`}
        onClick={() => (s.state === "free" ? setSell(s.id) : setSeatId(s.id))}
        className={cn("h-5 w-5 rounded-[4px] border transition-transform hover:scale-125", t === "free" ? "border-d-line bg-transparent" : "border-transparent")}
        style={t === "free" ? undefined : { background: `var(--d-${t})`, boxShadow: s.state === "in" ? `0 0 8px -2px var(--d-${t})` : undefined }}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="In the building" value={inDesks + inCabins} delta="+9" hint="badged in at the door" icon={LogIn} tone="ok" trend={[34, 61, 88, 101, 108, inDesks + inCabins]} />
        <Stat label="Seats sold" value="158 / 186" hint="85% · cabin 305 vacant" icon={Armchair} />
        <Stat label="Free right now" value={seats.filter((s) => s.state === "free").length} hint="hot and dedicated desks" icon={DoorOpen} tone="info" />
        <Stat label="Wi-Fi devices" value={Math.round(wifi)} hint="1 access point down, 4th floor" icon={Wifi} tone="warn" trend={[120, 170, 195, 204, 208, Math.round(wifi)]} />
      </div>
      <Panel
        live
        title="Live seat map"
        sub={`Floor ${floor} · ${fs.filter((s) => s.state !== "free").length} of ${fs.length} desks taken · ${fc.reduce((a, c) => a + c.inNow, 0)} people in cabins`}
        action={<Segmented size="sm" options={[{ value: "3", label: "3rd floor" }, { value: "4", label: "4th floor" }]} value={floor} onChange={(v) => setFloor(v as "3" | "4")} />}
      >
        <div className="grid gap-4 lg:grid-cols-[200px_minmax(0,1fr)_170px]">
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {fc.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCabinId(c.id)}
                className={cn("desk-rise rounded-[8px] border p-2.5 text-left transition-colors hover:border-d-accent", c.dues ? "border-d-late/60" : c.inNow === 0 ? "border-dashed border-d-line" : "border-d-line bg-d-sunk")}
              >
                <span className="flex items-center justify-between font-mono text-[11px] text-d-mute">
                  <span>Cabin {c.id}</span>
                  <span>
                    {c.inNow}/{c.seats}
                  </span>
                </span>
                <span className="mt-0.5 block truncate text-[12.5px] font-semibold">{c.company}</span>
                <span className="mt-1.5 flex flex-wrap gap-[3px]">
                  {Array.from({ length: c.seats }, (_, i) => (
                    <span key={i} className="h-1.5 w-1.5 rounded-full" style={{ background: i < c.inNow ? "var(--d-ok)" : "var(--d-line)" }} />
                  ))}
                </span>
                {c.dues > 0 && <span className="mt-1 block text-[10.5px] font-semibold text-d-late">Overdue {inr(c.dues, { compact: true })}</span>}
              </button>
            ))}
          </div>
          <div className="space-y-4 rounded-[10px] border border-d-line p-3" style={{ backgroundImage: "radial-gradient(circle, var(--d-line) 1px, transparent 1.2px)", backgroundSize: "14px 14px" }}>
            <div>
              <p className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-d-mute">Dedicated desks</p>
              <div className="grid gap-y-2">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="flex flex-wrap gap-1.5">
                    {ded.slice(row * 8, row * 8 + 8).map((s) => (
                      seatBox(s)
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-d-mute">Hot desks · 4 benches</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[0, 1, 2, 3].map((bench) => {
                  const b = hot.slice(bench * 8, bench * 8 + 8);
                  return (
                    <div key={bench} className="flex flex-col items-center gap-1">
                      <div className="flex gap-1">{b.slice(0, 4).map((s) => seatBox(s))}</div>
                      <div className="h-2 w-full rounded-full bg-d-line" />
                      <div className="flex gap-1">{b.slice(4).map((s) => seatBox(s))}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {ROOMS.filter((r) => r.floor === f).map((r) => {
              const now = rooms.find((b) => b.room === r.id && b.from <= nowHour && b.to > nowHour);
              const next = rooms.filter((b) => b.room === r.id && b.from > nowHour).sort((x, y) => x.from - y.from)[0];
              return (
                <button key={r.id} type="button" onClick={() => desk.goTab("rooms")} className={cn("rounded-[8px] border p-2.5 text-left", now ? "border-d-warn/60 bg-d-warn/10" : "border-d-line")}>
                  <span className="flex items-center gap-1.5 text-[12.5px] font-semibold">
                    <Presentation className="h-3.5 w-3.5" /> {r.name}
                  </span>
                  <span className="block font-mono text-[10.5px] text-d-mute">{r.seats} seats</span>
                  <span className="mt-1 block truncate text-[11px]">{now ? `In use · ${now.who.split(" · ")[0]}` : next ? `Free till ${next.from > 12 ? next.from - 12 : next.from}:00` : "Free"}</span>
                </button>
              );
            })}
            <div className="rounded-[8px] border border-d-line p-2.5 text-[12px] text-d-mute">
              <span className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" /> 2 phone booths
              </span>
              <span className="mt-1 flex items-center gap-1.5">
                <Coffee className="h-3.5 w-3.5" /> Pantry, chai at 4
              </span>
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-[11.5px] text-d-mute">
          {(Object.keys(seatLabel) as SeatState[]).map((k) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <span className={cn("h-3 w-3 rounded-[3px]", k === "free" && "border border-d-line")} style={k === "free" ? undefined : { background: `var(--d-${seatTone[k]})` }} />
              {seatLabel[k]}
            </span>
          ))}
        </div>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="People in the building" sub="Today against last Thursday">
          <AreaChart
            labels={["8", "9", "10", "11", "12", "1", "2", "3", "4", "5", "6", "7"]}
            series={[
              { name: "Today", data: [6, 34, 61, 88, 104, 116], tone: "accent" },
              { name: "Last Thursday", data: [5, 30, 58, 84, 101, 96, 108, 114, 110, 92, 61, 28], tone: "neutral", dashed: true },
            ]}
            height={170}
          />
        </Panel>
        <Panel title="Seat mix" sub="186 seats">
          <Donut
            size={130}
            segments={[
              { label: "Cabins (9)", value: 74, tone: "accent" },
              { label: "Dedicated desks", value: 48, tone: "ok" },
              { label: "Hot desks", value: 64, tone: "info" },
            ]}
            center="85%"
            sub="sold"
          />
        </Panel>
      </div>

      <SeatSheet seat={seat} onClose={() => setSeatId(null)} setSeats={setSeats} />
      <CabinSheet cabin={cabin} onClose={() => setCabinId(null)} setCabins={setCabins} />
      <DayPassModal
        seatId={sell}
        onClose={() => setSell(null)}
        onSell={(id, name) => {
          setSeats((cur) => cur.map((s) => (s.id === id ? { ...s, state: "daypass", member: name, company: "Walk-in", since: "just now" } : s)));
          toast.success(`Day pass sold: ${id}`, { description: `${name} · ₹499 + GST · Wi-Fi code sent on WhatsApp` });
          desk.log(`Day pass at ${id} for ${name}`, "ok");
        }}
      />
    </div>
  );
}

function SeatSheet({ seat, onClose, setSeats }: { seat: Seat | null; onClose: () => void; setSeats: React.Dispatch<React.SetStateAction<Seat[]>> }) {
  const desk = useDesk();
  return (
    <Sheet
      open={!!seat}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={seat ? `Desk ${seat.id} · floor ${seat.floor} · ${seat.kind}` : ""}
      title={seat?.member ?? ""}
      sub={seat ? `${seat.company} · ${seatLabel[seat.state]}` : ""}
      footer={
        seat && (
          <>
            {seat.state === "dues" && (
              <Btn
                icon={MessageCircle}
                onClick={() => {
                  toast.success(`Reminder sent to ${seat.member}`, { description: "₹10,030 incl. GST, with a UPI link" });
                  desk.log(`Billing reminder to ${seat.member}`, "warn");
                }}
              >
                Send bill reminder
              </Btn>
            )}
            {seat.state === "booked" && (
              <Btn
                icon={LogIn}
                onClick={() => {
                  setSeats((cur) => cur.map((s) => (s.id === seat.id ? { ...s, state: "in", since: "just now" } : s)));
                  toast.success(`${seat.member} checked in at ${seat.id}`);
                  desk.log(`${seat.member} checked in manually`, "ok");
                }}
              >
                Check in
              </Btn>
            )}
            <Btn
              variant="solid"
              icon={LogOut}
              onClick={() => {
                setSeats((cur) => cur.map((s) => (s.id === seat.id ? { id: s.id, floor: s.floor, kind: s.kind, state: s.kind === "Hot desk" ? "free" : "booked", member: s.kind === "Hot desk" ? undefined : s.member, company: s.kind === "Hot desk" ? undefined : s.company } : s)));
                toast.success(seat.kind === "Hot desk" ? `${seat.id} released` : `${seat.member} checked out`, { description: seat.kind === "Hot desk" ? "Desk is free for walk-ins" : "Dedicated desk stays reserved" });
                desk.log(`${seat.id} released`, "info");
                onClose();
              }}
            >
              {seat.kind === "Hot desk" ? "Release desk" : "Check out"}
            </Btn>
          </>
        )
      }
    >
      {seat && (
        <div className="space-y-5">
          <KV
            items={[
              { k: "Plan", v: seat.state === "daypass" ? "Day pass, ₹499" : seat.kind === "Dedicated" ? "Dedicated desk, ₹8,500/mo" : "Hot desk, ₹6,500/mo" },
              { k: "Checked in", v: seat.since ?? "Not yet" },
              { k: "Billing", v: seat.state === "dues" ? <span className="text-d-late">₹10,030 overdue</span> : "Up to date" },
              { k: "Room credits", v: seat.kind === "Dedicated" ? "6 of 8 hours left" : "2 of 4 hours left" },
            ]}
          />
          <p className="rounded-[8px] bg-d-sunk px-3 py-2.5 text-[13px] leading-relaxed text-d-mute">
            {seat.state === "dues" ? "Two reminders already sent. Members on monthly plans get 7 days after the due date before the door card is paused." : seat.state === "daypass" ? "Day-pass visitors who come 3 times in a month get offered a hot-desk plan." : "Badged in through the main door; Wi-Fi login matches."}
          </p>
        </div>
      )}
    </Sheet>
  );
}

function CabinSheet({ cabin, onClose, setCabins }: { cabin: Cabin | null; onClose: () => void; setCabins: React.Dispatch<React.SetStateAction<Cabin[]>> }) {
  const desk = useDesk();
  const vacant = cabin?.company.startsWith("Vacant");
  return (
    <Sheet
      open={!!cabin}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={cabin ? `Cabin ${cabin.id} · ${cabin.seats} seats` : ""}
      title={cabin?.company ?? ""}
      sub={cabin ? (vacant ? `List price ${inr(cabin.rent)} a month + GST` : `${inr(cabin.rent)} a month + GST · contract till ${cabin.till}`) : ""}
      footer={
        cabin && (
          <>
            {cabin.dues > 0 && (
              <Btn
                icon={MessageCircle}
                onClick={() => {
                  toast.success(`Reminder sent to ${cabin.company}`, { description: `${inr(cabin.dues * 1.18)} incl. GST with a UPI link` });
                  desk.log(`Cabin ${cabin.id} reminder sent`, "warn");
                }}
              >
                Send reminder
              </Btn>
            )}
            {vacant ? (
              <Btn
                variant="solid"
                icon={Building2}
                onClick={() => {
                  setCabins((cur) => cur.map((c) => (c.id === cabin.id ? { ...c, company: "Fintech team (offer sent)", rent: 78000, till: "Dec 2027" } : c)));
                  toast.success("Offer sent: ₹78,000 a month", { description: "12-month lock-in, 2 months' deposit, 20 hours of room credits" });
                  desk.log(`Cabin ${cabin.id} offered at ₹78,000`, "ok");
                  onClose();
                }}
              >
                Send ₹78k offer
              </Btn>
            ) : (
              <Btn
                variant="solid"
                onClick={() => {
                  toast.success(`Renewal note sent to ${cabin.company}`, { description: "Same price if they renew before the contract ends" });
                  desk.log(`Renewal note to ${cabin.company}`);
                }}
              >
                Send renewal note
              </Btn>
            )}
          </>
        )
      }
    >
      {cabin && (
        <KV
          items={[
            { k: "In right now", v: `${cabin.inNow} of ${cabin.seats}` },
            { k: "Floor", v: `${cabin.floor}th` },
            { k: "Overdue", v: cabin.dues ? <span className="text-d-late">{inr(cabin.dues)} + GST</span> : "Nothing" },
            { k: "Per seat", v: inr(cabin.rent / cabin.seats) },
          ]}
        />
      )}
    </Sheet>
  );
}

function DayPassModal({ seatId, onClose, onSell }: { seatId: string | null; onClose: () => void; onSell: (id: string, name: string) => void }) {
  const [name, setName] = React.useState("Yash Malviya");
  return (
    <Modal open={!!seatId} onOpenChange={(o) => !o && onClose()} title={`Desk ${seatId ?? ""} is free`} sub="Sell it as a day pass. Payment by UPI at the desk; the Wi-Fi code goes on WhatsApp.">
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (seatId) onSell(seatId, name);
          onClose();
        }}
      >
        <Field label="Guest name">
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn variant="solid" type="submit" icon={QrCode}>
            Sell day pass ₹499
          </Btn>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------- Billing ---------------- */

function BillingTab({ invoices, setInvoices }: { invoices: Invoice[]; setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>> }) {
  const desk = useDesk();
  const open = invoices.filter((i) => i.status !== "Paid");
  const sum = (list: Invoice[]) => list.reduce((a, i) => a + i.amount, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Monthly billing" value="₹14.6 L" delta="+6%" icon={IndianRupee} trend={[12.4, 12.9, 13.2, 13.6, 13.9, 14.2, 14.6]} />
        <Stat label="Overdue" value={inr(sum(invoices.filter((i) => i.status === "Overdue")), { compact: true })} hint={`${invoices.filter((i) => i.status === "Overdue").length} invoices`} icon={IndianRupee} tone="late" />
        <Stat label="Due this week" value={inr(sum(invoices.filter((i) => i.status === "Due")), { compact: true })} icon={IndianRupee} tone="warn" />
      </div>
      <Panel title="Unpaid by age" sub="Invoices include 18% GST">
        <AgingBar
          format={(v) => inr(v, { compact: true })}
          buckets={[
            { label: "Not yet due", value: sum(open.filter((i) => i.status === "Due")), tone: "info" },
            { label: "1–30 days late", value: sum(open.filter((i) => i.status === "Overdue" && i.days <= 30)), tone: "warn" },
            { label: "30+ days late", value: sum(open.filter((i) => i.days > 30)), tone: "late" },
          ]}
        />
      </Panel>
      <Panel title="December invoices" sub="Select to send reminders in one go">
        <DataTable
          rows={invoices}
          rowKey={(i) => i.no}
          search={(i) => `${i.member} ${i.no}`}
          searchPlaceholder="Search member"
          filter={{ get: (i) => i.status, options: ["Overdue", "Due", "Paid"] }}
          bulk={[
            {
              label: "Send reminders",
              run: (keys) => {
                toast.success(`${keys.length} reminders sent`, { description: "WhatsApp with Razorpay UPI links" });
                desk.log(`${keys.length} billing reminders sent`, "info");
              },
            },
          ]}
          columns={[
            { key: "n", label: "Invoice", render: (i) => <span className="font-mono text-[12px]">{i.no}</span> },
            { key: "m", label: "Member", render: (i) => <span className="font-medium">{i.member}</span>, sort: (i) => i.member },
            { key: "p", label: "Plan", render: (i) => <span className="text-d-mute">{i.plan}</span>, wide: true },
            { key: "a", label: "Amount", align: "right", sort: (i) => i.amount, render: (i) => <span className="tnum font-mono">{inr(i.amount)}</span> },
            { key: "s", label: "Status", sort: (i) => i.days, render: (i) => <Pill tone={i.status === "Paid" ? "ok" : i.status === "Due" ? "warn" : "late"}>{i.status === "Overdue" ? `${i.days}d late` : i.status}</Pill> },
            {
              key: "x",
              label: "",
              align: "right",
              render: (i) =>
                i.status !== "Paid" ? (
                  <Btn
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      setInvoices((cur) => cur.map((x) => (x.no === i.no ? { ...x, status: "Paid", days: 0 } : x)));
                      toast.success(`${i.no} marked paid`, { description: `${inr(i.amount)} · receipt sent, Tally updated` });
                      desk.log(`${i.member} paid ${inr(i.amount)}`, "ok");
                    }}
                  >
                    Mark paid
                  </Btn>
                ) : null,
            },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Meeting rooms ---------------- */

function RoomsTab({ rooms, setRooms }: { rooms: RoomBooking[]; setRooms: React.Dispatch<React.SetStateAction<RoomBooking[]>> }) {
  const desk = useDesk();
  const [book, setBook] = React.useState<{ room: string; at: number } | null>(null);
  const [who, setWho] = React.useState("Narmada Legal · client call");
  const hoursBooked = rooms.reduce((a, b) => a + (b.to - b.from), 0);
  const span = HOURS.length;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Booked today" value={`${hoursBooked} h`} hint={`of ${span * ROOMS.length} bookable`} icon={Presentation} />
        <Stat label="Room income, December" value="₹62,400" delta="+14%" icon={IndianRupee} tone="ok" />
        <Stat label="Busiest" value="Sarafa" hint="interviews all afternoon" icon={Users} tone="info" />
      </div>
      <Panel title="Today's rooms" sub="Click an empty hour to book it for a member">
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <div className="min-w-[640px]">
            <div className="ml-[110px] flex">
              {HOURS.map((h) => (
                <span key={h} className="flex-1 font-mono text-[10.5px] text-d-mute">
                  {h > 12 ? h - 12 : h}
                  {h >= 12 ? "p" : "a"}
                </span>
              ))}
            </div>
            {ROOMS.map((r) => (
              <div key={r.id} className="mt-2 flex items-center">
                <span className="w-[110px] shrink-0 text-[13px] font-semibold">
                  {r.name}
                  <span className="block font-mono text-[10.5px] font-normal text-d-mute">
                    {r.seats} seats · {inr(r.rate)}/h
                  </span>
                </span>
                <div className="relative h-11 flex-1 rounded-[6px] bg-d-sunk">
                  {HOURS.map((h, i) => (
                    <button key={h} type="button" onClick={() => setBook({ room: r.id, at: h })} className="absolute inset-y-0 border-r border-d-line/60 hover:bg-d-soft" style={{ left: `${(i / span) * 100}%`, width: `${100 / span}%` }} aria-label={`Book ${r.name} at ${h}`} />
                  ))}
                  {rooms
                    .filter((b) => b.room === r.id)
                    .map((b) => (
                      <span
                        key={b.id}
                        title={b.who}
                        className="desk-growx pointer-events-none absolute inset-y-1 overflow-hidden truncate rounded-[5px] px-1.5 py-1 text-[10.5px] font-medium leading-tight"
                        style={{ left: `${((b.from - HOURS[0]) / span) * 100}%`, width: `${((b.to - b.from) / span) * 100}%`, background: "color-mix(in oklab, var(--d-accent) 30%, var(--d-panel))", boxShadow: "inset 2px 0 0 var(--d-accent)" }}
                      >
                        {b.who}
                      </span>
                    ))}
                  <span className="absolute inset-y-0 w-[2px] bg-d-late" style={{ left: `${((12.2 - HOURS[0]) / span) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Panel>
      <Modal open={!!book} onOpenChange={(o) => !o && setBook(null)} title={`Book ${ROOMS.find((r) => r.id === book?.room)?.name ?? ""} at ${book ? (book.at > 12 ? book.at - 12 : book.at) : ""}:00`} sub="Uses the member's room credits first; anything extra goes on their monthly bill.">
        <div className="space-y-3">
          <Field label="For">
            <input className={inputClass} value={who} onChange={(e) => setWho(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2">
            <Btn onClick={() => setBook(null)}>Cancel</Btn>
            <Btn
              variant="solid"
              icon={Plus}
              onClick={() => {
                if (!book) return;
                const clash = rooms.some((b) => b.room === book.room && b.from < book.at + 1 && b.to > book.at);
                if (clash) {
                  toast.error("That hour is already booked", { description: "Room Desk suggests the next free hour." });
                  return;
                }
                setRooms((cur) => [...cur, { id: `R${cur.length + 10}`, room: book.room, from: book.at, to: book.at + 1, who }]);
                toast.success("Room booked", { description: `${who} · calendar invite and WhatsApp confirmation sent` });
                desk.log(`Room booked: ${who}`, "ok");
                setBook(null);
              }}
            >
              Book 1 hour
            </Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ---------------- Visitors ---------------- */

function VisitorsTab({ visitors, setVisitors }: { visitors: Visitor[]; setVisitors: React.Dispatch<React.SetStateAction<Visitor[]>> }) {
  const desk = useDesk();
  const [adding, setAdding] = React.useState(false);
  const [name, setName] = React.useState("Kritika Dixit");
  const [host, setHost] = React.useState("Kalpvriksh Tech");
  function set(v: Visitor, state: Visitor["state"]) {
    setVisitors((cur) => cur.map((x) => (x.id === v.id ? { ...x, state } : x)));
    toast.success(`${v.name}: ${state === "In" ? "checked in" : "checked out"}`, { description: state === "In" ? `${v.host} told on WhatsApp` : undefined });
    desk.log(`Visitor ${v.name} ${state === "In" ? "in" : "out"}`, "info");
  }
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Visitors today" value={visitors.length + 17} hint="incl. 17 couriers and food deliveries" icon={IdCard} />
        <Stat label="Expected" value={visitors.filter((v) => v.state === "Expected").length} hint="+40 for the 3 PM meetup" icon={LogIn} tone="info" />
        <Stat label="In now" value={visitors.filter((v) => v.state === "In").length} icon={Users} tone="ok" />
      </div>
      <Panel
        title="Visitor list"
        sub="Passes are a QR on WhatsApp; the host is pinged when their guest arrives"
        action={
          <Btn size="sm" variant="solid" icon={Plus} onClick={() => setAdding(true)}>
            New pass
          </Btn>
        }
      >
        <ul className="divide-y divide-d-line">
          {visitors.map((v) => (
            <li key={v.id} className="flex flex-wrap items-center gap-3 py-3">
              <span className="font-mono text-[11px] text-d-mute">{v.id}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold">{v.name}</p>
                <p className="text-[12px] text-d-mute">
                  {v.purpose} · host {v.host} · {v.at}
                </p>
              </div>
              <Pill tone={v.state === "In" ? "ok" : v.state === "Expected" ? "info" : "neutral"}>{v.state}</Pill>
              {v.state === "Expected" && (
                <Btn size="sm" variant="soft" icon={LogIn} onClick={() => set(v, "In")}>
                  Check in
                </Btn>
              )}
              {v.state === "In" && (
                <Btn size="sm" icon={LogOut} onClick={() => set(v, "Left")}>
                  Check out
                </Btn>
              )}
            </li>
          ))}
        </ul>
      </Panel>
      <Modal open={adding} onOpenChange={setAdding} title="New visitor pass" sub="The visitor gets a QR pass on WhatsApp; the host is told when they arrive.">
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const id = `V-${2202 + visitors.length}`;
            setVisitors((cur) => [{ id, name, host, purpose: "Meeting", at: "Later today", state: "Expected" }, ...cur]);
            toast.success(`Pass ${id} sent to ${name}`, { description: `Host: ${host}` });
            desk.log(`Visitor pass ${id} for ${name}`, "ok");
            setAdding(false);
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <Field label="Visitor">
              <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Host">
              <select className={inputClass} value={host} onChange={(e) => setHost(e.target.value)}>
                {["Kalpvriksh Tech", "Poha Labs", "Malwa Analytics", "Narmada Legal LLP", "Bharat Freight Systems"].map((h) => (
                  <option key={h}>{h}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Btn onClick={() => setAdding(false)}>Cancel</Btn>
            <Btn variant="solid" type="submit" icon={QrCode}>
              Send pass
            </Btn>
          </div>
        </form>
      </Modal>
    </div>
  );
}
