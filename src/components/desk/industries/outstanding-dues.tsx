"use client";

import * as React from "react";
import { toast } from "sonner";
import { cn } from "cn";
import {
  AlertTriangle,
  Ban,
  BellRing,
  Bot,
  CalendarCheck,
  CheckCheck,
  FileWarning,
  Handshake,
  IndianRupee,
  MessageCircle,
  Phone,
  Plug,
  ReceiptText,
  ScrollText,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Bars } from "../charts";
import { AgingBar, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, Field, inputClass, inr, KV, Meter, Modal, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Vasudha Build Mart, Belagavi. Fictional building materials
   dealer (cement, TMT, tiles, plumbing) selling on credit to builders,
   contractors, retailers and house owners. Ageing buckets in days.
   Total ₹27.17 L: 0–30 ₹11.71 L, 31–60 ₹8.01 L, 61–90 ₹4.51 L, 90+ ₹2.94 L.
   ============================================================ */

const BUCKETS = ["0–30", "31–60", "61–90", "90+"] as const;
const bucketTone: Tone[] = ["ok", "info", "warn", "late"];
const bucketAge = [18, 46, 74, 112];

type Promise2Pay = { date: string; amount: number; state: "Due" | "Kept" | "Broken" };
type Party = { id: string; name: string; kind: "Builder" | "Contractor" | "Retailer" | "House owner" | "Society"; town: string; phone: string; b: [number, number, number, number]; limit: number; lastPay: string; promises: Promise2Pay[]; bounced?: number; hold?: boolean; habit: string };

const seedParties: Party[] = [
  { id: "P01", name: "Hiremath Constructions", kind: "Builder", town: "Belagavi", phone: "94481 20563", b: [180000, 240000, 95000, 0], limit: 600000, lastPay: "₹1.5 L on 2 Dec", promises: [{ date: "Sat 19 Dec", amount: 200000, state: "Due" }, { date: "28 Nov", amount: 150000, state: "Kept" }], habit: "Pays in big lumps after their own buyer instalments" },
  { id: "P02", name: "Patil Brothers Contractors", kind: "Contractor", town: "Belagavi", phone: "98450 31187", b: [62000, 88000, 120000, 46000], limit: 300000, lastPay: "₹40,000 on 14 Nov", promises: [{ date: "9 Dec", amount: 88000, state: "Broken" }], bounced: 88000, habit: "Cheque of ₹88,000 bounced on 9 Dec, still buying on credit" },
  { id: "P03", name: "Shri Siddharoodh Traders", kind: "Retailer", town: "Gokak", phone: "99016 44210", b: [140000, 30000, 0, 0], limit: 250000, lastPay: "₹95,000 on 10 Dec", promises: [], habit: "Regular, pays every 30–35 days by RTGS" },
  { id: "P04", name: "Kulkarni Developers", kind: "Builder", town: "Belagavi", phone: "94483 70922", b: [320000, 210000, 0, 0], limit: 800000, lastPay: "₹3.2 L on 21 Nov", promises: [{ date: "Tue 22 Dec", amount: 210000, state: "Due" }], habit: "Good payer, slow approvals at their head office" },
  { id: "P05", name: "Mahantesh Angadi", kind: "Contractor", town: "Hukkeri", phone: "97411 08345", b: [18000, 22000, 31000, 0], limit: 75000, lastPay: "₹10,000 cash on 30 Nov", promises: [{ date: "15 Dec", amount: 31000, state: "Broken" }, { date: "1 Dec", amount: 20000, state: "Broken" }], habit: "Small, steady, but two promises broken this month" },
  { id: "P06", name: "Desai Infra Projects", kind: "Builder", town: "Belagavi", phone: "98860 52219", b: [0, 0, 145000, 210000], limit: 400000, lastPay: "₹60,000 on 12 Aug", promises: [{ date: "30 Nov", amount: 100000, state: "Broken" }], hold: true, habit: "Project stalled. No payment in 128 days. Supply stopped." },
  { id: "P07", name: "Naik Hardware & Sanitary", kind: "Retailer", town: "Khanapur", phone: "90082 61740", b: [56000, 0, 0, 0], limit: 150000, lastPay: "₹72,000 on 25 Nov", promises: [], habit: "Pays within terms, UPI" },
  { id: "P08", name: "Jadhav Builders", kind: "Builder", town: "Nipani", phone: "94480 99613", b: [95000, 110000, 60000, 0], limit: 350000, lastPay: "₹50,000 on 1 Dec", promises: [{ date: "Mon 21 Dec", amount: 110000, state: "Due" }, { date: "10 Dec", amount: 110000, state: "Broken" }], habit: "Promises often, pays about half of what is promised" },
  { id: "P09", name: "Sai Ram Tiles Gallery", kind: "Retailer", town: "Belagavi", phone: "96633 18402", b: [40000, 26000, 0, 0], limit: 120000, lastPay: "₹30,000 on 8 Dec", promises: [], habit: "Regular" },
  { id: "P10", name: "Shetty Civil Works", kind: "Contractor", town: "Belagavi", phone: "98441 77350", b: [260000, 0, 0, 0], limit: 400000, lastPay: "₹2.1 L on 18 Nov", promises: [{ date: "5 Jan", amount: 260000, state: "Due" }], habit: "Government contract. Pays when their bill clears." },
  { id: "P11", name: "Kittur Rani Housing Society", kind: "Society", town: "Belagavi", phone: "83109 40551", b: [0, 75000, 0, 0], limit: 100000, lastPay: "₹40,000 on 2 Oct", promises: [{ date: "Sun 20 Dec", amount: 75000, state: "Due" }], habit: "Treasurer signs cheques after the monthly meeting" },
  { id: "P12", name: "Ramesh Hosamani", kind: "House owner", town: "Bailhongal", phone: "77953 21068", b: [0, 0, 0, 38000], limit: 0, lastPay: "₹1.2 L on 3 Jul", promises: [{ date: "31 Oct", amount: 38000, state: "Broken" }], habit: "House finished. Balance for the last tile load disputed." },
];

const total = (p: Party) => p.b.reduce((a, v) => a + v, 0);
const oldest = (p: Party) => (p.b[3] ? 3 : p.b[2] ? 2 : p.b[1] ? 1 : 0);

type Cheque = { no: string; party: string; bank: string; amount: number; date: string; state: "In hand" | "Deposited" | "Cleared" | "Bounced" };
const seedCheques: Cheque[] = [
  { no: "004418", party: "Kulkarni Developers", bank: "Canara Bank", amount: 210000, date: "22 Dec", state: "In hand" },
  { no: "118742", party: "Kittur Rani Housing Society", bank: "PKGB", amount: 75000, date: "20 Dec", state: "In hand" },
  { no: "552190", party: "Shri Siddharoodh Traders", bank: "Karnataka Bank", amount: 95000, date: "10 Dec", state: "Cleared" },
  { no: "302215", party: "Patil Brothers Contractors", bank: "Belgaum DCC Bank", amount: 88000, date: "9 Dec", state: "Bounced" },
  { no: "771034", party: "Jadhav Builders", bank: "SBI Nipani", amount: 50000, date: "1 Dec", state: "Cleared" },
  { no: "660981", party: "Hiremath Constructions", bank: "HDFC", amount: 150000, date: "2 Dec", state: "Cleared" },
  { no: "009977", party: "Jadhav Builders", bank: "SBI Nipani", amount: 60000, date: "24 Dec", state: "In hand" },
  { no: "404112", party: "Desai Infra Projects", bank: "Axis", amount: 60000, date: "12 Aug", state: "Cleared" },
];

type Rule = { id: string; day: string; what: string; tone: string; on: boolean; sent: number };
const seedRules: Rule[] = [
  { id: "r1", day: "Bill day", what: "Bill copy and UPI link on WhatsApp", tone: "Friendly", on: true, sent: 412 },
  { id: "r2", day: "Day 25", what: "Gentle reminder before the 30-day term ends", tone: "Gentle", on: true, sent: 96 },
  { id: "r3", day: "Day 35", what: "Statement with all open bills", tone: "Plain", on: true, sent: 41 },
  { id: "r4", day: "Day 50", what: "Firm reminder and ask for a payment date", tone: "Firm", on: true, sent: 18 },
  { id: "r5", day: "Day 65", what: "Owner calls; Nagaraj gets a task", tone: "Personal", on: true, sent: 7 },
  { id: "r6", day: "Day 80", what: "Credit hold: no new supply until paid", tone: "Final", on: false, sent: 2 },
];

const collectedWeeks = ["W1 Nov", "W2", "W3", "W4", "W1 Dec", "W2", "W3"];
const collected = [5.2, 6.1, 4.8, 7.4, 6.6, 5.9, 4.1];
const billed = [6.8, 6.5, 6.0, 7.1, 7.6, 6.9, 5.2];

const team: TeamMember[] = [
  { name: "Nagaraj Kadadi", role: "Owner", status: "Busy", load: 86, focus: "Desai Infra and the Patil bounce", tasks: [{ title: "Call Patil Brothers about the bounced cheque", due: "11:00" }, { title: "Lawyer on Desai notice", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2004" },
  { name: "Savita Kulkarni", role: "Accounts and collections", status: "On floor", load: 82, focus: "Promises due this week: ₹5.95 L", tasks: [{ title: "Confirm Hiremath RTGS for Saturday", due: "12:00" }, { title: "Deposit Kittur Rani cheque", due: "Sun" }], week: [1, 1, 1, 1, 1, 1], since: "2013" },
  { name: "Prashant Naik", role: "Sales, builders", status: "In field", load: 74, focus: "Collects from Nipani and Hukkeri on the way", tasks: [{ title: "Collect from Mahantesh Angadi", due: "3:00" }], week: [1, 1, 1, 1, 1, 0], since: "2016" },
  { name: "Rohan Jadhav", role: "Counter and billing", status: "On floor", load: 68, focus: "Checks credit before every bill", tasks: [{ title: "Hold billing for Patil Brothers over ₹3 L", due: "now" }], week: [1, 1, 1, 1, 1, 1], since: "2020" },
];

const agents: WorkforceAgent[] = [
  { name: "Dues Reminder", role: "Sends the right reminder on the right day, in Kannada, Marathi or English", icon: BellRing, status: "Running", runsToday: 23, hoursSaved: 4.5, accuracy: 95, last: "8 min ago", skills: ["Tally ageing", "WhatsApp", "Languages"], schedule: "Daily 10 AM and 5 PM", log: ["23 reminders sent this morning, 17 read", "Statement to Jadhav Builders in Marathi", "Day 50 firm note to Hiremath for ₹95,000"] },
  { name: "Promise Keeper", role: "Logs every promise to pay and checks it against the bank", icon: Handshake, status: "Needs you", runsToday: 6, hoursSaved: 2.5, accuracy: 93, last: "1 h ago", skills: ["Bank feed", "Promises", "Follow-up"], schedule: "Every 2 hours", inbox: [{ title: "Mahantesh Angadi broke a second promise", detail: "₹31,000 promised for 15 Dec. Suggest credit hold until ₹40,000 is paid." }], log: ["4 promises due this week, ₹5.95 L", "Jadhav paid half of last promise", "Hiremath confirmed RTGS for Saturday"] },
  { name: "Credit Guard", role: "Stops a bill at the counter when a party is over limit or over 80 days", icon: Ban, status: "Needs you", runsToday: 11, hoursSaved: 2, accuracy: 97, last: "22 min ago", skills: ["Credit limits", "Billing", "Owner override"], schedule: "On every bill", inbox: [{ title: "Patil Brothers want ₹48,000 of TMT on credit", detail: "Already ₹3.16 L against ₹3 L limit and a bounced cheque. Allow only against cash or a fresh cheque." }], log: ["Blocked a ₹22,000 bill for Desai Infra", "Allowed Kulkarni over limit with owner OK", "Flagged Patil Brothers over limit"] },
  { name: "Cheque Watcher", role: "Tracks post-dated cheques, deposit dates and bounces", icon: ReceiptText, status: "Running", runsToday: 3, hoursSaved: 1.5, accuracy: 99, last: "this morning", skills: ["PDC register", "Bank feed", "Section 138 dates"], schedule: "Daily 9 AM", log: ["2 cheques to deposit by 22 Dec", "Patil bounce: legal notice window ends 8 Jan", "₹3.45 L of cheques in hand"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Bills, receipts and party ledgers, both ways.", synced: "4 min ago", records: "312 parties", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Reminders, statements and payment links.", synced: "just now", records: "1,120 chats", mark: "W", color: "#1f9d55" },
  { name: "Bank feed (Karnataka Bank)", category: "Banking", status: "Syncing", detail: "RTGS, UPI and cheque credits matched to parties.", synced: "live", records: "86 credits this month", mark: "KB", color: "#7a1f2b" },
  { name: "UPI collect links", category: "Payments", status: "Connected", detail: "Every reminder carries a pay link.", synced: "10:12 AM", records: "₹4.2 L via links", mark: "U", color: "#334155" },
  { name: "Billing counter", category: "Sales", status: "Connected", detail: "Credit Guard checks limits before printing.", synced: "live", records: "38 bills today", mark: "BC", color: "#b91c1c" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "outstanding-dues",
  company: "Vasudha Build Mart",
  brand: "Vasudha",
  city: "Belagavi",
  state: "KA",
  icon: ScrollText,
  tagline: "Cement, steel, tiles and plumbing · 312 credit parties · ₹27 L on the books",
  owner: { name: "Nagaraj Kadadi", first: "Nagaraj", initials: "NK", role: "Owner" },
  theme: {
    variant: "ledger",
    paper: "#f6f3ee",
    panel: "#fffcf7",
    sunk: "#eee8de",
    ink: "#1f2430",
    mute: "#69676a",
    line: "#e2dacd",
    accent: "#b91c1c",
    accentInk: "#ffffff",
    soft: "#f8e4e1",
    ok: "#2f7d4f",
    warn: "#b7791f",
    late: "#9b1c45",
    info: "#334155",
    heading: "serif",
  },
  agenda: [
    { at: 10, title: "Reminders go out", detail: "23 parties on WhatsApp", tone: "info", module: "rules" },
    { at: 11, title: "Patil Brothers call", detail: "₹88,000 cheque bounced 9 Dec", tone: "late", module: "cheques" },
    { at: 12, title: "Confirm Saturday RTGS", detail: "Hiremath, ₹2 L promised", tone: "accent", module: "promises" },
    { at: 16, title: "Lawyer on Desai Infra", detail: "₹3.55 L, 128 days", tone: "late", module: "ledger" },
    { at: 17, title: "Second reminder round", detail: "Unread messages only", tone: "neutral", module: "rules" },
  ],
  activity: [
    { time: "11:18 AM", text: "Credit Guard stopped a ₹48,000 TMT bill for Patil Brothers", tone: "late" },
    { time: "10:46 AM", text: "Naik Hardware paid ₹56,000 by UPI link", tone: "ok" },
    { time: "10:12 AM", text: "Dues Reminder sent 23 reminders, 17 read", tone: "info" },
    { time: "9:40 AM", text: "Hiremath Constructions confirmed ₹2 L RTGS for Saturday", tone: "ok" },
    { time: "9:05 AM", text: "Promise Keeper: Mahantesh Angadi missed ₹31,000 promise", tone: "warn" },
  ],
  asks: [
    { q: "How much is outstanding and how old is it?", a: "₹27.17 L across the 12 parties on the ledger.\n\n• 0–30 days: ₹11.71 L\n• 31–60 days: ₹8.01 L\n• 61–90 days: ₹4.51 L\n• Over 90 days: ₹2.94 L\n\n₹7.45 L is past 60 days. Three parties hold most of the old money: Desai Infra (₹3.55 L, no payment in 128 days), Patil Brothers (₹1.66 L over 60, plus a bounced cheque) and Jadhav Builders (₹60,000).", sources: ["Ageing ledger", "Tally"] },
    { q: "Who promised to pay this week?", a: "Four promises worth ₹5.95 L by Tuesday:\n• Hiremath Constructions ₹2 L RTGS on Saturday (confirmed this morning)\n• Kittur Rani Housing Society ₹75,000 cheque on Sunday (in hand)\n• Jadhav Builders ₹1.1 L on Monday (broke the last one, paid half)\n• Kulkarni Developers ₹2.1 L cheque on Tuesday (in hand)\n\nBased on history, expect about ₹5.4 L to actually land.", sources: ["Promises", "Promise Keeper"] },
    { q: "What do I do about Patil Brothers?", a: "They owe ₹3.16 L against a ₹3 L limit, and their ₹88,000 cheque bounced on 9 Dec. They tried to buy ₹48,000 of TMT on credit this morning and Credit Guard stopped it.\n\nSuggested: supply only against cash or a fresh cheque, call today, and send the Section 138 notice before 8 Jan if the ₹88,000 isn't paid. The 30-day notice window counts from the bank memo date.", sources: ["Cheques", "Credit Guard"] },
    { q: "Are we collecting as fast as we bill?", a: "Not quite. Over the last seven weeks we billed ₹46.1 L and collected ₹40.1 L, so dues grew by about ₹6 L. The gap is mostly two builders (Desai and Patil). Turning on the Day 80 credit hold rule would have stopped ₹1.4 L of new supply to them.", sources: ["Bank feed", "Tally"] },
    { q: "Draft a firm reminder to Jadhav Builders", a: "Draft (not sent), in Marathi on WhatsApp, English below:\n\n“Namaskar Jadhav saheb, your account with Vasudha Build Mart shows ₹2,65,000 open, of which ₹1,70,000 is over 30 days. You had promised ₹1,10,000 on 10 Dec and we received ₹50,000. Please confirm Monday's ₹1,10,000; the ₹60,000 cheque dated 24 Dec is with us. New orders above ₹50,000 will need part advance till then. Savita, Vasudha Build Mart”", sources: ["Ageing ledger", "Promises"] },
  ],
  run: {
    label: "Runs at 10 AM and 5 PM. You can run it now.",
    title: "Dues Reminder",
    steps: [
      { text: "Read party ledgers and open bills from Tally", result: "312 parties, 12 with dues past 30 days" },
      { text: "Match this morning's bank credits", result: "Naik Hardware ₹56,000 cleared, 1 bill closed" },
      { text: "Check promises and cheques due", result: "4 promises (₹5.95 L), 3 cheques to deposit" },
      { text: "Pick each party's reminder by age and habit", result: "14 gentle, 6 firm, 3 owner calls" },
      { text: "Draft messages in each party's language", result: "23 drafts in Kannada, Marathi and English" },
    ],
    outcome: "23 reminders are ready. Three need the owner: Patil Brothers (bounced cheque), Desai Infra (128 days) and Mahantesh Angadi (two broken promises). Turning on the Day 80 credit hold protects about ₹1.4 L a month.",
    actions: ["Send 23 reminders", "Call Patil Brothers", "Brief the lawyer on Desai", "Turn on Day 80 credit hold"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function OutstandingDuesDesk() {
  const [parties, setParties] = React.useState(seedParties);
  const [cheques, setCheques] = React.useState(seedCheques);
  const old = parties.filter((p) => p.b[2] + p.b[3] > 0).length;
  const due = parties.flatMap((p) => p.promises).filter((x) => x.state === "Due").length;

  const modules: DeskModule[] = [
    {
      id: "ledger",
      label: "Ageing ledger",
      group: "Dues",
      count: old,
      title: "Ageing ledger",
      blurb: "Every party's dues split by age, with promises, bounces and holds written in the margin",
      icon: ScrollText,
      notes: ["Each line is a party. The four columns are how old their unpaid bills are; darker ink means more money.", "Margin notes show a promise to pay, a bounced cheque or a credit hold.", "Click a party to see bills, log a promise, send a reminder or stop supply."],
      render: () => <LedgerHome parties={parties} setParties={setParties} />,
    },
    { id: "promises", label: "Promises to pay", group: "Dues", count: due, title: "Promises to pay", blurb: "Who promised what, by when, and who keeps their word", icon: Handshake, render: () => <PromisesTab parties={parties} setParties={setParties} /> },
    { id: "cheques", label: "Cheques", group: "Dues", count: cheques.filter((c) => c.state === "Bounced" || c.state === "In hand").length, title: "Cheque register", blurb: "Post-dated cheques in hand, deposits and bounces", icon: ReceiptText, render: () => <ChequesTab cheques={cheques} setCheques={setCheques} /> },
    { id: "rules", label: "Auto-reminders", group: "Dues", title: "Auto-reminders on WhatsApp", blurb: "Which reminder goes out on which day, and what it did", icon: BellRing, render: () => <RulesTab /> },
    { id: "team", label: "People", group: "Office", title: "People", blurb: "Accounts, counter and sales: who is chasing what", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", group: "Office", title: "Agents", blurb: "Four AI agents reminding, tracking promises and guarding credit", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", group: "Office", title: "Connections", blurb: "Tally, the bank feed, WhatsApp and the billing counter", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- 01 Ageing ledger ---------------- */

type Filter = "All parties" | "Over 60 days" | "Promised" | "Bounced or held";

function LedgerHome({ parties, setParties }: { parties: Party[]; setParties: React.Dispatch<React.SetStateAction<Party[]>> }) {
  const desk = useDesk();
  const [filter, setFilter] = React.useState<Filter>("All parties");
  const [open, setOpen] = React.useState<string | null>(null);
  const [promiseFor, setPromiseFor] = React.useState<Party | null>(null);
  const [pDate, setPDate] = React.useState("Mon 21 Dec");
  const [pAmt, setPAmt] = React.useState("50000");
  const landed = useDrift(56000, 1500, 3200);
  const party = parties.find((p) => p.id === open) ?? null;
  const sums = BUCKETS.map((_, i) => parties.reduce((a, p) => a + p.b[i], 0));
  const grand = sums.reduce((a, v) => a + v, 0);
  const max = Math.max(...parties.flatMap((p) => p.b));
  const shown = parties
    .filter((p) => (filter === "Over 60 days" ? p.b[2] + p.b[3] > 0 : filter === "Promised" ? p.promises.some((x) => x.state === "Due") : filter === "Bounced or held" ? p.bounced || p.hold : true))
    .sort((a, b) => oldest(b) - oldest(a) || total(b) - total(a));

  function update(id: string, fn: (p: Party) => Party, msg: string, tone: Tone = "ok") {
    setParties((cur) => cur.map((p) => (p.id === id ? fn(p) : p)));
    toast.success(msg);
    desk.log(msg, tone);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total outstanding" value={inr(grand, { compact: true })} delta="+₹6 L" deltaGood={false} hint="in 7 weeks" icon={IndianRupee} tone="warn" trend={[21.1, 22.4, 23.0, 24.2, 25.1, 26.3, grand / 1e5]} />
        <Stat label="Over 60 days" value={inr(sums[2] + sums[3], { compact: true })} hint={`${parties.filter((p) => p.b[2] + p.b[3] > 0).length} parties`} icon={AlertTriangle} tone="late" />
        <Stat label="Promised this week" value={inr(parties.flatMap((p) => p.promises).filter((x) => x.state === "Due" && !x.date.includes("Jan")).reduce((a, x) => a + x.amount, 0), { compact: true })} hint="4 promises by Tuesday" icon={Handshake} tone="info" />
        <Stat label="Landed today" value={inr(landed)} hint="UPI and RTGS, bank feed" icon={CheckCheck} tone="ok" />
      </div>
      <Panel
        live
        title="Ageing ledger"
        sub="Party by party, oldest money first. Click a line."
        action={<Segmented size="sm" options={["All parties", "Over 60 days", "Promised", "Bounced or held"] as const} value={filter} onChange={setFilter} />}
      >
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <table className="w-full min-w-[760px] border-collapse text-[13px]">
            <thead>
              <tr className="border-b-2 border-d-ink/70 font-serif text-[12.5px] italic text-d-mute">
                <th className="py-2 pr-3 text-left font-normal">Party</th>
                {BUCKETS.map((b) => (
                  <th key={b} className="w-[112px] px-2 py-2 text-right font-normal">
                    {b} days
                  </th>
                ))}
                <th className="w-[110px] px-2 py-2 text-right font-normal">Balance</th>
                <th className="py-2 pl-3 text-left font-normal">Margin</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => {
                const t = total(p);
                const over = p.limit > 0 && t > p.limit;
                const next = p.promises.find((x) => x.state === "Due");
                const broken = p.promises.filter((x) => x.state === "Broken").length;
                return (
                  <tr key={p.id} onClick={() => setOpen(p.id)} className="cursor-pointer border-b border-d-line transition-colors hover:bg-d-sunk/70">
                    <td className="py-2.5 pr-3">
                      <span className="block font-serif text-[14.5px] font-semibold leading-tight">{p.name}</span>
                      <span className="block text-[11.5px] text-d-mute">{p.kind} · {p.town}</span>
                    </td>
                    {p.b.map((v, i) => (
                      <td key={i} className="relative px-2 py-2.5 text-right">
                        {v > 0 && <span className="absolute inset-y-1.5 right-1 rounded-[2px]" style={{ width: `${Math.max(8, (v / max) * 100)}%`, background: `color-mix(in oklab, var(--d-${bucketTone[i]}) ${12 + i * 6}%, transparent)` }} />}
                        <span className={cn("tnum relative font-mono text-[12.5px]", v === 0 ? "text-d-line" : i >= 2 ? "font-semibold" : "")} style={{ color: v && i >= 2 ? `var(--d-${bucketTone[i]})` : undefined }}>
                          {v ? inr(v) : "—"}
                        </span>
                      </td>
                    ))}
                    <td className="px-2 py-2.5 text-right">
                      <span className={cn("tnum font-mono text-[13px] font-semibold", over && "text-d-late")}>{inr(t)}</span>
                      {p.limit > 0 && <Meter className="mt-1" height={3} value={t} max={p.limit} tone={over ? "late" : "info"} />}
                    </td>
                    <td className="py-2.5 pl-3">
                      <span className="flex flex-wrap gap-1">
                        {p.hold && <Pill tone="late">Supply stopped</Pill>}
                        {p.bounced && <Pill tone="late">Bounced {inr(p.bounced)}</Pill>}
                        {next && <Pill tone="info">Promised {next.date.replace(/^\w{3} /, "")}</Pill>}
                        {broken > 1 && <Pill tone="warn">{broken} broken</Pill>}
                        {over && !p.hold && <Pill tone="warn">Over limit</Pill>}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-d-ink/70 font-semibold">
                <td className="py-2.5 pr-3 font-serif italic">Carried total</td>
                {sums.map((s, i) => (
                  <td key={i} className="tnum px-2 py-2.5 text-right font-mono text-[12.5px]" style={{ color: i >= 2 ? `var(--d-${bucketTone[i]})` : undefined }}>
                    {inr(s)}
                  </td>
                ))}
                <td className="tnum px-2 py-2.5 text-right font-mono text-[13px]">{inr(grand)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="mt-4">
          <AgingBar buckets={BUCKETS.map((b, i) => ({ label: `${b} days`, value: sums[i], tone: bucketTone[i] }))} format={(v) => inr(v, { compact: true })} />
        </div>
      </Panel>
      <Sheet
        open={!!party}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={party ? `${party.kind} · ${party.town} · limit ${party.limit ? inr(party.limit) : "cash only"}` : ""}
        title={party?.name ?? ""}
        sub={party ? `${inr(total(party))} open · last paid ${party.lastPay}` : ""}
        footer={
          party && (
            <>
              <Btn icon={Phone} onClick={() => toast(`Calling ${party.name}`, { description: party.phone })}>Call</Btn>
              {party.hold ? (
                <Btn onClick={() => update(party.id, (p) => ({ ...p, hold: false }), `Supply reopened for ${party.name}`, "info")}>Reopen supply</Btn>
              ) : (
                <Btn variant="danger" icon={Ban} onClick={() => update(party.id, (p) => ({ ...p, hold: true }), `Credit hold on ${party.name}`, "late")}>Stop supply</Btn>
              )}
              <Btn variant="solid" icon={Handshake} onClick={() => setPromiseFor(party)}>Log promise</Btn>
            </>
          )
        }
      >
        {party && (
          <div className="space-y-5">
            <AgingBar buckets={BUCKETS.map((b, i) => ({ label: b, value: party.b[i], tone: bucketTone[i] }))} format={(v) => inr(v, { compact: true })} />
            <div>
              <p className="mb-2 font-serif text-[13px] italic text-d-mute">Open bills</p>
              <ul className="divide-y divide-d-line rounded-[4px] border border-d-line">
                {party.b.map((v, i) =>
                  v ? (
                    <li key={i} className="flex items-center justify-between px-3 py-2 text-[13px]">
                      <span className="font-mono text-[12px]">VBM/26-27/{(3140 - bucketAge[i] * 3 + Number(party.id.slice(1))).toString()}</span>
                      <span className="text-d-mute">{bucketAge[i]} days</span>
                      <span className="tnum font-mono font-semibold">{inr(v)}</span>
                    </li>
                  ) : null,
                )}
              </ul>
            </div>
            <div>
              <p className="mb-2 font-serif text-[13px] italic text-d-mute">Promises</p>
              {party.promises.length === 0 ? (
                <p className="text-[12.5px] text-d-mute">No promises logged. Pays on terms.</p>
              ) : (
                <ul className="space-y-1.5">
                  {party.promises.map((x, i) => (
                    <li key={i} className="flex items-center gap-3 rounded-[4px] border border-d-line px-3 py-2 text-[13px]">
                      <span className="flex-1">{x.date}</span>
                      <span className="tnum font-mono">{inr(x.amount)}</span>
                      <Pill tone={x.state === "Kept" ? "ok" : x.state === "Broken" ? "late" : "info"}>{x.state}</Pill>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="rounded-[4px] bg-d-soft p-3 text-[13px] leading-relaxed">
              <span className="mb-1 block font-mono text-[10.5px] uppercase tracking-wider text-d-accent">How they pay</span>
              {party.habit}
            </p>
            <div className="flex flex-wrap gap-2">
              {(["Gentle", "Firm", "Final"] as const).map((tone) => (
                <Btn
                  key={tone}
                  size="sm"
                  icon={MessageCircle}
                  onClick={() => {
                    toast.success(`${tone} reminder sent`, { description: `${party.name} · ${inr(total(party))} with UPI link` });
                    desk.log(`${tone} reminder sent to ${party.name} for ${inr(total(party))}`, tone === "Final" ? "late" : "info");
                  }}
                >
                  {tone} reminder
                </Btn>
              ))}
            </div>
          </div>
        )}
      </Sheet>
      <Modal open={!!promiseFor} onOpenChange={(o) => !o && setPromiseFor(null)} title="Log a promise to pay" sub={promiseFor?.name}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="By">
              <select className={inputClass} value={pDate} onChange={(e) => setPDate(e.target.value)}>
                {["Sat 19 Dec", "Mon 21 Dec", "Tue 22 Dec", "Thu 24 Dec", "31 Dec", "5 Jan"].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </Field>
            <Field label="Amount (₹)">
              <input className={inputClass} value={pAmt} onChange={(e) => setPAmt(e.target.value.replace(/\D/g, ""))} />
            </Field>
          </div>
          <p className="text-[12px] text-d-mute">Promise Keeper checks the bank on that date and reminds them the evening before.</p>
          <div className="flex justify-end gap-2 pt-1">
            <Btn onClick={() => setPromiseFor(null)}>Cancel</Btn>
            <Btn
              variant="solid"
              disabled={!Number(pAmt)}
              onClick={() => {
                if (!promiseFor) return;
                update(promiseFor.id, (p) => ({ ...p, promises: [{ date: pDate, amount: Number(pAmt), state: "Due" }, ...p.promises] }), `${promiseFor.name} promised ${inr(Number(pAmt))} by ${pDate}`, "info");
                setPromiseFor(null);
              }}
            >
              Save promise
            </Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ---------------- 02 Promises ---------------- */

function PromisesTab({ parties, setParties }: { parties: Party[]; setParties: React.Dispatch<React.SetStateAction<Party[]>> }) {
  const desk = useDesk();
  const rows = parties.flatMap((p) => p.promises.map((x, i) => ({ key: `${p.id}-${i}`, i, party: p, ...x })));
  const kept = rows.filter((r) => r.state === "Kept").length;
  const broken = rows.filter((r) => r.state === "Broken").length;
  function mark(pid: string, idx: number, state: Promise2Pay["state"]) {
    const p = parties.find((x) => x.id === pid)!;
    setParties((cur) => cur.map((x) => (x.id === pid ? { ...x, promises: x.promises.map((pr, j) => (j === idx ? { ...pr, state } : pr)) } : x)));
    toast.success(`${p.name}: promise ${state.toLowerCase()}`);
    desk.log(`${p.name} promise marked ${state.toLowerCase()}`, state === "Kept" ? "ok" : "late");
  }
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Open promises" value={rows.filter((r) => r.state === "Due").length} hint={inr(rows.filter((r) => r.state === "Due").reduce((a, r) => a + r.amount, 0))} icon={CalendarCheck} tone="info" />
        <Stat label="Kept, last 60 days" value={`${kept} of ${kept + broken}`} icon={CheckCheck} tone="ok" />
        <Stat label="Broken" value={broken} hint="Angadi and Jadhav repeat" icon={FileWarning} tone="late" />
      </div>
      <Panel title="Promise book" sub="Mark a promise kept or broken when the date comes">
        <DataTable
          rows={rows}
          rowKey={(r) => r.key}
          filter={{ get: (r) => r.state, options: ["Due", "Kept", "Broken"] }}
          search={(r) => r.party.name}
          searchPlaceholder="Search party"
          columns={[
            { key: "p", label: "Party", render: (r) => <span className="font-medium">{r.party.name}</span>, sort: (r) => r.party.name },
            { key: "d", label: "By", render: (r) => <span className="font-mono text-[12.5px]">{r.date}</span> },
            { key: "a", label: "Amount", align: "right", render: (r) => <span className="tnum font-mono">{inr(r.amount)}</span>, sort: (r) => r.amount },
            {
              key: "s",
              label: "Status",
              render: (r) =>
                r.state === "Due" ? (
                  <span className="inline-flex gap-1.5">
                    <Btn size="sm" onClick={() => mark(r.party.id, r.i, "Broken")}>Broken</Btn>
                    <Btn size="sm" variant="solid" onClick={() => mark(r.party.id, r.i, "Kept")}>Kept</Btn>
                  </span>
                ) : (
                  <Pill tone={r.state === "Kept" ? "ok" : "late"}>{r.state}</Pill>
                ),
            },
          ]}
        />
      </Panel>
      <Panel title="Billed vs collected" sub="₹ lakh per week">
        <AreaChart labels={collectedWeeks} series={[{ name: "Billed", data: billed, tone: "info", dashed: true }, { name: "Collected", data: collected, tone: "accent" }]} height={190} format={(v) => `₹${v}L`} />
      </Panel>
    </div>
  );
}

/* ---------------- 03 Cheques ---------------- */

const chequeTone: Record<Cheque["state"], Tone> = { "In hand": "info", Deposited: "warn", Cleared: "ok", Bounced: "late" };

function ChequesTab({ cheques, setCheques }: { cheques: Cheque[]; setCheques: React.Dispatch<React.SetStateAction<Cheque[]>> }) {
  const desk = useDesk();
  function set(c: Cheque, state: Cheque["state"]) {
    setCheques((cur) => cur.map((x) => (x.no === c.no ? { ...x, state } : x)));
    const msg = `Cheque ${c.no} (${c.party}) ${state.toLowerCase()}`;
    toast.success(msg, { description: inr(c.amount) });
    desk.log(msg, state === "Bounced" ? "late" : "ok");
  }
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="In hand" value={inr(cheques.filter((c) => c.state === "In hand").reduce((a, c) => a + c.amount, 0))} hint="post-dated, to deposit" icon={ReceiptText} tone="info" />
        <Stat label="Bounced, unpaid" value={inr(cheques.filter((c) => c.state === "Bounced").reduce((a, c) => a + c.amount, 0))} hint="notice window ends 8 Jan" icon={AlertTriangle} tone="late" />
        <Stat label="Cleared this month" value={inr(cheques.filter((c) => c.state === "Cleared" && !c.date.includes("Aug")).reduce((a, c) => a + c.amount, 0))} icon={CheckCheck} tone="ok" />
      </div>
      <Panel title="Cheque register" sub="Deposit on the date, mark what the bank says">
        <DataTable
          rows={cheques}
          rowKey={(c) => c.no}
          filter={{ get: (c) => c.state, options: ["In hand", "Deposited", "Cleared", "Bounced"] }}
          columns={[
            { key: "n", label: "Cheque", render: (c) => <span className="font-mono text-[12.5px]">{c.no}</span> },
            { key: "p", label: "Party", render: (c) => <span className="font-medium">{c.party}</span> },
            { key: "b", label: "Bank", render: (c) => <span className="text-d-mute">{c.bank}</span>, wide: true },
            { key: "d", label: "Dated", render: (c) => <span className="font-mono text-[12.5px]">{c.date}</span> },
            { key: "a", label: "Amount", align: "right", render: (c) => <span className="tnum font-mono">{inr(c.amount)}</span>, sort: (c) => c.amount },
            {
              key: "s",
              label: "",
              render: (c) =>
                c.state === "In hand" ? (
                  <Btn size="sm" onClick={() => set(c, "Deposited")}>Deposit</Btn>
                ) : c.state === "Deposited" ? (
                  <span className="inline-flex gap-1.5">
                    <Btn size="sm" variant="danger" onClick={() => set(c, "Bounced")}>Bounced</Btn>
                    <Btn size="sm" variant="solid" onClick={() => set(c, "Cleared")}>Cleared</Btn>
                  </span>
                ) : c.state === "Bounced" ? (
                  <Btn size="sm" icon={FileWarning} onClick={() => { toast.success("Section 138 notice drafted", { description: `${c.party} · ${inr(c.amount)} · lawyer to review` }); desk.log(`Cheque bounce notice drafted for ${c.party}`, "late"); }}>
                    Draft notice
                  </Btn>
                ) : (
                  <Pill tone={chequeTone[c.state]}>{c.state}</Pill>
                ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- 04 Auto-reminders ---------------- */

function RulesTab() {
  const desk = useDesk();
  const [rules, setRules] = React.useState(seedRules);
  return (
    <div className="space-y-5">
      <Panel title="Reminder ladder" sub="Each open bill climbs this ladder until it is paid. Switch a step on or off.">
        <ol className="relative space-y-3 before:absolute before:bottom-3 before:left-[15px] before:top-3 before:w-px before:bg-d-line">
          {rules.map((r, i) => (
            <li key={r.id} className="relative flex items-center gap-3 pl-10">
              <span className={cn("absolute left-0 flex h-[31px] w-[31px] items-center justify-center rounded-full border font-mono text-[11px] font-semibold", r.on ? "border-d-accent bg-d-accent text-d-accent-ink" : "border-d-line bg-d-panel text-d-mute")}>{i + 1}</span>
              <div className="min-w-0 flex-1 rounded-[4px] border border-d-line bg-d-panel px-3 py-2.5">
                <p className="flex flex-wrap items-center gap-2 text-[13.5px]">
                  <span className="font-serif font-semibold">{r.day}</span>
                  <span>{r.what}</span>
                  <Pill tone={r.tone === "Final" ? "late" : r.tone === "Firm" ? "warn" : "neutral"}>{r.tone}</Pill>
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-d-mute">{r.sent} sent in 90 days</p>
              </div>
              <Btn
                size="sm"
                variant={r.on ? "solid" : "outline"}
                onClick={() => {
                  setRules((cur) => cur.map((x) => (x.id === r.id ? { ...x, on: !x.on } : x)));
                  toast.success(`${r.day} step ${r.on ? "off" : "on"}`, { description: r.what });
                  desk.log(`Reminder step "${r.day}" turned ${r.on ? "off" : "on"}`, "info");
                }}
              >
                {r.on ? "On" : "Off"}
              </Btn>
            </li>
          ))}
        </ol>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="What reminders did" sub="Days to pay after each step, last 90 days">
          <Bars height={180} format={(v) => `${v}d`} data={[{ label: "Bill day", value: 31, tone: "ok" }, { label: "Day 25", value: 9, tone: "info" }, { label: "Day 35", value: 12, tone: "info" }, { label: "Day 50", value: 14, tone: "warn" }, { label: "Day 65", value: 19, tone: "late" }]} />
        </Panel>
        <Panel title="Today's sends" sub="10 AM round">
          <KV items={[{ k: "Sent", v: "23" }, { k: "Read", v: "17" }, { k: "Paid via link", v: "1 · ₹56,000" }, { k: "Replied with a date", v: "3" }, { k: "Languages", v: "Kannada 12 · Marathi 7 · English 4" }, { k: "Next round", v: "5:00 PM" }]} />
        </Panel>
      </div>
    </div>
  );
}
