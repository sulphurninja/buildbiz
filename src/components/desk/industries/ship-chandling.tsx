"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Anchor,
  ClipboardCheck,
  FileCheck2,
  IndianRupee,
  Lock,
  MessageCircle,
  PackageCheck,
  Plug,
  Sailboat,
  Send,
  Ship,
  Timer,
  Users,
  Wine,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { HBars } from "../charts";
import { AgingBar, ApprovalQueue, DataTable, Gantt, type GanttRow } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useNow } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Kalinga Marine Supplies, Visakhapatnam. Fictional ship
   chandler. Hours are relative to now; the board spans −12h to +60h.
   ============================================================ */

const FROM = -12;
const TO = 60;

type SupplyStage = "Requisition in" | "Quoted" | "Confirmed" | "Packed" | "On launch" | "Delivered";
const STAGES: SupplyStage[] = ["Requisition in", "Quoted", "Confirmed", "Packed", "On launch", "Delivered"];
const stageTone: Record<SupplyStage, Tone> = { "Requisition in": "info", Quoted: "warn", Confirmed: "accent", Packed: "accent", "On launch": "ok", Delivered: "neutral" };

type Line = { cat: "Fresh provisions" | "Dry provisions" | "Bonded" | "Deck stores" | "Engine stores" | "Cabin stores"; item: string; qty: string; value: number };
type Vessel = {
  id: string;
  name: string;
  type: string;
  flag: string;
  eta: number;
  etd: number;
  berth: string;
  agent: string;
  master: string;
  crew: number;
  stage: SupplyStage;
  deliverAt?: number;
  lines: Line[];
};

const seedVessels: Vessel[] = [
  {
    id: "V1", name: "MT Eastern Lotus", type: "Product tanker", flag: "Singapore", eta: -20, etd: 4, berth: "OR-1 oil berth", agent: "Coromandel Maritime", master: "Capt. R. Fernandes", crew: 22, stage: "Delivered", deliverAt: -3,
    lines: [
      { cat: "Fresh provisions", item: "Vegetables, fruit, eggs (7 days)", qty: "610 kg", value: 98400 },
      { cat: "Dry provisions", item: "Rice, atta, dal, oil", qty: "420 kg", value: 61200 },
      { cat: "Engine stores", item: "Purifier gaskets, filters", qty: "18 pcs", value: 84600 },
    ],
  },
  {
    id: "V2", name: "MT Coral Sapphire", type: "Chemical tanker", flag: "Marshall Is.", eta: -6, etd: 18, berth: "Outer anchorage", agent: "Seaways Shipping Agency", master: "Capt. D. Ionescu", crew: 21, stage: "Packed", deliverAt: 2,
    lines: [
      { cat: "Fresh provisions", item: "Fresh meat, fish, vegetables", qty: "540 kg", value: 142800 },
      { cat: "Bonded", item: "Whisky 24 × 1 L, cigarettes 20 cartons", qty: "Bond", value: 86400 },
      { cat: "Deck stores", item: "Mooring rope 64 mm × 220 m", qty: "2 coils", value: 212000 },
      { cat: "Cabin stores", item: "Linen, towels, toiletries", qty: "21 sets", value: 38600 },
    ],
  },
  {
    id: "V3", name: "MV Ocean Pride", type: "Capesize bulk carrier", flag: "Panama", eta: 3, etd: 39, berth: "EQ-8 iron ore", agent: "Seaways Shipping Agency", master: "Capt. L. Wei", crew: 24, stage: "Confirmed", deliverAt: 9,
    lines: [
      { cat: "Fresh provisions", item: "Vegetables, fruit, chicken", qty: "720 kg", value: 168400 },
      { cat: "Dry provisions", item: "Rice, noodles, soy, oil", qty: "680 kg", value: 102600 },
      { cat: "Engine stores", item: "Lube oil filters, O-rings, welding rods", qty: "64 pcs", value: 146200 },
      { cat: "Deck stores", item: "Paint 20 L × 30, rollers, thinner", qty: "30 tins", value: 248000 },
    ],
  },
  {
    id: "V4", name: "MV Nordic Kestrel", type: "Container feeder", flag: "Liberia", eta: 14, etd: 34, berth: "VCT container berth 2", agent: "Bayline Agencies", master: "Capt. P. Nielsen", crew: 19, stage: "Quoted",
    lines: [
      { cat: "Fresh provisions", item: "Vegetables, dairy, bread", qty: "380 kg", value: 74200 },
      { cat: "Bonded", item: "Beer 40 cases, cigarettes 15 cartons", qty: "Bond", value: 118000 },
      { cat: "Cabin stores", item: "Mattresses × 4, pillows", qty: "8 pcs", value: 46800 },
    ],
  },
  {
    id: "V5", name: "MV Bengal Star", type: "Coastal general cargo", flag: "India", eta: 30, etd: 52, berth: "WQ-3", agent: "Coromandel Maritime", master: "Capt. S. Mohanty", crew: 16, stage: "Requisition in",
    lines: [
      { cat: "Dry provisions", item: "Rice, atta, dal, masala", qty: "540 kg", value: 58400 },
      { cat: "Fresh provisions", item: "Vegetables, fish, eggs", qty: "310 kg", value: 42600 },
    ],
  },
  {
    id: "V6", name: "MV Thor Aurora", type: "Panamax bulk carrier", flag: "Malta", eta: 44, etd: 80, berth: "Outer anchorage", agent: "Bayline Agencies", master: "Capt. A. Petrov", crew: 23, stage: "Requisition in",
    lines: [
      { cat: "Engine stores", item: "Main engine fuel pump spares", qty: "6 pcs", value: 386000 },
      { cat: "Fresh provisions", item: "Provisions for 14 days", qty: "1,100 kg", value: 214000 },
    ],
  },
];

