"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  CalendarHeart,
  Check,
  Crown,
  IndianRupee,
  MessageCircle,
  Palette,
  Plus,
  Ruler,
  Scissors,
  Send,
  Shirt,
  Sparkles,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { HBars } from "../charts";
import { AgingBar, Checklist, DataTable, Gantt, type GanttRow } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inputClass, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Rangrez Atelier, Lucknow. Fictional couture boutique:
   chikankari and zardozi bridal and occasion wear, made to measure.
   Today is 18 Dec; wedding season runs through February.
   ============================================================ */

const STATIONS = ["Measured", "Fabric & dye", "Karigar", "1st trial", "Alterations", "Final trial", "Ready"] as const;
/** typical days each station takes */
const STATION_DAYS = [0, 5, 14, 2, 4, 2, 0];

type Alt = { id: string; text: string; done: boolean };
type Order = {
  id: string;
  client: string;
  phone: string;
  occasion: string;
  event: string;
  daysLeft: number;
  garment: string;
  karigar: string;
  station: number;
  /** days of work left at the current station, if known */
  left?: number;
  price: number;
  paid: number;
  swatch: string;
  trial?: string;
  size: { k: string; v: string }[];
  alts: Alt[];
  note: string;
};

const sw = {
  mint: "radial-gradient(circle at 30% 30%,#ffffff 0 1.5px,transparent 2px) 0 0/7px 7px,#a9d8c4",
  ivory: "repeating-linear-gradient(45deg,#efe6d2 0 3px,#fbf6ea 3px 7px)",
  ruby: "radial-gradient(circle,#d4af37 0 1.4px,transparent 1.8px) 0 0/8px 8px,#8c1238",
  pista: "repeating-linear-gradient(90deg,#c7d9a3 0 2px,#e4eecd 2px 5px)",
  blush: "radial-gradient(circle,#ffffff 0 1.2px,transparent 1.6px) 0 0/6px 6px,#e7b3bd",
  gold: "repeating-linear-gradient(135deg,#d4af37 0 2px,#f1dc9a 2px 6px)",
  navy: "radial-gradient(circle,#d4af37 0 1.2px,transparent 1.6px) 0 0/9px 9px,#1e2a4a",
  peach: "repeating-linear-gradient(0deg,#f6c7a4 0 3px,#fbe3d0 3px 6px)",
};

const sizes = (b: number, w: number, h: number, l: number, s: number, sh: number) => [
  { k: "Bust", v: `${b}"` },
  { k: "Waist", v: `${w}"` },
  { k: "Hip", v: `${h}"` },
  { k: "Length", v: `${l}"` },
  { k: "Sleeve", v: `${s}"` },
  { k: "Shoulder", v: `${sh}"` },
];
const a = (id: string, text: string, done = false): Alt => ({ id, text, done });

