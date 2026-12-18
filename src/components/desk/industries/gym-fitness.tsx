"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Activity,
  Bot,
  CalendarCheck,
  Dumbbell,
  Flame,
  IndianRupee,
  MessageCircle,
  PhoneCall,
  Plug,
  ScanLine,
  TrendingDown,
  UserPlus,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Bars, Donut } from "../charts";
import { Board, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Bajrang Fitness Club, Pune. Fictional 14,000 sq ft gym in
   Baner. Floor capacity is 140 people at once. Last 4 weeks of
   turnstile check-ins, averaged by weekday and hour.
   ============================================================ */

const CAPACITY = 140;
const HOURS = Array.from({ length: 18 }, (_, i) => 5 + i);
const hourLabel = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? "a" : "p"}`;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const BASE = [35, 92, 118, 104, 66, 40, 28, 24, 22, 26, 34, 52, 88, 126, 134, 112, 70, 30];
const DAY_FACTOR = [1.08, 1.0, 0.98, 0.95, 0.86, 0.78, 0.52];
const SAT_MORNING = [1, 1.25, 1.3, 1.35, 1.3, 1.2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
const HEAT: number[][] = DAYS.map((_, d) => BASE.map((b, h) => Math.max(4, Math.round(b * DAY_FACTOR[d] * (d === 5 ? SAT_MORNING[h] : 1) + (((h * 7 + d * 3) % 9) - 4)))));
const WEEK_TOTAL = HEAT.flat().reduce((a, b) => a + b, 0);

const ZONES = ["Free weights", "Machines", "Cardio deck", "Functional turf", "Studio"];
function zoneSplit(v: number, h: number) {
  const morning = h < 11;
  const w = morning ? [0.26, 0.2, 0.3, 0.12, 0.12] : [0.36, 0.24, 0.18, 0.12, 0.1];
  return ZONES.map((z, i) => ({ label: z, value: Math.round(v * w[i]) }));
}

type Klass = { id: string; name: string; time: string; coach: string; booked: number; cap: number; wait: number };
const CLASSES: Klass[] = [
  { id: "k1", name: "Bajrang HIIT", time: "6:00 AM", coach: "Rohan", booked: 24, cap: 24, wait: 6 },
  { id: "k2", name: "Strength 101", time: "7:00 AM", coach: "Sneha", booked: 14, cap: 18, wait: 0 },
  { id: "k3", name: "Zumba", time: "8:00 AM", coach: "Pallavi", booked: 28, cap: 30, wait: 0 },
  { id: "k4", name: "Yoga flow", time: "11:00 AM", coach: "Meera", booked: 9, cap: 25, wait: 0 },
  { id: "k5", name: "Spin 45", time: "6:00 PM", coach: "Kunal", booked: 20, cap: 20, wait: 4 },
  { id: "k6", name: "Bajrang HIIT", time: "7:00 PM", coach: "Rohan", booked: 24, cap: 24, wait: 9 },
  { id: "k7", name: "Boxing basics", time: "8:00 PM", coach: "Imtiaz", booked: 12, cap: 16, wait: 0 },
];

type Pt = { client: string; trainer: string; pack: string; left: number; next: string; paid: boolean };
const PT: Pt[] = [
  { client: "Aditi Kulkarni", trainer: "Sneha", pack: "24 sessions, fat loss", left: 3, next: "Today 7:30 AM", paid: true },
  { client: "Rahul Deshpande", trainer: "Rohan", pack: "36 sessions, strength", left: 22, next: "Today 6:30 PM", paid: true },
  { client: "Sameer Shaikh", trainer: "Imtiaz", pack: "12 sessions, boxing", left: 1, next: "Today 8:00 PM", paid: true },
  { client: "Priyanka Joshi", trainer: "Sneha", pack: "24 sessions, post-natal", left: 14, next: "Mon 10 AM", paid: false },
  { client: "Vivek Patwardhan", trainer: "Kunal", pack: "12 sessions, marathon", left: 5, next: "Tomorrow 6 AM", paid: true },
  { client: "Nikhil Gokhale", trainer: "Rohan", pack: "24 sessions, strength", left: 2, next: "Today 9:00 PM", paid: true },
];

type Member = { id: string; name: string; plan: string; expires: string; days: number; visits4w: number; visitsPrev: number; phone: string; value: number };
const MEMBERS: Member[] = [
  { id: "BF-2231", name: "Omkar Bhosale", plan: "Annual", expires: "28 Dec", days: 9, visits4w: 2, visitsPrev: 14, phone: "98220 1xxxx", value: 21000 },
  { id: "BF-1874", name: "Shruti Mane", plan: "Quarterly", expires: "22 Dec", days: 3, visits4w: 11, visitsPrev: 12, phone: "97300 2xxxx", value: 7500 },
  { id: "BF-2410", name: "Kedar Joshi", plan: "Half-yearly", expires: "4 Jan", days: 16, visits4w: 0, visitsPrev: 9, phone: "99600 3xxxx", value: 12500 },
  { id: "BF-1502", name: "Tanvi Shinde", plan: "Annual + PT", expires: "11 Jan", days: 23, visits4w: 16, visitsPrev: 15, phone: "98901 4xxxx", value: 54000 },
  { id: "BF-2655", name: "Harshad Gaikwad", plan: "Monthly", expires: "20 Dec", days: 1, visits4w: 4, visitsPrev: 10, phone: "90110 5xxxx", value: 2800 },
  { id: "BF-1990", name: "Neha Apte", plan: "Annual", expires: "2 Feb", days: 45, visits4w: 1, visitsPrev: 13, phone: "98500 6xxxx", value: 21000 },
  { id: "BF-2302", name: "Amol Kale", plan: "Quarterly", expires: "26 Dec", days: 7, visits4w: 13, visitsPrev: 11, phone: "97660 7xxxx", value: 7500 },
  { id: "BF-2788", name: "Pooja Wagh", plan: "Couple annual", expires: "15 Jan", days: 27, visits4w: 3, visitsPrev: 16, phone: "98810 8xxxx", value: 36000 },
  { id: "BF-2014", name: "Siddhesh More", plan: "Monthly", expires: "24 Dec", days: 5, visits4w: 9, visitsPrev: 8, phone: "95450 9xxxx", value: 2800 },
  { id: "BF-2533", name: "Ritika Sawant", plan: "Half-yearly", expires: "9 Feb", days: 52, visits4w: 2, visitsPrev: 11, phone: "93720 0xxxx", value: 12500 },
];
const riskOf = (m: Member) => Math.max(0, Math.min(99, Math.round(((m.visitsPrev - m.visits4w) / Math.max(1, m.visitsPrev)) * 80 + (m.days <= 10 ? 15 : 0))));

type Lead = { id: string; name: string; source: "Walk-in" | "Instagram" | "Referral" | "Google"; want: string; stage: "enquiry" | "trial" | "offer" | "joined"; value: number };
const LEADS: Lead[] = [
  { id: "L1", name: "Varun Kadam", source: "Instagram", want: "Annual, weight loss", stage: "enquiry", value: 21000 },
  { id: "L2", name: "Sayali Phadke", source: "Walk-in", want: "Quarterly + Zumba", stage: "trial", value: 7500 },
  { id: "L3", name: "Akash Mehta", source: "Google", want: "Annual + 24 PT", stage: "offer", value: 54000 },
  { id: "L4", name: "Gauri Karve", source: "Referral", want: "Couple annual", stage: "trial", value: 36000 },
  { id: "L5", name: "Mihir Rane", source: "Instagram", want: "Monthly", stage: "enquiry", value: 2800 },
  { id: "L6", name: "Prachi Datar", source: "Walk-in", want: "Half-yearly", stage: "offer", value: 12500 },
  { id: "L7", name: "Yash Chavan", source: "Referral", want: "Annual", stage: "joined", value: 21000 },
  { id: "L8", name: "Isha Nair", source: "Google", want: "Yoga + Annual", stage: "enquiry", value: 21000 },
];

const team: TeamMember[] = [
  { name: "Aniket Pawar", role: "Owner", status: "Busy", load: 84, focus: "Renewals push and the Monday 7 PM crowding", tasks: [{ title: "Approve off-peak offer", due: "today" }, { title: "Call Akash Mehta on PT package", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2015" },
  { name: "Rohan Jagtap", role: "Head coach", status: "On floor", load: 92, focus: "HIIT at 6 AM and 7 PM, 3 PT clients", tasks: [{ title: "Nikhil Gokhale PT renewal talk", due: "9:00 PM" }], week: [1, 1, 1, 1, 1, 1], since: "2016" },
  { name: "Sneha Kulkarni", role: "Coach, strength and women's", status: "On floor", load: 78, focus: "Strength 101 and post-natal PT", tasks: [{ title: "Aditi's 3 sessions left: renewal offer", due: "today" }], week: [1, 1, 1, 1, 0, 1], since: "2019" },
  { name: "Kunal Bhide", role: "Coach, cardio and running", status: "In field", load: 64, focus: "Spin at 6, marathon group Sunday", tasks: [{ title: "Spin waitlist for Monday", due: "8:00 PM" }], week: [1, 1, 0, 1, 1, 1], since: "2020" },
  { name: "Imtiaz Shaikh", role: "Coach, boxing", status: "Off", load: 40, focus: "Evening shift from 5 PM", tasks: [{ title: "Boxing basics", due: "8:00 PM" }], week: [1, 1, 1, 1, 1, 0], since: "2022" },
  { name: "Manasi Deshmukh", role: "Front desk and sales", status: "On floor", load: 88, focus: "2 trials at 5 PM, 10 renewal calls", tasks: [{ title: "Renewal calls, expiring this week", due: "1:00" }, { title: "Trial follow-ups", due: "6:00", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
];

const agents: WorkforceAgent[] = [
  { name: "Drop-off Watch", role: "Spots members whose visits are falling before they quit", icon: TrendingDown, status: "Needs you", runsToday: 4, hoursSaved: 3, accuracy: 88, last: "20 min ago", skills: ["Check-ins", "Plan expiry", "WhatsApp"], schedule: "Daily 6 AM", inbox: [{ title: "Kedar Joshi hasn't come in 4 weeks", detail: "Was 9 visits a month. Plan ends 4 Jan. Coach call or a free PT session?" }], log: ["6 members down more than 60% vs last month", "Sent 'we miss you' to 14", "Neha Apte replied: back from travel Monday"] },
  { name: "Renewal Caller", role: "Reminds, offers and collects renewals", icon: CalendarCheck, status: "Running", runsToday: 22, hoursSaved: 5, accuracy: 93, last: "5 min ago", skills: ["Reminders", "UPI links", "Offers"], schedule: "10 AM and 6 PM", log: ["Shruti Mane renewed quarterly, ₹7,500 UPI", "3 payment links opened", "Harshad Gaikwad asked for EMI"] },
  { name: "Crowd Balancer", role: "Moves members away from peak hours", icon: Flame, status: "Running", runsToday: 3, hoursSaved: 1.5, accuracy: 85, last: "1 h ago", skills: ["Heatmap", "Class waitlists", "Offers"], schedule: "Weekly Sunday night", log: ["Monday 7 PM at 106% of capacity", "Offered 30 regulars the 9 PM slot with a free shake"] },
  { name: "Lead Closer", role: "Follows up walk-ins and Instagram enquiries", icon: UserPlus, status: "Idle", runsToday: 9, hoursSaved: 2.5, accuracy: 90, last: "40 min ago", skills: ["Instagram DMs", "Trials", "Quotes"], schedule: "Every 2 hours", log: ["Booked 2 trials for 5 PM", "Sent Akash Mehta the PT package"] },
];

const integrations: Integration[] = [
  { name: "Turnstile + QR", category: "Access", status: "Connected", detail: "Every check-in from the front gate.", synced: "live", records: "8,940 this month", mark: "QR", color: "#dc2626" },
  { name: "WhatsApp Business", category: "Members", status: "Connected", detail: "Renewals, class bookings, nudges.", synced: "just now", records: "4,210 chats", mark: "W", color: "#1f9d55" },
  { name: "Instagram", category: "Leads", status: "Connected", detail: "DM enquiries from reels.", synced: "10 min ago", records: "96 DMs this week", mark: "IG", color: "#c13584" },
  { name: "Razorpay", category: "Payments", status: "Connected", detail: "UPI, card and EMI on renewals.", synced: "3 min ago", records: "₹14.2 L this month", mark: "R", color: "#2563eb" },
  { name: "Tally Prime", category: "Accounts", status: "Syncing", detail: "Plan sales and GST.", synced: "nightly", records: "3,880 vouchers", mark: "T", color: "#1c4f9c" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "gym-fitness",
  company: "Bajrang Fitness Club",
  brand: "Bajrang",
  city: "Pune",
  state: "MH",
  icon: Dumbbell,
  tagline: "Baner · 14,000 sq ft · 1,840 members · 22 coaches and staff",
  owner: { name: "Aniket Pawar", first: "Aniket", initials: "AP", role: "Owner" },
  theme: {
    variant: "control",
    paper: "#0a0a0a",
    panel: "#141414",
    sunk: "#1c1c1c",
    ink: "#f1eeee",
    mute: "#9a9292",
    line: "#2a2626",
    accent: "#ef3b3b",
    accentInk: "#160303",
    soft: "#2c1212",
    ok: "#4ade80",
    warn: "#fbbf24",
    late: "#ff5a5f",
    info: "#60a5fa",
    heading: "mono",
  },
  pulse: [
    { label: "On floor now", value: "96", delta: "+8", trend: [40, 62, 81, 74, 88, 92, 96], module: "footfall" },
    { label: "Check-ins today", value: "1,124", delta: "+5%", trend: [180, 420, 610, 760, 880, 1010, 1124], tone: "ok", module: "footfall" },
    { label: "Renewals due, 10 days", value: "5", trend: [2, 3, 3, 4, 4, 5, 5], tone: "warn", module: "renewals" },
    { label: "At drop-off risk", value: "6", delta: "+2", good: false, trend: [3, 3, 4, 4, 5, 5, 6], tone: "late", module: "renewals" },
    { label: "Collected, Dec", value: "₹14.2 L", delta: "+11%", trend: [6, 7.8, 9.1, 10.4, 11.9, 13.1, 14.2], module: "sales" },
  ],
  agenda: [
    { at: 6, title: "Bajrang HIIT", detail: "24 of 24, 6 waiting", tone: "accent", module: "classes" },
    { at: 13, title: "Renewal calls", detail: "Expiring this week", count: 4, tone: "warn", module: "renewals" },
    { at: 17, title: "2 trials", detail: "Sayali Phadke, Gauri Karve", tone: "info", module: "sales" },
    { at: 19, title: "Evening peak", detail: "HIIT full, 9 waiting", tone: "late", module: "footfall" },
    { at: 21, title: "PT renewal talk", detail: "Nikhil Gokhale, 2 sessions left", tone: "ok", module: "classes" },
  ],
  activity: [
    { time: "6:42 PM", text: "Floor at 96 of 140, free weights busiest", tone: "warn" },
    { time: "6:10 PM", text: "Shruti Mane renewed quarterly, ₹7,500 on UPI", tone: "ok" },
    { time: "5:30 PM", text: "Trial: Sayali Phadke did Zumba, asked for quarterly price", tone: "info" },
    { time: "4:55 PM", text: "Drop-off Watch flagged Kedar Joshi: 0 visits in 4 weeks", tone: "late" },
    { time: "7:05 AM", text: "Morning peak hit 128 at 7 AM", tone: "neutral" },
  ],
  asks: [
    { q: "When is the gym too crowded?", a: "One hour goes past the floor capacity of 140, and seven more sit at 90% or above.\n\n• Monday 7 PM averages 149 people, about 106%.\n• Monday 7 AM and 6 PM, Tuesday and Wednesday 6 and 7 PM, and Thursday 7 PM are at 90–95%.\n• Saturday 7 AM (118) is now busier than any weekday morning except Monday.\n\nFrom 11 AM to 2 PM the floor runs under 25%. A ₹500-off 'day pass' plan for students and work-from-home members would fill them without touching the peak.", sources: ["Footfall heatmap", "Turnstile"] },
    { q: "Who might not renew?", a: "6 members have dropped their visits by more than 60%.\n\n• Kedar Joshi: 0 visits in 4 weeks (was 9), plan ends 4 Jan.\n• Omkar Bhosale: 2 (was 14), annual ends 28 Dec.\n• Neha Apte: 1 (was 13), says she is travelling.\n• Pooja Wagh: 3 (was 16), couple annual, ₹36,000.\n• Ritika Sawant and Harshad Gaikwad.\n\nA coach call converts about twice as often as a message for this group.", sources: ["Renewals", "Drop-off Watch"] },
    { q: "Which classes need more slots?", a: "HIIT at 7 PM (24 of 24, 9 waiting), HIIT at 6 AM (6 waiting) and Spin at 6 PM (4 waiting). Yoga at 11 AM is at 9 of 25.\n\nMoving Yoga to 7:30 PM in the studio and adding a second HIIT at 8 PM would clear both waitlists.", sources: ["Classes"] },
    { q: "How are PT packages doing?", a: "6 active packages in this list. 3 are nearly done: Sameer Shaikh (1 left), Nikhil Gokhale (2) and Aditi Kulkarni (3). Coaches should talk renewal in the session, not after. Priyanka Joshi's package is unpaid.", sources: ["PT sessions"] },
  ],
  run: {
    label: "Runs every Sunday night.",
    title: "Crowd Balancer",
    steps: [
      { text: "Read 4 weeks of turnstile check-ins", result: `${WEEK_TOTAL.toLocaleString("en-IN")} check-ins in an average week` },
      { text: "Find hours above 90% of floor capacity", result: "Mon 7 PM at 106%, 7 more at 90%+" },
      { text: "Find members who always come at peak and could move", result: "30 regulars, flexible on time" },
      { text: "Check class waitlists against studio time", result: "HIIT 7 PM, 9 waiting" },
      { text: "Draft offers and a timetable change", result: "1 offer, 1 new class" },
    ],
    outcome: "Offer 30 Monday-evening regulars a free protein shake for training at 9 PM, add a second HIIT at 8 PM, and move Yoga to 7:30 PM. Expected Monday 7 PM: about 92%.",
    actions: ["Send 9 PM offer to 30 members", "Add HIIT at 8 PM", "Move Yoga to 7:30 PM"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function GymFitnessDesk() {
  const modules: DeskModule[] = [
    { id: "footfall", label: "Footfall", title: "Footfall heatmap", blurb: "Check-ins by hour and weekday, against floor capacity", icon: Flame, notes: ["Each cell is an average hour over the last 4 weeks; the brighter, the busier.", "A ring means the floor goes past 90% of capacity.", "Click any hour to see the zones, the coaches on duty and fixes."], render: () => <Footfall /> },
    { id: "classes", label: "Classes & PT", count: CLASSES.filter((c) => c.wait > 0).length, title: "Classes and personal training", blurb: "Today's classes, waitlists and PT packages running low", icon: CalendarCheck, render: () => <Classes /> },
    { id: "renewals", label: "Renewals", count: MEMBERS.filter((m) => riskOf(m) >= 60).length, title: "Renewals and drop-off risk", blurb: "Plans ending soon and members whose visits are falling", icon: TrendingDown, render: () => <Renewals /> },
    { id: "sales", label: "Sales", count: LEADS.filter((l) => l.stage !== "joined").length, title: "New members", blurb: "Walk-ins, Instagram and referrals from enquiry to joined", icon: UserPlus, render: () => <Sales /> },
    { id: "team", label: "People", title: "People", blurb: "Coaches and front desk", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents on drop-off, renewals, crowding and leads", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "Turnstile, WhatsApp, Instagram and payments", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: footfall heatmap ---------------- */

function Footfall() {
  const desk = useDesk();
  const [cell, setCell] = React.useState<{ d: number; h: number } | null>(null);
  const [view, setView] = React.useState<"Heat" | "Capacity">("Heat");
  const [fixed, setFixed] = React.useState<Set<string>>(new Set());
  const onFloor = useDrift(96, 2, 2200);
  const max = Math.max(...HEAT.flat());
  const today = 4; // Friday
  const v = cell ? HEAT[cell.d][cell.h] : 0;
  const hour = cell ? HOURS[cell.h] : 0;
  const key = cell ? `${cell.d}-${cell.h}` : "";

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="On the floor now" value={Math.round(onFloor)} hint={`of ${CAPACITY} · ${Math.round((onFloor / CAPACITY) * 100)}%`} icon={Activity} trend={[40, 62, 81, 74, 88, 92, onFloor]} />
        <Stat label="Check-ins, average week" value={WEEK_TOTAL.toLocaleString("en-IN")} delta="+7%" hint="vs November" icon={ScanLine} tone="ok" />
        <Stat label="Busiest hour" value="Mon 7 PM" hint={`${Math.max(...HEAT[0])} on floor, ${Math.round((Math.max(...HEAT[0]) / CAPACITY) * 100)}%`} icon={Flame} tone="late" />
        <Stat label="Quietest stretch" value="11 AM – 2 PM" hint="under 25% all week" icon={TrendingDown} tone="info" />
      </div>
      <Panel live title="Footfall heatmap" sub="Average people on the floor, by weekday and hour, last 4 weeks. Click a cell." action={<Segmented size="sm" options={["Heat", "Capacity"] as const} value={view} onChange={setView} />}>
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <div className="min-w-[760px]">
            <div className="grid gap-1" style={{ gridTemplateColumns: `44px repeat(${HOURS.length}, minmax(0,1fr)) 64px` }}>
              <span />
              {HOURS.map((h) => (
                <span key={h} className="text-center font-mono text-[10px] text-d-mute">
                  {hourLabel(h)}
                </span>
              ))}
              <span className="text-right font-mono text-[10px] text-d-mute">day</span>
              {DAYS.map((d, di) => (
                <React.Fragment key={d}>
                  <span className={`self-center font-mono text-[11.5px] ${di === today ? "font-bold text-d-accent" : "text-d-mute"}`}>{d}</span>
                  {HEAT[di].map((val, hi) => {
                    const pct = val / CAPACITY;
                    const intensity = view === "Heat" ? val / max : Math.min(1, pct);
                    const hot = pct >= 0.9;
                    return (
                      <button
                        key={hi}
                        type="button"
                        onClick={() => setCell({ d: di, h: hi })}
                        title={`${d} ${hourLabel(HOURS[hi])}: ${val} people, ${Math.round(pct * 100)}%`}
                        className="desk-rise relative flex h-9 items-center justify-center rounded-[5px] font-mono text-[10px] transition-transform hover:z-[2] hover:scale-110"
                        style={{
                          background: view === "Capacity" && pct >= 1 ? "var(--d-late)" : `color-mix(in oklab, var(--d-accent) ${Math.round(8 + intensity * 86)}%, var(--d-sunk))`,
                          color: intensity > 0.55 ? "#fff" : "var(--d-mute)",
                          boxShadow: hot ? "inset 0 0 0 2px var(--d-warn)" : cell && cell.d === di && cell.h === hi ? "inset 0 0 0 2px var(--d-ink)" : undefined,
                          animationDelay: `${(di * 18 + hi) * 6}ms`,
                        }}
                      >
                        {view === "Capacity" ? `${Math.round(pct * 100)}` : val}
                        {fixed.has(`${di}-${hi}`) && <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-d-ok" />}
                      </button>
                    );
                  })}
                  <span className="self-center text-right font-mono text-[11px]">{HEAT[di].reduce((a, b) => a + b, 0).toLocaleString("en-IN")}</span>
                </React.Fragment>
              ))}
              <span />
              {HOURS.map((h, hi) => {
                const tot = HEAT.reduce((a, r) => a + r[hi], 0);
                return (
                  <span key={h} className="flex h-10 items-end justify-center">
                    <span className="w-2 rounded-t-[2px] bg-d-accent/70" style={{ height: `${(tot / (max * 7)) * 100}%` }} />
                  </span>
                );
              })}
              <span />
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-[11.5px] text-d-mute">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-16 rounded-full" style={{ background: "linear-gradient(90deg, color-mix(in oklab, var(--d-accent) 10%, var(--d-sunk)), var(--d-accent))" }} /> quiet to packed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-[3px]" style={{ boxShadow: "inset 0 0 0 2px var(--d-warn)" }} /> 90%+ of floor capacity
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-d-ok" /> fix applied
          </span>
        </div>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Friday, hour by hour" sub="Last Friday against the 4-week Friday average">
          <AreaChart labels={HOURS.map(hourLabel)} series={[{ name: "Average Friday", data: HEAT[today], tone: "neutral", dashed: true }, { name: "Last Friday", data: HEAT[today].map((x, i) => Math.round(x * (1 + ((i % 3) - 1) * 0.06))), tone: "accent" }]} height={170} />
        </Panel>
        <Panel title="Where people train at peak" sub="Monday 7 PM, by zone">
          <Donut center={String(HEAT[0][14])} sub="on floor" segments={zoneSplit(HEAT[0][14], 19).map((z, i) => ({ ...z, tone: (["accent", "late", "info", "warn", "ok"] as Tone[])[i] }))} />
        </Panel>
      </div>
      <Sheet
        open={!!cell}
        onOpenChange={(o) => !o && setCell(null)}
        eyebrow="Average over the last 4 weeks"
        title={cell ? `${DAYS[cell.d]} ${hourLabel(hour).replace("a", " AM").replace("p", " PM")}` : ""}
        sub={cell ? `${v} people on the floor · ${Math.round((v / CAPACITY) * 100)}% of capacity` : ""}
        footer={
          cell && (
            <>
              <Btn icon={MessageCircle} onClick={() => { setFixed((s) => new Set(s).add(key)); toast.success("Off-peak nudge sent", { description: `30 regulars who train at this hour get a free shake for coming at 9 PM` }); desk.log(`Off-peak offer sent for ${DAYS[cell.d]} ${hourLabel(hour)}`, "ok"); }}>
                Nudge regulars to another hour
              </Btn>
              <Btn variant="solid" icon={Users} onClick={() => { setFixed((s) => new Set(s).add(key)); toast.success("Extra coach rostered", { description: `${DAYS[cell.d]} ${hourLabel(hour)}: Kunal moves from the studio to the floor` }); desk.log(`Extra floor coach for ${DAYS[cell.d]} ${hourLabel(hour)}`); setCell(null); }}>
                Roster an extra coach
              </Btn>
            </>
          )
        }
      >
        {cell && (
          <div className="space-y-5">
            <Meter value={v} max={CAPACITY} tone={v / CAPACITY >= 0.9 ? "late" : v / CAPACITY >= 0.6 ? "warn" : "ok"} height={10} />
            <KV items={[{ k: "Coaches on floor", v: v > 100 ? "3 + head coach" : v > 50 ? "2" : "1" }, { k: "Classes running", v: hour === 19 || hour === 6 ? "HIIT (24)" : hour === 18 ? "Spin (20)" : hour === 8 ? "Zumba (28)" : "None" }, { k: "Wait for a rack", v: v > 120 ? "8–12 min" : v > 90 ? "3–5 min" : "None" }, { k: "Same hour last month", v: `${Math.round(v * 0.93)}` }]} />
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">By zone</p>
              <Bars height={140} data={zoneSplit(v, hour).map((z, i) => ({ ...z, label: z.label.split(" ")[0], tone: (["accent", "late", "info", "warn", "ok"] as Tone[])[i] }))} />
            </div>
            {v / CAPACITY < 0.3 && (
              <Btn variant="soft" onClick={() => { toast.success("Day-pass offer drafted", { description: "₹500 off for students and WFH members, 11 AM – 2 PM only" }); desk.log("Off-peak day-pass offer drafted"); }}>
                Draft an off-peak plan for this hour
              </Btn>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Classes & PT ---------------- */

function Classes() {
  const desk = useDesk();
  const [classes, setClasses] = React.useState(CLASSES);
  const [nudged, setNudged] = React.useState<Set<string>>(new Set());
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Class seats booked" value={`${classes.reduce((a, c) => a + c.booked, 0)} / ${classes.reduce((a, c) => a + c.cap, 0)}`} icon={CalendarCheck} />
        <Stat label="On waitlists" value={classes.reduce((a, c) => a + c.wait, 0)} hint="HIIT and Spin" icon={Flame} tone="warn" />
        <Stat label="PT sessions today" value="31" hint="6 coaches" icon={Dumbbell} tone="ok" />
      </div>
      <Panel title="Today's classes" sub="Add a batch to clear a waitlist">
        <ul className="divide-y divide-d-line">
          {classes.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 py-2.5">
              <span className="w-[72px] font-mono text-[12.5px]">{c.time}</span>
              <div className="min-w-[160px] flex-1">
                <p className="text-[14px] font-semibold">{c.name}</p>
                <p className="text-[12px] text-d-mute">Coach {c.coach}</p>
              </div>
              <div className="w-[160px]">
                <Meter value={c.booked} max={c.cap} tone={c.booked >= c.cap ? "late" : c.booked / c.cap < 0.5 ? "warn" : "ok"} />
                <p className="mt-1 font-mono text-[11px] text-d-mute">
                  {c.booked}/{c.cap}
                  {c.wait ? ` · ${c.wait} waiting` : ""}
                </p>
              </div>
              {c.wait > 0 ? (
                <Btn size="sm" variant="soft" onClick={() => { setClasses((cur) => cur.map((x) => (x.id === c.id ? { ...x, cap: x.cap + x.wait, wait: 0 } : x))); toast.success(`Extra batch for ${c.name}`, { description: `${c.wait} people moved off the waitlist and told on WhatsApp` }); desk.log(`${c.name} ${c.time}: waitlist cleared`, "ok"); }}>
                  Add batch
                </Btn>
              ) : c.booked / c.cap < 0.5 ? (
                <Btn size="sm" variant="ghost" onClick={() => toast.success(`${c.name} promoted`, { description: "Sent to 120 members who did it before" })}>
                  Promote
                </Btn>
              ) : (
                <Pill tone="ok">Healthy</Pill>
              )}
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="PT packages" sub="Talk renewal before the last session">
        <DataTable
          rows={PT}
          rowKey={(p) => p.client}
          columns={[
            { key: "c", label: "Client", render: (p) => <span className="font-medium">{p.client}</span> },
            { key: "t", label: "Coach", render: (p) => p.trainer },
            { key: "pk", label: "Package", render: (p) => <span className="text-d-mute">{p.pack}</span>, wide: true },
            { key: "l", label: "Left", align: "right", render: (p) => <span className="tnum font-mono" style={{ color: p.left <= 3 ? "var(--d-late)" : undefined }}>{p.left}</span>, sort: (p) => p.left },
            { key: "n", label: "Next", render: (p) => <span className="font-mono text-[12px]">{p.next}</span> },
            { key: "pay", label: "", render: (p) => (p.paid ? null : <Pill tone="warn">Unpaid</Pill>) },
            {
              key: "a",
              label: "",
              align: "right",
              render: (p) =>
                p.left <= 3 ? (
                  nudged.has(p.client) ? (
                    <Pill tone="info">Offer sent</Pill>
                  ) : (
                    <Btn size="sm" variant="soft" onClick={() => { setNudged((s) => new Set(s).add(p.client)); toast.success(`Renewal offer to ${p.client}`, { description: `${p.trainer} gets a note for the session` }); desk.log(`PT renewal offer: ${p.client}`); }}>
                      Renewal offer
                    </Btn>
                  )
                ) : null,
            },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Renewals ---------------- */

function Renewals() {
  const desk = useDesk();
  const [open, setOpen] = React.useState<Member | null>(null);
  const [done, setDone] = React.useState<Record<string, string>>({});
  const rows = [...MEMBERS].sort((a, b) => riskOf(b) - riskOf(a));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Plans ending, 10 days" value={MEMBERS.filter((m) => m.days <= 10).length} icon={CalendarCheck} tone="warn" />
        <Stat label="High drop-off risk" value={MEMBERS.filter((m) => riskOf(m) >= 60).length} hint="visits down 60%+" icon={TrendingDown} tone="late" />
        <Stat label="Renewal rate, 90 days" value="68%" delta="+3 pts" icon={IndianRupee} tone="ok" />
        <Stat label="Value at risk" value={inr(MEMBERS.filter((m) => riskOf(m) >= 60).reduce((a, m) => a + m.value, 0), { compact: true })} icon={Flame} />
      </div>
      <Panel title="Members to act on" sub="Risk combines falling visits and an ending plan. Click a member.">
        <DataTable
          rows={rows}
          rowKey={(m) => m.id}
          search={(m) => `${m.name} ${m.id}`}
          searchPlaceholder="Search member"
          onRow={setOpen}
          bulk={[{ label: "Send renewal link", run: (k) => { setDone((d) => ({ ...d, ...Object.fromEntries(k.map((x) => [x, "Link sent"])) })); toast.success(`${k.length} renewal links sent`); desk.log(`${k.length} renewal links sent`); } }]}
          columns={[
            { key: "name", label: "Member", render: (m) => <span className="font-medium">{m.name}</span>, sort: (m) => m.name },
            { key: "plan", label: "Plan", render: (m) => <span className="text-d-mute">{m.plan}</span>, wide: true },
            { key: "exp", label: "Ends", render: (m) => <span className="font-mono text-[12px]">{m.expires}</span>, sort: (m) => m.days },
            { key: "v", label: "Visits 4 wk", align: "right", render: (m) => <span className="tnum font-mono">{m.visits4w} <span className="text-d-mute">/ {m.visitsPrev}</span></span> },
            { key: "risk", label: "Risk", render: (m) => <div className="flex min-w-[100px] items-center gap-2"><Meter value={riskOf(m)} tone={riskOf(m) >= 60 ? "late" : riskOf(m) >= 30 ? "warn" : "ok"} /><span className="font-mono text-[11px]">{riskOf(m)}</span></div>, sort: (m) => riskOf(m) },
            { key: "st", label: "", render: (m) => (done[m.id] ? <Pill tone="info">{done[m.id]}</Pill> : null) },
          ]}
        />
      </Panel>
      <Panel title="Renewals due by week" sub="Members, next 6 weeks">
        <Bars height={170} data={[{ label: "This wk", value: 41, tone: "warn" }, { label: "Next", value: 58 }, { label: "Wk 3", value: 36 }, { label: "Wk 4", value: 112, tone: "late", note: "January joiners from last year" }, { label: "Wk 5", value: 74 }, { label: "Wk 6", value: 49 }]} />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.id} · ${open.plan}` : ""}
        title={open?.name ?? ""}
        sub={open ? `Plan ends ${open.expires} · ${inr(open.value)}` : ""}
        footer={
          open && (
            <>
              <Btn icon={MessageCircle} onClick={() => { setDone((d) => ({ ...d, [open.id]: "Nudged" })); toast.success(`'We miss you' sent to ${open.name}`, { description: "With a free PT session to restart" }); desk.log(`Nudge sent to ${open.name}`); }}>
                Send nudge
              </Btn>
              <Btn icon={PhoneCall} onClick={() => { setDone((d) => ({ ...d, [open.id]: "Coach call" })); toast.success(`Coach call booked`, { description: `Rohan calls ${open.name} today` }); desk.log(`Coach call booked for ${open.name}`); }}>
                Coach call
              </Btn>
              <Btn variant="solid" icon={IndianRupee} onClick={() => { setDone((d) => ({ ...d, [open.id]: "Renewed" })); toast.success(`${open.name} renewed`, { description: `${inr(open.value)} on UPI` }); desk.log(`${open.name} renewed, ${inr(open.value)}`, "ok"); setOpen(null); }}>
                Mark renewed
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-5">
            <KV items={[{ k: "Visits, last 4 weeks", v: open.visits4w }, { k: "Visits, 4 weeks before", v: open.visitsPrev }, { k: "Drop-off risk", v: <span style={{ color: riskOf(open) >= 60 ? "var(--d-late)" : undefined }}>{riskOf(open)} / 100</span> }, { k: "Phone", v: open.phone }]} />
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Weekly visits, last 8 weeks</p>
              <Bars height={110} showValues={false} data={Array.from({ length: 8 }, (_, i) => ({ label: `W${i + 1}`, value: Math.max(0, Math.round(i < 4 ? open.visitsPrev / 4 : open.visits4w / 4 - (i - 4) * 0.3)), tone: i < 4 ? "neutral" : "accent" }))} />
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Sales ---------------- */

function Sales() {
  const desk = useDesk();
  const [leads, setLeads] = React.useState(LEADS);
  const cols = [
    { id: "enquiry", label: "Enquiry", tone: "neutral" as Tone },
    { id: "trial", label: "Trial", tone: "info" as Tone },
    { id: "offer", label: "Offer sent", tone: "warn" as Tone },
    { id: "joined", label: "Joined", tone: "ok" as Tone },
  ];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Joined this month" value="64" delta="+12" icon={UserPlus} tone="ok" />
        <Stat label="Pipeline value" value={inr(leads.filter((l) => l.stage !== "joined").reduce((a, l) => a + l.value, 0), { compact: true })} icon={IndianRupee} />
        <Stat label="Trial to join" value="58%" hint="last 60 days" icon={CalendarCheck} />
      </div>
      <Panel title="Leads" sub="Drag a card as the lead moves">
        <Board
          columns={cols}
          items={leads}
          itemKey={(l) => l.id}
          getColumn={(l) => l.stage}
          minColumnWidth={200}
          onMove={(id, col) => {
            const l = leads.find((x) => x.id === id);
            setLeads((cur) => cur.map((x) => (x.id === id ? { ...x, stage: col as Lead["stage"] } : x)));
            if (col === "joined") toast.success(`${l?.name} joined`, { description: `${l?.want}, ${inr(l?.value ?? 0)}` });
            desk.log(`${l?.name} moved to ${col}`, col === "joined" ? "ok" : "info");
          }}
          renderCard={(l) => (
            <div>
              <p className="text-[13.5px] font-semibold">{l.name}</p>
              <p className="text-[12px] text-d-mute">{l.want}</p>
              <p className="mt-2 flex items-center justify-between">
                <Pill tone={l.source === "Referral" ? "ok" : l.source === "Instagram" ? "accent" : "neutral"}>{l.source}</Pill>
                <span className="tnum font-mono text-[12px]">{inr(l.value)}</span>
              </p>
            </div>
          )}
        />
      </Panel>
      <Panel title="Where members come from" sub="Joins in the last 90 days">
        <Donut center="186" sub="joined" segments={[{ label: "Walk-in", value: 64, tone: "accent" }, { label: "Instagram", value: 52, tone: "late" }, { label: "Referral", value: 44, tone: "ok" }, { label: "Google", value: 26, tone: "info" }]} />
      </Panel>
    </div>
  );
}
