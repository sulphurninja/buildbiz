"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Bot,
  Building2,
  CalendarCheck,
  Clock3,
  Fingerprint,
  IndianRupee,
  Landmark,
  MessageCircle,
  Phone,
  Plug,
  Receipt,
  Send,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  Wallet,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut, HBars, HeatGrid } from "../charts";
import { AgingBar, ApprovalQueue, Checklist, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, Feed, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift, useTicker } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Shramik Facility Services, Noida. Fictional guarding,
   housekeeping and technician contractor. A shift = 6 AM to 2 PM.
   ============================================================ */

type Role = "Guard" | "Housekeeping" | "Technician";
type PostStatus = "In" | "Late" | "Reliever" | "Vacant";
type Post = { id: string; role: Role; spot: string; name: string; status: PostStatus };
type SiteType = "Society" | "Office" | "Mall" | "Factory" | "Hospital" | "School" | "Warehouse";
type Site = { id: string; name: string; client: string; area: string; type: SiteType; supervisor: string; phone: string; monthly: number; penalty: number; posts: Post[] };

const guardNames = ["Ramesh Yadav", "Sunil Bhati", "Pappu Singh", "Deepak Nagar", "Rinku Chauhan", "Ajay Pal", "Sonu Tomar", "Mukesh Jatav", "Vinod Sharma", "Manoj Gupta", "Rakesh Rawat", "Sanjay Tiwari", "Rajkumar Pal", "Anil Kashyap", "Bablu Prasad", "Shivam Mishra", "Harpal Singh", "Naresh Kumar", "Lalit Bhadana", "Satish Gurjar"];
const hkNames = ["Sunita Devi", "Kamla Devi", "Pooja Kumari", "Rekha Saini", "Guddi Devi", "Meena Valmiki", "Savitri Devi", "Anita Rawat", "Lakshmi Bai", "Neetu Kumari", "Raju Valmiki", "Shyam Lal", "Babita Devi", "Kusum Lata", "Ramwati", "Phoolwati"];
const techNames = ["Imran Ali", "Salman Khan", "Dharmendra Kumar", "Raju Mistri", "Vikas Saini", "Arif Hussain"];
const spots: Record<Role, string[]> = {
  Guard: ["Main gate", "Tower lobby", "Basement parking", "Back gate", "Patrol", "Visitor desk", "Loading bay", "CCTV room"],
  Housekeeping: ["Lobby & lifts", "Washrooms", "Floors 1–4", "Floors 5–9", "Common areas", "Pantry", "Garbage room"],
  Technician: ["Electrical", "Plumbing", "DG & HVAC"],
};

function posts(site: string, counts: [number, number, number], vacant: number[] = [], late: number[] = [], relief: number[] = [], custom: Partial<Record<Role, string[]>> = {}): Post[] {
  const roles: Role[] = ["Guard", "Housekeeping", "Technician"];
  const pools = [guardNames, hkNames, techNames];
  const out: Post[] = [];
  let n = 0;
  roles.forEach((role, r) => {
    for (let i = 0; i < counts[r]; i++) {
      const status: PostStatus = vacant.includes(n) ? "Vacant" : late.includes(n) ? "Late" : relief.includes(n) ? "Reliever" : "In";
      const pool = pools[r];
      const names = custom[role] ?? spots[role];
      out.push({ id: `${site}-${n}`, role, spot: names[i % names.length], name: status === "Vacant" ? "—" : status === "Reliever" ? `Reliever ${["Monu", "Bittu", "Chhotu", "Ashok", "Raju"][n % 5]}` : pool[(i + site.charCodeAt(1)) % pool.length], status });
      n++;
    }
  });
  return out;
}

const seedSites: Site[] = [
  { id: "S1", name: "Greenvale Residency", client: "Greenvale RWA", area: "Sector 137", type: "Society", supervisor: "Ramvir Singh", phone: "98110 42217", monthly: 960000, penalty: 0, posts: posts("S1", [14, 10, 2], [2], [7], [15]) },
  { id: "S2", name: "Orchid Techpark", client: "Orchid Realty Pvt Ltd", area: "Sector 62", type: "Office", supervisor: "Kuldeep Rana", phone: "98734 11902", monthly: 1340000, penalty: 1200, posts: posts("S2", [10, 18, 4], [12, 19], [2]) },
  { id: "S3", name: "Kalindi Mall", client: "Kalindi Retail Estates", area: "Sector 18", type: "Mall", supervisor: "Vijay Bhadana", phone: "99581 30044", monthly: 1440000, penalty: 1000, posts: posts("S3", [16, 14, 3], [], [4, 21], [9, 18]) },
  { id: "S4", name: "Pragati Auto Components", client: "Pragati Autotech Ltd", area: "Ecotech-III, Gr. Noida", type: "Factory", supervisor: "Om Prakash", phone: "97170 66521", monthly: 620000, penalty: 0, posts: posts("S4", [8, 6, 2]) },
  { id: "S5", name: "Medisphere Hospital", client: "Medisphere Healthcare", area: "Knowledge Park II, Gr. Noida", type: "Hospital", supervisor: "Sushma Rawat", phone: "98993 72810", monthly: 1170000, penalty: 1500, posts: posts("S5", [9, 16, 3], [1, 14, 16], [], [11], { Guard: ["Main gate", "Casualty gate", "OPD hall", "Pharmacy", "Patrol", "Ambulance bay", "Visitor desk", "Lift lobby"], Housekeeping: ["OPD floor", "Wards 1–2", "Wards 3–4", "OT complex", "Washrooms", "ICU wing", "Lab & blood bank", "ICU wing"] }) },
  { id: "S6", name: "Saraswati Vidya Mandir", client: "Saraswati Shiksha Samiti", area: "Sector 50", type: "School", supervisor: "Ramvir Singh", phone: "98110 42217", monthly: 330000, penalty: 0, posts: posts("S6", [4, 6, 0], [], [0]) },
  { id: "S7", name: "Vridhi Warehousing", client: "Vridhi Logistics Parks", area: "Dadri", type: "Warehouse", supervisor: "Om Prakash", phone: "97170 66521", monthly: 460000, penalty: 500, posts: posts("S7", [8, 2, 1], [3]) },
  { id: "S8", name: "Riverside Heights", client: "Riverside Heights AOA", area: "Indirapuram", type: "Society", supervisor: "Kuldeep Rana", phone: "98734 11902", monthly: 800000, penalty: 0, posts: posts("S8", [12, 8, 2], [], [], [6]) },
  { id: "S9", name: "Coral Infotech", client: "Coral Infotech Solutions", area: "Sector 125", type: "Office", supervisor: "Vijay Bhadana", phone: "99581 30044", monthly: 510000, penalty: 800, posts: posts("S9", [4, 8, 2]) },
  { id: "S10", name: "Sunrise Greens", client: "Sunrise Greens RWA", area: "Gr. Noida West", type: "Society", supervisor: "Sushma Rawat", phone: "98993 72810", monthly: 630000, penalty: 0, posts: posts("S10", [10, 6, 1], [11]) },
];
// 209 posts on A shift · 8 vacant · 5 late · 5 relievers already out · 191 in their own post