function hoursLabel(h: number) {
  if (h === 0) return "now";
  const a = Math.abs(h);
  return `${h < 0 ? "−" : "+"}${a >= 24 ? `${Math.floor(a / 24)}d ${a % 24}h` : `${a}h`}`;
}
const total = (v: Vessel) => v.lines.reduce((a, l) => a + l.value, 0);

type LaunchRun = { id: string; boat: string; vessel: string; from: number; to: number; tone: Tone; note: string };
const seedRuns: LaunchRun[] = [
  { id: "L1", boat: "Kalinga-1", vessel: "MT Eastern Lotus", from: 6.5, to: 9, tone: "neutral", note: "Delivered, receipt signed" },
  { id: "L2", boat: "Kalinga-1", vessel: "MT Coral Sapphire", from: 13.5, to: 16.5, tone: "ok", note: "Outer anchorage, 6 nm, swell 1.2 m" },
  { id: "L3", boat: "Godavari-2 (hired)", vessel: "MV Ocean Pride", from: 18.5, to: 20.5, tone: "accent", note: "Truck to EQ-8, no launch needed" },
  { id: "L4", boat: "Kalinga-1", vessel: "Crew change, MT Coral Sapphire", from: 17.5, to: 19, tone: "info", note: "4 crew, agent's request" },
];

type BondItem = { item: string; unit: string; inBond: number; booked: number; dutyFree: number };
const bond: BondItem[] = [
  { item: "Scotch whisky 1 L", unit: "bottles", inBond: 412, booked: 24, dutyFree: 1180 },
  { item: "Vodka 1 L", unit: "bottles", inBond: 188, booked: 0, dutyFree: 720 },
  { item: "Beer 330 ml (24)", unit: "cases", inBond: 96, booked: 40, dutyFree: 1350 },
  { item: "Cigarettes (200)", unit: "cartons", inBond: 260, booked: 35, dutyFree: 1460 },
  { item: "Red wine 750 ml", unit: "bottles", inBond: 64, booked: 0, dutyFree: 940 },
];

type AgentDue = { agent: string; vessel: string; amount: number; days: number; promise?: string };
const agentDues: AgentDue[] = [
  { agent: "Seaways Shipping Agency", vessel: "MV Star Harmony (Nov)", amount: 684000, days: 52 },
  { agent: "Seaways Shipping Agency", vessel: "MT Aegean Wave (Nov)", amount: 312000, days: 38, promise: "Owner remits Fri" },
  { agent: "Coromandel Maritime", vessel: "MT Eastern Lotus", amount: 244200, days: 0 },
  { agent: "Bayline Agencies", vessel: "MV Hanse Trader (Oct)", amount: 918000, days: 74 },
  { agent: "Bayline Agencies", vessel: "MV Blue Marlin (Nov)", amount: 226000, days: 29 },
  { agent: "Coromandel Maritime", vessel: "MV Konark Pride (Oct)", amount: 158000, days: 96 },
];

