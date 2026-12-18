"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  Boxes,
  Camera,
  CheckCheck,
  ChefHat,
  Flag,
  Flame,
  IndianRupee,
  MapPin,
  MessageCircle,
  Phone,
  Plug,
  Receipt,
  Ruler,
  Scissors,
  Truck,
  Users,
  Wrench,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { HBars } from "../charts";
import { AgingBar, ApprovalQueue, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { Decision, DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Annapoorni Steel Fabricators, Madurai.
   Fictional commercial-kitchen and food-truck builder.
   ============================================================ */

type BayId = "cut" | "bend" | "weld" | "polish" | "truck" | "assemble" | "dispatch";
type Kind = "Hotel kitchen" | "Food truck" | "Canteen" | "Cloud kitchen" | "Hospital kitchen";

const BAYS: { id: BayId; name: string; kit: string; crew: number; area: string }[] = [
  { id: "cut", name: "Bay 1 · Cutting", kit: "3 kW fibre laser, 8 ft shear", crew: 4, area: "md:col-span-2" },
  { id: "bend", name: "Bay 2 · Bending", kit: "100 T press brake, rollers", crew: 3, area: "md:col-span-2" },
  { id: "weld", name: "Bay 3 · Welding", kit: "6 TIG sets, 2 MIG", crew: 8, area: "md:col-span-2" },
  { id: "polish", name: "Bay 4 · Polish & buff", kit: "Belt grinders, No. 4 finish", crew: 4, area: "md:col-span-2" },
  { id: "truck", name: "Bay 5 · Truck body", kit: "2 chassis pits, gas line jig", crew: 5, area: "md:col-span-2" },
  { id: "assemble", name: "Bay 6 · Assembly & burner test", kit: "LPG test rig, 3-phase test board", crew: 4, area: "md:col-span-2" },
];

const KITCHEN_ROUTE: BayId[] = ["cut", "bend", "weld", "polish", "assemble", "dispatch"];
const TRUCK_ROUTE: BayId[] = ["cut", "bend", "weld", "truck", "assemble", "dispatch"];
function routeOf(kind: Kind) {
  return kind === "Food truck" ? TRUCK_ROUTE : KITCHEN_ROUTE;
}

type Build = {
  id: string;
  client: string;
  city: string;
  kind: Kind;
  items: string;
  pieces: number;
  bay: BayId;
  progress: number;
  dueIn: number;
  value: number;
  steelKg: number;
  lead: string;
  priority?: boolean;
  note: string;
};

const kindTone: Record<Kind, Tone> = { "Hotel kitchen": "accent", "Food truck": "info", Canteen: "ok", "Cloud kitchen": "warn", "Hospital kitchen": "late" };

const seedBuilds: Build[] = [
  { id: "AK-231", client: "Hotel Temple View", city: "Madurai", kind: "Hotel kitchen", items: "4-burner ranges, tilting kettle, exhaust hood, 12 work tables", pieces: 46, bay: "weld", progress: 55, dueIn: 9, value: 1860000, steelKg: 2140, lead: "Selvam", note: "Client asked for the hood 600 mm longer. Change order pending." },
  { id: "FT-014", client: "Chai Kadai Express", city: "Tiruchirappalli", kind: "Food truck", items: "Tata Ace Gold body, tea counter, 2 burners, water tank", pieces: 1, bay: "truck", progress: 70, dueIn: 5, value: 780000, steelKg: 420, lead: "Arul", note: "Gas line pressure test on Thursday. RTO body approval papers ready." },
  { id: "AK-228", client: "Thiagarajar College canteen", city: "Madurai", kind: "Canteen", items: "Idli steamers, dosa plates, serving counter, 3 sinks", pieces: 28, bay: "polish", progress: 80, dueIn: 4, value: 1120000, steelKg: 1380, lead: "Kannan", note: "Polish to No. 4 finish on counters; college inspection Saturday." },
  { id: "AK-234", client: "Sree Annapoorna Cloud Kitchen", city: "Coimbatore", kind: "Cloud kitchen", items: "Chinese range, 2 griddles, pass shelves, under-counter fridges", pieces: 18, bay: "cut", progress: 15, dueIn: 18, value: 640000, steelKg: 760, lead: "Selvam", note: "Laser nesting done; 14 of 22 sheets cut." },
  { id: "FT-015", client: "Grill Wagon", city: "Chennai", kind: "Food truck", items: "Eicher Pro 2049 body, griddle line, fryer, serving hatch", pieces: 1, bay: "bend", progress: 30, dueIn: 14, value: 1250000, steelKg: 980, lead: "Arul", priority: true, note: "Client wants a tandoor added. Revised quote not sent yet." },
  { id: "AK-226", client: "Meenakshi Mission Hospital", city: "Madurai", kind: "Hospital kitchen", items: "Steam cooking, diet trolleys, bulk cooker, dishwash line", pieces: 34, bay: "assemble", progress: 92, dueIn: 2, value: 1490000, steelKg: 1820, lead: "Kannan", note: "Steam line test passed. Waiting on 6 trolley castors." },
  { id: "AK-235", client: "Kumbakonam Degree Coffee", city: "Kumbakonam", kind: "Cloud kitchen", items: "Coffee counters for 4 outlets, filter boilers", pieces: 12, bay: "cut", progress: 5, dueIn: 21, value: 520000, steelKg: 540, lead: "Selvam", note: "Drawings approved on WhatsApp yesterday." },
  { id: "AK-230", client: "Velammal School hostel", city: "Madurai", kind: "Canteen", items: "Rice steamers, 2 bulk cookers, chapati line", pieces: 22, bay: "weld", progress: 45, dueIn: 11, value: 980000, steelKg: 1260, lead: "Kannan", note: "Steam jacket welds need DP test before polish." },
  { id: "FT-012", client: "Malabar Biryani on Wheels", city: "Kochi", kind: "Food truck", items: "Tata Intra body, dum counter, chimney, 2 burners", pieces: 1, bay: "dispatch", progress: 100, dueIn: 1, value: 890000, steelKg: 460, lead: "Arul", note: "Ready. Driver collects tomorrow 7 AM; 40% balance due before handover." },
];

type Cut = { id: string; job: string; part: string; material: string; sheets: number; yieldPct: number; status: "Queued" | "On laser" | "Cut" | "Short" };
const seedCuts: Cut[] = [
  { id: "CL-901", job: "AK-234", part: "Range body panels", material: "SS 304 · 1.2 mm", sheets: 8, yieldPct: 86, status: "On laser" },
  { id: "CL-902", job: "AK-234", part: "Pass shelves + brackets", material: "SS 304 · 1.5 mm", sheets: 6, yieldPct: 81, status: "Cut" },
  { id: "CL-903", job: "AK-235", part: "Counter tops", material: "SS 304 · 1.2 mm", sheets: 9, yieldPct: 78, status: "Queued" },
  { id: "CL-904", job: "AK-235", part: "Boiler shells", material: "SS 304 · 2.0 mm", sheets: 4, yieldPct: 88, status: "Short" },
  { id: "CL-905", job: "FT-015", part: "Truck body side skins", material: "SS 202 · 1.0 mm", sheets: 7, yieldPct: 91, status: "Cut" },
  { id: "CL-906", job: "FT-015", part: "Floor chequer plate", material: "MS chequer · 3 mm", sheets: 3, yieldPct: 94, status: "Queued" },
  { id: "CL-907", job: "AK-231", part: "Hood extension (change order)", material: "SS 304 · 1.2 mm", sheets: 3, yieldPct: 74, status: "Queued" },
  { id: "CL-908", job: "AK-230", part: "Steamer doors", material: "SS 304 · 1.5 mm", sheets: 5, yieldPct: 83, status: "Cut" },
];

const steelStock = [
  { label: "SS 304 · 1.2 mm", value: 31, sub: "need 52 in 10 days", tone: "late" as Tone },
  { label: "SS 304 · 1.5 mm", value: 38, sub: "need 24", tone: "ok" as Tone },
  { label: "SS 304 · 2.0 mm", value: 2, sub: "need 6", tone: "late" as Tone },
  { label: "SS 202 · 1.0 mm", value: 22, sub: "need 14", tone: "ok" as Tone },
  { label: "MS chequer · 3 mm", value: 14, sub: "need 6", tone: "ok" as Tone },
];

type Call = { id: string; site: string; city: string; issue: string; amc: boolean; tech: string; ageH: number; status: "Open" | "Assigned" | "Closed" };
const seedCalls: Call[] = [
  { id: "SV-412", site: "Hotel Supreme", city: "Dindigul", issue: "Tilting kettle gearbox jammed", amc: true, tech: "Unassigned", ageH: 26, status: "Open" },
  { id: "SV-413", site: "Arasan Mess", city: "Madurai", issue: "Burner flame lifting on range 2", amc: false, tech: "Ravi", ageH: 5, status: "Assigned" },
  { id: "SV-414", site: "KMC Medical College canteen", city: "Madurai", issue: "Dishwash pump leaking", amc: true, tech: "Unassigned", ageH: 9, status: "Open" },
  { id: "SV-415", site: "Hotel Rathna Residency", city: "Theni", issue: "Exhaust hood baffle filters warped", amc: true, tech: "Ravi", ageH: 30, status: "Assigned" },
  { id: "SV-416", site: "Dosa Corner truck (FT-009)", city: "Sivakasi", issue: "Gas regulator hissing", amc: false, tech: "Unassigned", ageH: 3, status: "Open" },
  { id: "SV-417", site: "Lakshmi Bhavan", city: "Virudhunagar", issue: "Idli steamer thermostat dead", amc: true, tech: "Murali", ageH: 18, status: "Assigned" },
  { id: "SV-418", site: "Anna Nagar Hostel", city: "Madurai", issue: "Bulk cooker lid hinge cracked", amc: true, tech: "Murali", ageH: 44, status: "Assigned" },
];

const installs = [
  { day: "Thu", site: "Meenakshi Mission Hospital", job: "AK-226", crew: "Kannan + 3", detail: "Steam line hook-up, diet trolleys" },
  { day: "Sat", site: "Thiagarajar College", job: "AK-228", crew: "Kannan + 4", detail: "Counters, 3 sinks, gas manifold" },
  { day: "Mon", site: "Chai Kadai Express (handover)", job: "FT-014", crew: "Arul + 1", detail: "Truck handover at Trichy, gas test" },
  { day: "Next Fri", site: "Hotel Temple View", job: "AK-231", crew: "Selvam + 5", detail: "46 pieces, hood hung from slab" },
];

type Milestone = { id: string; client: string; job: string; stage: string; amount: number; days: number };
const dues: Milestone[] = [
  { id: "INV-1182", client: "Malabar Biryani on Wheels", job: "FT-012", stage: "40% before handover", amount: 356000, days: 0 },
  { id: "INV-1171", client: "Hotel Temple View", job: "AK-231", stage: "40% before dispatch", amount: 744000, days: 12 },
  { id: "INV-1158", client: "Hotel Supreme", job: "AK-219", stage: "10% after install", amount: 98000, days: 64 },
  { id: "INV-1149", client: "Arasan Mess", job: "AK-216", stage: "10% after install", amount: 61000, days: 82 },
  { id: "INV-1166", client: "Meenakshi Mission Hospital", job: "AK-226", stage: "40% before dispatch", amount: 596000, days: 8 },
  { id: "INV-1140", client: "Rameswaram Tiffin truck", job: "FT-010", stage: "Balance 20%", amount: 186000, days: 97 },
  { id: "INV-1176", client: "Velammal School hostel", job: "AK-230", stage: "Advance top-up", amount: 99000, days: 21 },
];

const pos = [
  { id: "PO-552", title: "40 sheets SS 304 · 1.2 mm", sub: "Sri Murugan Steels, Madurai · ₹6,930/sheet · lowest of 3", amount: inr(277200), meta: "Urgent" },
  { id: "PO-553", title: "6 sheets SS 304 · 2.0 mm", sub: "Sri Murugan Steels · for AK-235 boilers", amount: inr(68400), meta: "AK-235" },
  { id: "PO-554", title: "18 cast-iron burners, 3-ring", sub: "Kaveri Gas Burners, Coimbatore", amount: inr(57600), meta: "AK-231" },
  { id: "PO-555", title: "24 PU castors, 100 mm braked", sub: "Swastik Castors, Chennai · for diet trolleys", amount: inr(21360), meta: "AK-226" },
];

const team: TeamMember[] = [
  { name: "Murugesan Pandian", role: "Owner", status: "Busy", load: 92, focus: "Temple View change order and the steel PO", tasks: [{ title: "Sign PO-552 steel", due: "10:30" }, { title: "Grill Wagon tandoor quote", due: "12:00" }, { title: "Bank: OD renewal", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "1998" },
  { name: "Selvam Raju", role: "Fabrication head", status: "On floor", load: 88, focus: "Welding bay is full; AK-231 hood welds", tasks: [{ title: "Hood extension nesting", due: "11:00" }, { title: "TIG wire count", due: "2:00", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2004" },
  { name: "Arul Prakash", role: "Food-truck builds", status: "On floor", load: 80, focus: "FT-014 gas line and FT-012 handover", tasks: [{ title: "FT-014 pressure test", due: "Thu" }, { title: "FT-012 handover checklist", due: "6:00" }], week: [1, 1, 1, 0, 1, 1], since: "2015" },
  { name: "Kannan Velu", role: "Install & site lead", status: "In field", load: 74, focus: "Hospital steam line hook-up prep", tasks: [{ title: "Site measure at Thiagarajar", due: "3:00" }, { title: "Collect castors", due: "5:00" }], week: [1, 1, 1, 1, 1, 0], since: "2009" },
  { name: "Ravi Shankar", role: "Service technician", status: "In field", load: 70, focus: "Burner and hood calls, Theni route", tasks: [{ title: "SV-413 Arasan Mess", due: "1:00" }, { title: "SV-415 Rathna Residency", due: "4:30" }], week: [1, 1, 1, 1, 1, 1], since: "2017" },
  { name: "Murali Dharan", role: "Service technician", status: "In field", load: 66, focus: "Steamer and cooker repairs", tasks: [{ title: "SV-418 hinge weld", due: "12:00" }], week: [1, 1, 1, 1, 0, 1], since: "2020" },
  { name: "Divya Lakshmi", role: "Accounts & billing", status: "Busy", load: 60, focus: "Milestone invoices and Tally", tasks: [{ title: "Raise INV-1182 balance", due: "11:00", done: true }, { title: "Retention follow-ups", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
];

const agents: WorkforceAgent[] = [
  { name: "Nesting Planner", role: "Nests cutting lists onto sheets and flags shortages", icon: Scissors, status: "Needs you", runsToday: 7, hoursSaved: 4.5, accuracy: 94, last: "8 min ago", skills: ["DXF nesting", "Sheet stock", "PO drafts"], schedule: "Whenever a drawing is approved", inbox: [{ title: "SS 304 · 1.2 mm will run out on Monday", detail: "52 sheets needed in 10 days, 31 in stock. Drafted PO-552 for 40 sheets." }], log: ["Nested AK-234 at 86% yield", "Added hood extension CL-907 to Thursday's laser plan", "Flagged 2.0 mm stock for AK-235 boilers"] },
  { name: "Build Reporter", role: "Sends clients progress photos from the bays", icon: Camera, status: "Running", runsToday: 12, hoursSaved: 3, accuracy: 97, last: "just now", skills: ["WhatsApp", "Photos", "Bay map"], schedule: "Every evening 6 PM, plus on request", log: ["Sent Hotel Temple View 6 welding photos", "Grill Wagon got a body-frame video", "Hospital asked for steam-test certificate: sent"] },
  { name: "Service Dispatcher", role: "Routes service calls to the nearest technician", icon: Wrench, status: "Needs you", runsToday: 9, hoursSaved: 2.5, accuracy: 90, last: "20 min ago", skills: ["AMC register", "Routes", "Spares"], schedule: "On every incoming call or WhatsApp", inbox: [{ title: "3 open calls with no technician", detail: "SV-412 Dindigul has been open 26 hours. Ravi is 40 km away in Theni." }], log: ["Assigned SV-417 to Murali", "Booked gearbox spare for SV-412", "Closed SV-409 with client photo"] },
  { name: "Milestone Collector", role: "Chases advance, dispatch and retention payments", icon: IndianRupee, status: "Running", runsToday: 4, hoursSaved: 3.5, accuracy: 92, last: "1 h ago", skills: ["Tally", "WhatsApp", "UPI links"], schedule: "Daily 11 AM and 5 PM", log: ["Sent UPI link for FT-012 balance ₹3.56 L", "Reminded Rameswaram Tiffin truck, 97 days", "Logged Temple View promise: NEFT Friday"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Quotes, milestone invoices and supplier bills.", synced: "4 min ago", records: "8,412 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Client groups, build photos and service calls.", synced: "just now", records: "1,904 chats", mark: "W", color: "#1f9d55" },
  { name: "Laser CNC controller", category: "Production", status: "Syncing", detail: "Nest files and sheet counts from the fibre laser.", synced: "live", records: "22 nests this week", mark: "L", color: "#b45f06" },
  { name: "IndiaMART", category: "Leads", status: "Connected", detail: "Hotel and food-truck enquiries straight to quotes.", synced: "15 min ago", records: "64 leads this month", mark: "IM", color: "#2e3192" },
  { name: "Google Drive", category: "Drawings", status: "Connected", detail: "AutoCAD kitchen layouts and approved PDFs.", synced: "1 h ago", records: "312 drawings", mark: "GD", color: "#0f9d58" },
  { name: "Razorpay", category: "Payments", status: "Available", detail: "UPI and card links for advances.", synced: "—", records: "—", mark: "R", color: "#2563eb" },
];

/* ============================================================
   Shared floor state (home signature + bay tab use the same builds)
   ============================================================ */

type Floor = { builds: Build[]; setBuilds: React.Dispatch<React.SetStateAction<Build[]>> };
const FloorContext = React.createContext<Floor>({ builds: seedBuilds, setBuilds: () => {} });
const useFloor = () => React.useContext(FloorContext);

const decisions: Decision[] = [
  { id: "d1", kind: "Approve", title: "PO-552: 40 sheets of SS 304 · 1.2 mm, ₹2.77 L", context: "The next 10 days need 52 sheets; 31 are in the rack. Without it the laser stops on Monday.", recommendation: "Approve. Sri Murugan Steels is lowest of 3 at ₹6,930 a sheet and delivers tomorrow with mill certificate.", impact: "₹2.77 L", from: "Nesting Planner", module: "cutting", approveLabel: "Approve PO" },
  { id: "d2", kind: "Risk", title: "Temple View wants the exhaust hood 600 mm longer", context: "AK-231 is in welding. The change adds 3 sheets, 14 welder-hours and ₹38,500.", recommendation: "Accept as a change order at ₹38,500 + GST and move their date by 2 days. Selvam has nested it already.", impact: "₹38.5k", from: "Selvam Raju", module: "bays", approveLabel: "Send change order" },
  { id: "d3", kind: "Money", title: "Malabar Biryani balance ₹3.56 L before tomorrow's handover", context: "FT-012 is ready in the dispatch yard. Their driver arrives at 7 AM.", recommendation: "Hold the keys until the UPI payment lands. The link went out at 11; a second reminder at 5 PM.", impact: "₹3.56 L", from: "Milestone Collector", module: "money", approveLabel: "Hold till paid" },
  { id: "d4", kind: "Reply", title: "Grill Wagon wants a tandoor added to FT-015", context: "The truck is in bending. A tandoor needs a heat shield, a reinforced floor section and a 2nd gas line.", recommendation: "Quote ₹96,000 extra and 4 more days. Draft is ready to send on WhatsApp.", impact: "₹96k", from: "Build Reporter", module: "bays", approveLabel: "Send quote" },
  { id: "d5", kind: "People", title: "3 service calls have no technician", context: "SV-412 Dindigul kettle gearbox is 26 hours old and on AMC. Ravi and Murali are both on routes.", recommendation: "Send Murali to Dindigul after SV-418 and hire a contract technician for 2 weeks at ₹1,100 a day.", from: "Service Dispatcher", module: "service", approveLabel: "Re-route Murali" },
];

const config: DeskConfig = {
  slug: "food-equipment",
  company: "Annapoorni Steel Fabricators",
  brand: "Annapoorni",
  city: "Madurai",
  state: "TN",
  icon: ChefHat,
  tagline: "Commercial kitchens and food trucks · 6 fabrication bays · 38 people",
  owner: { name: "Murugesan Pandian", first: "Murugesan", initials: "MP", role: "Founder" },
  theme: {
    variant: "inbox",
    paper: "#f4f4f2",
    panel: "#ffffff",
    sunk: "#eaeae7",
    ink: "#1f1f23",
    mute: "#66666f",
    line: "#dfdfdb",
    accent: "#b45f06",
    accentInk: "#ffffff",
    soft: "#f9ead7",
    ok: "#3d7d55",
    warn: "#b7791f",
    late: "#b83a2e",
    info: "#4b6a8a",
    heading: "display",
    radius: 12,
  },
  brief:
    "Nine builds worth ₹95.3 L are on the floor and four are due within a week. The welding bay is the choke point, SS 304 1.2 mm sheet runs out Monday unless you sign PO-552, and ₹3.56 L from Malabar Biryani is due before their truck leaves tomorrow.",
  pulse: [
    { label: "Builds on the floor", value: "9", delta: "+2", trend: [6, 6, 7, 7, 8, 8, 9], module: "bays" },
    { label: "Due in 7 days", value: "4", delta: "+1", good: false, trend: [2, 2, 3, 3, 3, 4, 4], tone: "warn", module: "bays" },
    { label: "Sheet cover", value: "6 days", delta: "-3d", good: false, trend: [12, 11, 10, 9, 8, 7, 6], tone: "late", module: "cutting" },
    { label: "Service calls open", value: "7", delta: "+2", good: false, trend: [4, 5, 5, 6, 5, 6, 7], tone: "info", module: "service" },
    { label: "Milestone dues", value: "₹21.4 L", delta: "-8%", good: true, trend: [26, 25, 24, 23, 22.5, 22, 21.4], tone: "accent", module: "money" },
  ],
  decisions,
  agenda: [
    { at: 9, title: "Floor walk", detail: "Welding bay holding 2 builds", tone: "warn", module: "bays" },
    { at: 10.5, title: "Steel PO window", detail: "4 POs, ₹4.25 L", count: 4, tone: "info", module: "money" },
    { at: 12, title: "Grill Wagon call", detail: "Tandoor add-on for FT-015", tone: "accent", module: "bays" },
    { at: 15, title: "Service route review", detail: "3 calls without a technician", count: 3, tone: "late", module: "service" },
    { at: 18, title: "Client photo round", detail: "Build Reporter sends 9 updates", tone: "ok", module: "bays" },
  ],
  activity: [
    { time: "11:48 AM", text: "Laser finished sheet 14 of 22 for AK-234", tone: "ok" },
    { time: "11:20 AM", text: "Temple View asked for a 600 mm longer hood on WhatsApp", tone: "warn" },
    { time: "10:52 AM", text: "Hospital steam line passed the 2 bar test", tone: "ok" },
    { time: "10:15 AM", text: "UPI link sent to Malabar Biryani for ₹3.56 L", tone: "info" },
    { time: "9:40 AM", text: "SV-416 gas regulator hissing, Sivakasi food truck", tone: "late" },
  ],
  asks: [
    { q: "Which builds are at risk this week?", a: "Two need watching.\n\n• AK-226 hospital kitchen (due in 2 days): only waiting on 6 trolley castors. PO-555 for ₹21,360 fixes it.\n• AK-228 Thiagarajar canteen (due in 4 days): in polish at 80%, install Saturday. On track if Kannan's crew isn't pulled to service calls.\n\nAK-231 Temple View will slip 2 days if you accept the hood change, which they asked for.", sources: ["Bay map", "Purchase orders"] },
    { q: "How much steel do we need to buy?", a: "SS 304 1.2 mm is the problem: 52 sheets needed in the next 10 days, 31 in stock. PO-552 buys 40 at ₹6,930 each (₹2.77 L). SS 304 2.0 mm is also short by 4 sheets for the AK-235 coffee boilers (PO-553, ₹68,400). Everything else has cover.", sources: ["Cutting lists", "Sheet rack count"] },
    { q: "Who owes us money?", a: "₹21.4 L across 7 milestone invoices.\n\n• Hotel Temple View ₹7.44 L, 40% before dispatch, promised NEFT Friday\n• Meenakshi Mission Hospital ₹5.96 L before dispatch\n• Malabar Biryani ₹3.56 L, due before handover tomorrow\n• Rameswaram Tiffin truck ₹1.86 L at 97 days, the oldest\n\nRetention (10% after install) of ₹1.59 L is stuck with Hotel Supreme and Arasan Mess.", sources: ["Tally", "Milestone Collector"] },
    { q: "Why is the welding bay slow?", a: "It holds AK-231 (46 pieces) and AK-230 (22 pieces) together, both heavy steam and hood work. 8 welders, but 2 are on Velammal's steam-jacket DP test rework. Average 14 hours of welding per piece this week against 11 planned.", sources: ["Bay map", "Hours booked"] },
    { q: "Draft a reply to Grill Wagon about the tandoor", a: "Draft (not sent):\n\n“Hi Faizal, we can add a clay tandoor to FT-015 with a stainless heat shield, a reinforced floor and a second gas line. Extra cost ₹96,000 + GST, and handover moves by 4 days. If you confirm today, Arul will rework the floor while the body is still in bending. Murugesan, Annapoorni Steel Fabricators”", sources: ["FT-015 drawing", "Truck body rates"] },
  ],
  run: {
    label: "Runs every hour during the shift. You can also run it now.",
    title: "Floor Planner",
    steps: [
      { text: "Read 9 builds across 6 bays and the dispatch yard", result: "Welding holds 2 builds, 4 due in 7 days" },
      { text: "Check cutting lists against the sheet rack", result: "SS 304 1.2 mm short 21 sheets" },
      { text: "Match installs to crews and service calls", result: "Kannan free Thu, Murali can take Dindigul" },
      { text: "Check milestone payments before dispatch", result: "FT-012 balance unpaid, handover tomorrow" },
      { text: "Draft approvals and client updates", result: "1 PO, 1 change order, 2 WhatsApp drafts" },
    ],
    outcome: "Signing PO-552 keeps the laser running past Monday. Moving 2 welders from AK-230 to AK-231 hoods for a day and buying the castors gets the hospital kitchen out on Thursday.",
    actions: ["Approve PO-552 steel", "Move 2 welders to AK-231", "Buy castors for AK-226", "Hold FT-012 keys till paid"],
  },
  signature: {
    title: "Fabrication bay map",
    sub: "The shed from above: every build sitting in its bay. Click a build to move it on, send photos or flag it.",
    module: "bays",
    render: () => <BayMap />,
  },
  homeExtras: () => <HomeExtras />,
};

/* ============================================================
   Desk
   ============================================================ */

export default function FoodEquipmentDesk() {
  const [builds, setBuilds] = React.useState(seedBuilds);
  const floor = React.useMemo(() => ({ builds, setBuilds }), [builds]);
  const openCalls = seedCalls.filter((c) => c.status !== "Closed").length;

  const modules: DeskModule[] = [
    { id: "bays", label: "Bay map", group: "Shop", count: builds.filter((b) => b.bay !== "dispatch").length, title: "Fabrication bay map", blurb: "Every kitchen and truck build, bay by bay, with steel, crew and due date", icon: ChefHat, render: () => <BaysTab /> },
    { id: "cutting", label: "Cutting lists", group: "Shop", count: seedCuts.filter((c) => c.status === "Short").length, title: "Cutting lists & sheet rack", blurb: "Laser nests by job, sheet yield and what the rack can cover", icon: Scissors, render: () => <CuttingTab /> },
    { id: "service", label: "Installs & service", group: "Sites", count: openCalls, title: "Installs & service", blurb: "Site installs this week and every breakdown call, AMC or not", icon: Wrench, render: () => <ServiceTab /> },
    { id: "money", label: "Milestones & POs", group: "Money", count: dues.length, title: "Milestones & purchase", blurb: "Advance, dispatch and retention payments, plus steel and parts POs", icon: Receipt, render: () => <MoneyTab /> },
    { id: "team", label: "People", group: "Company", title: "People", blurb: "Fabricators, truck builders, site crew and service: who is on what", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", group: "Company", title: "Agents", blurb: "Four AI agents nesting sheets, sending photos and chasing payments", icon: Zap, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", group: "Company", title: "Connections", blurb: "Tally, WhatsApp, the laser controller and IndiaMART", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return (
    <FloorContext.Provider value={floor}>
      <DeskShell config={config} modules={modules} />
    </FloorContext.Provider>
  );
}

/* ---------------- Signature: fabrication bay map ---------------- */

function BayMap() {
  const desk = useDesk();
  const { builds, setBuilds } = useFloor();
  const [open, setOpen] = React.useState<string | null>(null);
  const [kind, setKind] = React.useState<"All" | "Kitchens" | "Trucks">("All");
  const laserSheet = useDrift(14, 0.4, 3000);
  const build = builds.find((b) => b.id === open) ?? null;
  const shown = builds.filter((b) => kind === "All" || (kind === "Trucks" ? b.kind === "Food truck" : b.kind !== "Food truck"));

  function advance(b: Build) {
    const route = routeOf(b.kind);
    const i = route.indexOf(b.bay);
    const nextBay = route[Math.min(route.length - 1, i + 1)];
    if (nextBay === b.bay) return;
    setBuilds((cur) => cur.map((x) => (x.id === b.id ? { ...x, bay: nextBay, progress: Math.min(100, x.progress + 15) } : x)));
    const label = nextBay === "dispatch" ? "the dispatch yard" : BAYS.find((x) => x.id === nextBay)?.name;
    toast.success(`${b.id} moved to ${label}`, { description: `${b.client} gets a photo update at 6 PM.` });
    desk.log(`${b.id} ${b.client} moved to ${label}`, "ok");
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented size="sm" options={["All", "Kitchens", "Trucks"] as const} value={kind} onChange={setKind} />
        <span className="inline-flex items-center gap-2 text-[12px] text-d-mute">
          <span className="desk-ping h-2 w-2 rounded-full bg-d-ok" /> Laser on sheet {Math.round(laserSheet)} of 22 · AK-234
        </span>
      </div>
      <div className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr_150px]">
        <div className="grid gap-3 md:col-span-6 md:grid-cols-6">
          {BAYS.map((bay) => {
            const here = shown.filter((b) => b.bay === bay.id);
            const load = Math.min(100, here.reduce((a, b) => a + b.pieces, 0) * (bay.id === "truck" ? 40 : 1.4));
            return (
              <div key={bay.id} className={`relative min-h-[150px] rounded-[10px] border border-dashed border-d-line bg-d-sunk/60 p-3 ${bay.area}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-semibold">{bay.name}</p>
                    <p className="truncate text-[11px] text-d-mute">{bay.kit}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-d-mute">{bay.crew} crew</span>
                </div>
                <Meter className="mt-2" value={load} tone={load > 85 ? "late" : load > 60 ? "warn" : "ok"} height={4} />
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {here.map((b) => (
                    <BuildChip key={b.id} b={b} onClick={() => setOpen(b.id)} />
                  ))}
                  {here.length === 0 && <span className="text-[11.5px] text-d-mute">Free</span>}
                </div>
                {bay.id === "weld" && here.length > 0 && <Flame className="desk-ping absolute bottom-2 right-2 h-3.5 w-3.5 text-d-accent" />}
              </div>
            );
          })}
        </div>
        <div className="rounded-[10px] border-2 border-d-accent/40 bg-d-soft/60 p-3">
          <p className="flex items-center gap-1.5 text-[12.5px] font-semibold">
            <Truck className="h-3.5 w-3.5 text-d-accent" /> Dispatch yard
          </p>
          <p className="text-[11px] text-d-mute">Gate 2, loading ramp</p>
          <div className="mt-2.5 flex flex-col gap-2">
            {shown
              .filter((b) => b.bay === "dispatch")
              .map((b) => (
                <BuildChip key={b.id} b={b} onClick={() => setOpen(b.id)} />
              ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-[11.5px] text-d-mute">
        {(Object.keys(kindTone) as Kind[]).map((k) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: `var(--d-${kindTone[k]})` }} /> {k}
          </span>
        ))}
      </div>

      <Sheet
        open={!!build}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={build ? `${build.kind} · lead ${build.lead}` : ""}
        title={build ? `${build.id} · ${build.client}` : ""}
        sub={build ? `${build.city} · ${build.pieces} ${build.pieces === 1 ? "truck" : "pieces"} · due in ${build.dueIn} days` : ""}
        footer={
          build && (
            <>
              <Btn
                icon={Flag}
                onClick={() => {
                  setBuilds((cur) => cur.map((x) => (x.id === build.id ? { ...x, priority: !x.priority } : x)));
                  toast(build.priority ? `${build.id} back in normal queue` : `${build.id} flagged to jump the queue`);
                  desk.log(`${build.id} priority ${build.priority ? "removed" : "set"}`, "warn");
                }}
              >
                {build.priority ? "Unflag" : "Flag priority"}
              </Btn>
              <Btn
                icon={Camera}
                onClick={() => {
                  toast.success("Photos sent on WhatsApp", { description: `6 photos from ${BAYS.find((x) => x.id === build.bay)?.name ?? "dispatch yard"} to ${build.client}` });
                  desk.log(`Progress photos sent to ${build.client}`, "info");
                }}
              >
                Send photos
              </Btn>
              <Btn variant="solid" icon={ArrowRight} disabled={build.bay === "dispatch"} onClick={() => advance(build)}>
                Move to next bay
              </Btn>
            </>
          )
        }
      >
        {build && (
          <div className="space-y-5">
            <div>
              <div className="mb-1.5 flex justify-between text-[12.5px]">
                <span className="text-d-mute">Build progress</span>
                <span className="font-mono">{build.progress}%</span>
              </div>
              <Meter value={build.progress} tone={kindTone[build.kind]} height={8} />
            </div>
            <ol className="flex flex-wrap gap-1.5">
              {routeOf(build.kind).map((id, i) => {
                const at = routeOf(build.kind).indexOf(build.bay);
                const name = id === "dispatch" ? "Dispatch" : BAYS.find((x) => x.id === id)!.name.split("· ")[1];
                return (
                  <li key={id}>
                    <Pill tone={i < at ? "ok" : i === at ? "accent" : "neutral"}>
                      {i < at && <CheckCheck className="h-3 w-3" />}
                      {name}
                    </Pill>
                  </li>
                );
              })}
            </ol>
            <KV
              items={[
                { k: "Order value", v: inr(build.value) },
                { k: "Steel", v: `${build.steelKg.toLocaleString("en-IN")} kg` },
                { k: "What we're making", v: build.items },
                { k: "Team lead", v: build.lead },
              ]}
            />
            <p className="rounded-[10px] bg-d-sunk px-3 py-2.5 text-[13px]">{build.note}</p>
          </div>
        )}
      </Sheet>
    </div>
  );
}

function BuildChip({ b, onClick }: { b: Build; onClick: () => void }) {
  const tone = kindTone[b.kind];
  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full min-w-[120px] flex-1 rounded-[8px] border border-d-line bg-d-panel px-2.5 py-2 text-left shadow-[0_6px_14px_-12px_rgba(0,0,0,0.5)] transition-transform hover:-translate-y-0.5"
      style={{ borderLeft: `3px solid var(--d-${tone})` }}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11.5px] font-semibold">{b.id}</span>
        {b.priority ? <Flag className="h-3 w-3 text-d-late" /> : <span className={`font-mono text-[10.5px] ${b.dueIn <= 3 ? "text-d-late" : "text-d-mute"}`}>{b.dueIn}d</span>}
      </span>
      <span className="block truncate text-[12px]">{b.client}</span>
      <span className="mt-1 block h-1 overflow-hidden rounded-full bg-d-sunk">
        <span className="block h-full rounded-full" style={{ width: `${b.progress}%`, background: `var(--d-${tone})` }} />
      </span>
    </button>
  );
}

function HomeExtras() {
  const desk = useDesk();
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel icon={Ruler} title="Sheet rack" sub="Sheets in stock against the next 10 days of cutting" action={<Btn size="sm" icon={ArrowRight} onClick={() => desk.goTab("cutting")}>Cutting</Btn>}>
        <HBars data={steelStock} format={(v) => `${v} sh`} />
      </Panel>
      <Panel icon={IndianRupee} title="Milestone money" sub="₹21.4 L waiting across 7 invoices" action={<Btn size="sm" icon={ArrowRight} onClick={() => desk.goTab("money")}>Money</Btn>}>
        <AgingBar
          format={(v) => inr(v, { compact: true })}
          buckets={[
            { label: "Due now", value: 356000, tone: "accent" },
            { label: "Under 30 days", value: 1439000, tone: "ok" },
            { label: "30–90 days", value: 159000, tone: "warn" },
            { label: "Over 90 days", value: 186000, tone: "late" },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Bays tab ---------------- */

function BaysTab() {
  const { builds } = useFloor();
  const value = builds.reduce((a, b) => a + b.value, 0);
  const welders = useDrift(11.4, 0.3, 4000);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Order value on the floor" value={inr(value, { compact: true })} delta="+₹12.5 L" hint="Grill Wagon added" icon={IndianRupee} trend={[71, 74, 78, 80, 83, 88, value / 1e5]} />
        <Stat label="Due in 7 days" value={builds.filter((b) => b.dueIn <= 7).length} hint="1 waiting on castors" icon={Truck} tone="warn" />
        <Stat label="Welding hours per piece" value={welders.toFixed(1)} delta="+2.4" deltaGood={false} hint="plan 11" icon={Flame} tone="late" trend={[10.8, 11.2, 12.4, 13.6, 14, 13.2, welders]} />
        <Stat label="Steel on open builds" value={`${(builds.reduce((a, b) => a + b.steelKg, 0) / 1000).toFixed(1)} t`} hint="SS 304 mostly" icon={Boxes} />
      </div>
      <Panel live title="Fabrication bay map" sub="Click any build for its route, steel and next step">
        <BayMap />
      </Panel>
    </div>
  );
}

/* ---------------- Cutting tab ---------------- */

function CuttingTab() {
  const desk = useDesk();
  const [cuts, setCuts] = React.useState(seedCuts);
  const statusTone: Record<Cut["status"], Tone> = { Queued: "neutral", "On laser": "info", Cut: "ok", Short: "late" };
  const sheets = cuts.reduce((a, c) => a + c.sheets, 0);
  const avgYield = Math.round(cuts.reduce((a, c) => a + c.yieldPct * c.sheets, 0) / sheets);

  function sendToLaser(id: string) {
    setCuts((cur) => cur.map((c) => (c.id === id ? { ...c, status: "On laser" } : c)));
    toast.success(`${id} sent to the laser`, { description: "Nest file pushed to the controller." });
    desk.log(`${id} nest sent to laser`, "info");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Sheets in cutting lists" value={sheets} hint="8 lists, 6 jobs" icon={Scissors} />
        <Stat label="Average nest yield" value={`${avgYield}%`} delta="+3%" hint="scrap goes to Selvam's offcut rack" icon={Ruler} tone="ok" />
        <Stat label="Lists blocked on sheet" value={cuts.filter((c) => c.status === "Short").length} hint="SS 304 · 2.0 mm" icon={Boxes} tone="late" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Cutting lists" sub="Every laser nest, the sheets it eats and its yield">
          <DataTable
            rows={cuts}
            rowKey={(c) => c.id}
            search={(c) => `${c.id} ${c.job} ${c.part} ${c.material}`}
            searchPlaceholder="Search job, part or sheet"
            filter={{ get: (c) => c.status, options: ["Queued", "On laser", "Cut", "Short"] }}
            columns={[
              { key: "id", label: "List", render: (c) => <span className="font-mono text-[12px] font-medium">{c.id}</span>, sort: (c) => c.id },
              { key: "job", label: "Job", render: (c) => <span className="font-mono text-[12px]">{c.job}</span>, sort: (c) => c.job },
              { key: "part", label: "Part", render: (c) => c.part },
              { key: "mat", label: "Sheet", render: (c) => <span className="text-d-mute">{c.material}</span>, wide: true },
              { key: "sh", label: "Sheets", align: "right", render: (c) => <span className="tnum font-mono">{c.sheets}</span>, sort: (c) => c.sheets },
              { key: "y", label: "Yield", align: "right", render: (c) => <span className={`tnum font-mono ${c.yieldPct < 80 ? "text-d-warn" : ""}`}>{c.yieldPct}%</span>, sort: (c) => c.yieldPct },
              { key: "st", label: "Status", render: (c) => <Pill tone={statusTone[c.status]}>{c.status}</Pill> },
              {
                key: "act",
                label: "",
                align: "right",
                render: (c) =>
                  c.status === "Queued" ? (
                    <Btn size="sm" onClick={() => sendToLaser(c.id)}>
                      To laser
                    </Btn>
                  ) : c.status === "Short" ? (
                    <Btn size="sm" variant="soft" onClick={() => { toast.success("PO-553 raised for 6 sheets", { description: "Sri Murugan Steels · ₹68,400" }); desk.log("PO-553 raised for SS 304 2.0 mm", "info"); }}>
                      Buy sheet
                    </Btn>
                  ) : null,
              },
            ]}
          />
        </Panel>
        <Panel icon={Boxes} title="Sheet rack" sub="Full 8×4 sheets in stock against the next 10 days">
          <HBars data={steelStock} format={(v) => `${v} sheets`} />
          <p className="mt-4 rounded-[10px] bg-d-soft px-3 py-2.5 text-[12.5px]">
            SS 304 · 1.2 mm runs out Monday. PO-552 for 40 sheets at ₹6,930 is waiting on Murugesan.
          </p>
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- Service tab ---------------- */

function ServiceTab() {
  const desk = useDesk();
  const [calls, setCalls] = React.useState(seedCalls);
  const [open, setOpen] = React.useState<string | null>(null);
  const call = calls.find((c) => c.id === open) ?? null;
  const live = calls.filter((c) => c.status !== "Closed");

  function update(id: string, patch: Partial<Call>, msg: string) {
    setCalls((cur) => cur.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    toast.success(msg);
    desk.log(msg, patch.status === "Closed" ? "ok" : "info");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
        <Panel icon={MapPin} title="Installs this week" sub="Site crews and what they carry">
          <ul className="divide-y divide-d-line">
            {installs.map((i) => (
              <li key={i.job} className="flex items-start gap-3 py-3">
                <span className="w-16 shrink-0 font-mono text-[12px] font-semibold text-d-accent">{i.day}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-medium">{i.site}</p>
                  <p className="text-[12px] text-d-mute">
                    {i.job} · {i.crew} · {i.detail}
                  </p>
                </div>
                <Btn size="sm" variant="ghost" icon={Phone} onClick={() => toast.success(`Site contact for ${i.site} called`, { description: "Install time confirmed on WhatsApp" })}>
                  Confirm
                </Btn>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Service calls" sub={`${live.length} open · ${live.filter((c) => c.tech === "Unassigned").length} without a technician`}>
          <DataTable
            rows={calls}
            rowKey={(c) => c.id}
            onRow={(c) => setOpen(c.id)}
            filter={{ get: (c) => c.status, options: ["Open", "Assigned", "Closed"] }}
            columns={[
              { key: "id", label: "Call", render: (c) => <span className="font-mono text-[12px]">{c.id}</span> },
              { key: "site", label: "Site", render: (c) => <span className="font-medium">{c.site}</span>, sort: (c) => c.site },
              { key: "issue", label: "Problem", render: (c) => <span className="text-d-mute">{c.issue}</span>, wide: true },
              { key: "amc", label: "AMC", render: (c) => (c.amc ? <Pill tone="ok">AMC</Pill> : <Pill>Paid</Pill>) },
              { key: "tech", label: "Technician", render: (c) => <span className={c.tech === "Unassigned" ? "text-d-late" : ""}>{c.tech}</span> },
              { key: "age", label: "Age", align: "right", render: (c) => <span className={`tnum font-mono ${c.ageH > 24 ? "text-d-late" : ""}`}>{c.ageH}h</span>, sort: (c) => c.ageH },
            ]}
          />
        </Panel>
      </div>
      <Sheet
        open={!!call}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={call ? `${call.id} · ${call.amc ? "Under AMC" : "Chargeable"}` : ""}
        title={call?.site ?? ""}
        sub={call ? `${call.city} · open ${call.ageH} hours` : ""}
        footer={
          call && (
            <>
              <Btn icon={MessageCircle} onClick={() => toast.success(`Update sent to ${call.site}`, { description: "Technician name and ETA on WhatsApp" })}>
                Update client
              </Btn>
              <Btn onClick={() => update(call.id, { tech: call.tech === "Murali" ? "Ravi" : "Murali", status: "Assigned" }, `${call.id} assigned to ${call.tech === "Murali" ? "Ravi" : "Murali"}`)}>
                Assign {call.tech === "Murali" ? "Ravi" : "Murali"}
              </Btn>
              <Btn variant="solid" icon={CheckCheck} disabled={call.status === "Closed"} onClick={() => update(call.id, { status: "Closed" }, `${call.id} closed with client photo`)}>
                Close call
              </Btn>
            </>
          )
        }
      >
        {call && (
          <div className="space-y-4">
            <KV items={[{ k: "Problem", v: call.issue }, { k: "Technician", v: call.tech }, { k: "Status", v: call.status }, { k: "Billing", v: call.amc ? "Free under AMC" : "Visit ₹750 + parts" }]} />
            <p className="rounded-[10px] bg-d-soft px-3 py-2.5 text-[13px]">
              Service Dispatcher suggests: {call.tech === "Unassigned" ? `send ${call.city === "Madurai" ? "Murali after SV-418" : "Ravi on the return route"}, carry a spare ${call.issue.split(" ")[0].toLowerCase()} kit.` : "on route, ETA shared with the client."}
            </p>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Money tab ---------------- */

function MoneyTab() {
  const desk = useDesk();
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  const total = dues.reduce((a, d) => a + d.amount, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Milestone invoices" sub={`${inr(total, { compact: true })} across ${dues.length} invoices · 50% advance, 40% before dispatch, 10% after install`}>
          <DataTable
            rows={dues}
            rowKey={(d) => d.id}
            search={(d) => `${d.client} ${d.job} ${d.id}`}
            searchPlaceholder="Search client or job"
            columns={[
              { key: "c", label: "Client", render: (d) => <span className="font-medium">{d.client}</span>, sort: (d) => d.client },
              { key: "j", label: "Job", render: (d) => <span className="font-mono text-[12px]">{d.job}</span> },
              { key: "s", label: "Milestone", render: (d) => <span className="text-d-mute">{d.stage}</span>, wide: true },
              { key: "a", label: "Amount", align: "right", render: (d) => <span className="tnum font-mono">{inr(d.amount)}</span>, sort: (d) => d.amount },
              { key: "d", label: "Days", align: "right", render: (d) => <span className={`tnum font-mono ${d.days > 60 ? "text-d-late" : ""}`}>{d.days}</span>, sort: (d) => d.days },
              {
                key: "act",
                label: "",
                align: "right",
                render: (d) =>
                  sent.has(d.id) ? (
                    <Pill tone="ok">Link sent</Pill>
                  ) : (
                    <Btn
                      size="sm"
                      icon={MessageCircle}
                      onClick={() => {
                        setSent((s) => new Set(s).add(d.id));
                        toast.success(`UPI link sent to ${d.client}`, { description: inr(d.amount) });
                        desk.log(`Payment link sent to ${d.client} for ${inr(d.amount)}`, "info");
                      }}
                    >
                      UPI link
                    </Btn>
                  ),
              },
            ]}
          />
        </Panel>
        <Panel icon={Boxes} title="Purchase orders" sub="Steel and parts waiting on Murugesan">
          <ApprovalQueue items={pos} onDecide={(id, d) => d && desk.log(`${id} ${d}`, d === "approved" ? "ok" : "warn")} />
        </Panel>
      </div>
    </div>
  );
}
