"use client";

import * as React from "react";
import { cn } from "cn";
import { toast } from "sonner";
import {
  AlertTriangle,
  Bike,
  Bot,
  Camera,
  CheckCheck,
  Droplet,
  IndianRupee,
  MessageCircle,
  PackageCheck,
  Plug,
  ShieldAlert,
  Shirt,
  Store,
  Timer,
  Users,
  WashingMachine,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, HBars, HeatGrid } from "../charts";
import { ApprovalQueue, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Panel, Pill, Segmented, Sheet, Stat, toneVar } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Dhobi Ghat Express, Bengaluru. Fictional laundry and dry
   cleaning chain: 6 outlets feeding one plant in Bommanahalli.
   The rack shows the 12 orders in today's delivery window.
   ============================================================ */

const STAGES = ["Tagged", "Sorting", "Wash / DC", "Spotting", "Pressing", "QC & pack", "Ready"] as const;
type Service = "Dry clean" | "Laundry" | "Steam press" | "Shoe care" | "Household";
const serviceTone: Record<Service, Tone> = { "Dry clean": "accent", Laundry: "info", "Steam press": "warn", "Shoe care": "ok", Household: "neutral" };
const OUTLETS = ["Indiranagar", "Koramangala", "HSR Layout", "Whitefield", "JP Nagar", "Malleshwaram"] as const;

type Order = { id: string; customer: string; outlet: (typeof OUTLETS)[number]; promised: string; late: boolean; express?: boolean; amount: number; slot: string; phone: string };
const ORDERS: Order[] = [
  { id: "DGX-24811", customer: "Ananya Krishnan", outlet: "Indiranagar", promised: "Today 7 PM", late: false, express: true, amount: 2140, slot: "6–8 PM home delivery", phone: "98450 12876" },
  { id: "DGX-24814", customer: "Rahul Shetty", outlet: "Koramangala", promised: "Today 8 PM", late: false, amount: 1460, slot: "Store pickup", phone: "99001 44721" },
  { id: "DGX-24790", customer: "Meera Iyer", outlet: "Malleshwaram", promised: "Yesterday 6 PM", late: true, amount: 1890, slot: "6–8 PM home delivery", phone: "98861 30098" },
  { id: "DGX-24822", customer: "Karthik Gowda", outlet: "HSR Layout", promised: "Tomorrow 11 AM", late: false, amount: 1320, slot: "10–12 home delivery", phone: "97402 55163" },
  { id: "DGX-24825", customer: "Priya Nambiar", outlet: "Whitefield", promised: "Tomorrow 6 PM", late: false, amount: 3650, slot: "Store pickup", phone: "90080 71234" },
  { id: "DGX-24830", customer: "Hotel Lumbini Residency", outlet: "Koramangala", promised: "Today 5 PM", late: false, amount: 6800, slot: "Van, 4–5 PM", phone: "080 4112 7788" },
  { id: "DGX-24802", customer: "Sandeep Rao", outlet: "JP Nagar", promised: "Today 6 PM", late: false, amount: 760, slot: "Store pickup", phone: "98804 22190" },
  { id: "DGX-24833", customer: "Fathima Begum", outlet: "Indiranagar", promised: "Sun 12 PM", late: false, amount: 1240, slot: "10–12 home delivery", phone: "96111 08432" },
  { id: "DGX-24799", customer: "Vikram Hegde", outlet: "Whitefield", promised: "Yesterday 7 PM", late: true, amount: 1980, slot: "Store pickup", phone: "98455 67013" },
  { id: "DGX-24836", customer: "Divya Menon", outlet: "HSR Layout", promised: "Sun 6 PM", late: false, amount: 1150, slot: "6–8 PM home delivery", phone: "95381 22604" },
  { id: "DGX-24841", customer: "Arjun Reddy", outlet: "Koramangala", promised: "Mon 7 PM", late: false, amount: 2310, slot: "Store pickup", phone: "99640 31187" },
  { id: "DGX-24808", customer: "Lakshmi Venkatesh", outlet: "JP Nagar", promised: "Today 7 PM", late: false, amount: 1480, slot: "6–8 PM home delivery", phone: "98440 90215" },
];

type Garment = { tag: string; order: number; item: string; service: Service; stage: number; stain?: string };
const G = (tag: string, order: number, item: string, service: Service, stage: number, stain?: string): Garment => ({ tag, order, item, service, stage, stain });

