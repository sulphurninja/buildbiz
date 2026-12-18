"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCheck,
  Coins,
  Gift,
  IndianRupee,
  KeyRound,
  Lock,
  MessageCircle,
  Plug,
  Send,
  Truck,
  Users,
  Weight,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, HBars } from "../charts";
import { AgingBar, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Aligarh Secure Locks, Aligarh. Fictional brass lock maker.
   ============================================================ */

const STAGES = ["Casting", "Fettling", "Machining", "Key cutting", "Plating", "Assembly", "Test & pack"] as const;
type Stage = (typeof STAGES)[number];
const OUTSIDE: Stage[] = ["Key cutting", "Plating"];

type Lot = {
  id: string;
  model: string;
  pcs: number;
  stage: Stage;
  brassKg: number;
  finish: "Nickel" | "Antique brass" | "Black matt" | "Chrome";
  daysAt: number;
  worker?: string;
  order?: string;
  rejects: number;
};

const seedLots: Lot[] = [
  { id: "L-4401", model: "Sher 65 mm padlock, 7-lever", pcs: 2400, stage: "Casting", brassKg: 312, finish: "Antique brass", daysAt: 1, order: "Gupta Lock House", rejects: 0 },
  { id: "L-4398", model: "Raja 50 mm padlock", pcs: 3600, stage: "Fettling", brassKg: 288, finish: "Nickel", daysAt: 2, order: "Stock", rejects: 46 },
  { id: "L-4392", model: "Mortise set, 4-lever", pcs: 900, stage: "Machining", brassKg: 405, finish: "Antique brass", daysAt: 2, order: "New Bombay Hardware", rejects: 12 },
  { id: "L-4390", model: "Sher 65 mm padlock, 7-lever", pcs: 3000, stage: "Machining", brassKg: 390, finish: "Nickel", daysAt: 3, order: "Sharma Hardware", rejects: 38 },
  { id: "L-4386", model: "Shutter lock 80 mm", pcs: 1200, stage: "Key cutting", brassKg: 264, finish: "Black matt", daysAt: 2, worker: "Nadeem Key Works", order: "Patna Lock Centre", rejects: 0 },
  { id: "L-4381", model: "Cupboard lock 25 mm", pcs: 6000, stage: "Plating", brassKg: 180, finish: "Nickel", daysAt: 6, worker: "Ansari Electroplaters", order: "Kanpur Hardware Mart", rejects: 0 },
  { id: "L-4379", model: "Raja 50 mm padlock", pcs: 4200, stage: "Plating", brassKg: 336, finish: "Antique brass", daysAt: 3, worker: "Kohinoor Plating Works", order: "Shree Balaji Traders", rejects: 0 },
  { id: "L-4375", model: "Mortise set, 4-lever", pcs: 700, stage: "Assembly", brassKg: 315, finish: "Chrome", daysAt: 1, order: "Gupta Lock House", rejects: 9 },
  { id: "L-4372", model: "Tower bolt 8 inch", pcs: 5000, stage: "Assembly", brassKg: 250, finish: "Antique brass", daysAt: 2, order: "Stock", rejects: 21 },
  { id: "L-4368", model: "Sher 65 mm padlock, 7-lever", pcs: 2600, stage: "Test & pack", brassKg: 338, finish: "Nickel", daysAt: 1, order: "Sharma Hardware", rejects: 31 },
];

type Worker = { name: string; work: string; issued: number; back: number; brassOut: number; brassBack: number; days: number; rate: number; phone: string };
const seedWorkers: Worker[] = [
  { name: "Ansari Electroplaters", work: "Nickel plating", issued: 6000, back: 0, brassOut: 180, brassBack: 0, days: 6, rate: 1.8, phone: "Upar Kot" },
  { name: "Kohinoor Plating Works", work: "Antique & chrome plating", issued: 4200, back: 0, brassOut: 336, brassBack: 0, days: 3, rate: 2.4, phone: "Sarai Sultani" },
  { name: "Nadeem Key Works", work: "Key cutting & lever fitting", issued: 1200, back: 0, brassOut: 264, brassBack: 0, days: 2, rate: 3.5, phone: "Jamalpur" },
  { name: "Rafiq Polishers", work: "Buffing", issued: 3800, back: 3720, brassOut: 494, brassBack: 486.5, days: 0, rate: 0.9, phone: "Phool Chauraha" },
  { name: "Shabana home unit", work: "Spring & lever assembly", issued: 2500, back: 2380, brassOut: 0, brassBack: 0, days: 4, rate: 0.6, phone: "Sasni Gate" },
];

type Dealer = { name: string; city: string; sold: number; slab: number; reward: string; nextSlab: number; nextReward: string; dues: number; days: number };
const dealers: Dealer[] = [
  { name: "Gupta Lock House", city: "Delhi, Chawri Bazar", sold: 1140000, slab: 1000000, reward: "3% credit note", nextSlab: 1500000, nextReward: "4% + Goa trip for 2", dues: 820000, days: 38 },
  { name: "Sharma Hardware", city: "Jaipur", sold: 860000, slab: 500000, reward: "2% credit note", nextSlab: 1000000, nextReward: "3% credit note", dues: 610000, days: 44 },
  { name: "New Bombay Hardware", city: "Indore", sold: 470000, slab: 0, reward: "—", nextSlab: 500000, nextReward: "2% credit note", dues: 380000, days: 29 },
  { name: "Patna Lock Centre", city: "Patna", sold: 690000, slab: 500000, reward: "2% credit note", nextSlab: 1000000, nextReward: "3% credit note", dues: 940000, days: 92 },
  { name: "Kanpur Hardware Mart", city: "Kanpur", sold: 520000, slab: 500000, reward: "2% credit note", nextSlab: 1000000, nextReward: "3% credit note", dues: 470000, days: 61 },
  { name: "Shree Balaji Traders", city: "Lucknow", sold: 310000, slab: 0, reward: "—", nextSlab: 500000, nextReward: "2% credit note", dues: 640000, days: 73 },
];

const team: TeamMember[] = [
  { name: "Rakesh Varshney", role: "Owner", status: "Busy", load: 90, focus: "Plating delay at Ansari and Patna's ₹9.4 L", tasks: [{ title: "Call Ansari on L-4381", due: "10:30" }, { title: "Brass ingot booking", due: "12:00" }, { title: "Patna dues call", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "1996" },
  { name: "Anuj Varshney", role: "Sales & dealers", status: "In field", load: 78, focus: "Diwali scheme slabs with 6 dealers", tasks: [{ title: "New Bombay slab push", due: "1:00" }, { title: "Scheme statements on WhatsApp", due: "5:00" }], week: [1, 1, 1, 1, 0, 1], since: "2016" },
  { name: "Salim Qureshi", role: "Foundry master", status: "On floor", load: 86, focus: "L-4401 casting, furnace 2 lining", tasks: [{ title: "Melt for L-4401", due: "11:00", done: true }, { title: "Furnace lining check", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2001" },
  { name: "Pramod Kumar", role: "Machine shop in-charge", status: "On floor", load: 82, focus: "Two Sher lots on the lathes", tasks: [{ title: "Lever slot gauge check", due: "12:00" }], week: [1, 1, 1, 1, 1, 1], since: "2010" },
  { name: "Farhan Ali", role: "Job-worker issues & gate passes", status: "In field", load: 70, focus: "Collecting from Rafiq, chasing Ansari", tasks: [{ title: "Gate pass for L-4386", due: "done", done: true }, { title: "Weigh back Rafiq lot", due: "2:00" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Neha Agarwal", role: "Accounts & GST", status: "Busy", load: 64, focus: "Scheme credit notes and ITC-04 for job work", tasks: [{ title: "ITC-04 for job workers", due: "Fri" }, { title: "Dealer ledgers in Tally", due: "5:00" }], week: [1, 1, 1, 1, 1, 0], since: "2020" },
];

const agents: WorkforceAgent[] = [
  { name: "Line Watcher", role: "Tracks every lot from casting to carton", icon: Lock, status: "Needs you", runsToday: 11, hoursSaved: 4, accuracy: 95, last: "6 min ago", skills: ["Lot cards", "Stage times", "Rejections"], schedule: "Every hour, 9 AM – 8 PM", inbox: [{ title: "L-4381 has been at Ansari for 6 days", detail: "Normal is 3. Kanpur's order ships Monday; 6,000 cupboard locks are stuck." }], log: ["L-4368 moved to test & pack", "Fettling reject rate 1.3% on L-4398", "Flagged plating as the slowest stage this week"] },
  { name: "Job-work Clerk", role: "Issues and receives pieces and brass weight from job workers", icon: Weight, status: "Running", runsToday: 8, hoursSaved: 3.5, accuracy: 97, last: "22 min ago", skills: ["Gate passes", "Weight check", "ITC-04"], schedule: "On every issue and receipt", log: ["Rafiq returned 3,720 of 3,800, 7.5 kg brass short", "Issued L-4386 to Nadeem with gate pass", "Drafted ITC-04 lines for Q3"] },
  { name: "Scheme Tracker", role: "Keeps dealers posted on their Diwali slab", icon: Gift, status: "Running", runsToday: 5, hoursSaved: 2.5, accuracy: 93, last: "1 h ago", skills: ["Tally sales", "Slabs", "WhatsApp"], schedule: "Daily 10 AM", log: ["New Bombay is ₹30k short of slab 1", "Sent Gupta Lock House their 3% credit note", "Shared slab status with 6 dealers"] },
  { name: "Dues Collector", role: "Follows up dealer payments with ledger copies", icon: IndianRupee, status: "Needs you", runsToday: 4, hoursSaved: 3, accuracy: 90, last: "2 h ago", skills: ["Ageing", "WhatsApp", "Tally"], schedule: "Daily 5 PM", inbox: [{ title: "Patna Lock Centre at 92 days, ₹9.4 L", detail: "They have a fresh order of 1,200 shutter locks in key cutting. Hold dispatch until half is paid?" }], log: ["Sent ledger copy to Shree Balaji", "Logged Kanpur promise: RTGS Saturday", "Escalated Patna to Rakesh"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Dealer sales, credit notes and job-work challans.", synced: "5 min ago", records: "9,214 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Dealer groups, scheme status and job-worker updates.", synced: "just now", records: "1,388 chats", mark: "W", color: "#1f9d55" },
  { name: "Weighing scale", category: "Floor", status: "Syncing", detail: "Brass weight in and out of every job-worker issue.", synced: "live", records: "62 weighings today", mark: "WS", color: "#8a6a35" },
  { name: "GST portal", category: "Compliance", status: "Connected", detail: "E-way bills and ITC-04 for job work.", synced: "9:30 AM", records: "41 e-way bills", mark: "GST", color: "#c0473a" },
  { name: "IndiaMART", category: "Leads", status: "Connected", detail: "Bulk enquiries from hardware wholesalers.", synced: "18 min ago", records: "37 leads", mark: "IM", color: "#2e3192" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "locks-hardware",
  company: "Aligarh Secure Locks",
  brand: "Secure Locks",
  city: "Aligarh",
  state: "UP",
  icon: KeyRound,
  tagline: "Brass padlocks, mortise sets and hardware · 1 foundry · 5 job workers · 64 people",
  owner: { name: "Rakesh Varshney", first: "Rakesh", initials: "RV", role: "Proprietor" },
  theme: {
    variant: "atelier",
    paper: "#f7f4ee",
    panel: "#fffdf8",
    sunk: "#efe9dd",
    ink: "#2b2b2b",
    mute: "#6e6658",
    line: "#e4dccb",
    accent: "#8a6a35",
    accentInk: "#fffaf0",
    soft: "#f3e9d4",
    ok: "#4c7a48",
    warn: "#b7791f",
    late: "#a8382c",
    info: "#3d5f7a",
    heading: "display",
    radius: 14,
  },
  pulse: [
    { label: "Pieces in process", value: "29,600", delta: "+8%", trend: [24, 25, 27, 26, 28, 29, 29.6], module: "line" },
    { label: "At job workers", value: "11,400", delta: "+2,100", good: false, trend: [7, 8, 8, 9, 10, 11, 11.4], tone: "warn", module: "workers" },
    { label: "Brass loss", value: "1.5%", delta: "+0.3%", good: false, trend: [1.1, 1.2, 1.1, 1.3, 1.4, 1.4, 1.5], tone: "late", module: "workers" },
    { label: "Dealer dues", value: "₹38.6 L", delta: "+4%", good: false, trend: [34, 35, 36, 36, 37, 38, 38.6], tone: "info", module: "dealers" },
  ],
  agenda: [
    { at: 9, title: "Foundry melt", detail: "L-4401, 312 kg brass", tone: "ok", module: "line" },
    { at: 10.5, title: "Call Ansari Electroplaters", detail: "6,000 pcs out for 6 days", tone: "late", module: "workers" },
    { at: 12, title: "Brass ingot booking", detail: "2 t at today's rate", tone: "accent", module: "brass" },
    { at: 15, title: "Dealer scheme review", detail: "2 dealers near a slab", count: 6, tone: "info", module: "dealers" },
    { at: 17, title: "Dues calls", detail: "Patna 92 days, Balaji 73", count: 3, tone: "late", module: "dealers" },
  ],
  activity: [
    { time: "11:50 AM", text: "Rafiq Polishers returned 3,720 pcs, 7.5 kg brass short", tone: "warn" },
    { time: "11:15 AM", text: "L-4368 Sher padlocks entered test & pack", tone: "ok" },
    { time: "10:40 AM", text: "Scheme Tracker: New Bombay ₹30k short of slab 1", tone: "info" },
    { time: "10:05 AM", text: "Gate pass issued: L-4386 to Nadeem Key Works", tone: "neutral" },
    { time: "9:20 AM", text: "Furnace 2 tapped, 312 kg for L-4401", tone: "ok" },
  ],
  asks: [
    { q: "Where are pieces getting stuck?", a: "At plating. 10,200 pieces are with two platers, 34% of everything in process.\n\n• Ansari Electroplaters: 6,000 cupboard locks (L-4381) for 6 days, normal is 3. Kanpur's order ships Monday.\n• Kohinoor Plating: 4,200 Raja padlocks for 3 days, on time.\n\nMoving 2,000 of L-4381 to Kohinoor tomorrow gets Kanpur out on Monday.", sources: ["Process line", "Job-worker ledger"] },
    { q: "Are job workers returning the full brass weight?", a: "Mostly. Rafiq Polishers returned 486.5 kg against 494 kg issued, a 1.5% loss. Buffing normally loses 1%, so about 2.5 kg (₹1,370 at today's rate) is unexplained. Everyone else is still holding the pieces, so their weight is checked on return.", sources: ["Weighing scale", "Gate passes"] },
    { q: "Which dealers are close to their Diwali slab?", a: "Two are close.\n\n• New Bombay Hardware, Indore: ₹4.7 L sold, ₹30k short of the ₹5 L slab (2% credit note).\n• Gupta Lock House: ₹11.4 L, ₹3.6 L short of ₹15 L (4% + Goa trip).\n\nA WhatsApp nudge with their exact gap usually brings an order within 3 days.", sources: ["Tally sales", "Scheme Tracker"] },
    { q: "Who owes us the most?", a: "₹38.6 L across 6 dealers. Patna Lock Centre ₹9.4 L at 92 days is the oldest, and they have 1,200 shutter locks in key cutting right now. Shree Balaji Traders ₹6.4 L at 73 days and Kanpur ₹4.7 L at 61 days (promised RTGS Saturday).", sources: ["Tally", "Dues Collector"] },
    { q: "Should I book brass ingots today?", a: "Brass ingot is ₹548/kg, ₹11 lower than last Monday. You have 1.8 t of ingot and 0.6 t of honey scrap, about 9 days of melting. Booking 2 t today at ₹548 saves about ₹22,000 against last week's rate.", sources: ["Brass rates", "Foundry stock"] },
  ],
  run: {
    label: "Runs every hour. You can also run it now.",
    title: "Line Watcher",
    steps: [
      { text: "Read 10 lots across 7 stages", result: "29,600 pieces in process" },
      { text: "Check days at each stage against normal", result: "L-4381 at plating 6 days, normal 3" },
      { text: "Weigh back job-worker returns", result: "Rafiq 1.5% brass loss, 0.5% over" },
      { text: "Match lots to dealer dispatch dates", result: "Kanpur ships Monday, at risk" },
      { text: "Draft messages and moves", result: "1 plater move, 2 WhatsApp drafts" },
    ],
    outcome: "Splitting L-4381 so 2,000 pieces go to Kohinoor tomorrow keeps Kanpur's dispatch on Monday. Rafiq's 2.5 kg brass gap should be raised before the next issue.",
    actions: ["Move 2,000 pcs of L-4381 to Kohinoor", "Message Ansari with a firm date", "Raise brass gap with Rafiq", "Send New Bombay their slab gap"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function LocksHardwareDesk() {
  const [lots, setLots] = React.useState(seedLots);
  const [workers, setWorkers] = React.useState(seedWorkers);
  const outside = lots.filter((l) => OUTSIDE.includes(l.stage)).reduce((a, l) => a + l.pcs, 0);

  const modules: DeskModule[] = [
    {
      id: "line",
      label: "Process line",
      title: "Process line",
      blurb: "Brass to finished lock: every lot at every stage, inside the factory and out at job workers",
      icon: Lock,
      notes: ["The ribbon is thickest where pieces pile up. Hatched stages are done by job workers outside.", "Click a lot to move it on, issue it out or log rejects."],
      render: () => <LineHome lots={lots} setLots={setLots} />,
    },
    { id: "workers", label: "Job workers", count: workers.filter((w) => w.issued > w.back).length, title: "Job workers", blurb: "Pieces and brass weight issued, received back and still out", icon: Weight, render: () => <WorkersTab workers={workers} setWorkers={setWorkers} outside={outside} /> },
    { id: "dealers", label: "Dealers & schemes", count: dealers.length, title: "Dealers & schemes", blurb: "Diwali slabs, what each dealer has bought and what they owe", icon: Gift, render: () => <DealersTab /> },
    { id: "brass", label: "Brass", title: "Brass rate & stock", blurb: "Ingot and scrap in the foundry against the daily rate", icon: Coins, render: () => <BrassTab /> },
    { id: "team", label: "People", title: "People", blurb: "Foundry, machine shop, job-work runner and accounts", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents watching lots, weights, slabs and dues", icon: Zap, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "Tally, WhatsApp, the weighing scale and the GST portal", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Home ---------------- */

function LineHome({ lots, setLots }: { lots: Lot[]; setLots: React.Dispatch<React.SetStateAction<Lot[]>> }) {
  const desk = useDesk();
  const total = lots.reduce((a, l) => a + l.pcs, 0);
  const packed = useDrift(2140, 14, 2600);
  const stuck = lots.filter((l) => l.daysAt >= 5);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Pieces in process" value={total.toLocaleString("en-IN")} delta="+8%" hint={`${lots.length} lots`} icon={Lock} trend={[24, 25, 27, 26, 28, 29, total / 1000]} />
        <Stat label="Packed today" value={Math.round(packed).toLocaleString("en-IN")} hint="target 3,200 by 7 PM" icon={Boxes} tone="ok" trend={[300, 700, 1100, 1500, 1800, packed]} />
        <Stat label="Stuck 5+ days" value={stuck.length} hint={stuck.map((l) => l.id).join(", ") || "none"} icon={AlertTriangle} tone="late" />
        <Stat label="Rejects this week" value="1.1%" delta="-0.2%" deltaGood={false} hint="mostly fettling blowholes" icon={CheckCheck} tone="warn" />
      </div>
      <Panel live title="Process line ribbon" sub="Brass in on the left, cartons out on the right. Thickness is pieces waiting at each stage.">
        <Ribbon lots={lots} setLots={setLots} />
      </Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel icon={Weight} title="Out with job workers" sub="Pieces outside the factory right now" action={<Btn size="sm" icon={ArrowRight} onClick={() => desk.goTab("workers")}>Job workers</Btn>}>
          <HBars
            format={(v) => `${v.toLocaleString("en-IN")} pcs`}
            data={lots.filter((l) => l.worker).map((l) => ({ label: l.worker!, sub: `${l.id} · ${l.daysAt}d`, value: l.pcs, tone: (l.daysAt >= 5 ? "late" : "accent") as Tone }))}
          />
        </Panel>
        <Panel icon={Gift} title="Diwali slabs" sub="Dealers closest to their next reward" action={<Btn size="sm" icon={ArrowRight} onClick={() => desk.goTab("dealers")}>Dealers</Btn>}>
          <ul className="space-y-3">
            {[...dealers]
              .sort((a, b) => a.nextSlab - a.sold - (b.nextSlab - b.sold))
              .slice(0, 3)
              .map((d) => (
                <li key={d.name}>
                  <div className="flex justify-between text-[13px]">
                    <span className="font-medium">{d.name}</span>
                    <span className="font-mono text-[12px] text-d-mute">{inr(d.nextSlab - d.sold, { compact: true })} to go</span>
                  </div>
                  <Meter className="mt-1.5" value={d.sold} max={d.nextSlab} />
                </li>
              ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- Signature: process line ribbon ---------------- */

function Ribbon({ lots, setLots }: { lots: Lot[]; setLots: React.Dispatch<React.SetStateAction<Lot[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [finish, setFinish] = React.useState<"All" | Lot["finish"]>("All");
  const lot = lots.find((l) => l.id === open) ?? null;
  const shown = lots.filter((l) => finish === "All" || l.finish === finish);
  const per = STAGES.map((s) => shown.filter((l) => l.stage === s).reduce((a, l) => a + l.pcs, 0));
  const max = Math.max(1, ...per);
  const W = 700;
  const H = 120;
  const step = W / STAGES.length;
  const half = (v: number) => 6 + (v / max) * 48;

  function moveOn(l: Lot) {
    const i = STAGES.indexOf(l.stage);
    if (i >= STAGES.length - 1) {
      setLots((cur) => cur.filter((x) => x.id !== l.id));
      toast.success(`${l.id} packed and sent to dispatch`, { description: `${l.pcs.toLocaleString("en-IN")} pcs for ${l.order}` });
      desk.log(`${l.id} packed: ${l.pcs.toLocaleString("en-IN")} ${l.model}`, "ok");
      setOpen(null);
      return;
    }
    const next = STAGES[i + 1];
    const worker = next === "Plating" ? (l.finish === "Nickel" ? "Ansari Electroplaters" : "Kohinoor Plating Works") : next === "Key cutting" ? "Nadeem Key Works" : undefined;
    setLots((cur) => cur.map((x) => (x.id === l.id ? { ...x, stage: next, daysAt: 0, worker } : x)));
    toast.success(`${l.id} moved to ${next}`, { description: worker ? `Gate pass raised for ${worker} with ${l.brassKg} kg weighed out` : "Lot card updated" });
    desk.log(`${l.id} moved to ${next}${worker ? ` (${worker})` : ""}`, "info");
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented size="sm" options={["All", "Nickel", "Antique brass", "Black matt", "Chrome"] as const} value={finish} onChange={setFinish} />
        <span className="text-[12px] text-d-mute">{shown.reduce((a, l) => a + l.pcs, 0).toLocaleString("en-IN")} pcs shown</span>
      </div>
      <div className="desk-scroll -mx-5 overflow-x-auto px-5">
        <div className="min-w-[760px]">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-[120px] w-full" preserveAspectRatio="none">
            <defs>
              <pattern id="lk-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="var(--d-accent)" fillOpacity="0.55" />
                <line x1="0" y1="0" x2="0" y2="6" stroke="var(--d-panel)" strokeWidth="2" />
              </pattern>
            </defs>
            {STAGES.map((s, i) => {
              const x0 = i * step + 8;
              const x1 = (i + 1) * step - 8;
              const h = half(per[i]);
              const out = OUTSIDE.includes(s);
              const next = i < STAGES.length - 1 ? half(per[i + 1]) : null;
              return (
                <g key={s}>
                  <rect x={x0} y={H / 2 - h} width={x1 - x0} height={h * 2} rx="6" fill={out ? "url(#lk-hatch)" : "var(--d-accent)"} fillOpacity={out ? 1 : 0.85} style={{ transition: "all 600ms ease" }} />
                  {next !== null && <path d={`M${x1},${H / 2 - h} L${x1 + 16},${H / 2 - next} L${x1 + 16},${H / 2 + next} L${x1},${H / 2 + h} Z`} fill="var(--d-accent)" fillOpacity="0.22" style={{ transition: "all 600ms ease" }} />}
                </g>
              );
            })}
          </svg>
          <div className="grid" style={{ gridTemplateColumns: `repeat(${STAGES.length}, minmax(0, 1fr))` }}>
            {STAGES.map((s, i) => (
              <div key={s} className="px-1.5 text-center">
                <p className="text-[12.5px] font-semibold">{s}</p>
                <p className="font-mono text-[11px] text-d-mute">
                  {per[i].toLocaleString("en-IN")} pcs{OUTSIDE.includes(s) && " · outside"}
                </p>
                <div className="mt-2.5 space-y-1.5 text-left">
                  {shown
                    .filter((l) => l.stage === s)
                    .map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setOpen(l.id)}
                        className="block w-full rounded-[8px] border border-d-line bg-d-panel px-2 py-1.5 transition-transform hover:-translate-y-0.5"
                        style={{ borderTop: `3px solid ${l.daysAt >= 5 ? "var(--d-late)" : "var(--d-accent)"}` }}
                      >
                        <span className="flex justify-between font-mono text-[10.5px]">
                          <span className="font-semibold">{l.id}</span>
                          <span className={l.daysAt >= 5 ? "text-d-late" : "text-d-mute"}>{l.daysAt}d</span>
                        </span>
                        <span className="block truncate text-[11.5px]">{l.model}</span>
                        <span className="block font-mono text-[10.5px] text-d-mute">{l.pcs.toLocaleString("en-IN")} pcs</span>
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Sheet
        open={!!lot}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={lot ? `${lot.stage}${lot.worker ? ` · ${lot.worker}` : " · in factory"}` : ""}
        title={lot ? `${lot.id} · ${lot.model}` : ""}
        sub={lot ? `${lot.pcs.toLocaleString("en-IN")} pcs · ${lot.finish} · for ${lot.order}` : ""}
        footer={
          lot && (
            <>
              <Btn
                icon={AlertTriangle}
                onClick={() => {
                  setLots((cur) => cur.map((x) => (x.id === lot.id ? { ...x, rejects: x.rejects + 12, pcs: x.pcs - 12 } : x)));
                  toast("12 rejects logged", { description: `${lot.id} · sent back to the foundry for re-melt` });
                  desk.log(`${lot.id}: 12 rejects logged at ${lot.stage}`, "warn");
                }}
              >
                Log 12 rejects
              </Btn>
              {lot.worker && (
                <Btn icon={MessageCircle} onClick={() => { toast.success(`Reminder sent to ${lot.worker}`, { description: `${lot.id}: ${lot.pcs.toLocaleString("en-IN")} pcs, please return by tomorrow 5 PM` }); desk.log(`Reminder sent to ${lot.worker} for ${lot.id}`, "info"); }}>
                  Remind
                </Btn>
              )}
              <Btn variant="solid" icon={ArrowRight} onClick={() => moveOn(lot)}>
                {lot.stage === "Test & pack" ? "Pack & dispatch" : `Move to ${STAGES[STAGES.indexOf(lot.stage) + 1]}`}
              </Btn>
            </>
          )
        }
      >
        {lot && (
          <div className="space-y-5">
            <ol className="flex flex-wrap gap-1.5">
              {STAGES.map((s, i) => {
                const at = STAGES.indexOf(lot.stage);
                return (
                  <li key={s}>
                    <Pill tone={i < at ? "ok" : i === at ? "accent" : "neutral"}>{s}</Pill>
                  </li>
                );
              })}
            </ol>
            <KV
              items={[
                { k: "Brass weight", v: `${lot.brassKg} kg` },
                { k: "Grams per piece", v: `${Math.round((lot.brassKg * 1000) / lot.pcs)} g` },
                { k: "Days at this stage", v: `${lot.daysAt} (normal ${lot.stage === "Plating" ? 3 : 2})` },
                { k: "Rejects so far", v: `${lot.rejects} pcs` },
                { k: "Order", v: lot.order ?? "Stock" },
                { k: "Finish", v: lot.finish },
              ]}
            />
            {lot.daysAt >= 5 && (
              <p className="rounded-[10px] bg-d-soft px-3 py-2.5 text-[13px]">
                Line Watcher: this lot is {lot.daysAt - 3} days over normal. Splitting 2,000 pcs to Kohinoor Plating Works gets the first carton out by Monday.
              </p>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Job workers ---------------- */

function WorkersTab({ workers, setWorkers, outside }: { workers: Worker[]; setWorkers: React.Dispatch<React.SetStateAction<Worker[]>>; outside: number }) {
  const desk = useDesk();
  const brassOut = workers.reduce((a, w) => a + w.brassOut - w.brassBack, 0);
  const owed = workers.reduce((a, w) => a + w.back * w.rate, 0);

  function receive(w: Worker) {
    const qty = w.issued - w.back;
    const brass = +(w.brassOut * 0.99).toFixed(1);
    setWorkers((cur) => cur.map((x) => (x.name === w.name ? { ...x, back: x.issued, brassBack: brass, days: 0 } : x)));
    toast.success(`${qty.toLocaleString("en-IN")} pcs received from ${w.name}`, { description: w.brassOut ? `${brass} kg weighed back, 1.0% loss` : "Counted at the gate" });
    desk.log(`Received ${qty.toLocaleString("en-IN")} pcs from ${w.name}`, "ok");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Pieces outside" value={outside.toLocaleString("en-IN")} hint="at 3 job workers" icon={Truck} tone="warn" />
        <Stat label="Brass weight outside" value={`${brassOut.toFixed(1)} kg`} hint={`${inr(brassOut * 548, { compact: true })} at ₹548/kg`} icon={Weight} />
        <Stat label="Job-work bills due" value={inr(owed)} hint="pay on Saturday" icon={IndianRupee} tone="info" />
      </div>
      <Panel title="Job-worker ledger" sub="Every issue on a gate pass, weighed out and weighed back">
        <DataTable
          rows={workers}
          rowKey={(w) => w.name}
          columns={[
            { key: "n", label: "Job worker", render: (w) => <span className="font-medium">{w.name}</span>, sort: (w) => w.name },
            { key: "w", label: "Work", render: (w) => <span className="text-d-mute">{w.work}</span>, wide: true },
            { key: "i", label: "Issued", align: "right", render: (w) => <span className="tnum font-mono">{w.issued.toLocaleString("en-IN")}</span> },
            { key: "b", label: "Back", align: "right", render: (w) => <span className="tnum font-mono">{w.back.toLocaleString("en-IN")}</span> },
            {
              key: "loss",
              label: "Brass loss",
              align: "right",
              render: (w) => {
                if (!w.brassOut || !w.brassBack) return <span className="text-d-mute">—</span>;
                const loss = ((w.brassOut - w.brassBack) / w.brassOut) * 100;
                return <span className={`tnum font-mono ${loss > 1.2 ? "text-d-late" : ""}`}>{loss.toFixed(1)}%</span>;
              },
            },
            { key: "d", label: "Days out", align: "right", render: (w) => <span className={`tnum font-mono ${w.days >= 5 ? "text-d-late" : ""}`}>{w.issued > w.back ? w.days : "—"}</span>, sort: (w) => w.days },
            {
              key: "act",
              label: "",
              align: "right",
              render: (w) =>
                w.issued > w.back ? (
                  <Btn size="sm" variant="soft" icon={CheckCheck} onClick={() => receive(w)}>
                    Receive
                  </Btn>
                ) : (
                  <Pill tone="ok">Settled</Pill>
                ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Dealers ---------------- */

function DealersTab() {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const dealer = dealers.find((d) => d.name === open) ?? null;
  const total = dealers.reduce((a, d) => a + d.dues, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Diwali scheme slabs" sub="₹5 L: 2% · ₹10 L: 3% · ₹15 L: 4% + Goa trip. Click a dealer for their statement.">
          <ul className="divide-y divide-d-line">
            {dealers.map((d) => (
              <li key={d.name}>
                <button type="button" onClick={() => setOpen(d.name)} className="w-full py-3 text-left">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-[13.5px] font-medium">
                      {d.name} <span className="text-d-mute">· {d.city}</span>
                    </span>
                    <span className="font-mono text-[12px]">
                      {inr(d.sold, { compact: true })} / {inr(d.nextSlab, { compact: true })}
                    </span>
                  </div>
                  <Meter className="mt-1.5" value={d.sold} max={d.nextSlab} tone={d.nextSlab - d.sold <= 50000 ? "warn" : "accent"} />
                  <p className="mt-1 text-[11.5px] text-d-mute">
                    Now: {d.reward} · next: {d.nextReward}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel icon={IndianRupee} title="Dealer dues" sub={`${inr(total, { compact: true })} outstanding`}>
          <AgingBar
            format={(v) => inr(v, { compact: true })}
            buckets={[
              { label: "Under 45 days", value: 1810000, tone: "ok" },
              { label: "45–75 days", value: 1110000, tone: "warn" },
              { label: "Over 75 days", value: 940000, tone: "late" },
            ]}
          />
          <div className="mt-5">
            <HBars format={(v) => inr(v, { compact: true })} data={dealers.map((d) => ({ label: d.name, sub: `${d.days}d`, value: d.dues, tone: (d.days > 75 ? "late" : d.days > 45 ? "warn" : "ok") as Tone }))} onSelect={setOpen} />
          </div>
        </Panel>
      </div>
      <Sheet
        open={!!dealer}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={dealer?.city}
        title={dealer?.name ?? ""}
        sub={dealer ? `${inr(dealer.sold)} bought this scheme · ${inr(dealer.dues)} due at ${dealer.days} days` : ""}
        footer={
          dealer && (
            <>
              <Btn icon={IndianRupee} onClick={() => { toast.success(`Ledger copy sent to ${dealer.name}`); desk.log(`Ledger and reminder sent to ${dealer.name}`, "info"); }}>
                Send ledger
              </Btn>
              <Btn variant="solid" icon={Send} onClick={() => { toast.success(`Slab status sent to ${dealer.name}`, { description: `${inr(dealer.nextSlab - dealer.sold)} more for ${dealer.nextReward}` }); desk.log(`Scheme nudge sent to ${dealer.name}`, "ok"); }}>
                Send slab nudge
              </Btn>
            </>
          )
        }
      >
        {dealer && (
          <div className="space-y-4">
            <KV items={[{ k: "Current reward", v: dealer.reward }, { k: "Next slab", v: inr(dealer.nextSlab) }, { k: "Gap", v: inr(dealer.nextSlab - dealer.sold) }, { k: "Next reward", v: dealer.nextReward }]} />
            <p className="rounded-[10px] bg-d-soft px-3 py-2.5 text-[13px]">
              Draft: “{dealer.name} ji, Diwali scheme update: aapka total {inr(dealer.sold)} hai. Sirf {inr(dealer.nextSlab - dealer.sold)} aur, aur aapko {dealer.nextReward} milega. Rakesh, Aligarh Secure Locks”
            </p>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Brass ---------------- */

function BrassTab() {
  const desk = useDesk();
  const rate = useDrift(548, 0.8, 3000);
  const [booked, setBooked] = React.useState(false);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Brass ingot, Aligarh" value={`₹${rate.toFixed(1)}/kg`} delta="-₹11" deltaGood={false} hint="vs last Monday" icon={Coins} trend={[559, 557, 554, 552, 550, 549, rate]} />
        <Stat label="Ingot in foundry" value={booked ? "3.8 t" : "1.8 t"} hint={booked ? "2 t booked today" : "about 6 days of melting"} icon={Boxes} />
        <Stat label="Honey scrap" value="0.6 t" hint="runners, risers and rejects" icon={Weight} tone="info" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Brass rate, 4 weeks" sub="Ingot rate we paid against the market">
          <AreaChart
            labels={["W1", "", "", "", "", "W2", "", "", "", "", "W3", "", "", "", "", "W4", "", "", "", "Today"]}
            series={[
              { name: "Market", data: [562, 560, 565, 568, 566, 563, 559, 561, 557, 555, 556, 559, 560, 557, 554, 552, 551, 550, 549, 548] },
              { name: "We paid", data: [565, 565, 565, 565, 565, 561, 561, 561, 561, 561, 558, 558, 558, 558, 558, 553, 553, 553, 553, 553], tone: "warn", dashed: true },
            ]}
            format={(v) => `₹${v}`}
            height={200}
          />
        </Panel>
        <Panel icon={Coins} title="Book ingot" sub="Gupta Metals, Hathras · 2 t, delivery tomorrow">
          <KV items={[{ k: "Rate", v: `₹${rate.toFixed(1)}/kg` }, { k: "Value", v: inr(rate * 2000) }, { k: "Saving vs last week", v: inr((559 - rate) * 2000) }, { k: "Pay", v: "RTGS on delivery" }]} />
          <Btn
            className="mt-4 w-full"
            variant="solid"
            disabled={booked}
            onClick={() => {
              setBooked(true);
              toast.success("2 t brass ingot booked", { description: `${inr(rate * 2000)} at ₹${rate.toFixed(1)}/kg` });
              desk.log(`Booked 2 t ingot at ₹${rate.toFixed(1)}/kg`, "ok");
            }}
          >
            {booked ? "Booked" : "Book 2 t now"}
          </Btn>
        </Panel>
      </div>
    </div>
  );
}
