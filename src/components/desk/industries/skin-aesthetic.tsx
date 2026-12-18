"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Boxes,
  CalendarClock,
  Camera,
  CheckCheck,
  Clock,
  IndianRupee,
  MessageCircle,
  Repeat,
  Send,
  Sparkles,
  Sun,
  Users,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut, HBars } from "../charts";
import { AgingBar, DataTable, Gantt, type GanttRow } from "../data";
import { AgentsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Twacha Skin Studio, Chandigarh. Fictional dermatology and
   aesthetics clinic, Sector 35 with a second room in Mohali.
   Dates are days from today (0 = today, negative = past).
   ============================================================ */

type Treatment = "Laser hair reduction" | "Q-switch pigmentation" | "Chemical peel" | "HydraFacial" | "PRP hair" | "Carbon laser facial";

const RULES: Record<Treatment, { gap: number; colour: string; settings: string; consumable: string }> = {
  "Laser hair reduction": { gap: 35, colour: "#be185d", settings: "Diode 810 nm · 12 J/cm² · 20 ms", consumable: "Cooling gel 60 ml" },
  "Q-switch pigmentation": { gap: 28, colour: "#7c3aed", settings: "Nd:YAG 1064 nm · 3 mm spot · 1.8 J", consumable: "Numbing cream 5 g" },
  "Chemical peel": { gap: 21, colour: "#d97706", settings: "Glycolic 35% → 50% · 3 min", consumable: "Peel solution 4 ml" },
  HydraFacial: { gap: 30, colour: "#0891b2", settings: "Hydra serum + LED", consumable: "HydraFacial tip set" },
  "PRP hair": { gap: 30, colour: "#b45309", settings: "Double spin · 8 ml · micro-needling", consumable: "PRP kit" },
  "Carbon laser facial": { gap: 21, colour: "#334155", settings: "Q-switch 1064 · carbon lotion", consumable: "Carbon lotion 3 ml" },
};

type Client = {
  id: string;
  name: string;
  phone: string;
  treatment: Treatment;
  area: string;
  total: number;
  /** day offsets of sessions already done */
  done: number[];
  /** booked next session, day offset */
  next?: number;
  price: number;
  paid: number;
  photos: number;
  improvement: number;
  by: string;
};

const seedClients: Client[] = [
  { id: "TW-1182", name: "Harleen Sandhu", phone: "98140 2xxxx", treatment: "Laser hair reduction", area: "Full legs + underarms", total: 6, done: [-150, -115, -80, -44], next: 0, price: 54000, paid: 54000, photos: 4, improvement: 68, by: "Dr. Simran" },
  { id: "TW-1190", name: "Aanchal Bedi", phone: "98720 4xxxx", treatment: "Q-switch pigmentation", area: "Melasma, both cheeks", total: 4, done: [-60, -31], next: 2, price: 24000, paid: 12000, photos: 3, improvement: 35, by: "Dr. Simran" },
  { id: "TW-1201", name: "Gurpreet Dhillon", phone: "99150 1xxxx", treatment: "PRP hair", area: "Crown thinning", total: 4, done: [-95, -64], price: 28000, paid: 28000, photos: 2, improvement: 22, by: "Dr. Arjun" },
  { id: "TW-1205", name: "Ishita Malhotra", phone: "98155 7xxxx", treatment: "Chemical peel", area: "Acne marks", total: 6, done: [-63, -42, -21], next: 0, price: 18000, paid: 18000, photos: 3, improvement: 40, by: "Navneet" },
  { id: "TW-1211", name: "Rohan Kapoor", phone: "97800 3xxxx", treatment: "Laser hair reduction", area: "Beard shaping", total: 6, done: [-40], next: 1, price: 21000, paid: 10500, photos: 1, improvement: 15, by: "Navneet" },
  { id: "TW-1214", name: "Mehak Arora", phone: "98880 6xxxx", treatment: "HydraFacial", area: "Pre-wedding glow", total: 3, done: [-29, -6], next: 4, price: 13500, paid: 13500, photos: 2, improvement: 50, by: "Navneet" },
  { id: "TW-1219", name: "Tanvi Grewal", phone: "99880 5xxxx", treatment: "Q-switch pigmentation", area: "Freckles", total: 4, done: [-88, -57, -27], next: 6, price: 22000, paid: 22000, photos: 3, improvement: 61, by: "Dr. Simran" },
  { id: "TW-1223", name: "Simranjeet Brar", phone: "98760 9xxxx", treatment: "Laser hair reduction", area: "Full face", total: 8, done: [-210, -176, -140, -104, -66], price: 32000, paid: 32000, photos: 5, improvement: 72, by: "Navneet" },
  { id: "TW-1227", name: "Kavya Sharma", phone: "70870 2xxxx", treatment: "Carbon laser facial", area: "Open pores", total: 5, done: [-24, -3], next: 18, price: 15000, paid: 9000, photos: 2, improvement: 25, by: "Navneet" },
  { id: "TW-1230", name: "Ritika Sood", phone: "98150 8xxxx", treatment: "Chemical peel", area: "Pigmentation, neck", total: 6, done: [-60, -35], price: 18000, paid: 18000, photos: 2, improvement: 20, by: "Navneet" },
  { id: "TW-1236", name: "Angad Chawla", phone: "99140 0xxxx", treatment: "PRP hair", area: "Temples", total: 4, done: [-33], next: 0, price: 28000, paid: 14000, photos: 1, improvement: 8, by: "Dr. Arjun" },
  { id: "TW-1241", name: "Nimrat Gill", phone: "98722 1xxxx", treatment: "Laser hair reduction", area: "Full arms", total: 6, done: [-120, -84, -47], next: 3, price: 30000, paid: 30000, photos: 3, improvement: 52, by: "Navneet" },
];

function statusOf(c: Client): { label: "Overdue" | "Due this week" | "Booked" | "Complete" | "Lapsing"; tone: Tone } {
  if (c.done.length >= c.total) return { label: "Complete", tone: "ok" };
  const last = c.done[c.done.length - 1] ?? 0;
  const due = last + RULES[c.treatment].gap;
  if (c.next !== undefined) return c.next <= 7 ? { label: "Due this week", tone: "accent" } : { label: "Booked", tone: "info" };
  if (due < -25) return { label: "Lapsing", tone: "late" };
  return { label: "Overdue", tone: "warn" };
}
const dayText = (d: number) => (d === 0 ? "Today" : d === 1 ? "Tomorrow" : d < 0 ? `${-d} days ago` : `in ${d} days`);

const seedOverdue = seedClients.filter((c) => ["Overdue", "Lapsing"].includes(statusOf(c).label));
const BAL = seedClients.reduce((a, c) => a + (c.price - c.paid), 0);

type Slot = { id: string; room: string; client: string; what: string; from: number; to: number; tone: Tone };
const slots: Slot[] = [
  { id: "s1", room: "Laser room", client: "Harleen Sandhu", what: "LHR session 5", from: 10, to: 11, tone: "accent" },
  { id: "s2", room: "Laser room", client: "Gagan Bajwa", what: "LHR consult + patch test", from: 11.25, to: 11.75, tone: "info" },
  { id: "s3", room: "Laser room", client: "Rohan Kapoor", what: "LHR beard, session 2", from: 12.5, to: 13, tone: "accent" },
  { id: "s4", room: "Laser room", client: "Jasleen Virk", what: "Q-switch tattoo removal", from: 15, to: 15.75, tone: "accent" },
  { id: "s5", room: "Procedure room", client: "Angad Chawla", what: "PRP hair, session 2", from: 10.5, to: 11.5, tone: "warn" },
  { id: "s6", room: "Procedure room", client: "Sukhmani Kaur", what: "Mole removal, RF", from: 12, to: 12.5, tone: "late" },
  { id: "s7", room: "Procedure room", client: "Dr. Simran OPD", what: "Acne and eczema OPD", from: 16, to: 19, tone: "neutral" },
  { id: "s8", room: "Facial room", client: "Ishita Malhotra", what: "Glycolic peel 4", from: 11, to: 11.75, tone: "warn" },
  { id: "s9", room: "Facial room", client: "Walk-in slot", what: "HydraFacial", from: 13, to: 14, tone: "info" },
  { id: "s10", room: "Facial room", client: "Prabhleen Oberoi", what: "Bridal HydraFacial", from: 17, to: 18, tone: "info" },
];

type Stock = { item: string; per: string; left: number; unit: string; weekUse: number; cost: number; supplier: string };
const stock: Stock[] = [
  { item: "HydraFacial tip set", per: "1 per facial", left: 6, unit: "sets", weekUse: 9, cost: 1450, supplier: "Glowtech Aesthetics, Delhi" },
  { item: "PRP kit (double spin)", per: "1 per session", left: 4, unit: "kits", weekUse: 5, cost: 1900, supplier: "Medimart Chandigarh" },
  { item: "Glycolic peel 50%", per: "4 ml", left: 120, unit: "ml", weekUse: 52, cost: 9, supplier: "Dermaco Supplies" },
  { item: "Numbing cream 30 g", per: "5 g", left: 8, unit: "tubes", weekUse: 5, cost: 640, supplier: "Medimart Chandigarh" },
  { item: "Cooling gel 5 L", per: "60 ml", left: 1.6, unit: "L", weekUse: 1.4, cost: 1800, supplier: "Glowtech Aesthetics" },
  { item: "Carbon lotion", per: "3 ml", left: 70, unit: "ml", weekUse: 15, cost: 22, supplier: "Dermaco Supplies" },
  { item: "Sunscreen SPF 50 (retail)", per: "sold", left: 34, unit: "tubes", weekUse: 21, cost: 380, supplier: "Distributor, Zirakpur" },
];

const team: TeamMember[] = [
  { name: "Dr. Simran Kaur Gill", role: "Founder, dermatologist", status: "Busy", load: 91, focus: "Q-switch cases and evening OPD", tasks: [{ title: "Review Aanchal's melasma photos", due: "12:00" }, { title: "OPD", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2015" },
  { name: "Dr. Arjun Mehra", role: "Trichologist, visiting", status: "On floor", load: 62, focus: "PRP hair, Tuesdays and Fridays", tasks: [{ title: "Angad's PRP", due: "10:30" }], week: [0, 1, 0, 0, 1, 0], since: "2022" },
  { name: "Navneet Kaur", role: "Senior laser technician", status: "On floor", load: 88, focus: "7 laser and peel sessions today", tasks: [{ title: "Patch test for Gagan", due: "11:15" }, { title: "Cooling gel indent", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Pooja Rana", role: "Front desk and counselling", status: "On floor", load: 79, focus: `${seedOverdue.length} clients haven't rebooked`, tasks: [{ title: "Call lapsing packages", due: "2:00" }, { title: "Bridal package quotes", due: "4:00" }], week: [1, 1, 1, 1, 1, 0], since: "2020" },
  { name: "Manpreet Singh", role: "Accounts, part time", status: "Off", load: 30, focus: "Balances and GST on Thursday", tasks: [{ title: "Balance reminders", due: "Thu" }], week: [0, 0, 1, 0, 1, 0], since: "2021" },
];

const agents: WorkforceAgent[] = [
  { name: "Rebooking Nudger", role: "Books the next session before the skin window closes", icon: Repeat, status: "Needs you", runsToday: 18, hoursSaved: 5, accuracy: 90, last: "8 min ago", skills: ["Package rules", "WhatsApp", "Calendar"], schedule: "Daily 11 AM and 6 PM", inbox: [{ title: "Offer Gurpreet a free scalp analysis to restart PRP?", detail: "Session 3 is 5 weeks late. Hair growth stalls if the gap goes past 8 weeks." }], log: ["Booked Nimrat's LHR session 4 for Friday", "Reminded Ritika: peel 3 is 2 weeks late", "3 clients confirmed via WhatsApp"] },
  { name: "Photo Keeper", role: "Files before/after photos with the same light and angle", icon: Camera, status: "Running", runsToday: 11, hoursSaved: 2.5, accuracy: 94, last: "25 min ago", skills: ["Photo match", "Consent", "Progress score"], schedule: "After every session", log: ["Harleen: session 4 photos matched to session 1, 68% fewer hairs", "Flagged blurry photo for Ishita, retake requested"] },
  { name: "Stock Watcher", role: "Tracks consumables per session and reorders", icon: Boxes, status: "Running", runsToday: 4, hoursSaved: 1.5, accuracy: 92, last: "1 h ago", skills: ["Per-session use", "Supplier rates"], schedule: "Daily 6 PM", log: ["HydraFacial tips at 6, under a week left", "PRP kits at 4, Dr. Arjun has 5 booked"] },
  { name: "Review Asker", role: "Asks happy clients for a Google review after visible results", icon: Sparkles, status: "Idle", runsToday: 2, hoursSaved: 1, accuracy: 88, last: "yesterday", skills: ["Progress score", "Google Business"], schedule: "After session 3+", log: ["Tanvi left a 5-star review", "Simranjeet asked, no reply yet"] },
];

/* ============================================================
   Config
   ============================================================ */

const baseConfig: DeskConfig = {
  slug: "skin-aesthetic",
  company: "Twacha Skin Studio",
  brand: "Twacha",
  city: "Chandigarh",
  state: "CH",
  icon: Sparkles,
  tagline: "Sector 35 clinic + Mohali room · 2 doctors, 3 technicians · 214 active packages",
  owner: { name: "Dr. Simran Kaur Gill", first: "Simran", initials: "SG", role: "Founder, dermatologist" },
  theme: {
    variant: "inbox",
    paper: "#fdf6f8",
    panel: "#ffffff",
    sunk: "#f8ebf0",
    ink: "#2b1520",
    mute: "#7a5d68",
    line: "#f0dbe3",
    accent: "#be185d",
    accentInk: "#ffffff",
    soft: "#fce7f0",
    ok: "#3f8a5a",
    warn: "#b7791f",
    late: "#b42335",
    info: "#6d5bd0",
    heading: "display",
    radius: 16,
  },
  brief: `${seedOverdue.length} package clients have gone past their next-session window and two are close to lapsing. HydraFacial tips run out before the weekend bridal rush, and ${inr(BAL, { compact: true })} in package balances is still to be collected.`,
  pulse: [
    { label: "Sessions today", value: "38", delta: "+5", trend: [28, 31, 33, 30, 35, 34, 38], module: "packages" },
    { label: "Active packages", value: "214", delta: "+9", trend: [188, 192, 197, 201, 205, 209, 214], tone: "info", module: "packages" },
    { label: "Rebooked on time", value: "71%", delta: "-4 pts", good: false, trend: [78, 77, 76, 75, 74, 72, 71], tone: "warn", module: "rebook" },
    { label: "Package sales, Dec", value: "₹14.2 L", delta: "+18%", trend: [6.1, 7.8, 9.2, 10.6, 11.9, 13.1, 14.2], tone: "ok", module: "rebook" },
    { label: "Balances due", value: inr(BAL, { compact: true }), delta: "+₹6k", good: false, trend: [28, 31, 33, 35, 38, 36, BAL / 1e3], tone: "late", module: "rebook" },
  ],
  decisions: [
    { id: "k1", kind: "Approve", from: "Rebooking Nudger", title: "Offer Gurpreet Dhillon a free scalp analysis to restart PRP", context: "PRP session 3 is 5 weeks late. He paid ₹28,000 in full and went quiet after a work transfer to Ludhiana.", recommendation: "Send the free analysis offer with a Saturday slot. Dr. Arjun can do it in 15 minutes.", impact: "Protects ₹14k of sessions", module: "packages", approveLabel: "Send offer" },
    { id: "k2", kind: "Money", from: "Stock Watcher", title: "Reorder 20 HydraFacial tip sets, ₹29,000", context: "6 left, 9 used last week, and 7 bridal HydraFacials are booked from Friday.", recommendation: "Order 20 from Glowtech, Delhi. Same price as last time, delivery Thursday.", impact: "₹29,000", module: "stock", approveLabel: "Place order" },
    { id: "k3", kind: "Risk", from: "Photo Keeper", title: "Aanchal Bedi's melasma looks darker in session 2 photos", context: "Progress score dropped from 41% to 35%. She mentioned a Goa trip and skipped sunscreen.", recommendation: "Hold session 3, start a 3-week tyrosinase cream and see her for a review first.", module: "packages", approveLabel: "Book review" },
    { id: "k4", kind: "Reply", from: "Mehak Arora", title: "\"Can I move my last HydraFacial to the morning of my wedding?\"", context: "Wedding is in 9 days. Same-day facials can cause redness for 4–6 hours.", recommendation: "Offer 2 days before the wedding at 11 AM, plus a free LED mask on the morning.", module: "packages", approveLabel: "Send reply" },
    { id: "k5", kind: "People", from: "Pooja Rana", title: "Train Jaspreet on HydraFacial so Navneet can take more laser", context: "Navneet has 7 sessions today and laser is the bottleneck on weekends.", recommendation: "Two shadow sessions this week, sign-off by Dr. Simran on Saturday.", module: "team", approveLabel: "Approve training" },
  ],
  agenda: [
    { at: 10, title: "Laser room opens", detail: "Harleen, LHR session 5", tone: "accent", module: "today" },
    { at: 10.5, title: "Dr. Arjun: PRP", detail: "Angad Chawla, session 2", tone: "info", module: "today" },
    { at: 12, title: "Melasma photo review", detail: "Aanchal's session 2 photos", tone: "warn", module: "packages" },
    { at: 14, title: "Rebooking calls", detail: `${seedOverdue.length} clients past their window`, count: seedOverdue.length, tone: "late", module: "rebook" },
    { at: 16, title: "Evening OPD", detail: "14 booked, acne and eczema", count: 14, tone: "neutral", module: "today" },
  ],
  activity: [
    { time: "11:20 AM", text: "Photo Keeper matched Harleen's session 4 photos: 68% fewer hairs", tone: "ok" },
    { time: "10:58 AM", text: "Mehak Arora asked to move her HydraFacial to her wedding day", tone: "info" },
    { time: "10:30 AM", text: "Stock Watcher: HydraFacial tips at 6 sets", tone: "warn" },
    { time: "10:05 AM", text: "Rohan Kapoor paid ₹5,250 by UPI towards his beard LHR", tone: "ok" },
    { time: "9:40 AM", text: "Rebooking Nudger: Gurpreet's PRP is 5 weeks late", tone: "late" },
  ],
  asks: [
    { q: "Who hasn't come back for their next session?", a: `${seedOverdue.length} clients are past their window:\n${seedOverdue.map((c) => `• ${c.name}, ${c.treatment} (${c.done.length} of ${c.total}), last visit ${-c.done[c.done.length - 1]} days ago`).join("\n")}\n\nGurpreet's PRP is the most urgent; hair growth stalls when the gap passes 8 weeks.`, sources: ["Package tracker", "Rebooking Nudger"] },
    { q: "How much is still to be collected on packages?", a: `${inr(BAL)} across ${seedClients.filter((c) => c.price > c.paid).length} clients. The largest is Angad Chawla (₹14,000 on PRP), then Aanchal Bedi (₹12,000 on Q-switch) and Rohan Kapoor (₹10,500). Angad is in today and Rohan tomorrow, so collect at the desk.`, sources: ["Packages", "Razorpay"] },
    { q: "Which treatment sells best this month?", a: "Laser hair reduction: ₹5.6 L of the ₹14.2 L in December, then HydraFacial at ₹3.1 L (bridal season) and Q-switch at ₹2.4 L. Peels are cheap but have the best rebooking, 84%.", sources: ["Sales register"] },
    { q: "Will we run out of anything this week?", a: "HydraFacial tips (6 left, 9 a week, 7 bridal bookings from Friday) and PRP kits (4 left, Dr. Arjun has 5 booked). Cooling gel lasts about a week. Stock Watcher has drafted both orders, ₹29,000 and ₹9,500.", sources: ["Consumables", "Bookings"] },
  ],
  run: {
    label: "Runs at 11 AM and 6 PM. You can also run it now.",
    title: "Rebooking Nudger",
    steps: [
      { text: "Read 214 active packages and their session gaps", result: `${seedOverdue.length} past window, 9 due this week` },
      { text: "Check open slots in the laser, procedure and facial rooms", result: "11 slots free before Sunday" },
      { text: "Match each client to a slot they've used before", result: "Evening slots for 3 working clients" },
      { text: "Draft WhatsApp reminders with their progress photo", result: `${seedOverdue.length} drafts ready` },
    ],
    outcome: "Sending the drafts now should rebook at least 3 of them this week, protecting about ₹34,000 of prepaid sessions and the results the clients paid for.",
    actions: ["Send reminders", "Book Gurpreet's scalp analysis", "Hold Aanchal's session 3"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function SkinAestheticDesk() {
  const [clients, setClients] = React.useState(seedClients);
  const late = clients.filter((c) => ["Overdue", "Lapsing"].includes(statusOf(c).label)).length;
  const config: DeskConfig = {
    ...baseConfig,
    signature: { title: "Session package tracker", sub: "Every prepaid package, session by session, against the gap the skin needs.", module: "packages", render: () => <Tracker clients={clients} setClients={setClients} compact /> },
    homeExtras: () => <HomeExtras />,
  };
  const modules: DeskModule[] = [
    { id: "packages", group: "Clients", label: "Package tracker", count: late, title: "Session package tracker", blurb: "Every package, every session, and who is drifting past their window", icon: Repeat, notes: ["Each row is a prepaid package. Filled dots are sessions done, the ringed dot is the next one, and the bar shows the gap since the last visit against what the treatment needs.", "Click a client for settings used, progress photos and balance."], render: () => <Tracker clients={clients} setClients={setClients} /> },
    { id: "today", group: "Clinic", label: "Today's rooms", title: "Today's rooms", blurb: "Laser, procedure and facial rooms through the day", icon: CalendarClock, render: () => <RoomsTab /> },
    { id: "rebook", group: "Money", label: "Rebooking & balances", count: late, title: "Rebooking & balances", blurb: "Clients to win back and package money still to collect", icon: IndianRupee, render: () => <RebookTab clients={clients} /> },
    { id: "stock", group: "Clinic", label: "Consumables", count: stock.filter((s) => s.left < s.weekUse).length, title: "Consumables", blurb: "What each session uses and what runs out first", icon: Boxes, render: () => <StockTab /> },
    { id: "team", group: "Team", label: "People", title: "People", blurb: "Doctors, technicians and front desk", icon: Users, render: () => <PeopleModule members={team} unit="sessions" /> },
    { id: "agents", group: "Team", label: "Agents", title: "Agents", blurb: "AI agents rebooking clients, filing photos and watching stock", icon: Zap, render: () => <AgentsModule agents={agents} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: session package tracker ---------------- */

function Tracker({ clients, setClients, compact }: { clients: Client[]; setClients: React.Dispatch<React.SetStateAction<Client[]>>; compact?: boolean }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [view, setView] = React.useState<"All" | "Needs a nudge" | "This week" | Treatment>("All");
  const c = clients.find((x) => x.id === open) ?? null;
  const order = { Lapsing: 0, Overdue: 1, "Due this week": 2, Booked: 3, Complete: 4 };
  const shown = clients
    .filter((x) => (view === "All" ? true : view === "Needs a nudge" ? ["Overdue", "Lapsing"].includes(statusOf(x).label) : view === "This week" ? statusOf(x).label === "Due this week" : x.treatment === view))
    .sort((a, b) => order[statusOf(a).label] - order[statusOf(b).label])
    .slice(0, compact ? 7 : undefined);
  const patch = (id: string, p: Partial<Client>) => setClients((cur) => cur.map((x) => (x.id === id ? { ...x, ...p } : x)));

  return (
    <div className="space-y-4">
      {!compact && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Active packages" value="214" delta="+9" icon={Repeat} />
          <Stat label="Sessions due this week" value={clients.filter((x) => statusOf(x).label === "Due this week").length + 31} icon={CalendarClock} tone="accent" />
          <Stat label="Past their window" value={clients.filter((x) => ["Overdue", "Lapsing"].includes(statusOf(x).label)).length} hint="results suffer after the gap" icon={AlertTriangle} tone="late" />
          <Stat label="Average visible improvement" value="44%" delta="+3 pts" hint="from matched photos" icon={Camera} tone="ok" />
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented size="sm" options={(compact ? ["All", "Needs a nudge", "This week"] : ["All", "Needs a nudge", "This week", "Laser hair reduction", "Q-switch pigmentation", "Chemical peel", "PRP hair"]) as ("All" | "Needs a nudge" | "This week" | Treatment)[]} value={view} onChange={setView} />
        {compact && (
          <Btn size="sm" variant="ghost" onClick={() => desk.goTab("packages")}>
            All 214 packages
          </Btn>
        )}
      </div>
      <ul className="space-y-2">
        {shown.map((x) => {
          const st = statusOf(x);
          const rule = RULES[x.treatment];
          const last = x.done[x.done.length - 1] ?? 0;
          const since = -last;
          return (
            <li key={x.id}>
              <button type="button" onClick={() => setOpen(x.id)} className="desk-rise grid w-full grid-cols-1 items-center gap-3 rounded-[14px] border border-d-line bg-d-panel p-3 text-left transition-colors hover:border-d-accent sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1.4fr)_minmax(0,1fr)_auto]">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="h-9 w-1.5 shrink-0 rounded-full" style={{ background: rule.colour }} />
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold">{x.name}</p>
                    <p className="truncate text-[11.5px] text-d-mute">
                      {x.treatment} · {x.area}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: x.total }, (_, i) => {
                    const done = i < x.done.length;
                    const next = i === x.done.length;
                    return (
                      <span
                        key={i}
                        className="flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-semibold"
                        style={{
                          background: done ? rule.colour : "var(--d-panel)",
                          borderColor: done || next ? rule.colour : "var(--d-line)",
                          color: done ? "#fff" : next ? rule.colour : "var(--d-mute)",
                          boxShadow: next ? `0 0 0 3px color-mix(in oklab, ${rule.colour} 18%, transparent)` : undefined,
                        }}
                      >
                        {i + 1}
                      </span>
                    );
                  })}
                </div>
                <div>
                  <div className="flex items-baseline justify-between text-[11px] text-d-mute">
                    <span>{since}d since last</span>
                    <span>gap {rule.gap}d</span>
                  </div>
                  <div className="relative mt-1 h-1.5 rounded-full bg-d-sunk">
                    <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${Math.min(100, (since / (rule.gap * 1.6)) * 100)}%`, background: since > rule.gap ? "var(--d-late)" : "var(--d-ok)" }} />
                    <span className="absolute -top-0.5 h-2.5 w-[2px] bg-d-ink" style={{ left: `${100 / 1.6}%` }} />
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:justify-end">
                  <Pill tone={st.tone}>{st.label}</Pill>
                  {x.next !== undefined && <span className="font-mono text-[11px] text-d-mute">{dayText(x.next)}</span>}
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      <Sheet
        open={!!c}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={c ? `${c.id} · ${c.treatment}` : ""}
        title={c?.name ?? ""}
        sub={c ? `${c.area} · session ${Math.min(c.done.length + 1, c.total)} of ${c.total} · ${c.by}` : ""}
        footer={
          c && (
            <>
              {c.next === undefined && c.done.length < c.total && (
                <Btn
                  icon={MessageCircle}
                  onClick={() => {
                    patch(c.id, { next: 2 });
                    toast.success(`${c.name} rebooked`, { description: `Session ${c.done.length + 1} on ${dayText(2).toLowerCase()} at 6 PM, confirmed on WhatsApp.` });
                    desk.log(`${c.name} rebooked for session ${c.done.length + 1}`, "ok");
                  }}
                >
                  Rebook in 2 days
                </Btn>
              )}
              {c.next === 0 && (
                <Btn
                  variant="solid"
                  icon={CheckCheck}
                  onClick={() => {
                    patch(c.id, { done: [...c.done, 0], next: c.done.length + 1 < c.total ? RULES[c.treatment].gap : undefined, photos: c.photos + 1 });
                    toast.success(`Session ${c.done.length + 1} done`, { description: `Next one auto-booked ${RULES[c.treatment].gap} days out.` });
                    desk.log(`${c.name}: session ${c.done.length + 1} of ${c.total} done`, "ok");
                  }}
                >
                  Mark today&apos;s session done
                </Btn>
              )}
              {c.price > c.paid && (
                <Btn
                  onClick={() => {
                    patch(c.id, { paid: c.price });
                    toast.success(`${inr(c.price - c.paid)} collected`, { description: "UPI link paid. Receipt sent." });
                    desk.log(`${c.name} cleared ${inr(c.price - c.paid)} balance`, "ok");
                  }}
                >
                  Collect {inr(c.price - c.paid)}
                </Btn>
              )}
            </>
          )
        }
      >
        {c && (
          <div className="space-y-5">
            <KV items={[{ k: "Package", v: inr(c.price) }, { k: "Paid", v: c.paid >= c.price ? <span className="text-d-ok">In full</span> : `${inr(c.paid)}, ${inr(c.price - c.paid)} due` }, { k: "Settings", v: RULES[c.treatment].settings }, { k: "Next", v: c.next !== undefined ? dayText(c.next) : "Not booked" }]} />
            <div>
              <p className="mb-2 flex items-center justify-between text-[12px] font-medium text-d-mute">
                <span>Before and after</span> <span>{c.improvement}% visible improvement</span>
              </p>
              <div className="grid grid-cols-4 gap-2">
                {Array.from({ length: Math.max(c.photos, 1) }, (_, i) => (
                  <div key={i} className="flex aspect-[3/4] flex-col justify-end rounded-[10px] p-1.5 text-[10px] font-medium text-white" style={{ background: `linear-gradient(160deg, color-mix(in oklab, ${RULES[c.treatment].colour} ${60 - i * 9}%, #f5d0c5), #c99a86)` }}>
                    S{i + 1}
                  </div>
                ))}
              </div>
              <Meter value={c.improvement} tone="ok" className="mt-2" />
            </div>
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Sessions</p>
              <ul className="space-y-1.5 text-[13px]">
                {c.done.map((d, i) => (
                  <li key={i} className="flex justify-between rounded-[10px] border border-d-line px-3 py-2">
                    <span>Session {i + 1}</span>
                    <span className="font-mono text-[11.5px] text-d-mute">{dayText(d)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Btn
              size="sm"
              icon={Camera}
              onClick={() => {
                patch(c.id, { photos: c.photos + 1 });
                toast("Photo added", { description: "Photo Keeper matched light and angle to session 1." });
              }}
            >
              Add progress photo
            </Btn>
          </div>
        )}
      </Sheet>
    </div>
  );
}

function HomeExtras() {
  const desk = useDesk();
  const inRoom = useDrift(3, 0.4, 3000);
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel icon={Clock} title="Right now" sub={`${Math.round(inRoom)} clients in rooms, 2 waiting`} live>
        <ul className="space-y-2 text-[13px]">
          {slots.slice(0, 4).map((s) => (
            <li key={s.id} className="flex items-center justify-between rounded-[12px] border border-d-line px-3 py-2">
              <span>
                <b>{s.client}</b> <span className="text-d-mute">· {s.what}</span>
              </span>
              <Pill tone={s.tone}>{s.room.replace(" room", "")}</Pill>
            </li>
          ))}
        </ul>
        <Btn size="sm" variant="ghost" className="mt-2" onClick={() => desk.goTab("today")}>
          Full day
        </Btn>
      </Panel>
      <Panel title="Package sales by treatment" sub="December so far, ₹14.2 L">
        <Donut center="₹14.2 L" sub="December" segments={[{ label: "Laser hair reduction", value: 5.6, tone: "accent" }, { label: "HydraFacial", value: 3.1, tone: "info" }, { label: "Q-switch", value: 2.4, tone: "late" }, { label: "PRP hair", value: 1.7, tone: "warn" }, { label: "Peels + others", value: 1.4, tone: "neutral" }]} />
      </Panel>
    </div>
  );
}

/* ---------------- Today's rooms ---------------- */

function RoomsTab() {
  const desk = useDesk();
  const [arrived, setArrived] = React.useState<Set<string>>(new Set(["s1"]));
  const rooms = ["Laser room", "Procedure room", "Facial room"];
  const rows: GanttRow[] = rooms.map((r) => ({ id: r, title: r, sub: `${slots.filter((s) => s.room === r).length} bookings`, bars: slots.filter((s) => s.room === r).map((s) => ({ from: s.from - 10, to: s.to - 10, tone: s.tone, label: s.client.split(" ")[0] })) }));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Bookings today" value={slots.length + 28} hint="incl. 14 OPD" icon={CalendarClock} />
        <Stat label="Laser room use" value="74%" delta="+6%" icon={Zap} tone="accent" />
        <Stat label="No-shows this week" value="3" hint="all reminded the day before" icon={AlertTriangle} tone="warn" />
        <Stat label="Average wait" value="9 min" icon={Clock} tone="ok" />
      </div>
      <Panel live title="Rooms through the day" sub="10 AM to 8 PM">
        <Gantt rows={rows} days={10} labelWidth={160} ticks={[0, 2, 4, 6, 8].map((h) => ({ at: h, label: `${((h + 10 - 1) % 12) + 1} ${h + 10 >= 12 ? "PM" : "AM"}` }))} today={{ at: 1.4, label: "Now" }} onRow={(r) => toast(r.title, { description: slots.filter((s) => s.room === r.id).map((s) => `${s.client}: ${s.what}`).join(" · ") })} />
      </Panel>
      <Panel title="Arrivals" sub="Mark a client in; the technician gets a ping">
        <DataTable
          rows={slots.filter((s) => !s.client.includes("OPD"))}
          rowKey={(s) => s.id}
          dense
          columns={[
            { key: "t", label: "Time", render: (s) => <span className="font-mono text-[12px]">{`${((Math.floor(s.from) - 1) % 12) + 1}:${String(Math.round((s.from % 1) * 60)).padStart(2, "0")}`}</span>, sort: (s) => s.from },
            { key: "c", label: "Client", render: (s) => <span className="font-medium">{s.client}</span> },
            { key: "w", label: "Treatment", render: (s) => <span className="text-d-mute">{s.what}</span>, wide: true },
            { key: "r", label: "Room", render: (s) => s.room },
            {
              key: "a",
              label: "",
              align: "right",
              render: (s) =>
                arrived.has(s.id) ? (
                  <Pill tone="ok">In</Pill>
                ) : (
                  <Btn
                    size="sm"
                    variant="soft"
                    onClick={(e) => {
                      e.stopPropagation();
                      setArrived((cur) => new Set(cur).add(s.id));
                      toast.success(`${s.client} has arrived`, { description: `${s.room} notified.` });
                      desk.log(`${s.client} arrived for ${s.what}`);
                    }}
                  >
                    Mark arrived
                  </Btn>
                ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Rebooking & balances ---------------- */

function RebookTab({ clients }: { clients: Client[] }) {
  const desk = useDesk();
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  const nudge = clients.filter((c) => ["Overdue", "Lapsing"].includes(statusOf(c).label));
  const due = clients.filter((c) => c.price > c.paid);
  const bal = due.reduce((a, c) => a + c.price - c.paid, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Rebooked on time" value="71%" delta="-4 pts" deltaGood={false} icon={Repeat} tone="warn" trend={[78, 77, 76, 75, 74, 72, 71]} />
        <Stat label="Clients to win back" value={nudge.length} icon={AlertTriangle} tone="late" />
        <Stat label="Balances due" value={inr(bal, { compact: true })} hint={`${due.length} clients`} icon={IndianRupee} />
        <Stat label="Package sales, Dec" value="₹14.2 L" delta="+18%" icon={Sun} tone="ok" />
      </div>
      <Panel title="Past their window" sub="Send a reminder with their own progress photo">
        <ul className="divide-y divide-d-line">
          {nudge.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold">{c.name}</p>
                <p className="text-[12px] text-d-mute">
                  {c.treatment} · {c.done.length} of {c.total} done · last visit {-c.done[c.done.length - 1]} days ago
                </p>
              </div>
              <Pill tone={statusOf(c).tone}>{statusOf(c).label}</Pill>
              {sent.has(c.id) ? (
                <Pill tone="info">Reminder sent</Pill>
              ) : (
                <Btn
                  size="sm"
                  variant="solid"
                  icon={Send}
                  onClick={() => {
                    setSent((s) => new Set(s).add(c.id));
                    toast.success(`Reminder sent to ${c.name}`, { description: `"Your ${c.treatment.toLowerCase()} results are ${c.improvement}% there. Shall we book session ${c.done.length + 1}?"` });
                    desk.log(`Rebooking reminder sent to ${c.name}`);
                  }}
                >
                  Send reminder
                </Btn>
              )}
            </li>
          ))}
        </ul>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Balances by age" sub="Part-paid packages">
          <AgingBar buckets={[{ label: "Under 30 days", value: 10500 + 14000, tone: "ok" }, { label: "30–60 days", value: 12000 + 6000, tone: "warn" }, { label: "Over 60 days", value: Math.max(0, bal - 42500), tone: "late" }]} format={(v) => inr(v, { compact: true })} />
          <ul className="mt-4 space-y-1.5 text-[13px]">
            {due.map((c) => (
              <li key={c.id} className="flex justify-between">
                <span>{c.name}</span>
                <span className="tnum font-mono">{inr(c.price - c.paid)}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Rebooking rate by treatment" sub="Last 90 days">
          <HBars format={(v) => `${v}%`} max={100} data={[{ label: "Chemical peel", value: 84, tone: "ok" }, { label: "Laser hair reduction", value: 76 }, { label: "HydraFacial", value: 72 }, { label: "Q-switch pigmentation", value: 64, tone: "warn" }, { label: "PRP hair", value: 52, tone: "late" }]} />
        </Panel>
      </div>
      <Panel title="Package sales by month" sub="₹ lakh">
        <Bars height={170} format={(v) => `₹${v}L`} data={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m, i) => ({ label: m, value: [8.2, 8.9, 9.6, 12.4, 13.1, 14.2][i], tone: i === 5 ? "accent" : "neutral" }))} />
      </Panel>
    </div>
  );
}

/* ---------------- Consumables ---------------- */

function StockTab() {
  const desk = useDesk();
  const [ordered, setOrdered] = React.useState<Set<string>>(new Set());
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Runs out within a week" value={stock.filter((s) => s.left < s.weekUse).length} icon={AlertTriangle} tone="late" />
        <Stat label="Consumables, Dec" value="₹1.12 L" hint="7.9% of package sales" icon={Boxes} />
        <Stat label="Cost per LHR session" value="₹186" delta="-₹12" icon={Zap} tone="ok" />
        <Stat label="Retail sunscreen sold" value="21 this week" icon={Sun} tone="info" />
      </div>
      <Panel title="Consumables" sub="Stock against last week's use">
        <DataTable
          rows={stock}
          rowKey={(s) => s.item}
          columns={[
            { key: "i", label: "Item", render: (s) => <span className="font-medium">{s.item}</span>, sort: (s) => s.item },
            { key: "p", label: "Per session", render: (s) => <span className="text-d-mute">{s.per}</span>, wide: true },
            { key: "l", label: "Left", align: "right", render: (s) => <span className="tnum font-mono">{s.left} {s.unit}</span> },
            { key: "c", label: "Cover", render: (s) => <div className="flex min-w-[110px] items-center gap-2"><Meter value={Math.min(s.left, s.weekUse * 2)} max={s.weekUse * 2} tone={s.left < s.weekUse ? "late" : "ok"} /><span className="font-mono text-[11px] text-d-mute">{(s.left / s.weekUse).toFixed(1)} wk</span></div>, sort: (s) => s.left / s.weekUse },
            {
              key: "a",
              label: "",
              align: "right",
              render: (s) =>
                ordered.has(s.item) ? (
                  <Pill tone="info">Ordered</Pill>
                ) : s.left < s.weekUse * 1.2 ? (
                  <Btn
                    size="sm"
                    variant="soft"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOrdered((o) => new Set(o).add(s.item));
                      toast.success(`Ordered ${s.item}`, { description: `${s.supplier} · delivery in 2 days` });
                      desk.log(`Order placed: ${s.item}`);
                    }}
                  >
                    Order
                  </Btn>
                ) : (
                  <Pill tone="ok">OK</Pill>
                ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}
