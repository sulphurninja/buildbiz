"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlarmClock,
  Bot,
  BusFront,
  CheckCheck,
  Clock,
  Flower2,
  Hotel,
  IndianRupee,
  ListChecks,
  MessageCircle,
  Plug,
  Plane,
  Store,
  TimerReset,
  Users,
  Wallet,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut, HBars } from "../charts";
import { AgingBar, ApprovalQueue, Checklist, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Shubh Mangal Events, Jaipur. Fictional wedding planners.
   Live wedding: Agarwal–Mittal, 18–21 Dec at Amber Vilas Palace.
   Today is Saturday 19 Dec, 4:10 PM. Sangeet tonight.
   ============================================================ */

const NOW_MIN = 16 * 60 + 10;
const clock = (m: number) => {
  const h = Math.floor(m / 60) % 24;
  const mm = m % 60;
  return `${h % 12 === 0 ? 12 : h % 12}:${String(mm).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

type CueState = "done" | "live" | "next" | "risk";
type Cue = { id: string; at: number; cue: string; owner: string; where: string; state: CueState; note?: string };
type Fn = { id: string; name: string; day: string; when: string; venue: string; guests: number; cues: Cue[]; today?: boolean };

const cue = (id: string, at: string, text: string, owner: string, where: string, state: CueState, note?: string): Cue => {
  const [h, m] = at.split(":").map(Number);
  return { id, at: h * 60 + m, cue: text, owner, where, state, note };
};

const FUNCTIONS: Fn[] = [
  {
    id: "mehendi", name: "Mehendi", day: "Fri 18 Dec", when: "3 PM – 8 PM", venue: "Baradari lawn", guests: 180,
    cues: [cue("m1", "14:00", "Mehendi artists seated, 12 stations", "Rekha Mehendi Arts", "Baradari lawn", "done"), cue("m2", "15:00", "Bride's entry with dholis", "Dhol Baaje Troupe", "Lawn gate", "done"), cue("m3", "17:30", "Rajasthani folk set", "Langa Manganiyar group", "Stage", "done"), cue("m4", "19:30", "Chaat counters close", "Ghevar & Co. Caterers", "F&B", "done")],
  },
  {
    id: "haldi", name: "Haldi", day: "Sat 19 Dec", when: "10 AM – 1 PM", venue: "Pool deck", guests: 120, today: true,
    cues: [cue("h1", "09:30", "Marigold canopy and phoolon ki holi baskets", "Gulmohar Florists", "Pool deck", "done"), cue("h2", "10:30", "Groom's haldi", "Family", "Pool deck", "done"), cue("h3", "11:15", "Bride's haldi", "Family", "Pool deck", "done"), cue("h4", "12:30", "Lunch: dal baati churma", "Ghevar & Co. Caterers", "Courtyard", "done")],
  },
  {
    id: "sangeet", name: "Sangeet", day: "Sat 19 Dec", when: "7:30 PM – 1 AM", venue: "Durbar Hall", guests: 420, today: true,
    cues: [
      cue("s1", "15:00", "LED wall and truss rigged", "Prabhat Sound & Light", "Durbar Hall", "done"),
      cue("s2", "16:00", "Sound check with choreographer", "Prabhat Sound & Light", "Durbar Hall", "live", "Running 20 minutes behind: second mixer arrived late"),
      cue("s3", "17:30", "Florals: stage arch and 42 table centrepieces", "Gulmohar Florists", "Durbar Hall", "risk", "Second truck of white roses stuck at Chomu toll"),
      cue("s4", "18:30", "Family dance run-through, 9 acts", "Nritya Choreography", "Stage", "next"),
      cue("s5", "19:15", "Shuttles from Hotel Raj Vista and Marigold Inn", "Mewar Travels", "Hotel porches", "next"),
      cue("s6", "19:30", "Guest welcome, mocktail bar opens", "Ghevar & Co. Caterers", "Foyer", "next"),
      cue("s7", "20:30", "Couple's entry, cold pyro", "Prabhat Sound & Light", "Stage", "next", "Fire NOC copy with hotel security"),
      cue("s8", "21:00", "Family performances", "Nritya Choreography", "Stage", "next"),
      cue("s9", "22:30", "Dinner service: 6 live counters", "Ghevar & Co. Caterers", "Courtyard", "next"),
      cue("s10", "23:00", "DJ set", "DJ Aarav", "Durbar Hall", "next"),
      cue("s11", "01:00", "Last shuttle back", "Mewar Travels", "Porch", "next"),
    ],
  },
  {
    id: "wedding", name: "Baraat & pheras", day: "Sun 20 Dec", when: "5 PM – 2 AM", venue: "Fort courtyard", guests: 460,
    cues: [cue("w1", "16:30", "Ghodi and band at Hathi Pol", "Shahi Band Jaipur", "Hathi Pol", "next"), cue("w2", "17:00", "Baraat starts", "Shahi Band Jaipur", "Hathi Pol to courtyard", "next"), cue("w3", "18:30", "Milni and varmala", "Family", "Courtyard", "next"), cue("w4", "20:00", "Dinner opens", "Ghevar & Co. Caterers", "Courtyard", "next"), cue("w5", "23:45", "Pheras, muhurat 11:52 PM", "Pandit Sharma ji", "Mandap", "next", "Muhurat fixed; nothing moves after 11:30"), cue("w6", "01:30", "Vidaai", "Family", "Main gate", "next")],
  },
  {
    id: "reception", name: "Reception", day: "Mon 21 Dec", when: "8 PM – 12 AM", venue: "Lawns, Hotel Raj Vista", guests: 650,
    cues: [cue("r1", "18:00", "Stage and photo wall ready", "Gulmohar Florists", "Lawn", "next"), cue("r2", "20:00", "Couple on stage", "Family", "Stage", "next"), cue("r3", "21:00", "Buffet opens", "Ghevar & Co. Caterers", "Lawn", "next")],
  },
];

type Vendor = { name: string; what: string; fns: string; contract: number; paid: number; state: "Confirmed" | "On site" | "Awaiting" | "Issue"; contact: string; phone: string };
const VENDORS: Vendor[] = [
  { name: "Ghevar & Co. Caterers", what: "Catering, 5 meals", fns: "All", contract: 4860000, paid: 3400000, state: "On site", contact: "Mahesh Khandelwal", phone: "98290 1xxxx" },
  { name: "Prabhat Sound & Light", what: "Sound, LED, cold pyro", fns: "Sangeet, Wedding", contract: 1120000, paid: 560000, state: "On site", contact: "Prabhat Saini", phone: "94140 2xxxx" },
  { name: "Gulmohar Florists", what: "Florals and décor", fns: "All", contract: 2650000, paid: 1590000, state: "Issue", contact: "Salim Qureshi", phone: "98280 3xxxx" },
  { name: "Nritya Choreography", what: "Sangeet choreography", fns: "Sangeet", contract: 280000, paid: 280000, state: "Confirmed", contact: "Ritika Jain", phone: "99280 4xxxx" },
  { name: "Mewar Travels", what: "18 cars, 4 shuttles", fns: "All", contract: 640000, paid: 320000, state: "Confirmed", contact: "Bhanwar Lal", phone: "94133 5xxxx" },
  { name: "Shahi Band Jaipur", what: "Baraat band and ghodi", fns: "Wedding", contract: 185000, paid: 50000, state: "Awaiting", contact: "Ustad Rafiq", phone: "98870 6xxxx" },
  { name: "DJ Aarav", what: "DJ, sangeet after-party", fns: "Sangeet", contract: 150000, paid: 75000, state: "Confirmed", contact: "Aarav Mathur", phone: "97830 7xxxx" },
  { name: "Frame Story Studio", what: "Photo and film, 3 days", fns: "All", contract: 950000, paid: 475000, state: "On site", contact: "Kunal Goyal", phone: "98292 8xxxx" },
  { name: "Rekha Mehendi Arts", what: "12 mehendi artists", fns: "Mehendi", contract: 120000, paid: 120000, state: "Confirmed", contact: "Rekha Devi", phone: "94610 9xxxx" },
  { name: "Langa Manganiyar group", what: "Folk music", fns: "Mehendi", contract: 90000, paid: 90000, state: "Confirmed", contact: "Gazi Khan", phone: "94141 0xxxx" },
];

type Guest = { party: string; pax: number; hotel: string; arrives: string; mode: "Flight" | "Train" | "Road"; cab: string; kit: boolean };
const GUESTS: Guest[] = [
  { party: "Mittal family, Kolkata", pax: 14, hotel: "Amber Vilas Palace", arrives: "Today 5:40 PM, 6E 2134", mode: "Flight", cab: "Innova × 3", kit: false },
  { party: "Agarwal cousins, Delhi", pax: 22, hotel: "Hotel Raj Vista", arrives: "Today 6:15 PM, Vande Bharat", mode: "Train", cab: "Tempo Traveller", kit: false },
  { party: "Goenka family, Mumbai", pax: 6, hotel: "Amber Vilas Palace", arrives: "Today 3:05 PM, AI 611", mode: "Flight", cab: "Innova × 2", kit: true },
  { party: "Bansal friends, Gurugram", pax: 9, hotel: "Marigold Inn", arrives: "Today 2:30 PM by road", mode: "Road", cab: "Self", kit: true },
  { party: "Jhunjhunwala family, Surat", pax: 8, hotel: "Hotel Raj Vista", arrives: "Today 7:50 PM, 6E 488", mode: "Flight", cab: "Innova × 2", kit: false },
  { party: "Groom's college friends", pax: 16, hotel: "Marigold Inn", arrives: "Tomorrow 10:20 AM, SG 2981", mode: "Flight", cab: "Tempo Traveller", kit: false },
  { party: "Mittal elders, Siliguri", pax: 5, hotel: "Amber Vilas Palace", arrives: "Tomorrow 1:10 PM, 6E 6512", mode: "Flight", cab: "Innova", kit: false },
];

type Head = { head: string; budget: number; actual: number };
const BUDGET: Head[] = [
  { head: "Venue and rooms", budget: 5200000, actual: 5350000 },
  { head: "Catering", budget: 4600000, actual: 4860000 },
  { head: "Décor and florals", budget: 2400000, actual: 2650000 },
  { head: "Sound, light, AV", budget: 1200000, actual: 1120000 },
  { head: "Photo and film", budget: 950000, actual: 950000 },
  { head: "Travel and logistics", budget: 800000, actual: 640000 },
  { head: "Entertainment", budget: 700000, actual: 705000 },
  { head: "Hospitality kits, misc", budget: 650000, actual: 580000 },
];
const BUDGET_TOTAL = BUDGET.reduce((a, b) => a + b.budget, 0);
const ACTUAL_TOTAL = BUDGET.reduce((a, b) => a + b.actual, 0);

const MILESTONES = [
  { label: "Booking, 20%", amount: 3300000, due: "Jun", state: "Received" },
  { label: "Venue lock, 30%", amount: 4950000, due: "Sep", state: "Received" },
  { label: "Pre-event, 30%", amount: 4950000, due: "10 Dec", state: "Received" },
  { label: "Final, 20%", amount: 3300000, due: "24 Dec", state: "Due" },
];

const SEASON = [
  { couple: "Agarwal–Mittal", dates: "18–21 Dec", city: "Jaipur", value: 16500000, stage: "Live" },
  { couple: "Rathore–Chundawat", dates: "26–27 Dec", city: "Udaipur", value: 9800000, stage: "Final week" },
  { couple: "Malhotra–Kapoor", dates: "14–16 Jan", city: "Jaipur", value: 12400000, stage: "Planning" },
  { couple: "Jain–Lodha", dates: "4–5 Feb", city: "Pushkar", value: 6200000, stage: "Planning" },
  { couple: "Singhania–Poddar", dates: "Feb, dates TBC", city: "Jodhpur", value: 14000000, stage: "Proposal" },
];

const team: TeamMember[] = [
  { name: "Vikram Singh Rathore", role: "Founder", status: "In field", load: 92, focus: "At Amber Vilas for the sangeet; Mittal family lands at 5:40", tasks: [{ title: "Walk Durbar Hall at 6", due: "6:00" }, { title: "Singhania proposal call", due: "tomorrow" }], week: [1, 1, 1, 1, 1, 1], since: "2011" },
  { name: "Ananya Sharma", role: "Wedding lead, Agarwal–Mittal", status: "In field", load: 96, focus: "Running the sangeet show sheet", tasks: [{ title: "Call Gulmohar on the rose truck", due: "now" }, { title: "Brief emcee on acts", due: "7:00" }], week: [1, 1, 1, 1, 1, 1], since: "2017" },
  { name: "Rohit Meena", role: "Logistics", status: "In field", load: 88, focus: "Airport pickups and shuttles", tasks: [{ title: "6E 2134 pickup, 3 Innovas", due: "5:40", done: false }, { title: "Shuttle roster for tonight", due: "6:30", done: true }], week: [1, 1, 1, 1, 0, 1], since: "2019" },
  { name: "Pooja Khandelwal", role: "Hospitality", status: "On floor", load: 74, focus: "Welcome kits and room list", tasks: [{ title: "Kits for 4 arriving parties", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2020" },
  { name: "Siddharth Joshi", role: "Accounts", status: "Busy", load: 62, focus: "Vendor balances and the final client milestone", tasks: [{ title: "Release Prabhat 2nd tranche", due: "today" }, { title: "Final invoice to Agarwal family", due: "22 Dec" }], week: [1, 1, 1, 1, 1, 0], since: "2018" },
  { name: "Neha Rathore", role: "Wedding lead, Rathore–Chundawat", status: "Busy", load: 81, focus: "Udaipur venue recce on Monday", tasks: [{ title: "Lock Udaipur décor moodboard", due: "Mon" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
];

const agents: WorkforceAgent[] = [
  { name: "Show Caller", role: "Watches every cue against the clock and warns before it slips", icon: AlarmClock, status: "Needs you", runsToday: 46, hoursSaved: 5, accuracy: 92, last: "1 min ago", skills: ["Run of show", "Vendor WhatsApp", "Delays"], schedule: "Every 5 minutes on event days", inbox: [{ title: "Florals at risk for 5:30", detail: "Rose truck stuck at Chomu toll, 50 minutes out. Use the 300 white roses at the Baradari as backup for the stage arch?" }], log: ["Sound check 20 min behind", "Shuttle drivers confirmed for 7:15", "Pyro NOC copy sent to hotel security"] },
  { name: "Guest Desk", role: "Answers guest WhatsApps on rooms, cabs and timings", icon: MessageCircle, status: "Running", runsToday: 184, hoursSaved: 9, accuracy: 95, last: "just now", skills: ["WhatsApp", "Hindi, English, Marwari", "Room list"], schedule: "Always on", log: ["Told 46 guests the sangeet dress code", "Rebooked a cab for the Goenka family", "Shared the shuttle timings"] },
  { name: "Vendor Chaser", role: "Gets confirmations and reminders out to every vendor", icon: Store, status: "Running", runsToday: 18, hoursSaved: 4, accuracy: 90, last: "12 min ago", skills: ["Confirmations", "Arrival times", "Payments"], schedule: "Every hour, day before and on the day", log: ["Shahi Band hasn't confirmed ghodi time", "Caterer confirmed 420 covers", "DJ arrival 9:30 PM"] },
  { name: "Budget Keeper", role: "Tracks every cost against the client's budget", icon: Wallet, status: "Idle", runsToday: 2, hoursSaved: 2, accuracy: 97, last: "2 h ago", skills: ["Budget", "Change orders", "Tally"], schedule: "Daily 9 PM", log: ["Décor 10% over: extra rose arch", "Catering over by 60 covers"] },
];

const integrations: Integration[] = [
  { name: "WhatsApp Business", category: "Guests & vendors", status: "Connected", detail: "Guest desk, vendor groups and show calls.", synced: "just now", records: "5,240 chats", mark: "W", color: "#1f9d55" },
  { name: "Google Sheets", category: "Planning", status: "Connected", detail: "Room lists and RSVP from the family.", synced: "8 min ago", records: "462 guests", mark: "GS", color: "#0f9d58" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Vendor bills, client invoices, GST.", synced: "1 h ago", records: "2,110 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Flight status", category: "Logistics", status: "Syncing", detail: "Live arrival times for guest flights.", synced: "live", records: "11 flights today", mark: "FS", color: "#7c3aed" },
  { name: "Razorpay", category: "Payments", status: "Connected", detail: "Client milestones and vendor advances.", synced: "20 min ago", records: "₹1.32 Cr received", mark: "R", color: "#2563eb" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "events-weddings",
  company: "Shubh Mangal Events",
  brand: "Shubh Mangal",
  city: "Jaipur",
  state: "RJ",
  icon: Flower2,
  tagline: "Destination weddings across Rajasthan · 14 weddings this season · 22 planners · 160 vendors",
  owner: { name: "Vikram Singh Rathore", first: "Vikram", initials: "VR", role: "Founder" },
  theme: {
    variant: "ledger",
    paper: "#f7f0e6",
    panel: "#fcf8f2",
    sunk: "#efe3d2",
    ink: "#2b1420",
    mute: "#7a5f63",
    line: "#e2d1bd",
    accent: "#831843",
    accentInk: "#fff7ef",
    soft: "#f6dde3",
    ok: "#3f7a3c",
    warn: "#b45309",
    late: "#b4232c",
    info: "#3b6582",
    heading: "serif",
    radius: 8,
  },
  pulse: [
    { label: "Cues on time, sangeet", value: "9 of 11", delta: "-2", good: false, trend: [11, 11, 11, 10, 10, 9, 9], tone: "warn", module: "show" },
    { label: "Vendors confirmed", value: "8 of 10", trend: [5, 6, 6, 7, 7, 8, 8], module: "vendors" },
    { label: "Guests arriving today", value: "59", trend: [10, 18, 27, 36, 45, 52, 59], tone: "info", module: "guests" },
    { label: "Spend vs budget", value: "+2.2%", delta: "+0.4 pts", good: false, trend: [0, 0.6, 1.0, 1.4, 1.6, 1.8, 2.2], tone: "warn", module: "money" },
  ],
  agenda: [
    { at: 16, title: "Sound check", detail: "Running 20 min behind", tone: "warn", module: "show" },
    { at: 17.5, title: "Florals deadline", detail: "Rose truck at Chomu toll", tone: "late", module: "show" },
    { at: 17.7, title: "Mittal family lands", detail: "6E 2134, 14 people", tone: "info", module: "guests" },
    { at: 19.5, title: "Sangeet opens", detail: "420 guests, Durbar Hall", tone: "accent", module: "show" },
    { at: 20.5, title: "Couple's entry", detail: "Cold pyro, NOC with security", tone: "accent", module: "show" },
  ],
  activity: [
    { time: "4:06 PM", text: "Show Caller: sound check running 20 minutes behind", tone: "warn" },
    { time: "3:52 PM", text: "Gulmohar's second rose truck stuck at Chomu toll", tone: "late" },
    { time: "3:20 PM", text: "Goenka family checked in, welcome kits delivered", tone: "ok" },
    { time: "2:45 PM", text: "Caterer confirmed 420 covers and 6 live counters", tone: "ok" },
    { time: "1:10 PM", text: "Haldi wrapped 10 minutes early", tone: "ok" },
  ],
  asks: [
    { q: "What could go wrong at tonight's sangeet?", a: "Two cues are at risk.\n\n• Florals (5:30 PM): Gulmohar's second rose truck is stuck at Chomu toll, about 50 minutes out. The stage arch needs it; the 42 centrepieces are already done. Backup: 300 white roses left over at the Baradari.\n• Sound check (4:00 PM): 20 minutes behind because the second mixer came late. It still finishes before the 6:30 run-through.\n\nEverything after 7:15 is on time.", sources: ["Run of show", "Show Caller"] },
    { q: "Who is arriving today and is everyone covered?", a: "59 guests in 5 parties.\n\n• Goenka family (6) and Bansal friends (9) are already in.\n• Mittal family (14) land at 5:40 PM: 3 Innovas.\n• Agarwal cousins (22) on Vande Bharat at 6:15: Tempo Traveller.\n• Jhunjhunwala family (8) land at 7:50: they will reach after the sangeet opens.\n\n3 parties still need welcome kits in their rooms.", sources: ["Guest logistics", "Flight status"] },
    { q: "Are we over budget?", a: `Spend is ${inr(ACTUAL_TOTAL, { compact: true })} against ${inr(BUDGET_TOTAL, { compact: true })}, about 2.2% over.\n\n• Décor +₹2.5 L: the extra rose arch the bride's mother asked for.\n• Catering +₹2.6 L: 60 more covers.\n• Venue +₹1.5 L: 6 extra rooms.\n\nTravel and kits are under by ₹2.3 L. Both overruns have signed change orders, so they bill to the family in the final invoice.`, sources: ["Budget", "Change orders"] },
    { q: "What do we still owe vendors?", a: "₹40.9 L across 7 vendors on this wedding. The big ones: Ghevar & Co. ₹14.6 L, Gulmohar ₹10.6 L, Prabhat ₹5.6 L, Frame Story ₹4.75 L.\n\nThe family's final 20% (₹33 L) is due on 24 Dec; most vendor balances are due after the event.", sources: ["Vendors", "Tally"] },
  ],
  run: {
    label: "Runs every 5 minutes on event days.",
    title: "Show Caller",
    steps: [
      { text: "Read 11 sangeet cues against the clock", result: "1 live, 1 at risk" },
      { text: "Check vendor locations and WhatsApp replies", result: "Rose truck 50 min out" },
      { text: "Track 11 guest flights and 2 trains", result: "6E 2134 on time" },
      { text: "Re-time the show if a cue slips", result: "Run-through can stay at 6:30" },
      { text: "Draft messages for the lead and the vendors", result: "3 drafts" },
    ],
    outcome: "Use the Baradari roses for the stage arch now and send the late truck's roses to tomorrow's mandap. Keep the 6:30 run-through. Shuttles and the couple's entry are on time.",
    actions: ["Switch to backup roses", "Tell Nritya 6:30 holds", "Send shuttle times to guests"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function EventsWeddingsDesk() {
  const [fns, setFns] = React.useState(FUNCTIONS);
  const risk = fns.flatMap((f) => f.cues).filter((c) => c.state === "risk").length;
  const modules: DeskModule[] = [
    { id: "show", group: "This wedding", label: "Run of show", count: risk, title: "Run of show", blurb: "Agarwal–Mittal, 18–21 Dec: every function, every cue, against the clock", icon: ListChecks, notes: ["Pick a function on the left. Each line is a cue with its time, owner and place.", "Click a cue to mark it done, push it by 15 minutes (everything after moves), or message the vendor.", "Red cues are at risk; the gold line is now."], render: () => <RunOfShow fns={fns} setFns={setFns} /> },
    { id: "vendors", group: "This wedding", label: "Vendors", count: VENDORS.filter((v) => v.state === "Issue" || v.state === "Awaiting").length, title: "Vendors", blurb: "Who is confirmed, who is on site and what each is still owed", icon: Store, render: () => <Vendors /> },
    { id: "guests", group: "This wedding", label: "Guest logistics", count: GUESTS.filter((g) => !g.kit).length, title: "Guest logistics", blurb: "Arrivals, rooms, cabs and welcome kits", icon: Plane, render: () => <Guests /> },
    { id: "money", group: "Business", label: "Budget & payments", title: "Budget and payments", blurb: "Spend against the family's budget, milestones and vendor payments", icon: IndianRupee, render: () => <Money /> },
    { id: "season", group: "Business", label: "Season", title: "Wedding season", blurb: "Every wedding booked or in proposal this season", icon: Flower2, render: () => <Season /> },
    { id: "team", group: "Team", label: "People", title: "People", blurb: "Planners, logistics and hospitality on the ground", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", group: "Team", label: "Agents", title: "Agents", blurb: "Four AI agents calling the show, guests, vendors and budget", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", group: "Team", label: "Connections", title: "Connections", blurb: "WhatsApp, sheets, flights and Tally", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: run of show ---------------- */

const CUE_TONE: Record<CueState, Tone> = { done: "ok", live: "accent", next: "neutral", risk: "late" };
const CUE_LABEL: Record<CueState, string> = { done: "Done", live: "Live", next: "Upcoming", risk: "At risk" };

function RunOfShow({ fns, setFns }: { fns: Fn[]; setFns: React.Dispatch<React.SetStateAction<Fn[]>> }) {
  const desk = useDesk();
  const [sel, setSel] = React.useState("sangeet");
  const [open, setOpen] = React.useState<string | null>(null);
  const fn = fns.find((f) => f.id === sel)!;
  const c = fn.cues.find((x) => x.id === open) ?? null;
  const guestsIn = useDrift(212, 3, 3000);
  // cues after midnight sort after the evening
  const order = (m: number) => (m < 6 * 60 ? m + 24 * 60 : m);
  const nowPos = fn.id === "sangeet" ? fn.cues.findIndex((x) => order(x.at) > NOW_MIN) : -1;

  function patchCue(id: string, patch: Partial<Cue>) {
    setFns((cur) => cur.map((f) => (f.id === sel ? { ...f, cues: f.cues.map((x) => (x.id === id ? { ...x, ...patch } : x)) } : f)));
  }
  function delay(id: string, mins: number) {
    setFns((cur) =>
      cur.map((f) => {
        if (f.id !== sel) return f;
        const idx = f.cues.findIndex((x) => x.id === id);
        return { ...f, cues: f.cues.map((x, i) => (i >= idx && x.state !== "done" && !x.note?.includes("Muhurat") ? { ...x, at: x.at + mins } : x)) };
      }),
    );
    const moved = fn.cues.slice(fn.cues.findIndex((x) => x.id === id)).filter((x) => x.state !== "done").length;
    toast.warning(`${moved} cues pushed by ${mins} minutes`, { description: "Vendors on those cues get the new time on WhatsApp" });
    desk.log(`${fn.name}: ${moved} cues pushed ${mins} min`, "warn");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Next function" value="Sangeet" hint="opens 7:30 PM, Durbar Hall" icon={Flower2} />
        <Stat label="Cues at risk" value={fns.flatMap((f) => f.cues).filter((x) => x.state === "risk").length} hint="florals, stage arch" icon={AlarmClock} tone="late" />
        <Stat label="Guests checked in" value={Math.round(guestsIn)} hint="of 420 for tonight" icon={Hotel} tone="info" trend={[120, 150, 170, 188, 200, guestsIn]} />
        <Stat label="Vendors on site" value={VENDORS.filter((v) => v.state === "On site").length} hint="caterer, sound, florals, photo" icon={Store} tone="ok" />
      </div>
      <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
        <Panel title="Functions" sub="Agarwal–Mittal wedding">
          <ol className="relative space-y-1 border-l-2 border-d-line pl-4">
            {fns.map((f) => {
              const doneAll = f.cues.every((x) => x.state === "done");
              const hasRisk = f.cues.some((x) => x.state === "risk");
              return (
                <li key={f.id}>
                  <button type="button" onClick={() => setSel(f.id)} className={`relative w-full rounded-[8px] px-3 py-2 text-left transition-colors ${sel === f.id ? "bg-d-soft" : "hover:bg-d-sunk"}`}>
                    <span className="absolute -left-[23px] top-3 h-3 w-3 rounded-full border-2 border-d-panel" style={{ background: doneAll ? "var(--d-ok)" : hasRisk ? "var(--d-late)" : f.today ? "var(--d-warn)" : "var(--d-line)" }} />
                    <span className="block text-[14px] font-semibold">{f.name}</span>
                    <span className="block text-[11.5px] text-d-mute">
                      {f.day} · {f.when}
                    </span>
                    <span className="block text-[11.5px] text-d-mute">
                      {f.venue} · {f.guests} guests
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </Panel>
        <Panel live={fn.id === "sangeet"} title={`${fn.name} · ${fn.day}`} sub={`${fn.cues.length} cues · ${fn.cues.filter((x) => x.state === "done").length} done`} action={<Btn size="sm" icon={MessageCircle} onClick={() => { toast.success("Show sheet sent", { description: `${fn.name} cues to all ${new Set(fn.cues.map((x) => x.owner)).size} owners on WhatsApp` }); desk.log(`${fn.name} show sheet sent to vendors`); }}>Send to vendors</Btn>}>
          <ol className="space-y-1.5">
            {fn.cues.map((x, i) => (
              <React.Fragment key={x.id}>
                {i === nowPos && (
                  <li className="flex items-center gap-2 py-1 text-[11px] font-semibold text-d-warn">
                    <span className="h-[2px] flex-1 bg-d-warn" /> Now, {clock(NOW_MIN)} <span className="h-[2px] flex-1 bg-d-warn" />
                  </li>
                )}
                <li>
                  <button
                    type="button"
                    onClick={() => setOpen(x.id)}
                    className="desk-rise grid w-full grid-cols-[72px_1fr_auto] items-center gap-3 rounded-[8px] border px-3 py-2.5 text-left transition-colors hover:bg-d-sunk"
                    style={{ borderColor: x.state === "risk" ? "var(--d-late)" : x.state === "live" ? "var(--d-accent)" : "var(--d-line)", opacity: x.state === "done" ? 0.62 : 1 }}
                  >
                    <span className="tnum font-mono text-[13px] font-semibold">{clock(x.at)}</span>
                    <span className="min-w-0">
                      <span className={`block text-[14px] font-medium ${x.state === "done" ? "line-through" : ""}`}>{x.cue}</span>
                      <span className="block truncate text-[12px] text-d-mute">
                        {x.owner} · {x.where}
                        {x.note ? ` · ${x.note}` : ""}
                      </span>
                    </span>
                    <Pill tone={CUE_TONE[x.state]}>{CUE_LABEL[x.state]}</Pill>
                  </button>
                </li>
              </React.Fragment>
            ))}
          </ol>
        </Panel>
      </div>
      <Sheet
        open={!!c}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={c ? `${fn.name} · ${clock(c.at)} · ${c.where}` : ""}
        title={c?.cue ?? ""}
        sub={c ? `Owner: ${c.owner}` : ""}
        footer={
          c && (
            <>
              <Btn icon={MessageCircle} onClick={() => { const v = VENDORS.find((v) => v.name === c.owner); toast.success(`Message sent to ${v?.contact ?? c.owner}`, { description: `"${c.cue}" at ${clock(c.at)}. Please confirm you are on time.` }); desk.log(`Pinged ${c.owner} on ${c.cue}`); }}>
                Message owner
              </Btn>
              {c.state !== "done" && (
                <Btn icon={TimerReset} onClick={() => { delay(c.id, 15); setOpen(null); }}>
                  Push 15 min
                </Btn>
              )}
              {c.state !== "done" && (
                <Btn variant="solid" icon={CheckCheck} onClick={() => { patchCue(c.id, { state: "done", note: undefined }); toast.success(`Done: ${c.cue}`); desk.log(`${fn.name}: ${c.cue} done`, "ok"); setOpen(null); }}>
                  Mark done
                </Btn>
              )}
            </>
          )
        }
      >
        {c && (
          <div className="space-y-4">
            <Pill tone={CUE_TONE[c.state]}>{CUE_LABEL[c.state]}</Pill>
            <KV items={[{ k: "Time", v: clock(c.at) }, { k: "Where", v: c.where }, { k: "Owner", v: c.owner }, { k: "Contact", v: VENDORS.find((v) => v.name === c.owner)?.phone ?? "Family, via Ananya" }]} />
            {c.note && <p className="rounded-[8px] border border-d-line bg-d-sunk px-3 py-2 text-[13px]">{c.note}</p>}
            {c.state === "risk" && (
              <div className="rounded-[8px] border border-d-late/40 p-3">
                <p className="text-[12px] font-semibold text-d-late">Backup plan</p>
                <p className="mt-1 text-[13px]">Use the 300 white roses left at the Baradari for the stage arch. The late truck&apos;s roses go to tomorrow&apos;s mandap.</p>
                <Btn size="sm" variant="soft" className="mt-2" onClick={() => { patchCue(c.id, { state: "next", note: "Backup roses in use" }); toast.success("Backup plan on", { description: "Salim's team moving the Baradari roses now" }); desk.log("Florals switched to backup roses", "ok"); setOpen(null); }}>
                  Use backup
                </Btn>
              </div>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Vendors ---------------- */

function Vendors() {
  const desk = useDesk();
  const [state, setState] = React.useState<Record<string, Vendor["state"]>>({});
  const st = (v: Vendor) => state[v.name] ?? v.state;
  const tone: Record<Vendor["state"], Tone> = { Confirmed: "ok", "On site": "accent", Awaiting: "warn", Issue: "late" };
  const due = VENDORS.reduce((a, v) => a + v.contract - v.paid, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Vendors" value={VENDORS.length} hint={`${VENDORS.filter((v) => st(v) === "On site").length} on site now`} icon={Store} />
        <Stat label="Contracted" value={inr(VENDORS.reduce((a, v) => a + v.contract, 0), { compact: true })} icon={IndianRupee} />
        <Stat label="Still to pay" value={inr(due, { compact: true })} hint="mostly after the event" icon={Wallet} tone="warn" />
      </div>
      <Panel title="Vendor sheet" sub="Select vendors to send tomorrow's timings in one go">
        <DataTable
          rows={VENDORS}
          rowKey={(v) => v.name}
          search={(v) => `${v.name} ${v.what}`}
          searchPlaceholder="Search vendor"
          filter={{ get: (v) => st(v), options: ["Confirmed", "On site", "Awaiting", "Issue"] }}
          bulk={[{ label: "Send tomorrow's timings", run: (k) => { toast.success(`Timings sent to ${k.length} vendors`); desk.log(`Baraat-day timings sent to ${k.length} vendors`); } }]}
          columns={[
            { key: "name", label: "Vendor", render: (v) => <span className="font-medium">{v.name}</span>, sort: (v) => v.name },
            { key: "what", label: "Scope", render: (v) => <span className="text-d-mute">{v.what}</span>, wide: true },
            { key: "contract", label: "Contract", align: "right", render: (v) => <span className="tnum font-mono">{inr(v.contract, { compact: true })}</span>, sort: (v) => v.contract },
            { key: "paid", label: "Paid", render: (v) => <div className="flex min-w-[90px] items-center gap-2"><Meter value={v.paid} max={v.contract} tone={v.paid >= v.contract ? "ok" : "accent"} /></div> },
            { key: "st", label: "Status", render: (v) => <Pill tone={tone[st(v)]}>{st(v)}</Pill> },
            {
              key: "act",
              label: "",
              align: "right",
              render: (v) =>
                st(v) === "Awaiting" || st(v) === "Issue" ? (
                  <Btn size="sm" variant="soft" onClick={(e) => { e.stopPropagation(); setState((s) => ({ ...s, [v.name]: "Confirmed" })); toast.success(`${v.name} confirmed`, { description: `${v.contact} replied on WhatsApp` }); desk.log(`${v.name} confirmed`, "ok"); }}>
                    Chase and confirm
                  </Btn>
                ) : null,
            },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Guests ---------------- */

function Guests() {
  const desk = useDesk();
  const [kits, setKits] = React.useState<Record<string, boolean>>(() => Object.fromEntries(GUESTS.map((g) => [g.party, g.kit])));
  const today = GUESTS.filter((g) => g.arrives.startsWith("Today"));
  const hotels = GUESTS.reduce<Record<string, number>>((a, g) => ({ ...a, [g.hotel]: (a[g.hotel] ?? 0) + g.pax }), {});
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Arriving today" value={today.reduce((a, g) => a + g.pax, 0)} hint={`${today.length} parties`} icon={Plane} tone="info" />
        <Stat label="Rooms blocked" value="186" hint="3 hotels" icon={Hotel} />
        <Stat label="Cars on duty" value="18 + 4 shuttles" hint="Mewar Travels" icon={BusFront} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <Panel title="Arrivals" sub="Flight times update live">
          <DataTable
            rows={GUESTS}
            rowKey={(g) => g.party}
            onRow={(g) => toast(`${g.party}`, { description: `${g.pax} people · ${g.hotel} · ${g.cab}` })}
            columns={[
              { key: "party", label: "Party", render: (g) => <span className="font-medium">{g.party}</span> },
              { key: "pax", label: "Pax", align: "right", render: (g) => <span className="tnum font-mono">{g.pax}</span> },
              { key: "arr", label: "Arrives", render: (g) => <span className="text-[12.5px]">{g.arrives}</span> },
              { key: "hotel", label: "Hotel", render: (g) => <span className="text-d-mute">{g.hotel}</span>, wide: true },
              { key: "cab", label: "Cab", render: (g) => g.cab },
              {
                key: "act",
                label: "",
                align: "right",
                render: (g) => (
                  <Btn size="sm" variant="ghost" icon={MessageCircle} onClick={(e) => { e.stopPropagation(); toast.success(`Driver details sent to ${g.party}`); desk.log(`Pickup details sent to ${g.party}`); }}>
                    Send pickup
                  </Btn>
                ),
              },
            ]}
          />
        </Panel>
        <Panel title="Guests by hotel" sub="Parties listed here">
          <HBars data={Object.entries(hotels).map(([label, value]) => ({ label, value }))} format={(v) => `${v} pax`} />
        </Panel>
      </div>
      <Panel title="Welcome kits" sub="Kit in room before the party arrives: ittar, mithai box, itinerary card, shuttle times">
        <Checklist
          items={GUESTS.map((g) => ({ id: g.party, label: g.party, sub: `${g.hotel} · ${g.arrives}`, done: kits[g.party] }))}
          onToggle={(id) => {
            setKits((k) => ({ ...k, [id]: !k[id] }));
            desk.log(`Welcome kit ${kits[id] ? "unmarked" : "placed"}: ${id}`, "ok");
          }}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Money ---------------- */

function Money() {
  const desk = useDesk();
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Client budget" value={inr(BUDGET_TOTAL, { compact: true })} hint="Agarwal–Mittal" icon={Wallet} />
        <Stat label="Committed" value={inr(ACTUAL_TOTAL, { compact: true })} delta={`+${(((ACTUAL_TOTAL - BUDGET_TOTAL) / BUDGET_TOTAL) * 100).toFixed(1)}%`} deltaGood={false} icon={IndianRupee} tone="warn" />
        <Stat label="Received from family" value="₹1.32 Cr" hint="3 of 4 milestones" icon={CheckCheck} tone="ok" />
        <Stat label="Our fee" value="₹16.5 L" hint="10% of planned budget" icon={Clock} />
      </div>
      <Panel title="Budget by head" sub="Planned against committed, ₹ lakh">
        <Bars
          height={210}
          format={(v) => `${v.toFixed(1)}`}
          data={BUDGET.map((b) => ({ label: b.head.split(/[ ,]/)[0], value: b.actual / 1e5, tone: b.actual > b.budget ? "late" : "ok", note: `${b.head}: budget ${inr(b.budget, { compact: true })}` }))}
        />
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Client milestones" sub="₹1.65 Cr contract">
          <AgingBar buckets={MILESTONES.map((m) => ({ label: `${m.label} · ${m.due}`, value: m.amount, tone: m.state === "Received" ? "ok" : "warn" }))} format={(v) => inr(v, { compact: true })} />
          <Btn size="sm" variant="soft" className="mt-4" icon={MessageCircle} onClick={() => { toast.success("Final milestone note sent", { description: "₹33 L due 24 Dec, with the change orders attached" }); desk.log("Final milestone reminder sent to Agarwal family"); }}>
            Send final milestone note
          </Btn>
        </Panel>
        <Panel title="Vendor payments to release" sub="Need the founder's okay">
          <ApprovalQueue
            items={[
              { id: "p1", title: "Prabhat Sound & Light, 2nd tranche", sub: "Sangeet and wedding, 50% done", amount: "₹3,36,000", meta: "Due today" },
              { id: "p2", title: "Gulmohar Florists, change order", sub: "Extra rose arch, signed by Mrs Agarwal", amount: "₹2,50,000", meta: "Change order" },
              { id: "p3", title: "Mewar Travels, fuel advance", sub: "18 cars for 3 days", amount: "₹1,20,000", meta: "Advance" },
            ]}
            approveLabel="Release"
          />
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- Season ---------------- */

function Season() {
  const [view, setView] = React.useState<"Value" | "Count">("Value");
  const tone: Record<string, Tone> = { Live: "accent", "Final week": "warn", Planning: "info", Proposal: "neutral" };
  return (
    <div className="space-y-5">
      <Panel title="This season" sub="November to February" action={<Segmented size="sm" options={["Value", "Count"] as const} value={view} onChange={setView} />}>
        <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
          <ul className="divide-y divide-d-line">
            {SEASON.map((s) => (
              <li key={s.couple} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[14.5px] font-semibold">{s.couple}</p>
                  <p className="text-[12px] text-d-mute">
                    {s.dates} · {s.city}
                  </p>
                </div>
                <span className="tnum font-mono text-[13px]">{inr(s.value, { compact: true })}</span>
                <Pill tone={tone[s.stage]}>{s.stage}</Pill>
              </li>
            ))}
          </ul>
          <Donut
            center={view === "Value" ? inr(SEASON.reduce((a, s) => a + s.value, 0), { compact: true }) : String(SEASON.length)}
            sub={view === "Value" ? "booked + proposed" : "weddings"}
            segments={Object.keys(tone).map((k) => ({ label: k, value: SEASON.filter((s) => s.stage === k).reduce((a, s) => a + (view === "Value" ? s.value : 1), 0), tone: tone[k] }))}
          />
        </div>
      </Panel>
    </div>
  );
}