const team: TeamMember[] = [
  { name: "Srinivas Patnaik", role: "Owner", status: "Busy", load: 88, focus: "Bayline overdue and the Thor Aurora spares quote", tasks: [{ title: "Call Bayline accounts", due: "11:00" }, { title: "Approve Thor Aurora quote", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2001" },
  { name: "Lakshmi Rao", role: "Quotes and requisitions", status: "On floor", load: 82, focus: "Nordic Kestrel quote follow-up", tasks: [{ title: "Thor Aurora engine spares prices", due: "1:00" }, { title: "Bengal Star quote", due: "4:00" }], week: [1, 1, 1, 1, 1, 0], since: "2014" },
  { name: "Ganesh Naidu", role: "Warehouse and packing", status: "On floor", load: 76, focus: "Ocean Pride paint and provisions", tasks: [{ title: "Pack Ocean Pride", due: "6:00" }, { title: "Cold room check", due: "2:00", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2009" },
  { name: "Joseph D'Souza", role: "Launch skipper", status: "In field", load: 70, focus: "Coral Sapphire run at 1:30", tasks: [{ title: "Fuel Kalinga-1", due: "12:30" }, { title: "Crew change run", due: "5:30" }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Anil Kumar Sahu", role: "Customs and bond clerk", status: "Busy", load: 74, focus: "Ex-bond permission for Coral Sapphire", tasks: [{ title: "Ex-bond shipping bill", due: "11:30" }, { title: "Nordic Kestrel bond list", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2016" },
  { name: "Priyanka Das", role: "Accounts", status: "On floor", load: 62, focus: "Agent statements", tasks: [{ title: "Eastern Lotus invoice", due: "12:00" }], week: [1, 1, 1, 1, 1, 0], since: "2019" },
];

const agents: WorkforceAgent[] = [
  { name: "Port Watcher", role: "Reads port line-ups and AIS for vessel ETAs", icon: Ship, status: "Running", runsToday: 18, hoursSaved: 4, accuracy: 94, last: "3 min ago", skills: ["Port line-up", "AIS", "Berth plan"], schedule: "Every 30 min", log: ["Ocean Pride ETA moved 2h earlier", "Thor Aurora to outer anchorage, not berth", "Eastern Lotus ETD confirmed 4 h"] },
  { name: "Requisition Reader", role: "Turns emailed requisitions into priced quotes", icon: ClipboardCheck, status: "Needs you", runsToday: 5, hoursSaved: 5.5, accuracy: 91, last: "25 min ago", skills: ["Email", "IMPA codes", "Price book"], schedule: "On every requisition", inbox: [{ title: "Thor Aurora engine spares, ₹3.86 L", detail: "2 of 6 items are not in the price book. Asked 3 suppliers in Chennai; best reply by 2 PM." }], log: ["Priced Bengal Star list in 6 min", "Matched 41 IMPA codes for Nordic Kestrel"] },
  { name: "Bond Clerk", role: "Keeps the bond register and drafts ex-bond papers", icon: Lock, status: "Running", runsToday: 3, hoursSaved: 2, accuracy: 99, last: "1 h ago", skills: ["Bond register", "Customs", "ICEGATE"], schedule: "On every bonded line", log: ["Ex-bond draft for Coral Sapphire", "Register balanced with physical count"] },
  { name: "Agent Chaser", role: "Follows up ship agents for payment", icon: IndianRupee, status: "Needs you", runsToday: 2, hoursSaved: 3, accuracy: 89, last: "2 h ago", skills: ["Statements", "Email", "WhatsApp"], schedule: "Daily 10 AM", inbox: [{ title: "Bayline ₹9.18 L at 74 days", detail: "Hanse Trader's owners disputed 2 lines (₹22k). Suggest crediting them to release the rest." }], log: ["Seaways promised Friday remittance", "Sent Coromandel statement"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Invoices by vessel and agent ledgers.", synced: "8 min ago", records: "6,210 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Port line-up feed", category: "Port", status: "Syncing", detail: "Daily vessel line-up and berth plan.", synced: "live", records: "38 vessels", mark: "VP", color: "#1e3a5f" },
  { name: "AIS tracker", category: "Port", status: "Connected", detail: "Live positions for vessels heading to Vizag.", synced: "2 min ago", records: "6 tracked", mark: "AIS", color: "#3d8b6d" },
  { name: "ICEGATE", category: "Customs", status: "Connected", detail: "Ex-bond shipping bills.", synced: "1 h ago", records: "214 bills", mark: "IG", color: "#b7791f" },
  { name: "Gmail", category: "Messaging", status: "Connected", detail: "Requisitions from masters and agents.", synced: "5 min ago", records: "1,420 threads", mark: "G", color: "#ea4335" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Agents, launch crew and suppliers.", synced: "just now", records: "640 chats", mark: "W", color: "#1f9d55" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "ship-chandling",
  company: "Kalinga Marine Supplies",
  brand: "Kalinga",
  city: "Visakhapatnam",
  state: "AP",
  icon: Anchor,
  tagline: "6 vessels in the next 60 hours · 1 bonded store · 2 launch boats · 31 people",
  owner: { name: "Srinivas Patnaik", first: "Srinivas", initials: "SP", role: "Owner" },
  theme: {
    variant: "ledger",
    paper: "#f5f2ea",
    panel: "#fbf9f3",
    sunk: "#ece7da",
    ink: "#14233a",
    mute: "#66707e",
    line: "#ddd6c6",
    accent: "#1e3a5f",
    accentInk: "#ffffff",
    soft: "#e3e8f0",
    ok: "#3d8b6d",
    warn: "#b7791f",
    late: "#b23b3b",
    info: "#2f6f9f",
    heading: "serif",
  },
  brief: "Coral Sapphire's launch run leaves at 1:30 with bond stock that still needs customs ex-bond. Ocean Pride berths in 3 hours. Bayline owes ₹11.4 L, ₹9.18 L of it past 70 days.",
  agenda: [
    { at: 9, title: "Line-up check", detail: "6 vessels, Ocean Pride 2h earlier", count: 6, tone: "accent", module: "board" },
    { at: 11.5, title: "Ex-bond at customs", detail: "Coral Sapphire whisky and cigarettes", tone: "warn", module: "bond" },
    { at: 13.5, title: "Launch: Coral Sapphire", detail: "Outer anchorage, 6 nm", tone: "ok", module: "launch" },
    { at: 15, title: "Thor Aurora quote", detail: "Engine spares ₹3.86 L", tone: "info", module: "lists" },
    { at: 17.5, title: "Crew change run", detail: "4 crew to Coral Sapphire", tone: "neutral", module: "launch" },
    { at: 18.5, title: "Ocean Pride truck to EQ-8", detail: "Paint, provisions, engine stores", tone: "accent", module: "board" },
  ],
  activity: [
    { time: "11:20 AM", text: "Port Watcher: Ocean Pride ETA moved 2 hours earlier", tone: "warn" },
    { time: "10:55 AM", text: "Eastern Lotus receipt signed by Capt. Fernandes, ₹2.44 L", tone: "ok" },
    { time: "10:30 AM", text: "Requisition from Thor Aurora: engine spares and 14 days' provisions", tone: "info" },
    { time: "9:45 AM", text: "Seaways promised the Aegean Wave remittance on Friday", tone: "ok" },
    { time: "9:10 AM", text: "Cold room at 2.8 °C, chilled store at 6 °C", tone: "neutral" },
  ],
  asks: [
    { q: "What is coming in the next 24 hours?", a: "Three vessels need us:\n\n• MT Coral Sapphire, at outer anchorage now, sails in 18h. Packed: ₹4.80 L incl. bonded. Launch at 1:30 after ex-bond.\n• MV Ocean Pride, berths at EQ-8 in 3h, sails in 39h. Confirmed: ₹6.65 L, paint and provisions. Truck at 6:30 PM.\n• MV Nordic Kestrel, VCT berth 2 in 14h. Quote of ₹2.39 L sent to Bayline, not confirmed yet.\n\nMT Eastern Lotus is done and signed; it sails in 4h.", sources: ["Vessel ETA board", "Port line-up", "AIS"] },
    { q: "Is the Coral Sapphire run safe to go?", a: "Mostly. Everything is packed. Two things:\n• Ex-bond for 24 L whisky and 20 cartons of cigarettes is filed; Anil is at customs at 11:30. If it is late, send the rest at 1:30 and bonded goods with the 5:30 crew-change run.\n• Swell at the outer anchorage is 1.2 m, fine for Kalinga-1.", sources: ["Bond register", "Launch runs", "IMD marine forecast"] },
    { q: "Which agents owe us the most?", a: "₹25.4 L across 3 agents:\n• Bayline Agencies ₹11.4 L, ₹9.18 L of it from Hanse Trader at 74 days. The owners dispute 2 lines worth ₹22k.\n• Seaways ₹9.96 L; ₹3.12 L promised Friday.\n• Coromandel ₹4.02 L; ₹1.58 L from Konark Pride is 96 days old.\n\nCrediting the ₹22k Hanse Trader lines should release Bayline's ₹8.96 L balance.", sources: ["Tally agent ledgers", "Agent Chaser"] },
    { q: "How much bonded stock is left?", a: "1,020 units in bond. After today's bookings: whisky 388, beer 56 cases, cigarettes 225 cartons. Red wine has not moved in 60 days (64 bottles). Nordic Kestrel's quote has 40 cases of beer, which takes beer down to 56.", sources: ["Bond register", "Supply lists"] },
    { q: "Draft a message to Bayline about Hanse Trader", a: "Draft (not sent):\n\n“Dear Mr. Varma, regarding MV Hanse Trader (Oct call), invoice KMS/1184 for ₹9,18,000 is now 74 days old. We accept the owners' remarks on the 2 disputed lines and will issue a credit note for ₹22,000. Kindly arrange the balance ₹8,96,000 this week. Signed delivery receipts attached. Regards, Priyanka Das, Kalinga Marine Supplies”", sources: ["Invoice KMS/1184", "Delivery receipt"] },
  ],
  run: {
    label: "Runs every 30 minutes. You can also run it now.",
    title: "Port sweep",
    steps: [
      { text: "Read the port line-up and AIS positions", result: "6 vessels for us in 60 hours" },
      { text: "Match each vessel to its supply list", result: "1 delivered, 1 packed, 1 confirmed, 1 quoted, 2 new" },
      { text: "Check bonded lines against the register", result: "Ex-bond needed before the 1:30 launch" },
      { text: "Plan launch and truck runs against port stays", result: "Coral Sapphire 1:30, Ocean Pride truck 6:30" },
      { text: "Check agent dues before new supplies", result: "Bayline 74 days on Hanse Trader" },
    ],
    outcome: "Send the Coral Sapphire launch at 1:30 with bonded goods if ex-bond clears, else on the 5:30 crew-change run. Chase Bayline with a ₹22k credit note before confirming Nordic Kestrel's ₹2.39 L order.",
    actions: ["Confirm 1:30 launch", "Send Bayline credit note", "Chase Nordic Kestrel confirmation", "Price Thor Aurora spares"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function ShipChandlingDesk() {
  const [vessels, setVessels] = React.useState(seedVessels);
  const setStage = React.useCallback((id: string, stage: SupplyStage) => setVessels((cur) => cur.map((v) => (v.id === id ? { ...v, stage } : v))), []);

  const modules: DeskModule[] = [
    {
      id: "board",
      label: "Vessel ETA board",
      group: "Harbour",
      count: vessels.filter((v) => v.eta <= 24 && v.stage !== "Delivered").length,
      title: "Vessel ETA board",
      blurb: "Every vessel we supply, by ETA and berth, with its port stay and where its supplies stand",
      icon: Ship,
      notes: ["Each row is a vessel. The bar is its stay in port; supplies must reach it before the bar ends.", "The anchor marks the planned delivery; red means it lands too close to sailing.", "Click a vessel for its supply list and to quote, book the launch or mark it delivered."],
      render: () => <EtaBoard vessels={vessels} setStage={setStage} />,
    },
    { id: "lists", label: "Supply lists", group: "Harbour", count: vessels.filter((v) => v.stage === "Requisition in").length, title: "Supply lists", blurb: "Requisitions from masters and agents, line by line, with what's quoted and confirmed", icon: ClipboardCheck, render: () => <ListsTab vessels={vessels} /> },
    { id: "launch", label: "Launch runs", group: "Harbour", count: seedRuns.length, title: "Launch and truck runs", blurb: "Today's launch-boat runs to anchorage and trucks to the berths", icon: Sailboat, render: () => <LaunchTab /> },
    { id: "bond", label: "Bond & payments", group: "Books", count: agentDues.filter((d) => d.days > 60).length, title: "Customs bond and agent payments", blurb: "Bonded store balance, ex-bond papers, and what ship agents owe", icon: Lock, render: () => <BondTab /> },
    { id: "team", label: "People", group: "Books", title: "People", blurb: "Quotes, warehouse, launch crew, customs and accounts", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", group: "Books", title: "Agents", blurb: "Four AI agents on the port line-up, requisitions, bond and dues", icon: Timer, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", group: "Books", title: "Connections", blurb: "Tally, port line-up, AIS, ICEGATE and email", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ============================================================
   Signature: Vessel ETA board
   ============================================================ */

function EtaBoard({ vessels, setStage }: { vessels: Vessel[]; setStage: (id: string, s: SupplyStage) => void }) {
  const desk = useDesk();
  const now = useNow(1000);
  const [open, setOpen] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<"All" | "Next 24h" | "At anchorage">("All");
  const vessel = vessels.find((v) => v.id === open) ?? null;
  const shown = vessels.filter((v) => filter === "All" || (filter === "Next 24h" ? v.eta <= 24 && v.etd > 0 : v.berth.includes("anchorage"))).sort((a, b) => a.eta - b.eta);
  const x = (h: number) => `${((Math.max(FROM, Math.min(TO, h)) - FROM) / (TO - FROM)) * 100}%`;
  const sec = now ? now.getSeconds() : 0;
  const openValue = vessels.filter((v) => v.stage !== "Delivered").reduce((a, v) => a + total(v), 0);

  function advance(v: Vessel) {
    const next = STAGES[Math.min(STAGES.length - 1, STAGES.indexOf(v.stage) + 1)];
    setStage(v.id, next);
    toast.success(`${v.name}: ${next}`, { description: next === "Delivered" ? "Receipt sent to the master for signature" : `Agent ${v.agent} updated` });
    desk.log(`${v.name} supplies → ${next}`, next === "Delivered" ? "ok" : undefined);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Vessels in 60 hours" value={vessels.length} hint="2 at anchorage" icon={Ship} />
        <Stat label="Supplies to deliver" value={inr(openValue, { compact: true })} hint={`${vessels.filter((v) => v.stage !== "Delivered").length} vessels`} icon={PackageCheck} />
        <Stat label="Next arrival" value="3h" hint="MV Ocean Pride, EQ-8" icon={Anchor} tone="warn" />
        <Stat label="Agent dues" value="₹25.4 L" hint="₹10.8 L over 60 days" icon={IndianRupee} tone="late" />
      </div>

      <Panel
        live
        title="Arrivals"
        sub="Port stay from ETA to ETD, now marked in red. Anchor = planned delivery."
        action={<Segmented size="sm" options={["All", "Next 24h", "At anchorage"] as const} value={filter} onChange={setFilter} />}
      >
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <div className="min-w-[820px]">
            <div className="grid grid-cols-[210px_96px_minmax(0,1fr)_120px] items-end gap-3 border-b border-d-line pb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-d-mute">
              <span>Vessel</span>
              <span>ETA</span>
              <div className="relative h-4">
                {[-12, 0, 12, 24, 36, 48, 60].map((h) => (
                  <span key={h} className="absolute -translate-x-1/2 font-mono normal-case tracking-normal" style={{ left: x(h) }}>
                    {h === 0 ? "now" : `${h > 0 ? "+" : ""}${h}h`}
                  </span>
                ))}
              </div>
              <span>Supplies</span>
            </div>
            <ul className="divide-y divide-d-line">
              {shown.map((v, i) => {
                const tight = v.deliverAt !== undefined && v.etd - v.deliverAt < 6 && v.stage !== "Delivered";
                const arrived = v.eta <= 0;
                return (
                  <li key={v.id}>
                    <button type="button" onClick={() => setOpen(v.id)} className="desk-rise grid w-full grid-cols-[210px_96px_minmax(0,1fr)_120px] items-center gap-3 py-3 text-left hover:bg-d-sunk/50" style={{ animationDelay: `${i * 60}ms` }}>
                      <span className="min-w-0">
                        <span className="desk-h block truncate text-[15px] font-semibold">{v.name}</span>
                        <span className="block truncate text-[11.5px] text-d-mute">{v.type} · {v.berth}</span>
                      </span>
                      <span className="flex gap-[2px] font-mono text-[13px] font-semibold">
                        {(arrived ? "IN" : `${v.eta}H`).padStart(3, " ").split("").map((c, k) => (
                          <span key={k} className="flex h-7 w-6 items-center justify-center rounded-[4px] bg-d-ink text-d-paper shadow-[inset_0_-1px_0_rgba(255,255,255,0.15)]" style={{ boxShadow: "inset 0 13px 0 rgba(255,255,255,0.06)" }}>
                            {c.trim()}
                          </span>
                        ))}
                      </span>
                      <span className="relative h-9">
                        <span className="absolute inset-y-[14px] left-0 right-0 rounded-full bg-d-sunk" />
                        <span className="desk-growx absolute inset-y-[11px] rounded-full" style={{ left: x(v.eta), width: `calc(${x(v.etd)} - ${x(v.eta)})`, background: v.stage === "Delivered" ? "color-mix(in oklab, var(--d-mute) 40%, transparent)" : "color-mix(in oklab, var(--d-accent) 75%, transparent)", animationDelay: `${i * 60}ms` }} />
                        {v.etd > TO && <span className="absolute right-0 top-[9px] font-mono text-[10px] text-d-mute">→</span>}
                        {v.deliverAt !== undefined && (
                          <span className="absolute top-0 flex h-9 -translate-x-1/2 items-center" style={{ left: x(v.deliverAt) }}>
                            <span className={`flex h-6 w-6 items-center justify-center rounded-full border-2 border-d-panel ${tight ? "bg-d-late" : v.stage === "Delivered" ? "bg-d-mute" : "bg-d-ok"} text-white`}>
                              <Anchor className="h-3 w-3" />
                            </span>
                          </span>
                        )}
                        <span className="absolute inset-y-0 w-[2px] bg-d-late" style={{ left: x(sec / 3600) }} />
                      </span>
                      <span className="flex flex-col items-start gap-1">
                        <Pill tone={stageTone[v.stage]}>{v.stage}</Pill>
                        <span className="tnum font-mono text-[11.5px] text-d-mute">{inr(total(v), { compact: true })}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Panel>

      <Sheet
        open={!!vessel}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={vessel ? `${vessel.flag} flag · ${vessel.crew} crew · ${vessel.master}` : ""}
        title={vessel?.name ?? ""}
        sub={vessel ? `${vessel.berth} · agent ${vessel.agent} · ETA ${hoursLabel(vessel.eta)}, ETD ${hoursLabel(vessel.etd)}` : ""}
        width={520}
        footer={
          vessel && (
            <>
              <Btn icon={Send} onClick={() => { toast.success(`Quote sent to ${vessel.agent}`, { description: `${inr(total(vessel))} for ${vessel.name}` }); desk.log(`Quote sent for ${vessel.name}`); if (vessel.stage === "Requisition in") setStage(vessel.id, "Quoted"); }}>
                Send quote
              </Btn>
              <Btn icon={Sailboat} onClick={() => { toast.success("Launch booked", { description: `Kalinga-1 to ${vessel.name}` }); desk.log(`Launch booked for ${vessel.name}`, "info"); }}>
                Book launch
              </Btn>
              {vessel.stage !== "Delivered" && (
                <Btn variant="solid" icon={FileCheck2} onClick={() => advance(vessel)}>
                  Move to {STAGES[STAGES.indexOf(vessel.stage) + 1]}
                </Btn>
              )}
            </>
          )
        }
      >
        {vessel && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-1.5">
              {STAGES.map((s) => {
                const done = STAGES.indexOf(s) <= STAGES.indexOf(vessel.stage);
                return (
                  <span key={s} className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium ${done ? "bg-d-accent text-d-accent-ink" : "bg-d-sunk text-d-mute"}`}>
                    {s}
                  </span>
                );
              })}
            </div>
            <KV items={[{ k: "Supply value", v: inr(total(vessel)) }, { k: "Port stay", v: `${vessel.etd - vessel.eta} hours` }, { k: "Planned delivery", v: vessel.deliverAt !== undefined ? hoursLabel(vessel.deliverAt) : "Not planned" }, { k: "Bonded goods", v: vessel.lines.some((l) => l.cat === "Bonded") ? "Yes, ex-bond needed" : "No" }]} />
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Supply list</p>
              <ul className="divide-y divide-d-line rounded-[6px] border border-d-line text-[13px]">
                {vessel.lines.map((l) => (
                  <li key={l.item} className="flex items-center justify-between gap-3 px-3 py-2">
                    <span className="min-w-0">
                      <span className="block truncate">{l.item}</span>
                      <span className="text-[11px] text-d-mute">{l.cat} · {l.qty}</span>
                    </span>
                    <span className="tnum shrink-0 font-mono text-[12px]">{inr(l.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ============================================================
   Supply lists
   ============================================================ */

function ListsTab({ vessels }: { vessels: Vessel[] }) {
  const desk = useDesk();
  const rows = vessels.flatMap((v) => v.lines.map((l, i) => ({ ...l, key: `${v.id}-${i}`, vessel: v.name, stage: v.stage, eta: v.eta })));
  const cats = Array.from(new Set(rows.map((r) => r.cat)));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Lines on order" value={rows.length} hint={`${vessels.length} vessels`} icon={ClipboardCheck} />
        <Stat label="Waiting to be quoted" value={vessels.filter((v) => v.stage === "Requisition in").length} hint="Bengal Star, Thor Aurora" icon={Send} tone="warn" />
        <Stat label="Quote to confirm rate" value="64%" delta="+5%" hint="last 90 days" icon={FileCheck2} tone="ok" />
        <Stat label="Average quote time" value="38 min" delta="-22 min" deltaGood hint="since Requisition Reader" icon={Timer} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <Panel title="All lines" sub="Every requisition line across vessels">
          <DataTable
            rows={rows}
            rowKey={(r) => r.key}
            search={(r) => `${r.vessel} ${r.item} ${r.cat}`}
            searchPlaceholder="Search vessel or item"
            filter={{ get: (r) => r.cat, options: cats }}
            bulk={[{ label: "Ask suppliers for prices", run: (keys) => { toast.success(`Price request sent for ${keys.length} lines`, { description: "3 suppliers each, on WhatsApp" }); desk.log(`Supplier prices requested for ${keys.length} lines`); } }]}
            columns={[
              { key: "v", label: "Vessel", render: (r) => <span className="font-medium">{r.vessel}</span>, sort: (r) => r.eta },
              { key: "i", label: "Item", render: (r) => r.item },
              { key: "c", label: "Category", render: (r) => <span className="text-d-mute">{r.cat}</span>, wide: true },
              { key: "q", label: "Qty", render: (r) => <span className="font-mono text-[12px]">{r.qty}</span>, wide: true },
              { key: "val", label: "Value", align: "right", render: (r) => <span className="tnum font-mono">{inr(r.value)}</span>, sort: (r) => r.value },
              { key: "s", label: "Stage", render: (r) => <Pill tone={stageTone[r.stage]}>{r.stage}</Pill> },
            ]}
          />
        </Panel>
        <Panel title="By category" sub="Value on order">
          <HBars format={(v) => inr(v, { compact: true })} data={cats.map((c) => ({ label: c, value: rows.filter((r) => r.cat === c).reduce((a, r) => a + r.value, 0) })).sort((a, b) => b.value - a.value)} />
        </Panel>
      </div>
    </div>
  );
}

/* ============================================================
   Launch runs
   ============================================================ */

function LaunchTab() {
  const desk = useDesk();
  const [runs, setRuns] = React.useState(seedRuns);
  const rows: GanttRow[] = runs.map((r) => ({ id: r.id, title: r.vessel, sub: `${r.boat} · ${r.note}`, bars: [{ from: r.from, to: r.to, tone: r.tone, label: `${Math.floor(r.from)}:${r.from % 1 ? "30" : "00"}` }] }));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Runs today" value={runs.length} hint="1 done" icon={Sailboat} />
        <Stat label="Kalinga-1 fuel" value="68%" hint="enough for 3 anchorage runs" icon={Anchor} tone="ok" />
        <Stat label="Swell, outer anchorage" value="1.2 m" hint="safe under 2 m" icon={Ship} tone="info" />
        <Stat label="Launch cost this month" value="₹1.86 L" hint="billed to agents ₹2.64 L" icon={IndianRupee} />
      </div>
      <Panel title="Today's runs" sub="Hours of the day. Drag nothing; use the buttons to shift or confirm a run.">
        <Gantt
          rows={rows}
          days={24}
          ticks={[6, 9, 12, 15, 18, 21].map((h) => ({ at: h, label: `${h > 12 ? h - 12 : h} ${h >= 12 ? "PM" : "AM"}` }))}
          today={{ at: 11.5, label: "Now" }}
          labelWidth={250}
          actions={(row) => (
            <>
              <Btn size="sm" onClick={() => { setRuns((cur) => cur.map((r) => (r.id === row.id ? { ...r, from: r.from + 1, to: r.to + 1 } : r))); toast(`${row.title} moved 1 hour later`); desk.log(`Launch run for ${row.title} moved 1 h later`, "warn"); }}>
                +1h
              </Btn>
              <Btn size="sm" variant="soft" icon={MessageCircle} onClick={() => { toast.success("Master and agent told on WhatsApp", { description: row.title }); desk.log(`Run time sent to ${row.title}`); }}>
                Tell ship
              </Btn>
            </>
          )}
        />
      </Panel>
    </div>
  );
}

/* ============================================================
   Bond & agent payments
   ============================================================ */

function BondTab() {
  const desk = useDesk();
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  const owed = agentDues.reduce((a, d) => a + d.amount, 0);
  const bucket = (d: number) => (d <= 30 ? "0–30 days" : d <= 60 ? "31–60 days" : d <= 90 ? "61–90 days" : "90+ days");
  const buckets = ["0–30 days", "31–60 days", "61–90 days", "90+ days"].map((label, i) => ({ label, value: agentDues.filter((d) => bucket(d.days) === label).reduce((a, d) => a + d.amount, 0), tone: (["ok", "info", "warn", "late"] as const)[i] }));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Units in bond" value={bond.reduce((a, b) => a + b.inBond, 0).toLocaleString("en-IN")} hint="register balanced 9 AM" icon={Lock} />
        <Stat label="Booked for vessels" value={bond.reduce((a, b) => a + b.booked, 0)} hint="2 ex-bond bills" icon={Wine} tone="warn" />
        <Stat label="Agents owe" value={inr(owed, { compact: true })} hint="3 agents, 6 calls" icon={IndianRupee} tone="late" />
        <Stat label="Average days to pay" value="57" delta="+9" deltaGood={false} hint="terms 30 days" icon={Timer} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <Panel icon={Lock} title="Bond register" sub="Duty-free stock held under customs bond">
          <ul className="divide-y divide-d-line">
            {bond.map((b) => (
              <li key={b.item} className="py-2.5">
                <div className="flex items-baseline justify-between gap-3 text-[13px]">
                  <span className="font-medium">{b.item}</span>
                  <span className="tnum font-mono text-[12px]">
                    {b.inBond - b.booked} free <span className="text-d-mute">/ {b.inBond} {b.unit}</span>
                  </span>
                </div>
                <Meter value={b.booked} max={b.inBond} tone="warn" className="mt-1.5" height={5} />
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Ex-bond papers" sub="Drafted by Bond Clerk. Approve to file on ICEGATE.">
          <ApprovalQueue
            items={[
              { id: "eb1", title: "MT Coral Sapphire", sub: "24 whisky, 20 cartons cigarettes · launch 1:30", amount: inr(86400), meta: "Today", tone: "late" },
              { id: "eb2", title: "MV Nordic Kestrel", sub: "40 cases beer, 15 cartons cigarettes · on confirmation", amount: inr(118000), meta: "Tomorrow", tone: "info" },
            ]}
            approveLabel="File"
            onDecide={(id, d) => d && desk.log(`Ex-bond ${id === "eb1" ? "Coral Sapphire" : "Nordic Kestrel"} ${d === "approved" ? "filed on ICEGATE" : "held"}`)}
          />
        </Panel>
      </div>
      <Panel title="Ship agent dues" sub="By vessel call. Select rows to send statements.">
        <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
        <div className="mt-4">
          <DataTable
            rows={agentDues}
            rowKey={(d) => d.vessel}
            search={(d) => `${d.agent} ${d.vessel}`}
            searchPlaceholder="Search agent or vessel"
            filter={{ get: (d) => d.agent, options: ["Seaways Shipping Agency", "Bayline Agencies", "Coromandel Maritime"] }}
            bulk={[{ label: "Email statements", run: (keys) => { setSent((s) => new Set([...s, ...keys])); toast.success(`${keys.length} statements emailed`); desk.log(`${keys.length} agent statements sent`); } }]}
            columns={[
              { key: "a", label: "Agent", render: (d) => <span className="font-medium">{d.agent}</span>, sort: (d) => d.agent },
              { key: "v", label: "Vessel call", render: (d) => d.vessel },
              { key: "amt", label: "Amount", align: "right", render: (d) => <span className="tnum font-mono">{inr(d.amount)}</span>, sort: (d) => d.amount },
              { key: "d", label: "Days", align: "right", render: (d) => <span className="tnum font-mono" style={{ color: d.days > 60 ? "var(--d-late)" : undefined }}>{d.days}</span>, sort: (d) => d.days },
              { key: "p", label: "Status", render: (d) => (sent.has(d.vessel) ? <Pill tone="info">Statement sent</Pill> : d.promise ? <Pill tone="ok">{d.promise}</Pill> : <span className="text-d-mute">—</span>) },
            ]}
          />
        </div>
      </Panel>
    </div>
  );
}
