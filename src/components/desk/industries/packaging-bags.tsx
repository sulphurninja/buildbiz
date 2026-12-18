"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  Boxes,
  CheckCheck,
  Disc3,
  FileImage,
  IndianRupee,
  MessageCircle,
  Package,
  Palette,
  Plug,
  Printer,
  ShoppingBag,
  Truck,
  Users,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Donut, HBars } from "../charts";
import { AgingBar, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Tapi Polypack, Surat. Fictional woven PP, BOPP and
   non-woven bag maker.
   ============================================================ */

const STAGES = ["Cylinder", "Artwork", "Fabric", "Printing", "Lamination", "Cut & stitch", "Bale & dispatch"] as const;
type Stage = (typeof STAGES)[number];
type BagType = "Woven PP" | "BOPP laminated" | "Non-woven";

type Order = {
  id: string;
  buyer: string;
  city: string;
  bag: string;
  type: BagType;
  colours: number;
  qty: number;
  made: number;
  rate: number;
  fabricKg: number;
  issuedKg: number;
  stage: Stage;
  due: number;
  note: string;
};

const typeTone: Record<BagType, Tone> = { "Woven PP": "accent", "BOPP laminated": "warn", "Non-woven": "ok" };

const seedOrders: Order[] = [
  { id: "TP-641", buyer: "Narmada Cement Works", city: "Bharuch", bag: "50 kg cement bag, 1 colour", type: "Woven PP", colours: 1, qty: 240000, made: 162000, rate: 6.8, fabricKg: 17100, issuedKg: 17100, stage: "Cut & stitch", due: 4, note: "Stitching line 2 short of thread. 78,000 bags to go." },
  { id: "TP-644", buyer: "Shree Krishna Rice Mill", city: "Karnal", bag: "25 kg basmati bag, 6 colours", type: "BOPP laminated", colours: 6, qty: 80000, made: 0, rate: 14.5, fabricKg: 6400, issuedKg: 6400, stage: "Lamination", due: 9, note: "Printed BOPP film being laminated onto 70 GSM fabric." },
  { id: "TP-646", buyer: "Kisan Khad Sahakari", city: "Anand", bag: "50 kg fertiliser bag with liner", type: "Woven PP", colours: 2, qty: 120000, made: 0, rate: 9.2, fabricKg: 10900, issuedKg: 6200, stage: "Printing", due: 11, note: "Liner film arriving Thursday. 4,700 kg fabric still to issue." },
  { id: "TP-648", buyer: "Lakhani Saree Emporium", city: "Surat", bag: "D-cut 12×15, 70 GSM", type: "Non-woven", colours: 2, qty: 150000, made: 0, rate: 2.4, fabricKg: 1800, issuedKg: 0, stage: "Artwork", due: 8, note: "Proof v3 sent Monday. Buyer wants the logo 20% bigger." },
  { id: "TP-649", buyer: "Gopal Chakki Atta", city: "Rajkot", bag: "10 kg atta bag, 4 colours", type: "BOPP laminated", colours: 4, qty: 100000, made: 0, rate: 7.6, fabricKg: 3570, issuedKg: 0, stage: "Cylinder", due: 16, note: "4 cylinders at Ahmedabad Gravure, ready Saturday." },
  { id: "TP-638", buyer: "Sahyadri Sugar", city: "Kolhapur", bag: "50 kg sugar bag with HDPE liner", type: "Woven PP", colours: 2, qty: 200000, made: 200000, rate: 8.1, fabricKg: 16700, issuedKg: 16700, stage: "Bale & dispatch", due: 1, note: "400 bales of 500. Truck GJ 05 BX 7721 loading." },
  { id: "TP-651", buyer: "Sapna Mall", city: "Vapi", bag: "Loop handle 16×18, 90 GSM", type: "Non-woven", colours: 1, qty: 50000, made: 0, rate: 6.5, fabricKg: 1250, issuedKg: 0, stage: "Fabric", due: 7, note: "Needs red 90 GSM non-woven; 820 kg in stock." },
];

type Roll = { id: string; kind: "Woven PP fabric" | "Non-woven" | "BOPP film" | "Liner film"; spec: string; kg: number; status: "In godown" | "Issued" | "Reserved"; forOrder?: string };
const seedRolls: Roll[] = [
  { id: "R-7710", kind: "Woven PP fabric", spec: "22 in, 70 GSM, white", kg: 8400, status: "In godown" },
  { id: "R-7711", kind: "Woven PP fabric", spec: "24 in, 80 GSM, white", kg: 4700, status: "Reserved", forOrder: "TP-646" },
  { id: "R-7712", kind: "Woven PP fabric", spec: "20 in, 60 GSM, white", kg: 3200, status: "In godown" },
  { id: "R-7715", kind: "Non-woven", spec: "70 GSM, white", kg: 2600, status: "In godown" },
  { id: "R-7716", kind: "Non-woven", spec: "90 GSM, red", kg: 820, status: "In godown" },
  { id: "R-7717", kind: "Non-woven", spec: "90 GSM, navy", kg: 1140, status: "In godown" },
  { id: "R-7720", kind: "BOPP film", spec: "18 micron, transparent", kg: 1900, status: "In godown" },
  { id: "R-7721", kind: "BOPP film", spec: "18 micron, metallised", kg: 460, status: "Reserved", forOrder: "TP-649" },
  { id: "R-7724", kind: "Liner film", spec: "HDPE 40 micron", kg: 0, status: "In godown" },
];

type Proof = { id: string; order: string; buyer: string; version: string; sent: string; comment: string; state: "Waiting" | "Changes" | "Approved" };
const seedProofs: Proof[] = [
  { id: "AW-311", order: "TP-648", buyer: "Lakhani Saree Emporium", version: "v3", sent: "Mon", comment: "Logo 20% bigger, add Instagram handle", state: "Changes" },
  { id: "AW-312", order: "TP-649", buyer: "Gopal Chakki Atta", version: "v2", sent: "Tue", comment: "Approved on WhatsApp, FSSAI number checked", state: "Approved" },
  { id: "AW-314", order: "TP-652", buyer: "Rajhans Pulses", version: "v1", sent: "Today", comment: "No reply yet", state: "Waiting" },
  { id: "AW-315", order: "TP-653", buyer: "Mehsana Dudh Mandali", version: "v1", sent: "Yesterday", comment: "Wants Gujarati text on the back", state: "Changes" },
  { id: "AW-316", order: "TP-654", buyer: "Hari Om Masala", version: "v2", sent: "Fri", comment: "No reply in 5 days", state: "Waiting" },
];

const cylinders = [
  { set: "CY-88", buyer: "Shree Krishna Rice Mill", colours: 6, lastUsed: "This week", rack: "A-3" },
  { set: "CY-91", buyer: "Gopal Chakki Atta", colours: 4, lastUsed: "Being engraved", rack: "—" },
  { set: "CY-72", buyer: "Hari Om Masala", colours: 5, lastUsed: "Aug", rack: "B-1" },
  { set: "CY-65", buyer: "Rajhans Pulses", colours: 3, lastUsed: "Jun", rack: "B-4" },
];

const team: TeamMember[] = [
  { name: "Bhavesh Gajera", role: "Owner", status: "Busy", load: 90, focus: "Rice mill BOPP run and the Lakhani proof", tasks: [{ title: "Sign off TP-644 colour", due: "11:00" }, { title: "Liner film supplier call", due: "12:30" }, { title: "Bank: CC limit", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2009" },
  { name: "Kiran Vasava", role: "Printing & lamination", status: "On floor", load: 86, focus: "TP-646 flexo print, TP-644 lamination", tasks: [{ title: "Colour match TP-644", due: "10:30", done: true }, { title: "Lamination bond test", due: "2:00" }], week: [1, 1, 1, 1, 1, 1], since: "2013" },
  { name: "Ramesh Chaudhari", role: "Cutting & stitching", status: "On floor", load: 88, focus: "TP-641 cement bags, 78,000 to go", tasks: [{ title: "Thread from Sumit Yarns", due: "1:00" }], week: [1, 1, 1, 1, 1, 1], since: "2011" },
  { name: "Pooja Shah", role: "Artwork & buyer approvals", status: "Busy", load: 74, focus: "Lakhani v4 proof", tasks: [{ title: "Lakhani v4", due: "12:00" }, { title: "Mehsana Gujarati back panel", due: "4:00" }], week: [1, 1, 1, 1, 0, 1], since: "2019" },
  { name: "Salim Pathan", role: "Godown & dispatch", status: "On floor", load: 70, focus: "Sahyadri bales on GJ 05 BX 7721", tasks: [{ title: "E-way bill Sahyadri", due: "11:30", done: true }, { title: "Roll count", due: "6:00" }], week: [1, 1, 1, 1, 1, 1], since: "2015" },
  { name: "Nirali Mehta", role: "Accounts", status: "Busy", load: 60, focus: "Buyer dues and GST", tasks: [{ title: "Narmada Cement reminder", due: "5:00" }], week: [1, 1, 1, 1, 1, 0], since: "2020" },
];

const agents: WorkforceAgent[] = [
  { name: "Roll Planner", role: "Matches orders to rolls in the godown", icon: Disc3, status: "Needs you", runsToday: 8, hoursSaved: 3.5, accuracy: 95, last: "9 min ago", skills: ["Roll stock", "GSM math", "Purchase drafts"], schedule: "On every new order and issue", inbox: [{ title: "Sapna Mall needs 1,250 kg red 90 GSM", detail: "Only 820 kg in stock. Drafted a PO for 500 kg from Ambika Non-Woven, Ahmedabad." }], log: ["Reserved R-7711 for TP-646", "HDPE liner stock is zero for TP-646", "Flagged R-7710 22 in as slow-moving"] },
  { name: "Proof Chaser", role: "Sends artwork proofs and chases buyer approvals", icon: FileImage, status: "Running", runsToday: 6, hoursSaved: 3, accuracy: 92, last: "25 min ago", skills: ["WhatsApp", "Artwork", "Cylinder register"], schedule: "Every 4 hours", log: ["Reminded Hari Om Masala, 5 days no reply", "Got Gopal Atta approval on WhatsApp", "Queued Lakhani v4"] },
  { name: "Line Counter", role: "Counts bags off the cutting and stitching lines", icon: ShoppingBag, status: "Running", runsToday: 11, hoursSaved: 2.5, accuracy: 97, last: "just now", skills: ["Counters", "Bales", "Rejects"], schedule: "Every 30 min", log: ["TP-641: 162,000 of 240,000", "Line 2 slowed for thread", "400 Sahyadri bales tallied"] },
  { name: "Dues Collector", role: "Follows up buyer payments", icon: IndianRupee, status: "Running", runsToday: 3, hoursSaved: 2, accuracy: 90, last: "1 h ago", skills: ["Tally", "WhatsApp", "Ageing"], schedule: "Daily 5 PM", log: ["Narmada Cement promised RTGS Monday", "Sent ledger to Kisan Khad"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Sales, roll purchases and buyer ledgers.", synced: "5 min ago", records: "7,880 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Artwork proofs and buyer approvals.", synced: "just now", records: "1,120 chats", mark: "W", color: "#1f9d55" },
  { name: "Line counters", category: "Production", status: "Syncing", detail: "Bag counts from 3 cutting & stitching lines.", synced: "live", records: "3 lines", mark: "LC", color: "#0e7490" },
  { name: "IndiaMART", category: "Leads", status: "Connected", detail: "Bulk bag enquiries with size and quantity.", synced: "20 min ago", records: "52 leads", mark: "IM", color: "#2e3192" },
  { name: "Google Drive", category: "Artwork", status: "Connected", detail: "Proof PDFs and cylinder files.", synced: "1 h ago", records: "640 files", mark: "GD", color: "#0f9d58" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "packaging-bags",
  company: "Tapi Polypack",
  brand: "Tapi",
  city: "Surat",
  state: "GJ",
  icon: ShoppingBag,
  tagline: "Woven PP, BOPP and non-woven bags · 3 cutting lines · 9 lakh bags a month · 58 people",
  owner: { name: "Bhavesh Gajera", first: "Bhavesh", initials: "BG", role: "Owner" },
  theme: {
    variant: "atelier",
    paper: "#f2f7f8",
    panel: "#ffffff",
    sunk: "#e7eff1",
    ink: "#102a33",
    mute: "#5b717a",
    line: "#d9e5e8",
    accent: "#0e7490",
    accentInk: "#ffffff",
    soft: "#e0f0f4",
    ok: "#2f8a5f",
    warn: "#c27c0e",
    late: "#c0392b",
    info: "#4a5fa8",
    heading: "display",
  },
  pulse: [
    { label: "Orders running", value: "7", delta: "+1", trend: [5, 5, 6, 6, 6, 7, 7], module: "board" },
    { label: "Bags made today", value: "31,400", delta: "+4%", trend: [4, 9, 14, 19, 24, 28, 31.4], tone: "ok", module: "board" },
    { label: "Proofs waiting", value: "4", delta: "+1", good: false, trend: [2, 3, 3, 4, 3, 3, 4], tone: "warn", module: "artwork" },
    { label: "Buyer dues", value: "₹42.8 L", delta: "-5%", trend: [47, 46, 45, 45, 44, 43, 42.8], tone: "info", module: "dispatch" },
  ],
  agenda: [
    { at: 9, title: "Line start", detail: "Line 2 waiting for thread", tone: "warn", module: "board" },
    { at: 10.5, title: "Colour OK on TP-644", detail: "6-colour basmati bag", tone: "accent", module: "board" },
    { at: 12, title: "Proof review", detail: "Lakhani v4, Mehsana back panel", count: 2, tone: "info", module: "artwork" },
    { at: 15, title: "Roll purchase", detail: "Red non-woven, HDPE liner", count: 2, tone: "late", module: "rolls" },
    { at: 17.5, title: "Dispatch close", detail: "Sahyadri 400 bales", tone: "ok", module: "dispatch" },
  ],
  activity: [
    { time: "11:45 AM", text: "Line Counter: TP-641 crossed 1,62,000 bags", tone: "ok" },
    { time: "11:10 AM", text: "Gopal Chakki Atta approved proof v2 on WhatsApp", tone: "ok" },
    { time: "10:35 AM", text: "Lakhani wants the logo 20% bigger, v4 needed", tone: "warn" },
    { time: "10:00 AM", text: "Sahyadri e-way bill raised, 400 bales", tone: "info" },
    { time: "9:20 AM", text: "Line 2 stopped 25 min: stitching thread out", tone: "late" },
  ],
  asks: [
    { q: "Which orders are at risk?", a: "Two.\n\n• TP-648 Lakhani Saree Emporium (due in 8 days): still on artwork, v3 came back with changes. Non-woven needs 3 days from approval, so v4 must be approved by Friday.\n• TP-646 Kisan Khad (due in 11 days): HDPE liner stock is zero and the film arrives Thursday.\n\nTP-641 Narmada Cement is fine if Line 2 gets thread today: 78,000 bags at about 26,000 a day.", sources: ["Roll-to-bag board", "Roll stock"] },
    { q: "Do we have the rolls for Sapna Mall?", a: "No. They need 1,250 kg of red 90 GSM non-woven and we have 820 kg (R-7716). Roll Planner drafted a 500 kg PO to Ambika Non-Woven, Ahmedabad at ₹138/kg, delivery in 2 days.", sources: ["Roll stock"] },
    { q: "How much is the order book worth?", a: "₹69.6 L across 7 running orders. The biggest are Narmada Cement (₹16.3 L) and Sahyadri Sugar (₹16.2 L, dispatching today). Shree Krishna Rice Mill's BOPP bags carry the best rate at ₹14.5 a bag.", sources: ["Orders"] },
    { q: "Which buyers haven't replied on artwork?", a: "Hari Om Masala (v2, 5 days, no reply) and Rajhans Pulses (v1, sent today). Hari Om's 5-colour cylinders are already on rack B-1, so we can print within a day of their OK.", sources: ["Artwork approvals", "Cylinder register"] },
    { q: "Who owes us money?", a: "₹42.8 L across 8 buyers. Narmada Cement ₹11.2 L at 52 days (RTGS promised Monday), Kisan Khad ₹7.4 L at 38 days, and Hari Om Masala ₹3.1 L at 96 days, the oldest.", sources: ["Tally", "Dues Collector"] },
  ],
  run: {
    label: "Runs every 30 minutes. You can also run it now.",
    title: "Roll Planner",
    steps: [
      { text: "Read 7 orders and their stage", result: "1 in artwork, 1 at cylinders" },
      { text: "Match fabric needs to rolls in the godown", result: "Red 90 GSM short 430 kg" },
      { text: "Check films and liners", result: "HDPE liner nil for TP-646" },
      { text: "Read line counters", result: "31,400 bags today, Line 2 slow" },
      { text: "Draft POs and buyer nudges", result: "2 POs, 2 proof reminders" },
    ],
    outcome: "Order 500 kg red non-woven and confirm the HDPE liner for Thursday. Get Lakhani's v4 approved by Friday or TP-648 slips.",
    actions: ["PO red 90 GSM non-woven", "Confirm liner film Thursday", "Send Lakhani v4 proof"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function PackagingBagsDesk() {
  const [orders, setOrders] = React.useState(seedOrders);
  const [proofs, setProofs] = React.useState(seedProofs);

  const modules: DeskModule[] = [
    {
      id: "board",
      label: "Roll to bag",
      title: "Roll-to-bag board",
      blurb: "Every order from printing cylinder to bale: roll used, bags made, stage by stage",
      icon: ShoppingBag,
      notes: ["Each row is an order. The roll on the left shrinks as fabric is issued; the bags on the right fill as they come off the line.", "Click an order to move it on, send a proof or issue a roll."],
      render: () => <BoardHome orders={orders} setOrders={setOrders} />,
    },
    { id: "rolls", label: "Roll stock", count: seedRolls.filter((r) => r.kg < 1000).length, title: "Roll stock", blurb: "Fabric, non-woven, BOPP and liner rolls in the godown", icon: Disc3, render: () => <RollsTab /> },
    { id: "artwork", label: "Artwork", count: proofs.filter((p) => p.state !== "Approved").length, title: "Artwork & cylinders", blurb: "Buyer proofs waiting for an OK and the cylinder register", icon: Palette, render: () => <ArtworkTab proofs={proofs} setProofs={setProofs} /> },
    { id: "dispatch", label: "Dispatch & dues", title: "Dispatch & dues", blurb: "Bales out the gate and what buyers owe", icon: Truck, render: () => <DispatchTab orders={orders} /> },
    { id: "team", label: "People", title: "People", blurb: "Printing, stitching, artwork, godown and accounts", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents planning rolls, chasing proofs and counting bags", icon: Zap, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "Tally, WhatsApp, line counters and IndiaMART", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: roll-to-bag board ---------------- */

function RollGlyph({ left, total, tone }: { left: number; total: number; tone: Tone }) {
  const r = 8 + Math.sqrt(Math.max(0, left) / Math.max(1, total)) * 18;
  const rings = Math.max(1, Math.round(r / 5));
  return (
    <svg viewBox="0 0 56 56" className="h-14 w-14 shrink-0">
      <circle cx="28" cy="28" r={r} fill={`var(--d-${tone})`} fillOpacity="0.18" stroke={`var(--d-${tone})`} strokeWidth="1.5" style={{ transition: "r 600ms ease" }} />
      {Array.from({ length: rings }, (_, i) => (
        <circle key={i} cx="28" cy="28" r={Math.max(5, r - (i + 1) * 4)} fill="none" stroke={`var(--d-${tone})`} strokeOpacity="0.35" />
      ))}
      <circle cx="28" cy="28" r="4" fill="var(--d-panel)" stroke={`var(--d-${tone})`} />
    </svg>
  );
}

function BagGlyphs({ made, qty, tone }: { made: number; qty: number; tone: Tone }) {
  const filled = Math.round((made / qty) * 10);
  return (
    <div className="flex gap-[3px]">
      {Array.from({ length: 10 }, (_, i) => (
        <svg key={i} viewBox="0 0 12 16" className="h-5 w-[14px]">
          <path d="M2 4 L10 4 L11 15 L1 15 Z" fill={i < filled ? `var(--d-${tone})` : "var(--d-sunk)"} stroke={i < filled ? `var(--d-${tone})` : "var(--d-line)"} strokeWidth="0.8" />
          <path d="M4 4 Q6 0 8 4" fill="none" stroke={i < filled ? `var(--d-${tone})` : "var(--d-line)"} strokeWidth="0.9" />
        </svg>
      ))}
    </div>
  );
}

function BoardHome({ orders, setOrders }: { orders: Order[]; setOrders: React.Dispatch<React.SetStateAction<Order[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [type, setType] = React.useState<"All" | BagType>("All");
  const bagsToday = useDrift(31400, 120, 2200);
  const order = orders.find((o) => o.id === open) ?? null;
  const shown = orders.filter((o) => type === "All" || o.type === type);
  const value = orders.reduce((a, o) => a + o.qty * o.rate, 0);

  function advance(o: Order) {
    const i = STAGES.indexOf(o.stage);
    if (i >= STAGES.length - 1) return;
    const next = STAGES[i + 1];
    setOrders((cur) =>
      cur.map((x) =>
        x.id === o.id
          ? { ...x, stage: next, issuedKg: next === "Printing" || next === "Fabric" ? x.fabricKg : x.issuedKg, made: next === "Bale & dispatch" ? x.qty : next === "Cut & stitch" ? Math.round(x.qty * 0.1) : x.made }
          : x,
      ),
    );
    toast.success(`${o.id} moved to ${next}`, { description: `${o.buyer} gets an update on WhatsApp` });
    desk.log(`${o.id} ${o.buyer}: ${next}`, "info");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Order book" value={inr(value, { compact: true })} hint={`${orders.length} orders running`} icon={Package} trend={[52, 55, 58, 61, 64, 66, value / 1e5]} />
        <Stat label="Bags made today" value={Math.round(bagsToday).toLocaleString("en-IN")} delta="+4%" hint="3 lines" icon={ShoppingBag} tone="ok" trend={[4000, 9000, 14000, 19000, 24000, 28000, bagsToday]} />
        <Stat label="Fabric still to issue" value={`${(orders.reduce((a, o) => a + o.fabricKg - o.issuedKg, 0) / 1000).toFixed(1)} t`} hint="from godown rolls" icon={Disc3} tone="info" />
        <Stat label="Waiting on buyer artwork" value={orders.filter((o) => o.stage === "Artwork").length} hint="Lakhani v4" icon={FileImage} tone="warn" />
      </div>
      <Panel live title="Roll-to-bag board" sub="Roll left to issue · where the order is · bags made against the order">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Segmented size="sm" options={["All", "Woven PP", "BOPP laminated", "Non-woven"] as const} value={type} onChange={setType} />
          <div className="hidden gap-1 text-[10.5px] text-d-mute md:flex">
            {STAGES.map((st) => (
              <span key={st} className="w-[68px] text-center">
                {st}
              </span>
            ))}
          </div>
        </div>
        <ul className="divide-y divide-d-line">
          {shown.map((o) => {
            const at = STAGES.indexOf(o.stage);
            const tone = typeTone[o.type];
            return (
              <li key={o.id}>
                <button type="button" onClick={() => setOpen(o.id)} className="grid w-full items-center gap-3 py-3 text-left transition-colors hover:bg-d-sunk/50 md:grid-cols-[56px_minmax(0,1fr)_auto_160px]">
                  <RollGlyph left={o.fabricKg - o.issuedKg} total={o.fabricKg} tone={tone} />
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-[13.5px] font-semibold">
                      <span className="font-mono text-[11.5px] text-d-mute">{o.id}</span>
                      <span className="truncate">{o.buyer}</span>
                      {o.due <= 4 && <Pill tone="late">{o.due}d</Pill>}
                    </p>
                    <p className="truncate text-[12px] text-d-mute">
                      {o.bag} · {o.qty.toLocaleString("en-IN")} bags · {(o.fabricKg - o.issuedKg).toLocaleString("en-IN")} kg roll to issue
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {STAGES.map((st, i) => (
                      <span key={st} title={st} className="h-2.5 w-[68px] rounded-full transition-colors" style={{ background: i < at ? `var(--d-${tone})` : i === at ? `color-mix(in oklab, var(--d-${tone}) 55%, var(--d-panel))` : "var(--d-sunk)", outline: i === at ? `1.5px solid var(--d-${tone})` : "none", outlineOffset: 1 }} />
                    ))}
                  </div>
                  <div>
                    <BagGlyphs made={o.made} qty={o.qty} tone={tone} />
                    <p className="mt-0.5 font-mono text-[10.5px] text-d-mute">
                      {o.made.toLocaleString("en-IN")} / {o.qty.toLocaleString("en-IN")}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel icon={Disc3} title="Rolls in the godown" sub="kg by type" action={<Btn size="sm" icon={ArrowRight} onClick={() => desk.goTab("rolls")}>Roll stock</Btn>}>
          <Donut
            segments={[
              { label: "Woven PP fabric", value: 16300, tone: "accent" },
              { label: "Non-woven", value: 4560, tone: "ok" },
              { label: "BOPP film", value: 2360, tone: "warn" },
            ]}
            center="23.2 t"
            sub="on hand"
          />
        </Panel>
        <Panel icon={FileImage} title="Proofs with buyers" sub="Printing can't start without an OK" action={<Btn size="sm" icon={ArrowRight} onClick={() => desk.goTab("artwork")}>Artwork</Btn>}>
          <ul className="space-y-2.5 text-[13px]">
            {seedProofs
              .filter((p) => p.state !== "Approved")
              .map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate">
                    {p.buyer} <span className="text-d-mute">· {p.version}</span>
                  </span>
                  <Pill tone={p.state === "Changes" ? "warn" : "info"}>{p.state === "Changes" ? "Changes asked" : `Sent ${p.sent}`}</Pill>
                </li>
              ))}
          </ul>
        </Panel>
      </div>

      <Sheet
        open={!!order}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={order ? `${order.type} · ${order.colours} colour${order.colours > 1 ? "s" : ""}` : ""}
        title={order ? `${order.id} · ${order.buyer}` : ""}
        sub={order ? `${order.city} · ${order.bag} · due in ${order.due} days` : ""}
        footer={
          order && (
            <>
              <Btn icon={MessageCircle} onClick={() => { toast.success(`Status sent to ${order.buyer}`, { description: `${order.made.toLocaleString("en-IN")} of ${order.qty.toLocaleString("en-IN")} bags, stage ${order.stage}` }); desk.log(`Status sent to ${order.buyer}`, "info"); }}>
                Update buyer
              </Btn>
              <Btn
                icon={Disc3}
                disabled={order.issuedKg >= order.fabricKg}
                onClick={() => {
                  setOrders((cur) => cur.map((x) => (x.id === order.id ? { ...x, issuedKg: x.fabricKg } : x)));
                  toast.success(`${(order.fabricKg - order.issuedKg).toLocaleString("en-IN")} kg issued to ${order.id}`, { description: "Roll tags scanned out of the godown" });
                  desk.log(`Roll issued to ${order.id}`, "ok");
                }}
              >
                Issue roll
              </Btn>
              <Btn variant="solid" icon={ArrowRight} disabled={order.stage === "Bale & dispatch"} onClick={() => advance(order)}>
                Next stage
              </Btn>
            </>
          )
        }
      >
        {order && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <RollGlyph left={order.fabricKg - order.issuedKg} total={order.fabricKg} tone={typeTone[order.type]} />
              <div className="flex-1">
                <BagGlyphs made={order.made} qty={order.qty} tone={typeTone[order.type]} />
                <Meter className="mt-2" value={order.made} max={order.qty} tone={typeTone[order.type]} />
              </div>
            </div>
            <KV
              items={[
                { k: "Order value", v: inr(order.qty * order.rate) },
                { k: "Rate", v: `₹${order.rate} a bag` },
                { k: "Fabric needed", v: `${order.fabricKg.toLocaleString("en-IN")} kg` },
                { k: "Issued so far", v: `${order.issuedKg.toLocaleString("en-IN")} kg` },
                { k: "Bags per kg", v: (order.qty / order.fabricKg).toFixed(1) },
                { k: "Stage", v: order.stage },
              ]}
            />
            <p className="rounded-[12px] bg-d-soft px-3 py-2.5 text-[13px]">{order.note}</p>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Roll stock ---------------- */

function RollsTab() {
  const desk = useDesk();
  const [rolls, setRolls] = React.useState(seedRolls);
  const [ordered, setOrdered] = React.useState<Set<string>>(new Set());
  return (
    <div className="space-y-5">
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Rolls" sub="Scanned in and out by roll tag">
          <DataTable
            rows={rolls}
            rowKey={(r) => r.id}
            search={(r) => `${r.id} ${r.kind} ${r.spec}`}
            searchPlaceholder="Search roll, GSM or colour"
            filter={{ get: (r) => r.kind, options: ["Woven PP fabric", "Non-woven", "BOPP film", "Liner film"] }}
            columns={[
              { key: "id", label: "Roll", render: (r) => <span className="font-mono text-[12px]">{r.id}</span> },
              { key: "k", label: "Type", render: (r) => r.kind, sort: (r) => r.kind },
              { key: "s", label: "Spec", render: (r) => <span className="text-d-mute">{r.spec}</span> },
              { key: "kg", label: "kg", align: "right", render: (r) => <span className={`tnum font-mono ${r.kg < 1000 ? "text-d-late" : ""}`}>{r.kg.toLocaleString("en-IN")}</span>, sort: (r) => r.kg },
              { key: "st", label: "Status", render: (r) => <Pill tone={r.status === "Reserved" ? "info" : r.status === "Issued" ? "ok" : "neutral"}>{r.status}{r.forOrder ? ` · ${r.forOrder}` : ""}</Pill> },
              {
                key: "a",
                label: "",
                align: "right",
                render: (r) =>
                  r.kg < 1000 ? (
                    ordered.has(r.id) ? (
                      <Pill tone="ok">PO raised</Pill>
                    ) : (
                      <Btn size="sm" variant="soft" onClick={() => { setOrdered((s) => new Set(s).add(r.id)); toast.success(`PO raised for ${r.spec}`, { description: r.kind === "Liner film" ? "Gujarat Polyfilms · 2,400 kg · Thursday" : "Ambika Non-Woven · 500 kg · 2 days" }); desk.log(`PO raised for ${r.spec}`, "info"); }}>
                        Reorder
                      </Btn>
                    )
                  ) : r.status === "In godown" ? (
                    <Btn size="sm" onClick={() => { setRolls((cur) => cur.map((x) => (x.id === r.id ? { ...x, status: "Issued" } : x))); toast.success(`${r.id} issued to printing`); desk.log(`${r.id} issued to printing`, "ok"); }}>
                      Issue
                    </Btn>
                  ) : null,
              },
            ]}
          />
        </Panel>
        <Panel icon={Boxes} title="Stock against orders" sub="kg needed in the next 2 weeks vs on hand">
          <HBars
            format={(v) => `${v.toLocaleString("en-IN")} kg`}
            data={[
              { label: "Woven PP, 24 in 80 GSM", sub: "need 4,700", value: 4700, tone: "ok" },
              { label: "Non-woven red 90 GSM", sub: "need 1,250", value: 820, tone: "late" },
              { label: "Non-woven white 70 GSM", sub: "need 1,800", value: 2600, tone: "ok" },
              { label: "BOPP metallised", sub: "need 420", value: 460, tone: "warn" },
              { label: "HDPE liner", sub: "need 2,400", value: 0, tone: "late" },
            ]}
          />
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- Artwork ---------------- */

function ArtworkTab({ proofs, setProofs }: { proofs: Proof[]; setProofs: React.Dispatch<React.SetStateAction<Proof[]>> }) {
  const desk = useDesk();
  const tone: Record<Proof["state"], Tone> = { Waiting: "info", Changes: "warn", Approved: "ok" };
  function patch(id: string, p: Partial<Proof>, msg: string) {
    setProofs((cur) => cur.map((x) => (x.id === id ? { ...x, ...p } : x)));
    toast.success(msg);
    desk.log(msg, p.state === "Approved" ? "ok" : "info");
  }
  return (
    <div className="space-y-5">
      <Panel title="Buyer proofs" sub="Every proof goes on WhatsApp as a PDF with a one-tap OK">
        <ul className="divide-y divide-d-line">
          {proofs.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
              <span className="flex h-12 w-10 shrink-0 items-center justify-center rounded-[6px] border border-d-line bg-d-sunk">
                <FileImage className="h-4 w-4 text-d-accent" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-medium">
                  {p.buyer} <span className="font-mono text-[11.5px] text-d-mute">· {p.order} · {p.version}</span>
                </p>
                <p className="text-[12px] text-d-mute">
                  Sent {p.sent} · {p.comment}
                </p>
              </div>
              <Pill tone={tone[p.state]}>{p.state}</Pill>
              {p.state !== "Approved" && (
                <span className="inline-flex gap-1.5">
                  {p.state === "Changes" ? (
                    <Btn size="sm" icon={Printer} onClick={() => patch(p.id, { state: "Waiting", version: `v${Number(p.version.slice(1)) + 1}`, sent: "Today", comment: "New proof sent" }, `${p.buyer}: ${`v${Number(p.version.slice(1)) + 1}`} proof sent`)}>
                      Send new proof
                    </Btn>
                  ) : (
                    <Btn size="sm" icon={MessageCircle} onClick={() => patch(p.id, { comment: "Reminder sent just now" }, `Reminder sent to ${p.buyer}`)}>
                      Remind
                    </Btn>
                  )}
                  <Btn size="sm" variant="solid" icon={CheckCheck} onClick={() => patch(p.id, { state: "Approved", comment: "Approved, cylinder or plate can be made" }, `${p.buyer} artwork approved`)}>
                    Mark OK
                  </Btn>
                </span>
              )}
            </li>
          ))}
        </ul>
      </Panel>
      <Panel icon={Palette} title="Cylinder register" sub="Gravure cylinders for BOPP bags, kept per buyer">
        <DataTable
          rows={cylinders}
          rowKey={(c) => c.set}
          dense
          columns={[
            { key: "s", label: "Set", render: (c) => <span className="font-mono">{c.set}</span> },
            { key: "b", label: "Buyer", render: (c) => c.buyer },
            { key: "c", label: "Colours", align: "right", render: (c) => <span className="tnum font-mono">{c.colours}</span> },
            { key: "u", label: "Last used", render: (c) => <span className="text-d-mute">{c.lastUsed}</span> },
            { key: "r", label: "Rack", render: (c) => <span className="font-mono">{c.rack}</span> },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Dispatch & dues ---------------- */

function DispatchTab({ orders }: { orders: Order[] }) {
  const desk = useDesk();
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  const buyers = [
    { name: "Narmada Cement Works", amount: 1120000, days: 52 },
    { name: "Kisan Khad Sahakari", amount: 740000, days: 38 },
    { name: "Sahyadri Sugar", amount: 980000, days: 21 },
    { name: "Shree Krishna Rice Mill", amount: 580000, days: 14 },
    { name: "Hari Om Masala", amount: 310000, days: 96 },
    { name: "Lakhani Saree Emporium", amount: 220000, days: 44 },
    { name: "Gopal Chakki Atta", amount: 190000, days: 9 },
    { name: "Rajhans Pulses", amount: 140000, days: 67 },
  ];
  const ready = orders.filter((o) => o.stage === "Bale & dispatch");
  return (
    <div className="space-y-5">
      <div className="grid gap-6 xl:grid-cols-[1fr_1.3fr]">
        <Panel icon={Truck} title="At the gate" sub="Baled and ready">
          {ready.length === 0 && <p className="text-[13px] text-d-mute">Nothing baled yet.</p>}
          <ul className="space-y-3">
            {ready.map((o) => (
              <li key={o.id} className="rounded-[12px] border border-d-line p-3">
                <p className="text-[13.5px] font-semibold">
                  {o.buyer} <span className="font-mono text-[11.5px] text-d-mute">{o.id}</span>
                </p>
                <p className="text-[12px] text-d-mute">
                  {Math.round(o.qty / 500)} bales of 500 · {o.city}
                </p>
                <Btn
                  size="sm"
                  className="mt-2"
                  variant="solid"
                  icon={Truck}
                  disabled={sent.has(o.id)}
                  onClick={() => {
                    setSent((s) => new Set(s).add(o.id));
                    toast.success(`${o.id} dispatched`, { description: `E-way bill and LR sent to ${o.buyer}` });
                    desk.log(`${o.id} dispatched to ${o.city}`, "ok");
                  }}
                >
                  {sent.has(o.id) ? "Dispatched" : "Dispatch"}
                </Btn>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel icon={IndianRupee} title="Buyer dues" sub="₹42.8 L across 8 buyers">
          <AgingBar
            format={(v) => inr(v, { compact: true })}
            buckets={[
              { label: "Under 30 days", value: 1750000, tone: "ok" },
              { label: "30–60 days", value: 2080000, tone: "warn" },
              { label: "Over 60 days", value: 450000, tone: "late" },
            ]}
          />
          <div className="mt-5">
            <HBars
              format={(v) => inr(v, { compact: true })}
              data={buyers.map((b) => ({ label: b.name, sub: `${b.days}d`, value: b.amount, tone: (b.days > 60 ? "late" : b.days > 30 ? "warn" : "ok") as Tone }))}
              onSelect={(l) => {
                toast.success(`Ledger and reminder sent to ${l}`);
                desk.log(`Reminder sent to ${l}`, "info");
              }}
            />
          </div>
        </Panel>
      </div>
    </div>
  );
}