const SEED_GARMENTS: Garment[] = [
  G("IN-4471", 0, "Kanjeevaram silk saree", "Dry clean", 3, "Turmeric stain on the pallu"),
  G("IN-4472", 0, "Wool blazer", "Dry clean", 4),
  G("IN-4473", 0, "Linen shirt", "Laundry", 5),
  G("IN-4474", 0, "School blazer", "Dry clean", 6),
  G("KO-2210", 1, "Suit, 2-piece", "Dry clean", 2),
  G("KO-2211", 1, "Formal shirt", "Laundry", 4),
  G("KO-2212", 1, "Formal shirt", "Laundry", 4),
  G("KO-2213", 1, "Chinos", "Laundry", 5),
  G("KO-2214", 1, "Silk ties ×2", "Dry clean", 6),
  G("MA-0918", 2, "Silk kurta", "Dry clean", 3, "Oil mark near the collar, second pass"),
  G("MA-0919", 2, "Pattu pavadai", "Dry clean", 4),
  G("MA-0920", 2, "Veshti", "Laundry", 6),
  G("HS-3301", 3, "Down jacket", "Dry clean", 2),
  G("HS-3302", 3, "Jeans", "Laundry", 2),
  G("HS-3303", 3, "White sneakers", "Shoe care", 2),
  G("HS-3304", 3, "Hoodie", "Laundry", 4),
  G("WF-1150", 4, "Bridal lehenga", "Dry clean", 1),
  G("WF-1151", 4, "Georgette dupatta", "Dry clean", 1),
  G("WF-1152", 4, "Cotton kurta", "Laundry", 2),
  G("KO-2230", 5, "Curtain panels ×6", "Household", 2),
  G("KO-2231", 5, "Table linen ×20", "Household", 3, "Red wine on 3 pieces"),
  G("KO-2232", 5, "Bedsheets ×12", "Household", 5),
  G("JP-0711", 6, "Cotton saree", "Steam press", 4),
  G("JP-0712", 6, "Salwar suit", "Laundry", 5),
  G("JP-0713", 6, "Shirt", "Steam press", 6),
  G("IN-4490", 7, "Abaya", "Dry clean", 0),
  G("IN-4491", 7, "King bedcover", "Household", 0),
  G("IN-4492", 7, "Shirts ×5", "Steam press", 1),
  G("WF-1120", 8, "Leather jacket", "Dry clean", 3, "Colour fading on the left sleeve"),
  G("WF-1121", 8, "Blazer", "Dry clean", 5),
  G("HS-3320", 9, "Mysore silk saree", "Dry clean", 1),
  G("HS-3321", 9, "Kurtis ×3", "Laundry", 1),
  G("KO-2250", 10, "Suit, 3-piece", "Dry clean", 0),
  G("KO-2251", 10, "Formal shirts ×4", "Laundry", 0),
  G("KO-2252", 10, "Leather brogues", "Shoe care", 0),
  G("JP-0720", 11, "Silk saree", "Dry clean", 5),
  G("JP-0721", 11, "Silk blouse", "Dry clean", 5),
];

type Claim = { id: string; customer: string; outlet: string; item: string; issue: string; charge: number; ask: number; offer: number };
const CLAIMS: Claim[] = [
  { id: "CL-118", customer: "Vikram Hegde", outlet: "Whitefield", item: "Leather jacket (WF-1120)", issue: "Colour fading on the left sleeve after dry clean", charge: 650, ask: 9000, offer: 4500 },
  { id: "CL-116", customer: "Shruti Bhat", outlet: "Malleshwaram", item: "Silk saree, zari border", issue: "Zari thread pulled near the border", charge: 450, ask: 8000, offer: 4500 },
  { id: "CL-119", customer: "Naveen Kumar", outlet: "HSR Layout", item: "Blazer", issue: "One sleeve button missing", charge: 380, ask: 500, offer: 500 },
];