const RELIEVERS = ["Tarun Bhati", "Golu Yadav", "Jitender Pal", "Pintu Kashyap", "Kallu Ram", "Mohit Nagar"];

const statusTone: Record<PostStatus, Tone> = { In: "ok", Reliever: "info", Late: "warn", Vacant: "late" };
const roleShort: Record<Role, string> = { Guard: "G", Housekeeping: "H", Technician: "T" };

type Invoice = { no: string; siteId: string; month: string; manDays: number; amount: number; days: number; promise?: string; note?: string };
const invoices: Invoice[] = [
  { no: "SFS/26-27/412", siteId: "S3", month: "Nov", manDays: 2964, amount: 1699200, days: 18 },
  { no: "SFS/26-27/361", siteId: "S3", month: "Oct", manDays: 3071, amount: 1699200, days: 48, promise: "Cheque Friday" },
  { no: "SFS/26-27/409", siteId: "S5", month: "Nov", manDays: 2510, amount: 1380600, days: 18 },
  { no: "SFS/26-27/287", siteId: "S5", month: "Sep", manDays: 2488, amount: 1380600, days: 79, note: "Claims ₹42,000 short-staffing deduction" },
  { no: "SFS/26-27/406", siteId: "S2", month: "Nov", manDays: 2842, amount: 1581200, days: 18 },
  { no: "SFS/26-27/404", siteId: "S1", month: "Nov", manDays: 2318, amount: 1132800, days: 18, promise: "RWA cheque after 20th" },
  { no: "SFS/26-27/352", siteId: "S1", month: "Oct", manDays: 2402, amount: 1132800, days: 48 },
  { no: "SFS/26-27/349", siteId: "S7", month: "Oct", manDays: 1004, amount: 542800, days: 48 },
  { no: "SFS/26-27/401", siteId: "S8", month: "Nov", manDays: 1977, amount: 944000, days: 18 },
  { no: "SFS/26-27/224", siteId: "S10", month: "Aug", manDays: 1530, amount: 743400, days: 109, note: "New RWA committee re-checking contract" },
];
// total ₹1.22 Cr · over 60 days ₹21.2 L (Medisphere Sep, Sunrise Aug)

const attendanceDays = ["Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Today"];
const attendance: number[][] = [
  [97, 96, 92, 98, 97, 96, 92],
  [95, 93, 88, 94, 92, 93, 91],
  [98, 97, 96, 97, 98, 96, 94],
  [100, 100, 94, 100, 100, 100, 100],
  [93, 90, 86, 91, 89, 90, 89],
  [100, 100, 100, 100, 100, 100, 90],
  [94, 91, 89, 92, 91, 92, 91],
  [97, 98, 95, 96, 97, 97, 100],
  [100, 100, 100, 100, 100, 100, 100],
  [96, 95, 90, 95, 94, 94, 94],
];

