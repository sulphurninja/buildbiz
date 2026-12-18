"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  BadgeCheck,
  Bus,
  CalendarClock,
  FileWarning,
  IndianRupee,
  MapPin,
  MessageCircle,
  Phone,
  Plug,
  School,
  ShieldCheck,
  Timer,
  UserCheck,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars } from "../charts";
import { AgingBar, ApprovalQueue, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Vidya Vahini Transport, Vadodara. Fictional school bus
   operator for 3 schools. Morning run, live roll-call.
   ============================================================ */

type Kid = { name: string; cls: string; parent: string; status: "Waiting" | "Boarded" | "Absent, informed" | "Not at stop" };
type Stop = { name: string; at: number; kids: Kid[] };
type Route = { id: string; bus: string; area: string; school: string; driver: string; attendant: string; progress: number; speed: number; late: number; stops: Stop[] };

const FIRST = ["Aarav", "Diya", "Vihaan", "Kavya", "Reyansh", "Anaya", "Krish", "Myra", "Dhruv", "Ira", "Vivaan", "Saanvi", "Arjun", "Tanvi", "Kabir", "Jiya", "Om", "Pari", "Yash", "Riya", "Neel", "Khushi", "Parth", "Hetvi", "Ved", "Nisha", "Rudra", "Mahi"];
const LAST = ["Shah", "Patel", "Desai", "Mehta", "Parikh", "Joshi", "Trivedi", "Pandya", "Bhatt", "Vyas", "Modi", "Rana", "Solanki", "Chauhan", "Thakkar", "Dave"];

function kids(seed: number, n: number): Kid[] {
  return Array.from({ length: n }, (_, i) => {
    const k = seed * 7 + i * 3;
    const first = FIRST[k % FIRST.length];
    const last = LAST[(k * 5 + seed) % LAST.length];
    return { name: `${first} ${last}`, cls: `${1 + (k % 10)}${"ABCD"[k % 4]}`, parent: `9${(8240000000 + k * 7919).toString().slice(0, 4)} •••${(k * 37) % 90 + 10}`, status: "Waiting" };
  });
}
function route(id: string, bus: string, area: string, school: string, driver: string, attendant: string, progress: number, late: number, stops: [string, number][], special: Record<string, Kid["status"]> = {}): Route {
  let seed = id.charCodeAt(1) * 3;
  const built = stops.map(([name, n], i) => {
    seed += 5;
    const list = kids(seed, n).map((kid, j) => special[`${i}-${j}`] ? { ...kid, status: special[`${i}-${j}`] } : kid);
    return { name, at: (i + 1) / (stops.length + 1), kids: list };
  });
  return { id, bus, area, school, driver, attendant, progress, speed: 0.004 + (id.charCodeAt(1) % 3) * 0.001, late, stops: markPassed(built, progress) };
}
function markPassed(stops: Stop[], progress: number): Stop[] {
  return stops.map((s) => (s.at <= progress ? { ...s, kids: s.kids.map((k) => (k.status === "Waiting" ? { ...k, status: "Boarded" } : k)) } : s));
}

const seedRoutes: Route[] = [
  route("R1", "GJ06 BT 2241", "Alkapuri – Akota", "Shreyas Vidya Mandir", "Ramesh Vasava", "Geeta ben", 0.62, 0, [["Race Course circle", 6], ["Alkapuri, Arunoday Soc.", 7], ["Akota stadium", 5], ["Diwalipura", 6], ["Old Padra Road", 4]], { "1-3": "Absent, informed" }),
  route("R2", "GJ06 BT 2248", "Gotri – Vasna", "Vishwa Bharati International", "Mahesh Rathwa", "Sunita ben", 0.44, 6, [["Gotri, Yash Complex", 8], ["Sevasi", 5], ["Vasna Road", 7], ["Tandalja", 6], ["Akota garden", 5]], { "1-2": "Not at stop", "0-5": "Absent, informed" }),
  route("R3", "GJ06 AZ 7710", "Manjalpur – Makarpura", "Shreyas Vidya Mandir", "Iqbal Pathan", "Rekha ben", 0.86, 0, [["Manjalpur naka", 6], ["Tulsidham", 7], ["Makarpura GIDC gate", 4], ["Maneja", 5], ["Lalbaug", 6]]),
  route("R4", "GJ06 BV 0932", "Karelibaug – Harni", "Navjyot English School", "Dilip Parmar", "Hansa ben", 0.28, 11, [["Harni airport road", 7], ["Sangam char rasta", 6], ["Karelibaug water tank", 8], ["Fatehgunj", 5], ["Sayajigunj", 4]], { "0-4": "Not at stop", "0-1": "Absent, informed" }),
  route("R5", "GJ06 BT 2255", "Waghodia Road", "Vishwa Bharati International", "Suresh Baria", "Kokila ben", 0.53, 0, [["Waghodia crossing", 6], ["Pariwar char rasta", 7], ["Soma talav", 6], ["Kapurai", 5]]),
  route("R6", "GJ06 AZ 7722", "Sama – Chhani", "Navjyot English School", "Kanu Solanki", "Meena ben", 0.71, 3, [["Chhani jakat naka", 6], ["Sama Savli road", 7], ["Abhilasha char rasta", 6], ["Nizampura", 7], ["Fatehgunj", 3]], { "2-0": "Absent, informed" }),
];

const count = (r: Route, s: Kid["status"]) => r.stops.reduce((a, st) => a + st.kids.filter((k) => k.status === s).length, 0);
const total = (r: Route) => r.stops.reduce((a, st) => a + st.kids.length, 0);
const kidTone: Record<Kid["status"], Tone> = { Waiting: "neutral", Boarded: "ok", "Absent, informed": "info", "Not at stop": "late" };

type FeeDue = { parent: string; child: string; school: string; route: string; amount: number; months: number; promise?: string };
const fees: FeeDue[] = [
  { parent: "Nirav Shah", child: "Diya Shah (4B)", school: "Shreyas Vidya Mandir", route: "R1", amount: 7200, months: 3 },
  { parent: "Pooja Desai", child: "Krish Desai (7A)", school: "Vishwa Bharati International", route: "R2", amount: 4800, months: 2, promise: "UPI on salary day" },
  { parent: "Imran Pathan", child: "Ira Pathan (2C)", school: "Shreyas Vidya Mandir", route: "R3", amount: 9600, months: 4 },
  { parent: "Sanjay Parmar", child: "Om Parmar (9D)", school: "Navjyot English School", route: "R4", amount: 2400, months: 1 },
  { parent: "Kinjal Mehta", child: "Saanvi Mehta (5A)", school: "Vishwa Bharati International", route: "R5", amount: 4800, months: 2 },
  { parent: "Rakesh Joshi", child: "Ved Joshi (3B)", school: "Navjyot English School", route: "R6", amount: 2400, months: 1 },
  { parent: "Hemal Trivedi", child: "Tanvi Trivedi (8C)", school: "Shreyas Vidya Mandir", route: "R1", amount: 12000, months: 5, promise: "Cheque Monday" },
  { parent: "Alpesh Rana", child: "Yash Rana (6A)", school: "Navjyot English School", route: "R6", amount: 4800, months: 2 },
];

type Paper = { bus: string; doc: string; expires: string; days: number };
const papers: Paper[] = [
  { bus: "GJ06 BV 0932", doc: "Fitness certificate", expires: "26 Dec", days: 8 },
  { bus: "GJ06 BT 2248", doc: "PUC", expires: "22 Dec", days: 4 },
  { bus: "GJ06 AZ 7710", doc: "Insurance", expires: "14 Jan", days: 27 },
  { bus: "GJ06 BT 2241", doc: "Speed governor calibration", expires: "2 Jan", days: 15 },
  { bus: "GJ06 AZ 7722", doc: "School bus permit", expires: "31 Mar", days: 103 },
  { bus: "GJ06 BT 2255", doc: "Fire extinguisher refill", expires: "19 Dec", days: 1 },
  { bus: "All buses", doc: "Driver police verification (2 new)", expires: "Pending", days: 0 },
];

const team: TeamMember[] = [
  { name: "Bhavesh Desai", role: "Owner", status: "Busy", load: 84, focus: "R4 running 11 min late; fitness test on 26 Dec", tasks: [{ title: "Call Navjyot principal about R4", due: "8:00" }, { title: "RTO fitness slot for BV 0932", due: "12:00" }], week: [1, 1, 1, 1, 1, 1], since: "2007" },
  { name: "Nayna Patel", role: "Route coordinator", status: "On floor", load: 90, focus: "Live roll-call, parent calls", tasks: [{ title: "Find Krish on R2 Sevasi", due: "now" }, { title: "Afternoon route changes", due: "11:00" }], week: [1, 1, 1, 1, 1, 1], since: "2015" },
  { name: "Ramesh Vasava", role: "Driver, R1", status: "In field", load: 70, focus: "Morning run", tasks: [{ title: "Tyre pressure check", due: "after run" }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Dilip Parmar", role: "Driver, R4", status: "In field", load: 78, focus: "Traffic at Sangam char rasta", tasks: [{ title: "Fitness test prep", due: "Mon" }], week: [1, 1, 1, 1, 0, 1], since: "2016" },
  { name: "Geeta ben Rathod", role: "Lady attendant, R1", status: "In field", load: 66, focus: "Roll-call on the tablet", tasks: [{ title: "Medicine for Pari (5B) at noon", due: "12:00" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Jayesh Thakkar", role: "Fees and accounts", status: "On floor", load: 58, focus: "December transport fees", tasks: [{ title: "Fee reminders, 8 parents", due: "4:00" }], week: [1, 1, 1, 1, 1, 0], since: "2019" },
];

const agents: WorkforceAgent[] = [
  { name: "Roll-call Keeper", role: "Matches attendant check-ins to the route list stop by stop", icon: UserCheck, status: "Needs you", runsToday: 64, hoursSaved: 3.5, accuracy: 98, last: "just now", skills: ["Attendant app", "GPS stops", "Absence notes"], schedule: "Every stop, both runs", inbox: [{ title: "2 children not at stop", detail: "R2 Sevasi and R4 Harni airport road. No absence note from either parent. Calls placed." }], log: ["R3: all 28 boarded", "R1: Mahi absent, parent informed", "R6 reached Nizampura"] },
  { name: "Parent Notifier", role: "Sends boarding, drop and delay messages to parents", icon: MessageCircle, status: "Running", runsToday: 312, hoursSaved: 6, accuracy: 99, last: "just now", skills: ["WhatsApp", "Gujarati, Hindi, English"], schedule: "On boarding, drop and delay", log: ["R4 parents told: 11 min late", "148 boarding messages sent", "Afternoon delay template ready"] },
  { name: "Papers Clerk", role: "Tracks fitness, permits, PUC and insurance", icon: ShieldCheck, status: "Needs you", runsToday: 1, hoursSaved: 2, accuracy: 100, last: "7 AM", skills: ["RTO dates", "Insurers"], schedule: "Daily 7 AM", inbox: [{ title: "Fire extinguisher on BT 2255 expires tomorrow", detail: "Refill vendor can come at 1 PM while the bus is parked at school." }], log: ["BV 0932 fitness test due 26 Dec", "PUC for BT 2248 booked Saturday"] },
  { name: "Fee Collector", role: "Sends UPI links and polite fee reminders", icon: IndianRupee, status: "Running", runsToday: 3, hoursSaved: 3, accuracy: 94, last: "1 h ago", skills: ["UPI links", "School ledger"], schedule: "5th and 15th, and on request", log: ["14 parents paid after the 15th reminder", "Hemal Trivedi promised cheque Monday"] },
];

const integrations: Integration[] = [
  { name: "Bus GPS", category: "Fleet", status: "Connected", detail: "Live position of 6 buses, stop arrivals.", synced: "live", records: "6 buses", mark: "GPS", color: "#1e3a8a" },
  { name: "Attendant app", category: "Fleet", status: "Connected", detail: "Roll-call taps at every stop.", synced: "live", records: "6 tablets", mark: "AT", color: "#ca8a04" },
  { name: "WhatsApp Business", category: "Parents", status: "Connected", detail: "Boarding, drop and delay messages.", synced: "just now", records: "1,040 parents", mark: "W", color: "#1f9d55" },
  { name: "School ERPs", category: "Schools", status: "Syncing", detail: "Student lists and holidays from 3 schools.", synced: "6:30 AM", records: "312 students", mark: "S", color: "#0e7490" },
  { name: "UPI collections", category: "Fees", status: "Connected", detail: "Fee links and auto-matching to children.", synced: "10 min ago", records: "₹4.6 L this month", mark: "U", color: "#2563eb" },
  { name: "Parivahan", category: "Compliance", status: "Available", detail: "Fitness and permit dates straight from RTO.", synced: "—", records: "—", mark: "P", color: "#c2362b" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "school-transport",
  company: "Vidya Vahini Transport",
  brand: "Vidya Vahini",
  city: "Vadodara",
  state: "GJ",
  icon: Bus,
  tagline: "6 buses · 3 schools · 170 children on the morning run · 14 staff",
  owner: { name: "Bhavesh Desai", first: "Bhavesh", initials: "BD", role: "Owner" },
  theme: {
    variant: "atelier",
    paper: "#fbf8ec",
    panel: "#ffffff",
    sunk: "#f3eedb",
    ink: "#172041",
    mute: "#636a85",
    line: "#e8e2cc",
    accent: "#1e3a8a",
    accentInk: "#ffffff",
    soft: "#e6ebf8",
    ok: "#15803d",
    warn: "#b7791f",
    late: "#c2362b",
    info: "#0e7490",
    heading: "display",
  },
  brief: "Two children are not at their stops with no note from home. R4 is 11 minutes late at Sangam. The fire extinguisher on BT 2255 expires tomorrow and BV 0932's fitness test is on 26 Dec.",
  agenda: [
    { at: 6.75, title: "Morning run", detail: "6 buses, 170 children", count: 170, tone: "accent", module: "rollcall" },
    { at: 8, title: "School gates close", detail: "R4 running 11 min late", tone: "late", module: "rollcall" },
    { at: 11, title: "Afternoon route changes", detail: "3 parent requests", count: 3, tone: "info", module: "parents" },
    { at: 13, title: "Fire extinguisher refill", detail: "BT 2255 at school", tone: "warn", module: "papers" },
    { at: 13.5, title: "Afternoon run", detail: "Drop roll-call", tone: "accent", module: "rollcall" },
    { at: 16, title: "Fee reminders", detail: "8 parents, ₹48,000", count: 8, tone: "neutral", module: "fees" },
  ],
  activity: [
    { time: "7:42 AM", text: "R4 delay message sent to 30 parents: 11 minutes late", tone: "warn" },
    { time: "7:38 AM", text: "Roll-call: child not at stop on R2, Sevasi; parent being called", tone: "late" },
    { time: "7:31 AM", text: "R3 reached Lalbaug; all boarded so far", tone: "ok" },
    { time: "7:20 AM", text: "Mahi absent on R1, mother messaged at 6:50", tone: "info" },
    { time: "6:45 AM", text: "All 6 buses out; breath tests clear for all drivers", tone: "ok" },
  ],
  asks: [
    { q: "Who hasn't boarded this morning?", a: "2 children are not at their stops and 4 are absent with a note.\n\n• R2, Sevasi: not at stop, no note. Nayna is calling the mother; the bus waits 2 more minutes, then moves.\n• R4, Harni airport road: not at stop, no note. Parent's phone rang out; message sent.\n\nAbsent with a note: 1 on R1, 2 on R2 and R4 (fever, family function), 1 on R6. The rest of the 170 are boarded or on the way.", sources: ["Attendant app", "Bus GPS", "Parent messages"] },
    { q: "Why is R4 late?", a: "Traffic at Sangam char rasta because of the flyover work: 11 minutes behind. Parents on the route were told at 7:42. At this pace R4 reaches Navjyot at about 8:06, after the 8:00 gate. The principal's office has been told; children will be let in at the side gate.", sources: ["Bus GPS", "Parent Notifier"] },
    { q: "Which papers are about to expire?", a: "• BT 2255 fire extinguisher: tomorrow. Refill vendor at 1 PM while parked at school.\n• BT 2248 PUC: 4 days. Booked for Saturday.\n• BV 0932 fitness certificate: 8 days. RTO test on 26 Dec; this bus runs R4.\n• BT 2241 speed governor calibration: 15 days.\n• 2 new drivers' police verification still pending; they drive only with a senior on board.", sources: ["Papers", "RTO dates"] },
    { q: "How much transport fee is pending?", a: "₹48,000 from 8 parents. The oldest: Hemal Trivedi ₹12,000 (5 months, cheque promised Monday) and Imran Pathan ₹9,600 (4 months). December fees go out on the 5th; 86% of parents pay by UPI within 10 days.", sources: ["Fee ledger", "UPI collections"] },
  ],
  run: {
    label: "Runs at every stop on both runs. You can also run it now.",
    title: "Morning run check",
    steps: [
      { text: "Read GPS for 6 buses against the timetable", result: "R4 11 min late, R2 6 min late" },
      { text: "Match attendant roll-call to the route lists", result: "2 not at stop, 4 absent with a note" },
      { text: "Call or message parents of missing children", result: "1 call answered, 1 rang out" },
      { text: "Tell schools about late buses", result: "Navjyot side gate open for R4" },
      { text: "Check papers due this week", result: "Extinguisher tomorrow, PUC in 4 days" },
    ],
    outcome: "R2 moves on after 2 minutes once the mother confirms; R4 children enter by Navjyot's side gate. Book the extinguisher refill for 1 PM and confirm the 26 Dec fitness slot for BV 0932.",
    actions: ["Move R2 on", "Tell Navjyot about R4", "Book extinguisher refill", "Confirm fitness test slot"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

function useLiveRoutes() {
  const [routes, setRoutes] = React.useState(seedRoutes);
  React.useEffect(() => {
    const id = window.setInterval(() => {
      setRoutes((cur) =>
        cur.map((r) => {
          if (r.progress >= 1) return r;
          const progress = Math.min(1, r.progress + r.speed);
          return { ...r, progress, stops: markPassed(r.stops, progress) };
        }),
      );
    }, 2000);
    return () => window.clearInterval(id);
  }, []);
  return [routes, setRoutes] as const;
}

export default function SchoolTransportDesk() {
  const [routes, setRoutes] = useLiveRoutes();
  const missing = routes.reduce((a, r) => a + count(r, "Not at stop"), 0);

  const modules: DeskModule[] = [
    {
      id: "rollcall",
      label: "Route roll-call",
      count: missing,
      title: "Route roll-call",
      blurb: "Every bus on its route, stop by stop, with who boarded, who's absent and who's missing",
      icon: UserCheck,
      notes: ["Each line is a route; the bus moves live from GPS. Dots are stops, filled once the bus has passed.", "Red at a stop means a child was not there and no note came from home.", "Click a bus for the full roll-call and to call a parent, mark a child boarded or warn the route of a delay."],
      render: () => <RollCall routes={routes} setRoutes={setRoutes} />,
    },
    { id: "parents", label: "Parent requests", count: 3, title: "Parent requests", blurb: "Stop changes, absences and complaints from parents, with replies ready", icon: MessageCircle, render: () => <ParentsTab /> },
    { id: "fees", label: "Fees", count: fees.length, title: "Transport fees", blurb: "Who owes for which child, how many months, and reminders by UPI link", icon: IndianRupee, render: () => <FeesTab /> },
    { id: "papers", label: "Bus papers", count: papers.filter((p) => p.days <= 10).length, title: "Fitness, permits and papers", blurb: "Every bus's RTO, insurance and safety papers with days left", icon: ShieldCheck, render: () => <PapersTab /> },
    { id: "team", label: "People", title: "People", blurb: "Drivers, lady attendants, coordinator and accounts", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents on roll-call, parent messages, papers and fees", icon: Timer, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "GPS, attendant tablets, WhatsApp, school lists and UPI", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ============================================================
   Signature: route roll-call
   ============================================================ */

function RollCall({ routes, setRoutes }: { routes: Route[]; setRoutes: React.Dispatch<React.SetStateAction<Route[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [school, setSchool] = React.useState("All");
  const r = routes.find((x) => x.id === open) ?? null;
  const shown = routes.filter((x) => school === "All" || x.school === school);
  const all = routes.reduce((a, x) => a + total(x), 0);
  const boarded = routes.reduce((a, x) => a + count(x, "Boarded"), 0);

  function setKid(routeId: string, stop: string, idx: number, kidName: string, status: Kid["status"]) {
    setRoutes((cur) => cur.map((x) => (x.id === routeId ? { ...x, stops: x.stops.map((s) => (s.name === stop ? { ...s, kids: s.kids.map((k, j) => (j === idx ? { ...k, status } : k)) } : s)) } : x)));
    toast.success(`${kidName}: ${status.toLowerCase()}`, { description: "Parent notified on WhatsApp" });
    desk.log(`${kidName} marked ${status.toLowerCase()}`, status === "Boarded" ? "ok" : "info");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Boarded" value={`${boarded} / ${all}`} hint="morning run" icon={UserCheck} tone="ok" trend={[0, 30, 62, 88, 104, boarded]} />
        <Stat label="Not at stop" value={routes.reduce((a, x) => a + count(x, "Not at stop"), 0)} hint="no note from home" icon={AlertTriangle} tone="late" />
        <Stat label="Absent with a note" value={routes.reduce((a, x) => a + count(x, "Absent, informed"), 0)} icon={MessageCircle} tone="info" />
        <Stat label="Buses late" value={routes.filter((x) => x.late > 5).length} hint="R4 11 min, R2 6 min" icon={Timer} tone="warn" />
      </div>
      <Panel live title="Morning run" sub="Buses move live from GPS. Filled dots are stops already passed." action={<Segmented size="sm" options={["All", "Shreyas Vidya Mandir", "Vishwa Bharati International", "Navjyot English School"]} value={school} onChange={setSchool} />}>
        <div className="space-y-2">
          {shown.map((x, i) => {
            const miss = count(x, "Not at stop");
            const done = x.progress >= 1;
            return (
              <button key={x.id} type="button" onClick={() => setOpen(x.id)} className="desk-rise block w-full rounded-[14px] border border-d-line bg-d-panel px-4 pb-3 pt-3 text-left transition-colors hover:bg-d-sunk/60" style={{ animationDelay: `${i * 60}ms` }}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="flex items-center gap-2 text-[14px] font-semibold">
                    <span className="rounded-[6px] bg-[#facc15] px-1.5 py-0.5 font-mono text-[11.5px] text-[#1e293b]">{x.id}</span>
                    {x.area}
                    <span className="text-[12px] font-normal text-d-mute">→ {x.school}</span>
                  </p>
                  <span className="flex items-center gap-2 text-[12px]">
                    <span className="tnum font-mono">{count(x, "Boarded")}/{total(x)} on board</span>
                    {miss > 0 && <Pill tone="late">{miss} not at stop</Pill>}
                    {x.late > 5 ? <Pill tone="warn">{x.late} min late</Pill> : done ? <Pill tone="ok">At school</Pill> : <Pill tone="ok">On time</Pill>}
                  </span>
                </div>
                <div className="relative mx-3 mt-5 h-8">
                  <span className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-d-sunk" />
                  <span className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-d-accent transition-[width] duration-1000" style={{ width: `${x.progress * 100}%` }} />
                  {x.stops.map((s) => {
                    const passed = s.at <= x.progress;
                    const red = s.kids.some((k) => k.status === "Not at stop");
                    return (
                      <span key={s.name} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${s.at * 100}%` }} title={`${s.name} · ${s.kids.length} children`}>
                        <span className={`block h-3.5 w-3.5 rounded-full border-2 ${red ? "border-d-late bg-d-late" : passed ? "border-d-accent bg-d-accent" : "border-d-line bg-d-panel"}`} />
                        <span className="absolute left-1/2 top-4 hidden -translate-x-1/2 whitespace-nowrap text-[10.5px] text-d-mute md:block">{s.name.split(",")[0]}</span>
                      </span>
                    );
                  })}
                  <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2">
                    <School className="h-4 w-4 text-d-mute" />
                  </span>
                  <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-1000" style={{ left: `${x.progress * 100}%` }}>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#facc15] text-[#1e293b] shadow-[0_4px_12px_-4px_rgba(0,0,0,0.4)]">
                      <Bus className="h-4 w-4" />
                    </span>
                  </span>
                </div>
                <p className="mt-3 text-[11.5px] text-d-mute">
                  {x.bus} · {x.driver} · attendant {x.attendant}
                </p>
              </button>
            );
          })}
        </div>
      </Panel>

      <Sheet
        open={!!r}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={r ? `${r.id} · ${r.bus}` : ""}
        title={r?.area ?? ""}
        sub={r ? `${r.school} · driver ${r.driver} · attendant ${r.attendant}` : ""}
        width={540}
        footer={
          r && (
            <>
              <Btn icon={Phone} onClick={() => { toast.success(`Calling ${r.driver}`); desk.log(`Called ${r.driver} on ${r.id}`); }}>
                Call driver
              </Btn>
              <Btn
                variant="solid"
                icon={MessageCircle}
                onClick={() => {
                  setRoutes((cur) => cur.map((x) => (x.id === r.id ? { ...x, late: x.late + 5 } : x)));
                  toast.success(`Delay message sent to ${total(r)} parents`, { description: "Gujarati and English" });
                  desk.log(`${r.id} parents told: running late`, "warn");
                }}
              >
                Send delay alert
              </Btn>
            </>
          )
        }
      >
        {r && (
          <div className="space-y-5">
            <KV items={[{ k: "On board", v: `${count(r, "Boarded")} of ${total(r)}` }, { k: "Running", v: r.late ? `${r.late} min late` : "On time" }, { k: "Route done", v: `${Math.round(r.progress * 100)}%` }, { k: "Not at stop", v: count(r, "Not at stop") }]} />
            <Meter value={r.progress * 100} tone={r.late > 5 ? "warn" : "ok"} height={8} />
            {r.stops.map((s) => (
              <div key={s.name}>
                <p className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-semibold">
                  <MapPin className="h-3.5 w-3.5 text-d-accent" /> {s.name}
                  <span className="font-normal text-d-mute">· {s.kids.length}</span>
                </p>
                <ul className="divide-y divide-d-line rounded-[12px] border border-d-line">
                  {s.kids.map((k, j) => (
                    <li key={`${k.name}-${j}`} className="flex flex-wrap items-center gap-2 px-3 py-1.5 text-[12.5px]">
                      <span className="min-w-0 flex-1 truncate">
                        {k.name} <span className="text-d-mute">· {k.cls}</span>
                      </span>
                      <Pill tone={kidTone[k.status]}>{k.status}</Pill>
                      {k.status === "Not at stop" && (
                        <>
                          <Btn size="sm" icon={Phone} onClick={() => { toast.success(`Calling parent of ${k.name}`, { description: k.parent }); desk.log(`Called parent of ${k.name}`); }}>
                            Parent
                          </Btn>
                          <Btn size="sm" variant="soft" onClick={() => setKid(r.id, s.name, j, k.name, "Absent, informed")}>
                            Absent
                          </Btn>
                        </>
                      )}
                      {(k.status === "Not at stop" || k.status === "Waiting") && (
                        <Btn size="sm" variant="solid" icon={BadgeCheck} onClick={() => setKid(r.id, s.name, j, k.name, "Boarded")}>
                          Boarded
                        </Btn>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ============================================================
   Parent requests
   ============================================================ */

function ParentsTab() {
  const desk = useDesk();
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Messages today" value="41" hint="34 answered by Parent Notifier" icon={MessageCircle} />
        <Stat label="Need a decision" value="3" icon={CalendarClock} tone="warn" />
        <Stat label="Average reply" value="4 min" delta="-11 min" deltaGood icon={Timer} tone="ok" />
        <Stat label="Complaints, 30 days" value="2" hint="both closed" icon={AlertTriangle} />
      </div>
      <Panel title="Requests waiting for you" sub="Replies are drafted; approve to send">
        <ApprovalQueue
          items={[
            { id: "p1", title: "Change pickup stop: Riya Bhatt (6B), R1", sub: "Moving from Race Course to Akota stadium from Monday. Fits: 1 seat free on R1.", meta: "Stop change", tone: "info" },
            { id: "p2", title: "Drop at grandmother's: Kabir Modi (3A), R6", sub: "Friday afternoon only, Nizampura instead of Sama. Needs a signed note.", meta: "One-day", tone: "warn" },
            { id: "p3", title: "Complaint: bus too full on R2 afternoon", sub: "R2 carries 31 against 32 seats. Suggest moving 3 Tandalja children to R5.", meta: "Complaint", tone: "late" },
          ]}
          approveLabel="Send reply"
          onDecide={(id, d) => d && desk.log(`Parent request ${id}: ${d === "approved" ? "reply sent" : "on hold"}`)}
        />
      </Panel>
      <Panel title="Messages by hour" sub="Most come between 6:30 and 7:30 AM">
        <Bars height={150} data={["6", "7", "8", "9", "12", "1", "2", "3", "8 PM"].map((h, i) => ({ label: h, value: [9, 14, 4, 2, 1, 3, 5, 2, 1][i], tone: (i === 1 ? "accent" : "info") as Tone }))} />
      </Panel>
    </div>
  );
}

/* ============================================================
   Fees
   ============================================================ */

function FeesTab() {
  const desk = useDesk();
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  const [open, setOpen] = React.useState<FeeDue | null>(null);
  const due = fees.reduce((a, f) => a + f.amount, 0);
  const buckets = [
    { label: "1 month", value: fees.filter((f) => f.months === 1).reduce((a, f) => a + f.amount, 0), tone: "ok" as Tone },
    { label: "2 months", value: fees.filter((f) => f.months === 2).reduce((a, f) => a + f.amount, 0), tone: "info" as Tone },
    { label: "3–4 months", value: fees.filter((f) => f.months >= 3 && f.months <= 4).reduce((a, f) => a + f.amount, 0), tone: "warn" as Tone },
    { label: "5+ months", value: fees.filter((f) => f.months >= 5).reduce((a, f) => a + f.amount, 0), tone: "late" as Tone },
  ];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Pending" value={inr(due)} hint={`${fees.length} parents`} icon={IndianRupee} tone="warn" />
        <Stat label="Collected this month" value="₹4.6 L" delta="+4%" hint="86% by UPI" icon={BadgeCheck} tone="ok" />
        <Stat label="Monthly fee" value="₹2,400" hint="per child, within 8 km" icon={Bus} />
        <Stat label="3+ months pending" value={fees.filter((f) => f.months >= 3).length} icon={AlertTriangle} tone="late" />
      </div>
      <Panel title="Ageing" sub="By months pending">
        <AgingBar buckets={buckets} format={(v) => inr(v)} />
      </Panel>
      <Panel title="Parents with fees pending" sub="Click for the reminder; select rows to send UPI links in one go">
        <DataTable
          rows={fees}
          rowKey={(f) => f.parent}
          search={(f) => `${f.parent} ${f.child} ${f.school}`}
          searchPlaceholder="Search parent or child"
          filter={{ get: (f) => f.school, options: ["Shreyas Vidya Mandir", "Vishwa Bharati International", "Navjyot English School"] }}
          onRow={setOpen}
          bulk={[{ label: "Send UPI links", run: (keys) => { setSent((s) => new Set([...s, ...keys])); toast.success(`${keys.length} UPI links sent`); desk.log(`${keys.length} fee links sent`); } }]}
          columns={[
            { key: "p", label: "Parent", render: (f) => <span className="font-medium">{f.parent}</span>, sort: (f) => f.parent },
            { key: "c", label: "Child", render: (f) => f.child },
            { key: "r", label: "Route", render: (f) => <span className="font-mono text-[12px]">{f.route}</span>, wide: true },
            { key: "a", label: "Amount", align: "right", render: (f) => <span className="tnum font-mono">{inr(f.amount)}</span>, sort: (f) => f.amount },
            { key: "m", label: "Months", align: "right", render: (f) => <span className="tnum font-mono" style={{ color: f.months >= 3 ? "var(--d-late)" : undefined }}>{f.months}</span>, sort: (f) => f.months },
            { key: "s", label: "Status", render: (f) => (sent.has(f.parent) ? <Pill tone="info">Link sent</Pill> : f.promise ? <Pill tone="ok">{f.promise}</Pill> : <span className="text-d-mute">—</span>) },
          ]}
        />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.school} · ${open.route}` : ""}
        title={open?.parent ?? ""}
        sub={open ? `${open.child} · ${inr(open.amount)} for ${open.months} month${open.months > 1 ? "s" : ""}` : ""}
        footer={
          open && (
            <Btn variant="solid" icon={MessageCircle} onClick={() => { setSent((s) => new Set(s).add(open.parent)); toast.success("Reminder sent with UPI link", { description: open.parent }); desk.log(`Fee reminder sent to ${open.parent}`); setOpen(null); }}>
              Send on WhatsApp
            </Btn>
          )
        }
      >
        {open && (
          <div className="rounded-[14px] bg-[#e7f6e9] p-4 text-[13.5px] leading-relaxed text-[#1d3b22]">
            Namaste {open.parent.split(" ")[0]}bhai/ben, {open.child.split(" (")[0]}&apos;s school bus fee of {inr(open.amount)} for {open.months} month{open.months > 1 ? "s" : ""} is pending. You can pay on this UPI link in one tap. Thank you for travelling with Vidya Vahini. — Jayesh, Accounts
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ============================================================
   Papers
   ============================================================ */

function PapersTab() {
  const desk = useDesk();
  const [done, setDone] = React.useState<Set<string>>(new Set());
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Due in 10 days" value={papers.filter((p) => p.days <= 10 && !done.has(p.doc + p.bus)).length} icon={FileWarning} tone="late" />
        <Stat label="CCTV working" value="6 / 6" hint="footage kept 30 days" icon={ShieldCheck} tone="ok" />
        <Stat label="Speed governors" value="6 / 6" hint="limit 40 km/h" icon={Bus} tone="ok" />
        <Stat label="Lady attendant on every bus" value="Yes" hint="6 of 6 this morning" icon={UserCheck} tone="ok" />
      </div>
      <Panel title="Papers by days left" sub="Click Renew once the paper is booked or done">
        <ul className="divide-y divide-d-line">
          {[...papers].sort((a, b) => a.days - b.days).map((p) => {
            const key = p.doc + p.bus;
            const tone: Tone = done.has(key) ? "ok" : p.days <= 7 ? "late" : p.days <= 30 ? "warn" : "ok";
            return (
              <li key={key} className="flex flex-wrap items-center gap-4 py-3">
                <div className="min-w-[200px] flex-1">
                  <p className="text-[13.5px] font-medium">{p.doc}</p>
                  <p className="font-mono text-[11.5px] text-d-mute">{p.bus}</p>
                </div>
                <div className="w-40">
                  <Meter value={done.has(key) ? 365 : Math.max(0, p.days)} max={120} tone={tone} />
                  <p className="mt-1 text-[11.5px] text-d-mute">{done.has(key) ? "Renewed" : p.days === 0 ? p.expires : `${p.expires} · ${p.days} days`}</p>
                </div>
                {done.has(key) ? (
                  <Pill tone="ok">Done</Pill>
                ) : (
                  <Btn size="sm" variant={p.days <= 7 ? "solid" : "outline"} icon={CalendarClock} onClick={() => { setDone((s) => new Set(s).add(key)); toast.success(`${p.doc} booked`, { description: p.bus }); desk.log(`${p.doc} renewed for ${p.bus}`, "ok"); }}>
                    Renew
                  </Btn>
                )}
              </li>
            );
          })}
        </ul>
      </Panel>
    </div>
  );
}
