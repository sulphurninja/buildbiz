"use client";

import * as React from "react";
import { toast } from "sonner";
import { cn } from "cn";
import {
  AlertTriangle,
  BadgeCheck,
  Bot,
  CalendarDays,
  CheckCheck,
  FileCheck2,
  IndianRupee,
  Landmark,
  MessageCircle,
  PauseCircle,
  Phone,
  PiggyBank,
  Plug,
  RotateCcw,
  Send,
  ShieldCheck,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Bars, Donut, HBars } from "../charts";
import { Board, Checklist, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Nivesh Mitra Wealth, Rajkot. Fictional mutual fund distributor.
   Calendar month: December 2026. Today = Friday 18 Dec. 1 Dec is a Tuesday.
   Scheme and AMC names are fictional.
   ============================================================ */

const TODAY = 18;
const FIRST_WEEKDAY = 1; // Monday-first grid, 1 Dec 2026 = Tuesday
/** live SIPs debiting on each date of the month, 1..31 (2,430 in all) */
const DAY_COUNT = [312, 18, 22, 15, 268, 20, 241, 19, 14, 296, 16, 21, 12, 17, 284, 15, 13, 19, 11, 236, 14, 17, 12, 10, 262, 14, 11, 198, 9, 8, 6];
/** bounces already seen this month, by date (23 in all) */
const DAY_BOUNCE: Record<number, number> = { 1: 5, 3: 1, 5: 4, 7: 3, 10: 5, 12: 1, 15: 4 };
const dayAvg = (d: number) => 6200 + ((d * 137) % 1000);
const dayAmount = (d: number) => DAY_COUNT[d - 1] * dayAvg(d);

type SipStatus = "Debited" | "Presenting" | "Due" | "Bounced" | "Paused";
type Sip = { id: string; client: string; scheme: string; amount: number; day: number; status: SipStatus; bank: string; reason?: string; rm: string; phone: string };

const seedSips: Sip[] = [
  { id: "S-1041", client: "Mehul Vaghasiya", scheme: "Sabarmati Flexi Cap", amount: 25000, day: 18, status: "Presenting", bank: "HDFC ·4471", rm: "Krupa", phone: "98250 41187" },
  { id: "S-1042", client: "Dr. Nirali Bhatt", scheme: "Girnar ELSS Tax Saver", amount: 12500, day: 18, status: "Presenting", bank: "SBI ·0932", rm: "Hiren", phone: "97240 11365" },
  { id: "S-1043", client: "Bhavesh Kanani", scheme: "Saurashtra Small Cap", amount: 10000, day: 18, status: "Presenting", bank: "Rajkot Nagarik ·118", rm: "Jay", phone: "99099 23710" },
  { id: "S-1044", client: "Komal Lakhani", scheme: "Ganga Nifty 50 Index", amount: 3000, day: 18, status: "Presenting", bank: "ICICI ·7720", rm: "Krupa", phone: "98795 60214" },
  { id: "S-1051", client: "Kishorbhai Ranpariya", scheme: "Kaveri Balanced Advantage", amount: 50000, day: 20, status: "Due", bank: "Bank of Baroda ·5510", rm: "Hiren", phone: "98242 70032" },
  { id: "S-1052", client: "Pooja & Sagar Dholakia", scheme: "Narmada Large & Mid Cap", amount: 15000, day: 20, status: "Due", bank: "Kotak ·3304", rm: "Krupa", phone: "90990 45128" },
  { id: "S-1053", client: "Ritesh Gajera", scheme: "Saurashtra Small Cap", amount: 7500, day: 20, status: "Due", bank: "HDFC ·1186", rm: "Jay", phone: "98980 33641" },
  { id: "S-1061", client: "Jayshree Thakkar", scheme: "Sabarmati Flexi Cap", amount: 20000, day: 25, status: "Due", bank: "SBI ·6620", rm: "Hiren", phone: "94262 19077" },
  { id: "S-1062", client: "Parth Chovatiya", scheme: "Ganga Nifty 50 Index", amount: 2000, day: 25, status: "Due", bank: "Paytm Payments ·901", rm: "Jay", phone: "70160 88420" },
  { id: "S-1071", client: "Manjulaben Shah", scheme: "Indus Short Duration", amount: 30000, day: 28, status: "Due", bank: "Union Bank ·2290", rm: "Hiren", phone: "98251 04471" },
  { id: "S-1001", client: "Rakesh Sojitra", scheme: "Narmada Large & Mid Cap", amount: 10000, day: 1, status: "Bounced", bank: "Axis ·4402", reason: "Insufficient balance", rm: "Jay", phone: "98253 66019" },
  { id: "S-1002", client: "Hetal Pandya", scheme: "Girnar ELSS Tax Saver", amount: 5000, day: 1, status: "Bounced", bank: "SBI ·1173", reason: "Mandate not registered at bank", rm: "Krupa", phone: "97277 31046" },
  { id: "S-1003", client: "Mehul Vaghasiya", scheme: "Saurashtra Small Cap", amount: 15000, day: 1, status: "Debited", bank: "HDFC ·4471", rm: "Krupa", phone: "98250 41187" },
  { id: "S-1011", client: "Dhaval Mankad", scheme: "Sabarmati Flexi Cap", amount: 8000, day: 5, status: "Bounced", bank: "Rajkot Nagarik ·244", reason: "Insufficient balance", rm: "Jay", phone: "98240 55812" },
  { id: "S-1012", client: "Kishorbhai Ranpariya", scheme: "Tapi Liquid", amount: 100000, day: 5, status: "Debited", bank: "Bank of Baroda ·5510", rm: "Hiren", phone: "98242 70032" },
  { id: "S-1021", client: "Vipul Bhalodiya", scheme: "Kaveri Balanced Advantage", amount: 20000, day: 7, status: "Bounced", bank: "Jetpur Co-op ·061", reason: "Account frozen, KYC update", rm: "Hiren", phone: "98799 21480" },
  { id: "S-1022", client: "Sneha Kakkad", scheme: "Ganga Nifty 50 Index", amount: 2500, day: 7, status: "Paused", bank: "ICICI ·8031", reason: "Paused 3 months on request", rm: "Krupa", phone: "96010 42273" },
  { id: "S-1031", client: "Chirag Patel", scheme: "Saurashtra Small Cap", amount: 12000, day: 10, status: "Bounced", bank: "HDFC ·9921", reason: "Insufficient balance", rm: "Jay", phone: "98986 70412" },
  { id: "S-1032", client: "Ashwin Rajyaguru", scheme: "Narmada Large & Mid Cap", amount: 6000, day: 10, status: "Bounced", bank: "SBI ·3518", reason: "Mandate amount limit exceeded", rm: "Hiren", phone: "94272 88310" },
  { id: "S-1033", client: "Nimisha Joshi", scheme: "Sabarmati Flexi Cap", amount: 10000, day: 10, status: "Debited", bank: "Kotak ·6605", rm: "Krupa", phone: "98251 90447" },
  { id: "S-1036", client: "Komal Lakhani", scheme: "Girnar ELSS Tax Saver", amount: 4000, day: 15, status: "Bounced", bank: "ICICI ·7720", reason: "Insufficient balance", rm: "Krupa", phone: "98795 60214" },
  { id: "S-1037", client: "Dr. Nirali Bhatt", scheme: "Indus Short Duration", amount: 25000, day: 15, status: "Debited", bank: "SBI ·0932", rm: "Hiren", phone: "97240 11365" },
];

type Review = { id: string; client: string; family: string; aum: number; sips: number; goal: string; stage: "due" | "booked" | "done" | "follow"; when: string; equity: number; debt: number; hybrid: number; xirr: number; note: string };
const seedReviews: Review[] = [
  { id: "R1", client: "Kishorbhai Ranpariya", family: "Ranpariya family (5)", aum: 18600000, sips: 4, goal: "Retirement income from 2029", stage: "booked", when: "Sat 11:00 at office", equity: 48, debt: 32, hybrid: 20, xirr: 13.8, note: "Wants a monthly SWP plan for his wife from April." },
  { id: "R2", client: "Dr. Nirali Bhatt", family: "Bhatt family (3)", aum: 7400000, sips: 3, goal: "Clinic expansion 2028, daughter's MBBS", stage: "due", when: "Last review 14 months ago", equity: 66, debt: 24, hybrid: 10, xirr: 15.2, note: "Tax-saver lock-ins ending in March; can switch." },
  { id: "R3", client: "Mehul Vaghasiya", family: "Vaghasiya (2)", aum: 4250000, sips: 2, goal: "House down payment 2027", stage: "due", when: "Last review 11 months ago", equity: 82, debt: 8, hybrid: 10, xirr: 17.1, note: "Too much small cap for a 2027 goal. Move 30% to short duration." },
  { id: "R4", client: "Manjulaben Shah", family: "Shah (1)", aum: 9100000, sips: 1, goal: "Steady income, low risk", stage: "booked", when: "Mon 4:30 home visit", equity: 22, debt: 63, hybrid: 15, xirr: 8.9, note: "Nominee update pending since her husband passed." },
  { id: "R5", client: "Pooja & Sagar Dholakia", family: "Dholakia (4)", aum: 2860000, sips: 3, goal: "Kids' education 2034 and 2037", stage: "follow", when: "Reviewed 9 Dec", equity: 74, debt: 12, hybrid: 14, xirr: 14.6, note: "Agreed to step up SIP by ₹5,000 from January. Form pending." },
  { id: "R6", client: "Vipul Bhalodiya", family: "Bhalodiya (3)", aum: 5300000, sips: 2, goal: "Business buffer and retirement", stage: "follow", when: "Reviewed 2 Dec", equity: 55, debt: 25, hybrid: 20, xirr: 12.4, note: "Bank froze account for KYC; SIP bounced on 7 Dec." },
  { id: "R7", client: "Jayshree Thakkar", family: "Thakkar (2)", aum: 3380000, sips: 2, goal: "Son's wedding 2027", stage: "done", when: "Reviewed 12 Dec", equity: 51, debt: 34, hybrid: 15, xirr: 11.9, note: "Moved ₹6 L to short duration for the wedding." },
  { id: "R8", client: "Bhavesh Kanani", family: "Kanani (2)", aum: 1940000, sips: 2, goal: "Wealth building", stage: "due", when: "Never reviewed", equity: 90, debt: 0, hybrid: 10, xirr: 19.4, note: "New since March. Young, high risk appetite." },
];

type Kyc = { id: string; label: string; sub: string; done: boolean };
const seedKyc: Kyc[] = [
  { id: "k1", label: "Vipul Bhalodiya: re-KYC with bank", sub: "Jetpur Co-op froze the account; Aadhaar re-seeding needed", done: false },
  { id: "k2", label: "Manjulaben Shah: nominee update on 3 folios", sub: "Death certificate copy received, forms to sign Monday", done: false },
  { id: "k3", label: "Parth Chovatiya: KYC on hold at KRA", sub: "Mobile and email not validated, link sent twice", done: false },
  { id: "k4", label: "Hetal Pandya: fresh mandate via e-NACH", sub: "Old mandate never registered at SBI", done: false },
  { id: "k5", label: "Ashwin Rajyaguru: raise mandate limit to ₹25,000", sub: "Current cap ₹5,000; SIP is ₹6,000", done: false },
  { id: "k6", label: "Komal Lakhani: FATCA declaration", sub: "Submitted 16 Dec", done: true },
];

const trailMonths = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const trailByMonth = [5.02, 5.11, 5.24, 5.36, 5.51, 5.8];
const aumByMonth = [76.1, 77.8, 79.4, 81.6, 83.9, 86.4];
const trailByAmc = [
  { label: "Sabarmati MF", value: 168000 },
  { label: "Narmada MF", value: 121000 },
  { label: "Kaveri MF", value: 96000 },
  { label: "Girnar MF", value: 82000 },
  { label: "Indus MF", value: 64000 },
  { label: "Ganga MF", value: 49000 },
];

const team: TeamMember[] = [
  { name: "Hiren Kotecha", role: "Founder, ARN holder", status: "Busy", load: 90, focus: "Ranpariya SWP plan and two big-ticket reviews", tasks: [{ title: "Approve 6 bounce re-presentations", due: "11:00" }, { title: "Ranpariya SWP draft", due: "4:00" }, { title: "AMC partner meet, Sabarmati MF", due: "6:30" }], week: [1, 1, 1, 1, 1, 1], since: "2009" },
  { name: "Krupa Vyas", role: "Relationship manager", status: "On floor", load: 78, focus: "Calling 4 clients whose SIPs bounced", tasks: [{ title: "Call Hetal Pandya on new mandate", due: "10:30", done: true }, { title: "Mehul review slot", due: "1:00" }, { title: "Dholakia step-up form", due: "5:00" }], week: [1, 1, 1, 1, 1, 0], since: "2016" },
  { name: "Jay Rathod", role: "Relationship manager, young investors", status: "In field", load: 72, focus: "At Gondal for Chirag Patel's re-mandate", tasks: [{ title: "Chirag Patel e-NACH", due: "12:00" }, { title: "Parth KYC validation", due: "3:00" }], week: [1, 1, 0, 1, 1, 1], since: "2020" },
  { name: "Mitali Dave", role: "Operations, mandates and KYC", status: "On floor", load: 84, focus: "Today's 19 SIPs presenting, 5 mandate fixes", tasks: [{ title: "Upload 5 mandate forms to the exchange", due: "11:30" }, { title: "Nominee forms for Manjulaben", due: "Mon" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Sagar Joshi", role: "Accounts and trail reconciliation", status: "Off", load: 35, focus: "November trail statements from 6 AMCs", tasks: [{ title: "Reconcile Narmada MF trail gap ₹4,120", due: "Mon" }], week: [1, 1, 1, 1, 0, 0], since: "2021" },
];

const agents: WorkforceAgent[] = [
  { name: "SIP Watcher", role: "Reads the debit report every morning and flags bounces", icon: CalendarDays, status: "Needs you", runsToday: 3, hoursSaved: 3.5, accuracy: 97, last: "12 min ago", skills: ["Exchange reports", "Mandates", "WhatsApp"], schedule: "8 AM, 2 PM, 7 PM", inbox: [{ title: "Re-present 6 bounced SIPs on 21 Dec?", detail: "All 6 have balance history that suggests salary credit by the 20th. ₹45,000 in total." }], log: ["23 bounces this month, 6 still unresolved", "Today's 19 SIPs sent for presentation", "Sneha Kakkad pause ends 7 Jan"] },
  { name: "Review Planner", role: "Books portfolio reviews and prepares the one-page report", icon: TrendingUp, status: "Running", runsToday: 4, hoursSaved: 5, accuracy: 92, last: "40 min ago", skills: ["Portfolio", "Goals", "Calendar"], schedule: "Daily 9 AM", log: ["3 families overdue for review over ₹10 L", "Report ready for Ranpariya family", "Mehul: small cap 46% vs goal in 2027"] },
  { name: "KYC Chaser", role: "Chases KYC, nominee and FATCA gaps politely", icon: ShieldCheck, status: "Running", runsToday: 6, hoursSaved: 2.5, accuracy: 94, last: "1 h ago", skills: ["KRA status", "Nominee", "WhatsApp"], schedule: "Every 2 hours", log: ["Parth: KYC validation link resent", "Komal: FATCA received", "Manjulaben: nominee forms drafted"] },
  { name: "Trail Reconciler", role: "Matches AMC trail statements against expected brokerage", icon: IndianRupee, status: "Idle", runsToday: 1, hoursSaved: 3, accuracy: 96, last: "yesterday", skills: ["AMC statements", "Tally", "Gaps"], schedule: "On statement arrival", log: ["November trail ₹5.51 L reconciled", "Narmada MF short by ₹4,120 on 3 folios", "Clawback ₹1,860 on Sneha's early redemption"] },
];

const integrations: Integration[] = [
  { name: "Exchange MF platform", category: "Transactions", status: "Connected", detail: "SIP registrations, mandates and daily debit reports.", synced: "8:04 AM", records: "2,430 live SIPs", mark: "EX", color: "#047857" },
  { name: "RTA feeds", category: "Portfolio", status: "Syncing", detail: "Folio-level holdings from both registrars.", synced: "live", records: "6,112 folios", mark: "RT", color: "#312e81" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "SIP reminders, bounce alerts and review invites.", synced: "just now", records: "1,860 chats", mark: "W", color: "#1f9d55" },
  { name: "KRA status check", category: "Compliance", status: "Connected", detail: "KYC validated, registered or on hold for every PAN.", synced: "9:30 AM", records: "1,240 PANs", mark: "K", color: "#b7791f" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Trail income and AMC receivables.", synced: "yesterday", records: "6 AMC ledgers", mark: "T", color: "#1c4f9c" },
  { name: "Google Calendar", category: "Planning", status: "Available", detail: "Book reviews straight into RM calendars.", synced: "—", records: "—", mark: "GC", color: "#4285f4" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "mf-distributor",
  company: "Nivesh Mitra Wealth",
  brand: "Nivesh Mitra",
  city: "Rajkot",
  state: "GJ",
  icon: PiggyBank,
  tagline: "1,240 families · ₹86.4 Cr under advice · 2,430 live SIPs · 5 people",
  owner: { name: "Hiren Kotecha", first: "Hiren", initials: "HK", role: "Founder" },
  theme: {
    variant: "ledger",
    paper: "#f4f3ec",
    panel: "#fffdf7",
    sunk: "#ebe9df",
    ink: "#1d2330",
    mute: "#666b74",
    line: "#dfdcd0",
    accent: "#047857",
    accentInk: "#ffffff",
    soft: "#e1f0e8",
    ok: "#15803d",
    warn: "#b7791f",
    late: "#b42318",
    info: "#312e81",
    heading: "serif",
  },
  agenda: [
    { at: 9.5, title: "Debit report", detail: "19 SIPs presenting today, ₹1.27 L", tone: "info", module: "calendar" },
    { at: 11, title: "Bounce fixes", detail: "6 unresolved, ₹45,000 a month", count: 6, tone: "late", module: "mandates" },
    { at: 13, title: "Mehul Vaghasiya review slot", detail: "Small cap too high for a 2027 goal", tone: "accent", module: "reviews" },
    { at: 16, title: "Ranpariya SWP draft", detail: "₹1.86 Cr family, review Saturday", tone: "accent", module: "reviews" },
    { at: 18.5, title: "Sabarmati MF partner meet", detail: "Trail ₹1.68 L a month", tone: "neutral", module: "trail" },
  ],
  activity: [
    { time: "11:20 AM", text: "Hetal Pandya signed a fresh e-NACH mandate", tone: "ok" },
    { time: "10:46 AM", text: "SIP Watcher: 19 SIPs sent for presentation, ₹1.27 L", tone: "info" },
    { time: "10:05 AM", text: "Komal Lakhani's ₹4,000 ELSS SIP bounced on 15 Dec", tone: "late" },
    { time: "9:40 AM", text: "Review Planner booked Kishorbhai Ranpariya for Saturday 11 AM", tone: "accent" },
    { time: "9:12 AM", text: "KYC Chaser: Parth Chovatiya's validation link resent", tone: "warn" },
  ],
  asks: [
    { q: "How many SIPs bounced this month?", a: "23 bounces so far in December, out of 1,603 SIPs debited till yesterday (1.4%).\n\n17 are sorted: paid by UPI or re-presented. 6 are still open, worth ₹45,000 a month:\n• Rakesh Sojitra ₹10,000 and Dhaval Mankad ₹8,000: insufficient balance\n• Chirag Patel ₹12,000 and Komal Lakhani ₹4,000: insufficient balance\n• Hetal Pandya ₹5,000: mandate never registered (fresh e-NACH signed today)\n• Ashwin Rajyaguru ₹6,000: mandate cap is ₹5,000\n\nRe-presenting the four balance cases on 21 Dec, after salary credits, usually clears 3 of 4.", sources: ["Exchange debit reports", "SIP Watcher"] },
    { q: "What is debiting today?", a: "19 SIPs, about ₹1.27 L, presenting now. The four largest are Mehul Vaghasiya ₹25,000 (Sabarmati Flexi Cap), Dr. Nirali Bhatt ₹12,500 (ELSS), Bhavesh Kanani ₹10,000 and Komal Lakhani ₹3,000. Komal bounced on the 15th, so Krupa has asked her to keep balance today.\n\nThe next big day is the 20th: 236 SIPs, about ₹16 L.", sources: ["SIP calendar"] },
    { q: "Which families are overdue for a review?", a: "Three with more than ₹10 L each have not been reviewed in 11 months or more:\n• Dr. Nirali Bhatt, ₹74 L, 14 months. ELSS lock-ins end in March.\n• Mehul Vaghasiya, ₹42.5 L, 11 months. 82% equity for a 2027 house goal.\n• Bhavesh Kanani, ₹19.4 L, never reviewed.\n\nReview Planner has reports ready for all three.", sources: ["Portfolio reviews", "RTA holdings"] },
    { q: "How is trail income trending?", a: "December trail is tracking ₹5.8 L, up from ₹5.02 L in July, as AUM grew from ₹76.1 Cr to ₹86.4 Cr. Sabarmati MF is the biggest at ₹1.68 L a month.\n\nOne gap: Narmada MF paid ₹4,120 less than expected for November on 3 folios. Sagar is reconciling it Monday.", sources: ["AMC trail statements", "Tally"] },
    { q: "Draft a bounce message to Rakesh Sojitra", a: "Draft (not sent):\n\n“Kem cho Rakeshbhai, your ₹10,000 SIP in Narmada Large & Mid Cap could not be debited on 1 Dec as the Axis account was short. No penalty from our side. We will present it again on 21 Dec; please keep the balance, or pay today by UPI with the link below so the month is not missed. Krupa, Nivesh Mitra Wealth”", sources: ["Bounced mandates"] },
  ],
  run: {
    label: "Runs at 8 AM, 2 PM and 7 PM. You can run it now.",
    title: "SIP Watcher",
    steps: [
      { text: "Read today's debit report from the exchange", result: "19 SIPs presenting, ₹1.27 L" },
      { text: "Check this month's bounces and their reasons", result: "23 bounces, 6 still open" },
      { text: "Match open bounces to bank balance patterns", result: "4 likely to clear after salary on the 20th" },
      { text: "Check mandates and KYC behind each bounce", result: "1 unregistered, 1 over the limit, 1 frozen account" },
      { text: "Draft client messages and re-presentation list", result: "6 WhatsApp drafts, 4 re-presentations" },
    ],
    outcome: "Re-presenting 4 SIPs on 21 Dec and fixing 2 mandates keeps ₹45,000 a month of SIPs alive. Vipul Bhalodiya needs a call: his bank froze the account for KYC.",
    actions: ["Re-present 4 SIPs on 21 Dec", "Send 6 WhatsApp drafts", "Raise Ashwin's mandate limit", "Call Vipul Bhalodiya"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function MfDistributorDesk() {
  const [sips, setSips] = React.useState(seedSips);
  const [reviews, setReviews] = React.useState(seedReviews);
  const open = sips.filter((s) => s.status === "Bounced").length;

  const modules: DeskModule[] = [
    {
      id: "calendar",
      label: "SIP calendar",
      group: "Clients",
      title: "SIP calendar",
      blurb: "Every live SIP by the date it debits, with bounces marked where they happened",
      icon: CalendarDays,
      notes: ["Each square is a date in December. The bar shows how much debits that day; red dots are bounces.", "Click a date to see the SIPs on it and act on each one: remind, re-present or pause.", "Today's SIPs are presenting now; the numbers move as the bank confirms."],
      render: () => <CalendarHome sips={sips} setSips={setSips} />,
    },
    { id: "mandates", label: "Bounces & KYC", group: "Clients", count: open, title: "Bounces & KYC", blurb: "Every bounced SIP with its reason, and the KYC and mandate fixes behind them", icon: AlertTriangle, render: () => <MandatesTab sips={sips} setSips={setSips} /> },
    { id: "reviews", label: "Portfolio reviews", group: "Clients", count: reviews.filter((r) => r.stage === "due").length, title: "Portfolio reviews", blurb: "Families due a review, booked, done and waiting on paperwork", icon: TrendingUp, render: () => <ReviewsTab reviews={reviews} setReviews={setReviews} /> },
    { id: "trail", label: "Trail commission", group: "Business", title: "Trail commission", blurb: "Assets under advice, trail by AMC and the gaps in each statement", icon: Wallet, render: () => <TrailTab /> },
    { id: "team", label: "People", group: "Office", title: "People", blurb: "RMs, operations and accounts: who is carrying what today", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", group: "Office", title: "Agents", blurb: "Four AI agents watching debits, reviews, KYC and trail", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", group: "Office", title: "Connections", blurb: "The exchange platform, registrar feeds, KRA and WhatsApp", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

const statusTone: Record<SipStatus, Tone> = { Debited: "ok", Presenting: "info", Due: "neutral", Bounced: "late", Paused: "warn" };

/* ---------------- 01 SIP calendar ---------------- */

function CalendarHome({ sips, setSips }: { sips: Sip[]; setSips: React.Dispatch<React.SetStateAction<Sip[]>> }) {
  const desk = useDesk();
  const [day, setDay] = React.useState<number | null>(null);
  const [view, setView] = React.useState<"Amount" | "Count">("Amount");
  const confirmed = useDrift(11, 1.2, 2600);
  const today = Math.min(19, Math.max(0, Math.round(confirmed)));
  const maxAmt = Math.max(...DAY_COUNT.map((_, i) => dayAmount(i + 1)));
  const book = DAY_COUNT.reduce((a, _, i) => a + dayAmount(i + 1), 0);
  const bounces = Object.values(DAY_BOUNCE).reduce((a, b) => a + b, 0);
  const openBounces = sips.filter((s) => s.status === "Bounced");
  const cells = [...Array.from({ length: FIRST_WEEKDAY }, () => 0), ...DAY_COUNT.map((_, i) => i + 1)];
  while (cells.length % 7) cells.push(0);

  const list = day ? sips.filter((s) => s.day === day) : [];
  function setStatus(id: string, status: SipStatus, msg: string) {
    setSips((cur) => cur.map((s) => (s.id === id ? { ...s, status } : s)));
    toast.success(msg);
    desk.log(msg, status === "Bounced" ? "late" : "ok");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Monthly SIP book" value={inr(book, { compact: true })} delta="+3.1%" hint="2,430 live SIPs" icon={CalendarDays} trend={[1.44, 1.48, 1.52, 1.55, 1.58, 1.61, 1.63]} />
        <Stat label="Presenting today" value={`${today} / 19`} hint={`${inr(dayAmount(TODAY), { compact: true })} · bank confirmations`} icon={Landmark} tone="info" />
        <Stat label="Bounces this month" value={bounces} delta="-4" deltaGood={false} hint={`${openBounces.length} still open`} icon={AlertTriangle} tone="late" trend={[31, 29, 30, 27, 26, 27, bounces]} />
        <Stat label="New SIPs in December" value="38" delta="+9" hint="₹2.9 L a month added" icon={BadgeCheck} tone="ok" trend={[22, 27, 25, 31, 29, 38]} />
      </div>
      <Panel live title="December 2026" sub="Tap a date for its SIPs. The fill shows how much debits that day." action={<Segmented size="sm" options={["Amount", "Count"] as const} value={view} onChange={setView} />}>
        <div className="grid grid-cols-7 gap-1.5 text-center font-mono text-[10.5px] uppercase tracking-wider text-d-mute">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <span key={d} className="pb-1">
              {d}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((d, i) => {
            if (!d) return <span key={`x${i}`} className="min-h-[68px]" />;
            const amt = dayAmount(d);
            const fill = view === "Amount" ? amt / maxAmt : DAY_COUNT[d - 1] / Math.max(...DAY_COUNT);
            const past = d < TODAY;
            const isToday = d === TODAY;
            const b = DAY_BOUNCE[d] ?? 0;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setDay(d)}
                className={cn(
                  "group relative flex min-h-[68px] flex-col justify-between overflow-hidden rounded-[4px] border p-1.5 text-left transition-all hover:-translate-y-0.5 hover:border-d-accent",
                  isToday ? "border-d-accent ring-2 ring-d-accent/30" : "border-d-line",
                  past ? "bg-d-sunk/60" : "bg-d-panel",
                )}
              >
                <span className="absolute inset-x-0 bottom-0 transition-[height] duration-700" style={{ height: `${Math.max(4, fill * 100)}%`, background: `color-mix(in oklab, ${past ? "var(--d-ok)" : isToday ? "var(--d-info)" : "var(--d-accent)"} ${past ? 16 : 22}%, transparent)` }} />
                <span className="relative flex items-center justify-between">
                  <span className={cn("font-serif text-[15px] font-semibold", isToday && "text-d-accent")}>{d}</span>
                  {b > 0 && (
                    <span className="flex gap-0.5">
                      {Array.from({ length: Math.min(b, 5) }).map((_, k) => (
                        <span key={k} className="h-1.5 w-1.5 rounded-full bg-d-late" />
                      ))}
                    </span>
                  )}
                </span>
                <span className="relative">
                  <span className="block font-mono text-[10.5px] text-d-mute">{DAY_COUNT[d - 1]} SIPs</span>
                  <span className="tnum block font-mono text-[11.5px] font-semibold">{inr(amt, { compact: true })}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-[12px] text-d-mute">
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-5 rounded-sm" style={{ background: "color-mix(in oklab, var(--d-ok) 30%, transparent)" }} /> debited</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-5 rounded-sm" style={{ background: "color-mix(in oklab, var(--d-info) 35%, transparent)" }} /> presenting today</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-5 rounded-sm" style={{ background: "color-mix(in oklab, var(--d-accent) 35%, transparent)" }} /> due</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-d-late" /> one bounce</span>
        </div>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel icon={AlertTriangle} title="Open bounces" sub="SIPs that missed this month and are not yet sorted" action={<Btn size="sm" onClick={() => desk.goTab("mandates")}>All bounces</Btn>}>
          <ul className="divide-y divide-d-line">
            {openBounces.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium">{s.client}</p>
                  <p className="truncate text-[12px] text-d-mute">{s.day} Dec · {s.reason}</p>
                </div>
                <span className="tnum font-mono text-[13px]">{inr(s.amount)}</span>
                <Btn size="sm" icon={RotateCcw} onClick={() => setStatus(s.id, "Due", `${s.client}: ${inr(s.amount)} re-presented for 21 Dec`)}>
                  21 Dec
                </Btn>
              </li>
            ))}
            {openBounces.length === 0 && <li className="py-6 text-center text-[13px] text-d-mute">All bounces sorted for December.</li>}
          </ul>
        </Panel>
        <Panel icon={TrendingUp} title="Next 10 days" sub="What will debit, by date">
          <Bars height={190} format={(v) => inr(v, { compact: true })} onSelect={(l) => setDay(Number(l))} data={Array.from({ length: 10 }, (_, i) => TODAY + i).filter((d) => d <= 31).map((d) => ({ label: String(d), value: dayAmount(d), tone: d === TODAY ? "info" : "accent" }))} />
        </Panel>
      </div>
      <Sheet
        open={day !== null}
        onOpenChange={(o) => !o && setDay(null)}
        eyebrow={day ? (day < TODAY ? "Debited" : day === TODAY ? "Presenting today" : "Due") : ""}
        title={day ? `${day} December` : ""}
        sub={day ? `${DAY_COUNT[day - 1]} SIPs · ${inr(dayAmount(day))} · ${DAY_BOUNCE[day] ?? 0} bounced` : ""}
        footer={
          <>
            <Btn
              icon={MessageCircle}
              onClick={() => {
                if (!day) return;
                toast.success(`Balance reminders queued for ${day} Dec`, { description: `${DAY_COUNT[day - 1]} clients get a WhatsApp a day before` });
                desk.log(`Balance reminders queued for ${DAY_COUNT[day - 1]} SIPs on ${day} Dec`, "info");
              }}
            >
              Remind all the day before
            </Btn>
            <Btn variant="solid" onClick={() => setDay(null)}>Done</Btn>
          </>
        }
      >
        {day && (
          <div className="space-y-5">
            <KV items={[{ k: "Average SIP", v: inr(dayAvg(day)) }, { k: "Live SIPs", v: DAY_COUNT[day - 1] }, { k: "Bounced", v: DAY_BOUNCE[day] ?? 0 }, { k: "Share of the month", v: `${((dayAmount(day) / book) * 100).toFixed(1)}%` }]} />
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">Largest SIPs on this date</p>
              {list.length === 0 && <p className="rounded-[6px] border border-dashed border-d-line px-3 py-6 text-center text-[12.5px] text-d-mute">Only small SIPs on this date. All under ₹2,500.</p>}
              <ul className="space-y-2">
                {list.map((s) => (
                  <li key={s.id} className="rounded-[6px] border border-d-line p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold">{s.client}</p>
                        <p className="text-[12px] text-d-mute">{s.scheme} · {s.bank} · RM {s.rm}</p>
                        {s.reason && <p className="mt-1 text-[12px] text-d-late">{s.reason}</p>}
                      </div>
                      <div className="text-right">
                        <p className="tnum font-mono text-[13px] font-semibold">{inr(s.amount)}</p>
                        <Pill tone={statusTone[s.status]}>{s.status}</Pill>
                      </div>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {s.status === "Bounced" && (
                        <Btn size="sm" variant="solid" icon={RotateCcw} onClick={() => setStatus(s.id, "Due", `${s.client}: re-presented for 21 Dec`)}>
                          Re-present 21 Dec
                        </Btn>
                      )}
                      {s.status !== "Paused" && s.status !== "Debited" && (
                        <Btn size="sm" icon={PauseCircle} onClick={() => setStatus(s.id, "Paused", `${s.client}: SIP paused for 1 month`)}>
                          Pause 1 month
                        </Btn>
                      )}
                      {s.status === "Paused" && (
                        <Btn size="sm" icon={CheckCheck} onClick={() => setStatus(s.id, "Due", `${s.client}: SIP resumed from next date`)}>
                          Resume
                        </Btn>
                      )}
                      <Btn size="sm" icon={MessageCircle} onClick={() => { toast.success(`WhatsApp sent to ${s.client}`, { description: s.phone }); desk.log(`SIP reminder sent to ${s.client}`); }}>
                        WhatsApp
                      </Btn>
                    </div>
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

/* ---------------- 02 Bounces & KYC ---------------- */

function MandatesTab({ sips, setSips }: { sips: Sip[]; setSips: React.Dispatch<React.SetStateAction<Sip[]>> }) {
  const desk = useDesk();
  const [kyc, setKyc] = React.useState(seedKyc);
  const [open, setOpen] = React.useState<Sip | null>(null);
  const issues = sips.filter((s) => s.reason);
  const reasons = ["Insufficient balance", "Mandate", "KYC / frozen", "Paused"];
  const bucket = (s: Sip) => (s.status === "Paused" ? "Paused" : s.reason?.includes("Insufficient") ? "Insufficient balance" : s.reason?.includes("KYC") ? "KYC / frozen" : "Mandate");

  function resolve(s: Sip, status: SipStatus, msg: string) {
    setSips((cur) => cur.map((x) => (x.id === s.id ? { ...x, status } : x)));
    toast.success(msg);
    desk.log(msg, "ok");
    setOpen(null);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Open bounces" value={sips.filter((s) => s.status === "Bounced").length} hint={inr(sips.filter((s) => s.status === "Bounced").reduce((a, s) => a + s.amount, 0)) + " a month at risk"} icon={AlertTriangle} tone="late" />
        <Stat label="Bounce rate" value="1.4%" delta="-0.3 pts" deltaGood={false} hint="23 of 1,603 this month" icon={Landmark} />
        <Stat label="KYC and mandate fixes" value={kyc.filter((k) => !k.done).length} hint="Mitali owns these" icon={ShieldCheck} tone="warn" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <Panel title="Bounced and paused SIPs" sub="Click a row to fix it">
          <DataTable
            rows={issues}
            rowKey={(s) => s.id}
            search={(s) => `${s.client} ${s.scheme} ${s.bank}`}
            searchPlaceholder="Search client, scheme or bank"
            filter={{ get: bucket, options: reasons }}
            onRow={setOpen}
            bulk={[{ label: "Re-present on 21 Dec", run: (keys) => { setSips((cur) => cur.map((s) => (keys.includes(s.id) && s.status === "Bounced" ? { ...s, status: "Due" } : s))); toast.success(`${keys.length} SIPs re-presented for 21 Dec`); desk.log(`${keys.length} bounced SIPs re-presented for 21 Dec`, "ok"); } }]}
            columns={[
              { key: "client", label: "Client", render: (s) => <span className="font-medium">{s.client}</span>, sort: (s) => s.client },
              { key: "scheme", label: "Scheme", render: (s) => <span className="text-d-mute">{s.scheme}</span>, wide: true },
              { key: "amt", label: "SIP", align: "right", render: (s) => <span className="tnum font-mono">{inr(s.amount)}</span>, sort: (s) => s.amount },
              { key: "day", label: "Date", align: "right", render: (s) => <span className="font-mono">{s.day} Dec</span>, sort: (s) => s.day },
              { key: "why", label: "Reason", render: (s) => <span className="text-[12.5px]">{s.reason}</span>, wide: true },
              { key: "st", label: "Status", render: (s) => <Pill tone={statusTone[s.status]}>{s.status === "Due" ? "Re-presented" : s.status}</Pill> },
            ]}
          />
        </Panel>
        <Panel title="Why SIPs bounce" sub="December, 23 bounces">
          <Donut size={170} center={<span className="font-serif text-[26px] font-semibold">23</span>} sub="bounces" segments={[{ label: "Low balance", value: 15, tone: "late" }, { label: "Mandate issues", value: 5, tone: "warn" }, { label: "Frozen / KYC", value: 2, tone: "info" }, { label: "Account closed", value: 1, tone: "neutral" }]} />
        </Panel>
      </div>
      <Panel icon={FileCheck2} title="KYC, nominee and mandate fixes" sub="Tick when the form is accepted, not when it is sent">
        <Checklist
          items={kyc}
          onToggle={(id) => {
            const k = kyc.find((x) => x.id === id);
            setKyc((cur) => cur.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
            if (k && !k.done) {
              toast.success("Marked done", { description: k.label });
              desk.log(`KYC fix done: ${k.label}`, "ok");
            }
          }}
        />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.id} · ${open.bank}` : ""}
        title={open?.client ?? ""}
        sub={open ? `${open.scheme} · ${inr(open.amount)} on the ${open.day}th` : ""}
        footer={
          open && (
            <>
              <Btn icon={Phone} onClick={() => toast(`Calling ${open.client}`, { description: open.phone })}>Call</Btn>
              <Btn icon={Send} onClick={() => { toast.success("UPI link sent", { description: `${inr(open.amount)} to ${open.client}` }); desk.log(`UPI link for missed SIP sent to ${open.client}`); }}>
                UPI link
              </Btn>
              <Btn variant="solid" icon={RotateCcw} onClick={() => resolve(open, "Due", `${open.client}: re-presented for 21 Dec`)}>
                Re-present
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Reason", v: open.reason ?? "—" }, { k: "RM", v: open.rm }, { k: "Bank", v: open.bank }, { k: "Phone", v: open.phone }]} />
            <div className="rounded-[6px] bg-d-soft p-3 text-[13px] leading-relaxed">
              <p className="mb-1 font-mono text-[10.5px] uppercase tracking-wider text-d-accent">SIP Watcher suggests</p>
              {open.reason?.includes("Insufficient")
                ? "Salary usually lands by the 20th in this account. Re-present on 21 Dec and send a balance reminder on the 20th."
                : open.reason?.includes("limit")
                  ? "The mandate cap is lower than the SIP. Send a fresh e-NACH with a ₹25,000 cap so future step-ups don't bounce."
                  : open.reason?.includes("KYC")
                    ? "The bank froze the account for KYC. Call the client today; re-present only after the bank confirms."
                    : "Ask the client to confirm the mandate in net banking, then re-present."}
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- 03 Portfolio reviews ---------------- */

const reviewCols = [
  { id: "due", label: "Due", tone: "late" as Tone, hint: "Not reviewed in 11+ months" },
  { id: "booked", label: "Booked", tone: "info" as Tone },
  { id: "done", label: "Reviewed", tone: "ok" as Tone },
  { id: "follow", label: "Paperwork pending", tone: "warn" as Tone },
];

function ReviewsTab({ reviews, setReviews }: { reviews: Review[]; setReviews: React.Dispatch<React.SetStateAction<Review[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const r = reviews.find((x) => x.id === open) ?? null;
  function move(id: string, stage: Review["stage"], msg: string) {
    setReviews((cur) => cur.map((x) => (x.id === id ? { ...x, stage, when: stage === "booked" ? "Tue 12:00 at office" : x.when } : x)));
    toast.success(msg);
    desk.log(msg, "accent");
  }
  return (
    <div className="space-y-5">
      <Panel title="Review board" sub="Drag a family to move it, or click for the one-page report">
        <Board
          columns={reviewCols}
          items={reviews}
          itemKey={(x) => x.id}
          getColumn={(x) => x.stage}
          onMove={(id, col) => move(id, col as Review["stage"], `${reviews.find((x) => x.id === id)?.client} moved to ${reviewCols.find((c) => c.id === col)?.label}`)}
          minColumnWidth={220}
          renderCard={(x) => (
            <button type="button" onClick={() => setOpen(x.id)} className="block w-full text-left">
              <p className="pr-4 text-[13.5px] font-semibold">{x.client}</p>
              <p className="text-[12px] text-d-mute">{x.family}</p>
              <p className="tnum mt-1.5 font-mono text-[13px]">{inr(x.aum, { compact: true })}</p>
              <p className="mt-1 text-[11.5px] text-d-mute">{x.when}</p>
            </button>
          )}
        />
      </Panel>
      <Sheet
        open={!!r}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={r?.family}
        title={r?.client ?? ""}
        sub={r ? `${inr(r.aum, { compact: true })} · ${r.sips} SIPs · ${r.goal}` : ""}
        footer={
          r && (
            <>
              <Btn icon={Send} onClick={() => { toast.success("One-page report sent", { description: `PDF to ${r.client} on WhatsApp` }); desk.log(`Review report sent to ${r.client}`); }}>
                Send report
              </Btn>
              {r.stage === "due" && (
                <Btn variant="solid" icon={CalendarDays} onClick={() => move(r.id, "booked", `${r.client} review booked for Tue 12:00`)}>
                  Book review
                </Btn>
              )}
              {r.stage !== "due" && r.stage !== "done" && (
                <Btn variant="solid" icon={CheckCheck} onClick={() => move(r.id, "done", `${r.client} review closed`)}>
                  Mark reviewed
                </Btn>
              )}
            </>
          )
        }
      >
        {r && (
          <div className="space-y-5">
            <div className="flex items-center gap-5">
              <Donut size={130} thickness={16} center={<span className="font-serif text-[18px] font-semibold">{r.equity}%</span>} sub="equity" segments={[{ label: "Equity", value: r.equity, tone: "accent" }, { label: "Debt", value: r.debt, tone: "info" }, { label: "Hybrid", value: r.hybrid, tone: "warn" }]} />
              <KV cols={1} items={[{ k: "Return since start (XIRR)", v: `${r.xirr}%` }, { k: "Goal", v: r.goal }, { k: "Status", v: r.when }]} />
            </div>
            <div className="rounded-[6px] border border-d-line p-3 text-[13px] leading-relaxed">
              <p className="mb-1 font-mono text-[10.5px] uppercase tracking-wider text-d-mute">Note for the meeting</p>
              {r.note}
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- 04 Trail ---------------- */

function TrailTab() {
  const desk = useDesk();
  const aum = useDrift(86.4, 0.05, 3000);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Assets under advice" value={`₹${aum.toFixed(2)} Cr`} delta="+13.5%" hint="since July" icon={PiggyBank} trend={aumByMonth} />
        <Stat label="Trail this month" value="₹5.8 L" delta="+5.3%" hint="tracking, paid in January" icon={IndianRupee} tone="ok" trend={trailByMonth} />
        <Stat label="Statement gaps" value="₹4,120" hint="Narmada MF, 3 folios" icon={AlertTriangle} tone="warn" />
        <Stat label="Clawbacks" value="₹1,860" hint="1 early redemption" icon={RotateCcw} tone="late" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Panel title="Assets and trail, six months" sub="₹ Cr under advice and ₹ L trail per month">
          <AreaChart labels={trailMonths} series={[{ name: "Assets (₹ Cr)", data: aumByMonth, tone: "accent" }, { name: "Trail × 15 (₹ L)", data: trailByMonth.map((t) => +(t * 15).toFixed(1)), tone: "info", dashed: true }]} height={200} />
        </Panel>
        <Panel title="Trail by AMC" sub="Monthly, December estimate">
          <HBars format={(v) => inr(v, { compact: true })} data={trailByAmc} onSelect={(l) => toast(l, { description: `${inr(trailByAmc.find((a) => a.label === l)?.value ?? 0)} a month` })} />
        </Panel>
      </div>
      <Panel title="November statements" sub="Expected vs received, from AMC trail statements" action={<Btn size="sm" icon={Send} onClick={() => { toast.success("Query raised with Narmada MF", { description: "₹4,120 short on 3 folios" }); desk.log("Trail query raised with Narmada MF for ₹4,120", "warn"); }}>Raise Narmada query</Btn>}>
        <ul className="space-y-3">
          {trailByAmc.map((a) => {
            const short = a.label === "Narmada MF" ? 4120 : 0;
            return (
              <li key={a.label} className="grid grid-cols-[130px_1fr_auto] items-center gap-3 text-[13px]">
                <span className="font-medium">{a.label}</span>
                <Meter value={a.value * 0.95 - short} max={a.value * 0.95} tone={short ? "warn" : "ok"} />
                <span className="tnum font-mono text-[12.5px]">{short ? <span className="text-d-warn">−{inr(short)}</span> : <span className="text-d-ok">matched</span>}</span>
              </li>
            );
          })}
        </ul>
      </Panel>
    </div>
  );
}
