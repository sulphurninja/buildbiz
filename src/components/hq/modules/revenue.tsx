"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowUpRight, BellRing, Copy, Download, FileText, Mail, MessageCircle, Send, Sparkles } from "lucide-react";
import {
  AgentNote,
  AgingBar,
  AIMark,
  AreaChart,
  Btn,
  DataTable,
  Explain,
  KV,
  Meter,
  Metric,
  Modal,
  PageHeader,
  Panel,
  PersonAvatar,
  PersonChip,
  Pill,
  Segmented,
  SectionLabel,
  Sheet,
  buildStageLabel,
  rupees,
  type Column,
} from "../kit";
import { useHQ } from "../store";
import { clientBuilds, personById, programById, salesTeam } from "../data";
import { hqHref, hqModuleById } from "../nav";
import type { ClientBuild, Lead, LeadStage, ProgramId } from "../types";
import type { Tone } from "../../desk/types";

/* ============================================================
   Local data. Today is Tue 20 Oct 2026; month target ₹60 L.
   ============================================================ */

function h(n: number, salt = 7) {
  let t = Math.imul(n + 1, 0x9e3779b1) ^ Math.imul(salt + 3, 0x85ebca6b);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const TARGET = 6000000;
const FORECAST = 5480000;
const DAYS_LEFT = 11;
const RUN_RATE = 81000;

const MONTHS: [string, number][] = [["Apr", 30], ["May", 31], ["Jun", 30], ["Jul", 31], ["Aug", 31], ["Sep", 30], ["Oct", 20]];
const allDays = MONTHS.flatMap(([m, n], mi) => Array.from({ length: n }, (_, d) => ({ label: `${d + 1} ${m}`, month: m, day: d + 1, mi })));
const DAYS = allDays.slice(-180);
// Workshop day-2 dates; bookings spike for six days after each one.
const batchEnds = ["28 Apr", "27 May", "24 Jun", "22 Jul", "19 Aug", "16 Sep", "14 Oct"];
const batchIdx = batchEnds.map((l) => DAYS.findIndex((d) => d.label === l)).filter((i) => i >= 0);
// 1 Jan 2026 was a Thursday; day-of-year gives the weekday without Date.
function weekday(mi: number, day: number) {
  const before = 31 + 28 + 31 + MONTHS.slice(0, mi).reduce((a, [, n], i) => a + (i === 6 ? 31 : n), 0);
  return (before + day - 1 + 4) % 7; // 0 = Sunday
}
const rawBooked = DAYS.map((d, i) => {
  const sunday = weekday(d.mi, d.day) === 0;
  const base = (62000 + h(i, 11) * 92000) * (sunday ? 0.3 : 1);
  const spike = batchIdx.reduce((acc, b) => {
    const k = i - b;
    return k >= 1 && k <= 6 ? acc + 560000 * Math.pow(0.58, k - 1) : acc;
  }, 0);
  return base + spike + i * 260;
});
const octStart = DAYS.findIndex((d) => d.label === "1 Oct");
const rawOct = rawBooked.slice(octStart).reduce((a, b) => a + b, 0);
const BOOKED_MTD = 4130000;
const booked = rawBooked.map((v) => Math.round((v * BOOKED_MTD) / rawOct / 100) * 100);
const collected = booked.map((v, i) => {
  const prior = booked.slice(Math.max(0, i - 30), i);
  const avg = prior.length ? prior.reduce((a, b) => a + b, 0) / prior.length : v;
  return Math.round((v * 0.64 + avg * 0.26 * (0.85 + h(i, 12) * 0.3)) / 100) * 100;
});

type Range = "7D" | "MTD" | "30D" | "90D";
const RANGE_LEN: Record<Range, number> = { "7D": 7, MTD: DAYS.length - octStart, "30D": 30, "90D": 90 };
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

// Month-to-date by program; other ranges scale from this mix.
const PROGRAM_MTD: { id: ProgramId; amount: number; units: number }[] = [
  { id: "accelerator", amount: 1049986, units: 14 },
  { id: "dfy", amount: 1141366, units: 3 },
  { id: "systems", amount: 899994, units: 6 },
  { id: "agents", amount: 749997, units: 3 },
  { id: "launchpad", amount: 224991, units: 9 },
  { id: "workshop", amount: 63666, units: 1248 },
];
const ADVISOR_MTD: Record<string, { amount: number; deals: number }> = {
  rohan: { amount: 1262000, deals: 9 },
  sneha: { amount: 1184000, deals: 11 },
  arjun: { amount: 641000, deals: 6 },
  kavya: { amount: 428000, deals: 5 },
  imran: { amount: 187000, deals: 4 },
};
const DIRECT_MTD = 428000;

/* EMI and instalment schedule */
type Instalment = {
  id: string;
  name: string;
  business: string;
  city: string;
  program: ProgramId;
  n: number;
  of: number;
  amount: number;
  /** days until due; negative = late */
  dueIn: number;
  via: "Razorpay EMI link" | "UPI Autopay" | "Bajaj Finserv" | "NACH mandate";
  owner: string;
  lastReminder?: string;
};
const seedInstalments: Instalment[] = [
  { id: "EMI-7741", name: "Harish Patel", business: "Nandini Textiles", city: "Surat", program: "accelerator", n: 2, of: 3, amount: 25000, dueIn: -38, via: "Razorpay EMI link", owner: "sneha", lastReminder: "12 Oct" },
  { id: "EMI-7746", name: "Meenakshi Reddy", business: "LifeLine Diagnostics", city: "Hyderabad", program: "systems", n: 2, of: 3, amount: 50000, dueIn: -24, via: "NACH mandate", owner: "rohan", lastReminder: "16 Oct" },
  { id: "EMI-7752", name: "Gaurav Jain", business: "Om Engineering", city: "Rajkot", program: "accelerator", n: 3, of: 3, amount: 25000, dueIn: -19, via: "UPI Autopay", owner: "arjun" },
  { id: "EMI-7758", name: "Swati Kulkarni", business: "Excel Coaching", city: "Pune", program: "launchpad", n: 2, of: 2, amount: 12500, dueIn: -11, via: "Razorpay EMI link", owner: "kavya", lastReminder: "15 Oct" },
  { id: "EMI-7763", name: "Ashok Goyal", business: "Royal Traders", city: "Jaipur", program: "agents", n: 2, of: 4, amount: 62500, dueIn: -8, via: "NACH mandate", owner: "rohan" },
  { id: "EMI-7769", name: "Rekha Saxena", business: "Kitchen Kart", city: "Lucknow", program: "accelerator", n: 2, of: 3, amount: 25000, dueIn: -6, via: "UPI Autopay", owner: "sneha" },
  { id: "EMI-7771", name: "Tarun Khanna", business: "Swift Logistics", city: "Delhi", program: "systems", n: 3, of: 3, amount: 50000, dueIn: -3, via: "Razorpay EMI link", owner: "arjun" },
  { id: "EMI-7774", name: "Divya Menon", business: "Hotel Green Park", city: "Kochi", program: "accelerator", n: 2, of: 3, amount: 25000, dueIn: -2, via: "Bajaj Finserv", owner: "kavya" },
  { id: "EMI-7780", name: "Prakash Bhatt", business: "Ganesh Agencies", city: "Ahmedabad", program: "systems", n: 2, of: 3, amount: 50000, dueIn: 2, via: "NACH mandate", owner: "rohan" },
  { id: "EMI-7782", name: "Neelam Chopra", business: "Fashion Hub", city: "Ludhiana", program: "accelerator", n: 3, of: 3, amount: 25000, dueIn: 4, via: "UPI Autopay", owner: "sneha" },
  { id: "EMI-7785", name: "Vivek Shetty", business: "Pixel Media", city: "Bengaluru", program: "launchpad", n: 2, of: 2, amount: 12500, dueIn: 6, via: "Razorpay EMI link", owner: "imran" },
  { id: "EMI-7790", name: "Bhavna Desai", business: "Shree Fabrics", city: "Surat", program: "agents", n: 3, of: 4, amount: 62500, dueIn: 9, via: "NACH mandate", owner: "rohan" },
  { id: "EMI-7794", name: "Mahesh Naidu", business: "Sai Polymers", city: "Chennai", program: "accelerator", n: 2, of: 3, amount: 25000, dueIn: 12, via: "Bajaj Finserv", owner: "arjun" },
  { id: "EMI-7799", name: "Lata Agarwal", business: "Balaji Distributors", city: "Nagpur", program: "systems", n: 2, of: 3, amount: 50000, dueIn: 14, via: "UPI Autopay", owner: "sneha" },
  { id: "EMI-7802", name: "Sanjay Rathi", business: "Unique Castings", city: "Indore", program: "accelerator", n: 2, of: 3, amount: 25000, dueIn: 21, via: "Razorpay EMI link", owner: "kavya" },
  { id: "EMI-7806", name: "Ritu Pandey", business: "Vidya Learning", city: "Lucknow", program: "launchpad", n: 2, of: 2, amount: 12500, dueIn: 26, via: "UPI Autopay", owner: "imran" },
];

/* Razorpay payments */
type Payment = {
  id: string;
  at: string;
  name: string;
  business: string;
  city: string;
  gstin?: string;
  program: ProgramId;
  amount: number;
  method: "UPI" | "Card" | "Netbanking" | "EMI" | "NACH";
  status: "Captured" | "Settled" | "Refunded" | "Failed";
  invoice: string;
  note: string;
  by: string;
};
const payments: Payment[] = [
  { id: "pay_PqK7wN2xLmR4tA", at: "Today, 9:48 AM", name: "Sunita Bansal", business: "Laxmi Garments", city: "Surat", gstin: "24AAHFL6612M1ZQ", program: "accelerator", amount: 74999, method: "UPI", status: "Captured", invoice: "BB/26-27/1184", note: "Paid in full after day-2 Q&A", by: "sneha" },
  { id: "pay_PqJ3vB8sYtE1kD", at: "Today, 9:12 AM", name: "Prakash Bhatt", business: "Ganesh Agencies", city: "Ahmedabad", gstin: "24AABFG3390R1Z8", program: "systems", amount: 50000, method: "NACH", status: "Captured", invoice: "BB/26-27/1183", note: "Instalment 1 of 3", by: "rohan" },
  { id: "pay_PqHx2dQ9mWc6nF", at: "Yesterday, 7:41 PM", name: "Kiran Malhotra", business: "Urban Nest Builders", city: "Delhi", gstin: "07AAICU2287P1ZK", program: "dfy", amount: 114000, method: "Netbanking", status: "Settled", invoice: "BB/26-27/1182", note: "30% advance, custom command center", by: "rohan" },
  { id: "pay_PqGr5kT1aZv8pH", at: "Yesterday, 6:05 PM", name: "Deepak Sinha", business: "Mobile World", city: "Mumbai", program: "launchpad", amount: 24999, method: "Card", status: "Settled", invoice: "BB/26-27/1181", note: "Workshop attendee, Batch 14", by: "kavya" },
  { id: "pay_PqF9cM4hJb2sLq", at: "Yesterday, 3:22 PM", name: "Anita Shetty", business: "Care Dental Clinic", city: "Pune", gstin: "27AAPFC1180D1Z2", program: "agents", amount: 249999, method: "Netbanking", status: "Settled", invoice: "BB/26-27/1180", note: "Agent Factory, paid in full", by: "sneha" },
  { id: "pay_PqE6yR7nGd3vWx", at: "Yesterday, 1:10 PM", name: "Manoj Kulkarni", business: "Precision Auto Parts", city: "Ludhiana", gstin: "03AAFCP7741E1ZM", program: "dfy", amount: 156000, method: "Netbanking", status: "Settled", invoice: "BB/26-27/1179", note: "Milestone 1 of 4", by: "rohan" },
  { id: "pay_PqD2tW5pKs9fYe", at: "Yesterday, 11:46 AM", name: "Pooja Agarwal", business: "Kaveri Weaves", city: "Surat", program: "accelerator", amount: 25000, method: "EMI", status: "Settled", invoice: "BB/26-27/1178", note: "EMI 1 of 3 via Razorpay", by: "arjun" },
  { id: "pay_PqC8uE1zNq4hBr", at: "18 Oct, 8:30 PM", name: "Nitin Reddy", business: "Swift Logistics", city: "Hyderabad", program: "accelerator", amount: 74999, method: "UPI", status: "Refunded", invoice: "BB/26-27/1177", note: "Refund within 7-day window; joined wrong program", by: "arjun" },
  { id: "pay_PqB4sF6xHj1mKt", at: "18 Oct, 5:15 PM", name: "Geeta Patel", business: "Shubh Jewellers", city: "Rajkot", gstin: "24AAGFS8813K1ZT", program: "systems", amount: 149999, method: "Netbanking", status: "Settled", invoice: "BB/26-27/1176", note: "Paid in full", by: "rohan" },
  { id: "pay_PqA1rG3wLc7nVu", at: "17 Oct, 9:02 PM", name: "Alok Menon", business: "Annapurna Caterers", city: "Kochi", program: "launchpad", amount: 24999, method: "UPI", status: "Settled", invoice: "BB/26-27/1175", note: "Workshop attendee, Batch 14", by: "imran" },
  { id: "pay_Pq9yH8vMk2pQwS", at: "17 Oct, 4:44 PM", name: "Shalini Gill", business: "Bright Minds Academy", city: "Chandigarh", program: "accelerator", amount: 74999, method: "Card", status: "Failed", invoice: "-", note: "Card declined (bank OTP timeout); retry link sent", by: "kavya" },
  { id: "pay_Pq8wJ5tNb6rXyZ", at: "17 Oct, 12:20 PM", name: "Ramesh Jain", business: "Om Engineering", city: "Rajkot", gstin: "24AACFO5521B1ZD", program: "agents", amount: 62500, method: "NACH", status: "Settled", invoice: "BB/26-27/1174", note: "Instalment 1 of 4", by: "rohan" },
  { id: "pay_Pq7vK1sPc9tAeY", at: "16 Oct, 7:58 PM", name: "Payal Desai", business: "Prime Interiors", city: "Mumbai", program: "accelerator", amount: 74999, method: "UPI", status: "Settled", invoice: "BB/26-27/1173", note: "Paid in full", by: "sneha" },
  { id: "pay_Pq6tL7rQd3uBfX", at: "16 Oct, 2:31 PM", name: "Suresh Naidu", business: "Royal Traders", city: "Chennai", program: "systems", amount: 50000, method: "EMI", status: "Settled", invoice: "BB/26-27/1172", note: "EMI 1 of 3 via Bajaj Finserv", by: "arjun" },
  { id: "pay_Pq4rN9pSg2wDhV", at: "15 Oct, 9:40 PM", name: "Vivek Saxena", business: "Sanjeevani Hospital", city: "Lucknow", gstin: "09AAQFS4410H1ZB", program: "systems", amount: 149999, method: "Card", status: "Settled", invoice: "BB/26-27/1171", note: "HDFC credit card EMI, 6 months (no-cost)", by: "sneha" },
  { id: "pay_Pq3qP5nTh7xEjU", at: "15 Oct, 6:12 PM", name: "Rajesh Goyal", business: "Surya Enterprises", city: "Indore", program: "accelerator", amount: 74999, method: "EMI", status: "Settled", invoice: "BB/26-27/1170", note: "Bajaj Finserv 0% EMI, 3 months", by: "kavya" },
  { id: "pay_Pq2pQ1mUj4yFkT", at: "15 Oct, 11:30 AM", name: "Harish Patel", business: "Nandini Textiles", city: "Surat", gstin: "24AAKFN2203C1Z5", program: "accelerator", amount: 24999, method: "UPI", status: "Settled", invoice: "BB/26-27/1169", note: "EMI 1 of 3", by: "sneha" },
  { id: "pay_Pq1nR7kVk9zGmS", at: "14 Oct, 11:58 PM", name: "Swati Chopra", business: "Gokul Properties", city: "Jaipur", program: "launchpad", amount: 24999, method: "UPI", status: "Settled", invoice: "BB/26-27/1168", note: "Bought during Batch 14 day-2 live offer", by: "imran" },
  { id: "pay_Pq0mS3jWm5aHnR", at: "14 Oct, 11:41 PM", name: "Tarun Reddy", business: "Hotel Green Park", city: "Hyderabad", program: "launchpad", amount: 24999, method: "Card", status: "Settled", invoice: "BB/26-27/1167", note: "Bought during Batch 14 day-2 live offer", by: "imran" },
  { id: "pay_PpZkT9hXn1bJpQ", at: "14 Oct, 11:36 PM", name: "Bhavna Iyer", business: "Kitchen Kart", city: "Chennai", program: "accelerator", amount: 74999, method: "Card", status: "Settled", invoice: "BB/26-27/1166", note: "ICICI credit card EMI, 9 months", by: "sneha" },
  { id: "pay_PpYjU5gYp7cKqP", at: "14 Oct, 11:22 PM", name: "Mahesh Pandey", business: "Vidya Learning", city: "Lucknow", program: "launchpad", amount: 24999, method: "UPI", status: "Failed", invoice: "-", note: "UPI collect request expired; paid next morning on retry", by: "imran" },
  { id: "pay_PpXiV1fZq3dLrN", at: "13 Oct, 4:05 PM", name: "Ritu Menon", business: "Pixel Media", city: "Bengaluru", gstin: "29AAMFP9902L1ZC", program: "agents", amount: 249999, method: "Netbanking", status: "Settled", invoice: "BB/26-27/1165", note: "Agent Factory, paid in full before Diwali", by: "rohan" },
  { id: "pay_Pq5sM3qRf8vCgW", at: "15 Oct, 10:15 PM", name: "Batch 14 seats", business: "1,248 registrations", city: "Mumbai", program: "workshop", amount: 63648, method: "UPI", status: "Settled", invoice: "BB/26-27/W14", note: "Consolidated settlement for ₹51 workshop tickets", by: "meera" },
];

const STATE_CODE: Record<string, [string, string]> = {
  Mumbai: ["27", "Maharashtra"], Pune: ["27", "Maharashtra"], Nagpur: ["27", "Maharashtra"],
  Surat: ["24", "Gujarat"], Ahmedabad: ["24", "Gujarat"], Rajkot: ["24", "Gujarat"],
  Delhi: ["07", "Delhi"], Ludhiana: ["03", "Punjab"], Chandigarh: ["04", "Chandigarh"],
  Hyderabad: ["36", "Telangana"], Kochi: ["32", "Kerala"], Chennai: ["33", "Tamil Nadu"], Bengaluru: ["29", "Karnataka"],
  Jaipur: ["08", "Rajasthan"], Lucknow: ["09", "Uttar Pradesh"], Indore: ["23", "Madhya Pradesh"],
};

/* Done-for-you payment plan: 30 / 30 / 30 / 10, billed as each stage is reached. */
const MILESTONES = [
  { name: "Advance", pct: 0.3, at: "Discovery" },
  { name: "Plan signed off", pct: 0.3, at: "Build" },
  { name: "Client testing done", pct: 0.3, at: "Go-live" },
  { name: "30 days after launch", pct: 0.1, at: "Live" },
] as const;
const STAGE_ORDER: ClientBuild["stage"][] = ["Discovery", "Blueprint", "Build", "UAT", "Go-live", "Live"];

type MilestoneState = "Paid" | "Invoiceable" | "Upcoming";
const MILESTONE_LABEL: Record<MilestoneState, string> = { Paid: "Paid", Invoiceable: "Ready to bill", Upcoming: "Later" };

function milestonesOf(b: ClientBuild) {
  const reached = STAGE_ORDER.indexOf(b.stage);
  return MILESTONES.reduce<{ name: string; amount: number; state: MilestoneState; trigger: string }[]>((acc, m) => {
    const amount = Math.round(b.value * m.pct);
    const paidBefore = acc.reduce((a, x) => a + x.amount, 0);
    const paid = b.paid >= paidBefore + amount - 1;
    const hit = STAGE_ORDER.indexOf(m.at) <= reached || (m.at === "Go-live" && b.stage === "UAT" && b.progress >= 80);
    acc.push({ name: m.name, amount, state: paid ? "Paid" : hit ? "Invoiceable" : "Upcoming", trigger: m.at });
    return acc;
  }, []);
}

const STAGE_WEIGHT: Partial<Record<LeadStage, number>> = { New: 0.05, Contacted: 0.1, Qualified: 0.25, "Call booked": 0.4, Proposal: 0.65 };
const OPEN_STAGES: LeadStage[] = ["New", "Contacted", "Qualified", "Call booked", "Proposal"];
const stageName = (s: LeadStage) => (s === "Qualified" ? "Good fit" : s);

const bucketOf = (dueIn: number) => (dueIn >= 0 ? "Not due yet" : dueIn >= -15 ? "1–15 days late" : dueIn >= -30 ? "16–30 days late" : "31+ days late");
const BUCKETS: { label: string; tone: Tone }[] = [
  { label: "Not due yet", tone: "ok" },
  { label: "1–15 days late", tone: "warn" },
  { label: "16–30 days late", tone: "late" },
  { label: "31+ days late", tone: "accent" },
];

const VIA_LABEL: Record<Instalment["via"], string> = {
  "Razorpay EMI link": "Razorpay pay link",
  "UPI Autopay": "UPI autopay",
  "Bajaj Finserv": "Bajaj Finserv loan",
  "NACH mandate": "Bank auto-debit",
};
const STATUS_LABEL: Record<Payment["status"], string> = { Settled: "In bank", Captured: "Received", Refunded: "Refunded", Failed: "Failed" };
const statusTone = (s: Payment["status"]): Tone => (s === "Settled" ? "ok" : s === "Captured" ? "info" : s === "Refunded" ? "warn" : "late");
const METHOD_LABEL: Record<Payment["method"], string> = { UPI: "UPI", Card: "Card", Netbanking: "Net banking", EMI: "EMI", NACH: "Bank auto-debit" };

const RANGE_LABEL: Record<Range, string> = { "7D": "Last 7 days", MTD: "This month", "30D": "Last 30 days", "90D": "Last 90 days" };
const RANGE_OPTIONS: { value: Range; label: string }[] = [
  { value: "7D", label: "7 days" },
  { value: "MTD", label: "This month" },
  { value: "30D", label: "30 days" },
  { value: "90D", label: "90 days" },
];

type MoneyTab = "due" | "payments" | "projects";
type DueFilter = "Late" | "Due soon" | "All";

/* ============================================================ */

export default function RevenueCenter() {
  const hq = useHQ();
  const router = useRouter();
  const [range, setRange] = React.useState<Range>("MTD");
  const [series, setSeries] = React.useState<"Both" | "Booked" | "Collected">("Both");
  const [instalments, setInstalments] = React.useState(seedInstalments);
  const [emiFilter, setEmiFilter] = React.useState<DueFilter>("Late");
  const [moneyTab, setMoneyTab] = React.useState<MoneyTab>("due");
  const [payment, setPayment] = React.useState<Payment | null>(null);
  const [stage, setStage] = React.useState<LeadStage | null>(null);
  const [build, setBuild] = React.useState<ClientBuild | null>(null);
  const [raised, setRaised] = React.useState<Record<string, boolean>>({});
  const [advisor, setAdvisor] = React.useState<string | null>(null);
  const [gapOpen, setGapOpen] = React.useState(false);
  const [flagged, setFlagged] = React.useState(false);

  /* ----- range maths ----- */
  const len = RANGE_LEN[range];
  const end = DAYS.length;
  const slice = (a: number[], from: number, to: number) => a.slice(Math.max(0, from), to);
  const bookedR = sum(slice(booked, end - len, end));
  const collectedR = sum(slice(collected, end - len, end));
  const bookedPrev = sum(slice(booked, end - 2 * len, end - len));
  const collectedPrev = sum(slice(collected, end - 2 * len, end - len));
  const pct = (a: number, b: number) => (b ? `${a >= b ? "+" : ""}${(((a - b) / b) * 100).toFixed(1)}%` : undefined);
  const scale = bookedR / BOOKED_MTD;
  const rangeLabel = RANGE_LABEL[range];

  const chartLen = Math.max(len, 14);
  const labels = DAYS.slice(end - chartLen).map((d) => d.label);
  const markerIdx = labels.indexOf("14 Oct");
  const chartSeries = [
    ...(series !== "Collected" ? [{ name: "Booked", data: booked.slice(end - chartLen), tone: "accent" as Tone }] : []),
    ...(series !== "Booked" ? [{ name: "Collected", data: collected.slice(end - chartLen), tone: "ok" as Tone }] : []),
  ];

  /* ----- money still to come in ----- */
  const openInst = instalments.filter((i) => i.dueIn !== 999);
  const emiOutstanding = sum(openInst.map((i) => i.amount));
  const overdue = openInst.filter((i) => i.dueIn < 0);
  const dueSoon = openInst.filter((i) => i.dueIn >= 0 && i.dueIn <= 14);
  const buildRows = clientBuilds.map((b) => {
    const ms = milestonesOf(b);
    const next = ms.find((m) => m.state !== "Paid");
    return { b, ms, next, open: b.value - b.paid };
  });
  const dfyOutstanding = sum(buildRows.map((r) => r.open));
  const invoiceable = buildRows.filter((r) => r.next?.state === "Invoiceable" && !raised[r.b.id]);

  /* ----- deals in progress, live from the call list ----- */
  const pipeline = OPEN_STAGES.map((s) => {
    const list = hq.leads.filter((l) => l.stage === s);
    const value = sum(list.map((l) => l.value));
    return { stage: s, count: list.length, value, weighted: Math.round(value * (STAGE_WEIGHT[s] ?? 0)) };
  });
  const pipeTotal = sum(pipeline.map((p) => p.value));
  const pipeWeighted = sum(pipeline.map((p) => p.weighted));
  const pipeMax = Math.max(1, ...pipeline.map((p) => p.value));
  const wonMTD = hq.leads.filter((l) => l.stage === "Won");

  const gap = TARGET - FORECAST;
  const gapLeads = React.useMemo(() => {
    const rank = (l: Lead) => l.value * (l.score / 100) * (l.stage === "Proposal" ? 1.4 : 1);
    return hq.leads
      .filter((l) => l.stage === "Proposal" || l.stage === "Call booked")
      .sort((a, b) => rank(b) - rank(a))
      .slice(0, 6);
  }, [hq.leads]);
  const gapValue = sum(gapLeads.map((l) => l.value));
  const gapExpected = sum(gapLeads.map((l) => Math.round(l.value * Math.min(0.9, l.score / 100))));

  /* ----- salespeople ----- */
  const prorate = Math.min(1, len / 31);
  const board = salesTeam
    .map((p) => {
      const a = ADVISOR_MTD[p.id] ?? { amount: 0, deals: 0 };
      const amount = Math.round(a.amount * scale);
      const target = Math.round((p.target ?? 0) * (range === "MTD" ? 1 : prorate));
      return { p, amount, deals: Math.max(0, Math.round(a.deals * scale)), target, pct: target ? amount / target : 0 };
    })
    .sort((a, b) => b.amount - a.amount);

  /* ----- actions ----- */
  function remind(ids: string[]) {
    const list = instalments.filter((i) => ids.includes(i.id));
    if (!list.length) return;
    setInstalments((cur) => cur.map((i) => (ids.includes(i.id) ? { ...i, lastReminder: "Today" } : i)));
    const total = sum(list.map((i) => i.amount));
    hq.log(`sent ${list.length} payment reminder${list.length > 1 ? "s" : ""} with Razorpay pay links (${rupees(total)})`, "warn");
    hq.notify({ kind: "payment", title: list.length > 1 ? `${list.length} payment reminders sent` : `Reminder sent to ${list[0].name}`, body: `WhatsApp and email with a Razorpay pay link for ${rupees(total)}. AI will follow up in 2 days if it's still unpaid.`, href: "/hq/revenue" });
  }
  function markPaid(i: Instalment) {
    setInstalments((cur) => cur.map((x) => (x.id === i.id ? { ...x, dueIn: 999 } : x)));
    hq.log(`marked ${i.name}'s ${programById[i.program].short} payment ${i.n} of ${i.of} as paid (${rupees(i.amount)})`, "ok");
    toast.success(`${i.name}'s payment marked as paid`, { description: `${rupees(i.amount)} matched to a Razorpay payment.` });
  }
  function raiseInvoice(row: (typeof buildRows)[number]) {
    if (!row.next) return;
    setRaised((cur) => ({ ...cur, [row.b.id]: true }));
    hq.log(`sent the "${row.next.name}" invoice to ${row.b.client} (${rupees(row.next.amount)})`, "accent");
    hq.notify({ kind: "payment", title: `Invoice sent: ${row.b.client.split(",")[0]}`, body: `${row.next.name}, ${rupees(row.next.amount)} + GST. Razorpay pay link sent to the client's accounts contact.`, href: "/hq/revenue" });
  }
  function openGapInCrm() {
    gapLeads.forEach((l) => hq.updateLead(l.id, (cur) => ({ tags: cur.tags.includes("Gap closer") ? cur.tags : [...cur.tags, "Gap closer"], followUpIn: Math.min(cur.followUpIn, 4) })));
    hq.log(`tagged ${gapLeads.length} proposals "Gap closer" to close the ${rupees(gap)} October gap`, "accent");
    hq.notify({ kind: "agent", title: `${gapLeads.length} deals moved to the top of today's calls`, body: `Tagged "Gap closer" and moved to the top of the call list. Worth ${rupees(gapValue)} in full.`, href: "/hq/crm" }, { toast: false });
    toast.success("Opening Call List", { description: `${gapLeads.length} deals tagged "Gap closer".` });
    router.push(`${hqHref("crm")}?focus=${gapLeads.map((l) => l.id).join(",")}`);
  }
  function showDue() {
    setMoneyTab("due");
    document.getElementById("collections")?.scrollIntoView({ behavior: "smooth" });
  }

  /* ----- columns ----- */
  const emiShown = openInst
    .filter((i) => (emiFilter === "Late" ? i.dueIn < 0 : emiFilter === "Due soon" ? i.dueIn >= 0 && i.dueIn <= 14 : true))
    .sort((a, b) => a.dueIn - b.dueIn);

  const payColumns: Column<Payment>[] = [
    {
      key: "who",
      label: "Customer",
      sort: (r) => r.name,
      render: (r) => (
        <span className="block min-w-0">
          <span className="block truncate font-medium">{r.name}</span>
          <span className="block truncate text-[11.5px] text-d-mute">{r.business} · {r.city}</span>
        </span>
      ),
    },
    { key: "prog", label: "Program", render: (r) => <ProgramTag id={r.program} /> },
    { key: "method", label: "Paid by", wide: true, render: (r) => <span className="text-d-mute">{METHOD_LABEL[r.method]}</span> },
    { key: "at", label: "When", wide: true, render: (r) => <span className="whitespace-nowrap text-[12px] text-d-mute">{r.at}</span> },
    { key: "status", label: "Status", render: (r) => <Pill tone={statusTone(r.status)}>{STATUS_LABEL[r.status]}</Pill> },
    { key: "amt", label: "Amount", align: "right", sort: (r) => r.amount, render: (r) => <span className={`tnum font-medium ${r.status === "Refunded" || r.status === "Failed" ? "text-d-mute line-through" : ""}`}>₹{r.amount.toLocaleString("en-IN")}</span> },
  ];

  const settledToday = payments.filter((p) => p.at.startsWith("Today") && p.status !== "Failed");
  const bestDay = Math.max(...booked.slice(end - len));

  const moneySub =
    moneyTab === "due"
      ? `${openInst.length} payments still to come in, worth ${rupees(emiOutstanding)}. ${overdue.length} are late.`
      : moneyTab === "payments"
        ? `${settledToday.length} payments today worth ${rupees(sum(settledToday.map((p) => p.amount)))}. Click a row to see its GST invoice.`
        : `${clientBuilds.length} client projects with ${rupees(dfyOutstanding)} still to bill or collect.`;

  return (
    <div>
      <PageHeader
        icon={hqModuleById.revenue.icon}
        title="Revenue"
        sub="Money booked, money collected, and what's still to come."
        actions={
          <>
            <Segmented options={RANGE_OPTIONS} value={range} onChange={setRange} />
            <Btn icon={Download} onClick={() => { hq.log(`downloaded the revenue sheet (${rangeLabel.toLowerCase()}) for Sahil`, "info"); toast.success("Revenue sheet downloaded", { description: `revenue-${range.toLowerCase()}-20oct.xlsx, with GST split out and ready for Tally.` }); }}>Download</Btn>
            <Btn variant="solid" icon={Sparkles} onClick={() => hq.openAsk("Why is collected revenue lagging bookings this month, and who owes us the most?")}>Ask AI</Btn>
          </>
        }
      />

      {/* Key numbers */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label={`Booked · ${rangeLabel.toLowerCase()}`} value={rupees(bookedR)} delta={pct(bookedR, bookedPrev)} hint={range === "MTD" ? "vs the 20 days before" : "vs the period before"} />
        <Metric label={`Collected · ${rangeLabel.toLowerCase()}`} value={rupees(collectedR)} delta={pct(collectedR, collectedPrev)} hint={`${Math.round((collectedR / bookedR) * 100)}% of what we booked is in the bank`} />
        <Metric label="Still to collect" value={rupees(emiOutstanding + dfyOutstanding)} delta={`${overdue.length} late`} good={false} hint={`${rupees(emiOutstanding)} instalments · ${rupees(dfyOutstanding)} client projects`} onClick={showDue} />
        <Metric label="Expected by month end" value={rupees(FORECAST)} delta={`-${rupees(gap)}`} good={false} hint={`Target ₹60 L · need ${rupees(Math.round((TARGET - BOOKED_MTD) / DAYS_LEFT))} a day`} />
      </div>

      {/* AI forecast */}
      <AgentNote
        className="mt-4"
        title={
          <span className="flex flex-wrap items-center gap-2">
            We&apos;re on track for {rupees(FORECAST)} this month, {rupees(gap)} short of target <AIMark label="AI forecast" />
          </span>
        }
        action={
          <>
            <Btn size="sm" variant="solid" icon={ArrowUpRight} onClick={openGapInCrm}>Open these {gapLeads.length} in Call List</Btn>
            <Btn size="sm" onClick={() => setGapOpen(true)}>See how we worked it out</Btn>
            <Btn size="sm" variant="ghost" onClick={() => hq.openAsk("Which 6 proposals close the October revenue gap, and what's the best next step on each?")}>Ask AI why</Btn>
          </>
        }
      >
        {rupees(BOOKED_MTD)} is booked so far. Since the Batch 14 workshop rush (15–17 Oct), sales have settled at about {rupees(RUN_RATE)} a day. {gapLeads.length} open proposals worth {rupees(gapValue)} ({rupees(gapExpected)} likely) close the gap if{" "}
        {gapLeads.slice(0, 3).map((l) => l.name.split(" ")[0]).join(", ")} and one more sign before 31 Oct. Diwali is on 8 Nov and owners go quiet from Dhanteras, so aim to close by 28 Oct.
      </AgentNote>

      {/* Over time + by program */}
      <div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <Panel
          title="Booked and collected, day by day"
          sub={`Last ${chartLen} days. The marker shows the Batch 14 workshop.`}
          action={<Segmented size="sm" options={["Both", "Booked", "Collected"] as const} value={series} onChange={setSeries} />}
        >
          <AreaChart series={chartSeries} labels={labels} height={250} format={(v) => rupees(v)} marker={markerIdx >= 0 ? { index: markerIdx, label: "Batch 14" } : undefined} />
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-d-line pt-3">
            <MiniStat label="Best day" value={rupees(bestDay)} sub={DAYS[end - len + booked.slice(end - len).indexOf(bestDay)].label} />
            <MiniStat label="Booked per day, on average" value={rupees(Math.round(bookedR / len))} sub={`Over ${len} days`} />
          </div>
        </Panel>

        <Panel title="Sales by program" sub={`${rangeLabel} · ${rupees(bookedR)} booked`}>
          <div className="flex h-3 overflow-hidden rounded-full">
            {PROGRAM_MTD.map((p) => (
              <span key={p.id} className="desk-growx h-full" style={{ width: `${(p.amount / BOOKED_MTD) * 100}%`, background: programById[p.id].color }} title={programById[p.id].short} />
            ))}
          </div>
          <ul className="mt-4 space-y-2.5">
            {PROGRAM_MTD.map((p) => {
              const prog = programById[p.id];
              const amount = Math.round(p.amount * scale);
              const units = Math.max(p.id === "workshop" ? 0 : 1, Math.round(p.units * scale));
              return (
                <li key={p.id} className="flex items-center gap-3 text-[13px]">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: prog.color }} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{prog.short}</span>
                    <span className="block text-[11.5px] text-d-mute">
                      {p.id === "workshop" ? `${units.toLocaleString("en-IN")} seats at ₹51` : `${units} ${p.id === "dfy" ? "projects" : "sign-ups"} · price ${rupees(prog.price)}`}
                    </span>
                  </span>
                  <span className="tnum text-[12.5px] font-medium">{rupees(amount)}</span>
                  <span className="tnum w-10 text-right text-[11.5px] text-d-mute">{Math.round((p.amount / BOOKED_MTD) * 100)}%</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 flex items-start gap-2 rounded-xl bg-d-sunk px-3 py-2.5 text-[12.5px] leading-snug">
            <AIMark className="mt-px shrink-0" />
            Accelerator and done-for-you bring in 53% of sales. Systems is selling better than any month since July: 6 sign-ups from 41 calls.
          </p>
        </Panel>
      </div>

      {/* Salespeople + deals in progress */}
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel title="By salesperson" sub={range === "MTD" ? "Booked this month vs their monthly target. Click a name for details." : `${rangeLabel} vs their target for the same period`} action={<Btn size="sm" variant="ghost" onClick={() => router.push(hqHref("sales-reports"))}>Sales Reports</Btn>}>
          <ol className="space-y-3">
            {board.map((r) => (
              <li key={r.p.id}>
                <button type="button" onClick={() => setAdvisor(r.p.id)} className="flex w-full items-center gap-3 rounded-xl px-1 py-0.5 text-left hover:bg-d-sunk/60">
                  <PersonAvatar id={r.p.id} size={30} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2 text-[13px]">
                      <span className="truncate font-medium">{r.p.name} <span className="font-normal text-d-mute">· {r.deals} deals</span></span>
                      <span className="tnum shrink-0 text-[12.5px]">{rupees(r.amount)} <span className="text-d-mute">of {rupees(r.target)}</span></span>
                    </span>
                    <span className="mt-1.5 flex items-center gap-2">
                      <Meter value={r.pct * 100} tone={r.pct >= 0.7 ? "ok" : r.pct >= 0.45 ? "warn" : "late"} />
                      <span className="tnum w-10 shrink-0 text-right text-[11.5px] text-d-mute">{Math.round(r.pct * 100)}%</span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
            <li className="flex items-center gap-3 border-t border-d-line px-1 pt-3 text-[13px]">
              <PersonAvatar name="Online" size={30} />
              <span className="flex-1 text-d-mute">Bought online, no salesperson</span>
              <span className="tnum text-[12.5px]">{rupees(Math.round(DIRECT_MTD * scale))}</span>
            </li>
          </ol>
        </Panel>

        <Panel title="Deals in progress" sub={`Live from the Call List · ${hq.leads.filter((l) => OPEN_STAGES.includes(l.stage)).length} open leads. Click a stage to see them.`} live>
          <div className="mb-4 grid grid-cols-3 gap-3">
            <MiniStat label="Full value" value={rupees(pipeTotal)} sub="if every deal closed" />
            <MiniStat label="Likely value" value={rupees(pipeWeighted)} sub="based on each stage's odds" />
            <MiniStat label="Won this month" value={String(wonMTD.length)} sub={rupees(sum(wonMTD.map((l) => l.value)))} />
          </div>
          <ul className="space-y-2">
            {pipeline.map((p) => (
              <li key={p.stage}>
                <button type="button" onClick={() => setStage(p.stage)} className="group grid w-full grid-cols-[96px_minmax(0,1fr)_112px] items-center gap-3 text-left text-[12.5px]">
                  <span className="truncate font-medium">{stageName(p.stage)}</span>
                  <span className="relative h-7 overflow-hidden rounded-md bg-d-sunk">
                    <span className="desk-growx absolute inset-y-0 left-0 rounded-md bg-[color-mix(in_oklab,var(--d-accent)_22%,var(--d-panel))]" style={{ width: `${(p.value / pipeMax) * 100}%` }} />
                    <span className="desk-growx absolute inset-y-0 left-0 rounded-md bg-d-accent" style={{ width: `${(p.weighted / pipeMax) * 100}%` }} />
                    <span className="absolute inset-y-0 left-2 flex items-center text-[11px] text-d-ink">
                      <span className="rounded bg-d-panel/85 px-1">{p.count} leads · {Math.round((STAGE_WEIGHT[p.stage] ?? 0) * 100)}% odds</span>
                    </span>
                  </span>
                  <span className="tnum whitespace-nowrap text-right">
                    <span className="block">{rupees(p.weighted)}</span>
                    <span className="block text-[11px] text-d-mute">of {rupees(p.value)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-center gap-3 text-[11.5px] text-d-mute">
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-d-accent" /> Likely value</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-[color-mix(in_oklab,var(--d-accent)_22%,var(--d-panel))]" /> Full value</span>
          </p>
        </Panel>
      </div>

      {/* Money to collect: payments due, recent payments, client projects */}
      <section id="collections" className="mt-4 scroll-mt-24">
        <Panel
          title="Money coming in"
          sub={moneySub}
          action={
            <Segmented
              size="sm"
              value={moneyTab}
              onChange={setMoneyTab}
              options={[
                { value: "due", label: "Payments due", count: openInst.length },
                { value: "payments", label: "Recent payments", count: payments.length },
                { value: "projects", label: "Client projects", count: clientBuilds.length },
              ]}
            />
          }
        >
          {moneyTab === "due" && (
            <div className="desk-rise">
              <AgingBar buckets={BUCKETS.map((b) => ({ ...b, value: sum(openInst.filter((i) => bucketOf(i.dueIn) === b.label).map((i) => i.amount)) }))} format={(v) => rupees(v)} />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <Segmented
                  size="sm"
                  value={emiFilter}
                  onChange={setEmiFilter}
                  options={[
                    { value: "Late", label: "Late", count: overdue.length },
                    { value: "Due soon", label: "Due in 14 days", count: dueSoon.length },
                    { value: "All", label: "All", count: openInst.length },
                  ]}
                />
                <Btn size="sm" variant="solid" icon={BellRing} disabled={!overdue.length} onClick={() => remind(overdue.map((i) => i.id))}>Send reminders to all {overdue.length} late</Btn>
              </div>
              <div className="desk-scroll -mx-5 mt-3 overflow-x-auto px-5">
                <table className="w-full min-w-[720px] border-collapse text-[13px]">
                  <thead>
                    <tr className="border-b border-d-line text-left text-[12px] text-d-mute">
                      <th className="pb-2 pr-3 font-medium">Customer</th>
                      <th className="pb-2 pr-3 font-medium">Program</th>
                      <th className="pb-2 pr-3 font-medium">Payment</th>
                      <th className="pb-2 pr-3 font-medium">Due</th>
                      <th className="pb-2 pr-3 font-medium">Owner</th>
                      <th className="pb-2 pr-3 text-right font-medium">Amount</th>
                      <th className="pb-2 text-right font-medium"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {emiShown.map((i) => (
                      <tr key={i.id} className="border-b border-d-line/70 last:border-0">
                        <td className="py-2.5 pr-3">
                          <span className="block font-medium">{i.name}</span>
                          <span className="block text-[11.5px] text-d-mute">{i.business} · {i.city}</span>
                        </td>
                        <td className="py-2.5 pr-3"><ProgramTag id={i.program} /></td>
                        <td className="py-2.5 pr-3">
                          <span className="block text-[12.5px]">{i.n} of {i.of}</span>
                          <span className="block text-[11.5px] text-d-mute">{VIA_LABEL[i.via]}</span>
                        </td>
                        <td className="py-2.5 pr-3">
                          {i.dueIn < 0 ? <Pill tone={i.dueIn < -15 ? "late" : "warn"}>{-i.dueIn} days late</Pill> : <Pill tone="ok">Due in {i.dueIn} days</Pill>}
                          {i.lastReminder && <span className="mt-0.5 block text-[11px] text-d-mute">Reminded {i.lastReminder.toLowerCase() === "today" ? "today" : i.lastReminder}</span>}
                        </td>
                        <td className="py-2.5 pr-3"><PersonChip id={i.owner} /></td>
                        <td className="tnum py-2.5 pr-3 text-right font-medium">₹{i.amount.toLocaleString("en-IN")}</td>
                        <td className="py-2.5 text-right">
                          <span className="inline-flex gap-1.5">
                            <Btn size="sm" icon={MessageCircle} disabled={i.lastReminder === "Today"} onClick={() => remind([i.id])}>{i.lastReminder === "Today" ? "Reminder sent" : "Send reminder"}</Btn>
                            <Btn size="sm" variant="ghost" onClick={() => markPaid(i)}>Mark as paid</Btn>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!emiShown.length && <p className="py-8 text-center text-[13px] text-d-mute">Nothing to chase here. Every payment in this view is paid.</p>}
              </div>
              <AgentNote className="mt-4">
                Reminders sent before 11 AM on a weekday get paid 2.3× faster than evening ones. Harish Patel (38 days late) has opened the last two pay links without paying, so a call from Sneha will work better than a fourth WhatsApp.
                {" "}
                <button type="button" className="font-medium text-d-accent underline-offset-2 hover:underline" onClick={() => { hq.addTask({ title: "Call Harish Patel about his late Accelerator payment (2 of 3, ₹25,000, 38 days late)", owner: "sneha", status: "Todo", priority: "P1", due: "Today", dueIn: 0, area: "Finance", aiDrafted: true }); hq.log("created a task for Sneha to call Harish Patel about his late payment", "accent"); toast.success("Task created for Sneha", { description: "Due today. You'll find it in Tasks." }); }}>
                  Create a task for Sneha
                </button>
              </AgentNote>
            </div>
          )}

          {moneyTab === "payments" && (
            <div className="desk-rise">
              <DataTable
                rows={payments}
                columns={payColumns}
                rowKey={(r) => r.id}
                search={(r) => `${r.id} ${r.name} ${r.business} ${r.invoice} ${programById[r.program].short}`}
                searchPlaceholder="Search name, invoice or payment ID"
                filter={{ get: (r) => STATUS_LABEL[r.status], options: ["In bank", "Received", "Refunded", "Failed"] }}
                onRow={setPayment}
                pageSize={8}
                dense
              />
            </div>
          )}

          {moneyTab === "projects" && (
            <div className="desk-rise">
              <ul className="grid gap-x-8 gap-y-3 md:grid-cols-2">
                {buildRows.map((r) => (
                  <li key={r.b.id} className="border-b border-d-line pb-3">
                    <div className="flex items-start gap-3">
                      <button type="button" onClick={() => setBuild(r.b)} className="min-w-0 flex-1 text-left">
                        <span className="flex items-center gap-2 text-[13px] font-medium">
                          <span className="truncate">{r.b.client}</span>
                          {r.b.health !== "On track" && <Pill tone={r.b.health === "Blocked" ? "late" : "warn"}>{r.b.health === "Blocked" ? "Stuck" : r.b.health}</Pill>}
                        </span>
                        <span className="mt-1.5 flex gap-1">
                          {r.ms.map((m) => (
                            <span key={m.name} className="h-1.5 flex-1 rounded-full" style={{ flexGrow: m.amount, background: m.state === "Paid" ? "var(--d-ok)" : m.state === "Invoiceable" ? "var(--d-warn)" : "var(--d-sunk)" }} title={`${m.name}: ${MILESTONE_LABEL[m.state]}`} />
                          ))}
                        </span>
                        <span className="mt-1 block text-[11.5px] text-d-mute">
                          {r.next ? <>Next bill: {r.next.name} · {rupees(r.next.amount)}</> : "Fully paid"} · {buildStageLabel[r.b.stage] ?? r.b.stage}
                        </span>
                      </button>
                      <span className="shrink-0 text-right">
                        <span className="tnum block text-[12.5px]">{rupees(r.b.paid)}<span className="text-d-mute"> of {rupees(r.b.value)}</span></span>
                        {r.next?.state === "Invoiceable" && !raised[r.b.id] ? (
                          <Btn size="sm" variant="soft" className="mt-1" icon={FileText} onClick={() => raiseInvoice(r)}>Send invoice</Btn>
                        ) : raised[r.b.id] ? (
                          <Pill tone="info" className="mt-1.5">Invoice sent</Pill>
                        ) : null}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              {invoiceable.length > 0 && (
                <AgentNote className="mt-4">
                  {invoiceable.length} project payment{invoiceable.length > 1 ? "s are" : " is"} ready to bill but not invoiced yet: {rupees(sum(invoiceable.map((r) => r.next?.amount ?? 0)))} waiting.
                  {" "}
                  <button type="button" className="font-medium text-d-accent hover:underline" onClick={() => invoiceable.forEach(raiseInvoice)}>Send all {invoiceable.length} invoices</button>
                </AgentNote>
              )}
            </div>
          )}
        </Panel>
      </section>

      {/* Things AI noticed */}
      <Panel className="mt-4" title="Things AI noticed" sub="Worth a look this week.">
        <ul className="divide-y divide-d-line">
          <Signal tone="late" title="More refunds than usual" body="1 Accelerator refund in 7 days (they joined the wrong program). We usually see 1 a month. The fit check was skipped on that sales call." ask="Show me refunds this quarter and what the calls had in common" />
          <Signal tone="warn" title="Card payments failing at checkout" body="3 cards declined on 17 Oct, all HDFC OTP timeouts. Retry links went out and 1 has paid." ask="How many checkout failures did we have this week and how many recovered?" />
          <Signal tone="ok" title="More people paying by UPI" body="UPI is 46% of October payments, up from 31% in July. Lower fees saved ₹18.4k this month." ask="What did we pay in Razorpay fees this month by method?" />
          {!flagged && (
            <li className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span className="h-2 w-2 shrink-0 rounded-full bg-d-warn" />
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold">2 payments have no invoice yet</span>
                <span className="block text-[12.5px] leading-relaxed text-d-mute">Sahil matches Razorpay payments to Tally every Friday. 2 payments this week (₹1.4 L) don&apos;t have a matching invoice.</span>
              </span>
              <Btn size="sm" icon={Send} onClick={() => { setFlagged(true); hq.notify({ kind: "payment", title: "2 payments need invoices", body: "₹1.4 L came in on 17–18 Oct without matching GST invoices. Sent to Sahil.", href: "/hq/revenue" }); hq.log("told Sahil about 2 Razorpay payments with no invoice", "warn"); }}>Tell Sahil</Btn>
            </li>
          )}
        </ul>
      </Panel>

      {/* Sheets and modals */}
      <PaymentSheet payment={payment} onClose={() => setPayment(null)} />

      <Sheet open={!!stage} onOpenChange={(o) => !o && setStage(null)} eyebrow="Deals in progress" title={stage ? stageName(stage) : ""} sub={stage ? `${hq.leads.filter((l) => l.stage === stage).length} leads · ${Math.round((STAGE_WEIGHT[stage] ?? 0) * 100)}% odds of closing` : undefined} footer={<Btn variant="solid" icon={ArrowUpRight} onClick={() => router.push(hqHref("followups"))}>Open Follow-ups</Btn>}>
        <ul className="divide-y divide-d-line">
          {hq.leads
            .filter((l) => l.stage === stage)
            .sort((a, b) => b.value - a.value)
            .map((l) => (
              <li key={l.id} className="flex items-center gap-3 py-2.5">
                <PersonAvatar id={l.owner} size={26} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{l.name} · {l.company}</span>
                  <span className="block truncate text-[11.5px] text-d-mute">{programById[l.interest].short} · AI rating {l.score}/100 · {l.city}</span>
                </span>
                <span className="tnum text-[12.5px]">{rupees(l.value)}</span>
              </li>
            ))}
        </ul>
      </Sheet>

      <Sheet open={!!build} onOpenChange={(o) => !o && setBuild(null)} eyebrow="Client project" title={build?.client ?? ""} sub={build ? `${build.industry} · ${buildStageLabel[build.stage] ?? build.stage} · ${build.progress}% done` : undefined}>
        {build && (
          <div className="space-y-5">
            <KV items={[{ k: "Project value", v: rupees(build.value) }, { k: "Paid so far", v: rupees(build.paid) }, { k: "Still to collect", v: rupees(build.value - build.paid) }, { k: "Project lead", v: personById[build.lead]?.name }, { k: "Launch", v: build.goLiveIn ? `In ${build.goLiveIn} days` : "Live" }, { k: "Status", v: build.health === "Blocked" ? "Stuck" : build.health }]} />
            <div>
              <SectionLabel>Payment plan</SectionLabel>
              <ol className="space-y-2">
                {milestonesOf(build).map((m, i) => (
                  <li key={m.name} className="flex items-center gap-3 rounded-xl border border-d-line px-3 py-2.5 text-[13px]">
                    <span className="tnum text-[12px] text-d-mute">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{m.name}</span>
                      <span className="block text-[11.5px] text-d-mute">Billed at: {buildStageLabel[m.trigger] ?? m.trigger}</span>
                    </span>
                    <span className="tnum">{rupees(m.amount)}</span>
                    <Pill tone={m.state === "Paid" ? "ok" : m.state === "Invoiceable" ? "warn" : "neutral"}>{MILESTONE_LABEL[m.state]}</Pill>
                  </li>
                ))}
              </ol>
            </div>
            <AgentNote>
              {build.health === "Blocked"
                ? "This project is stuck on the Swiggy connection. Hold the next invoice until it's fixed, or the client may dispute it."
                : build.health === "At risk"
                  ? "Plan sign-off is slipping. Bill the rest of the advance now; the next payment is at least 3 weeks away."
                  : "On track. Send the next invoice the day this step is signed off; this client usually pays in about 6 days."}
            </AgentNote>
          </div>
        )}
      </Sheet>

      <Sheet open={!!advisor} onOpenChange={(o) => !o && setAdvisor(null)} eyebrow="Salesperson" title={advisor ? personById[advisor]?.name : ""} sub={advisor ? personById[advisor]?.title : undefined} footer={<Btn variant="solid" onClick={() => router.push(hqHref("sales-reports"))}>Open Sales Reports</Btn>}>
        {advisor && (() => {
          const row = board.find((b) => b.p.id === advisor);
          const own = hq.leads.filter((l) => l.owner === advisor);
          return (
            <div className="space-y-5">
              <KV items={[{ k: `Booked · ${rangeLabel.toLowerCase()}`, v: rupees(row?.amount ?? 0) }, { k: "Target", v: rupees(row?.target ?? 0) }, { k: "Deals closed", v: row?.deals ?? 0 }, { k: "Open leads", v: own.filter((l) => OPEN_STAGES.includes(l.stage)).length }, { k: "Proposals sent", v: own.filter((l) => l.stage === "Proposal").length }, { k: "Likely value of open deals", v: rupees(sum(own.map((l) => Math.round(l.value * (STAGE_WEIGHT[l.stage] ?? 0))))) }]} />
              <div>
                <SectionLabel>Biggest open deals</SectionLabel>
                <ul className="space-y-1.5">
                  {own.filter((l) => OPEN_STAGES.includes(l.stage)).sort((a, b) => b.value - a.value).slice(0, 6).map((l) => (
                    <li key={l.id} className="flex justify-between gap-3 text-[13px]">
                      <span className="truncate">{l.name} · <span className="text-d-mute">{stageName(l.stage)}</span></span>
                      <span className="tnum">{rupees(l.value)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Btn icon={Sparkles} onClick={() => hq.openAsk(`How can ${personById[advisor]?.first} close the gap to target this month?`)}>Ask AI how {personById[advisor]?.first} can hit target</Btn>
            </div>
          );
        })()}
      </Sheet>

      <Modal open={gapOpen} onOpenChange={setGapOpen} title={`How we got to ${rupees(FORECAST)}`} sub="AI forecast · updated 9:45 AM" width={620}>
        <div className="space-y-2 text-[13px]">
          {[
            ["Booked so far, 1–20 Oct", BOOKED_MTD],
            [`Next ${DAYS_LEFT} days at about ${rupees(RUN_RATE)} a day`, RUN_RATE * DAYS_LEFT],
            ["Likely to sign this month from deals in progress", FORECAST - BOOKED_MTD - RUN_RATE * DAYS_LEFT],
          ].map(([k, v]) => (
            <div key={k as string} className="flex justify-between border-b border-d-line pb-2">
              <span>{k}</span>
              <span className="tnum">{rupees(v as number)}</span>
            </div>
          ))}
          <div className="flex justify-between pt-1 font-semibold">
            <span>Expected by month end</span>
            <span className="tnum">{rupees(FORECAST)}</span>
          </div>
          <div className="flex justify-between text-d-late">
            <span>Short of the ₹60 L target</span>
            <span className="tnum">-{rupees(gap)}</span>
          </div>
        </div>
        <SectionLabel className="mt-5">The {gapLeads.length} proposals that close the gap</SectionLabel>
        <ul className="space-y-1.5">
          {gapLeads.map((l) => (
            <li key={l.id} className="flex items-center gap-3 text-[13px]">
              <PersonAvatar id={l.owner} size={22} />
              <span className="min-w-0 flex-1 truncate">{l.name} · <span className="text-d-mute">{l.company} · {stageName(l.stage)}</span></span>
              <span className="text-[11.5px] text-d-mute" title="AI rating out of 100">{l.score}/100</span>
              <span className="tnum w-16 text-right">{rupees(l.value)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex justify-end gap-2">
          <Btn onClick={() => setGapOpen(false)}>Close</Btn>
          <Btn variant="solid" icon={ArrowUpRight} onClick={() => { setGapOpen(false); openGapInCrm(); }}>Open them in Call List</Btn>
        </div>
      </Modal>
    </div>
  );
}

/* ============================================================ */

function ProgramTag({ id }: { id: ProgramId }) {
  const p = programById[id];
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px]">
      <span className="h-2 w-2 rounded-[2px]" style={{ background: p.color }} />
      {p.short}
    </span>
  );
}

function MiniStat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[12.5px] font-medium text-d-mute">{label}</p>
      <p className="tnum mt-0.5 text-[20px] font-semibold leading-tight tracking-[-0.02em]">{value}</p>
      {sub && <p className="truncate text-[11.5px] text-d-mute">{sub}</p>}
    </div>
  );
}

function Signal({ tone, title, body, ask }: { tone: Tone; title: string; body: string; ask: string }) {
  const hq = useHQ();
  return (
    <li className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: `var(--d-${tone})` }} />
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-semibold">{title}</span>
        <span className="block text-[12.5px] leading-relaxed text-d-mute">{body}</span>
      </span>
      <Btn size="sm" variant="ghost" icon={Sparkles} onClick={() => hq.openAsk(ask)}>Ask AI</Btn>
    </li>
  );
}

function PaymentSheet({ payment, onClose }: { payment: Payment | null; onClose: () => void }) {
  const hq = useHQ();
  const p = payment;
  const [code, stateName] = p ? (STATE_CODE[p.city] ?? ["27", "Maharashtra"]) : ["27", "Maharashtra"];
  const intra = code === "27";
  const taxable = p ? Math.round((p.amount / 1.18) * 100) / 100 : 0;
  const tax = p ? Math.round((p.amount - taxable) * 100) / 100 : 0;
  const sac = p?.program === "dfy" ? "998314" : "999293";
  const fee = p ? Math.round(p.amount * (p.method === "UPI" ? 0 : p.method === "EMI" ? 0.03 : 0.02)) : 0;
  const fmt = (v: number) => `₹${v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return (
    <Sheet
      open={!!p}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={p?.invoice !== "-" ? `Tax invoice ${p?.invoice}` : "Failed payment"}
      title={p ? `${p.name}` : ""}
      sub={p ? `${programById[p.program].name} · ${p.at}` : undefined}
      width={540}
      footer={
        p && (
          <>
            <Btn variant="ghost" icon={Copy} onClick={() => { void navigator.clipboard?.writeText(p.id); toast("Payment ID copied", { description: p.id }); }}>Copy payment ID</Btn>
            {p.status === "Failed" ? (
              <Btn variant="solid" icon={Send} onClick={() => { hq.log(`sent ${p.name} a new Razorpay pay link`, "warn"); hq.notify({ kind: "payment", title: `New pay link sent to ${p.name}`, body: `${rupees(p.amount)} for ${programById[p.program].short}. The link works for 2 days.`, href: "/hq/revenue" }); }}>Send a new pay link</Btn>
            ) : (
              <>
                <Btn icon={Download} onClick={() => toast.success("Invoice PDF downloaded", { description: `${p.invoice.replace(/\//g, "-")}.pdf` })}>Download PDF</Btn>
                <Btn variant="solid" icon={Mail} onClick={() => { hq.log(`emailed GST invoice ${p.invoice} to ${p.name}`, "info"); toast.success("Invoice emailed", { description: `${p.invoice} sent to ${p.name.split(" ")[0].toLowerCase()}@${p.business.toLowerCase().replace(/[^a-z]/g, "").slice(0, 12)}.in` }); }}>Email invoice</Btn>
              </>
            )}
          </>
        )
      }
    >
      {p && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone={statusTone(p.status)}>{STATUS_LABEL[p.status]}</Pill>
            <span className="text-[12px] text-d-mute">Payment ID {p.id}</span>
          </div>

          <div className="rounded-[14px] border border-d-line bg-d-paper p-4 text-[12.5px]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[16px] font-semibold">BuildBiz AI Solutions Pvt. Ltd.</p>
                <p className="text-d-mute">Andheri East, Mumbai 400069 · Maharashtra (27)</p>
                <p className="text-[11.5px] text-d-mute">GSTIN 27AAJCB4821K1Z6</p>
              </div>
              <p className="text-right text-[11.5px] text-d-mute">{p.invoice}<br />{p.at.replace("Today", "20 Oct").replace("Yesterday", "19 Oct")}</p>
            </div>
            <div className="mt-4 border-t border-d-line pt-3">
              <p className="text-[12px] font-medium text-d-mute">Billed to</p>
              <p className="mt-0.5 font-medium">{p.business} <span className="font-normal text-d-mute">({p.name})</span></p>
              <p className="text-d-mute">{p.city}, {stateName} ({code}) · {p.gstin ? <>GSTIN {p.gstin}</> : "No GSTIN (individual)"}</p>
            </div>
            <table className="mt-4 w-full text-[12.5px]">
              <thead>
                <tr className="border-b border-d-line text-left text-[11.5px] text-d-mute">
                  <th className="pb-1.5 font-medium">Item</th>
                  <th className="pb-1.5 font-medium"><Explain tip="Service code required on GST invoices">SAC</Explain></th>
                  <th className="pb-1.5 text-right font-medium">Before GST</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-d-line">
                  <td className="py-2 pr-2">{programById[p.program].name}<span className="block text-[11px] text-d-mute">{p.note}</span></td>
                  <td className="py-2">{sac}</td>
                  <td className="tnum py-2 text-right">{fmt(taxable)}</td>
                </tr>
                {intra ? (
                  <>
                    <tr><td className="pt-2 text-d-mute" colSpan={2}>CGST 9%</td><td className="tnum pt-2 text-right">{fmt(tax / 2)}</td></tr>
                    <tr><td className="text-d-mute" colSpan={2}>SGST 9%</td><td className="tnum text-right">{fmt(tax / 2)}</td></tr>
                  </>
                ) : (
                  <tr><td className="pt-2 text-d-mute" colSpan={2}>IGST 18% (other state)</td><td className="tnum pt-2 text-right">{fmt(tax)}</td></tr>
                )}
                <tr className="border-t border-d-line font-semibold"><td className="pt-2" colSpan={2}>Total</td><td className="tnum pt-2 text-right">{fmt(p.amount)}</td></tr>
              </tbody>
            </table>
            <p className="mt-3 text-[11.5px] text-d-mute">Place of supply: {stateName}. {p.gstin ? "Business customer, so they can claim this GST back." : "Individual customer."} The e-invoice is created when the money reaches our bank.</p>
          </div>

          <KV items={[{ k: "Paid by", v: METHOD_LABEL[p.method] }, { k: "Razorpay fee (incl. GST)", v: p.status === "Failed" ? "-" : rupees(fee) }, { k: "We receive", v: p.status === "Failed" ? "-" : rupees(p.amount - fee) }, { k: "Sold by", v: personById[p.by]?.name ?? p.by }]} />
          {p.gstin && <AgentNote>GSTIN checked on the GST portal: active, and the legal name matches {p.business}.</AgentNote>}
        </div>
      )}
    </Sheet>
  );
}
