"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  BadgeCheck,
  Bot,
  Car,
  FileSearch,
  FileText,
  HeartPulse,
  IndianRupee,
  Landmark,
  MessageCircle,
  Plug,
  Receipt,
  RefreshCw,
  Scale,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut } from "../charts";
import { AgingBar, Board, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Kavach Insurance Advisors, Surat. Fictional POSP-led
   general and health insurance agency. Today is 19 Dec (day 0).
   ============================================================ */

type Line = "Motor" | "Health" | "Shop & fire" | "Life" | "Marine";
type RenewalState = "Not started" | "Quote sent" | "Reminded" | "Renewed" | "Lapsed risk";
type Policy = {
  no: string;
  holder: string;
  area: string;
  line: Line;
  insurer: string;
  detail: string;
  premium: number;
  quote: number;
  due: number;
  state: RenewalState;
  claims: number;
  ncb?: string;
  rm: string;
};

const LINE_ICON: Record<Line, typeof Car> = { Motor: Car, Health: HeartPulse, "Shop & fire": Store, Life: ShieldCheck, Marine: Landmark };
const LINE_TONE: Record<Line, Tone> = { Motor: "info", Health: "ok", "Shop & fire": "warn", Life: "accent", Marine: "neutral" };

const SEED_POLICIES: Policy[] = [
  { no: "MOT/24/8812", holder: "Jignesh Patel", area: "Adajan", line: "Motor", insurer: "ICICI Lombard", detail: "Creta SX 2022, comprehensive", premium: 21400, quote: 19800, due: 1, state: "Reminded", claims: 0, ncb: "35%", rm: "Krunal" },
  { no: "HLT/24/3301", holder: "Desai family floater", area: "Vesu", line: "Health", insurer: "Star Health", detail: "4 members, ₹10 L + ₹40 L super top-up", premium: 48600, quote: 53900, due: 2, state: "Quote sent", claims: 1, rm: "Nirali" },
  { no: "FIR/24/0457", holder: "Shree Ambica Textiles", area: "Ring Road", line: "Shop & fire", insurer: "New India Assurance", detail: "Godown stock ₹2.4 Cr, fire + burglary", premium: 86200, quote: 91400, due: 3, state: "Not started", claims: 0, rm: "Paresh" },
  { no: "MOT/24/8840", holder: "Rakesh Bhanushali", area: "Pal", line: "Motor", insurer: "HDFC ERGO", detail: "Activa 6G, 1+5 years", premium: 1650, quote: 1580, due: 4, state: "Renewed", claims: 0, ncb: "20%", rm: "Krunal" },
  { no: "HLT/24/3329", holder: "Mehta senior citizens", area: "Athwa", line: "Health", insurer: "Niva Bupa", detail: "2 members, 68 and 64, ₹5 L", premium: 61800, quote: 68200, due: 5, state: "Lapsed risk", claims: 2, rm: "Nirali" },
  { no: "MAR/24/0102", holder: "Kiran Diamonds Exports", area: "Varachha", line: "Marine", insurer: "Tata AIG", detail: "Open cover, polished diamonds to Antwerp", premium: 142000, quote: 138500, due: 6, state: "Quote sent", claims: 0, rm: "Paresh" },
  { no: "MOT/24/8861", holder: "Shah Tempo Service", area: "Sachin GIDC", line: "Motor", insurer: "Bajaj Allianz", detail: "4 tempos, fleet policy", premium: 74800, quote: 71200, due: 8, state: "Not started", claims: 3, rm: "Krunal" },
  { no: "LIF/24/1190", holder: "Hiral Vora", area: "Piplod", line: "Life", insurer: "LIC", detail: "Term ₹1 Cr, yearly premium", premium: 14200, quote: 14200, due: 9, state: "Reminded", claims: 0, rm: "Nirali" },
  { no: "HLT/24/3358", holder: "Patel & Sons staff GMC", area: "Udhna", line: "Health", insurer: "ICICI Lombard", detail: "42 employees, ₹3 L each", premium: 198000, quote: 226000, due: 11, state: "Quote sent", claims: 9, rm: "Paresh" },
  { no: "FIR/24/0471", holder: "Krishna Medical Stores", area: "Rander", line: "Shop & fire", insurer: "HDFC ERGO", detail: "Shopkeeper's package, stock ₹18 L", premium: 9800, quote: 10200, due: 13, state: "Not started", claims: 0, rm: "Krunal" },
  { no: "MOT/24/8893", holder: "Dr Bhavesh Joshi", area: "Ghod Dod Road", line: "Motor", insurer: "Tata AIG", detail: "Fortuner 2021, zero-dep", premium: 38900, quote: 36400, due: 15, state: "Not started", claims: 1, ncb: "25%", rm: "Krunal" },
  { no: "HLT/24/3372", holder: "Trivedi family floater", area: "Citylight", line: "Health", insurer: "HDFC ERGO", detail: "3 members, ₹15 L", premium: 32400, quote: 34100, due: 18, state: "Not started", claims: 0, rm: "Nirali" },
  { no: "MOT/24/8907", holder: "Sneha Kapadia", area: "Vesu", line: "Motor", insurer: "ICICI Lombard", detail: "Nexon EV 2023, comprehensive", premium: 27600, quote: 25900, due: 21, state: "Not started", claims: 0, ncb: "20%", rm: "Krunal" },
  { no: "FIR/24/0488", holder: "Laxmi Embroidery Works", area: "Katargam", line: "Shop & fire", insurer: "New India Assurance", detail: "12 machines + building", premium: 44500, quote: 46800, due: 24, state: "Not started", claims: 1, rm: "Paresh" },
  { no: "LIF/24/1204", holder: "Amit Agarwal", area: "Adajan", line: "Life", insurer: "HDFC Life", detail: "Endowment, ₹25 L", premium: 52000, quote: 52000, due: 27, state: "Not started", claims: 0, rm: "Nirali" },
  { no: "MOT/24/8929", holder: "Varachha Diamond Couriers", area: "Varachha", line: "Motor", insurer: "Bajaj Allianz", detail: "6 bikes, fleet", premium: 11400, quote: 10900, due: 29, state: "Not started", claims: 2, rm: "Krunal" },
];

const dueLabel = (d: number) => {
  const date = new Date(Date.UTC(2026, 11, 19 + d));
  return `${date.getUTCDate()} ${date.toLocaleString("en-IN", { month: "short", timeZone: "UTC" })}`;
};

type Quote = { insurer: string; premium: number; cover: string; network: string; ratio: number; note: string };
const QUOTES: Quote[] = [
  { insurer: "Star Health (renew)", premium: 53900, cover: "₹10 L + ₹40 L top-up", network: "14,200 hospitals", ratio: 82, note: "1 claim last year, no loading" },
  { insurer: "Niva Bupa ReAssure 2.0", premium: 51200, cover: "₹10 L + ₹40 L, unlimited restore", network: "10,400 hospitals", ratio: 89, note: "Continuity for 2 years served" },
  { insurer: "HDFC ERGO Optima Secure", premium: 56800, cover: "₹10 L doubled to ₹20 L day one", network: "13,000 hospitals", ratio: 91, note: "Best for Kiran bhai's knee history" },
  { insurer: "ICICI Lombard Elevate", premium: 49700, cover: "₹10 L + ₹40 L top-up", network: "10,700 hospitals", ratio: 85, note: "Cheapest, 30-day waiting for new members" },
];

type Claim = { id: string; holder: string; line: Line; insurer: string; amount: number; stage: "intimated" | "survey" | "documents" | "approved" | "settled"; days: number; what: string };
const CLAIMS: Claim[] = [
  { id: "CL-7711", holder: "Desai family", line: "Health", insurer: "Star Health", amount: 184000, stage: "documents", days: 6, what: "Knee replacement, Sunshine Hospital" },
  { id: "CL-7718", holder: "Shah Tempo Service", line: "Motor", insurer: "Bajaj Allianz", amount: 62000, stage: "survey", days: 4, what: "Tempo rear-ended on NH-48" },
  { id: "CL-7722", holder: "Patel & Sons staff", line: "Health", insurer: "ICICI Lombard", amount: 48500, stage: "approved", days: 9, what: "Dengue, 4 days, cashless" },
  { id: "CL-7726", holder: "Laxmi Embroidery Works", line: "Shop & fire", insurer: "New India Assurance", amount: 312000, stage: "survey", days: 12, what: "Short-circuit, 2 machines damaged" },
  { id: "CL-7730", holder: "Dr Bhavesh Joshi", line: "Motor", insurer: "Tata AIG", amount: 41200, stage: "settled", days: 15, what: "Bumper and headlamp, network garage" },
  { id: "CL-7733", holder: "Mehta senior citizens", line: "Health", insurer: "Niva Bupa", amount: 96000, stage: "documents", days: 18, what: "Cataract both eyes, reimbursement" },
  { id: "CL-7737", holder: "Varachha Diamond Couriers", line: "Motor", insurer: "Bajaj Allianz", amount: 18400, stage: "intimated", days: 1, what: "Bike theft, FIR filed" },
];

type Statement = { insurer: string; expected: number; received: number; month: string; gap: string };
const STATEMENTS: Statement[] = [
  { insurer: "ICICI Lombard", expected: 184200, received: 184200, month: "Nov", gap: "" },
  { insurer: "Star Health", expected: 142600, received: 131800, month: "Nov", gap: "3 policies missing, issued 28–30 Nov" },
  { insurer: "HDFC ERGO", expected: 98400, received: 98400, month: "Nov", gap: "" },
  { insurer: "New India Assurance", expected: 76800, received: 0, month: "Nov", gap: "Statement not out yet" },
  { insurer: "Bajaj Allianz", expected: 64200, received: 58900, month: "Nov", gap: "OD rate paid at 15% not 17.5%" },
  { insurer: "Tata AIG", expected: 58600, received: 58600, month: "Nov", gap: "" },
  { insurer: "Niva Bupa", expected: 52300, received: 52300, month: "Nov", gap: "" },
];

const team: TeamMember[] = [
  { name: "Paresh Gandhi", role: "Owner, principal officer", status: "Busy", load: 86, focus: "Patel & Sons GMC renewal: claims pushed premium 14%", tasks: [{ title: "GMC call with Patel & Sons HR", due: "12:00" }, { title: "Ambica Textiles fire quote", due: "today" }], week: [1, 1, 1, 1, 1, 1], since: "2004" },
  { name: "Nirali Shah", role: "Health and life desk", status: "On floor", load: 82, focus: "Mehta seniors: premium up 10%, may lapse", tasks: [{ title: "Port option for Mehta seniors", due: "2:00" }, { title: "Desai claim documents", due: "4:00" }], week: [1, 1, 1, 1, 1, 0], since: "2016" },
  { name: "Krunal Modi", role: "Motor desk", status: "In field", load: 77, focus: "Fleet renewals and 2 surveys", tasks: [{ title: "Shah Tempo survey with Bajaj", due: "11:30", done: true }, { title: "Creta renewal payment", due: "today" }], week: [1, 1, 1, 0, 1, 1], since: "2019" },
  { name: "Foram Parekh", role: "Claims coordinator", status: "On floor", load: 90, focus: "7 open claims, 2 stuck on documents", tasks: [{ title: "Discharge summary for CL-7733", due: "today" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Dhaval Rana", role: "Accounts and commissions", status: "Busy", load: 60, focus: "November commission reconciliation", tasks: [{ title: "Raise Star Health mismatch", due: "today" }, { title: "Bajaj OD rate query", due: "Mon" }], week: [1, 1, 1, 1, 1, 0], since: "2020" },
];

const agents: WorkforceAgent[] = [
  { name: "Renewal Clerk", role: "Works the renewal register 45 days out", icon: RefreshCw, status: "Needs you", runsToday: 12, hoursSaved: 6, accuracy: 94, last: "8 min ago", skills: ["Insurer portals", "WhatsApp", "NCB check"], schedule: "Daily 9 AM", inbox: [{ title: "Mehta seniors may not renew", detail: "Premium up 10% to ₹68,200 after 2 claims. Port to HDFC ERGO at ₹63,900 with continuity?" }], log: ["Fetched 214 renewal notices for the next 30 days", "Sent 38 quotes on WhatsApp", "Jignesh Patel's Creta: NCB moves to 45%"] },
  { name: "Quote Compare", role: "Pulls quotes from 6 insurers and writes a plain comparison", icon: Scale, status: "Running", runsToday: 19, hoursSaved: 5, accuracy: 91, last: "just now", skills: ["Portals", "Policy wordings", "Gujarati"], schedule: "On every quote request", log: ["Desai floater: 4 quotes, ICICI cheapest", "Ambica Textiles: 3 fire quotes"] },
  { name: "Claim Chaser", role: "Tracks every claim and chases documents", icon: FileSearch, status: "Running", runsToday: 9, hoursSaved: 4, accuracy: 92, last: "30 min ago", skills: ["TPA portals", "Surveyor calls", "Document lists"], schedule: "Every 3 hours", log: ["CL-7733 waiting on discharge summary", "Surveyor visit for CL-7726 on Monday"] },
  { name: "Commission Matcher", role: "Matches insurer statements to policies issued", icon: Receipt, status: "Idle", runsToday: 1, hoursSaved: 3, accuracy: 97, last: "yesterday", skills: ["Statements", "Rates", "Tally"], schedule: "Monthly, 10th", log: ["Star Health short ₹10,800: 3 policies missing", "Bajaj OD paid at 15%"] },
];

const integrations: Integration[] = [
  { name: "Insurer portals", category: "Policies", status: "Connected", detail: "ICICI Lombard, HDFC ERGO, Star, Tata AIG, Bajaj, Niva Bupa.", synced: "20 min ago", records: "3,480 policies", mark: "IP", color: "#1d4ed8" },
  { name: "WhatsApp Business", category: "Clients", status: "Connected", detail: "Renewal quotes, payment links, claim updates.", synced: "just now", records: "6,120 chats", mark: "W", color: "#1f9d55" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Commission receipts and GST.", synced: "1 h ago", records: "2,940 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Gmail", category: "Documents", status: "Connected", detail: "Policy PDFs and insurer statements.", synced: "5 min ago", records: "11,200 mails", mark: "G", color: "#ea4335" },
  { name: "DigiLocker", category: "KYC", status: "Available", detail: "Pull Aadhaar, PAN and RC with consent.", synced: "—", records: "—", mark: "DL", color: "#2563eb" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "insurance-agency",
  company: "Kavach Insurance Advisors",
  brand: "Kavach",
  city: "Surat",
  state: "GJ",
  icon: ShieldCheck,
  tagline: "3,480 policies · ₹6.2 Cr yearly premium · 11 insurers · 9 people",
  owner: { name: "Paresh Gandhi", first: "Paresh", initials: "PG", role: "Owner, principal officer" },
  theme: {
    variant: "ledger",
    paper: "#f4f6fa",
    panel: "#fbfcfe",
    sunk: "#e8edf6",
    ink: "#0f1b33",
    mute: "#5c6780",
    line: "#d6deec",
    accent: "#1d4ed8",
    accentInk: "#ffffff",
    soft: "#e1e9fb",
    ok: "#15803d",
    warn: "#b7791f",
    late: "#c2362f",
    info: "#0e7490",
    heading: "display",
    radius: 6,
  },
  pulse: [
    { label: "Renewals, next 30 days", value: "214", trend: [180, 188, 195, 201, 206, 210, 214], module: "register" },
    { label: "Premium up for renewal", value: "₹48 L", trend: [41, 42, 44, 45, 46, 47, 48], tone: "info", module: "register" },
    { label: "Renewal rate, 90 days", value: "91%", delta: "+2 pts", trend: [86, 87, 88, 89, 89, 90, 91], tone: "ok", module: "register" },
    { label: "Open claims", value: "6", trend: [5, 6, 6, 8, 7, 7, 6], tone: "warn", module: "claims" },
    { label: "Commission short, Nov", value: "₹16.1 k", tone: "late", module: "commissions" },
  ],
  agenda: [
    { at: 10, title: "Renewal huddle", detail: "16 due this month, 1 at lapse risk", tone: "accent", module: "register" },
    { at: 12, title: "Patel & Sons GMC call", detail: "Premium up 14% after 9 claims", tone: "warn", module: "register" },
    { at: 14, title: "Mehta seniors port option", detail: "HDFC ERGO with continuity", tone: "late", module: "quotes" },
    { at: 16, title: "Claims review", detail: "2 stuck on documents", count: 2, tone: "info", module: "claims" },
  ],
  activity: [
    { time: "11:48 AM", text: "Rakesh Bhanushali renewed his Activa policy, ₹1,580 on UPI", tone: "ok" },
    { time: "11:20 AM", text: "Quote Compare: 4 quotes ready for the Desai floater", tone: "info" },
    { time: "10:55 AM", text: "Bajaj surveyor inspected Shah Tempo's vehicle", tone: "neutral" },
    { time: "10:10 AM", text: "Mehta seniors read the renewal quote, no reply", tone: "late" },
    { time: "9:30 AM", text: "214 renewal notices fetched for the next 30 days", tone: "neutral" },
  ],
  asks: [
    { q: "Which renewals could we lose this week?", a: "Three in the next 7 days.\n\n• Mehta senior citizens (Niva Bupa, due 24 Dec): premium up 10% to ₹68,200 after 2 claims; they read the quote and went quiet. A port to HDFC ERGO keeps their waiting periods and costs about ₹63,900.\n• Shree Ambica Textiles (fire, due 22 Dec): not started; ₹91,400 quote ready.\n• Desai family floater (Star Health, due 21 Dec): quote sent, ₹53,900; ICICI Lombard is ₹4,200 cheaper.", sources: ["Renewal register", "Quote Compare"] },
    { q: "How much premium renews this month?", a: "In the register: 16 policies due by 17 Jan, ₹8.65 L of premium last year and ₹9.01 L quoted now. Across the whole book it is 214 policies and about ₹48 L in the next 30 days.\n\nMotor quotes are mostly lower (NCB), health is 5–14% higher.", sources: ["Renewal register"] },
    { q: "Where are the open claims stuck?", a: "6 open claims, ₹7.2 L.\n\n• Two need documents from the client: Desai knee replacement (₹1.84 L, Star Health) and Mehta cataract (₹96,000, Niva Bupa, discharge summary missing).\n• Two await a surveyor: Laxmi Embroidery fire (₹3.12 L, Monday) and Shah Tempo (₹62,000).\n• Patel & Sons dengue claim is approved; Dr Joshi's is settled.", sources: ["Claims", "TPA portals"] },
    { q: "Did insurers pay the right commission?", a: "November: ₹6.77 L expected, ₹5.84 L received.\n\n• New India's statement isn't out yet (₹76,800).\n• Star Health is short ₹10,800: 3 policies issued 28–30 Nov are missing.\n• Bajaj paid motor OD at 15% instead of 17.5%: short ₹5,300.\n\nThe other four match.", sources: ["Commission statements", "Tally"] },
  ],
  run: {
    label: "Runs daily at 9 AM.",
    title: "Renewal Clerk",
    steps: [
      { text: "Fetch renewal notices from 6 insurer portals", result: "214 due in 30 days" },
      { text: "Check claims and NCB on each policy", result: "NCB up on 41 motor, loading on 3 health" },
      { text: "Pull competing quotes where the premium rose over 8%", result: "11 policies, 3 cheaper options" },
      { text: "Draft WhatsApp renewal notes in Gujarati and English", result: "38 drafts" },
      { text: "Flag clients likely to lapse", result: "4 flagged" },
    ],
    outcome: "38 renewal notes are ready to send. Call Mehta seniors today with the HDFC ERGO port option, and send Ambica Textiles its fire quote before Monday.",
    actions: ["Send 38 renewal notes", "Book call with Mehta seniors", "Send Ambica fire quote"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function InsuranceAgencyDesk() {
  const [policies, setPolicies] = React.useState(SEED_POLICIES);
  const open = policies.filter((p) => p.state !== "Renewed").length;
  const modules: DeskModule[] = [
    { id: "register", group: "Book", label: "Renewal register", count: open, title: "Renewal register", blurb: "Every policy by renewal date, what it cost last year and what it costs now", icon: FileText, notes: ["Policies are entered by renewal date, like the paper register, ruled by week.", "The ribbon on top is premium due each day for the next 30 days.", "Click a policy to send the quote, compare insurers or mark it renewed."], render: () => <Register policies={policies} setPolicies={setPolicies} /> },
    { id: "quotes", group: "Book", label: "Quote desk", title: "Quote desk", blurb: "Side-by-side quotes from insurers, in plain words", icon: Scale, render: () => <Quotes /> },
    { id: "claims", group: "Service", label: "Claims", count: CLAIMS.filter((c) => c.stage !== "settled").length, title: "Claims in progress", blurb: "From intimation to settlement, and who it is waiting on", icon: FileSearch, render: () => <Claims /> },
    { id: "commissions", group: "Money", label: "Commissions", count: STATEMENTS.filter((s) => s.gap).length, title: "Commission statements", blurb: "What each insurer should pay against what it paid", icon: IndianRupee, render: () => <Commissions /> },
    { id: "team", group: "Office", label: "People", title: "People", blurb: "Motor, health, claims and accounts", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", group: "Office", label: "Agents", title: "Agents", blurb: "Four AI agents on renewals, quotes, claims and commission", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", group: "Office", label: "Connections", title: "Connections", blurb: "Insurer portals, WhatsApp, Tally and Gmail", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: renewal register ---------------- */

const STATE_TONE: Record<RenewalState, Tone> = { "Not started": "neutral", "Quote sent": "info", Reminded: "warn", Renewed: "ok", "Lapsed risk": "late" };

function Register({ policies, setPolicies }: { policies: Policy[]; setPolicies: React.Dispatch<React.SetStateAction<Policy[]>> }) {
  const desk = useDesk();
  const [line, setLine] = React.useState<"All" | Line>("All");
  const [open, setOpen] = React.useState<string | null>(null);
  const [day, setDay] = React.useState<number | null>(null);
  const p = policies.find((x) => x.no === open) ?? null;
  const shown = policies.filter((x) => (line === "All" || x.line === line) && (day === null || x.due === day));
  const weeks = [
    { label: "This week", from: 0, to: 6 },
    { label: "Next week", from: 7, to: 13 },
    { label: "In 2 weeks", from: 14, to: 20 },
    { label: "In 3–4 weeks", from: 21, to: 30 },
  ];
  const ribbon = Array.from({ length: 30 }, (_, d) => policies.filter((x) => x.due === d).reduce((a, x) => a + x.quote, 0));
  const top = Math.max(...ribbon);
  const renewedToday = useDrift(3, 0.4, 4000);

  function set(no: string, state: RenewalState, msg: string, tone: Tone = "ok") {
    setPolicies((cur) => cur.map((x) => (x.no === no ? { ...x, state } : x)));
    toast.success(msg);
    desk.log(msg, tone);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="In this register" value={policies.length} hint={`${policies.filter((x) => x.state === "Renewed").length} renewed`} icon={FileText} />
        <Stat label="Premium quoted" value={inr(policies.reduce((a, x) => a + x.quote, 0), { compact: true })} hint={`last year ${inr(policies.reduce((a, x) => a + x.premium, 0), { compact: true })}`} icon={IndianRupee} />
        <Stat label="At lapse risk" value={policies.filter((x) => x.state === "Lapsed risk").length} icon={HeartPulse} tone="late" />
        <Stat label="Renewed today, whole book" value={Math.round(renewedToday) + policies.filter((x) => x.state === "Renewed").length - 1} hint="via WhatsApp links" icon={BadgeCheck} tone="ok" />
      </div>
      <Panel title="Next 30 days" sub="Premium due each day. Click a day to see only its policies.">
        <div className="flex h-24 items-end gap-[3px]">
          {ribbon.map((v, d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDay(day === d ? null : d)}
              title={`${dueLabel(d)}: ${v ? inr(v) : "nothing due"}`}
              className="group flex h-full flex-1 flex-col justify-end"
            >
              <span className="desk-grow w-full rounded-t-[3px] transition-opacity" style={{ height: v ? `${Math.max(8, (v / top) * 100)}%` : "3px", background: v ? (day === d ? "var(--d-ink)" : "var(--d-accent)") : "var(--d-line)", opacity: day !== null && day !== d ? 0.35 : 1, animationDelay: `${d * 15}ms` }} />
            </button>
          ))}
        </div>
        <div className="mt-1.5 flex justify-between font-mono text-[10.5px] text-d-mute">
          <span>{dueLabel(0)}</span>
          <span>{dueLabel(7)}</span>
          <span>{dueLabel(14)}</span>
          <span>{dueLabel(21)}</span>
          <span>{dueLabel(29)}</span>
        </div>
      </Panel>
      <Panel
        title="Renewal register"
        sub={day === null ? "Entered by due date, ruled by week" : `Due ${dueLabel(day)}`}
        action={
          <div className="flex items-center gap-2">
            {day !== null && (
              <Btn size="sm" variant="ghost" onClick={() => setDay(null)}>
                Show all days
              </Btn>
            )}
            <Segmented size="sm" options={["All", "Motor", "Health", "Shop & fire", "Life", "Marine"] as const} value={line} onChange={setLine} />
          </div>
        }
      >
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <div className="min-w-[760px]">
            <div className="grid grid-cols-[64px_1fr_150px_110px_110px_120px] gap-3 border-b-2 border-d-ink/70 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-d-mute">
              <span>Due</span>
              <span>Policyholder</span>
              <span>Insurer</span>
              <span className="text-right">Last year</span>
              <span className="text-right">Renewal</span>
              <span>Status</span>
            </div>
            {weeks.map((w) => {
              const rows = shown.filter((x) => x.due >= w.from && x.due <= w.to);
              if (!rows.length) return null;
              return (
                <div key={w.label}>
                  <p className="desk-h mt-4 border-b border-d-line pb-1 text-[13px] font-semibold text-d-accent">
                    {w.label} <span className="font-mono text-[11px] font-normal text-d-mute">· {rows.length} · {inr(rows.reduce((a, x) => a + x.quote, 0), { compact: true })}</span>
                  </p>
                  {rows.map((x) => {
                    const Icon = LINE_ICON[x.line];
                    const diff = x.quote - x.premium;
                    return (
                      <button key={x.no} type="button" onClick={() => setOpen(x.no)} className="desk-rise grid w-full grid-cols-[64px_1fr_150px_110px_110px_120px] items-center gap-3 border-b border-dashed border-d-line py-2 text-left transition-colors hover:bg-d-sunk/70">
                        <span className="font-mono text-[12.5px]" style={{ color: x.due <= 3 && x.state !== "Renewed" ? "var(--d-late)" : undefined }}>
                          {dueLabel(x.due)}
                        </span>
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon className="h-4 w-4 shrink-0" style={{ color: `var(--d-${LINE_TONE[x.line] === "neutral" ? "mute" : LINE_TONE[x.line]})` }} />
                          <span className="min-w-0">
                            <span className={`block truncate text-[13.5px] font-medium ${x.state === "Renewed" ? "text-d-mute line-through" : ""}`}>{x.holder}</span>
                            <span className="block truncate text-[11.5px] text-d-mute">{x.detail}</span>
                          </span>
                        </span>
                        <span className="truncate text-[12.5px] text-d-mute">{x.insurer}</span>
                        <span className="tnum text-right font-mono text-[12.5px] text-d-mute">{inr(x.premium)}</span>
                        <span className="tnum text-right font-mono text-[12.5px]">
                          {inr(x.quote)}
                          <span className="block text-[10.5px]" style={{ color: diff > 0 ? "var(--d-late)" : "var(--d-ok)" }}>
                            {diff > 0 ? "+" : ""}
                            {Math.round((diff / x.premium) * 100)}%
                          </span>
                        </span>
                        <Pill tone={STATE_TONE[x.state]}>{x.state}</Pill>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </Panel>
      <Sheet
        open={!!p}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={p ? `${p.no} · ${p.line} · RM ${p.rm}` : ""}
        title={p?.holder ?? ""}
        sub={p ? `${p.insurer} · ${p.detail} · due ${dueLabel(p.due)}` : ""}
        footer={
          p && (
            <>
              <Btn icon={Scale} onClick={() => { desk.goTab("quotes"); setOpen(null); }}>
                Compare insurers
              </Btn>
              <Btn icon={MessageCircle} onClick={() => set(p.no, p.state === "Not started" ? "Quote sent" : "Reminded", `Renewal quote sent to ${p.holder}`, "info")}>
                Send quote + UPI link
              </Btn>
              <Btn variant="solid" icon={BadgeCheck} onClick={() => { set(p.no, "Renewed", `${p.holder} renewed, ${inr(p.quote)}`); setOpen(null); }}>
                Mark renewed
              </Btn>
            </>
          )
        }
      >
        {p && (
          <div className="space-y-5">
            <Pill tone={STATE_TONE[p.state]}>{p.state}</Pill>
            <KV items={[{ k: "Last year", v: inr(p.premium) }, { k: "Renewal quote", v: inr(p.quote) }, { k: "Claims this year", v: p.claims }, { k: p.ncb ? "No-claim bonus" : "Area", v: p.ncb ?? p.area }, { k: "Commission (est.)", v: inr(Math.round(p.quote * (p.line === "Motor" ? 0.15 : p.line === "Life" ? 0.2 : 0.15))) }, { k: "Area", v: p.area }]} />
            <div className="rounded-[6px] border border-d-line bg-d-sunk/60 p-3 text-[13px] leading-relaxed">
              <p className="mb-1 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-d-mute">Draft message</p>
              Namaste {p.holder.split(" ")[0]}, your {p.line.toLowerCase()} policy with {p.insurer} renews on {dueLabel(p.due)}. Renewal premium {inr(p.quote)} {p.quote < p.premium ? `(₹${(p.premium - p.quote).toLocaleString("en-IN")} less than last year)` : `(up from ${inr(p.premium)}${p.claims ? ` after ${p.claims} claim${p.claims > 1 ? "s" : ""}` : ""})`}. Pay by the UPI link and the policy comes to you on WhatsApp. — {p.rm}, Kavach
            </div>
            {p.quote > p.premium * 1.08 && (
              <p className="text-[12.5px] text-d-late">Premium is up more than 8%. Quote Compare has pulled options from other insurers.</p>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Quotes ---------------- */

function Quotes() {
  const desk = useDesk();
  const [pick, setPick] = React.useState<string | null>(null);
  const cheapest = Math.min(...QUOTES.map((q) => q.premium));
  return (
    <div className="space-y-5">
      <Panel title="Desai family floater" sub="4 members, ages 52, 49, 22, 19 · ₹10 L base + ₹40 L top-up · due 21 Dec">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {QUOTES.map((q) => (
            <div key={q.insurer} className="desk-rise rounded-[8px] border p-4" style={{ borderColor: pick === q.insurer ? "var(--d-accent)" : "var(--d-line)" }}>
              <p className="text-[14px] font-semibold">{q.insurer}</p>
              <p className="desk-h tnum mt-2 text-[26px] font-semibold">{inr(q.premium)}</p>
              <p className="text-[12px]" style={{ color: q.premium === cheapest ? "var(--d-ok)" : "var(--d-mute)" }}>
                {q.premium === cheapest ? "Lowest" : `+${inr(q.premium - cheapest)} vs lowest`}
              </p>
              <ul className="mt-3 space-y-1 text-[12.5px]">
                <li>{q.cover}</li>
                <li className="text-d-mute">{q.network}</li>
                <li className="text-d-mute">Claims paid: {q.ratio}%</li>
                <li className="text-d-mute">{q.note}</li>
              </ul>
              <Btn size="sm" variant={pick === q.insurer ? "solid" : "outline"} className="mt-3 w-full" onClick={() => { setPick(q.insurer); toast.success(`${q.insurer} recommended`, { description: "Comparison sent to the Desai family on WhatsApp" }); desk.log(`Desai floater: recommended ${q.insurer}`); }}>
                {pick === q.insurer ? "Recommended" : "Recommend this"}
              </Btn>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Premium vs claims paid" sub="Higher bar is better on the right">
        <Bars height={170} format={(v) => `${v}`} data={QUOTES.map((q) => ({ label: q.insurer.split(" ")[0], value: q.ratio, tone: q.ratio >= 89 ? "ok" : "info", note: inr(q.premium) }))} />
      </Panel>
    </div>
  );
}

/* ---------------- Claims ---------------- */

function Claims() {
  const desk = useDesk();
  const [claims, setClaims] = React.useState(CLAIMS);
  const cols = [
    { id: "intimated", label: "Intimated", tone: "neutral" as Tone },
    { id: "survey", label: "Survey", tone: "info" as Tone },
    { id: "documents", label: "Documents", tone: "warn" as Tone, hint: "Waiting on the client" },
    { id: "approved", label: "Approved", tone: "accent" as Tone },
    { id: "settled", label: "Settled", tone: "ok" as Tone },
  ];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Open claims" value={claims.filter((c) => c.stage !== "settled").length} hint={inr(claims.filter((c) => c.stage !== "settled").reduce((a, c) => a + c.amount, 0), { compact: true })} icon={FileSearch} />
        <Stat label="Average days to settle" value="21" delta="-4" deltaGood={false} icon={RefreshCw} tone="ok" />
        <Stat label="Waiting on documents" value={claims.filter((c) => c.stage === "documents").length} icon={FileText} tone="warn" />
      </div>
      <Panel title="Claims board" sub="Drag a claim when the insurer moves it">
        <Board
          columns={cols}
          items={claims}
          itemKey={(c) => c.id}
          getColumn={(c) => c.stage}
          minColumnWidth={190}
          onMove={(id, col) => {
            setClaims((cur) => cur.map((c) => (c.id === id ? { ...c, stage: col as Claim["stage"] } : c)));
            const c = claims.find((x) => x.id === id);
            if (col === "settled") toast.success(`${id} settled`, { description: `${c?.holder}, ${inr(c?.amount ?? 0)}` });
            desk.log(`${id} moved to ${col}`, col === "settled" ? "ok" : "info");
          }}
          renderCard={(c) => (
            <div>
              <p className="flex items-center justify-between">
                <span className="font-mono text-[11.5px] text-d-mute">{c.id}</span>
                <span className="font-mono text-[11px] text-d-mute">{c.days}d</span>
              </p>
              <p className="text-[13.5px] font-semibold">{c.holder}</p>
              <p className="text-[12px] text-d-mute">{c.what}</p>
              <p className="mt-2 flex items-center justify-between">
                <Pill tone={LINE_TONE[c.line]}>{c.insurer}</Pill>
                <span className="tnum font-mono text-[12px]">{inr(c.amount)}</span>
              </p>
              {c.stage === "documents" && (
                <Btn size="sm" variant="ghost" className="mt-1.5" icon={MessageCircle} onClick={() => { toast.success(`Document list sent to ${c.holder}`); desk.log(`Document reminder for ${c.id}`); }}>
                  Chase documents
                </Btn>
              )}
            </div>
          )}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Commissions ---------------- */

function Commissions() {
  const desk = useDesk();
  const [raised, setRaised] = React.useState<Set<string>>(new Set());
  const expected = STATEMENTS.reduce((a, s) => a + s.expected, 0);
  const received = STATEMENTS.reduce((a, s) => a + s.received, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Expected, November" value={inr(expected, { compact: true })} icon={Receipt} />
        <Stat label="Received" value={inr(received, { compact: true })} hint={`${Math.round((received / expected) * 100)}%`} icon={IndianRupee} tone="ok" />
        <Stat label="Short or missing" value={inr(expected - received, { compact: true })} hint="incl. New India not out" icon={Scale} tone="late" />
      </div>
      <Panel title="Received vs expected" sub="By insurer">
        <AgingBar buckets={[{ label: "Matched", value: STATEMENTS.filter((s) => !s.gap).reduce((a, s) => a + s.received, 0), tone: "ok" }, { label: "Paid short", value: STATEMENTS.filter((s) => s.gap && s.received).reduce((a, s) => a + s.received, 0), tone: "warn" }, { label: "Gap", value: expected - received, tone: "late" }]} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <Panel title="Statements" sub="Raise a query and the insurer's channel manager gets the policy list">
          <DataTable
            rows={STATEMENTS}
            rowKey={(s) => s.insurer}
            columns={[
              { key: "ins", label: "Insurer", render: (s) => <span className="font-medium">{s.insurer}</span> },
              { key: "e", label: "Expected", align: "right", render: (s) => <span className="tnum font-mono">{inr(s.expected)}</span> },
              { key: "r", label: "Received", align: "right", render: (s) => <span className="tnum font-mono">{inr(s.received)}</span> },
              { key: "gap", label: "Note", render: (s) => <span className="text-[12.5px] text-d-mute">{s.gap || "Matches"}</span>, wide: true },
              {
                key: "a",
                label: "",
                align: "right",
                render: (s) =>
                  !s.gap ? (
                    <Pill tone="ok">Matched</Pill>
                  ) : raised.has(s.insurer) ? (
                    <Pill tone="info">Query raised</Pill>
                  ) : (
                    <Btn size="sm" variant="soft" onClick={() => { setRaised((r) => new Set(r).add(s.insurer)); toast.success(`Query raised with ${s.insurer}`, { description: s.gap }); desk.log(`Commission query: ${s.insurer}`, "warn"); }}>
                      Raise query
                    </Btn>
                  ),
              },
            ]}
          />
        </Panel>
        <Panel title="Book by line" sub="Yearly premium, ₹6.2 Cr">
          <Donut center="₹6.2 Cr" sub="premium" segments={[{ label: "Motor", value: 2.3, tone: "info" }, { label: "Health", value: 2.1, tone: "ok" }, { label: "Shop & fire", value: 0.9, tone: "warn" }, { label: "Life", value: 0.6, tone: "accent" }, { label: "Marine", value: 0.3, tone: "neutral" }]} />
        </Panel>
      </div>
    </div>
  );
}