const team: TeamMember[] = [
  { name: "Nikhil Rao", role: "Founder", status: "Busy", load: 88, focus: "Two late orders and the leather jacket claim", tasks: [{ title: "Call Vikram Hegde", due: "12:00" }, { title: "Approve 3 claims", due: "3:00" }, { title: "Whitefield lease renewal", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2017" },
  { name: "Manjunath K", role: "Plant manager, Bommanahalli", status: "On floor", load: 92, focus: "1,284 garments in plant, dry clean machine 2 on a short cycle", tasks: [{ title: "Express lot out by 4 PM", due: "4:00" }, { title: "Perc filter change", due: "6:00" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Basavaraj H", role: "Spotting expert", status: "Busy", load: 96, focus: "4 stain jobs, 2 of them silk", tasks: [{ title: "Turmeric on Kanjeevaram pallu", due: "1:00" }, { title: "Silk kurta oil mark, pass 2", due: "2:00" }], week: [1, 1, 1, 1, 1, 0], since: "2019" },
  { name: "Imran Pasha", role: "Delivery lead", status: "In field", load: 80, focus: "146 deliveries, 9 riders", tasks: [{ title: "Hotel Lumbini van", due: "4:30" }, { title: "Evening slot plan", due: "5:30" }], week: [1, 1, 1, 1, 1, 1], since: "2020" },
  { name: "Shwetha Prakash", role: "Outlet manager, Koramangala + HSR", status: "On floor", load: 70, focus: "Hotel Lumbini monthly contract renewal", tasks: [{ title: "Lumbini rate card", due: "Mon" }], week: [1, 1, 1, 1, 0, 1], since: "2021" },
  { name: "Kavya Suresh", role: "Customer care", status: "On floor", load: 76, focus: "Late orders and claim calls", tasks: [{ title: "Update Meera Iyer", due: "now" }, { title: "Reply to 6 Google reviews", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2022" },
];

const agents: WorkforceAgent[] = [
  { name: "Rack Tracker", role: "Follows every tag through the plant and flags garments that won't make their promise", icon: Shirt, status: "Needs you", runsToday: 22, hoursSaved: 5, accuracy: 96, last: "2 min ago", skills: ["Barcode scans", "Promise times", "Stage times"], schedule: "Every 10 minutes", inbox: [{ title: "Meera Iyer's silk kurta is on spotting pass 2", detail: "Her order is a day late. Deliver the other 2 pieces today and the kurta tomorrow?" }], log: ["2 orders past promise", "Express lot 82% through pressing", "Moved Lumbini linen ahead of walk-ins"] },
  { name: "Delivery Planner", role: "Groups ready orders into rider runs by slot and area", icon: Bike, status: "Running", runsToday: 4, hoursSaved: 3, accuracy: 93, last: "11:30 AM", skills: ["Slots", "Google Maps", "Rider app"], schedule: "Before every slot", log: ["146 deliveries in 9 rider runs", "Whitefield run cut by 6 km", "Lumbini on the 4 PM van"] },
  { name: "Ready Messenger", role: "Tells customers when their order is ready, with photos of stain work", icon: MessageCircle, status: "Running", runsToday: 64, hoursSaved: 2.5, accuracy: 99, last: "just now", skills: ["WhatsApp", "UPI links", "Photos"], schedule: "On every QC pass", log: ["64 ready messages sent", "Before/after photo to Lakshmi Venkatesh", "8 UPI payments collected"] },
  { name: "Claim Helper", role: "Prices damage claims against the policy and drafts a fair offer", icon: ShieldAlert, status: "Needs you", runsToday: 2, hoursSaved: 1.5, accuracy: 88, last: "10:15 AM", skills: ["Claim policy", "Photos", "Customer history"], schedule: "On every new claim", inbox: [{ title: "3 claims, ₹9,500 offered vs ₹17,500 asked", detail: "Policy is up to 10× the cleaning charge. Vikram is a 4-year customer." }], log: ["Priced CL-118 at ₹4,500", "Matched intake photos for CL-116", "CL-119 under ₹500, auto-approve suggested"] },
];

const integrations: Integration[] = [
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Pickup booking, ready alerts, stain photos.", synced: "just now", records: "18,400 chats", mark: "W", color: "#25d366" },
  { name: "Tag scanners", category: "Plant", status: "Syncing", detail: "Barcode scans at every stage in the plant.", synced: "live", records: "6,120 scans today", mark: "SC", color: "#0ea5e9" },
  { name: "Razorpay UPI", category: "Payments", status: "Connected", detail: "Payment links on ready alerts.", synced: "3 min ago", records: "₹1.12 L today", mark: "R", color: "#3395ff" },
  { name: "Rider app", category: "Delivery", status: "Connected", detail: "9 riders, proof of delivery photos.", synced: "live", records: "146 drops", mark: "RA", color: "#7c3aed" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Daily sales by outlet, B2B invoices.", synced: "1 h ago", records: "6 outlets", mark: "T", color: "#1c4f9c" },
  { name: "Swiggy Genie", category: "Delivery", status: "Available", detail: "Overflow pickups at peak hours.", synced: "—", records: "—", mark: "SG", color: "#fc8019" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "laundry-chain",
  company: "Dhobi Ghat Express",
  brand: "Dhobi Ghat",
  city: "Bengaluru",
  state: "KA",
  icon: WashingMachine,
  tagline: "6 outlets · 1 plant in Bommanahalli · 1,284 garments in process · 58 staff",
  owner: { name: "Nikhil Rao", first: "Nikhil", initials: "NR", role: "Founder" },
  theme: {
    variant: "atelier",
    paper: "#f4f6fb",
    panel: "#ffffff",
    sunk: "#ebeff7",
    ink: "#161c36",
    mute: "#5e6684",
    line: "#dfe4ef",
    accent: "#6d28d9",
    accentInk: "#ffffff",
    soft: "#efe9fd",
    ok: "#15803d",
    warn: "#b45309",
    late: "#be123c",
    info: "#0284c7",
    heading: "sans",
    radius: 16,
  },
  agenda: [
    { at: 9, title: "Plant huddle", detail: "1,284 garments, 2 late orders", tone: "accent", module: "rack" },
    { at: 12, title: "Call Vikram Hegde", detail: "Leather jacket claim", tone: "late", module: "claims" },
    { at: 16, title: "Express lot leaves plant", detail: "Indiranagar, JP Nagar, Koramangala", tone: "warn", module: "rack" },
    { at: 16.5, title: "Hotel Lumbini van", detail: "Linen, curtains, bedsheets", tone: "info", module: "orders" },
    { at: 20, title: "Day close", detail: "Deliveries, cash, tomorrow's pickups", tone: "ok", module: "outlets" },
  ],
  activity: [
    { time: "12:04 PM", text: "Rack Tracker: Meera Iyer's kurta on spotting pass 2", tone: "warn" },
    { time: "11:48 AM", text: "Lakshmi Venkatesh's silk saree cleared spotting, now in QC", tone: "ok" },
    { time: "11:30 AM", text: "Delivery Planner built 9 rider runs for 146 drops", tone: "info" },
    { time: "10:52 AM", text: "Turmeric stain on IN-4471 went to Basavaraj", tone: "warn" },
    { time: "10:15 AM", text: "New claim CL-118: leather jacket colour fading", tone: "late" },
  ],
  asks: [
    { q: "Which orders will miss their promise?", a: "2 are already late and 1 is at risk.\n\n• Meera Iyer (Malleshwaram), promised yesterday: the silk kurta is on a second spotting pass for an oil mark. Pattu pavadai is pressing, veshti is ready.\n• Vikram Hegde (Whitefield), promised yesterday: the leather jacket has colour fading and is now a claim. The blazer is in QC.\n• At risk: Ananya Krishnan's express order (7 PM). The Kanjeevaram saree is still in spotting.\n\nDeliver Meera's ready pieces today with a note, and send Ananya stain photos now so she isn't surprised.", sources: ["Garment rack", "Rack Tracker"] },
    { q: "How many stain jobs are on the rack?", a: "4 garments are in spotting.\n\n• Kanjeevaram saree (IN-4471): turmeric on the pallu, Basavaraj at 1 PM\n• Silk kurta (MA-0918): oil mark, second pass\n• Table linen ×20 (KO-2231): red wine on 3 pieces, Hotel Lumbini\n• Leather jacket (WF-1120): colour fading, now claim CL-118\n\nThe two silk pieces need Basavaraj himself; the linen can go to the trainee.", sources: ["Garment rack"] },
    { q: "What should we pay on the damage claims?", a: "3 claims: customers ask ₹17,500, Claim Helper suggests ₹9,500.\n\n• CL-118 Vikram Hegde, leather jacket: ₹4,500 (policy cap is 10× the ₹650 charge, he's a 4-year customer)\n• CL-116 Shruti Bhat, saree zari: ₹4,500, with a free re-weave at our partner in Chickpet\n• CL-119 Naveen Kumar, missing button: ₹500, approve straight away\n\nA store credit instead of cash usually brings the customer back within a month.", sources: ["Claims", "Claim policy"] },
    { q: "How are the outlets doing this week?", a: "₹7.46 L of orders this week across 6 outlets.\n\n• Koramangala ₹1.86 L (Hotel Lumbini is 28% of it)\n• Indiranagar ₹1.52 L\n• Whitefield ₹1.31 L, up 18% after the tech-park pickups\n• HSR ₹1.12 L, JP Nagar ₹0.94 L, Malleshwaram ₹0.71 L\n\nMalleshwaram has the most late orders this month (5). It's the farthest from the plant.", sources: ["Tally", "Outlet sales"] },
  ],
  run: {
    label: "Runs every 10 minutes while the plant is open.",
    title: "Promise check",
    steps: [
      { text: "Read 6,120 tag scans since 6 AM", result: "1,284 garments in plant" },
      { text: "Compare each order's stage with its promise time", result: "2 late, 1 at risk" },
      { text: "Check spotting and pressing queues", result: "4 stain jobs, pressing 35 min behind" },
      { text: "Plan the express lot and rider runs", result: "Express out 4 PM, 9 runs" },
      { text: "Draft customer updates", result: "3 messages with photos" },
    ],
    outcome: "Send Meera's ready pieces today and the kurta tomorrow. Put Basavaraj on Ananya's saree before lunch so the express order makes 7 PM. Approve CL-119 now; the other two need a call.",
    actions: ["Split Meera Iyer's order", "Move IN-4471 to the front", "Send 3 customer updates", "Approve CL-119"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function LaundryChainDesk() {
  const [garments, setGarments] = React.useState(SEED_GARMENTS);
  const [claims, setClaims] = React.useState(CLAIMS.length);
  const late = ORDERS.filter((o) => o.late && garments.some((g) => g.order === ORDERS.indexOf(o) && g.stage < 6)).length;
  const modules: DeskModule[] = [
    { id: "rack", label: "Garment rack", count: late, title: "Garment rack tracker", blurb: "Every tagged garment in today's delivery window, stage by stage through the plant", icon: Shirt, notes: ["Each rail is a stage in the plant; each tag is one garment.", "A red outline means the order is past its promise. A drop means a stain is being worked on.", "Click a garment to move it on, flag a stain or send the customer a photo."], render: () => <RackModule garments={garments} setGarments={setGarments} onClaim={() => setClaims((n) => n + 1)} /> },
    { id: "orders", label: "Pickups & deliveries", count: ORDERS.filter((o) => o.promised.startsWith("Today")).length, title: "Pickups & deliveries", blurb: "Today's orders by promise time and delivery slot", icon: Bike, render: () => <OrdersModule garments={garments} /> },
    { id: "claims", label: "Stains & claims", count: claims, title: "Stains & damage claims", blurb: "Stain jobs in spotting and the claims waiting on a decision", icon: ShieldAlert, render: () => <ClaimsModule garments={garments} onDecide={(d) => setClaims((n) => Math.max(0, n + (d ? -1 : 1)))} /> },
    { id: "outlets", label: "Outlets", title: "Outlets", blurb: "Six outlets: orders, footfall and late deliveries", icon: Store, render: () => <OutletsModule /> },
    { id: "team", label: "People", title: "People", blurb: "Plant, spotting, delivery and outlet teams", icon: Users, render: () => <PeopleModule members={team} unit="jobs" /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents tracking tags, planning riders, messaging customers and pricing claims", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "WhatsApp, tag scanners, UPI, rider app and Tally", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: garment rack tracker ---------------- */

function Hanger({ g, onClick }: { g: Garment; onClick: () => void }) {
  const o = ORDERS[g.order];
  const color = toneVar(serviceTone[g.service]);
  return (
    <button type="button" onClick={onClick} title={`${g.tag} · ${g.item} · ${o.customer}`} className="group flex flex-col items-center transition-transform hover:-translate-y-0.5">
      <svg viewBox="0 0 40 14" className="h-[10px] w-[34px]" aria-hidden>
        <path d="M20 1 a3 3 0 1 1 3 3 L20 6 L3 13 H37 L20 6" fill="none" stroke="var(--d-mute)" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      <span
        className={cn("relative -mt-px flex w-[58px] flex-col items-center rounded-b-[10px] rounded-t-[4px] px-1 pb-1.5 pt-1 text-center", o.late && "ring-2 ring-d-late")}
        style={{ background: `color-mix(in oklab, ${color} 16%, var(--d-panel))`, boxShadow: `inset 0 3px 0 ${color}` }}
      >
        <span className="font-mono text-[9.5px] font-semibold leading-tight">{g.tag}</span>
        <span className="mt-0.5 line-clamp-2 text-[9.5px] leading-tight text-d-mute">{g.item}</span>
        {g.stain && <Droplet className="absolute -right-1 -top-1 h-3.5 w-3.5 fill-[var(--d-warn)] text-d-warn" />}
      </span>
    </button>
  );
}

function RackModule({ garments, setGarments, onClaim }: { garments: Garment[]; setGarments: React.Dispatch<React.SetStateAction<Garment[]>>; onClaim: () => void }) {
  const desk = useDesk();
  const [outlet, setOutlet] = React.useState<"All" | (typeof OUTLETS)[number]>("All");
  const [open, setOpen] = React.useState<string | null>(null);
  const inPlant = useDrift(1284, 4, 2600);
  const g = garments.find((x) => x.tag === open) ?? null;
  const shown = garments.filter((x) => outlet === "All" || ORDERS[x.order].outlet === outlet);
  const lateOrders = ORDERS.filter((o, i) => o.late && garments.some((x) => x.order === i && x.stage < 6));
  const move = (tag: string, stage: number) => setGarments((cur) => cur.map((x) => (x.tag === tag ? { ...x, stage } : x)));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Garments in plant" value={Math.round(inPlant).toLocaleString("en-IN")} hint="from 6 outlets" icon={WashingMachine} trend={[980, 1040, 1120, 1190, 1230, 1260, inPlant]} />
        <Stat label="Orders past promise" value={lateOrders.length} hint={lateOrders.map((o) => o.customer.split(" ")[0]).join(", ") || "none"} icon={AlertTriangle} tone="late" />
        <Stat label="In spotting" value={garments.filter((x) => x.stage === 3).length} hint="stain work" icon={Droplet} tone="warn" />
        <Stat label="Ready to go" value={garments.filter((x) => x.stage === 6).length} hint="on this rack" icon={PackageCheck} tone="ok" />
      </div>
      <Panel
        live
        title="Garment rack tracker"
        sub={`${shown.length} tags from ${new Set(shown.map((x) => x.order)).size} orders in today's delivery window`}
        action={<Segmented size="sm" options={["All", ...OUTLETS] as const} value={outlet} onChange={setOutlet} />}
      >
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <div className="grid min-w-[980px] grid-cols-7 gap-3">
            {STAGES.map((s, si) => {
              const list = shown.filter((x) => x.stage === si);
              return (
                <div key={s} className="flex flex-col">
                  <div className="mb-1 flex items-baseline justify-between px-1">
                    <span className="text-[12px] font-semibold">{s}</span>
                    <span className="font-mono text-[11px] text-d-mute">{list.length}</span>
                  </div>
                  <div className="relative min-h-[250px] rounded-[12px] bg-d-sunk/70 px-1.5 pb-2 pt-3">
                    <span className="absolute inset-x-2 top-2 h-[3px] rounded-full bg-d-mute/50" />
                    <div className="relative flex flex-wrap justify-center gap-x-1 gap-y-2">
                      {list.map((x) => (
                        <Hanger key={x.tag} g={x} onClick={() => setOpen(x.tag)} />
                      ))}
                      {list.length === 0 && <p className="pt-8 text-[11px] text-d-mute">empty</p>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-[11.5px] text-d-mute">
          {(Object.keys(serviceTone) as Service[]).map((k) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: toneVar(serviceTone[k]) }} /> {k}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] ring-2 ring-d-late" /> past promise
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Droplet className="h-3 w-3 fill-[var(--d-warn)] text-d-warn" /> stain
          </span>
        </div>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Minutes per stage today" sub="Average for a garment, from the tag scans">
          <Bars height={190} format={(v) => `${v}m`} data={STAGES.slice(0, 6).map((label, i) => ({ label: label.split(" ")[0], value: [8, 14, 95, 42, 26, 9][i], tone: i === 3 ? ("warn" as const) : i === 4 ? ("late" as const) : ("accent" as const) }))} />
        </Panel>
        <Panel title="Garments in by service" sub="All 1,284 in the plant">
          <HBars data={[{ label: "Laundry (wash + fold, press)", value: 612, tone: "info" }, { label: "Dry clean", value: 418, tone: "accent" }, { label: "Steam press only", value: 164, tone: "warn" }, { label: "Household (curtains, linen)", value: 72, tone: "neutral" }, { label: "Shoe care", value: 18, tone: "ok" }]} />
        </Panel>
      </div>
      <Sheet
        open={!!g}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={g ? `${g.tag} · ${ORDERS[g.order].id} · ${ORDERS[g.order].outlet}` : ""}
        title={g?.item ?? ""}
        sub={g ? `${ORDERS[g.order].customer} · promised ${ORDERS[g.order].promised}` : ""}
        footer={
          g && (
            <>
              <Btn
                icon={Camera}
                onClick={() => {
                  toast.success("Photo sent on WhatsApp", { description: `${ORDERS[g.order].customer}: ${g.item} at ${STAGES[g.stage].toLowerCase()}` });
                  desk.log(`Photo of ${g.tag} sent to ${ORDERS[g.order].customer}`, "info");
                }}
              >
                Send photo
              </Btn>
              <Btn
                variant="solid"
                icon={CheckCheck}
                disabled={g.stage >= 6}
                onClick={() => {
                  const next = Math.min(6, g.stage + 1);
                  move(g.tag, next);
                  toast.success(`${g.tag} → ${STAGES[next]}`, { description: next === 6 ? "Ready. Customer gets a WhatsApp with the UPI link." : g.item });
                  desk.log(`${g.tag} ${g.item} → ${STAGES[next]}`, next === 6 ? "ok" : "info");
                }}
              >
                {g.stage >= 6 ? "Ready" : `Move to ${STAGES[g.stage + 1]}`}
              </Btn>
            </>
          )
        }
      >
        {g && (
          <div className="space-y-5">
            <KV
              items={[
                { k: "Service", v: <Pill tone={serviceTone[g.service]}>{g.service}</Pill> },
                { k: "Stage", v: STAGES[g.stage] },
                { k: "Order value", v: inr(ORDERS[g.order].amount) },
                { k: "Delivery", v: ORDERS[g.order].slot },
              ]}
            />
            <ol className="flex gap-1">
              {STAGES.map((s, i) => (
                <li key={s} className="flex-1">
                  <span className="block h-2 rounded-full" style={{ background: i <= g.stage ? toneVar(ORDERS[g.order].late ? "late" : "accent") : "var(--d-sunk)" }} />
                  <span className="mt-1 block truncate text-[9.5px] text-d-mute">{s}</span>
                </li>
              ))}
            </ol>
            {g.stain && (
              <div className="rounded-[12px] border border-d-line p-3 text-[13px]">
                <p className="flex items-center gap-1.5 font-medium text-d-warn">
                  <Droplet className="h-3.5 w-3.5" /> Stain note
                </p>
                <p className="mt-0.5">{g.stain}</p>
              </div>
            )}
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Same order</p>
              <ul className="space-y-1">
                {garments
                  .filter((x) => x.order === g.order)
                  .map((x) => (
                    <li key={x.tag} className="flex items-center justify-between rounded-[8px] bg-d-sunk px-3 py-1.5 text-[12.5px]">
                      <span>
                        <span className="font-mono text-[11px] text-d-mute">{x.tag}</span> {x.item}
                      </span>
                      <span className="text-[11.5px] text-d-mute">{STAGES[x.stage]}</span>
                    </li>
                  ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2">
              <Btn
                size="sm"
                variant="soft"
                icon={Droplet}
                onClick={() => {
                  move(g.tag, 3);
                  setGarments((cur) => cur.map((x) => (x.tag === g.tag ? { ...x, stain: x.stain ?? "Stain found at QC, sent back to spotting" } : x)));
                  toast("Sent to spotting", { description: `${g.tag} goes to Basavaraj's queue.` });
                  desk.log(`${g.tag} sent back to spotting`, "warn");
                }}
              >
                Flag a stain
              </Btn>
              <Btn
                size="sm"
                variant="ghost"
                icon={ShieldAlert}
                onClick={() => {
                  onClaim();
                  toast.error("Damage logged", { description: `Claim opened for ${g.item}. Intake photos attached.` });
                  desk.log(`Damage claim opened: ${g.tag} ${g.item}`, "late");
                }}
              >
                Log damage
              </Btn>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Pickups & deliveries ---------------- */

function OrdersModule({ garments }: { garments: Garment[] }) {
  const desk = useDesk();
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  const ready = (i: number) => {
    const list = garments.filter((g) => g.order === i);
    return { done: list.filter((g) => g.stage === 6).length, total: list.length };
  };
  const rows = ORDERS.map((o, i) => ({ ...o, idx: i, ...ready(i) }));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Pickups booked today" value="138" delta="+9%" icon={Bike} />
        <Stat label="Deliveries today" value="146" hint="9 rider runs" icon={PackageCheck} tone="ok" />
        <Stat label="On-time this week" value="94.2%" delta="-1.1" deltaGood={false} icon={Timer} tone="warn" />
        <Stat label="Sales today" value="₹1.12 L" delta="+6%" icon={IndianRupee} tone="ok" />
      </div>
      <Panel title="Orders in today's window" sub="Select ready orders to send the WhatsApp alert with a UPI link">
        <DataTable
          rows={rows}
          rowKey={(o) => o.id}
          search={(o) => `${o.id} ${o.customer} ${o.outlet}`}
          searchPlaceholder="Search order, customer or outlet"
          filter={{ get: (o) => o.outlet, options: [...OUTLETS] }}
          bulk={[{ label: "Send ready alerts", run: (k) => { setSent((s) => new Set([...s, ...k])); toast.success(`${k.length} customers told`, { description: "WhatsApp with slot and UPI link." }); desk.log(`${k.length} ready alerts sent`, "ok"); } }]}
          columns={[
            { key: "id", label: "Order", render: (o) => <span className="font-mono text-[12px]">{o.id}</span> },
            { key: "c", label: "Customer", render: (o) => <span className="font-medium">{o.customer}</span>, sort: (o) => o.customer },
            { key: "out", label: "Outlet", render: (o) => <span className="text-d-mute">{o.outlet}</span>, wide: true },
            { key: "p", label: "Promised", render: (o) => <span className={cn("text-[12.5px]", o.late && "font-semibold text-d-late")}>{o.promised}</span> },
            { key: "r", label: "Ready", align: "right", render: (o) => <span className="tnum font-mono">{o.done}/{o.total}</span>, sort: (o) => o.done / o.total },
            { key: "amt", label: "Amount", align: "right", render: (o) => <span className="tnum font-mono">{inr(o.amount)}</span>, sort: (o) => o.amount, wide: true },
            { key: "s", label: "", render: (o) => (sent.has(o.id) ? <Pill tone="ok">Told</Pill> : o.late ? <Pill tone="late">Late</Pill> : o.express ? <Pill tone="accent">Express</Pill> : null) },
          ]}
        />
      </Panel>
      <Panel title="Pickups by hour" sub="WhatsApp bookings, today">
        <Bars height={180} data={["8", "9", "10", "11", "12", "1", "2", "3", "4", "5", "6", "7"].map((label, i) => ({ label, value: [6, 14, 19, 16, 9, 7, 8, 10, 12, 15, 13, 9][i], tone: i < 4 ? ("accent" as const) : ("info" as const) }))} />
      </Panel>
    </div>
  );
}

/* ---------------- Stains & claims ---------------- */

function ClaimsModule({ garments, onDecide }: { garments: Garment[]; onDecide: (decided: boolean) => void }) {
  const desk = useDesk();
  const stains = garments.filter((g) => g.stage === 3);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Claims open" value={CLAIMS.length} hint="₹17,500 asked" icon={ShieldAlert} tone="late" />
        <Stat label="Claims per 1,000 garments" value="0.8" delta="-0.2" deltaGood={false} hint="last 30 days" icon={CheckCheck} tone="ok" />
        <Stat label="Stains removed fully" value="87%" hint="this month, 312 jobs" icon={Droplet} />
      </div>
      <Panel icon={ShieldAlert} title="Claims waiting on Nikhil" sub="Policy pays up to 10× the cleaning charge. Amount shown is Claim Helper's suggested offer.">
        <ApprovalQueue
          items={CLAIMS.map((c) => ({ id: c.id, title: `${c.customer} · ${c.item}`, sub: `${c.issue} · charged ${inr(c.charge)}, asks ${inr(c.ask)}`, amount: inr(c.offer), meta: c.outlet, tone: c.offer < c.ask ? "warn" : "ok" }))}
          approveLabel="Pay offer"
          holdLabel="Call first"
          onDecide={(id, d) => {
            onDecide(!!d);
            if (d) desk.log(`Claim ${id} ${d === "approved" ? "settled" : "held for a call"}`, d === "approved" ? "ok" : "warn");
          }}
        />
      </Panel>
      <Panel title="In spotting now" sub="Basavaraj's queue">
        <ul className="divide-y divide-d-line">
          {stains.map((g) => (
            <li key={g.tag} className="flex flex-wrap items-center gap-3 py-2.5">
              <Droplet className="h-4 w-4 text-d-warn" />
              <div className="min-w-[200px] flex-1">
                <p className="text-[13.5px] font-medium">
                  {g.item} <span className="font-mono text-[11.5px] text-d-mute">{g.tag}</span>
                </p>
                <p className="text-[12px] text-d-mute">
                  {g.stain ?? "Stain"} · {ORDERS[g.order].customer}
                </p>
              </div>
              <Btn
                size="sm"
                variant="soft"
                icon={MessageCircle}
                onClick={() => {
                  toast.success("Customer asked before treatment", { description: `${ORDERS[g.order].customer}: photo and the risk of colour loss, reply to proceed.` });
                  desk.log(`Consent asked for ${g.tag}`, "info");
                }}
              >
                Ask consent
              </Btn>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

/* ---------------- Outlets ---------------- */

function OutletsModule() {
  const sales = [186000, 152000, 112000, 131000, 94000, 71000];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const footfall = [
    [42, 38, 40, 44, 51, 78, 66],
    [55, 49, 52, 58, 63, 92, 81],
    [31, 29, 33, 35, 38, 61, 54],
    [38, 36, 41, 39, 47, 70, 58],
    [26, 24, 27, 29, 31, 49, 44],
    [21, 19, 22, 23, 25, 40, 36],
  ];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Orders this week" value={inr(sales.reduce((a, b) => a + b, 0), { compact: true })} delta="+8%" icon={IndianRupee} tone="ok" />
        <Stat label="Average order" value="₹1,140" delta="+₹60" icon={Shirt} />
        <Stat label="Repeat customers" value="68%" hint="came back within 45 days" icon={Users} tone="info" />
        <Stat label="Late this month" value="14 orders" hint="Malleshwaram 5" icon={AlertTriangle} tone="late" />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <Panel title="Orders by outlet" sub="This week">
          <HBars format={(v) => inr(v, { compact: true })} data={OUTLETS.map((o, i) => ({ label: o, value: sales[i], tone: i === 5 ? ("warn" as const) : ("accent" as const), sub: i === 1 ? "Hotel Lumbini 28%" : undefined }))} />
        </Panel>
        <Panel title="Walk-ins by day" sub="Counter drops per outlet. Click a cell.">
          <HeatGrid rows={[...OUTLETS]} cols={days} values={footfall} onCell={(r, c) => toast(`${OUTLETS[r]} · ${days[c]}`, { description: `${footfall[r][c]} drops at the counter` })} />
        </Panel>
      </div>
    </div>
  );
}