const team: TeamMember[] = [
  { name: "Sanjeev Tomar", role: "Owner", status: "Busy", load: 90, focus: "Medisphere renewal and the Sep deduction dispute", tasks: [{ title: "Call Medisphere admin head", due: "11:00" }, { title: "Sign Nov PF/ESI challans", due: "4:00" }, { title: "Quote for Jaypee-side tower society", due: "Fri" }], week: [1, 1, 1, 1, 1, 1], since: "2009" },
  { name: "Kavita Tomar", role: "HR & payroll", status: "On floor", load: 84, focus: "Nov ECR, 9 joiners without UAN", tasks: [{ title: "Generate UAN for 9 joiners", due: "1:00" }, { title: "ESI challan upload", due: "3:00" }, { title: "Exit entries for 3 guards", due: "today", done: true }], week: [1, 1, 1, 1, 1, 0], since: "2012" },
  { name: "Ramvir Singh", role: "Field supervisor, Noida south", status: "In field", load: 78, focus: "Greenvale gap at basement gate", tasks: [{ title: "Night round Greenvale", due: "11:30 PM" }, { title: "Uniform check Saraswati", due: "2:00" }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
  { name: "Sushma Rawat", role: "Field supervisor, Gr. Noida", status: "In field", load: 92, focus: "3 empty posts at Medisphere", tasks: [{ title: "ICU wing housekeeping cover", due: "now" }, { title: "Sunrise RWA meeting", due: "6:00" }], week: [1, 1, 1, 1, 0, 1], since: "2016" },
  { name: "Kuldeep Rana", role: "Field supervisor, Sec 62 & Indirapuram", status: "In field", load: 74, focus: "Orchid housekeeping short 2", tasks: [{ title: "Orchid monthly review", due: "3:30" }, { title: "Riverside reliever handover", due: "12:00", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Vijay Bhadana", role: "Field supervisor, Sec 18 & 125", status: "In field", load: 70, focus: "Two late guards at Kalindi Mall", tasks: [{ title: "Mall fire drill", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Ankit Jain", role: "Accounts & billing", status: "Busy", load: 81, focus: "Nov invoices with attendance sheets", tasks: [{ title: "Medisphere Sep reconciliation", due: "12:30" }, { title: "Kalindi cheque follow-up", due: "Fri" }], week: [1, 1, 1, 1, 1, 0], since: "2020" },
  { name: "Pooja Sharma", role: "Recruitment", status: "On floor", load: 66, focus: "22 walk-ins for guard posts, 6 police verifications pending", tasks: [{ title: "Walk-in interviews", due: "10:00" }, { title: "Send 6 PVR forms to thana", due: "Thu" }], week: [1, 1, 1, 1, 1, 1], since: "2022" },
];

const agents: WorkforceAgent[] = [
  { name: "Shift Guard", role: "Matches every punch-in to the roster and finds empty posts", icon: Fingerprint, status: "Needs you", runsToday: 18, hoursSaved: 6, accuracy: 97, last: "2 min ago", skills: ["Face punch", "Roster", "Relievers"], schedule: "Every 15 min around shift change", inbox: [{ title: "Send 3 relievers to Medisphere?", detail: "Hospital SLA charges ₹1,500 per empty post per shift. 6 relievers are free at the Sector 63 office." }], log: ["8 posts empty at 6:40 AM across 5 sites", "5 guards marked late, 2 at Kalindi Mall", "Reliever Bittu reached Riverside at 6:52 AM"] },
  { name: "Billing Clerk", role: "Builds client invoices from attendance, with GST", icon: Receipt, status: "Running", runsToday: 4, hoursSaved: 5, accuracy: 95, last: "40 min ago", skills: ["Man-days", "GST", "Tally"], schedule: "1st of month, reminders daily 5 PM", log: ["Nov invoices for 10 sites, ₹97.5 L", "Attached signed attendance sheets", "Queued Kalindi reminder for Friday"] },
  { name: "PF/ESI Filer", role: "Prepares ECR and ESI challans from payroll", icon: Landmark, status: "Needs you", runsToday: 2, hoursSaved: 4, accuracy: 93, last: "1 h ago", skills: ["EPFO ECR", "ESIC", "UAN"], schedule: "Monthly, by the 10th", inbox: [{ title: "9 joiners have no UAN", detail: "ECR will reject these rows. Aadhaar and bank are verified for 7 of 9." }], log: ["ECR draft ₹11.9 L for 471 members", "ESI ₹3.6 L for 452 IPs", "Flagged 3 exits not marked on portal"] },
  { name: "Client Desk", role: "Answers client complaints and sends daily deployment reports", icon: MessageCircle, status: "Running", runsToday: 11, hoursSaved: 3.5, accuracy: 90, last: "8 min ago", skills: ["WhatsApp", "Daily report", "Complaints"], schedule: "7 AM daily report, then on message", log: ["Sent 10 morning deployment reports", "Logged Orchid complaint: 4th floor washroom", "Replied Greenvale RWA on parking guard"] },
];

const integrations: Integration[] = [
  { name: "Face punch app", category: "Attendance", status: "Connected", detail: "Selfie + GPS punch at every post.", synced: "live", records: "209 punches today", mark: "FP", color: "#15803d" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Client invoices and receipts.", synced: "12 min ago", records: "3,410 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Client reports, supervisor groups.", synced: "just now", records: "1,180 chats", mark: "W", color: "#1f9d55" },
  { name: "EPFO / ESIC portals", category: "Statutory", status: "Syncing", detail: "ECR and challan files prepared here, uploaded by HR.", synced: "1 h ago", records: "471 UANs", mark: "PF", color: "#b45309" },
  { name: "Bank payroll", category: "Payroll", status: "Connected", detail: "Salary file for 486 accounts.", synced: "7 Dec", records: "486 accounts", mark: "₹", color: "#334155" },
  { name: "Police verification", category: "Hiring", status: "Available", detail: "Track PVR status by thana.", synced: "—", records: "—", mark: "PV", color: "#64748b" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "manpower-facility",
  company: "Shramik Facility Services",
  brand: "Shramik",
  city: "Noida",
  state: "UP",
  icon: ShieldCheck,
  tagline: "Guards, housekeeping and technicians · 10 client sites · 486 people on rolls",
  owner: { name: "Sanjeev Tomar", first: "Sanjeev", initials: "ST", role: "Owner" },
  theme: {
    variant: "control",
    paper: "#0c1210",
    panel: "#131b18",
    sunk: "#0f1714",
    ink: "#e7efe9",
    mute: "#8b9c93",
    line: "#23302b",
    accent: "#3cc073",
    accentInk: "#06150c",
    soft: "#16271d",
    ok: "#5fd39a",
    warn: "#e8b44c",
    late: "#f0685a",
    info: "#62a8e6",
    heading: "mono",
  },
  pulse: [
    { label: "Posts filled, A shift", value: "196/209", delta: "-2", good: false, trend: [203, 201, 199, 200, 198, 197, 196], module: "register" },
    { label: "Posts empty", value: "8", delta: "+3", good: false, trend: [4, 5, 3, 6, 5, 5, 8], tone: "late", module: "register" },
    { label: "Relievers free", value: "6", trend: [9, 8, 8, 7, 7, 6, 6], tone: "info", module: "register" },
    { label: "Client dues", value: "₹1.22 Cr", delta: "+4%", good: false, trend: [1.08, 1.1, 1.14, 1.12, 1.17, 1.19, 1.22], tone: "warn", module: "billing" },
    { label: "PF + ESI due", value: "₹15.5 L", trend: [14.6, 14.8, 15, 15.1, 15.3, 15.4, 15.5], module: "payroll" },
  ],
  agenda: [
    { at: 6.75, title: "A-shift roll call", detail: "8 posts empty, 5 late", tone: "late", module: "register" },
    { at: 10, title: "Walk-in interviews", detail: "22 guard candidates at Sec 63", count: 22, tone: "info", module: "team" },
    { at: 11, title: "Medisphere admin call", detail: "Sep deduction ₹42,000 and renewal", tone: "warn", module: "billing" },
    { at: 13.5, title: "B-shift handover", detail: "Relievers return to office", tone: "neutral", module: "register" },
    { at: 16, title: "Sign PF/ESI challans", detail: "₹15.5 L, due on the 15th", tone: "accent", module: "payroll" },
    { at: 21.75, title: "C-shift night check", detail: "Guards only, 6 sites", tone: "neutral", module: "attendance" },
  ],
  activity: [
    { time: "7:12 AM", text: "Client Desk sent 10 morning deployment reports on WhatsApp", tone: "ok" },
    { time: "6:58 AM", text: "Medisphere: ICU wing housekeeping post still empty", tone: "late" },
    { time: "6:52 AM", text: "Reliever Bittu punched in at Riverside Heights", tone: "info" },
    { time: "6:44 AM", text: "Shift Guard: 8 posts empty across 5 sites", tone: "late" },
    { time: "6:31 AM", text: "Kalindi Mall: 2 guards late, both on the 6:10 metro", tone: "warn" },
    { time: "Yesterday", text: "Kalindi Retail promised Oct cheque ₹17.0 L on Friday", tone: "ok" },
  ],
  asks: [
    { q: "Which posts are empty right now?", a: "8 posts are empty on A shift, across 5 sites:\n• Medisphere Hospital: 3 (casualty gate guard, 2 housekeeping in the ICU wing)\n• Orchid Techpark: 2 housekeeping\n• Greenvale Residency: 1 guard, basement parking\n• Vridhi Warehousing: 1 guard, back gate\n• Sunrise Greens: 1 housekeeping\n\n6 relievers are free at the Sector 63 office. Send 3 to Medisphere first (the hospital deducts ₹1,500 per empty post per shift), 2 to Orchid and 1 to Greenvale. For Vridhi and Sunrise, ask a B-shift guard to come early on double-duty pay.", sources: ["Face punch app", "A-shift roster"] },
    { q: "How much do clients owe us?", a: "₹1.22 Cr across 10 invoices. ₹21.2 L of it is over 60 days:\n• Medisphere Hospital, Sep: ₹13.8 L, 79 days. They want to deduct ₹42,000 for short staffing.\n• Sunrise Greens, Aug: ₹7.4 L, 109 days. The new RWA committee is re-checking the contract.\n\nKalindi Mall has promised the Oct cheque (₹17.0 L) on Friday.", sources: ["Tally", "Billing Clerk log"] },
    { q: "Are we on time for PF and ESI?", a: "Yes, if you sign today. The Nov ECR is ₹11.9 L for 471 members and ESI is ₹3.6 L for 452 employees, both due on the 15th. Two things will hold it up: 9 joiners have no UAN yet (Kavita has Aadhaar and bank for 7 of them), and 3 exits are not marked on the EPFO portal.", sources: ["Payroll", "PF/ESI Filer"] },
    { q: "Is Medisphere still worth it?", a: "Barely. They pay ₹11.7 L a month. Wages plus PF, ESI and bonus for the 41 people there cost about ₹10.4 L, a margin of 11%. Short-staffing deductions (₹42,000 claimed for Sep) take that to about 7.5%. Attendance there is 89% today, the lowest of all sites. Fix the ICU housekeeping cover before the renewal talk.", sources: ["Billing", "Payroll", "Attendance"] },
    { q: "Draft a message to Medisphere about today's gaps", a: "Draft (not sent):\n\n“Good morning Sir, Shramik daily report for A shift: 25 of 28 posts are covered. The casualty gate guard and 2 ICU-wing housekeeping staff are on unplanned leave. Relievers are on the way and will be in post by 7:45 AM. No deduction should apply for today. Regards, Sushma Rawat, Site Supervisor”", sources: ["Deployment register"] },
  ],
  run: {
    label: "Runs every 15 minutes around shift change.",
    title: "Shift Guard",
    steps: [
      { text: "Read 209 A-shift posts and their face punches", result: "191 in post, 5 relievers, 5 late, 8 empty" },
      { text: "Check the reliever pool at Sector 63", result: "6 free, all trained for guard and housekeeping" },
      { text: "Rank gaps by client penalty", result: "Medisphere ₹1,500, Orchid ₹1,200, Vridhi ₹500 per post" },
      { text: "Plan reliever drops by distance", result: "3 to Medisphere, 2 to Orchid, 1 to Greenvale" },
      { text: "Draft client notes and B-shift early calls", result: "3 client drafts, 2 double-duty requests" },
    ],
    outcome: "Sending the 6 relievers now covers every penalty post by 7:45 AM. Vridhi and Sunrise stay short until 10 AM unless two B-shift guards come early on double-duty pay (₹1,100 each).",
    actions: ["Dispatch 6 relievers", "Send Medisphere note", "Call 2 B-shift guards early", "Mark late guards arrived"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

type Store = {
  sites: Site[];
  pool: string[];
  sendReliever: (siteId: string, postId: string) => boolean;
  markArrived: (siteId: string, postId: string) => void;
  fillAll: (siteId: string) => number;
  sendMany: (order: string[]) => number;
};

function countOf(list: Post[], s: PostStatus) {
  return list.filter((p) => p.status === s).length;
}

export default function ManpowerFacilityDesk() {
  const [sites, setSites] = React.useState(seedSites);
  const [pool, setPool] = React.useState(RELIEVERS);

  const sendReliever = React.useCallback(
    (siteId: string, postId: string) => {
      if (!pool.length) return false;
      const who = pool[0];
      setPool((p) => p.slice(1));
      setSites((cur) => cur.map((s) => (s.id === siteId ? { ...s, posts: s.posts.map((p) => (p.id === postId ? { ...p, status: "Reliever", name: `Reliever ${who}` } : p)) } : s)));
      return true;
    },
    [pool],
  );
  const markArrived = React.useCallback((siteId: string, postId: string) => {
    setSites((cur) => cur.map((s) => (s.id === siteId ? { ...s, posts: s.posts.map((p) => (p.id === postId ? { ...p, status: "In" } : p)) } : s)));
  }, []);
  const fillAll = React.useCallback(
    (siteId: string) => {
      const site = sites.find((s) => s.id === siteId);
      if (!site) return 0;
      const gaps = site.posts.filter((p) => p.status === "Vacant").slice(0, pool.length);
      const names = pool.slice(0, gaps.length);
      setPool((p) => p.slice(gaps.length));
      setSites((cur) => cur.map((s) => (s.id === siteId ? { ...s, posts: s.posts.map((p) => { const i = gaps.findIndex((g) => g.id === p.id); return i >= 0 ? { ...p, status: "Reliever", name: `Reliever ${names[i]}` } : p; }) } : s)));
      return gaps.length;
    },
    [sites, pool],
  );

  const sendMany = React.useCallback(
    (order: string[]) => {
      const gaps = order.flatMap((id) => (sites.find((s) => s.id === id)?.posts ?? []).filter((p) => p.status === "Vacant").map((p) => p.id)).slice(0, pool.length);
      const names = pool.slice(0, gaps.length);
      setPool((p) => p.slice(gaps.length));
      setSites((cur) => cur.map((s) => ({ ...s, posts: s.posts.map((p) => { const i = gaps.indexOf(p.id); return i >= 0 ? { ...p, status: "Reliever", name: `Reliever ${names[i]}` } : p; }) })));
      return gaps.length;
    },
    [sites, pool],
  );

  const store: Store = { sites, pool, sendReliever, markArrived, fillAll, sendMany };
  const all = sites.flatMap((s) => s.posts);
  const empty = countOf(all, "Vacant");

  const modules: DeskModule[] = [
    { id: "register", label: "Deployment register", count: empty, title: "Deployment register", blurb: "Every post at every site on this shift: who is in, who is late and which posts are empty", icon: ShieldCheck, notes: ["Each square is one post on A shift. Green is in post, blue a reliever, amber late, red empty.", "Click a site to send relievers, mark late staff arrived or message the client.", "Relievers come from the Sector 63 office pool; the count drops as you send them."], render: () => <RegisterModule store={store} /> },
    { id: "attendance", label: "Attendance", count: empty + countOf(all, "Late"), title: "Attendance", blurb: "Face-punch attendance by site and day, and today's absentees", icon: Fingerprint, render: () => <AttendanceModule store={store} /> },
    { id: "payroll", label: "Payroll & PF/ESI", count: 4, title: "Payroll & PF/ESI", blurb: "Wages, statutory dues, advances and the monthly compliance list", icon: Landmark, render: () => <PayrollModule /> },
    { id: "billing", label: "Client billing", count: invoices.filter((i) => i.days > 45).length, title: "Client billing", blurb: "Invoices built from attendance, what each client owes and for how long", icon: Receipt, render: () => <BillingModule sites={sites} /> },
    { id: "team", label: "Office & supervisors", title: "Office & supervisors", blurb: "Field supervisors, HR, billing and recruitment", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents watching punches, bills and statutory dates", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "Face punch, Tally, WhatsApp and the PF/ESI portals", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- 01 Deployment register ---------------- */

const punches = [
  { time: "7:21 AM", who: "Orchid Techpark", text: "Vikas Saini punched in, Electrical", tone: "ok" as Tone },
  { time: "7:19 AM", who: "Kalindi Mall", text: "Sunil Bhati punched in 69 min late, Tower lobby", tone: "warn" as Tone },
  { time: "7:16 AM", who: "Pragati Auto", text: "Shift change photo uploaded, 16 of 16", tone: "ok" as Tone },
  { time: "7:12 AM", who: "Greenvale", text: "Basement parking post still empty", tone: "late" as Tone },
  { time: "7:08 AM", who: "Medisphere", text: "Casualty gate covered by B-shift guard staying back", tone: "info" as Tone },
  { time: "7:02 AM", who: "Riverside Heights", text: "Uniform check passed, 22 of 22", tone: "ok" as Tone },
];

function RegisterModule({ store }: { store: Store }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [view, setView] = React.useState<"All sites" | "Short" | "Covered">("All sites");
  const tick = useTicker(punches.length, 3500);
  const punchesNow = useDrift(204, 0.6, 3000);
  const all = store.sites.flatMap((s) => s.posts);
  const site = store.sites.find((s) => s.id === open) ?? null;
  const shown = store.sites.filter((s) => {
    const short = s.posts.some((p) => p.status === "Vacant" || p.status === "Late");
    return view === "All sites" ? true : view === "Short" ? short : !short;
  });
  const filled = countOf(all, "In") + countOf(all, "Reliever");

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Posts filled" value={`${filled} / ${all.length}`} hint={`${Math.round((filled / all.length) * 100)}% of A shift`} icon={UserCheck} tone="ok" trend={[203, 201, 199, 200, 198, 197, filled]} />
        <Stat label="Posts empty" value={countOf(all, "Vacant")} delta="+3" deltaGood={false} hint="vs yesterday" icon={UserX} tone="late" />
        <Stat label="Late, on the way" value={countOf(all, "Late")} hint="avg 42 min" icon={Clock3} tone="warn" />
        <Stat label="Relievers free" value={store.pool.length} hint="Sector 63 office" icon={UserPlus} tone="info" />
      </div>

      <Panel
        live
        title="A shift · 6 AM to 2 PM"
        sub={`${store.sites.length} sites · ${Math.round(punchesNow)} face punches since 5:45 AM`}
        action={<Segmented size="sm" options={["All sites", "Short", "Covered"] as const} value={view} onChange={setView} />}
      >
        <div className="space-y-2">
          {shown.map((s, i) => {
            const vac = countOf(s.posts, "Vacant");
            const late = countOf(s.posts, "Late");
            const fill = s.posts.length - vac - late;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setOpen(s.id)}
                className="desk-rise grid w-full grid-cols-1 items-center gap-3 rounded-[10px] border border-d-line bg-d-sunk/50 p-3 text-left transition-colors hover:border-d-accent md:grid-cols-[220px_1fr_120px]"
                style={{ animationDelay: `${i * 35}ms` }}
              >
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-semibold">{s.name}</p>
                  <p className="truncate text-[11.5px] text-d-mute">
                    {s.type} · {s.area} · {s.supervisor.split(" ")[0]}
                  </p>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1.5">
                  {(["Guard", "Housekeeping", "Technician"] as Role[]).map((role) => {
                    const list = s.posts.filter((p) => p.role === role);
                    if (!list.length) return null;
                    return (
                      <span key={role} className="inline-flex items-center gap-1">
                        <span className="w-3 font-mono text-[10px] text-d-mute">{roleShort[role]}</span>
                        <span className="flex flex-wrap gap-[3px]">
                          {list.map((p) => (
                            <span
                              key={p.id}
                              title={`${p.spot} · ${p.name} · ${p.status}`}
                              className={`h-3.5 w-3.5 rounded-[3px] ${p.status === "Vacant" ? "desk-ping" : ""}`}
                              style={{ background: p.status === "In" ? "color-mix(in oklab, var(--d-ok) 70%, transparent)" : `var(--d-${statusTone[p.status]})`, outline: p.status === "Vacant" ? "1px solid var(--d-late)" : undefined }}
                            />
                          ))}
                        </span>
                      </span>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 md:justify-end">
                  <span className="tnum font-mono text-[13px] font-semibold">
                    {fill}/{s.posts.length}
                  </span>
                  {vac ? <Pill tone="late">{vac} empty</Pill> : late ? <Pill tone="warn">{late} late</Pill> : <Pill tone="ok">full</Pill>}
                </div>
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-[11.5px] text-d-mute">
          {(Object.keys(statusTone) as PostStatus[]).map((st) => (
            <span key={st} className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[3px]" style={{ background: `var(--d-${statusTone[st]})` }} />
              {st === "In" ? "In post" : st === "Vacant" ? "Empty" : st}
            </span>
          ))}
          <span>G guard · H housekeeping · T technician</span>
        </div>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <Panel icon={Fingerprint} title="Punch stream" sub="Selfie + GPS punches from every post" live>
          <Feed items={[...punches.slice(tick), ...punches.slice(0, tick)]} max={5} />
        </Panel>
        <Panel icon={UserPlus} title="Reliever pool" sub="Waiting at the Sector 63 office, uniform on">
          {store.pool.length ? (
            <ul className="grid grid-cols-2 gap-2">
              {store.pool.map((r) => (
                <li key={r} className="flex items-center gap-2 rounded-[8px] border border-d-line px-3 py-2 text-[13px]">
                  <span className="h-2 w-2 rounded-full bg-d-info" /> {r}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-d-mute">All relievers are out. Ask B-shift staff to come early on double-duty pay.</p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <Btn
              size="sm"
              variant="solid"
              icon={Send}
              onClick={() => {
                const sent = store.sendMany(["S5", "S2", "S1", "S7", "S10"]);
                if (!sent) return toast("No relievers to send");
                toast.success(`${sent} reliever${sent > 1 ? "s" : ""} dispatched`, { description: "Hospital and penalty sites first. Supervisors notified on WhatsApp." });
                desk.log(`${sent} relievers dispatched from Sector 63`, "info");
              }}
            >
              Send to penalty posts first
            </Btn>
            <Btn size="sm" icon={Phone} onClick={() => { toast.success("Calling 2 B-shift guards", { description: "Double duty at ₹1,100 each for Vridhi and Sunrise" }); desk.log("Asked 2 B-shift guards to come early"); }}>
              Call B shift early
            </Btn>
          </div>
        </Panel>
      </div>

      <SiteSheet site={site} store={store} onClose={() => setOpen(null)} />
    </div>
  );
}

function SiteSheet({ site, store, onClose }: { site: Site | null; store: Store; onClose: () => void }) {
  const desk = useDesk();
  const vac = site ? countOf(site.posts, "Vacant") : 0;
  return (
    <Sheet
      open={!!site}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={site ? `${site.type} · ${site.area}` : ""}
      title={site?.name ?? ""}
      sub={site ? `${site.client} · supervisor ${site.supervisor}` : ""}
      width={540}
      footer={
        <>
          <Btn icon={MessageCircle} onClick={() => { toast.success("Deployment report sent", { description: `${site?.client} on WhatsApp` }); desk.log(`Deployment report sent to ${site?.client}`); }}>
            Report to client
          </Btn>
          <Btn
            variant="solid"
            icon={UserPlus}
            disabled={!vac || !store.pool.length}
            onClick={() => {
              if (!site) return;
              const n = store.fillAll(site.id);
              toast.success(`${n} reliever${n === 1 ? "" : "s"} sent to ${site.name}`, { description: `${site.supervisor} will confirm on arrival.` });
              desk.log(`${n} relievers sent to ${site.name}`, "info");
            }}
          >
            Fill {vac} empty post{vac === 1 ? "" : "s"}
          </Btn>
        </>
      }
    >
      {site && (
        <div className="space-y-5">
          <KV
            items={[
              { k: "Monthly billing", v: inr(site.monthly, { compact: true }) },
              { k: "Penalty per empty post", v: site.penalty ? inr(site.penalty) : "None" },
              { k: "Posts this shift", v: site.posts.length },
              { k: "Supervisor", v: `${site.supervisor} · ${site.phone}` },
            ]}
          />
          <Meter value={site.posts.length - vac - countOf(site.posts, "Late")} max={site.posts.length} tone={vac ? "late" : "ok"} />
          <ul className="space-y-1.5">
            {site.posts.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-[8px] border border-d-line px-3 py-2 text-[13px]">
                <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: `var(--d-${statusTone[p.status]})` }} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.spot}</p>
                  <p className="truncate text-[11.5px] text-d-mute">
                    {p.role} · {p.name}
                  </p>
                </div>
                {p.status === "Vacant" ? (
                  <Btn
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      if (store.sendReliever(site.id, p.id)) {
                        toast.success("Reliever on the way", { description: `${p.spot}, ${site.name}` });
                        desk.log(`Reliever sent to ${site.name}, ${p.spot}`, "info");
                      } else toast.error("No relievers left in the pool");
                    }}
                  >
                    Send reliever
                  </Btn>
                ) : p.status === "Late" ? (
                  <Btn size="sm" variant="ghost" onClick={() => { store.markArrived(site.id, p.id); toast.success(`${p.name} in post`); desk.log(`${p.name} arrived at ${site.name}`, "ok"); }}>
                    Mark arrived
                  </Btn>
                ) : (
                  <Pill tone={statusTone[p.status]}>{p.status === "In" ? "In post" : p.status}</Pill>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Sheet>
  );
}

/* ---------------- 02 Attendance ---------------- */

function AttendanceModule({ store }: { store: Store }) {
  const desk = useDesk();
  const [called, setCalled] = React.useState<Set<string>>(new Set());
  type Row = { id: string; site: string; siteId: string; name: string; spot: string; role: Role; status: PostStatus };
  const rows: Row[] = store.sites.flatMap((s) => s.posts.filter((p) => p.status === "Vacant" || p.status === "Late").map((p) => ({ id: p.id, site: s.name, siteId: s.id, name: p.name === "—" ? "Unplanned leave" : p.name, spot: p.spot, role: p.role, status: p.status })));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Posts filled today" value={`${((1 - rows.length / store.sites.reduce((a, s) => a + s.posts.length, 0)) * 100).toFixed(1)}%`} delta="-1.4%" deltaGood={false} hint="A shift, all sites" icon={Fingerprint} trend={[96.8, 96.1, 93.2, 96.4, 95.9, 95.2, 93.8]} />
        <Stat label="Unplanned leave" value={rows.filter((r) => r.status === "Vacant").length} hint="no call, no show" icon={UserX} tone="late" />
        <Stat label="Late punches" value={rows.filter((r) => r.status === "Late").length} hint="grace is 15 min" icon={Clock3} tone="warn" />
        <Stat label="Double duties this month" value="64" delta="+11" deltaGood={false} hint="₹70,400 extra wages" icon={CalendarCheck} />
      </div>
      <Panel title="Attendance by site, last 7 days" sub="Percent of posts filled by own staff. Sundays dip at every society.">
        <HeatGrid
          rows={store.sites.map((s) => s.name)}
          cols={attendanceDays}
          values={attendance}
          format={(v) => `${v}`}
          onCell={(r, c) => toast(`${store.sites[r].name}, ${attendanceDays[c]}`, { description: `${attendance[r][c]}% filled · supervisor ${store.sites[r].supervisor}` })}
        />
      </Panel>
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Absent and late now" sub="Call the person or mark them on leave">
          <DataTable
            rows={rows}
            rowKey={(r) => r.id}
            search={(r) => `${r.site} ${r.name} ${r.spot}`}
            searchPlaceholder="Search site or name"
            filter={{ get: (r) => r.status, options: ["Vacant", "Late"] }}
            columns={[
              { key: "site", label: "Site", render: (r) => <span className="font-medium">{r.site}</span>, sort: (r) => r.site },
              { key: "spot", label: "Post", render: (r) => <span className="text-d-mute">{r.spot}</span> },
              { key: "who", label: "Staff", render: (r) => r.name, wide: true },
              { key: "st", label: "Status", render: (r) => <Pill tone={statusTone[r.status]}>{r.status === "Vacant" ? "Absent" : "Late"}</Pill> },
              {
                key: "act",
                label: "",
                align: "right",
                render: (r) =>
                  r.status === "Late" ? (
                    <Btn size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); store.markArrived(r.siteId, r.id); toast.success(`${r.name} marked arrived`); desk.log(`${r.name} arrived at ${r.site}`, "ok"); }}>
                      Arrived
                    </Btn>
                  ) : called.has(r.id) ? (
                    <Pill tone="info">Called</Pill>
                  ) : (
                    <Btn size="sm" variant="soft" icon={Phone} onClick={(e) => { e.stopPropagation(); setCalled((s) => new Set(s).add(r.id)); toast("Calling via office line", { description: `${r.site}, ${r.spot}` }); desk.log(`Called about empty post at ${r.site}`); }}>
                      Call
                    </Btn>
                  ),
              },
            ]}
          />
        </Panel>
        <Panel title="Absence by weekday" sub="Last 8 weeks, A shift">
          <Bars height={190} format={(v) => `${v}%`} data={[{ label: "Mon", value: 4.1, tone: "accent" }, { label: "Tue", value: 3.6, tone: "accent" }, { label: "Wed", value: 3.4, tone: "accent" }, { label: "Thu", value: 3.9, tone: "accent" }, { label: "Fri", value: 4.4, tone: "accent" }, { label: "Sat", value: 5.2, tone: "warn" }, { label: "Sun", value: 8.7, tone: "late" }]} />
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- 03 Payroll & PF/ESI ---------------- */

function PayrollModule() {
  const desk = useDesk();
  const [items, setItems] = React.useState([
    { id: "c1", label: "Nov wages credited", sub: "486 accounts, ₹67.6 L, on 7 Dec", done: true },
    { id: "c2", label: "UAN for 9 new joiners", sub: "7 have Aadhaar and bank verified", done: false },
    { id: "c3", label: "Mark 3 exits on EPFO", sub: "Rinku, Satish, Phoolwati", done: false },
    { id: "c4", label: "PF ECR upload, ₹11.9 L", sub: "471 members, due on the 15th", done: false },
    { id: "c5", label: "ESI challan, ₹3.6 L", sub: "452 employees, due on the 15th", done: false },
    { id: "c6", label: "UP minimum wage revision applied", sub: "New VDA from 1 Oct, arrears in Nov", done: true },
    { id: "c7", label: "Labour Welfare Fund, half-yearly", sub: "Due 15 Jan", done: false },
  ]);
  const done = items.filter((i) => i.done).length;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Nov wage bill" value="₹67.6 L" delta="+3.2%" deltaGood={false} hint="VDA arrears included" icon={Wallet} trend={[63.1, 63.8, 64.2, 64.9, 65.5, 65.6, 67.6]} />
        <Stat label="PF due" value="₹11.9 L" hint="471 members" icon={Landmark} tone="warn" />
        <Stat label="ESI due" value="₹3.6 L" hint="452 employees" icon={ShieldCheck} tone="warn" />
        <Stat label="Advances outstanding" value="₹1.84 L" hint="38 staff, cut from Dec wages" icon={IndianRupee} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <Panel title="Monthly compliance" sub={`${done} of ${items.length} done`} action={<Pill tone={done === items.length ? "ok" : "warn"} mono>{Math.round((done / items.length) * 100)}%</Pill>}>
          <Checklist
            items={items}
            onToggle={(id) => {
              setItems((cur) => cur.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
              const it = items.find((i) => i.id === id);
              if (it && !it.done) {
                toast.success(it.label, { description: "Marked done" });
                desk.log(`Compliance: ${it.label}`, "ok");
              }
            }}
          />
        </Panel>
        <Panel title="What a guard costs" sub="Per month, Noida, 8-hour shift, 26 days">
          <Donut
            center="₹19.1k"
            sub="cost to us"
            segments={[
              { label: "Wages", value: 14200, tone: "accent" },
              { label: "PF employer 13%", value: 1846, tone: "info" },
              { label: "ESI employer 3.25%", value: 462, tone: "warn" },
              { label: "Bonus & leave", value: 1690, tone: "ok" },
              { label: "Uniform & PVR", value: 900, tone: "neutral" },
            ]}
          />
        </Panel>
      </div>
      <Panel icon={IndianRupee} title="Salary advances waiting on Sanjeev" sub="Recovered from the next two months' wages" action={<Pill tone="warn" mono>4 · ₹38,000</Pill>}>
        <ApprovalQueue
          items={[
            { id: "adv1", title: "Ramesh Yadav · guard, Greenvale", sub: "Daughter's school fees · 6 years with us", amount: inr(12000), meta: "2 months" },
            { id: "adv2", title: "Kamla Devi · housekeeping, Medisphere", sub: "Medical, husband admitted", amount: inr(10000), meta: "2 months" },
            { id: "adv3", title: "Imran Ali · electrician, Orchid", sub: "Bike repair", amount: inr(8000), meta: "1 month" },
            { id: "adv4", title: "Pappu Singh · guard, Kalindi", sub: "Village visit, wedding", amount: inr(8000), meta: "2 months" },
          ]}
          onDecide={(id, d) => d && desk.log(`Advance ${id} ${d}`, d === "approved" ? "ok" : "warn")}
        />
      </Panel>
    </div>
  );
}

/* ---------------- 04 Client billing ---------------- */

function BillingModule({ sites }: { sites: Site[] }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<Invoice | null>(null);
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  const nameOf = (id: string) => sites.find((s) => s.id === id)?.name ?? id;
  const total = invoices.reduce((a, i) => a + i.amount, 0);
  const bucket = (d: number) => (d <= 30 ? "0-30 days" : d <= 60 ? "31-60 days" : d <= 90 ? "61-90 days" : "90+ days");
  const buckets = ["0-30 days", "31-60 days", "61-90 days", "90+ days"].map((label, i) => ({ label, value: invoices.filter((x) => bucket(x.days) === label).reduce((a, x) => a + x.amount, 0), tone: (["ok", "info", "warn", "late"] as const)[i] }));
  const monthlyTotal = sites.reduce((a, s) => a + s.monthly, 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Monthly billing" value={inr(monthlyTotal, { compact: true })} hint="before GST, 10 sites" icon={Building2} trend={[74, 76, 78, 79, 80, 82, monthlyTotal / 1e5]} />
        <Stat label="Outstanding" value={inr(total, { compact: true })} delta="+4%" deltaGood={false} icon={IndianRupee} tone="warn" />
        <Stat label="Over 60 days" value={inr(invoices.filter((i) => i.days > 60).reduce((a, i) => a + i.amount, 0), { compact: true })} hint="Medisphere, Sunrise Greens" icon={AlertTriangle} tone="late" />
        <Stat label="Deductions claimed" value="₹42,000" hint="Medisphere, Sep" icon={Receipt} />
      </div>
      <Panel title="Ageing" sub="From Tally. Every invoice carries the signed attendance sheet.">
        <AgingBar buckets={buckets} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Invoices" sub="Click one to see man-days and send a reminder">
          <DataTable
            rows={invoices}
            rowKey={(i) => i.no}
            search={(i) => `${i.no} ${nameOf(i.siteId)}`}
            searchPlaceholder="Search invoice or site"
            filter={{ get: (i) => bucket(i.days), options: ["0-30 days", "31-60 days", "61-90 days", "90+ days"] }}
            onRow={setOpen}
            bulk={[{ label: "Send reminders", run: (k) => { setSent((s) => new Set([...s, ...k])); toast.success(`${k.length} reminders sent`); desk.log(`${k.length} billing reminders sent`); } }]}
            columns={[
              { key: "no", label: "Invoice", render: (i) => <span className="font-mono text-[12px]">{i.no}</span> },
              { key: "site", label: "Site", render: (i) => <span className="font-medium">{nameOf(i.siteId)}</span>, sort: (i) => nameOf(i.siteId) },
              { key: "m", label: "Month", render: (i) => i.month, wide: true },
              { key: "amt", label: "Amount", align: "right", render: (i) => <span className="tnum font-mono">{inr(i.amount)}</span>, sort: (i) => i.amount },
              { key: "d", label: "Days", align: "right", render: (i) => <span className="tnum font-mono" style={{ color: i.days > 60 ? "var(--d-late)" : undefined }}>{i.days}</span>, sort: (i) => i.days },
              { key: "p", label: "Note", render: (i) => (sent.has(i.no) ? <Pill tone="info">Reminded</Pill> : i.promise ? <Pill tone="ok">{i.promise}</Pill> : i.note ? <Pill tone="late">Disputed</Pill> : <span className="text-d-mute">—</span>) },
            ]}
          />
        </Panel>
        <Panel title="Billing by site" sub="Per month, before GST">
          <HBars format={(v) => inr(v, { compact: true })} data={[...sites].sort((a, b) => b.monthly - a.monthly).map((s) => ({ label: s.name, value: s.monthly, tone: s.penalty >= 1200 ? "warn" : "accent" }))} />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open?.no}
        title={open ? nameOf(open.siteId) : ""}
        sub={open ? `${open.month} services · ${inr(open.amount)} incl. 18% GST · ${open.days} days` : ""}
        footer={
          <>
            <Btn icon={Receipt} onClick={() => toast.success("Attendance sheet attached", { description: `${open?.manDays.toLocaleString("en-IN")} man-days, signed by site` })}>
              Attach attendance
            </Btn>
            <Btn
              variant="solid"
              icon={MessageCircle}
              onClick={() => {
                if (!open) return;
                setSent((s) => new Set(s).add(open.no));
                toast.success("Reminder sent on WhatsApp", { description: nameOf(open.siteId) });
                desk.log(`Reminder sent for ${open.no}, ${inr(open.amount)}`);
                setOpen(null);
              }}
            >
              Send reminder
            </Btn>
          </>
        }
      >
        {open && (
          <div className="space-y-4">
            <KV
              items={[
                { k: "Man-days billed", v: open.manDays.toLocaleString("en-IN") },
                { k: "Taxable value", v: inr(Math.round(open.amount / 1.18)) },
                { k: "GST 18%", v: inr(open.amount - Math.round(open.amount / 1.18)) },
                { k: "Promise", v: open.promise ?? "None" },
              ]}
            />
            {open.note && <p className="rounded-[8px] border border-d-late/40 p-3 text-[13px] text-d-late">{open.note}</p>}
            <div className="rounded-[10px] bg-d-sunk p-4 text-[13px] leading-relaxed">
              Namaste, a reminder from Shramik Facility Services. Invoice {open.no} for {open.month} services at {nameOf(open.siteId)}, {inr(open.amount)}, is {open.days} days old. The signed attendance sheet is attached. Thank you. — Ankit, Accounts
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
