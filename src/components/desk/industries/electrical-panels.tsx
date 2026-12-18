"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Bot,
  CalendarCheck,
  Cable,
  CircuitBoard,
  ClipboardCheck,
  FileText,
  IndianRupee,
  KanbanSquare,
  MessageCircle,
  Plug,
  ShieldCheck,
  Truck,
  Users,
  Wrench,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, HBars } from "../charts";
import { AgingBar, Board, Checklist, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Sabari Switchgear Works, Coimbatore. Fictional LT panel builder.
   ============================================================ */

const STAGES = ["GA drawing", "Sheet metal", "Busbar", "Wiring", "FAT", "Dispatch"] as const;
type Stage = (typeof STAGES)[number];
const AMBER = "#e0a100";

type Job = {
  id: string;
  bay: string;
  name: string;
  client: string;
  sections: number;
  stage: Stage;
  /** progress inside the current stage, 0..100 */
  pct: number;
  copperKg: number;
  copperIssued: number;
  value: number;
  fat: string;
  engineer: string;
  risk?: string;
};

const SEED_PANELS: Job[] = [
  { id: "SSW-2604", bay: "B1", name: "Main PCC 2500 A", client: "Kovai Spinning Mills, Palladam", sections: 7, stage: "Wiring", pct: 62, copperKg: 620, copperIssued: 620, value: 3850000, fat: "22 Dec", engineer: "Arun" },
  { id: "SSW-2607", bay: "B2", name: "MCC, 32 feeders", client: "Amaravathi Sugars, Udumalpet", sections: 9, stage: "Busbar", pct: 35, copperKg: 410, copperIssued: 230, value: 2960000, fat: "30 Dec", engineer: "Divya", risk: "Short 180 kg of 100×10 copper flat for the horizontal bus" },
  { id: "SSW-2609", bay: "B3", name: "APFC 600 kVAr", client: "Aathi Textiles, Tiruppur", sections: 4, stage: "FAT", pct: 50, copperKg: 140, copperIssued: 140, value: 1120000, fat: "Today 3 PM", engineer: "Arun" },
  { id: "SSW-2610", bay: "B4", name: "DG sync panel, 2 × 1010 kVA", client: "Sree Annai Hospital, Erode", sections: 5, stage: "Wiring", pct: 30, copperKg: 260, copperIssued: 260, value: 2480000, fat: "29 Dec", engineer: "Manoj", risk: "2000 A ACB delivery slipped to 26 Dec" },
  { id: "SSW-2612", bay: "B5", name: "LT distribution board", client: "Kurinji IT Park, Tower B", sections: 6, stage: "Sheet metal", pct: 70, copperKg: 300, copperIssued: 0, value: 1840000, fat: "8 Jan", engineer: "Manoj" },
  { id: "SSW-2613", bay: "B6", name: "VFD panel, 4 × 75 kW", client: "Perur Pumps", sections: 3, stage: "GA drawing", pct: 80, copperKg: 60, copperIssued: 0, value: 1490000, fat: "16 Jan", engineer: "Divya", risk: "GA rev 2 with client for 6 days" },
  { id: "SSW-2605", bay: "B7", name: "Main LT panel 1600 A", client: "Nilgiri Dairy Co-op, Ooty", sections: 5, stage: "Dispatch", pct: 60, copperKg: 380, copperIssued: 380, value: 2160000, fat: "Done 15 Dec", engineer: "Arun" },
  { id: "SSW-2614", bay: "B8", name: "Feeder pillars × 6", client: "Bhavani Foundry, Karumathampatti", sections: 6, stage: "Busbar", pct: 55, copperKg: 90, copperIssued: 90, value: 870000, fat: "2 Jan", engineer: "Manoj" },
];
const BAYS = ["B1", "B2", "B3", "B4", "B5", "B6", "B7", "B8", "B9"];

const STAGE_TONE: Record<Stage, Tone> = { "GA drawing": "neutral", "Sheet metal": "info", Busbar: "warn", Wiring: "accent", FAT: "ok", Dispatch: "ok" };
const CHECKS: Record<Stage, string[]> = {
  "GA drawing": ["GA and SLD sent to client", "Client comments closed", "Bill of materials frozen"],
  "Sheet metal": ["CRCA sheets cut and punched", "Powder coat RAL 7035", "Gland plates and doors fitted"],
  Busbar: ["Copper flats cut and bent", "Heat-shrink sleeving", "Torque marks on every joint"],
  Wiring: ["Power wiring by drawing", "Control wiring and ferrules", "Meters and relays set"],
  FAT: ["IR test at 1 kV", "HV test 2.5 kV for 1 minute", "Relay and interlock check, client sign-off"],
  Dispatch: ["Packed in shrink and wooden crate", "Test certificate and manuals in box", "E-way bill and LR"],
};

type Project = { id: string; client: string; scope: string; value: number; stage: "Quoted" | "GA drawing" | "In build" | "FAT done" | "Dispatched" | "Energised"; owner: string; next: string };
const SEED_PROJECTS: Project[] = [
  { id: "Q-1188", client: "Velan Hosiery, Tiruppur", scope: "APFC 300 kVAr + MLDB", value: 1260000, stage: "Quoted", owner: "Karthik", next: "Price call Friday" },
  { id: "Q-1191", client: "Sri Ranga Hospitals, Salem", scope: "DG sync + ATS", value: 3420000, stage: "Quoted", owner: "Karthik", next: "Tech clarification on ACB make" },
  { id: "Q-1194", client: "Thirumalai Rice Mill, Kangeyam", scope: "MCC 18 feeders", value: 1580000, stage: "Quoted", owner: "Divya", next: "Site visit Saturday" },
  { id: "SSW-2613", client: "Perur Pumps", scope: "VFD panel 4 × 75 kW", value: 1490000, stage: "GA drawing", owner: "Divya", next: "GA rev 2 approval" },
  { id: "SSW-2612", client: "Kurinji IT Park, Tower B", scope: "LT distribution board", value: 1840000, stage: "In build", owner: "Manoj", next: "Sheet metal to busbar" },
  { id: "SSW-2604", client: "Kovai Spinning Mills", scope: "Main PCC 2500 A", value: 3850000, stage: "In build", owner: "Arun", next: "FAT 22 Dec" },
  { id: "SSW-2607", client: "Amaravathi Sugars", scope: "MCC, 32 feeders", value: 2960000, stage: "In build", owner: "Divya", next: "Copper indent" },
  { id: "SSW-2610", client: "Sree Annai Hospital", scope: "DG sync panel", value: 2480000, stage: "In build", owner: "Manoj", next: "ACB 26 Dec" },
  { id: "SSW-2614", client: "Bhavani Foundry", scope: "Feeder pillars × 6", value: 870000, stage: "In build", owner: "Manoj", next: "Busbar this week" },
  { id: "SSW-2609", client: "Aathi Textiles", scope: "APFC 600 kVAr", value: 1120000, stage: "In build", owner: "Arun", next: "FAT today 3 PM" },
  { id: "SSW-2605", client: "Nilgiri Dairy Co-op", scope: "Main LT panel 1600 A", value: 2160000, stage: "FAT done", owner: "Arun", next: "Truck Friday, ghat route" },
  { id: "SSW-2598", client: "Saravana Polymers, Annur", scope: "PCC 1250 A", value: 1940000, stage: "Dispatched", owner: "Manoj", next: "Energisation 23 Dec" },
  { id: "SSW-2591", client: "Kongu Engineering Works", scope: "MCC + PLC panel", value: 2240000, stage: "Energised", owner: "Arun", next: "Retention due Dec 2027" },
];
const PROJECT_COLS: { id: Project["stage"]; label: string; tone?: Tone }[] = [
  { id: "Quoted", label: "Quoted", tone: "neutral" },
  { id: "GA drawing", label: "GA drawing", tone: "info" },
  { id: "In build", label: "In build", tone: "accent" },
  { id: "FAT done", label: "FAT done", tone: "ok" },
  { id: "Dispatched", label: "Dispatched", tone: "warn" },
  { id: "Energised", label: "Energised", tone: "ok" },
];

type StockItem = { item: string; kind: "Copper" | "Breakers" | "Relays & meters" | "Sheet"; onHand: number; reserved: number; unit: string; reorder: number; supplier: string };
const STOCK: StockItem[] = [
  { item: "Copper flat 100 × 10", kind: "Copper", onHand: 640, reserved: 820, unit: "kg", reorder: 500, supplier: "Madhav Copper, Silvassa" },
  { item: "Copper flat 50 × 10", kind: "Copper", onHand: 1480, reserved: 760, unit: "kg", reorder: 600, supplier: "Madhav Copper, Silvassa" },
  { item: "Copper flat 25 × 5", kind: "Copper", onHand: 1080, reserved: 310, unit: "kg", reorder: 300, supplier: "Raj Metals, Coimbatore" },
  { item: "ACB 2000 A, 4 pole, EDO", kind: "Breakers", onHand: 1, reserved: 2, unit: "nos", reorder: 1, supplier: "Switchgear dealer, Chennai" },
  { item: "MCCB 250 A, 36 kA", kind: "Breakers", onHand: 22, reserved: 18, unit: "nos", reorder: 10, supplier: "Switchgear dealer, Coimbatore" },
  { item: "MCCB 100 A, 25 kA", kind: "Breakers", onHand: 46, reserved: 41, unit: "nos", reorder: 20, supplier: "Switchgear dealer, Coimbatore" },
  { item: "APFC relay, 12 stage", kind: "Relays & meters", onHand: 3, reserved: 2, unit: "nos", reorder: 2, supplier: "Elmeas Controls, Pune" },
  { item: "Multi-function meter, class 0.5", kind: "Relays & meters", onHand: 38, reserved: 26, unit: "nos", reorder: 15, supplier: "Elmeas Controls, Pune" },
  { item: "CRCA sheet 2 mm", kind: "Sheet", onHand: 4.2, reserved: 3.1, unit: "t", reorder: 2, supplier: "Sakthi Steels, Ganapathy" },
];

type Bill = { id: string; client: string; kind: "Advance" | "On dispatch" | "Retention"; amount: number; days: number; due: string; note?: string };
const BILLS: Bill[] = [
  { id: "SSW/26-27/211", client: "Nilgiri Dairy Co-op", kind: "On dispatch", amount: 1080000, days: 0, due: "On dispatch Friday", note: "50% against dispatch" },
  { id: "SSW/26-27/204", client: "Saravana Polymers", kind: "On dispatch", amount: 970000, days: 26, due: "30 days", note: "Promised after energisation" },
  { id: "SSW/25-26/318", client: "Kovai Spinning Mills", kind: "Retention", amount: 640000, days: 392, due: "Eligible now", note: "Defect liability ended 20 Nov" },
  { id: "SSW/25-26/296", client: "Kongu Engineering Works", kind: "Retention", amount: 224000, days: 210, due: "Dec 2027" },
  { id: "SSW/25-26/274", client: "Aruvi Paper Boards", kind: "Retention", amount: 410000, days: 455, due: "Eligible now", note: "Needs bank guarantee return letter" },
  { id: "SSW/26-27/188", client: "Amaravathi Sugars", kind: "Advance", amount: 888000, days: 41, due: "On order", note: "30% advance, still pending" },
  { id: "SSW/25-26/301", client: "Pollachi Coir Exports", kind: "Retention", amount: 186000, days: 380, due: "Eligible now" },
  { id: "SSW/26-27/162", client: "Thudiyalur Castings", kind: "On dispatch", amount: 1340000, days: 74, due: "45 days" },
  { id: "SSW/25-26/240", client: "Annur Weaving Park", kind: "Retention", amount: 320000, days: 520, due: "Disputed", note: "Client says one feeder tripped in DLP" },
];

const team: TeamMember[] = [
  { name: "S. Karthikeyan", role: "Owner", status: "Busy", load: 92, focus: "Copper indent, two quotes and the Aathi FAT at 3", tasks: [{ title: "Approve copper indent ₹12.2 L", due: "11:00" }, { title: "Sri Ranga quote clarification", due: "1:00" }, { title: "Witness Aathi APFC FAT", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2004" },
  { name: "R. Arun Prakash", role: "Production engineer, bays 1, 3, 7", status: "On floor", load: 88, focus: "Kovai PCC wiring; Aathi FAT prep", tasks: [{ title: "IR test sheets for Aathi", due: "2:00" }, { title: "Nilgiri crate check", due: "5:00", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Divya Natarajan", role: "Design engineer, GA & SLD", status: "Busy", load: 81, focus: "Perur VFD GA rev 2 and Amaravathi bus design", tasks: [{ title: "Chase Perur on GA rev 2", due: "12:00" }, { title: "Thirumalai site visit plan", due: "Sat" }], week: [1, 1, 1, 1, 1, 0], since: "2018" },
  { name: "Manoj Kumar", role: "Production engineer, bays 4, 5, 8", status: "On floor", load: 74, focus: "Sree Annai sync panel wiring around the ACB gap", tasks: [{ title: "Wire PLC section first", due: "today" }, { title: "Kurinji doors fitting", due: "Fri" }], week: [1, 1, 1, 1, 1, 1], since: "2016" },
  { name: "Selvam P.", role: "Busbar foreman", status: "On floor", load: 90, focus: "Amaravathi MCC vertical bus; short on 100×10", tasks: [{ title: "Bus drawings for Bhavani pillars", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2009" },
  { name: "Lakshmi Priya", role: "Purchase & stores", status: "Busy", load: 68, focus: "ACB follow-up and copper quotes", tasks: [{ title: "3 copper quotes in", due: "done", done: true }, { title: "ACB dispatch proof from dealer", due: "3:00" }], week: [1, 1, 1, 1, 1, 0], since: "2019" },
  { name: "Gopinath V.", role: "Site & energisation", status: "In field", load: 60, focus: "Saravana Polymers cable termination, Annur", tasks: [{ title: "Energisation checklist Saravana", due: "23 Dec" }], week: [1, 1, 0, 1, 1, 1], since: "2014" },
  { name: "Revathi S.", role: "Accounts", status: "Off", load: 30, focus: "Retention claims drafted, back tomorrow", tasks: [{ title: "Retention letters ×3", due: "tomorrow" }], week: [1, 1, 1, 1, 1, 0], since: "2020" },
];

const agents: WorkforceAgent[] = [
  { name: "Bay Tracker", role: "Reads stage photos from each bay and updates the build board", icon: CircuitBoard, status: "Running", runsToday: 18, hoursSaved: 4, accuracy: 94, last: "6 min ago", skills: ["Photos", "Stage checklists", "WhatsApp"], schedule: "Every hour, 8 AM – 8 PM", log: ["B1 Kovai PCC wiring at 62%", "B3 Aathi APFC ready for FAT", "B5 Kurinji doors fitted"] },
  { name: "Copper Planner", role: "Matches busbar drawings to copper stock and rates", icon: Cable, status: "Needs you", runsToday: 3, hoursSaved: 3, accuracy: 91, last: "40 min ago", skills: ["Bus drawings", "Copper rates", "Tally PO"], schedule: "Daily 10 AM, and on every new GA", inbox: [{ title: "Indent 1,200 kg copper, ₹12.2 L", detail: "100×10 flat short 180 kg for Amaravathi; next two jobs need 1,020 kg more. Lowest of 3 quotes at ₹1,018/kg." }], log: ["100×10 short 180 kg for SSW-2607", "Copper up 2.1% this week", "Compared 3 quotes, Madhav lowest"] },
  { name: "FAT Scheduler", role: "Books client witness tests and sends test sheets", icon: CalendarCheck, status: "Running", runsToday: 2, hoursSaved: 2, accuracy: 96, last: "1 h ago", skills: ["Calendar", "Test sheets", "Email"], schedule: "When a panel reaches wiring 80%", log: ["Aathi FAT confirmed 3 PM today", "Kovai FAT invite for 22 Dec", "Sent IR and HV formats to Aathi"] },
  { name: "Retention Chaser", role: "Tracks defect liability dates and raises retention claims", icon: IndianRupee, status: "Needs you", runsToday: 1, hoursSaved: 3, accuracy: 93, last: "today 9 AM", skills: ["DLP dates", "Letters", "Tally"], schedule: "Weekly, Mondays", inbox: [{ title: "3 retentions eligible, ₹12.4 L", detail: "Kovai ₹6.4 L, Aruvi ₹4.1 L, Pollachi Coir ₹1.9 L. Letters drafted." }], log: ["Kovai DLP ended 20 Nov", "Annur dispute logged, needs owner call", "Drafted 3 claim letters"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Sales bills, retention ledger and purchase orders.", synced: "8 min ago", records: "9,420 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Bay photos, client updates and FAT invites.", synced: "just now", records: "1,880 chats", mark: "W", color: "#1f9d55" },
  { name: "AutoCAD drawings folder", category: "Design", status: "Syncing", detail: "GA, SLD and busbar drawings by job number.", synced: "live", records: "1,212 drawings", mark: "CAD", color: "#c0392b" },
  { name: "MCX copper feed", category: "Rates", status: "Connected", detail: "Daily copper rate for quotes and indents.", synced: "10:00 AM", records: "rate", mark: "Cu", color: "#b87333" },
  { name: "Gmail", category: "Messaging", status: "Connected", detail: "Enquiries and client comments on drawings.", synced: "5 min ago", records: "2,600 threads", mark: "G", color: "#ea4335" },
  { name: "Insulation tester", category: "Testing", status: "Available", detail: "Pull IR readings straight into the test certificate.", synced: "—", records: "—", mark: "IR", color: "#475569" },
];

/* ============================================================
   Config
   ============================================================ */

const baseConfig: DeskConfig = {
  slug: "electrical-panels",
  company: "Sabari Switchgear Works",
  brand: "Sabari",
  city: "Coimbatore",
  state: "TN",
  icon: Zap,
  tagline: "LT panels for 40+ mills and hospitals · 9 build bays · 74 people",
  owner: { name: "S. Karthikeyan", first: "Karthik", initials: "SK", role: "Owner" },
  theme: {
    variant: "inbox",
    paper: "#f5f4f0",
    panel: "#ffffff",
    sunk: "#eceae3",
    ink: "#1e2b3a",
    mute: "#5f6b78",
    line: "#e0ddd3",
    accent: "#1e2b3a",
    accentInk: "#ffd24d",
    soft: "#fbf0cf",
    ok: "#2e8a5e",
    warn: "#b98200",
    late: "#c0442f",
    info: "#2f6e9e",
    heading: "sans",
    radius: 12,
  },
  brief:
    "Aathi's APFC panel is in FAT at 3 PM and can ship Monday. The Amaravathi MCC is stuck for 180 kg of copper, so the ₹12.2 L indent is the one decision that keeps two FAT dates. ₹12.4 L of retention is ready to claim and nobody has asked for it yet.",
  pulse: [
    { label: "Panels in bays", value: "8 / 9", delta: "+1", trend: [6, 6, 7, 7, 8, 8, 8], module: "bays" },
    { label: "FATs this week", value: "2", delta: "+1", trend: [1, 0, 1, 2, 1, 1, 2], tone: "ok", module: "bays" },
    { label: "Order book", value: "₹1.68 Cr", delta: "+14%", trend: [1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.68], module: "projects" },
    { label: "Retention due", value: "₹17.8 L", delta: "+₹6.4 L", good: false, trend: [9, 10, 11, 11, 12, 12, 17.8], tone: "warn", module: "money" },
    { label: "Copper rate", value: "₹1,018/kg", delta: "+2.1%", good: false, trend: [985, 990, 996, 1001, 1008, 1012, 1018], module: "stock" },
  ],
  decisions: [
    { id: "e1", kind: "Approve", from: "Copper Planner", title: "Indent 1,200 kg copper flat at ₹1,018/kg", context: "100×10 flat is short 180 kg for the Amaravathi MCC horizontal bus. Kurinji and Bhavani need another 1,020 kg in January. Copper is up 2.1% this week.", recommendation: "Approve Madhav Copper, lowest of 3 quotes, delivery Monday. ₹12.2 L plus GST.", impact: "₹12.2 L", module: "stock", approveLabel: "Approve indent" },
    { id: "e2", kind: "Money", from: "Retention Chaser", title: "₹12.4 L of retention can be claimed today", context: "Kovai Spinning (₹6.4 L), Aruvi Paper (₹4.1 L) and Pollachi Coir (₹1.9 L) are past their 12-month defect liability with no complaints.", recommendation: "Send the three claim letters from Revathi's drafts. Aruvi also needs a BG return request.", impact: "₹12.4 L", module: "money", approveLabel: "Send claims" },
    { id: "e3", kind: "Risk", from: "Manoj Kumar", title: "Sree Annai FAT slips if the ACB lands on 26 Dec", context: "The 2000 A ACB is late from the dealer. Kurinji has one in stock that it won't need until 5 Jan.", recommendation: "Borrow Kurinji's ACB for Sree Annai and re-order for Kurinji. FAT stays on 29 Dec.", module: "bays", approveLabel: "Swap ACB" },
    { id: "e4", kind: "Reply", from: "Perur Pumps", title: "\"Will you hold the price if we approve the GA next week?\"", context: "GA rev 2 has sat with them for 6 days. Copper has moved 2.1% since the quote.", recommendation: "Hold the price until 31 Dec, then apply the copper clause. Send from Divya.", impact: "₹1.49 Cr order", module: "projects", approveLabel: "Send reply" },
    { id: "e5", kind: "People", from: "FAT Scheduler", title: "Arun is on two things at 3 PM", context: "He runs the Aathi FAT and also has the Kovai wiring review.", recommendation: "Move the Kovai review to 5 PM. Arun stays on the FAT with the client.", module: "team", approveLabel: "Move review" },
  ],
  agenda: [
    { at: 9, title: "Bay walk", detail: "8 panels, B9 free", tone: "info", module: "bays" },
    { at: 11, title: "Copper indent", detail: "1,200 kg, ₹12.2 L", tone: "warn", module: "stock" },
    { at: 13, title: "Sri Ranga quote call", detail: "DG sync + ATS, ₹34.2 L", tone: "accent", module: "projects" },
    { at: 15, title: "Aathi APFC FAT", detail: "Client witness · Bay 3", tone: "ok", module: "bays" },
    { at: 17, title: "Kovai wiring review", detail: "Arun · FAT on 22 Dec", tone: "info", module: "bays" },
  ],
  activity: [
    { time: "11:05 AM", text: "Bay Tracker: B5 Kurinji doors fitted, sheet metal 70%", tone: "info" },
    { time: "10:40 AM", text: "Copper Planner: 100×10 short 180 kg for SSW-2607", tone: "late" },
    { time: "10:12 AM", text: "Aathi Textiles confirmed FAT witness at 3 PM", tone: "ok" },
    { time: "9:35 AM", text: "Dealer: 2000 A ACB now 26 Dec", tone: "warn" },
    { time: "9:02 AM", text: "Velan Hosiery opened the APFC quote twice", tone: "accent" },
  ],
  asks: [
    { q: "Which panels will miss their FAT date?", a: "Two are at risk.\n\n• SSW-2607 Amaravathi MCC (Bay 2): busbar at 35%, short 180 kg of 100×10 copper. If the indent goes today, copper lands Monday and FAT holds on 30 Dec.\n• SSW-2610 Sree Annai sync panel (Bay 4): the 2000 A ACB is now 26 Dec. Borrowing Kurinji's ACB keeps FAT on 29 Dec.\n\nKovai PCC (22 Dec) and Aathi APFC (today) are on track.", sources: ["Panel build bay", "Stores", "Dealer updates"] },
    { q: "How much copper do we need this month?", a: "1,890 kg is reserved on open jobs. Stock is 640 kg of 100×10, 1,480 kg of 50×10 and 1,080 kg of 25×5. The gap is in 100×10: 820 kg reserved against 640 kg, so 180 kg short today, and 1,020 kg more for Kurinji and Bhavani in January. Indent of 1,200 kg at ₹1,018/kg is ₹12.2 L.", sources: ["Copper & stock", "Busbar drawings", "MCX copper"] },
    { q: "What retention can I claim?", a: "₹12.4 L is eligible now: Kovai Spinning ₹6.4 L, Aruvi Paper ₹4.1 L and Pollachi Coir ₹1.9 L. Annur Weaving Park's ₹3.2 L is disputed over a feeder trip. Total retention on the books is ₹17.8 L.", sources: ["Retention ledger", "DLP dates"] },
    { q: "What's the order book?", a: "₹1.68 Cr on the floor across 8 jobs, plus ₹62.6 L of quotes out (Velan, Sri Ranga, Thirumalai). Biggest open job is the Kovai PCC at ₹38.5 L.", sources: ["Projects", "Quotes"] },
    { q: "Draft the FAT note for Aathi Textiles", a: "Draft (not sent):\n\n\"Dear Mr. Senthil, thank you for witnessing the FAT of your 600 kVAr APFC panel (SSW-2609) today. IR at 1 kV was above 100 MΩ on all phases, the 2.5 kV HV test held for one minute, and all 12 stages switched correctly on the relay. The test certificate is attached. We will dispatch on Monday after your sign-off. Arun, Sabari Switchgear Works\"", sources: ["FAT checklist", "Test sheets"] },
  ],
  run: {
    label: "Runs every hour. You can also run it now.",
    title: "Bay Tracker",
    steps: [
      { text: "Read stage photos from 8 occupied bays", result: "2 stages moved since 10 AM" },
      { text: "Check each panel's checklist against its FAT date", result: "Kovai and Aathi on track" },
      { text: "Match busbar drawings to copper and breaker stock", result: "180 kg 100×10 short, ACB late" },
      { text: "Re-plan FAT dates", result: "Amaravathi +4d without copper, Sree Annai +5d without ACB" },
      { text: "Draft owner decisions and client notes", result: "2 approvals, 1 client note" },
    ],
    outcome: "Approving the copper indent and the ACB swap today keeps every FAT on its date. Bay 9 is free from Monday for the Velan or Sri Ranga job if either closes this week.",
    actions: ["Approve copper indent", "Swap ACB to Sree Annai", "Send Aathi FAT note", "Offer Bay 9 to Sri Ranga"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

type Store = {
  panels: Job[];
  setPanels: React.Dispatch<React.SetStateAction<Job[]>>;
};

export default function ElectricalPanelsDesk() {
  const [panels, setPanels] = React.useState(SEED_PANELS);
  const [projects, setProjects] = React.useState(SEED_PROJECTS);
  const store: Store = { panels, setPanels };

  const config: DeskConfig = {
    ...baseConfig,
    signature: {
      title: "Panel build bay",
      sub: "Every panel on the shop floor, cubicle by cubicle. Amber sections are built; click a bay for its checklist.",
      module: "bays",
      render: () => <BayFloor store={store} compact />,
    },
  };

  const modules: DeskModule[] = [
    { id: "bays", group: "Shop floor", label: "Build bays", count: panels.filter((p) => p.risk).length, title: "Panel build bay", blurb: "Nine bays, each panel from GA drawing to FAT and dispatch", icon: CircuitBoard, notes: ["Each card is a bay. The cabinet drawing fills in amber as sections are built.", "A red edge means something is blocking the panel: copper, a breaker or a drawing.", "Open a bay to tick off its checklist and move it to the next stage."], render: () => <BaysModule store={store} /> },
    { id: "projects", group: "Shop floor", label: "Projects", count: projects.filter((p) => p.stage === "Quoted").length, title: "Projects", blurb: "Quote to energisation. Drag a card when it moves.", icon: KanbanSquare, render: () => <ProjectsModule projects={projects} setProjects={setProjects} /> },
    { id: "stock", group: "Shop floor", label: "Copper & stock", count: STOCK.filter((s) => s.onHand < s.reserved).length, title: "Copper & switchgear stock", blurb: "Busbar copper, breakers and relays against what open jobs have reserved", icon: Cable, render: () => <StockModule /> },
    { id: "money", group: "Money", label: "Bills & retention", count: BILLS.filter((b) => b.due === "Eligible now").length, title: "Bills & retention", blurb: "Advance, dispatch and retention bills, and when each one can be claimed", icon: IndianRupee, render: () => <MoneyModule /> },
    { id: "team", group: "Team", label: "People", title: "People", blurb: "Design, bays, purchase and site: who is carrying what today", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", group: "Team", label: "Agents", title: "Agents", blurb: "Four AI agents tracking bays, copper, FATs and retention", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", group: "Business", label: "Connections", title: "Connections", blurb: "Tally, WhatsApp, the drawings folder and the copper rate", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: bay floor ---------------- */

function progressOf(p: Job) {
  return (STAGES.indexOf(p.stage) + p.pct / 100) / STAGES.length;
}

function Cabinet({ p }: { p: Job }) {
  const built = Math.round(progressOf(p) * p.sections * 3);
  return (
    <svg viewBox={`0 0 ${p.sections * 22 + 4} 74`} className="h-[64px] w-full" preserveAspectRatio="xMidYMax meet" aria-hidden>
      {Array.from({ length: p.sections }, (_, s) => (
        <g key={s} transform={`translate(${2 + s * 22} 2)`}>
          <rect width="20" height="66" rx="1.5" fill="var(--d-sunk)" stroke="var(--d-line)" />
          {[0, 1, 2].map((r) => {
            const idx = s * 3 + r;
            const on = idx < built;
            return <rect key={r} x="2.5" y={3 + r * 21} width="15" height="18" rx="1" fill={on ? AMBER : "var(--d-panel)"} opacity={on ? 0.9 : 1} stroke={on ? "none" : "var(--d-line)"} className={on && idx === built - 1 ? "desk-ping" : undefined} />;
          })}
          <rect x="6" y="67" width="8" height="3" fill="var(--d-mute)" />
        </g>
      ))}
    </svg>
  );
}

function BayFloor({ store, compact }: { store: Store; compact?: boolean }) {
  const [open, setOpen] = React.useState<string | null>(null);
  const panel = store.panels.find((p) => p.id === open) ?? null;
  return (
    <div>
      <div className={`grid gap-3 ${compact ? "sm:grid-cols-2 2xl:grid-cols-3" : "sm:grid-cols-2 xl:grid-cols-3"}`}>
        {BAYS.map((bay) => {
          const p = store.panels.find((x) => x.bay === bay);
          if (!p)
            return (
              <div key={bay} className="flex min-h-[150px] flex-col items-center justify-center rounded-[12px] border border-dashed border-d-line p-3 text-center text-[12.5px] text-d-mute">
                <span className="font-mono text-[11px] font-semibold text-d-ink">{bay}</span>
                Free from Monday
              </div>
            );
          const done = progressOf(p);
          return (
            <button
              key={bay}
              type="button"
              onClick={() => setOpen(p.id)}
              className="desk-rise group relative overflow-hidden rounded-[12px] border border-d-line bg-d-panel p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-md"
              style={{ borderLeft: `4px solid ${p.risk ? "var(--d-late)" : p.stage === "FAT" || p.stage === "Dispatch" ? "var(--d-ok)" : AMBER}` }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-[10.5px] text-d-mute">
                    {bay} · {p.id}
                  </p>
                  <p className="truncate text-[13.5px] font-semibold">{p.name}</p>
                  <p className="truncate text-[11.5px] text-d-mute">{p.client}</p>
                </div>
                <Pill tone={STAGE_TONE[p.stage]}>{p.stage}</Pill>
              </div>
              <div className="mt-2">
                <Cabinet p={p} />
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex flex-1 gap-[3px]">
                  {STAGES.map((s, i) => (
                    <span key={s} className="h-1.5 flex-1 rounded-full" style={{ background: i < STAGES.indexOf(p.stage) ? "var(--d-ink)" : i === STAGES.indexOf(p.stage) ? AMBER : "var(--d-sunk)" }} />
                  ))}
                </div>
                <span className="tnum font-mono text-[11px] font-semibold">{Math.round(done * 100)}%</span>
              </div>
              <p className="mt-1.5 flex items-center justify-between text-[11.5px]">
                <span className="text-d-mute">FAT {p.fat}</span>
                {p.risk ? (
                  <span className="inline-flex items-center gap-1 font-medium text-d-late">
                    <AlertTriangle className="h-3 w-3" /> blocked
                  </span>
                ) : (
                  <span className="text-d-mute">{p.engineer}</span>
                )}
              </p>
            </button>
          );
        })}
      </div>
      <BaySheet panel={panel} onClose={() => setOpen(null)} store={store} />
    </div>
  );
}

function BaySheet({ panel, onClose, store }: { panel: Job | null; onClose: () => void; store: Store }) {
  const desk = useDesk();
  const [ticks, setTicks] = React.useState<Record<string, boolean>>({});
  const update = (id: string, patch: Partial<Job>) => store.setPanels((cur) => cur.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const p = panel;
  return (
    <Sheet
      open={!!p}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={p ? `${p.bay} · ${p.id} · engineer ${p.engineer}` : ""}
      title={p?.name ?? ""}
      sub={p ? `${p.client} · ${p.sections} sections · ${inr(p.value, { compact: true })}` : ""}
      footer={
        p && (
          <>
            <Btn
              icon={CalendarCheck}
              onClick={() => {
                toast.success("FAT invite sent", { description: `${p.client} · test sheets attached · ${p.fat}` });
                desk.log(`FAT invite sent to ${p.client} for ${p.id}`, "info");
              }}
            >
              Book FAT
            </Btn>
            {p.risk && (
              <Btn
                icon={ShieldCheck}
                onClick={() => {
                  update(p.id, { risk: undefined, copperIssued: p.copperKg });
                  toast.success("Blocker cleared", { description: p.risk });
                  desk.log(`${p.id} unblocked: ${p.risk}`, "ok");
                }}
              >
                Mark unblocked
              </Btn>
            )}
            <Btn
              variant="solid"
              icon={Wrench}
              disabled={p.stage === "Dispatch" && p.pct >= 100}
              onClick={() => {
                const i = STAGES.indexOf(p.stage);
                if (i < STAGES.length - 1) {
                  update(p.id, { stage: STAGES[i + 1], pct: 10 });
                  toast.success(`${p.id} → ${STAGES[i + 1]}`, { description: `${p.client} told on WhatsApp with bay photos` });
                  desk.log(`${p.id} moved to ${STAGES[i + 1]}`, "ok");
                } else {
                  update(p.id, { pct: 100 });
                  toast.success(`${p.id} dispatched`, { description: "E-way bill and LR generated" });
                  desk.log(`${p.id} dispatched to ${p.client}`, "ok");
                }
              }}
            >
              {p.stage === "Dispatch" ? "Dispatch" : `Move to ${STAGES[STAGES.indexOf(p.stage) + 1]}`}
            </Btn>
          </>
        )
      }
    >
      {p && (
        <div className="space-y-5">
          {p.risk && (
            <div className="flex gap-2 rounded-[12px] border border-d-late/40 bg-d-late/10 p-3 text-[13px] text-d-late">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {p.risk}
            </div>
          )}
          <Cabinet p={p} />
          <KV
            items={[
              { k: "Stage", v: `${p.stage} · ${p.pct}%` },
              { k: "FAT", v: p.fat },
              { k: "Copper issued", v: `${p.copperIssued} of ${p.copperKg} kg` },
              { k: "Order value", v: inr(p.value) },
            ]}
          />
          <div>
            <p className="mb-2 text-[12px] font-medium text-d-mute">{p.stage} checklist</p>
            <Checklist
              items={CHECKS[p.stage].map((c, i) => ({ id: `${p.id}-${p.stage}-${i}`, label: c, done: ticks[`${p.id}-${p.stage}-${i}`] ?? i < Math.floor((p.pct / 100) * CHECKS[p.stage].length) }))}
              onToggle={(id) => {
                setTicks((t) => {
                  const base = CHECKS[p.stage].findIndex((_, i) => `${p.id}-${p.stage}-${i}` === id) < Math.floor((p.pct / 100) * CHECKS[p.stage].length);
                  return { ...t, [id]: !(t[id] ?? base) };
                });
                desk.log(`${p.id}: checklist updated`);
              }}
            />
          </div>
        </div>
      )}
    </Sheet>
  );
}

/* ---------------- 01 Bays module ---------------- */

function BaysModule({ store }: { store: Store }) {
  const busy = store.panels.length;
  const wip = store.panels.reduce((a, p) => a + p.value, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Bays busy" value={`${busy} / 9`} hint="B9 free from Monday" icon={CircuitBoard} />
        <Stat label="Value on the floor" value={inr(wip, { compact: true })} hint="8 panels" icon={IndianRupee} trend={[1.2, 1.3, 1.4, 1.5, 1.6, 1.68]} />
        <Stat label="Blocked panels" value={store.panels.filter((p) => p.risk).length} hint="copper, ACB, GA" icon={AlertTriangle} tone="late" />
        <Stat label="FATs this week" value="2" hint="Aathi today, Kovai Mon" icon={ClipboardCheck} tone="ok" />
      </div>
      <Panel live title="Bays" sub="Click a bay for its checklist, FAT booking and blockers">
        <BayFloor store={store} />
      </Panel>
      <Panel title="Where every panel stands" sub="Share of each panel built, by stage">
        <HBars
          format={(v) => `${v}%`}
          max={100}
          data={store.panels.map((p) => ({ label: `${p.bay} ${p.name}`, value: Math.round(progressOf(p) * 100), sub: p.stage, tone: p.risk ? "late" : STAGE_TONE[p.stage] }))}
        />
      </Panel>
    </div>
  );
}

/* ---------------- 02 Projects ---------------- */

function ProjectsModule({ projects, setProjects }: { projects: Project[]; setProjects: React.Dispatch<React.SetStateAction<Project[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<Project | null>(null);
  const quoted = projects.filter((p) => p.stage === "Quoted");
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Quotes out" value={inr(quoted.reduce((a, p) => a + p.value, 0), { compact: true })} hint={`${quoted.length} quotes`} icon={FileText} />
        <Stat label="Order book" value="₹1.68 Cr" delta="+14%" hint="8 jobs on the floor" icon={IndianRupee} trend={[1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.68]} />
        <Stat label="Quote to order" value="34%" delta="+6 pts" hint="last 6 months" icon={KanbanSquare} tone="ok" />
        <Stat label="Energised this year" value="23 panels" hint="no DLP complaints on 21" icon={Zap} />
      </div>
      <Panel title="Projects" sub="Drag a card to the next stage. Click for details.">
        <Board
          columns={PROJECT_COLS}
          items={projects}
          itemKey={(p) => p.id}
          getColumn={(p) => p.stage}
          minColumnWidth={200}
          onMove={(id, col) => {
            const p = projects.find((x) => x.id === id);
            if (!p || p.stage === col) return;
            setProjects((cur) => cur.map((x) => (x.id === id ? { ...x, stage: col as Project["stage"] } : x)));
            toast.success(`${p.client} → ${col}`);
            desk.log(`${p.id} ${p.client} moved to ${col}`, col === "Energised" ? "ok" : "info");
          }}
          renderCard={(p) => (
            <button type="button" onClick={() => setOpen(p)} className="w-full text-left">
              <p className="font-mono text-[10.5px] text-d-mute">{p.id}</p>
              <p className="text-[13px] font-semibold leading-snug">{p.client}</p>
              <p className="text-[11.5px] text-d-mute">{p.scope}</p>
              <p className="mt-1.5 flex items-center justify-between text-[11.5px]">
                <span className="tnum font-mono font-semibold">{inr(p.value, { compact: true })}</span>
                <span className="text-d-mute">{p.owner}</span>
              </p>
            </button>
          )}
        />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.id} · ${open.stage}` : ""}
        title={open?.client ?? ""}
        sub={open?.scope}
        footer={
          open && (
            <>
              <Btn icon={MessageCircle} onClick={() => { toast.success("Update sent", { description: open.client }); desk.log(`Update sent to ${open.client}`); }}>
                Send update
              </Btn>
              <Btn variant="solid" onClick={() => setOpen(null)}>
                Done
              </Btn>
            </>
          )
        }
      >
        {open && <KV items={[{ k: "Value", v: inr(open.value) }, { k: "Owner", v: open.owner }, { k: "Next step", v: open.next }, { k: "Billing", v: "30% advance · 60% on dispatch · 10% retention" }]} />}
      </Sheet>
    </div>
  );
}

/* ---------------- 03 Copper & stock ---------------- */

function StockModule() {
  const desk = useDesk();
  const rate = useDrift(1018, 1.5, 3000);
  const [indented, setIndented] = React.useState<Set<string>>(new Set());
  const days = Array.from({ length: 20 }, (_, i) => `${i + 28 > 30 ? i - 2 : i + 28} ${i + 28 > 30 ? "Dec" : "Nov"}`);
  const history = [968, 972, 975, 971, 978, 984, 980, 986, 990, 988, 994, 996, 1001, 998, 1004, 1008, 1006, 1012, 1015, Math.round(rate)];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Copper rate" value={`₹${Math.round(rate).toLocaleString("en-IN")}/kg`} delta="+2.1%" deltaGood={false} hint="this week" icon={Cable} trend={history.slice(-8)} tone="warn" />
        <Stat label="Copper on hand" value="3,200 kg" hint="1,890 kg reserved" icon={Cable} />
        <Stat label="Items below reserve" value={STOCK.filter((s) => s.onHand < s.reserved).length} hint="100×10 flat, ACB" icon={AlertTriangle} tone="late" />
        <Stat label="Stock value" value="₹41.6 L" hint="copper ₹32.6 L" icon={IndianRupee} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Copper rate, last 20 days" sub="Every quote carries a copper clause above ₹1,000/kg">
          <AreaChart labels={days} series={[{ name: "Copper ₹/kg", data: history, tone: "warn" }, { name: "Quote base", data: history.map(() => 1000), tone: "neutral", dashed: true }]} format={(v) => `₹${v}`} height={190} />
        </Panel>
        <Panel title="Copper needed by job" sub="Still to issue, kg">
          <HBars data={SEED_PANELS.filter((p) => p.copperKg > p.copperIssued).map((p) => ({ label: `${p.id} ${p.client.split(",")[0]}`, value: p.copperKg - p.copperIssued, tone: p.risk ? "late" : "accent" }))} format={(v) => `${v} kg`} />
        </Panel>
      </div>
      <Panel title="Stores" sub="On hand against what open jobs have reserved">
        <DataTable
          rows={STOCK}
          rowKey={(s) => s.item}
          filter={{ get: (s) => s.kind, options: ["Copper", "Breakers", "Relays & meters", "Sheet"] }}
          columns={[
            { key: "item", label: "Item", render: (s) => <span className="font-medium">{s.item}</span>, sort: (s) => s.item },
            { key: "supplier", label: "Supplier", render: (s) => <span className="text-d-mute">{s.supplier}</span>, wide: true },
            { key: "on", label: "On hand", align: "right", render: (s) => <span className="tnum font-mono">{s.onHand.toLocaleString("en-IN")} {s.unit}</span>, sort: (s) => s.onHand },
            { key: "res", label: "Reserved", align: "right", render: (s) => <span className="tnum font-mono">{s.reserved.toLocaleString("en-IN")}</span> },
            { key: "cover", label: "Cover", render: (s) => <div className="min-w-[100px]"><Meter value={Math.min(s.onHand, s.reserved)} max={s.reserved} tone={s.onHand >= s.reserved ? "ok" : "late"} /></div>, sort: (s) => s.onHand / s.reserved },
            {
              key: "act",
              label: "",
              align: "right",
              render: (s) =>
                s.onHand >= s.reserved ? (
                  <Pill tone="ok">OK</Pill>
                ) : indented.has(s.item) ? (
                  <Pill tone="info">Indent raised</Pill>
                ) : (
                  <Btn
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      setIndented((x) => new Set(x).add(s.item));
                      toast.success("Indent raised", { description: `${s.item} from ${s.supplier} · for approval` });
                      desk.log(`Indent raised: ${s.item}`, "info");
                    }}
                  >
                    Raise indent
                  </Btn>
                ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- 04 Bills & retention ---------------- */

function MoneyModule() {
  const desk = useDesk();
  const [claimed, setClaimed] = React.useState<Set<string>>(new Set());
  const [open, setOpen] = React.useState<Bill | null>(null);
  const retention = BILLS.filter((b) => b.kind === "Retention");
  const total = BILLS.reduce((a, b) => a + b.amount, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Receivable" value={inr(total, { compact: true })} hint={`${BILLS.length} bills`} icon={IndianRupee} tone="warn" />
        <Stat label="Retention on books" value={inr(retention.reduce((a, b) => a + b.amount, 0), { compact: true })} hint="10% of order value" icon={ShieldCheck} />
        <Stat label="Retention claimable now" value={inr(retention.filter((b) => b.due === "Eligible now").reduce((a, b) => a + b.amount, 0), { compact: true })} hint="DLP over, no complaints" icon={ClipboardCheck} tone="ok" />
        <Stat label="Dispatch bills due" value="₹33.9 L" hint="Nilgiri ₹10.8 L on Friday" icon={Truck} />
      </div>
      <Panel title="Receivable by type" sub="Advance, dispatch and retention bills">
        <AgingBar
          format={(v) => inr(v, { compact: true })}
          buckets={[
            { label: "Advance", value: BILLS.filter((b) => b.kind === "Advance").reduce((a, b) => a + b.amount, 0), tone: "info" },
            { label: "On dispatch", value: BILLS.filter((b) => b.kind === "On dispatch").reduce((a, b) => a + b.amount, 0), tone: "accent" },
            { label: "Retention, eligible", value: retention.filter((b) => b.due === "Eligible now").reduce((a, b) => a + b.amount, 0), tone: "ok" },
            { label: "Retention, later or disputed", value: retention.filter((b) => b.due !== "Eligible now").reduce((a, b) => a + b.amount, 0), tone: "late" },
          ]}
        />
      </Panel>
      <Panel title="Bills" sub="Click a bill for the claim letter">
        <DataTable
          rows={BILLS}
          rowKey={(b) => b.id}
          onRow={setOpen}
          filter={{ get: (b) => b.kind, options: ["Advance", "On dispatch", "Retention"] }}
          bulk={[{ label: "Send claim letters", run: (k) => { setClaimed((s) => new Set([...s, ...k])); toast.success(`${k.length} letters sent`); desk.log(`${k.length} bill and retention letters sent`); } }]}
          columns={[
            { key: "id", label: "Bill", render: (b) => <span className="font-mono text-[12px]">{b.id}</span> },
            { key: "client", label: "Client", render: (b) => <span className="font-medium">{b.client}</span>, sort: (b) => b.client },
            { key: "kind", label: "Type", render: (b) => <Pill tone={b.kind === "Retention" ? "info" : b.kind === "Advance" ? "warn" : "accent"}>{b.kind}</Pill> },
            { key: "amt", label: "Amount", align: "right", render: (b) => <span className="tnum font-mono">{inr(b.amount)}</span>, sort: (b) => b.amount },
            { key: "due", label: "Due", render: (b) => (claimed.has(b.id) ? <Pill tone="ok">Claimed</Pill> : <span className={b.due === "Eligible now" ? "font-medium text-d-ok" : b.due === "Disputed" ? "text-d-late" : "text-d-mute"}>{b.due}</span>) },
          ]}
        />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open?.id}
        title={open?.client ?? ""}
        sub={open ? `${open.kind} · ${inr(open.amount)} · ${open.due}` : ""}
        footer={
          open && (
            <Btn
              variant="solid"
              icon={FileText}
              onClick={() => {
                setClaimed((s) => new Set(s).add(open.id));
                toast.success("Letter sent", { description: `${open.client} · copy to Tally` });
                desk.log(`${open.kind} claim sent to ${open.client} for ${inr(open.amount)}`, "ok");
                setOpen(null);
              }}
            >
              Send letter
            </Btn>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <div className="rounded-[12px] border border-d-line bg-d-sunk p-4 text-[13px] leading-relaxed">
              Dear Sir, with reference to our bill {open.id}, we request release of {inr(open.amount)} towards {open.kind.toLowerCase()} as per the purchase order terms.
              {open.kind === "Retention" ? " The defect liability period has been completed without any open complaint." : ""} Bank details are on the attached invoice. Regards, Sabari Switchgear Works
            </div>
            <KV items={[{ k: "Days since bill", v: open.days }, { k: "Note", v: open.note ?? "—" }]} />
          </div>
        )}
      </Sheet>
    </div>
  );
}