const seedOrders: Order[] = [
  { id: "RA-418", client: "Ritika Srivastava", phone: "98390 11724", occasion: "Engagement", event: "21 Dec", daysLeft: 3, garment: "Ivory chikankari anarkali, mukaish", karigar: "Shamim Bano", station: 5, left: 0, price: 48000, paid: 30000, swatch: sw.ivory, trial: "Today 5:00", size: sizes(34, 28, 38, 54, 22, 14.5), alts: [a("1", "Take in waist 0.5\"", true), a("2", "Lift hem 1\" for heels", true), a("3", "Dupatta edge, add gota")], note: "Final trial today. Mother wants a heavier dupatta border; gota piece ready." },
  { id: "RA-421", client: "Mehak Kapoor", phone: "99190 34852", occasion: "Sangeet", event: "28 Dec", daysLeft: 10, garment: "Blush sharara set, sequin chikan", karigar: "Shamim Bano", station: 4, price: 36500, paid: 18000, swatch: sw.blush, trial: "Sat 2:00", size: sizes(33, 27, 37, 42, 10, 14), alts: [a("1", "Kurti side slits up 2\"", true), a("2", "Sharara flare, add 1 panel"), a("3", "Sleeve to elbow")], note: "Loves the flare; wants to dance in it. Sleeve shortened from 3/4 to elbow." },
  { id: "RA-409", client: "Zoya Naqvi", phone: "94150 72093", occasion: "Walima", event: "5 Jan", daysLeft: 18, garment: "Ruby zardozi gharara", karigar: "Ustad Rafiq", station: 2, left: 6, price: 1.24e5, paid: 62000, swatch: sw.ruby, size: sizes(35, 29, 39, 44, 21, 15), alts: [], note: "Zardozi on kurti and dupatta border. Rafiq bhai says 6 more days on the frame; buffer is tight." },
  { id: "RA-425", client: "Aaliya Siddiqui", phone: "98380 66217", occasion: "Nikah", event: "12 Jan", daysLeft: 25, garment: "Pista chikan lehenga, kamdani", karigar: "Shamim Bano", station: 3, price: 92000, paid: 46000, swatch: sw.pista, trial: "Fri 4:00", size: sizes(32, 26, 36, 42, 20, 13.5), alts: [a("1", "Check blouse back depth")], note: "First trial Friday with her sister. Kamdani work 70% done." },
  { id: "RA-412", client: "Shruti Awasthi", phone: "97920 40188", occasion: "Wedding", event: "24 Jan", daysLeft: 37, garment: "Gold tissue lehenga, zardozi", karigar: "Ustad Rafiq", station: 1, price: 1.85e5, paid: 75000, swatch: sw.gold, size: sizes(34, 28, 39, 43, 21, 14.5), alts: [], note: "Fabric from Banaras arrived; dye match for the dupatta at Ram Babu's tomorrow." },
  { id: "RA-414", client: "Rohan Mehrotra", phone: "90058 21437", occasion: "Wedding (groom)", event: "24 Jan", daysLeft: 37, garment: "Navy zardozi sherwani + safa", karigar: "Master Jameel", station: 2, price: 78000, paid: 40000, swatch: sw.navy, size: sizes(40, 34, 40, 42, 25, 18), alts: [], note: "Matches Shruti's lehenga gold. Safa in the same tissue." },
  { id: "RA-430", client: "Fatima Zaidi", phone: "94541 98066", occasion: "Mehendi", event: "20 Jan", daysLeft: 33, garment: "Peach kurta set, chikan", karigar: "Shamim Bano", station: 0, price: 18500, paid: 8000, swatch: sw.peach, size: sizes(36, 31, 40, 46, 20, 15), alts: [], note: "Measured yesterday. Wants it lighter; suggested georgette instead of cotton." },
  { id: "RA-403", client: "Ananya Tandon", phone: "98391 50672", occasion: "Reception", event: "10 Feb", daysLeft: 54, garment: "Mint chikan saree + blouse", karigar: "Shamim Bano", station: 6, price: 42000, paid: 42000, swatch: sw.mint, size: sizes(33, 27, 37, 0, 9, 14), alts: [a("1", "Blouse fall and pico", true)], note: "Ready early; client asked us to hold it in the steam cupboard till January." },
];

function remainingDays(o: Order) {
  const here = o.left ?? Math.ceil(STATION_DAYS[o.station] / 2);
  return here + STATION_DAYS.slice(o.station + 1).reduce((x, y) => x + y, 0);
}
function slack(o: Order) {
  return o.daysLeft - remainingDays(o);
}
function slackTone(o: Order): Tone {
  if (o.station === 6) return "ok";
  const s = slack(o);
  return s < 5 ? "late" : s < 8 ? "warn" : "ok";
}

type Karigar = { name: string; craft: string; area: string; pieces: number; due: string; week: number; owed: number; load: number };
const karigars: Karigar[] = [
  { name: "Ustad Rafiq", craft: "Zardozi, 4 helpers", area: "Chowk", pieces: 5, due: "Zoya's gharara, 27 Dec", week: 28400, owed: 21000, load: 96 },
  { name: "Shamim Bano", craft: "Chikankari, group of 7", area: "Thakurganj", pieces: 11, due: "Aaliya's kamdani, 26 Dec", week: 19600, owed: 12600, load: 84 },
  { name: "Master Jameel", craft: "Cutting and tailoring", area: "In-house", pieces: 9, due: "Rohan's sherwani, 3 Jan", week: 14000, owed: 0, load: 78 },
  { name: "Ram Babu", craft: "Dyeing and shade matching", area: "Aminabad", pieces: 6, due: "Shruti's dupatta, 19 Dec", week: 4800, owed: 4800, load: 52 },
  { name: "Nusrat Jahan", craft: "Mukaish and finishing", area: "Daliganj", pieces: 4, due: "Ritika's gota, today", week: 6200, owed: 3100, load: 70 },
];

