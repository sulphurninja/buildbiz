"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertOctagon,
  BatteryCharging,
  Bike,
  Bot,
  Cpu,
  FileCheck2,
  Gauge as GaugeIcon,
  IndianRupee,
  Pause,
  Play,
  Plug,
  ShieldAlert,
  Store,
  Truck,
  Users,
  Wrench,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut, HBars } from "../charts";
import { AgingBar, ApprovalQueue, Checklist, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Kaveri E-Motors, Hosur. Fictional electric scooter maker.
   One assembly line, plan 180 scooters a shift, takt 2.7 min.
   ============================================================ */

const PLAN = 180;
const TAKT = 2.7;

type Station = { id: string; name: string; short: string; cycle: number; wip: number; ops: number; tone: Tone; issue?: string; vins: string[] };
const STATIONS: Station[] = [
  { id: "S1", name: "Kitting", short: "Kit", cycle: 2.4, wip: 6, ops: 3, tone: "ok", vins: ["KEM26N04812", "KEM26N04813", "KEM26P01120"] },
  { id: "S2", name: "Frame & swingarm", short: "Frame", cycle: 2.6, wip: 4, ops: 4, tone: "ok", vins: ["KEM26N04809", "KEM26N04810", "KEM26N04811"] },
  { id: "S3", name: "Hub motor & controller", short: "Motor", cycle: 2.7, wip: 5, ops: 4, tone: "ok", vins: ["KEM26N04805", "KEM26P01118", "KEM26N04807"] },
  { id: "S4", name: "Battery pack fit", short: "Pack", cycle: 2.9, wip: 3, ops: 3, tone: "warn", issue: "22 packs in buffer, about 1 h 10 min. Cell lot from Chennai supplier arrives 4 PM.", vins: ["KEM26N04801", "KEM26P01116", "KEM26N04803"] },
  { id: "S5", name: "Harness & BMS flash", short: "Flash", cycle: 2.5, wip: 4, ops: 3, tone: "ok", vins: ["KEM26N04797", "KEM26N04798", "KEM26C00342"] },
  { id: "S6", name: "End-of-line test", short: "EOL", cycle: 3.1, wip: 5, ops: 2, tone: "late", issue: "3 units failed hall-sensor calibration since 11 AM. Firmware 2.4.1 suspected.", vins: ["KEM26N04790", "KEM26N04792", "KEM26P01112"] },
  { id: "S7", name: "PDI & dispatch", short: "PDI", cycle: 2.2, wip: 8, ops: 3, tone: "ok", vins: ["KEM26N04781", "KEM26N04783", "KEM26C00339"] },
];

const MODELS = [
  { name: "Nila", pack: "2.9 kWh", price: 104900, share: 0.58 },
  { name: "Nila Plus", pack: "3.7 kWh", price: 124900, share: 0.32 },
  { name: "Cargo", pack: "4.2 kWh", price: 138500, share: 0.1 },
];

type Dealer = { id: string; name: string; city: string; state: string; stock: number; bookings: number; sold30: number; inTransit: number; dues: number };
const DEALERS: Dealer[] = [
  { id: "D01", name: "Kaveri Motors Hosur", city: "Hosur", state: "TN", stock: 34, bookings: 41, sold30: 96, inTransit: 12, dues: 0 },
  { id: "D02", name: "Sri Murugan EV", city: "Salem", state: "TN", stock: 18, bookings: 36, sold30: 71, inTransit: 0, dues: 1240000 },
  { id: "D03", name: "Green Wheels Koramangala", city: "Bengaluru", state: "KA", stock: 52, bookings: 28, sold30: 88, inTransit: 18, dues: 0 },
  { id: "D04", name: "Thendral E-Mobility", city: "Coimbatore", state: "TN", stock: 21, bookings: 44, sold30: 83, inTransit: 0, dues: 420000 },
  { id: "D05", name: "Malabar EV Hub", city: "Kozhikode", state: "KL", stock: 39, bookings: 19, sold30: 52, inTransit: 10, dues: 0 },
  { id: "D06", name: "Vel Auto Electric", city: "Madurai", state: "TN", stock: 12, bookings: 33, sold30: 64, inTransit: 0, dues: 860000 },
  { id: "D07", name: "Krishna EV Point", city: "Tirupati", state: "AP", stock: 27, bookings: 15, sold30: 38, inTransit: 6, dues: 0 },
  { id: "D08", name: "Nammooru Scooters", city: "Mysuru", state: "KA", stock: 44, bookings: 12, sold30: 41, inTransit: 0, dues: 0 },
  { id: "D09", name: "Ponni EV World", city: "Tiruchirappalli", state: "TN", stock: 9, bookings: 27, sold30: 49, inTransit: 0, dues: 0 },
  { id: "D10", name: "Swift Delivery Fleets (B2B)", city: "Chennai", state: "TN", stock: 0, bookings: 60, sold30: 40, inTransit: 0, dues: 2150000 },
];
function coverDays(d: Dealer) {
  return d.sold30 ? Math.round(((d.stock + d.inTransit) / d.sold30) * 30) : 0;
}

type Claim = { id: string; vin: string; model: string; part: "Battery" | "Motor" | "Charger" | "Controller" | "Other"; fault: string; dealer: string; km: number; age: string; cost: number; status: "New" | "Inspecting" | "Approved" | "Rejected"; supplierBack?: boolean };
const CLAIMS: Claim[] = [
  { id: "WC-3381", vin: "KEM26N03114", model: "Nila", part: "Battery", fault: "Cell group 7 imbalance, range dropped 30%", dealer: "Sri Murugan EV", km: 4820, age: "5 months", cost: 38500, status: "New", supplierBack: true },
  { id: "WC-3379", vin: "KEM26P00871", model: "Nila Plus", part: "Motor", fault: "Hall sensor error at cold start", dealer: "Green Wheels Koramangala", km: 2210, age: "3 months", cost: 9200, status: "Inspecting", supplierBack: true },
  { id: "WC-3376", vin: "KEM26N02990", model: "Nila", part: "Charger", fault: "Charger fan noise, cuts at 80%", dealer: "Thendral E-Mobility", km: 3100, age: "5 months", cost: 4100, status: "New" },
  { id: "WC-3374", vin: "KEM26C00211", model: "Cargo", part: "Controller", fault: "Throttle lag under load", dealer: "Swift Delivery Fleets (B2B)", km: 11800, age: "4 months", cost: 12600, status: "Inspecting" },
  { id: "WC-3371", vin: "KEM26N02745", model: "Nila", part: "Battery", fault: "BMS shows 0% after OTA", dealer: "Vel Auto Electric", km: 6040, age: "6 months", cost: 2200, status: "New" },
  { id: "WC-3368", vin: "KEM26N02611", model: "Nila", part: "Other", fault: "Side-stand sensor loose", dealer: "Kaveri Motors Hosur", km: 1900, age: "2 months", cost: 650, status: "Approved" },
  { id: "WC-3365", vin: "KEM26P00702", model: "Nila Plus", part: "Battery", fault: "Swelling on pack cover, customer dropped scooter", dealer: "Malabar EV Hub", km: 5200, age: "5 months", cost: 41200, status: "Rejected" },
  { id: "WC-3362", vin: "KEM26N02480", model: "Nila", part: "Motor", fault: "Bearing noise above 40 km/h", dealer: "Ponni EV World", km: 7400, age: "7 months", cost: 6800, status: "Approved", supplierBack: true },
];
const CLAIM_TONE: Record<Claim["status"], Tone> = { New: "warn", Inspecting: "info", Approved: "ok", Rejected: "late" };

type SubsidyFile = { id: string; month: string; units: number; amount: number; status: "Filed" | "Under testing agency" | "Approved" | "Paid" | "Docs missing"; missing?: number };
const FILES: SubsidyFile[] = [
  { id: "SUB-2607", month: "Jul 2026", units: 612, amount: 3060000, status: "Paid" },
  { id: "SUB-2608", month: "Aug 2026", units: 688, amount: 3440000, status: "Approved" },
  { id: "SUB-2609", month: "Sep 2026", units: 741, amount: 3705000, status: "Under testing agency" },
  { id: "SUB-2610", month: "Oct 2026", units: 830, amount: 4150000, status: "Filed" },
  { id: "SUB-2611", month: "Nov 2026", units: 312, amount: 1560000, status: "Docs missing", missing: 312 },
];

const team: TeamMember[] = [
  { name: "Vignesh Raghavan", role: "Founder & CEO", status: "Busy", load: 91, focus: "Cell supply call, EOL firmware and the Swift Fleets dues", tasks: [{ title: "Cell supplier escalation", due: "11:30" }, { title: "Approve 5 warranty claims", due: "2:00" }, { title: "Swift Fleets ₹21.5 L call", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Harini Subramanian", role: "Plant head", status: "On floor", load: 86, focus: "Line at 2.9 min on pack fit; EOL fails", tasks: [{ title: "Re-balance pack fit with 1 extra operator", due: "now" }, { title: "Shift 2 plan", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2020" },
  { name: "Abdul Rahman", role: "Firmware & EOL lead", status: "Busy", load: 94, focus: "Hall calibration fails on 2.4.1", tasks: [{ title: "Roll EOL station back to 2.4.0", due: "12:00" }, { title: "Root cause note", due: "6:00" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
  { name: "Keerthana M.", role: "Sales & dealer allocation", status: "Busy", load: 78, focus: "Allocating 160 units across 10 dealers", tasks: [{ title: "Tomorrow's allocation", due: "3:00" }, { title: "Mysuru stock push to Salem", due: "today" }], week: [1, 1, 1, 1, 1, 0], since: "2022" },
  { name: "Prabhu Shankar", role: "Service & warranty", status: "On floor", load: 72, focus: "8 claims, 3 parts back to suppliers", tasks: [{ title: "Inspect WC-3379 motor", due: "1:00" }, { title: "Battery pack teardown WC-3381", due: "Fri" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
  { name: "Divya Bharathi", role: "Compliance & subsidy", status: "Busy", load: 70, focus: "November file: 312 units missing VAHAN match", tasks: [{ title: "Dealer list for missing docs", due: "today", done: true }, { title: "Sep file query reply", due: "Fri" }], week: [1, 1, 1, 1, 1, 0], since: "2022" },
  { name: "Senthil Kumar", role: "Stores & supply", status: "In field", load: 66, focus: "At the cell supplier in Sriperumbudur", tasks: [{ title: "Confirm 4 PM cell lot", due: "2:00" }], week: [1, 1, 1, 1, 1, 1], since: "2020" },
];

const agents: WorkforceAgent[] = [
  { name: "Line Pacer", role: "Watches every station against takt and calls the andon", icon: GaugeIcon, status: "Running", runsToday: 46, hoursSaved: 5, accuracy: 95, last: "just now", skills: ["Station timers", "Andon", "WhatsApp"], schedule: "Every 5 minutes on shift", log: ["Pack fit at 2.9 min, 0.2 over takt", "EOL fails: 3 since 11 AM", "Suggested 1 operator from PDI to pack fit"] },
  { name: "Allocation Planner", role: "Splits tomorrow's build across dealers by bookings and cover", icon: Store, status: "Needs you", runsToday: 2, hoursSaved: 4, accuracy: 90, last: "35 min ago", skills: ["Bookings", "Stock cover", "Dealer credit"], schedule: "Daily 2 PM", inbox: [{ title: "Hold 30 units for Swift Fleets until dues clear?", detail: "₹21.5 L overdue. Salem and Madurai can take the units with 36 and 33 bookings." }], log: ["Mysuru 39 days of cover, pause shipments", "Trichy 6 days of cover, +14 units", "Draft split for 160 units"] },
  { name: "Warranty Triage", role: "Reads claim photos and logs, sorts by part and cost", icon: ShieldAlert, status: "Needs you", runsToday: 9, hoursSaved: 3, accuracy: 88, last: "18 min ago", skills: ["BMS logs", "Photos", "Supplier recovery"], inbox: [{ title: "5 claims need a decision", detail: "WC-3381 battery ₹38,500 is recoverable from the cell supplier." }], schedule: "On every new claim", log: ["WC-3365 rejected: drop damage on photos", "Tagged 3 claims for supplier recovery", "Hall sensor claims up from 2 to 5 this month"] },
  { name: "Subsidy Filer", role: "Matches invoices, Aadhaar and VAHAN for each claim file", icon: FileCheck2, status: "Running", runsToday: 3, hoursSaved: 6, accuracy: 97, last: "1 h ago", skills: ["VAHAN", "Invoices", "Portal upload"], schedule: "Daily 7 PM", log: ["Nov file: 312 units missing VAHAN match", "Messaged 9 dealers for registration copies", "Sep file query answered"] },
];

const integrations: Integration[] = [
  { name: "Line PLC & station timers", category: "Production", status: "Connected", detail: "Cycle time and andon from all 7 stations.", synced: "live", records: "7 stations", mark: "PLC", color: "#00a389" },
  { name: "BMS cloud", category: "Vehicles", status: "Connected", detail: "Pack health and fault codes from 11,400 scooters on the road.", synced: "2 min ago", records: "11,400 packs", mark: "BMS", color: "#5aa9f0" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Dealer invoices, credit and supplier bills.", synced: "10 min ago", records: "18,900 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "VAHAN registrations", category: "Compliance", status: "Syncing", detail: "Registration numbers for subsidy files.", synced: "9:30 AM", records: "9,812 units", mark: "VH", color: "#f2b94b" },
  { name: "Dealer DMS", category: "Sales", status: "Connected", detail: "Bookings, deliveries and stock at 64 dealers.", synced: "live", records: "64 dealers", mark: "DMS", color: "#8b5cf6" },
  { name: "WhatsApp Business", category: "Messaging", status: "Error", detail: "Template for rider delivery message rejected; resubmit.", synced: "yesterday", records: "—", mark: "W", color: "#1f9d55" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "ev-two-wheeler",
  company: "Kaveri E-Motors",
  brand: "Kaveri",
  city: "Hosur",
  state: "TN",
  icon: Bike,
  tagline: "3 scooter models · 180 a shift · 64 dealers in 4 states · 212 people",
  owner: { name: "Vignesh Raghavan", first: "Vignesh", initials: "VR", role: "Founder & CEO" },
  theme: {
    variant: "control",
    paper: "#0b1420",
    panel: "#111d2c",
    sunk: "#0d1826",
    ink: "#e3edf5",
    mute: "#8698ab",
    line: "#1f2e40",
    accent: "#1ec7a5",
    accentInk: "#04201b",
    soft: "#0f2a2b",
    ok: "#4fd18b",
    warn: "#f2b94b",
    late: "#ff6b5e",
    info: "#5aa9f0",
    heading: "mono",
  },
  pulse: [
    { label: "Built today", value: "96 / 180", delta: "-4", good: false, trend: [12, 34, 55, 72, 84, 96], module: "line" },
    { label: "First-pass yield", value: "96.9%", delta: "-1.4", good: false, trend: [98.4, 98.1, 98.3, 97.9, 97.6, 96.9], tone: "warn", module: "line" },
    { label: "Dealer stock", value: "256 units", delta: "+18", trend: [220, 228, 236, 240, 244, 250, 256], module: "dealers" },
    { label: "Warranty open", value: "5", delta: "+2", good: false, trend: [2, 3, 3, 4, 3, 4, 5], tone: "late", module: "warranty" },
    { label: "Subsidy pending", value: "₹1.29 Cr", delta: "+₹15.6 L", good: false, trend: [0.8, 0.9, 1.0, 1.1, 1.13, 1.2, 1.29], tone: "warn", module: "subsidy" },
  ],
  agenda: [
    { at: 8.5, title: "Line start meeting", detail: "Pack buffer 22, cell lot at 4 PM", tone: "warn", module: "line" },
    { at: 11.5, title: "Cell supplier escalation", detail: "Senthil on site", tone: "late", module: "line" },
    { at: 14, title: "Warranty decisions", detail: "5 claims, ₹66,600", count: 5, tone: "info", module: "warranty" },
    { at: 15, title: "Tomorrow's allocation", detail: "160 units, 10 dealers", tone: "accent", module: "dealers" },
    { at: 16, title: "Swift Fleets dues call", detail: "₹21.5 L overdue", tone: "late", module: "dealers" },
  ],
  activity: [
    { time: "11:48 AM", text: "Line Pacer: EOL third hall-sensor fail since 11 AM", tone: "late" },
    { time: "11:20 AM", text: "Pack buffer down to 22, cell lot confirmed for 4 PM", tone: "warn" },
    { time: "10:55 AM", text: "18 Nila Plus loaded for Green Wheels, Bengaluru", tone: "ok" },
    { time: "10:30 AM", text: "Subsidy Filer: 312 November units missing VAHAN match", tone: "warn" },
    { time: "9:40 AM", text: "Sri Murugan EV booked 6 more Nila for Pongal", tone: "info" },
  ],
  asks: [
    { q: "Will we hit 180 today?", a: "Not as things stand. 96 built by 1 PM against a pro-rata 112. Two stations are over the 2.7 min takt:\n\n• Battery pack fit at 2.9 min. 22 packs in buffer, about 1 h 10 min. The cell lot lands at 4 PM.\n• End-of-line test at 3.1 min. 3 units failed hall-sensor calibration since 11 AM on firmware 2.4.1.\n\nRolling EOL back to 2.4.0 and moving one operator from PDI to pack fit gets the line to about 168. The last 12 depend on the cell lot arriving on time.", sources: ["Kit-to-rider line", "Station timers", "Supplier update"] },
    { q: "Where should tomorrow's scooters go?", a: "Ship to where bookings outrun stock.\n\n• Ponni EV, Trichy: 9 in stock, 27 bookings, 6 days of cover. Send 18.\n• Vel Auto, Madurai: 12 in stock, 33 bookings. Send 20, but ₹8.6 L dues are 40 days old.\n• Sri Murugan, Salem: 18 in stock, 36 bookings. Send 20.\n\nPause Nammooru, Mysuru (44 in stock, 32 days of cover) and hold Swift Fleets' 30 until ₹21.5 L clears.", sources: ["Dealer DMS", "Allocation Planner", "Tally"] },
    { q: "Are hall-sensor failures a pattern?", a: "Yes. Hall sensor claims went from 2 last month to 5 this month, and EOL caught 3 more today. All are on motors from lot M-2611, and the EOL fails started with firmware 2.4.1. Two separate causes are possible; Abdul is rolling the EOL station back to 2.4.0 at noon to split them. WC-3379 and WC-3362 can be recovered from the motor supplier.", sources: ["Warranty claims", "EOL logs", "BMS cloud"] },
    { q: "How much subsidy money is stuck?", a: "₹1.29 Cr across 4 files: Aug ₹34.4 L (approved, awaiting payment), Sep ₹37.1 L (with the testing agency), Oct ₹41.5 L (filed) and Nov ₹15.6 L that we can't file yet because 312 units are missing a VAHAN match. Nine dealers hold most of those registrations.", sources: ["Subsidy files", "VAHAN"] },
    { q: "Draft a message to dealers about missing VAHAN numbers", a: "Draft (not sent):\n\n\"Dear partner, our November subsidy file is waiting on registration numbers for scooters you delivered. Your list is attached. Please upload the RC copy or VAHAN number in the DMS by Saturday so we can file on Monday. Divya, Kaveri E-Motors\"", sources: ["Subsidy Filer", "Dealer DMS"] },
  ],
  run: {
    label: "Runs every 5 minutes on shift. You can also run it now.",
    title: "Line Pacer",
    steps: [
      { text: "Read cycle times from 7 stations", result: "Pack fit 2.9 min, EOL 3.1 min, takt 2.7" },
      { text: "Check part buffers against the plan", result: "Packs: 22 left, about 70 minutes" },
      { text: "Read EOL fails and firmware versions", result: "3 hall fails, all on 2.4.1" },
      { text: "Project end of shift", result: "158 if nothing changes, 168 with two fixes" },
      { text: "Draft line moves and alerts", result: "1 operator move, 1 firmware rollback" },
    ],
    outcome: "Moving one operator from PDI to pack fit and rolling EOL back to firmware 2.4.0 takes the shift from 158 to about 168. The last 12 depend on the 4 PM cell lot.",
    actions: ["Move 1 operator to pack fit", "Roll EOL to 2.4.0", "Ask cell supplier for 2 PM part-lot", "Tell dealers tomorrow's split"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function EvTwoWheelerDesk() {
  const [claims, setClaims] = React.useState(CLAIMS);
  const modules: DeskModule[] = [
    { id: "line", label: "Kit-to-rider", count: STATIONS.filter((s) => s.issue).length, title: "Kit-to-rider line", blurb: "Every station against takt, scooters moving through, and where they go after the gate", icon: Bike, notes: ["Each dot is a scooter moving down the line. A station turns amber or red when it runs over the 2.7 minute takt.", "Pull the andon on a station to stop the line and see who gets called.", "Click a station for the VINs at it and what's holding it up."], render: () => <LineHome /> },
    { id: "dealers", label: "Dealers", count: DEALERS.filter((d) => coverDays(d) < 10).length, title: "Dealer allocation", blurb: "Stock, bookings and cover at each dealer, and tomorrow's split", icon: Store, render: () => <DealersModule /> },
    { id: "warranty", label: "Warranty", count: claims.filter((c) => c.status === "New" || c.status === "Inspecting").length, title: "Warranty claims", blurb: "Claims by part, cost and whether the supplier pays", icon: ShieldAlert, render: () => <WarrantyModule claims={claims} setClaims={setClaims} /> },
    { id: "subsidy", label: "Subsidy files", count: FILES.filter((f) => f.status === "Docs missing").length, title: "Subsidy files", blurb: "Monthly claim files, what's with the testing agency and what's missing", icon: FileCheck2, render: () => <SubsidyModule /> },
    { id: "team", label: "People", title: "People", blurb: "Plant, firmware, sales, service and compliance", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents pacing the line, splitting stock and filing claims", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "Line PLC, BMS cloud, Tally, VAHAN and the dealer DMS", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: kit-to-rider line ---------------- */

function LineHome() {
  const desk = useDesk();
  const [andon, setAndon] = React.useState<string | null>(null);
  const [fixed, setFixed] = React.useState<Set<string>>(new Set());
  const [tick, setTick] = React.useState(0);
  const built = Math.min(PLAN, 96 + Math.floor(tick / 9));
  const [open, setOpen] = React.useState<string | null>(null);
  const station = STATIONS.find((s) => s.id === open) ?? null;
  const delivered = useDrift(118, 1, 5000);

  React.useEffect(() => {
    if (andon) return;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 450);
    return () => window.clearInterval(id);
  }, [andon]);

  const cycleOf = (s: Station) => (fixed.has(s.id) ? TAKT - 0.1 : s.cycle);
  const toneOf = (s: Station): Tone => (andon === s.id ? "late" : fixed.has(s.id) ? "ok" : s.tone);
  const slowest = Math.max(...STATIONS.map(cycleOf));
  const projected = Math.min(PLAN, Math.round(built + (180 - 96) * (TAKT / slowest) * 0.95));
  const units = 16;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Built this shift" value={`${built} / ${PLAN}`} delta="-4" deltaGood={false} hint="vs plan at this hour" icon={Bike} trend={[12, 34, 55, 72, 84, built]} />
        <Stat label="Projected by 5:30 PM" value={projected} hint={`slowest station ${slowest.toFixed(1)} min`} icon={GaugeIcon} tone={projected >= 170 ? "ok" : "warn"} />
        <Stat label="First-pass yield" value={fixed.has("S6") ? "98.2%" : "96.9%"} delta={fixed.has("S6") ? "+1.3" : "-1.4"} deltaGood={fixed.has("S6")} hint="EOL" icon={Cpu} tone={fixed.has("S6") ? "ok" : "warn"} />
        <Stat label="Rider handovers today" value={Math.round(delivered)} hint="across 64 dealers" icon={Store} tone="ok" />
      </div>
      <Panel live title="Kit-to-rider line" sub={andon ? `Line stopped: andon at ${STATIONS.find((s) => s.id === andon)?.name}` : `Takt ${TAKT} min · click a station`} action={andon ? <Btn size="sm" variant="solid" icon={Play} onClick={() => { setAndon(null); toast.success("Line restarted"); desk.log("Andon cleared, line restarted", "ok"); }}>Restart line</Btn> : <Pill tone="ok" mono>running</Pill>}>
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <div className="min-w-[860px]">
            <div className="relative">
              <div className="desk-scan relative h-14 rounded-[8px] border border-d-line bg-d-sunk">
                <div className={`absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 ${andon ? "" : "desk-belt"}`} style={{ background: "color-mix(in oklab, var(--d-accent) 25%, transparent)" }} />
                {Array.from({ length: units }, (_, i) => {
                  const pos = ((i / units) * 100 + tick * 0.55) % 100;
                  const stIdx = Math.min(STATIONS.length - 1, Math.floor((pos / 100) * STATIONS.length));
                  const st = STATIONS[stIdx];
                  return (
                    <span
                      key={i}
                      className="absolute top-1/2 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border"
                      style={{ left: `${pos}%`, transition: andon ? "none" : "left 450ms linear", background: "var(--d-panel)", borderColor: `var(--d-${toneOf(st) === "ok" ? "accent" : toneOf(st)})` }}
                    >
                      <Bike className="h-3.5 w-3.5" style={{ color: `var(--d-${toneOf(st) === "ok" ? "accent" : toneOf(st)})` }} />
                    </span>
                  );
                })}
              </div>
              <div className="mt-3 grid grid-cols-7 gap-2">
                {STATIONS.map((s) => {
                  const t = toneOf(s);
                  const c = cycleOf(s);
                  return (
                    <button key={s.id} type="button" onClick={() => setOpen(s.id)} className="rounded-[8px] border bg-d-panel p-2.5 text-left transition-colors hover:bg-d-sunk" style={{ borderColor: t === "ok" ? "var(--d-line)" : `var(--d-${t})` }}>
                      <p className="flex items-center justify-between font-mono text-[10.5px] text-d-mute">
                        {s.id}
                        {andon === s.id && <AlertOctagon className="h-3.5 w-3.5 text-d-late" />}
                      </p>
                      <p className="truncate text-[12.5px] font-semibold">{s.name}</p>
                      <p className="tnum mt-1 font-mono text-[18px] font-semibold" style={{ color: `var(--d-${t === "ok" ? "ink" : t})` }}>
                        {c.toFixed(1)}
                        <span className="text-[10.5px] text-d-mute"> min</span>
                      </p>
                      <Meter value={Math.min(c, TAKT * 1.25)} max={TAKT * 1.25} tone={c > TAKT ? (c > 3 ? "late" : "warn") : "ok"} height={4} />
                      <p className="mt-1 font-mono text-[10.5px] text-d-mute">WIP {s.wip} · {s.ops} ops</p>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mt-4 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-3 rounded-[8px] border border-dashed border-d-line p-3 text-[12px]">
              <div>
                <p className="font-mono text-[10.5px] text-d-mute">GATE</p>
                <p className="font-semibold">22 ready for loading</p>
              </div>
              <Truck className="h-4 w-4 text-d-accent" />
              <div>
                <p className="font-mono text-[10.5px] text-d-mute">IN TRANSIT</p>
                <p className="font-semibold">46 to 5 dealers</p>
              </div>
              <Store className="h-4 w-4 text-d-accent" />
              <div>
                <p className="font-mono text-[10.5px] text-d-mute">DEALER → RIDER</p>
                <p className="font-semibold">{Math.round(delivered)} handed over today</p>
              </div>
            </div>
          </div>
        </div>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <Panel title="Today by model" sub="Built so far vs plan">
          <Bars height={170} data={MODELS.map((m) => ({ label: m.name, value: Math.round(built * m.share), note: m.pack, stack: [{ name: "Built", value: Math.round(built * m.share), tone: "accent" as const }, { name: "To build", value: Math.round((PLAN - built) * m.share), tone: "neutral" as const }] }))} />
        </Panel>
        <Panel title="Line fixes" sub="Suggested by Line Pacer">
          <ul className="space-y-2">
            {[
              { id: "S4", text: "Move 1 operator from PDI to pack fit", gain: "+6 scooters" },
              { id: "S6", text: "Roll EOL station back to firmware 2.4.0", gain: "+4 scooters, yield +1.3" },
            ].map((f) => (
              <li key={f.id} className="flex items-center gap-3 rounded-[8px] border border-d-line p-3">
                <Wrench className="h-4 w-4 shrink-0 text-d-accent" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium">{f.text}</p>
                  <p className="font-mono text-[11px] text-d-mute">{f.gain}</p>
                </div>
                {fixed.has(f.id) ? (
                  <Pill tone="ok">Done</Pill>
                ) : (
                  <Btn
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      setFixed((s) => new Set(s).add(f.id));
                      toast.success(f.text, { description: "Harini notified on the line tablet" });
                      desk.log(`Line fix: ${f.text}`, "ok");
                    }}
                  >
                    Apply
                  </Btn>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <Sheet
        open={!!station}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={station ? `${station.id} · ${station.ops} operators · WIP ${station.wip}` : ""}
        title={station?.name ?? ""}
        sub={station ? `Cycle ${cycleOf(station).toFixed(1)} min against takt ${TAKT} min` : ""}
        footer={
          station && (
            <>
              <Btn
                icon={andon === station.id ? Play : Pause}
                variant={andon === station.id ? "outline" : "danger"}
                onClick={() => {
                  if (andon === station.id) {
                    setAndon(null);
                    toast.success("Andon cleared");
                    desk.log(`Andon cleared at ${station.name}`, "ok");
                  } else {
                    setAndon(station.id);
                    toast.error(`Andon at ${station.name}`, { description: "Line stopped. Harini and the team lead called." });
                    desk.log(`Andon pulled at ${station.name}`, "late");
                  }
                }}
              >
                {andon === station.id ? "Clear andon" : "Pull andon"}
              </Btn>
              {station.issue && !fixed.has(station.id) && (
                <Btn
                  variant="solid"
                  icon={Wrench}
                  onClick={() => {
                    setFixed((s) => new Set(s).add(station.id));
                    toast.success(`${station.name} back on takt`);
                    desk.log(`${station.name} issue resolved`, "ok");
                  }}
                >
                  Mark fixed
                </Btn>
              )}
            </>
          )
        }
      >
        {station && (
          <div className="space-y-4">
            {station.issue && !fixed.has(station.id) && <div className="rounded-[8px] border border-d-warn/40 bg-d-warn/10 p-3 text-[13px]">{station.issue}</div>}
            <KV items={[{ k: "Cycle", v: `${cycleOf(station).toFixed(1)} min` }, { k: "Takt", v: `${TAKT} min` }, { k: "WIP", v: station.wip }, { k: "Operators", v: station.ops }]} />
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Scooters at this station</p>
              <ul className="space-y-1.5">
                {station.vins.map((v, i) => (
                  <li key={v} className="flex items-center justify-between rounded-[8px] border border-d-line px-3 py-2 font-mono text-[12px]">
                    {v}
                    <span className="text-d-mute">{v.includes("P") ? "Nila Plus" : v.includes("C") ? "Cargo" : "Nila"} · {i === 0 ? "in work" : "waiting"}</span>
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

/* ---------------- Dealers ---------------- */

function DealersModule() {
  const desk = useDesk();
  const [alloc, setAlloc] = React.useState<Record<string, number>>({ D09: 18, D06: 20, D02: 20, D04: 20, D01: 16, D03: 14, D07: 8, D05: 6, D08: 0, D10: 0 });
  const [open, setOpen] = React.useState<Dealer | null>(null);
  const total = Object.values(alloc).reduce((a, n) => a + n, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Dealer stock" value={`${DEALERS.reduce((a, d) => a + d.stock, 0)} units`} hint="top 10 dealers" icon={Store} />
        <Stat label="Open bookings" value={DEALERS.reduce((a, d) => a + d.bookings, 0)} delta="+22" hint="Pongal pull-in" icon={Bike} tone="ok" />
        <Stat label="Tomorrow's split" value={`${total} / 160`} hint={total > 160 ? "over the build" : "units allocated"} icon={Truck} tone={total > 160 ? "late" : "accent"} />
        <Stat label="Dealer dues" value={inr(DEALERS.reduce((a, d) => a + d.dues, 0), { compact: true })} hint="Swift Fleets ₹21.5 L" icon={IndianRupee} tone="warn" />
      </div>
      <Panel title="Allocation for tomorrow" sub="Click a dealer for detail. Use − and + to change the split.">
        <DataTable
          rows={DEALERS}
          rowKey={(d) => d.id}
          onRow={setOpen}
          columns={[
            { key: "name", label: "Dealer", render: (d) => <span className="font-medium">{d.name}</span>, sort: (d) => d.name },
            { key: "city", label: "City", render: (d) => <span className="text-d-mute">{d.city}, {d.state}</span>, wide: true },
            { key: "stock", label: "Stock", align: "right", render: (d) => <span className="tnum font-mono">{d.stock}</span>, sort: (d) => d.stock },
            { key: "book", label: "Bookings", align: "right", render: (d) => <span className="tnum font-mono">{d.bookings}</span>, sort: (d) => d.bookings },
            { key: "cover", label: "Cover", align: "right", render: (d) => <span className="tnum font-mono" style={{ color: coverDays(d) < 10 ? "var(--d-late)" : coverDays(d) > 28 ? "var(--d-warn)" : undefined }}>{d.sold30 ? `${coverDays(d)}d` : "—"}</span>, sort: (d) => coverDays(d) },
            {
              key: "alloc",
              label: "Send",
              align: "right",
              render: (d) => (
                <span className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button type="button" className="h-6 w-6 rounded border border-d-line text-d-mute hover:text-d-ink" onClick={() => setAlloc((a) => ({ ...a, [d.id]: Math.max(0, (a[d.id] ?? 0) - 2) }))} aria-label="Less">
                    −
                  </button>
                  <span className="tnum w-7 text-center font-mono font-semibold">{alloc[d.id] ?? 0}</span>
                  <button type="button" className="h-6 w-6 rounded border border-d-line text-d-mute hover:text-d-ink" onClick={() => setAlloc((a) => ({ ...a, [d.id]: (a[d.id] ?? 0) + 2 }))} aria-label="More">
                    +
                  </button>
                </span>
              ),
            },
          ]}
        />
        <div className="mt-4 flex justify-end">
          <Btn
            variant="solid"
            icon={Truck}
            onClick={() => {
              toast.success(`Split confirmed: ${total} units`, { description: "Dealers notified in the DMS; invoices drafted in Tally" });
              desk.log(`Tomorrow's allocation confirmed, ${total} units`, "ok");
            }}
          >
            Confirm split
          </Btn>
        </div>
      </Panel>
      <Panel title="Days of cover by dealer" sub="Stock plus in transit, against the last 30 days of sales">
        <HBars format={(v) => `${v} days`} data={DEALERS.filter((d) => d.sold30).map((d) => ({ label: d.name, value: coverDays(d), tone: coverDays(d) < 10 ? "late" : coverDays(d) > 28 ? "warn" : "ok" }))} />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.city}, ${open.state}` : ""}
        title={open?.name ?? ""}
        sub={open ? `${open.stock} in stock · ${open.bookings} bookings · ${open.sold30} sold in 30 days` : ""}
        footer={
          open && (
            <>
              <Btn icon={IndianRupee} disabled={!open.dues} onClick={() => { toast.success("Dues reminder sent", { description: `${open.name} · ${inr(open.dues)}` }); desk.log(`Dues reminder to ${open.name}`); }}>
                Remind dues
              </Btn>
              <Btn variant="solid" onClick={() => { setAlloc((a) => ({ ...a, [open.id]: 0 })); toast(`Shipments paused for ${open.name}`); desk.log(`Shipments paused to ${open.name}`, "warn"); setOpen(null); }}>
                Pause shipments
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Cover", v: open.sold30 ? `${coverDays(open)} days` : "Fleet account" }, { k: "In transit", v: open.inTransit }, { k: "Dues", v: open.dues ? inr(open.dues) : "Clear" }, { k: "Tomorrow", v: `${alloc[open.id] ?? 0} units` }]} />
            <Bars height={120} data={MODELS.map((m) => ({ label: m.name, value: Math.round(open.stock * m.share) }))} />
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Warranty ---------------- */

function WarrantyModule({ claims, setClaims }: { claims: Claim[]; setClaims: React.Dispatch<React.SetStateAction<Claim[]>> }) {
  const desk = useDesk();
  const [part, setPart] = React.useState<"All" | Claim["part"]>("All");
  const open = claims.filter((c) => c.status === "New" || c.status === "Inspecting");
  const shown = claims.filter((c) => part === "All" || c.part === part);
  const parts: Claim["part"][] = ["Battery", "Motor", "Charger", "Controller", "Other"];
  const tones: Tone[] = ["late", "warn", "info", "accent", "neutral"];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Open claims" value={open.length} icon={ShieldAlert} tone="warn" />
        <Stat label="Open claim value" value={inr(open.reduce((a, c) => a + c.cost, 0))} icon={IndianRupee} />
        <Stat label="Recoverable from suppliers" value={inr(claims.filter((c) => c.supplierBack && c.status !== "Rejected").reduce((a, c) => a + c.cost, 0))} hint="cells and motors" icon={BatteryCharging} tone="ok" />
        <Stat label="Claims per 1,000 on road" value="4.1" delta="+0.6" deltaGood={false} hint="11,400 scooters" icon={Cpu} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <Panel title="Waiting for a decision" sub="Warranty Triage sorted these; approve to ship parts to the dealer">
          <ApprovalQueue
            approveLabel="Approve"
            holdLabel="Reject"
            items={open.map((c) => ({ id: c.id, title: `${c.id} · ${c.part}: ${c.fault}`, sub: `${c.model} · ${c.vin} · ${c.km.toLocaleString("en-IN")} km · ${c.dealer}`, amount: inr(c.cost), meta: c.supplierBack ? "supplier pays" : undefined, tone: c.part === "Battery" ? "late" : "warn" }))}
            onDecide={(id, d) => {
              setClaims((cur) => cur.map((c) => (c.id === id ? { ...c, status: d === "approved" ? "Approved" : d === "held" ? "Rejected" : c.status } : c)));
              if (d) desk.log(`${id} ${d === "approved" ? "approved" : "rejected"}`, d === "approved" ? "ok" : "late");
            }}
          />
        </Panel>
        <Panel title="By part" sub="All claims this month">
          <Donut center={claims.length} sub="claims" segments={parts.map((p, i) => ({ label: p, value: claims.filter((c) => c.part === p).length, tone: tones[i] }))} />
        </Panel>
      </div>
      <Panel title="All claims" action={<Segmented size="sm" options={["All", ...parts] as const} value={part} onChange={setPart} />}>
        <DataTable
          rows={shown}
          rowKey={(c) => c.id}
          columns={[
            { key: "id", label: "Claim", render: (c) => <span className="font-mono text-[12px]">{c.id}</span> },
            { key: "fault", label: "Fault", render: (c) => <span className="font-medium">{c.fault}</span> },
            { key: "dealer", label: "Dealer", render: (c) => <span className="text-d-mute">{c.dealer}</span>, wide: true },
            { key: "km", label: "Km", align: "right", render: (c) => <span className="tnum font-mono">{c.km.toLocaleString("en-IN")}</span>, sort: (c) => c.km },
            { key: "cost", label: "Cost", align: "right", render: (c) => <span className="tnum font-mono">{inr(c.cost)}</span>, sort: (c) => c.cost },
            { key: "st", label: "Status", render: (c) => <Pill tone={CLAIM_TONE[c.status]}>{c.status}</Pill> },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Subsidy ---------------- */

function SubsidyModule() {
  const desk = useDesk();
  const [docs, setDocs] = React.useState([
    { id: "inv", label: "Tax invoice with chassis and motor number", sub: "830 of 830 matched", done: true },
    { id: "kyc", label: "Buyer Aadhaar and consent", sub: "830 of 830", done: true },
    { id: "vahan", label: "VAHAN registration match", sub: "312 November units missing, 9 dealers", done: false },
    { id: "loc", label: "Local-content declaration for the quarter", sub: "Signed by CA, uploaded", done: true },
    { id: "test", label: "Testing agency COP certificate", sub: "Valid till Mar 2027", done: true },
  ]);
  const pending = FILES.filter((f) => f.status !== "Paid");
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Pending" value={inr(pending.reduce((a, f) => a + f.amount, 0), { compact: true })} hint={`${pending.length} files`} icon={IndianRupee} tone="warn" />
        <Stat label="Units in pending files" value={pending.reduce((a, f) => a + f.units, 0).toLocaleString("en-IN")} hint="₹5,000 each" icon={Bike} />
        <Stat label="Units missing docs" value="312" hint="VAHAN not matched" icon={FileCheck2} tone="late" />
        <Stat label="Average days to payment" value="94" delta="+11" deltaGood={false} icon={GaugeIcon} />
      </div>
      <Panel title="Where the money is" sub="Pending subsidy by file stage">
        <AgingBar
          format={(v) => inr(v, { compact: true })}
          buckets={[
            { label: "Docs missing", value: FILES.filter((f) => f.status === "Docs missing").reduce((a, f) => a + f.amount, 0), tone: "late" },
            { label: "Filed", value: FILES.filter((f) => f.status === "Filed").reduce((a, f) => a + f.amount, 0), tone: "info" },
            { label: "With testing agency", value: FILES.filter((f) => f.status === "Under testing agency").reduce((a, f) => a + f.amount, 0), tone: "warn" },
            { label: "Approved, unpaid", value: FILES.filter((f) => f.status === "Approved").reduce((a, f) => a + f.amount, 0), tone: "ok" },
          ]}
        />
      </Panel>
      <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <Panel title="Monthly files">
          <DataTable
            rows={FILES}
            rowKey={(f) => f.id}
            columns={[
              { key: "id", label: "File", render: (f) => <span className="font-mono text-[12px]">{f.id}</span> },
              { key: "m", label: "Month", render: (f) => f.month },
              { key: "u", label: "Units", align: "right", render: (f) => <span className="tnum font-mono">{f.units}</span> },
              { key: "a", label: "Amount", align: "right", render: (f) => <span className="tnum font-mono">{inr(f.amount, { compact: true })}</span> },
              { key: "s", label: "Status", render: (f) => <Pill tone={f.status === "Paid" ? "ok" : f.status === "Docs missing" ? "late" : f.status === "Approved" ? "accent" : "info"}>{f.status}</Pill> },
            ]}
          />
        </Panel>
        <Panel title="November file checklist" sub="Tick when done. Filing opens when all five are green.">
          <Checklist
            items={docs}
            onToggle={(id) => {
              setDocs((cur) => cur.map((d) => (d.id === id ? { ...d, done: !d.done } : d)));
              desk.log(`Subsidy checklist: ${docs.find((d) => d.id === id)?.label}`);
            }}
          />
          <Btn
            className="mt-3 w-full"
            variant="solid"
            icon={FileCheck2}
            disabled={docs.some((d) => !d.done)}
            onClick={() => {
              toast.success("November file submitted", { description: "312 units · ₹15.6 L" });
              desk.log("November subsidy file submitted", "ok");
            }}
          >
            {docs.some((d) => !d.done) ? `${docs.filter((d) => !d.done).length} item left` : "Submit November file"}
          </Btn>
        </Panel>
      </div>
    </div>
  );
}
