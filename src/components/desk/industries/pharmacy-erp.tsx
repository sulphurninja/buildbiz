"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  BookOpen,
  CalendarClock,
  CheckCheck,
  ClipboardList,
  HeartHandshake,
  IndianRupee,
  Landmark,
  MessageCircle,
  NotebookPen,
  Receipt,
  Repeat,
  Send,
  Sparkles,
  Undo2,
  Users,
  Wallet,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Bars, Donut, HBars } from "../charts";
import { AgingBar, Checklist, DataTable } from "../data";
import { AgentsModule, PeopleModule } from "../common";
import { Btn, Field, inputClass, inr, KV, Modal, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import type { DeskConfig, DeskModule, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Tulasi Medicals, Mysuru. Fictional single pharmacy on
   Kalidasa Road with a family doctor's clinic next door.
   ============================================================ */

type Mode = "Cash" | "UPI" | "Card" | "Khata";
type Entry = {
  no: string;
  time: string;
  who: string;
  items: string;
  amount: number;
  mode: Mode;
  schedH?: { drug: string; doctor: string; entered: boolean };
  returned?: boolean;
};

const seedEntries: Entry[] = [
  { no: "TM-31408", time: "8:42", who: "Walk-in", items: "Dolo 650 ×10, Vicks", amount: 64, mode: "Cash" },
  { no: "TM-31409", time: "8:55", who: "Lakshmamma (regular)", items: "Telma-AM, Glycomet GP1, Ecosprin", amount: 1186, mode: "Khata" },
  { no: "TM-31410", time: "9:10", who: "Ravi Kumar", items: "Azithral 500 ×5", amount: 118, mode: "UPI", schedH: { drug: "Azithromycin 500", doctor: "Dr. Shobha Rao", entered: true } },
  { no: "TM-31411", time: "9:24", who: "Walk-in", items: "ORS ×4, Econorm", amount: 172, mode: "Cash" },
  { no: "TM-31412", time: "9:38", who: "Prakash Hegde", items: "Thyronorm 75 ×100", amount: 236, mode: "UPI" },
  { no: "TM-31413", time: "9:51", who: "Meera Iyengar", items: "Augmentin 625 ×6, Pan-D", amount: 312, mode: "Card", schedH: { drug: "Amoxicillin-clavulanate", doctor: "Dr. Shobha Rao", entered: false } },
  { no: "TM-31414", time: "10:05", who: "Walk-in", items: "Band-aid, Betadine, cotton", amount: 146, mode: "Cash" },
  { no: "TM-31415", time: "10:18", who: "Venkatesh Gowda (regular)", items: "Insulin Mixtard, syringes", amount: 548, mode: "Khata" },
  { no: "TM-31416", time: "10:30", who: "Ananya S", items: "Allegra 120, Nasivion", amount: 288, mode: "UPI" },
  { no: "TM-31417", time: "10:44", who: "Sundaramma", items: "Restyl 0.25 ×10", amount: 38, mode: "Cash", schedH: { drug: "Alprazolam 0.25 (H1)", doctor: "Dr. M. Kulkarni", entered: false } },
  { no: "TM-31418", time: "10:57", who: "Walk-in", items: "Shelcal 500, Becosules", amount: 284, mode: "UPI" },
  { no: "TM-31419", time: "11:12", who: "Kiran Shetty", items: "Montair LC ×15, Asthalin", amount: 512, mode: "UPI", schedH: { drug: "Montelukast-levocetirizine", doctor: "Dr. Shobha Rao", entered: true } },
];

const incoming: Omit<Entry, "time">[] = [
  { no: "TM-31420", who: "Walk-in", items: "Crocin Advance ×15", amount: 45, mode: "Cash" },
  { no: "TM-31421", who: "Shivanna (regular)", items: "Amlong 5, Atorva 10", amount: 392, mode: "Khata" },
  { no: "TM-31422", who: "Deepa Rao", items: "Cefixime 200 ×10", amount: 196, mode: "UPI", schedH: { drug: "Cefixime 200", doctor: "Dr. Shobha Rao", entered: false } },
  { no: "TM-31423", who: "Walk-in", items: "Moov, Volini", amount: 318, mode: "UPI" },
  { no: "TM-31424", who: "Walk-in", items: "Digene, Gelusil", amount: 112, mode: "Cash" },
];

const OPENING_CASH = 2500;

type Distributor = { name: string; outstanding: number; days: number; terms: number; next: string; claims: number };
const distributors: Distributor[] = [
  { name: "Mysore Pharma Distributors", outstanding: 184600, days: 34, terms: 30, next: "Sat, ₹62,400 bill", claims: 3420 },
  { name: "Sri Chamundeshwari Agencies", outstanding: 96200, days: 21, terms: 30, next: "Mon", claims: 0 },
  { name: "Kaveri Medical Agencies", outstanding: 58400, days: 47, terms: 45, next: "Wed", claims: 1860 },
  { name: "Nanjangud Surgicals", outstanding: 14300, days: 12, terms: 30, next: "—", claims: 0 },
  { name: "Mahalakshmi Generics", outstanding: 22800, days: 62, terms: 45, next: "—", claims: 940 },
];
const DIST_TOTAL = distributors.reduce((a, d) => a + d.outstanding, 0);

type Shelf = { item: string; batch: string; qty: number; mrp: number; months: number; from: string };
const shelf: Shelf[] = [
  { item: "Benadryl syrup 100 ml", batch: "BD2210", qty: 7, mrp: 128, months: 1, from: "Mysore Pharma Distributors" },
  { item: "Cefixime 100 DT", batch: "CX0931", qty: 40, mrp: 11, months: 1, from: "Kaveri Medical Agencies" },
  { item: "Liv 52 DS", batch: "LV7712", qty: 12, mrp: 210, months: 2, from: "Sri Chamundeshwari Agencies" },
  { item: "Zincovit syrup", batch: "ZN4410", qty: 9, mrp: 118, months: 2, from: "Mahalakshmi Generics" },
  { item: "Ciplox eye drops", batch: "CE1180", qty: 14, mrp: 22, months: 3, from: "Mysore Pharma Distributors" },
  { item: "Electral sachets", batch: "EL5560", qty: 60, mrp: 21, months: 3, from: "Sri Chamundeshwari Agencies" },
  { item: "Evion 400", batch: "EV2209", qty: 6, mrp: 34, months: 4, from: "Kaveri Medical Agencies" },
];
const SHELF_VALUE = shelf.reduce((a, s) => a + s.qty * s.mrp, 0);

type Regular = { name: string; area: string; meds: string; monthly: number; khata: number; due: number; since: string };
const regulars: Regular[] = [
  { name: "Lakshmamma", area: "Kuvempunagar", meds: "BP + sugar, 3 items", monthly: 1186, khata: 3540, due: 0, since: "2009" },
  { name: "Venkatesh Gowda", area: "Saraswathipuram", meds: "Insulin Mixtard, syringes", monthly: 1640, khata: 2190, due: 2, since: "2014" },
  { name: "Shivanna", area: "Vijayanagar", meds: "Amlong 5, Atorva 10", monthly: 392, khata: 784, due: 0, since: "2016" },
  { name: "Padmavathi Rao", area: "Gokulam", meds: "Thyronorm 100, Shelcal", monthly: 520, khata: 0, due: 4, since: "2011" },
  { name: "Col. B. S. Murthy (retd.)", area: "Jayalakshmipuram", meds: "Heart, 5 items", monthly: 2860, khata: 0, due: 6, since: "2008" },
  { name: "Ramesh Bhat", area: "Kuvempunagar", meds: "Asthma inhalers", monthly: 1120, khata: 1120, due: -2, since: "2019" },
  { name: "Sarojamma", area: "Bannimantap", meds: "Arthritis, 2 items", monthly: 640, khata: 1910, due: -5, since: "2013" },
];
const KHATA = regulars.reduce((a, r) => a + r.khata, 0);

const team: TeamMember[] = [
  { name: "K. S. Nagaraj", role: "Owner, registered pharmacist", status: "On floor", load: 90, focus: "Counter till 2, then distributor payments", tasks: [{ title: "Schedule H entries", due: "1:00" }, { title: "Pay Mysore Pharma", due: "4:00" }, { title: "Close day book", due: "9:30" }], week: [1, 1, 1, 1, 1, 1], since: "1996" },
  { name: "Savitha N.", role: "Pharmacist, evening", status: "Off", load: 25, focus: "Comes in at 2 PM", tasks: [{ title: "Expiry shelf sort", due: "3:00" }], week: [1, 1, 1, 0, 1, 1], since: "2015" },
  { name: "Manju", role: "Counter boy and home delivery", status: "In field", load: 68, focus: "Delivering to Col. Murthy and Lakshmamma", tasks: [{ title: "2 home deliveries", due: "12:30" }, { title: "Unpack Mysore Pharma order", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2020" },
];

const agents: WorkforceAgent[] = [
  { name: "Day Book Keeper", role: "Writes every bill into the day book and tallies the drawer", icon: BookOpen, status: "Running", runsToday: 160, hoursSaved: 1.5, accuracy: 99, last: "just now", skills: ["Billing", "UPI match", "Tally"], schedule: "On every bill", log: ["12 bills by 11:15, UPI matched to the paisa", "1 card slip waiting for the bank"] },
  { name: "Register Clerk", role: "Fills the Schedule H and H1 register from the bill and the Rx photo", icon: NotebookPen, status: "Needs you", runsToday: 4, hoursSaved: 1, accuracy: 96, last: "10:45 AM", skills: ["Schedule H", "Rx photo", "Drug inspector format"], schedule: "On every H bill", inbox: [{ title: "Restyl 0.25 sold without a doctor's registration number", detail: "Sundaramma's prescription photo is cut off. Ask her son to send the full page on WhatsApp." }], log: ["2 entries complete", "2 waiting for details"] },
  { name: "Credit Watcher", role: "Tracks distributor dues and khata balances", icon: Wallet, status: "Running", runsToday: 2, hoursSaved: 1.5, accuracy: 93, last: "9:00 AM", skills: ["Tally ledgers", "Due dates", "WhatsApp"], schedule: "Daily 9 AM", log: ["Mysore Pharma 4 days past terms", "Sarojamma khata ₹1,910, refill 5 days late"] },
  { name: "Refill Caller", role: "Reminds regulars before their medicines run out", icon: Repeat, status: "Idle", runsToday: 0, hoursSaved: 2, accuracy: 90, last: "yesterday", skills: ["Monthly cycles", "WhatsApp voice note"], schedule: "Daily 5 PM", log: ["Reminded 6 regulars yesterday, 5 came in"] },
];

/* ============================================================
   Config
   ============================================================ */

const baseConfig: DeskConfig = {
  slug: "pharmacy-erp",
  company: "Tulasi Medicals",
  brand: "Tulasi",
  city: "Mysuru",
  state: "KA",
  icon: HeartHandshake,
  tagline: "One counter on Kalidasa Road + Dr. Shobha Rao's clinic next door · 3 people · about 160 bills a day",
  owner: { name: "K. S. Nagaraj", first: "Nagaraj", initials: "KN", role: "Owner, pharmacist" },
  theme: {
    variant: "ledger",
    paper: "#f6f7ef",
    panel: "#fdfdf7",
    sunk: "#edf0e1",
    ink: "#27272a",
    mute: "#69695c",
    line: "#dde1cc",
    accent: "#4d7c0f",
    accentInk: "#ffffff",
    soft: "#ebf3d6",
    ok: "#3f7d3a",
    warn: "#b7791f",
    late: "#b3412e",
    info: "#3f5f8a",
    heading: "serif",
  },
  pulse: [
    { label: "Counter today", value: "₹3,904", delta: "+7%", trend: [2800, 3100, 3300, 3500, 3600, 3750, 3904], module: "daybook" },
    { label: "Schedule H pending", value: "2", tone: "warn", module: "register" },
    { label: "Distributor dues", value: inr(DIST_TOTAL, { compact: true }), delta: "+₹62k Sat", good: false, tone: "late", module: "credit" },
    { label: "Khata with regulars", value: inr(KHATA), tone: "info", module: "regulars" },
  ],
  agenda: [
    { at: 8.5, title: "Shutter up", detail: `Opening cash ${inr(OPENING_CASH)}`, tone: "neutral", module: "daybook" },
    { at: 10, title: "Dr. Shobha's OPD", detail: "Prescriptions start arriving", tone: "info", module: "register" },
    { at: 13, title: "Schedule H entries", detail: "2 waiting for details", count: 2, tone: "warn", module: "register" },
    { at: 16, title: "Pay distributors", detail: "Mysore Pharma 4 days past terms", tone: "late", module: "credit" },
    { at: 17, title: "Expiry shelf", detail: "2 items expire next month", tone: "warn", module: "expiry" },
    { at: 21.5, title: "Close the day book", detail: "Count the drawer, match UPI", tone: "accent", module: "daybook" },
  ],
  activity: [
    { time: "11:12 AM", text: "Kiran Shetty paid ₹512 by UPI, matched", tone: "ok" },
    { time: "10:45 AM", text: "Register Clerk: Restyl sold, doctor's registration number missing", tone: "warn" },
    { time: "10:18 AM", text: "Venkatesh Gowda's insulin added to his khata, ₹2,190 now", tone: "info" },
    { time: "9:00 AM", text: "Credit Watcher: Mysore Pharma bill is 4 days past 30-day terms", tone: "late" },
    { time: "8:42 AM", text: "First bill of the day", tone: "neutral" },
  ],
  asks: [
    { q: "How is the counter doing today?", a: "12 bills by 11:15, ₹3,904 in all. UPI ₹1,438 (5 bills), cash ₹420 (4 bills), card ₹312 (1), and ₹1,734 went on khata to two regulars. The drawer should hold ₹2,920 with the opening ₹2,500.", sources: ["Day book"] },
    { q: "Is my Schedule H register complete?", a: "Two entries are missing details:\n• Augmentin 625 for Meera Iyengar: patient address not taken.\n• Restyl 0.25 (H1) for Sundaramma: the doctor's registration number is cut off in the photo.\nThe other two from today are complete. H1 sales need the full entry the same day, so fix Sundaramma's first.", sources: ["Schedule H register", "Rx photos"] },
    { q: "Which distributor should I pay first?", a: `Mysore Pharma Distributors: ${inr(184600)}, 34 days against 30-day terms, and a ₹62,400 order comes on Saturday that they may hold. Mahalakshmi Generics is 62 days old but only ${inr(22800)} and they haven't asked. Claim the ₹3,420 expiry credit note from Mysore Pharma in the same payment.`, sources: ["Tally ledgers", "Credit Watcher"] },
    { q: "Who owes me on khata?", a: `${inr(KHATA)} from 5 regulars. Lakshmamma ₹3,540 (pays on the 1st, every month since 2009), Venkatesh Gowda ₹2,190, Sarojamma ₹1,910 (her refill is also 5 days late, so call her), Ramesh Bhat ₹1,120 and Shivanna ₹784.`, sources: ["Khata book"] },
  ],
  run: {
    label: "Runs at closing. You can also run it now.",
    title: "Day Book Keeper",
    steps: [
      { text: "Read today's bills from the billing software", result: "12 bills, ₹3,904" },
      { text: "Match UPI and card against the bank app", result: "5 UPI matched, 1 card slip pending" },
      { text: "Check Schedule H bills against the register", result: "2 entries incomplete" },
      { text: "Work out what the drawer should hold", result: `₹2,920 with ${inr(OPENING_CASH)} opening` },
    ],
    outcome: "The day book is clean except two Schedule H entries. Fix Sundaramma's H1 entry before closing; the drug inspector checks H1 first.",
    actions: ["Open the register", "Send Sundaramma's son a WhatsApp", "Post the day to Tally"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function PharmacyErpDesk() {
  const [entries, setEntries] = React.useState(seedEntries);
  const pendingH = entries.filter((e) => e.schedH && !e.schedH.entered).length;
  const config: DeskConfig = { ...baseConfig, pulse: baseConfig.pulse?.map((p) => (p.module === "register" ? { ...p, value: String(pendingH) } : p)) };
  const modules: DeskModule[] = [
    {
      id: "daybook",
      label: "Counter day book",
      group: "Counter",
      title: "Counter day book",
      blurb: "Every bill as it happens, by cash, UPI, card and khata, with the drawer tallied for closing",
      icon: BookOpen,
      notes: ["The day book fills itself from the billing software. Each line is a bill.", "A green H in the margin means the Schedule H register is filled; amber means details are missing.", "Click a line to move it from khata to paid, send it on WhatsApp or take a return. Close the day at the bottom."],
      render: () => <DayBook entries={entries} setEntries={setEntries} />,
    },
    { id: "register", label: "Schedule H register", group: "Counter", count: pendingH, title: "Schedule H & H1 register", blurb: "The register the drug inspector asks for, filled from the bill and the prescription", icon: NotebookPen, render: () => <RegisterTab entries={entries} setEntries={setEntries} /> },
    { id: "credit", label: "Distributor credit", group: "Money", count: distributors.filter((d) => d.days > d.terms).length, title: "Distributor credit", blurb: "What you owe each distributor, how late it is, and claims to set off", icon: Landmark, render: () => <CreditTab /> },
    { id: "expiry", label: "Expiry shelf", group: "Stock", count: shelf.filter((s) => s.months <= 1).length, title: "Expiry shelf", blurb: "What expires in the next four months, and where it goes back", icon: CalendarClock, render: () => <ExpiryTab /> },
    { id: "regulars", label: "Regular patients", group: "People", count: regulars.filter((r) => r.due < 0).length, title: "Regular patients", blurb: "Monthly regulars, their refills and their khata", icon: HeartHandshake, render: () => <RegularsTab /> },
    { id: "team", label: "People", group: "People", title: "People", blurb: "Three people run the counter", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", group: "People", title: "Agents", blurb: "AI helpers for the day book, the register, credit and refills", icon: Sparkles, render: () => <AgentsModule agents={agents} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: counter day book ---------------- */

const modeTone: Record<Mode, Tone> = { Cash: "ok", UPI: "info", Card: "accent", Khata: "warn" };

function nowClock() {
  return new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).replace(/\s?[ap]m$/i, "");
}

function DayBook({ entries, setEntries }: { entries: Entry[]; setEntries: React.Dispatch<React.SetStateAction<Entry[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [mode, setMode] = React.useState<"All" | Mode>("All");
  const [closing, setClosing] = React.useState(false);
  const [counted, setCounted] = React.useState("");
  const [closed, setClosed] = React.useState(false);
  const fed = React.useRef(0);

  React.useEffect(() => {
    const id = window.setInterval(() => {
      if (fed.current >= incoming.length) return;
      const next = { ...incoming[fed.current], time: nowClock() };
      fed.current += 1;
      setEntries((cur) => [...cur, next]);
    }, 9000);
    return () => window.clearInterval(id);
  }, [setEntries]);

  const live = entries.filter((e) => !e.returned);
  const by = (m: Mode) => live.filter((e) => e.mode === m).reduce((a, e) => a + e.amount, 0);
  const total = live.reduce((a, e) => a + e.amount, 0);
  const drawer = OPENING_CASH + by("Cash");
  const shown = entries.filter((e) => mode === "All" || e.mode === mode);
  const e = entries.find((x) => x.no === open) ?? null;
  const patch = (no: string, p: Partial<Entry>) => setEntries((cur) => cur.map((x) => (x.no === no ? { ...x, ...p } : x)));
  const runningAt = shown.reduce<number[]>((acc, x) => [...acc, (acc[acc.length - 1] ?? 0) + (x.returned ? 0 : x.amount)], []);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sales so far" value={inr(total)} delta="+7%" hint={`${live.length} bills`} icon={Receipt} trend={[0, 400, 1100, 1900, 2700, 3400, total]} />
        <Stat label="Drawer should hold" value={inr(drawer)} hint={`opening ${inr(OPENING_CASH)} + cash ${inr(by("Cash"))}`} icon={Wallet} tone="ok" />
        <Stat label="UPI + card" value={inr(by("UPI") + by("Card"))} hint="matched with the bank app" icon={IndianRupee} tone="info" />
        <Stat label="On khata today" value={inr(by("Khata"))} hint="regulars, pay monthly" icon={NotebookPen} tone="warn" />
      </div>

      <Panel live title={`Day book · ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}`} sub="Every bill in the order it was made. Click a line for the bill." action={<Segmented size="sm" options={["All", "Cash", "UPI", "Card", "Khata"] as const} value={mode} onChange={setMode} />}>
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <table className="w-full min-w-[720px] border-collapse text-[13.5px]" style={{ backgroundImage: "repeating-linear-gradient(180deg, transparent 0 39px, var(--d-line) 39px 40px)" }}>
            <thead>
              <tr className="border-b-2 border-d-ink/70 text-left text-[11.5px] uppercase tracking-wider text-d-mute">
                <th className="w-6 py-2" />
                <th className="py-2 font-medium">Time</th>
                <th className="py-2 font-medium">Bill</th>
                <th className="py-2 font-medium">Party</th>
                <th className="py-2 font-medium">Particulars</th>
                <th className="py-2 font-medium">Mode</th>
                <th className="py-2 text-right font-medium">Amount</th>
                <th className="border-l border-d-late/40 py-2 pl-3 text-right font-medium">Running</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((x, idx) => {
                return (
                  <tr key={x.no} onClick={() => setOpen(x.no)} className="desk-rise h-10 cursor-pointer hover:bg-d-soft/60">
                    <td className="text-center">
                      {x.schedH && (
                        <span title={x.schedH.entered ? "Register filled" : "Register details missing"} className="inline-flex h-5 w-5 items-center justify-center rounded-full border font-serif text-[11px] font-bold" style={{ borderColor: x.schedH.entered ? "var(--d-ok)" : "var(--d-warn)", color: x.schedH.entered ? "var(--d-ok)" : "var(--d-warn)" }}>
                          H
                        </span>
                      )}
                    </td>
                    <td className="font-mono text-[12px] text-d-mute">{x.time}</td>
                    <td className="font-mono text-[12px]">{x.no.slice(3)}</td>
                    <td className={x.returned ? "text-d-mute line-through" : "font-medium"}>{x.who}</td>
                    <td className={`max-w-[240px] truncate ${x.returned ? "text-d-mute line-through" : "text-d-mute"}`}>{x.items}</td>
                    <td>
                      <Pill tone={modeTone[x.mode]}>{x.mode}</Pill>
                    </td>
                    <td className={`tnum text-right font-mono ${x.returned ? "text-d-mute line-through" : ""}`}>{inr(x.amount)}</td>
                    <td className="tnum border-l border-d-late/40 pl-3 text-right font-mono text-d-mute">{mode === "All" ? inr(runningAt[idx]) : ""}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-d-ink/70">
                <td colSpan={6} className="py-2 font-serif text-[14px] font-semibold">
                  Total carried {mode !== "All" ? `(${mode})` : ""}
                </td>
                <td className="tnum py-2 text-right font-mono text-[14px] font-semibold">{inr(mode === "All" ? total : by(mode as Mode))}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-d-mute">{closed ? "Day closed and posted to Tally." : "New bills appear here as they are made at the counter."}</p>
          <Btn variant="solid" icon={BookOpen} onClick={() => setClosing(true)} disabled={closed}>
            {closed ? "Day closed" : "Close the day"}
          </Btn>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <Panel title="Today by mode">
          <Donut center={inr(total, { compact: true })} sub="today" segments={(["Cash", "UPI", "Card", "Khata"] as Mode[]).map((m) => ({ label: m, value: by(m), tone: modeTone[m] }))} />
        </Panel>
        <Panel title="Bills by hour" sub="Today vs a usual Thursday">
          <AreaChart labels={["8", "9", "10", "11", "12", "1"].map((h) => `${h}:00`)} series={[{ name: "Today", data: [1, 4, 5, 4, 0, 0], tone: "accent" }, { name: "Usual", data: [3, 9, 18, 21, 16, 11], tone: "neutral", dashed: true }]} height={170} />
        </Panel>
      </div>

      <Sheet
        open={!!e}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={e ? `${e.no} · ${e.time}` : ""}
        title={e?.who ?? ""}
        sub={e ? `${e.items} · ${inr(e.amount)}` : ""}
        footer={
          e && (
            <>
              {!e.returned && (
                <Btn
                  variant="ghost"
                  icon={Undo2}
                  onClick={() => {
                    patch(e.no, { returned: true });
                    toast("Return taken", { description: `${inr(e.amount)} back to ${e.who}. Stock added back.` });
                    desk.log(`Return on ${e.no}, ${inr(e.amount)}`, "warn");
                  }}
                >
                  Take return
                </Btn>
              )}
              <Btn
                icon={MessageCircle}
                onClick={() => {
                  toast.success("Bill sent on WhatsApp", { description: `${e.no} with GST break-up` });
                  desk.log(`${e.no} sent on WhatsApp`);
                }}
              >
                Send bill
              </Btn>
              {e.mode === "Khata" && !e.returned && (
                <Btn
                  variant="solid"
                  onClick={() => {
                    patch(e.no, { mode: "UPI" });
                    toast.success(`${e.who} paid by UPI`, { description: `${inr(e.amount)} moved off khata.` });
                    desk.log(`${e.who} paid ${inr(e.amount)} by UPI`, "ok");
                  }}
                >
                  Mark paid by UPI
                </Btn>
              )}
            </>
          )
        }
      >
        {e && (
          <div className="space-y-4">
            <KV items={[{ k: "Amount", v: inr(e.amount) }, { k: "Mode", v: <Pill tone={modeTone[e.mode]}>{e.mode}</Pill> }, { k: "GST (12% incl.)", v: inr(Math.round((e.amount * 12) / 112)) }, { k: "Status", v: e.returned ? "Returned" : "Billed" }]} />
            {e.schedH && (
              <div className="rounded-[4px] border border-d-line bg-d-sunk p-3 text-[13px]">
                <p className="font-semibold">Schedule H: {e.schedH.drug}</p>
                <p className="text-d-mute">Prescribed by {e.schedH.doctor}</p>
                {e.schedH.entered ? (
                  <p className="mt-1 text-d-ok">Entered in the register.</p>
                ) : (
                  <Btn
                    size="sm"
                    className="mt-2"
                    onClick={() => {
                      patch(e.no, { schedH: { ...e.schedH!, entered: true } });
                      toast.success("Register entry complete", { description: e.schedH!.drug });
                      desk.log(`Schedule H entry completed for ${e.who}`, "ok");
                    }}
                  >
                    Mark register filled
                  </Btn>
                )}
              </div>
            )}
          </div>
        )}
      </Sheet>

      <Modal open={closing} onOpenChange={setClosing} title="Close the day" sub="Count the drawer. We'll match it with the day book and post the day to Tally.">
        <form
          className="space-y-3"
          onSubmit={(ev) => {
            ev.preventDefault();
            const c = Number(counted) || drawer;
            const diff = c - drawer;
            setClosed(true);
            setClosing(false);
            toast.success(diff === 0 ? "Drawer matches" : `Drawer ${diff > 0 ? "over" : "short"} by ${inr(Math.abs(diff))}`, { description: `Day posted to Tally: ${inr(total)} in ${live.length} bills.` });
            desk.log(`Day closed: ${inr(total)}, drawer ${diff === 0 ? "matched" : `${diff > 0 ? "+" : "−"}${inr(Math.abs(diff))}`}`, diff === 0 ? "ok" : "warn");
          }}
        >
          <KV items={[{ k: "Opening cash", v: inr(OPENING_CASH) }, { k: "Cash sales", v: inr(by("Cash")) }, { k: "Should hold", v: inr(drawer) }, { k: "UPI + card", v: inr(by("UPI") + by("Card")) }]} />
          <Field label="Cash counted in the drawer (₹)">
            <input className={inputClass} inputMode="numeric" placeholder={String(drawer)} value={counted} onChange={(ev) => setCounted(ev.target.value.replace(/\D/g, ""))} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Btn onClick={() => setClosing(false)}>Cancel</Btn>
            <Btn variant="solid" type="submit" icon={CheckCheck}>
              Close and post
            </Btn>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ---------------- Schedule H register ---------------- */

function RegisterTab({ entries, setEntries }: { entries: Entry[]; setEntries: React.Dispatch<React.SetStateAction<Entry[]>> }) {
  const desk = useDesk();
  const hs = entries.filter((e) => e.schedH);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Schedule H bills today" value={hs.length} icon={ClipboardList} />
        <Stat label="Details missing" value={hs.filter((e) => !e.schedH!.entered).length} icon={AlertTriangle} tone="warn" />
        <Stat label="H1 sales this month" value="9" hint="all with prescription copies" icon={NotebookPen} tone="info" />
        <Stat label="Last inspection" value="Aug 2026" hint="no remarks" icon={CheckCheck} tone="ok" />
      </div>
      <Panel title="Pending entries" sub="Tick when the register line is complete">
        <Checklist
          items={hs.map((e) => ({ id: e.no, label: `${e.schedH!.drug} · ${e.who}`, sub: `${e.time} · ${e.schedH!.doctor}${e.schedH!.entered ? "" : e.schedH!.drug.includes("H1") ? " · doctor's registration number missing" : " · patient address missing"}`, done: e.schedH!.entered }))}
          onToggle={(id) => {
            setEntries((cur) => cur.map((x) => (x.no === id && x.schedH ? { ...x, schedH: { ...x.schedH, entered: !x.schedH.entered } } : x)));
            desk.log(`Register entry ${id} updated`);
          }}
        />
      </Panel>
      <Panel title="Register" sub="As the drug inspector will see it">
        <DataTable
          rows={hs}
          rowKey={(e) => e.no}
          dense
          columns={[
            { key: "t", label: "Time", render: (e) => <span className="font-mono text-[12px]">{e.time}</span> },
            { key: "p", label: "Patient", render: (e) => e.who },
            { key: "d", label: "Drug", render: (e) => e.schedH!.drug },
            { key: "doc", label: "Doctor", render: (e) => <span className="text-d-mute">{e.schedH!.doctor}</span>, wide: true },
            { key: "b", label: "Bill", render: (e) => <span className="font-mono text-[12px]">{e.no}</span>, wide: true },
            { key: "s", label: "", render: (e) => (e.schedH!.entered ? <Pill tone="ok">Complete</Pill> : <Pill tone="warn">Missing details</Pill>) },
          ]}
        />
        <Btn
          className="mt-4"
          icon={Send}
          onClick={() => {
            toast.success("Register exported", { description: "PDF in the drug inspector's format, sent to your WhatsApp." });
            desk.log("Schedule H register exported");
          }}
        >
          Export this month
        </Btn>
      </Panel>
    </div>
  );
}

/* ---------------- Distributor credit ---------------- */

function CreditTab() {
  const desk = useDesk();
  const [paid, setPaid] = React.useState<Record<string, number>>({});
  const [open, setOpen] = React.useState<Distributor | null>(null);
  const left = (d: Distributor) => d.outstanding - (paid[d.name] ?? 0);
  const total = distributors.reduce((a, d) => a + left(d), 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Owed to distributors" value={inr(total, { compact: true })} icon={Landmark} tone="late" />
        <Stat label="Past terms" value={distributors.filter((d) => d.days > d.terms && left(d) > 0).length} icon={AlertTriangle} tone="warn" />
        <Stat label="Expiry claims to set off" value={inr(distributors.reduce((a, d) => a + d.claims, 0))} icon={Undo2} tone="info" />
        <Stat label="Bank balance" value="₹2.86 L" hint="current account, 11 AM" icon={IndianRupee} tone="ok" />
      </div>
      <Panel title="Ageing">
        <AgingBar
          buckets={[
            { label: "Within terms", value: distributors.filter((d) => d.days <= d.terms).reduce((a, d) => a + left(d), 0), tone: "ok" },
            { label: "Up to 15 days late", value: distributors.filter((d) => d.days > d.terms && d.days - d.terms <= 15).reduce((a, d) => a + left(d), 0), tone: "warn" },
            { label: "More than 15 days late", value: distributors.filter((d) => d.days - d.terms > 15).reduce((a, d) => a + left(d), 0), tone: "late" },
          ]}
          format={(v) => inr(v, { compact: true })}
        />
      </Panel>
      <Panel title="Distributors" sub="Click one to pay or claim a credit note">
        <DataTable
          rows={distributors}
          rowKey={(d) => d.name}
          onRow={setOpen}
          columns={[
            { key: "n", label: "Distributor", render: (d) => <span className="font-medium">{d.name}</span>, sort: (d) => d.name },
            { key: "o", label: "Outstanding", align: "right", render: (d) => <span className="tnum font-mono">{inr(left(d))}</span>, sort: (d) => left(d) },
            { key: "d", label: "Days", align: "right", render: (d) => <span className="tnum font-mono" style={{ color: d.days > d.terms ? "var(--d-late)" : undefined }}>{d.days}</span>, sort: (d) => d.days },
            { key: "t", label: "Terms", render: (d) => `${d.terms} days`, wide: true },
            { key: "c", label: "Claims", align: "right", render: (d) => (d.claims ? <span className="tnum font-mono">{inr(d.claims)}</span> : <span className="text-d-mute">—</span>), wide: true },
            { key: "s", label: "", render: (d) => (paid[d.name] ? <Pill tone="ok">Paid</Pill> : d.days > d.terms ? <Pill tone="late">Past terms</Pill> : null) },
          ]}
        />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow="Distributor"
        title={open?.name ?? ""}
        sub={open ? `${inr(left(open))} · ${open.days} days · terms ${open.terms} days` : ""}
        footer={
          open && (
            <>
              {open.claims > 0 && (
                <Btn
                  onClick={() => {
                    toast.success("Credit note asked", { description: `${inr(open.claims)} for expired stock returned` });
                    desk.log(`Credit note asked from ${open.name}`);
                  }}
                >
                  Claim {inr(open.claims)}
                </Btn>
              )}
              <Btn
                variant="solid"
                onClick={() => {
                  const amt = open.outstanding - open.claims;
                  setPaid((p) => ({ ...p, [open.name]: open.outstanding }));
                  toast.success(`Paid ${inr(amt)} by NEFT`, { description: `${open.name}, after setting off ${inr(open.claims)} in claims` });
                  desk.log(`Paid ${open.name} ${inr(amt)}`, "ok");
                  setOpen(null);
                }}
              >
                Pay {inr(open.outstanding - open.claims)}
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Next delivery", v: open.next }, { k: "Claims to set off", v: open.claims ? inr(open.claims) : "None" }, { k: "Net to pay", v: inr(open.outstanding - open.claims) }, { k: "Credit days used", v: `${open.days} of ${open.terms}` }]} />
            <Bars height={140} format={(v) => inr(v, { compact: true })} data={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m, i) => ({ label: m, value: Math.round(open.outstanding * [0.7, 0.82, 0.76, 0.9, 0.95, 1][i]), tone: i === 5 ? "accent" : "neutral" }))} />
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Expiry shelf ---------------- */

function ExpiryTab() {
  const desk = useDesk();
  const [done, setDone] = React.useState<Set<string>>(new Set());
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Expiring in 4 months" value={inr(SHELF_VALUE)} hint={`${shelf.length} batches`} icon={CalendarClock} tone="warn" />
        <Stat label="Next month" value={shelf.filter((s) => s.months <= 1).length} hint="return this week" icon={AlertTriangle} tone="late" />
        <Stat label="Returned this year" value="₹14,800" hint="₹11,900 credited" icon={Undo2} />
        <Stat label="Written off" value="₹2,300" delta="-60%" icon={IndianRupee} tone="ok" />
      </div>
      <Panel title="Expiry shelf" sub="Sorted by month. Return it to the distributor it came from, or put it at the front of the counter.">
        <ul className="divide-y divide-d-line">
          {shelf.map((s) => (
            <li key={s.batch} className="flex flex-wrap items-center gap-3 py-3">
              <Pill tone={s.months <= 1 ? "late" : s.months <= 2 ? "warn" : "neutral"}>{s.months} mo</Pill>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold">{s.item}</p>
                <p className="text-[12px] text-d-mute">
                  Batch {s.batch} · {s.qty} × {inr(s.mrp)} · {s.from}
                </p>
              </div>
              <span className="tnum font-mono text-[13px]">{inr(s.qty * s.mrp)}</span>
              {done.has(s.batch) ? (
                <Pill tone="info">Done</Pill>
              ) : (
                <>
                  <Btn
                    size="sm"
                    onClick={() => {
                      setDone((d) => new Set(d).add(s.batch));
                      toast("Moved to the front counter", { description: s.item });
                      desk.log(`${s.item} moved to the front counter`);
                    }}
                  >
                    Front counter
                  </Btn>
                  <Btn
                    size="sm"
                    variant="solid"
                    onClick={() => {
                      setDone((d) => new Set(d).add(s.batch));
                      toast.success("Return note made", { description: `${s.item} to ${s.from}, ${inr(s.qty * s.mrp)}` });
                      desk.log(`Expiry return: ${s.item} to ${s.from}`);
                    }}
                  >
                    Return
                  </Btn>
                </>
              )}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

/* ---------------- Regular patients ---------------- */

function RegularsTab() {
  const desk = useDesk();
  const [list, setList] = React.useState(regulars);
  const [reminded, setReminded] = React.useState<Set<string>>(new Set());
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Regulars" value="86" hint="come every month" icon={HeartHandshake} />
        <Stat label="Khata outstanding" value={inr(list.reduce((a, r) => a + r.khata, 0))} icon={NotebookPen} tone="warn" />
        <Stat label="Refills late" value={list.filter((r) => r.due < 0).length} icon={AlertTriangle} tone="late" />
        <Stat label="Regulars' share of sales" value="58%" icon={Repeat} tone="ok" />
      </div>
      <Panel title="Regulars" sub="Refill dates and khata. Remind by WhatsApp voice note or settle the khata.">
        <DataTable
          rows={list}
          rowKey={(r) => r.name}
          columns={[
            { key: "n", label: "Patient", render: (r) => <span className="font-medium">{r.name}</span>, sort: (r) => r.name },
            { key: "a", label: "Area", render: (r) => <span className="text-d-mute">{r.area}</span>, wide: true },
            { key: "m", label: "Medicines", render: (r) => r.meds, wide: true },
            { key: "d", label: "Refill", render: (r) => <span className="font-mono text-[12px]" style={{ color: r.due < 0 ? "var(--d-late)" : undefined }}>{r.due < 0 ? `${-r.due}d late` : r.due === 0 ? "today" : `in ${r.due}d`}</span>, sort: (r) => r.due },
            { key: "k", label: "Khata", align: "right", render: (r) => <span className="tnum font-mono">{r.khata ? inr(r.khata) : "—"}</span>, sort: (r) => r.khata },
            {
              key: "x",
              label: "",
              align: "right",
              render: (r) => (
                <span className="inline-flex gap-1.5">
                  {reminded.has(r.name) ? (
                    <Pill tone="info">Reminded</Pill>
                  ) : (
                    <Btn
                      size="sm"
                      variant="soft"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        setReminded((s) => new Set(s).add(r.name));
                        toast.success(`Reminder sent to ${r.name}`, { description: "Voice note in Kannada from Nagaraj." });
                        desk.log(`Refill reminder to ${r.name}`);
                      }}
                    >
                      Remind
                    </Btn>
                  )}
                  {r.khata > 0 && (
                    <Btn
                      size="sm"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        setList((cur) => cur.map((x) => (x.name === r.name ? { ...x, khata: 0 } : x)));
                        toast.success(`${r.name} settled ${inr(r.khata)}`);
                        desk.log(`${r.name} settled khata ${inr(r.khata)}`, "ok");
                      }}
                    >
                      Settle
                    </Btn>
                  )}
                </span>
              ),
            },
          ]}
        />
      </Panel>
      <Panel title="Khata by patient">
        <HBars format={(v) => inr(v)} data={list.filter((r) => r.khata).sort((a, b) => b.khata - a.khata).map((r) => ({ label: r.name, value: r.khata, tone: r.due < 0 ? "late" : "warn" }))} />
      </Panel>
    </div>
  );
}