const team: TeamMember[] = [
  { name: "Nazia Rizvi", role: "Founder & designer", status: "Busy", load: 90, focus: "Ritika's final trial at 5 and Shruti's dupatta shade", tasks: [{ title: "Final trial, Ritika", due: "5:00" }, { title: "Approve Ram Babu's shade card", due: "tomorrow" }, { title: "Instagram reel, Ananya's saree", due: "Sat" }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Master Jameel", role: "Head tailor", status: "On floor", load: 78, focus: "Mehak's sharara panel and Rohan's sherwani cutting", tasks: [{ title: "Add flare panel, RA-421", due: "today" }, { title: "Cut sherwani, RA-414", due: "Sat" }], week: [1, 1, 1, 1, 1, 1], since: "2013" },
  { name: "Sana Fatima", role: "Client manager", status: "On floor", load: 74, focus: "Trial bookings and balance reminders", tasks: [{ title: "Confirm Aaliya's Friday trial", due: "12:00", done: true }, { title: "Send 4 balance links", due: "4:00" }], week: [1, 1, 1, 1, 0, 1], since: "2020" },
  { name: "Imran Ali", role: "Runner, karigar pickups", status: "In field", load: 66, focus: "Collecting gota from Nusrat, dropping fabric at Ram Babu", tasks: [{ title: "Daliganj pickup", due: "2:00" }, { title: "Aminabad drop", due: "3:30" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
  { name: "Pooja Verma", role: "Assistant designer", status: "Busy", load: 70, focus: "Sketches for 3 new enquiries from Instagram", tasks: [{ title: "Sketch for Fatima, georgette", due: "today" }, { title: "Mood board, Feb brides", due: "Mon" }], week: [1, 1, 1, 1, 1, 0], since: "2022" },
];

const agents: WorkforceAgent[] = [
  { name: "Trial Keeper", role: "Books trials, reminds clients and logs every alteration", icon: Ruler, status: "Running", runsToday: 11, hoursSaved: 3.5, accuracy: 94, last: "8 min ago", skills: ["Calendar", "WhatsApp", "Hindi + Urdu + English"], schedule: "9 AM and 6 PM", log: ["Reminded Ritika: final trial 5 PM, bring heels", "Booked Aaliya for Friday 4 PM", "Logged 2 alterations for Mehak"] },
  { name: "Bride Clock", role: "Works back from every event date and warns when buffer runs out", icon: CalendarHeart, status: "Needs you", runsToday: 4, hoursSaved: 2, accuracy: 91, last: "30 min ago", skills: ["Event dates", "Karigar pace", "Station times"], schedule: "Twice a day", inbox: [{ title: "Zoya's gharara has 4 days of buffer", detail: "Rafiq bhai has 5 pieces. Moving Shruti's border to after 28 Dec frees him for Zoya." }], log: ["Zoya: 4 days buffer, flagged", "Ritika: on track for 21 Dec", "Ananya: ready 54 days early"] },
  { name: "Karigar Ledger", role: "Tracks pieces out with karigars and what we owe them", icon: Scissors, status: "Needs you", runsToday: 3, hoursSaved: 2.5, accuracy: 93, last: "1 h ago", skills: ["Piece rates", "UPI", "Photos of work"], schedule: "Saturdays + on pickup", inbox: [{ title: "₹41,500 owed to 4 karigars", detail: "Saturday payout. Rafiq bhai asked for ₹10,000 early for his helpers." }], log: ["Logged 6 pieces back from Shamim's group", "Rafiq photo: dupatta border 60% done", "Ram Babu shade card shared"] },
  { name: "Look Book", role: "Turns finished pieces into Instagram posts and enquiry replies", icon: Sparkles, status: "Idle", runsToday: 2, hoursSaved: 1.5, accuracy: 87, last: "3 h ago", skills: ["Instagram", "Captions", "Enquiry replies"], schedule: "On every ready piece", log: ["Drafted reel for Ananya's mint saree", "Replied to 9 enquiries with the price guide", "3 enquiries asked for Feb bridal slots"] },
];

const integrations: Integration[] = [
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Trial reminders, photos to brides and karigar groups.", synced: "just now", records: "2,780 chats", mark: "W", color: "#1f9d55" },
  { name: "Instagram", category: "Enquiries", status: "Connected", detail: "DMs and comments into the enquiry list.", synced: "5 min ago", records: "41k followers", mark: "IG", color: "#c13584" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Invoices with GST, advances and karigar payments.", synced: "30 min ago", records: "1,920 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Razorpay", category: "Payments", status: "Connected", detail: "UPI and card links for advances and balances.", synced: "2 min ago", records: "₹1.1 L this week", mark: "R", color: "#2563eb" },
  { name: "Google Calendar", category: "Trials", status: "Syncing", detail: "Trial slots for Nazia and Jameel.", synced: "live", records: "14 trials this week", mark: "C", color: "#4285f4" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "fashion-boutique",
  company: "Rangrez Atelier",
  brand: "Rangrez",
  city: "Lucknow",
  state: "UP",
  icon: Crown,
  tagline: "Chikankari and zardozi couture, Hazratganj · 27 orders in work · 5 karigar workshops",
  owner: { name: "Nazia Rizvi", first: "Nazia", initials: "NR", role: "Founder & designer" },
  theme: {
    variant: "ledger",
    paper: "#fbf5ef",
    panel: "#fffaf5",
    sunk: "#f3e7dd",
    ink: "#2b1420",
    mute: "#7d6170",
    line: "#e8d6cc",
    accent: "#9d174d",
    accentInk: "#ffffff",
    soft: "#f6e1e8",
    ok: "#4f7a3a",
    warn: "#a67c12",
    late: "#b42318",
    info: "#5b4b8a",
    heading: "serif",
  },
  agenda: [
    { at: 10.5, title: "Karigar pickups", detail: "Gota from Nusrat, fabric to Ram Babu", tone: "info", module: "karigars" },
    { at: 12, title: "New enquiry consult", detail: "Fatima Zaidi's sister, Feb bride", tone: "accent", module: "rail" },
    { at: 14, title: "Mehak: flare panel", detail: "Jameel adds 1 panel", tone: "neutral", module: "rail" },
    { at: 16, title: "Balance links", detail: "4 clients, ₹1.1 L", count: 4, tone: "warn", module: "payments" },
    { at: 17, title: "Ritika's final trial", detail: "Engagement on Sunday", tone: "late", module: "rail" },
    { at: 19, title: "Instagram post", detail: "Ananya's mint saree reel", tone: "ok" },
  ],
  activity: [
    { time: "11:30 AM", text: "Rafiq bhai sent a photo: Zoya's dupatta border 60% done", tone: "info" },
    { time: "11:05 AM", text: "Aaliya confirmed first trial Friday 4 PM", tone: "ok" },
    { time: "10:40 AM", text: "Banaras tissue for Shruti's lehenga checked: 6.5 m, no flaws", tone: "ok" },
    { time: "10:10 AM", text: "Mehak paid ₹8,000 towards balance by UPI", tone: "ok" },
    { time: "9:45 AM", text: "Bride Clock: Zoya's gharara buffer down to 4 days", tone: "late" },
    { time: "9:20 AM", text: "3 new Instagram enquiries for February bridal", tone: "neutral" },
  ],
  asks: [
    { q: "Which brides are cutting it close?", a: "One is tight, one needs watching:\n\n• Zoya Naqvi (walima, 5 Jan): the gharara is still with Ustad Rafiq. 18 days left, about 14 days of work left including his, so 4 days of buffer. He has 5 pieces on his frame.\n• Ritika Srivastava (engagement, 21 Dec): final trial today at 5. Only the dupatta gota is left, and Nusrat is sending it at 2.\n\nEveryone else has at least 6 days in hand. Ananya's saree is already ready.", sources: ["Trial & alteration rail", "Karigar updates"] },
    { q: "How much do clients still owe us?", a: "₹3.03 L in balances across 7 orders. The biggest:\n• Shruti Awasthi: ₹1.1 L, due at first trial\n• Zoya Naqvi: ₹62,000, due before delivery on 3 Jan\n• Aaliya Siddiqui: ₹46,000\n\nRitika's ₹18,000 should be collected today after the final trial, before the outfit leaves the shop.", sources: ["Orders", "Razorpay"] },
    { q: "What do we owe the karigars this Saturday?", a: "₹41,500 to 4 workshops:\n• Ustad Rafiq: ₹21,000 (he asked for ₹10,000 early for his helpers)\n• Shamim Bano's group: ₹12,600\n• Ram Babu: ₹4,800\n• Nusrat Jahan: ₹3,100\n\nMaster Jameel is on salary. Paying Rafiq bhai early is worth it: Zoya's gharara is on his frame.", sources: ["Karigar ledger"] },
    { q: "Can we take two more February brides?", a: "Yes for chikan, no for heavy zardozi.\n\nShamim Bano's group has room from 10 Jan. Ustad Rafiq is full until about 25 Jan with Shruti's lehenga and Rohan's sherwani. A zardozi bride for mid-February would need a second zardozi workshop or a lighter design.\n\nTypical bridal lehenga here takes 28 days from measurement to ready.", sources: ["Karigar load", "Station times"] },
    { q: "Draft a trial reminder for Aaliya", a: "Draft (not sent):\n\n“Assalam-o-alaikum Aaliya ji, your pista lehenga is ready for its first trial on Friday at 4 PM at Rangrez Atelier, Hazratganj. Please bring the heels and jewellery you'll wear on the day so we can set the length right. Your sister is most welcome. – Sana, Rangrez Atelier”", sources: ["RA-425"] },
  ],
  run: {
    label: "Runs twice a day. You can also run it now.",
    title: "Bride Clock",
    steps: [
      { text: "Read 27 open orders and their stations", result: "8 brides in the next 60 days" },
      { text: "Work back from each event date", result: "2 orders under 5 days of buffer" },
      { text: "Check karigar load and photos", result: "Rafiq full till 25 Jan, Shamim free from 10 Jan" },
      { text: "Match trials to the week's calendar", result: "4 trials, Ritika's final today" },
      { text: "Draft client and karigar messages", result: "4 reminders, 4 balance links, 1 karigar note" },
    ],
    outcome: "Ask Rafiq bhai to finish Zoya's gharara before starting Shruti's border; it buys Zoya 6 days. Collect Ritika's ₹18,000 at her trial today, and send the 4 balance links at 4 PM.",
    actions: ["Message Rafiq: Zoya first", "Send 4 balance links", "Remind Ritika: bring heels", "Pay Rafiq ₹10k early"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function FashionBoutiqueDesk() {
  const [orders, setOrders] = React.useState(seedOrders);
  const tight = orders.filter((o) => slackTone(o) === "late").length;
  const due = orders.filter((o) => o.price > o.paid).length;

  const modules: DeskModule[] = [
    {
      id: "rail",
      label: "Trial & alteration rail",
      group: "Orders",
      count: tight,
      title: "Trial & alteration rail",
      blurb: "Every order from measurement to ready, against the event date",
      icon: Ruler,
      notes: ["Each thread is an order. The needle is where it is now; beads behind it are done.", "The tag on the right is days to the event, coloured by how much buffer is left after the remaining work.", "Click an order for measurements and alterations; tick an alteration or move it to the next station."],
      render: () => <RailHome orders={orders} setOrders={setOrders} />,
    },
    { id: "brides", label: "Bride calendar", group: "Orders", title: "Bride calendar", blurb: "Work windows against every function date", icon: CalendarHeart, render: () => <BrideCalendar orders={orders} /> },
    { id: "karigars", label: "Karigars", group: "Workshop", count: karigars.length, title: "Karigars", blurb: "Pieces out with each workshop, their load and what we owe", icon: Scissors, render: () => <KarigarTab /> },
    { id: "payments", label: "Advances & balances", group: "Money", count: due, title: "Advances & balances", blurb: "What each client has paid and what is still due", icon: Wallet, render: () => <PaymentsTab orders={orders} setOrders={setOrders} /> },
    { id: "team", label: "People", group: "Studio", title: "People", blurb: "Design, tailoring, client desk and runners", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", group: "Studio", title: "Agents", blurb: "Four AI helpers for trials, deadlines, karigars and Instagram", icon: Zap, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", group: "Studio", title: "Connections", blurb: "WhatsApp, Instagram, Tally and Razorpay", icon: Send, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Home: trial & alteration rail ---------------- */

function RailHome({ orders, setOrders }: { orders: Order[]; setOrders: React.Dispatch<React.SetStateAction<Order[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [view, setView] = React.useState<"All" | "Bridal" | "Trial this week">("All");
  const order = orders.find((o) => o.id === open) ?? null;
  const shown = orders.filter((o) => (view === "All" ? true : view === "Bridal" ? /Wedding|Nikah|Walima|Reception/.test(o.occasion) : !!o.trial));
  const trials = orders.filter((o) => o.trial);
  const book = orders.reduce((s, o) => s + o.price, 0);

  function advance(id: string) {
    setOrders((cur) => cur.map((o) => (o.id === id && o.station < 6 ? { ...o, station: o.station + 1 } : o)));
    const o = orders.find((x) => x.id === id);
    if (o) {
      const next = STATIONS[Math.min(6, o.station + 1)];
      toast.success(`${o.client}: ${next}`, { description: next === "Ready" ? "Steamed and bagged. Client told on WhatsApp." : `${o.garment}` });
      desk.log(`${o.id} ${o.client} → ${next}`, next === "Ready" ? "ok" : "info");
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Orders in work" value="27" hint={`${orders.length} shown with events in 60 days`} icon={Shirt} />
        <Stat label="Trials this week" value={trials.length} hint="Ritika's final today 5 PM" icon={Ruler} tone="info" />
        <Stat label="Under 5 days buffer" value={orders.filter((o) => slackTone(o) === "late").length} hint="Zoya's gharara, Ritika's dupatta" icon={CalendarHeart} tone="late" />
        <Stat label="Order book (shown)" value={inr(book, { compact: true })} delta="+18%" hint="vs last season" icon={IndianRupee} tone="ok" trend={[3.1, 3.5, 4.0, 4.6, 5.2, 5.9, book / 1e5]} />
      </div>

      <Panel title="This week's trials" sub="Tap one to open the order">
        <div className="flex flex-wrap gap-2">
          {trials.map((o) => (
            <button key={o.id} type="button" onClick={() => setOpen(o.id)} className="flex items-center gap-2 rounded-full border border-d-line bg-d-panel py-1 pl-1 pr-3 text-[12.5px] hover:bg-d-sunk">
              <span className="h-6 w-6 rounded-full ring-1 ring-black/10" style={{ background: o.swatch }} />
              <b className="font-semibold">{o.trial}</b>
              <span className="text-d-mute">
                {o.client} · {STATIONS[o.station + 1] ?? "pickup"}
              </span>
            </button>
          ))}
        </div>
      </Panel>

      <Panel live title="Trial & alteration rail" sub="Measurement to ready. The needle shows where each piece is; the tag shows days to the event.">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Segmented size="sm" options={["All", "Bridal", "Trial this week"] as const} value={view} onChange={setView} />
          <span className="text-[11.5px] text-d-mute">Buffer = days to event minus usual time for the stations left</span>
        </div>
        <div className="mb-1 hidden grid-cols-[230px_minmax(0,1fr)_110px] gap-4 md:grid">
          <span />
          <span className="relative h-4">
            {STATIONS.map((s, si) => (
              <span key={s} className="absolute -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-wide text-d-mute" style={{ left: `${(si / (STATIONS.length - 1)) * 100}%` }}>
                {si % 2 === 0 || si === 3 ? s : ""}
              </span>
            ))}
          </span>
          <span />
        </div>
        <ul className="divide-y divide-dashed divide-d-line">
          {shown.map((o, i) => {
            const tone = slackTone(o);
            const pct = o.station / (STATIONS.length - 1);
            return (
              <li key={o.id} className="desk-rise" style={{ animationDelay: `${i * 40}ms` }}>
                <button type="button" onClick={() => setOpen(o.id)} className="grid w-full items-center gap-4 py-3 text-left hover:bg-d-sunk/50 md:grid-cols-[230px_minmax(0,1fr)_110px]">
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="h-10 w-10 shrink-0 rounded-[4px] ring-1 ring-black/10" style={{ background: o.swatch }} />
                    <span className="min-w-0">
                      <span className="desk-h block truncate text-[15px] font-semibold">{o.client}</span>
                      <span className="block truncate text-[12px] text-d-mute">{o.garment}</span>
                    </span>
                  </span>
                  <span className="relative block h-8">
                    <svg className="absolute inset-x-0 top-1/2 h-2 w-full -translate-y-1/2 overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 2">
                      <line x1="0" y1="1" x2="100" y2="1" stroke="var(--d-line)" strokeWidth="1.5" strokeDasharray="2 1.4" vectorEffect="non-scaling-stroke" />
                      <line x1="0" y1="1" x2={pct * 100} y2="1" stroke={`var(--d-${tone === "ok" ? "accent" : tone})`} strokeWidth="2.5" strokeDasharray="3 1.2" vectorEffect="non-scaling-stroke" />
                    </svg>
                    {STATIONS.map((s, si) => (
                      <span
                        key={s}
                        title={s}
                        className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border"
                        style={{
                          left: `${(si / (STATIONS.length - 1)) * 100}%`,
                          background: si < o.station ? "var(--d-accent)" : "var(--d-panel)",
                          borderColor: si <= o.station ? "var(--d-accent)" : "var(--d-line)",
                        }}
                      />
                    ))}
                    <span className="absolute top-1/2 z-[1] -translate-x-1/2 -translate-y-1/2 transition-[left] duration-700" style={{ left: `${pct * 100}%` }}>
                      <Scissors className="h-5 w-5 rounded-full bg-d-panel p-0.5 text-d-accent ring-2 ring-d-accent" />
                    </span>
                    <span className="absolute -bottom-2 text-[10.5px] text-d-mute md:hidden" style={{ left: 0 }}>
                      {STATIONS[o.station]}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block text-[11.5px] text-d-mute">
                      {o.occasion} · {o.event}
                    </span>
                    <Pill tone={tone} mono>
                      {o.station === 6 ? "ready" : `${o.daysLeft}d · buffer ${slack(o)}d`}
                    </Pill>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Panel>
      <OrderSheet order={order} onClose={() => setOpen(null)} onAdvance={advance} setOrders={setOrders} />
    </div>
  );
}

function OrderSheet({ order: o, onClose, onAdvance, setOrders }: { order: Order | null; onClose: () => void; onAdvance: (id: string) => void; setOrders: React.Dispatch<React.SetStateAction<Order[]>> }) {
  const desk = useDesk();
  const [text, setText] = React.useState("");
  function toggle(id: string) {
    if (!o) return;
    setOrders((cur) => cur.map((x) => (x.id === o.id ? { ...x, alts: x.alts.map((al) => (al.id === id ? { ...al, done: !al.done } : al)) } : x)));
  }
  return (
    <Sheet
      open={!!o}
      onOpenChange={(v) => !v && onClose()}
      eyebrow={o ? `${o.id} · ${o.occasion}, ${o.event}` : ""}
      title={o?.client ?? ""}
      sub={o ? `${o.garment} · karigar ${o.karigar}` : ""}
      width={520}
      footer={
        o && (
          <>
            <Btn
              icon={MessageCircle}
              onClick={() => {
                toast.success(`Trial reminder sent to ${o.client}`, { description: o.trial ? `${o.trial} · bring heels and jewellery` : "Asked for a trial slot this week" });
                desk.log(`Trial reminder sent to ${o.client}`);
              }}
            >
              Trial reminder
            </Btn>
            {o.price > o.paid && (
              <Btn
                icon={IndianRupee}
                onClick={() => {
                  toast.success(`Balance link sent: ${inr(o.price - o.paid)}`, { description: `Razorpay UPI link to ${o.phone}` });
                  desk.log(`Balance link ${inr(o.price - o.paid)} sent to ${o.client}`, "info");
                }}
              >
                Send balance link
              </Btn>
            )}
            {o.station < 6 && (
              <Btn variant="solid" icon={Check} onClick={() => onAdvance(o.id)}>
                {o.station === 5 ? "Mark ready" : `Done: ${STATIONS[o.station]}`}
              </Btn>
            )}
          </>
        )
      }
    >
      {o && (
        <div className="space-y-5">
          <div className="flex items-center gap-4">
            <span className="h-16 w-16 shrink-0 rounded-[6px] ring-1 ring-black/10" style={{ background: o.swatch }} />
            <KV
              items={[
                { k: "Price", v: inr(o.price) },
                { k: "Balance", v: o.price > o.paid ? <span className="text-d-late">{inr(o.price - o.paid)}</span> : <span className="text-d-ok">Paid</span> },
                { k: "Now at", v: STATIONS[o.station] },
                { k: "Buffer", v: o.station === 6 ? "Ready" : `${slack(o)} days` },
              ]}
            />
          </div>
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[12px] font-medium text-d-mute">
              <Ruler className="h-3.5 w-3.5" /> Measurements
            </p>
            <KV cols={3} items={o.size.filter((s) => s.v !== `0"`)} />
          </div>
          <div>
            <p className="mb-1 flex items-center gap-1.5 text-[12px] font-medium text-d-mute">
              <Scissors className="h-3.5 w-3.5" /> Alterations
            </p>
            {o.alts.length ? <Checklist items={o.alts.map((al) => ({ id: al.id, label: al.text, done: al.done }))} onToggle={toggle} /> : <p className="py-2 text-[12.5px] text-d-mute">None yet. They are added at the trial.</p>}
            <form
              className="mt-2 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!text.trim()) return;
                setOrders((cur) => cur.map((x) => (x.id === o.id ? { ...x, alts: [...x.alts, a(String(x.alts.length + 1), text.trim())] } : x)));
                toast.success("Alteration added", { description: `${text.trim()} · Jameel notified` });
                desk.log(`Alteration for ${o.client}: ${text.trim()}`);
                setText("");
              }}
            >
              <input className={inputClass} placeholder="e.g. Loosen armhole 0.25&quot;" value={text} onChange={(e) => setText(e.target.value)} />
              <Btn type="submit" icon={Plus}>
                Add
              </Btn>
            </form>
          </div>
          <p className="rounded-[4px] border-l-2 border-d-accent bg-d-sunk px-3 py-2.5 text-[13px] leading-relaxed">{o.note}</p>
        </div>
      )}
    </Sheet>
  );
}

/* ---------------- Bride calendar ---------------- */

function BrideCalendar({ orders }: { orders: Order[] }) {
  // day 0 = 15 Dec; today = day 3
  const TODAY = 3;
  const rows: GanttRow[] = orders.map((o) => {
    const eventAt = TODAY + o.daysLeft;
    const readyAt = Math.min(eventAt, TODAY + remainingDays(o));
    const tone = slackTone(o);
    return {
      id: o.id,
      title: o.client,
      sub: `${o.occasion} · ${o.garment}`,
      swatch: o.swatch,
      bars: [
        { from: Math.max(0, TODAY - 6), to: TODAY, tone: "accent" as Tone },
        { from: TODAY, to: Math.max(TODAY + 0.6, readyAt), tone, dashed: true },
      ],
      flag: eventAt,
      badge: tone === "late" ? { at: readyAt, label: `buffer ${slack(o)}d` } : undefined,
    };
  });
  return (
    <div className="space-y-5">
      <Panel title="Work windows" sub="Solid: work done. Faded: work left at usual pace. Pin: the function date.">
        <Gantt
          rows={rows}
          days={62}
          ticks={[
            { at: 0, label: "15 Dec" },
            { at: 7, label: "22 Dec" },
            { at: 14, label: "29 Dec" },
            { at: 21, label: "5 Jan" },
            { at: 28, label: "12 Jan" },
            { at: 35, label: "19 Jan" },
            { at: 42, label: "26 Jan" },
            { at: 49, label: "2 Feb" },
            { at: 56, label: "9 Feb" },
          ]}
          today={{ at: TODAY, label: "Today" }}
          markers={[{ at: 31, label: "Makar Sankranti", tone: "info" }]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Karigars ---------------- */

function KarigarTab() {
  const desk = useDesk();
  const [paid, setPaid] = React.useState<Set<string>>(new Set());
  const owed = karigars.filter((k) => !paid.has(k.name)).reduce((s, k) => s + k.owed, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Pieces with karigars" value={karigars.reduce((s, k) => s + k.pieces, 0)} icon={Palette} />
        <Stat label="Owed this Saturday" value={inr(owed)} icon={Wallet} tone="warn" />
        <Stat label="Busiest" value="Ustad Rafiq" hint="96% loaded till 25 Jan" icon={Scissors} tone="late" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <Panel title="How loaded each workshop is" sub="Share of their capacity booked for the next 3 weeks">
          <HBars data={karigars.map((k) => ({ label: k.name, sub: k.craft, value: k.load, tone: (k.load > 90 ? "late" : k.load > 75 ? "warn" : "ok") as Tone }))} format={(v) => `${v}%`} max={100} />
        </Panel>
        <Panel title="Karigar ledger" sub="Pay by UPI; the karigar gets a WhatsApp receipt">
          <ul className="divide-y divide-d-line">
            {karigars.map((k) => (
              <li key={k.name} className="flex flex-wrap items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold">
                    {k.name} <span className="font-normal text-d-mute">· {k.area}</span>
                  </p>
                  <p className="text-[12px] text-d-mute">
                    {k.pieces} pieces · next: {k.due}
                  </p>
                  <Meter value={k.load} className="mt-1.5 max-w-[220px]" tone={k.load > 90 ? "late" : "accent"} />
                </div>
                <span className="tnum font-mono text-[13px]">{k.owed && !paid.has(k.name) ? inr(k.owed) : "—"}</span>
                {k.owed > 0 && !paid.has(k.name) ? (
                  <Btn
                    size="sm"
                    variant="solid"
                    onClick={() => {
                      setPaid((s) => new Set(s).add(k.name));
                      toast.success(`Paid ${k.name} ${inr(k.owed)}`, { description: "UPI sent, receipt on WhatsApp, entry in Tally" });
                      desk.log(`Karigar payment: ${k.name} ${inr(k.owed)}`, "ok");
                    }}
                  >
                    Pay
                  </Btn>
                ) : (
                  <Pill tone="ok">Settled</Pill>
                )}
                <Btn size="sm" variant="ghost" icon={MessageCircle} onClick={() => toast.message(`Asked ${k.name} for a progress photo`)}>
                  Photo
                </Btn>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- Payments ---------------- */

function PaymentsTab({ orders, setOrders }: { orders: Order[]; setOrders: React.Dispatch<React.SetStateAction<Order[]>> }) {
  const desk = useDesk();
  const due = orders.filter((o) => o.price > o.paid);
  const total = due.reduce((s, o) => s + o.price - o.paid, 0);
  return (
    <div className="space-y-5">
      <Panel icon={Wallet} title="Balances by event date" sub={`${inr(total)} still due across ${due.length} orders`}>
        <AgingBar
          format={(v) => inr(v, { compact: true })}
          buckets={[
            { label: "Event within 7 days", value: due.filter((o) => o.daysLeft <= 7).reduce((s, o) => s + o.price - o.paid, 0), tone: "late" },
            { label: "8–30 days", value: due.filter((o) => o.daysLeft > 7 && o.daysLeft <= 30).reduce((s, o) => s + o.price - o.paid, 0), tone: "warn" },
            { label: "30+ days", value: due.filter((o) => o.daysLeft > 30).reduce((s, o) => s + o.price - o.paid, 0), tone: "ok" },
          ]}
        />
      </Panel>
      <Panel title="Orders" sub="Advance taken at measurement; balance before the outfit leaves the shop">
        <DataTable
          rows={orders}
          rowKey={(o) => o.id}
          search={(o) => `${o.client} ${o.garment}`}
          searchPlaceholder="Search client"
          bulk={[
            {
              label: "Send balance links",
              run: (keys) => {
                toast.success(`${keys.length} balance links sent`, { description: "Razorpay UPI links on WhatsApp" });
                desk.log(`Balance links sent to ${keys.length} clients`, "info");
              },
            },
          ]}
          columns={[
            { key: "c", label: "Client", render: (o) => <span className="font-medium">{o.client}</span>, sort: (o) => o.client },
            { key: "e", label: "Event", render: (o) => `${o.occasion}, ${o.event}`, sort: (o) => o.daysLeft, wide: true },
            { key: "p", label: "Price", align: "right", render: (o) => <span className="tnum font-mono">{inr(o.price)}</span> },
            { key: "pd", label: "Paid", align: "right", render: (o) => <span className="tnum font-mono text-d-mute">{inr(o.paid)}</span>, wide: true },
            { key: "b", label: "Balance", align: "right", sort: (o) => o.price - o.paid, render: (o) => (o.price > o.paid ? <span className="tnum font-mono text-d-late">{inr(o.price - o.paid)}</span> : <Pill tone="ok">Paid</Pill>) },
            {
              key: "x",
              label: "",
              align: "right",
              render: (o) =>
                o.price > o.paid ? (
                  <Btn
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      setOrders((cur) => cur.map((x) => (x.id === o.id ? { ...x, paid: x.price } : x)));
                      toast.success(`${o.client} paid ${inr(o.price - o.paid)}`, { description: "Receipt with GST sent; entry in Tally" });
                      desk.log(`${o.client} cleared balance ${inr(o.price - o.paid)}`, "ok");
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
