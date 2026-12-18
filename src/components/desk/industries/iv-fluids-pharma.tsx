"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Bot,
  ClipboardCheck,
  Droplets,
  FileSignature,
  FlaskConical,
  IndianRupee,
  Landmark,
  Microscope,
  PackageCheck,
  Plug,
  ShieldCheck,
  Snowflake,
  Thermometer,
  Truck,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { HBars, HeatGrid } from "../charts";
import { AgingBar, Checklist, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Sanjeevani Parenterals, Baddi. Fictional large-volume parenterals maker.
   Two form-fill-seal lines. Sterility test runs 14 days before QA release.
   ============================================================ */

const STAGES = ["Compounding", "Filling", "Sterilising", "QC hold", "Released"] as const;
type Stage = (typeof STAGES)[number];
const SIGNERS = ["Production", "IPQA", "QC chemistry", "QC micro", "QA head"] as const;
type Signer = (typeof SIGNERS)[number];

type Batch = {
  no: string;
  product: string;
  pack: "500 mL" | "100 mL";
  bottles: number;
  rate: number;
  stage: Stage;
  /** 0..100 for running stages, sterility day for QC hold */
  pct: number;
  day: number;
  f0?: number;
  signed: Signer[];
  tender?: string;
  deviation?: string;
};

const ALL_BUT_QA: Signer[] = ["Production", "IPQA", "QC chemistry", "QC micro"];
const SEED: Batch[] = [
  { no: "B-26-1428", product: "Dextrose 10%", pack: "500 mL", bottles: 38000, rate: 17.0, stage: "Compounding", pct: 40, day: 0, signed: [] },
  { no: "B-26-1427", product: "Sodium Chloride 0.9%", pack: "500 mL", bottles: 42000, rate: 15.2, stage: "Filling", pct: 61, day: 0, signed: ["Production"], tender: "T-RJ-2611" },
  { no: "B-26-1426", product: "Dextrose 5% + NaCl 0.9% (DNS)", pack: "500 mL", bottles: 40000, rate: 16.4, stage: "Sterilising", pct: 55, day: 0, f0: 9.6, signed: ["Production", "IPQA"] },
  { no: "B-26-1424", product: "Sodium Chloride 0.9%", pack: "100 mL", bottles: 72000, rate: 9.6, stage: "QC hold", pct: 0, day: 3, f0: 18.4, signed: ["Production", "IPQA", "QC chemistry"] },
  { no: "B-26-1421", product: "Metronidazole 0.5%", pack: "100 mL", bottles: 60000, rate: 11.2, stage: "QC hold", pct: 0, day: 5, f0: 17.9, signed: ["Production", "IPQA"], tender: "T-HR-2612", deviation: "DV-088: endotoxin (BET) out of limit on first test, retest running" },
  { no: "B-26-1420", product: "Sodium Chloride 0.9%", pack: "500 mL", bottles: 42000, rate: 15.2, stage: "QC hold", pct: 0, day: 6, f0: 18.8, signed: ["Production", "IPQA", "QC chemistry"], tender: "T-RJ-2611" },
  { no: "B-26-1418", product: "Dextrose 5%", pack: "500 mL", bottles: 42000, rate: 15.8, stage: "QC hold", pct: 0, day: 8, f0: 19.1, signed: ["Production", "IPQA", "QC chemistry"] },
  { no: "B-26-1415", product: "Ringer Lactate", pack: "500 mL", bottles: 41500, rate: 17.1, stage: "QC hold", pct: 0, day: 11, f0: 18.6, signed: ["Production", "IPQA", "QC chemistry"], tender: "T-HP-2610" },
  { no: "B-26-1412", product: "Sodium Chloride 0.9%", pack: "500 mL", bottles: 42000, rate: 15.2, stage: "QC hold", pct: 0, day: 14, f0: 18.9, signed: ALL_BUT_QA, tender: "T-RJ-2611" },
  { no: "B-26-1409", product: "Dextrose 5% + NaCl 0.9% (DNS)", pack: "500 mL", bottles: 40000, rate: 16.4, stage: "QC hold", pct: 0, day: 14, f0: 19.4, signed: ALL_BUT_QA },
  { no: "B-26-1406", product: "Ringer Lactate", pack: "500 mL", bottles: 41000, rate: 17.1, stage: "Released", pct: 100, day: 14, f0: 18.7, signed: [...SIGNERS], tender: "T-HP-2610" },
];
const STAGE_TONE: Record<Stage, Tone> = { Compounding: "neutral", Filling: "info", Sterilising: "warn", "QC hold": "accent", Released: "ok" };
const short = (p: string) => (p.includes("DNS") ? "DNS" : p.includes("Ringer") ? "RL" : p.includes("Metro") ? "Metro" : p.includes("10%") ? "D10" : p.includes("Dextrose 5%") ? "D5" : "NS");

type Tender = { id: string; buyer: string; product: string; qty: number; supplied: number; rate: number; due: string; weeksLeft: number; paid: number; billed: number; overdueDays: number };
const TENDERS: Tender[] = [
  { id: "T-RJ-2611", buyer: "State medical corporation, Rajasthan", product: "NS 0.9% 500 mL", qty: 600000, supplied: 390000, rate: 14.9, due: "31 Dec", weeksLeft: 2, paid: 3950000, billed: 5811000, overdueDays: 38 },
  { id: "T-PB-2608", buyer: "Health systems corporation, Punjab", product: "DNS 500 mL", qty: 250000, supplied: 250000, rate: 16.1, due: "Done", weeksLeft: 0, paid: 1600000, billed: 4025000, overdueDays: 142 },
  { id: "T-HP-2610", buyer: "State health society, Himachal", product: "RL 500 mL", qty: 180000, supplied: 110000, rate: 16.8, due: "15 Jan", weeksLeft: 4, paid: 1176000, billed: 1848000, overdueDays: 21 },
  { id: "T-HR-2612", buyer: "Medical services corporation, Haryana", product: "Metronidazole 100 mL", qty: 300000, supplied: 120000, rate: 10.9, due: "10 Jan", weeksLeft: 3, paid: 0, billed: 1308000, overdueDays: 12 },
  { id: "T-UK-2609", buyer: "Medical supplies board, Uttarakhand", product: "D5 500 mL", qty: 150000, supplied: 150000, rate: 15.4, due: "Done", weeksLeft: 0, paid: 2310000, billed: 2310000, overdueDays: 0 },
];

const HOURS = ["12a", "2a", "4a", "6a", "8a", "10a", "12p", "2p"];
const ROOMS = ["Cold room 1 · samples & media", "Cold room 2 · LAL reagents & APIs", "FG store · ambient"];
const TEMPS = [
  [4.6, 4.8, 4.9, 4.7, 4.5, 4.6, 4.8, 4.7],
  [5.1, 6.4, 8.4, 7.2, 5.6, 5.3, 5.2, 5.4],
  [19, 18, 17, 17, 19, 22, 24, 25],
];

type Stock = { product: string; bottles: number; committed: number; inHold: number };
const STOCK: Stock[] = [
  { product: "NS 0.9% 500 mL", bottles: 64000, committed: 210000, inHold: 84000 },
  { product: "DNS 500 mL", bottles: 38000, committed: 30000, inHold: 40000 },
  { product: "RL 500 mL", bottles: 22000, committed: 70000, inHold: 41500 },
  { product: "D5 500 mL", bottles: 51000, committed: 20000, inHold: 42000 },
  { product: "Metronidazole 100 mL", bottles: 8000, committed: 180000, inHold: 60000 },
  { product: "NS 0.9% 100 mL", bottles: 96000, committed: 40000, inHold: 72000 },
];

const team: TeamMember[] = [
  { name: "Vikram Sood", role: "Managing Director", status: "Busy", load: 88, focus: "Rajasthan tender pace and Punjab dues", tasks: [{ title: "Release call with QA head", due: "11:00" }, { title: "Punjab dues letter", due: "2:00" }, { title: "Haryana: Metronidazole delay note", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2008" },
  { name: "Dr. Neelam Kaushal", role: "QA head", status: "Busy", load: 92, focus: "Final release of 1412 and 1409; DV-088 investigation", tasks: [{ title: "Sign BMR B-26-1412", due: "11:30" }, { title: "Sign BMR B-26-1409", due: "11:45" }, { title: "DV-088 root cause", due: "Fri" }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Arvind Rana", role: "Production manager, FFS lines", status: "On floor", load: 84, focus: "Line 1 NS 500 at 61%; Line 2 changeover to D10", tasks: [{ title: "Line 2 changeover", due: "2:00" }, { title: "Autoclave 2 load sheet", due: "done", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2010" },
  { name: "Ritika Thakur", role: "QC chemistry", status: "On floor", load: 74, focus: "Assay and pH for 1424 and 1420", tasks: [{ title: "Assay B-26-1424", due: "3:00" }, { title: "Cover sterility reads on Saturday", due: "Sat" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Imran Qureshi", role: "QC microbiology", status: "On leave", load: 15, focus: "Back Monday; sterility reads covered by Ritika", tasks: [{ title: "Handover sterility register", due: "done", done: true }], week: [1, 1, 1, 0, 0, 0], since: "2016" },
  { name: "Sunil Chauhan", role: "Engineering & utilities", status: "Busy", load: 70, focus: "Cold room 2 compressor; WFI loop sanitisation for DV-088", tasks: [{ title: "Compressor service quote", due: "today", done: true }, { title: "WFI loop hot sanitisation", due: "tonight" }], week: [1, 1, 1, 1, 1, 1], since: "2013" },
  { name: "Manpreet Kaur", role: "Tenders & dispatch", status: "Busy", load: 80, focus: "Rajasthan truck plan; Haryana supply schedule", tasks: [{ title: "Book 2 trucks for Jaipur", due: "4:00" }, { title: "Haryana revised schedule", due: "5:00" }], week: [1, 1, 1, 1, 1, 0], since: "2017" },
];

const agents: WorkforceAgent[] = [
  { name: "Release Tracker", role: "Follows every batch from compounding to QA release", icon: ShieldCheck, status: "Needs you", runsToday: 12, hoursSaved: 4, accuracy: 97, last: "8 min ago", skills: ["BMR", "Sterility register", "Autoclave F0"], schedule: "Every 30 minutes", inbox: [{ title: "2 batches ready for QA release", detail: "B-26-1412 NS and B-26-1409 DNS: day 14 sterility clear, 4 of 5 signatures." }], log: ["1412 and 1409 cleared sterility day 14", "1426 autoclave F0 at 9.6 and rising", "DV-088 retest due Friday"] },
  { name: "Tender Pacer", role: "Matches released and upcoming batches to tender deliveries", icon: Landmark, status: "Running", runsToday: 3, hoursSaved: 3, accuracy: 92, last: "1 h ago", skills: ["Tender schedules", "LD clauses", "Truck plans"], schedule: "Daily 10 AM", log: ["Rajasthan: 2,10,000 NS left, 2 weeks", "Haryana at risk on Metronidazole", "Himachal on pace"] },
  { name: "Cold Room Guard", role: "Watches room temperatures and raises excursions", icon: Snowflake, status: "Needs you", runsToday: 96, hoursSaved: 2, accuracy: 99, last: "just now", skills: ["Data loggers", "Excursions", "SOP"], schedule: "Every 15 minutes", inbox: [{ title: "Cold room 2 hit 8.4°C at 4 AM", detail: "Compressor short-cycling. LAL reagents moved to Cold room 1 at 5:10 AM. Service quote ₹38,500." }], log: ["CR2 excursion 8.4°C, 2 h 10 min", "Reagents shifted to CR1", "Logged deviation DV-089"] },
  { name: "Dues Follower", role: "Tracks tender bills and government payment cycles", icon: IndianRupee, status: "Running", runsToday: 1, hoursSaved: 2, accuracy: 90, last: "9:30 AM", skills: ["Tender portals", "Bills", "Letters"], schedule: "Weekly, Mondays", log: ["Punjab ₹24.3 L at 142 days", "Rajasthan ₹18.6 L at 38 days", "Drafted Punjab reminder"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Tender bills, stock and purchase.", synced: "9 min ago", records: "14,300 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Autoclave controllers", category: "Production", status: "Connected", detail: "Temperature and F0 for every sterilisation cycle.", synced: "live", records: "3 autoclaves", mark: "AC", color: "#1d6fa5" },
  { name: "Temperature data loggers", category: "Stores", status: "Connected", detail: "Cold rooms and FG store every 15 minutes.", synced: "live", records: "6 loggers", mark: "°C", color: "#2a8aa0" },
  { name: "Tender portals", category: "Tenders", status: "Syncing", detail: "Supply orders and payment status from 5 states.", synced: "10:00 AM", records: "5 tenders", mark: "TP", color: "#b7791f" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Truck updates and distributor orders.", synced: "just now", records: "720 chats", mark: "W", color: "#1f9d55" },
  { name: "Electronic BMR", category: "Quality", status: "Available", detail: "Move paper BMR sign-offs to tablets on the line.", synced: "—", records: "—", mark: "BMR", color: "#475569" },
];

/* ============================================================
   Config
   ============================================================ */

const baseConfig: DeskConfig = {
  slug: "iv-fluids-pharma",
  company: "Sanjeevani Parenterals",
  brand: "Sanjeevani",
  city: "Baddi",
  state: "HP",
  icon: Droplets,
  tagline: "2 FFS lines · 1.8 lakh bottles a day · 5 state tenders · 164 people",
  owner: { name: "Vikram Sood", first: "Vikram", initials: "VS", role: "Managing Director" },
  theme: {
    variant: "inbox",
    paper: "#f3f7f9",
    panel: "#ffffff",
    sunk: "#e8f0f3",
    ink: "#0f2b3d",
    mute: "#587080",
    line: "#d6e3e9",
    accent: "#1d6fa5",
    accentInk: "#ffffff",
    soft: "#dff0f4",
    ok: "#2c8a5f",
    warn: "#b7791f",
    late: "#c2413b",
    info: "#2a8aa0",
    heading: "sans",
    radius: 14,
  },
  brief:
    "Two batches, 82,000 bottles, cleared their 14-day sterility test and only need Dr. Kaushal's signature to go on tomorrow's Rajasthan truck. Metronidazole B-26-1421 is on hold for an endotoxin retest, which puts the Haryana tender behind. Punjab still owes ₹24.3 L after 142 days.",
  pulse: [
    { label: "Batches in QC hold", value: "7", delta: "+1", trend: [5, 6, 6, 7, 6, 6, 7], module: "batches" },
    { label: "Ready to release", value: "82,000", delta: "+82k", trend: [0, 40, 0, 41, 0, 0, 82], tone: "ok", module: "batches" },
    { label: "Rajasthan tender", value: "65%", delta: "+7 pts", trend: [38, 44, 50, 55, 58, 62, 65], tone: "warn", module: "tenders" },
    { label: "Tender dues", value: "₹62.7 L", delta: "+₹4 L", good: false, trend: [52, 55, 57, 59, 60, 62, 62.7], tone: "late", module: "tenders" },
    { label: "Cold room excursions", value: "1", delta: "+1", good: false, trend: [0, 0, 0, 0, 0, 0, 1], tone: "late", module: "stores" },
  ],
  decisions: [
    { id: "s1", kind: "Approve", from: "Release Tracker", title: "QA release for B-26-1412 (NS) and B-26-1409 (DNS)", context: "Both cleared day 14 sterility with no growth. F0 18.9 and 19.4. Production, IPQA and both QC labs have signed the BMR.", recommendation: "Release both. 1412 goes on tomorrow's Rajasthan truck; 1409 to stock for distributor orders.", impact: "82,000 bottles · ₹12.9 L", module: "batches", approveLabel: "Release batches" },
    { id: "s2", kind: "Risk", from: "Dr. Neelam Kaushal", title: "Metronidazole B-26-1421 failed endotoxin on first test", context: "BET came back above limit. The retest is running and reads Friday. The WFI loop was last hot-sanitised 9 days ago.", recommendation: "Keep the batch on hold, hot-sanitise the WFI loop tonight and tell Haryana the next 60,000 bottles move to 10 Jan.", module: "batches", approveLabel: "Hold & inform" },
    { id: "s3", kind: "Money", from: "Dues Follower", title: "Punjab owes ₹24.3 L for 142 days", context: "The DNS supply finished in August. Two reminders sent; the portal shows the bill as 'under verification'.", recommendation: "Send a formal letter with the delivery challans and file on the MSME Samadhaan portal if unpaid by 31 Dec.", impact: "₹24.3 L", module: "tenders", approveLabel: "Send letter" },
    { id: "s4", kind: "Reply", from: "Rajasthan tender cell", title: "\"Can you deliver 1.2 lakh NS 500 mL by 28 Dec?\"", context: "We have 64,000 released bottles in stock and 42,000 more in 1412. B-26-1420 clears sterility on 26 Dec.", recommendation: "Yes: 1,06,000 by 22 Dec and the rest on 27 Dec from 1420. Manpreet to send the truck plan.", impact: "Avoids ₹15,600 a week in penalty", module: "tenders", approveLabel: "Confirm plan" },
    { id: "s5", kind: "Approve", from: "Cold Room Guard", title: "Service Cold room 2 compressor, ₹38,500", context: "It touched 8.4°C at 4 AM for 2 h 10 min. LAL reagents were moved to Cold room 1. Deviation DV-089 is logged.", recommendation: "Approve the service today; keep reagents in Cold room 1 until two clean days.", impact: "₹38,500", module: "stores", approveLabel: "Approve" },
  ],
  agenda: [
    { at: 9, title: "Production meeting", detail: "Line 1 NS, Line 2 changeover", tone: "info", module: "batches" },
    { at: 11, title: "Release review with QA", detail: "1412 and 1409", count: 2, tone: "ok", module: "batches" },
    { at: 14, title: "Punjab dues letter", detail: "₹24.3 L · 142 days", tone: "late", module: "tenders" },
    { at: 16, title: "Rajasthan truck plan", detail: "1,06,000 bottles", tone: "accent", module: "tenders" },
    { at: 21, title: "WFI loop hot sanitisation", detail: "Sunil · for DV-088", tone: "warn", module: "batches" },
  ],
  activity: [
    { time: "11:25 AM", text: "Release Tracker: 1412 and 1409 clear sterility day 14", tone: "ok" },
    { time: "10:50 AM", text: "Autoclave 2 cycle for B-26-1426 started, F0 rising", tone: "info" },
    { time: "10:05 AM", text: "Rajasthan asked for 1.2 lakh NS by 28 Dec", tone: "accent" },
    { time: "5:10 AM", text: "LAL reagents moved from Cold room 2 to Cold room 1", tone: "warn" },
    { time: "4:00 AM", text: "Cold room 2 at 8.4°C, excursion logged DV-089", tone: "late" },
  ],
  asks: [
    { q: "What can we release today?", a: "Two batches, 82,000 bottles:\n• B-26-1412 Sodium Chloride 0.9% 500 mL, 42,000. Sterility day 14 clear, F0 18.9.\n• B-26-1409 DNS 500 mL, 40,000. Sterility day 14 clear, F0 19.4.\n\nBoth need only the QA head's signature. Next up: B-26-1415 Ringer Lactate on day 11, releasable on 21 Dec.", sources: ["Sterile batch release", "Sterility register"] },
    { q: "Will we meet the Rajasthan tender?", a: "Yes, if 1412 is released today. 3,90,000 of 6,00,000 are supplied; 2,10,000 are left with 2 weeks to go. Stock 64,000 + 1412's 42,000 + 1427 (filling, 42,000) + 1420's 42,000 on 26 Dec = 1,90,000. The last 20,000 come from the next NS batch on Line 1. Late delivery costs 0.5% a week, about ₹15,600 a week on the balance.", sources: ["Tenders", "Batches", "Stores"] },
    { q: "How bad is the Metronidazole problem?", a: "B-26-1421 (60,000 bottles) failed endotoxin on the first test. The retest reads Friday. If it fails again, the batch is rejected and Haryana slips: 1,20,000 of 3,00,000 supplied, only 8,000 in stock. Sunil hot-sanitises the WFI loop tonight. I'd tell Haryana now that the next lot moves to 10 Jan.", sources: ["DV-088", "Haryana tender", "Stores"] },
    { q: "Who owes us money?", a: "₹62.7 L across 4 tenders. Punjab ₹24.3 L at 142 days is the worst. Rajasthan ₹18.6 L at 38 days, Haryana ₹13.1 L at 12 days, Himachal ₹6.7 L at 21 days. Uttarakhand is fully paid.", sources: ["Tender portals", "Tally"] },
  ],
  run: {
    label: "Runs every 30 minutes. You can also run it now.",
    title: "Release Tracker",
    steps: [
      { text: "Read 11 batches and their BMR sign-offs", result: "7 in QC hold, 2 at day 14" },
      { text: "Check autoclave F0 for every load", result: "All above 15; 1426 cycle running" },
      { text: "Read the sterility and BET registers", result: "No growth on 1412, 1409; 1421 BET retest" },
      { text: "Match releasable bottles to tender deliveries", result: "1412 to Rajasthan, 1409 to stock" },
      { text: "Prepare release packs for the QA head", result: "2 BMR summaries, 1 deviation note" },
    ],
    outcome: "Releasing 1412 and 1409 today puts 82,000 bottles in stock and keeps the Rajasthan tender on pace. 1421 stays on hold until Friday's retest.",
    actions: ["Release 1412 and 1409", "Book Rajasthan truck", "Tell Haryana about 1421", "Hot-sanitise WFI loop"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

type Store = { batches: Batch[]; setBatches: React.Dispatch<React.SetStateAction<Batch[]>> };

export default function IvFluidsPharmaDesk() {
  const [batches, setBatches] = React.useState(SEED);
  const store: Store = { batches, setBatches };
  const config: DeskConfig = {
    ...baseConfig,
    signature: {
      title: "Sterile batch release",
      sub: "Every batch from compounding to QA release. The ring is the 14-day sterility clock; dots are BMR signatures.",
      module: "batches",
      render: () => <ReleaseDock store={store} />,
    },
  };
  const modules: DeskModule[] = [
    { id: "batches", group: "Quality", label: "Batch release", count: batches.filter((b) => b.stage === "QC hold" && b.day >= 14).length, title: "Sterile batch release", blurb: "Fill, sterilise, QC hold and release, with every BMR signature", icon: ShieldCheck, notes: ["Batches move left to right. In QC hold, the ring counts the 14 days of sterility testing.", "The five dots are the BMR signatures; QA head signs last.", "Click a batch to sign, release or raise a deviation."], render: () => <BatchesModule store={store} /> },
    { id: "tenders", group: "Supply", label: "Tenders", count: TENDERS.filter((t) => t.weeksLeft > 0).length, title: "Tender supplies", blurb: "State tenders, what's supplied, what's left and what they owe", icon: Landmark, render: () => <TendersModule /> },
    { id: "stores", group: "Supply", label: "Stores & cold rooms", count: 1, title: "Stores & cold rooms", blurb: "Finished stock against tender commitments, and room temperatures", icon: Snowflake, render: () => <StoresModule /> },
    { id: "team", group: "Team", label: "People", title: "People", blurb: "QA, QC, production, engineering and tenders", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", group: "Team", label: "Agents", title: "Agents", blurb: "Four AI agents tracking release, tenders, cold rooms and dues", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", group: "Team", label: "Connections", title: "Connections", blurb: "Tally, autoclaves, data loggers and the tender portals", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];
  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: release dock ---------------- */

function SterilityRing({ day }: { day: number }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, day / 14);
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0" aria-hidden>
      <circle cx="20" cy="20" r={r} fill="none" stroke="var(--d-sunk)" strokeWidth="4" />
      <circle cx="20" cy="20" r={r} fill="none" stroke={day >= 14 ? "var(--d-ok)" : "var(--d-accent)"} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${pct * c} ${c}`} transform="rotate(-90 20 20)" />
      <text x="20" y="23.5" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--d-ink)" fontFamily="var(--font-mono)">
        {day}
      </text>
    </svg>
  );
}

function BatchCard({ b, onOpen, live }: { b: Batch; onOpen: () => void; live: number }) {
  const running = b.stage === "Filling" || b.stage === "Sterilising" || b.stage === "Compounding";
  const pct = running ? Math.min(99, Math.round(b.pct + live)) : b.pct;
  const ready = b.stage === "QC hold" && b.day >= 14 && !b.deviation;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="desk-rise w-full rounded-[10px] border bg-d-panel p-2.5 text-left transition-all hover:-translate-y-0.5 hover:shadow-md"
      style={{ borderColor: b.deviation ? "var(--d-late)" : ready ? "var(--d-ok)" : "var(--d-line)" }}
    >
      <div className="flex items-start gap-2">
        {b.stage === "QC hold" ? <SterilityRing day={b.day} /> : <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-d-soft font-mono text-[10.5px] font-semibold text-d-accent">{short(b.product)}</span>}
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10.5px] text-d-mute">{b.no}</p>
          <p className="truncate text-[12.5px] font-semibold">
            {short(b.product)} {b.pack}
          </p>
          <p className="font-mono text-[10.5px] text-d-mute">{(b.bottles / 1000).toFixed(1)}k bottles</p>
        </div>
      </div>
      {running && <Meter value={pct} className="mt-2" height={4} tone={b.stage === "Sterilising" ? "warn" : "info"} />}
      <div className="mt-2 flex items-center justify-between">
        <span className="flex gap-1">
          {SIGNERS.map((s) => (
            <span key={s} title={s} className="h-2 w-2 rounded-full" style={{ background: b.signed.includes(s) ? "var(--d-accent)" : "var(--d-sunk)", outline: s === "QA head" ? "1px solid var(--d-accent)" : undefined }} />
          ))}
        </span>
        {b.deviation ? <Pill tone="late">deviation</Pill> : ready ? <Pill tone="ok">ready</Pill> : running ? <span className="font-mono text-[10.5px] text-d-mute">{pct}%</span> : null}
      </div>
    </button>
  );
}

function ReleaseDock({ store }: { store: Store }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const live = useDrift(0, 1.2, 2500);
  const b = store.batches.find((x) => x.no === open) ?? null;
  const update = (no: string, patch: Partial<Batch>) => store.setBatches((cur) => cur.map((x) => (x.no === no ? { ...x, ...patch } : x)));

  return (
    <div>
      <div className="desk-scroll -mx-5 overflow-x-auto px-5">
        <div className="grid min-w-[760px] grid-cols-[1fr_1fr_1fr_2.2fr_1fr] gap-2">
          {STAGES.map((s) => {
            const list = store.batches.filter((x) => x.stage === s);
            return (
              <div key={s} className="rounded-[12px] bg-d-sunk/70 p-2">
                <p className="mb-2 flex items-center justify-between px-1 text-[11.5px] font-semibold">
                  {s}
                  <span className="font-mono text-d-mute">{list.length}</span>
                </p>
                <div className={s === "QC hold" ? "grid grid-cols-2 gap-2" : "space-y-2"}>
                  {list
                    .sort((x, y) => y.day - x.day)
                    .map((x) => (
                      <BatchCard key={x.no} b={x} live={live} onOpen={() => setOpen(x.no)} />
                    ))}
                  {!list.length && <p className="px-1 text-[11.5px] text-d-mute">Empty</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <Sheet
        open={!!b}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={b ? `${b.no} · ${b.stage}${b.tender ? ` · for ${b.tender}` : ""}` : ""}
        title={b ? `${b.product} ${b.pack}` : ""}
        sub={b ? `${b.bottles.toLocaleString("en-IN")} bottles · ${inr(b.bottles * b.rate, { compact: true })}` : ""}
        footer={
          b && (
            <>
              <Btn
                icon={AlertTriangle}
                disabled={!!b.deviation || b.stage === "Released"}
                onClick={() => {
                  update(b.no, { deviation: "DV-090: raised from the desk, QA to classify" });
                  toast.error(`Deviation raised on ${b.no}`, { description: "Batch quarantined until QA classifies it" });
                  desk.log(`Deviation raised on ${b.no}`, "late");
                }}
              >
                Raise deviation
              </Btn>
              {b.stage === "QC hold" ? (
                <Btn
                  variant="solid"
                  icon={ShieldCheck}
                  disabled={b.day < 14 || !!b.deviation || !ALL_BUT_QA.every((s) => b.signed.includes(s))}
                  onClick={() => {
                    update(b.no, { stage: "Released", signed: [...SIGNERS] });
                    toast.success(`${b.no} released`, { description: `${b.bottles.toLocaleString("en-IN")} bottles to finished goods${b.tender ? ` · allocated to ${b.tender}` : ""}` });
                    desk.log(`QA released ${b.no} ${short(b.product)} ${b.pack}`, "ok");
                    setOpen(null);
                  }}
                >
                  {b.deviation ? "On hold" : b.day < 14 ? `Day ${b.day} of 14` : "QA release"}
                </Btn>
              ) : b.stage !== "Released" ? (
                <Btn
                  variant="solid"
                  onClick={() => {
                    const next = STAGES[STAGES.indexOf(b.stage) + 1];
                    update(b.no, { stage: next, pct: next === "QC hold" ? 0 : 10, day: next === "QC hold" ? 0 : b.day, f0: next === "QC hold" ? 18.6 : b.f0 });
                    toast.success(`${b.no} → ${next}`);
                    desk.log(`${b.no} moved to ${next}`, "info");
                  }}
                >
                  Move to {STAGES[STAGES.indexOf(b.stage) + 1]}
                </Btn>
              ) : (
                <Btn variant="solid" icon={Truck} onClick={() => { toast.success("Added to the next truck", { description: b.tender ?? "Distributor stock" }); desk.log(`${b.no} added to truck plan`); }}>
                  Add to truck
                </Btn>
              )}
            </>
          )
        }
      >
        {b && (
          <div className="space-y-5">
            {b.deviation && <div className="rounded-[12px] border border-d-late/40 bg-d-late/10 p-3 text-[13px] text-d-late">{b.deviation}</div>}
            <KV
              items={[
                { k: "Stage", v: b.stage },
                { k: "Autoclave F0", v: b.f0 ? `${b.f0.toFixed(1)} (min 15)` : "Not yet" },
                { k: "Sterility", v: b.stage === "QC hold" || b.stage === "Released" ? `Day ${b.day} of 14${b.day >= 14 ? ", no growth" : ""}` : "Not started" },
                { k: "Tender", v: b.tender ?? "Distributor stock" },
              ]}
            />
            <div>
              <p className="mb-2 text-[12px] font-medium text-d-mute">BMR signatures</p>
              <Checklist
                items={SIGNERS.map((s) => ({ id: s, label: s, sub: s === "QA head" ? "Signs last, after day 14" : undefined, done: b.signed.includes(s) }))}
                onToggle={(id) => {
                  const s = id as Signer;
                  if (s === "QA head") {
                    toast("QA head signs through the release button");
                    return;
                  }
                  const on = !b.signed.includes(s);
                  update(b.no, { signed: on ? [...b.signed, s] : b.signed.filter((x) => x !== s) });
                  desk.log(`${b.no}: ${s} ${on ? "signed" : "signature withdrawn"}`, on ? "ok" : "warn");
                }}
              />
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Batches module ---------------- */

function BatchesModule({ store }: { store: Store }) {
  const hold = store.batches.filter((b) => b.stage === "QC hold");
  const ready = hold.filter((b) => b.day >= 14 && !b.deviation);
  const temp = useDrift(121.3, 0.08, 2000);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="In QC hold" value={hold.length} hint={`${hold.reduce((a, b) => a + b.bottles, 0).toLocaleString("en-IN")} bottles`} icon={Microscope} />
        <Stat label="Ready to release" value={ready.reduce((a, b) => a + b.bottles, 0).toLocaleString("en-IN")} hint={ready.map((b) => b.no.slice(-4)).join(", ") || "none"} icon={ShieldCheck} tone="ok" />
        <Stat label="Value on hold" value={inr(hold.reduce((a, b) => a + b.bottles * b.rate, 0), { compact: true })} hint="at tender rates" icon={IndianRupee} />
        <Stat label="Autoclave 2" value={`${temp.toFixed(1)}°C`} hint="B-26-1426, F0 rising" icon={Thermometer} tone="warn" />
      </div>
      <Panel live title="Sterile batch release" sub="Click a batch to sign the BMR, release or raise a deviation">
        <ReleaseDock store={store} />
      </Panel>
      <Panel title="Bottles by stage" sub="All open batches">
        <HBars data={STAGES.map((s) => ({ label: s, value: store.batches.filter((b) => b.stage === s).reduce((a, b) => a + b.bottles, 0), tone: STAGE_TONE[s] }))} />
      </Panel>
    </div>
  );
}

/* ---------------- Tenders ---------------- */

function TendersModule() {
  const desk = useDesk();
  const [open, setOpen] = React.useState<Tender | null>(null);
  const dues = TENDERS.reduce((a, t) => a + (t.billed - t.paid), 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Open tenders" value={TENDERS.filter((t) => t.weeksLeft > 0).length} hint="3 states" icon={Landmark} />
        <Stat label="Bottles still to supply" value={TENDERS.reduce((a, t) => a + (t.qty - t.supplied), 0).toLocaleString("en-IN")} icon={PackageCheck} />
        <Stat label="Tender dues" value={inr(dues, { compact: true })} hint="Punjab 142 days" icon={IndianRupee} tone="late" />
        <Stat label="LD exposure" value="₹15,600 a week" hint="Rajasthan, if late" icon={AlertTriangle} tone="warn" />
      </div>
      <Panel title="Supply progress" sub="Click a tender for its schedule and dues">
        <DataTable
          rows={TENDERS}
          rowKey={(t) => t.id}
          onRow={setOpen}
          columns={[
            { key: "id", label: "Tender", render: (t) => <span className="font-mono text-[12px]">{t.id}</span> },
            { key: "b", label: "Buyer", render: (t) => <span className="font-medium">{t.buyer}</span>, sort: (t) => t.buyer },
            { key: "p", label: "Product", render: (t) => <span className="text-d-mute">{t.product}</span>, wide: true },
            { key: "s", label: "Supplied", render: (t) => <div className="flex min-w-[140px] items-center gap-2"><Meter value={t.supplied} max={t.qty} tone={t.supplied >= t.qty ? "ok" : t.weeksLeft <= 2 && t.supplied / t.qty < 0.75 ? "warn" : "accent"} /><span className="font-mono text-[11px] text-d-mute">{Math.round((t.supplied / t.qty) * 100)}%</span></div>, sort: (t) => t.supplied / t.qty },
            { key: "d", label: "Due", render: (t) => <span className="font-mono text-[12px]">{t.due}</span> },
            { key: "o", label: "Owed", align: "right", render: (t) => <span className="tnum font-mono" style={{ color: t.overdueDays > 90 ? "var(--d-late)" : undefined }}>{t.billed - t.paid ? inr(t.billed - t.paid, { compact: true }) : "—"}</span>, sort: (t) => t.billed - t.paid },
          ]}
        />
      </Panel>
      <Panel title="Dues by age" sub="Billed and not paid">
        <AgingBar
          format={(v) => inr(v, { compact: true })}
          buckets={[
            { label: "Under 30 days", value: TENDERS.filter((t) => t.overdueDays > 0 && t.overdueDays <= 30).reduce((a, t) => a + t.billed - t.paid, 0), tone: "ok" },
            { label: "31–90 days", value: TENDERS.filter((t) => t.overdueDays > 30 && t.overdueDays <= 90).reduce((a, t) => a + t.billed - t.paid, 0), tone: "warn" },
            { label: "Over 90 days", value: TENDERS.filter((t) => t.overdueDays > 90).reduce((a, t) => a + t.billed - t.paid, 0), tone: "late" },
          ]}
        />
      </Panel>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open?.id}
        title={open?.buyer ?? ""}
        sub={open ? `${open.product} · ₹${open.rate} a bottle · due ${open.due}` : ""}
        footer={
          open && (
            <>
              <Btn icon={FileSignature} disabled={open.billed === open.paid} onClick={() => { toast.success("Payment letter sent", { description: `${open.buyer} · ${inr(open.billed - open.paid)}` }); desk.log(`Payment letter to ${open.buyer}`); }}>
                Payment letter
              </Btn>
              <Btn variant="solid" icon={Truck} disabled={open.supplied >= open.qty} onClick={() => { toast.success("Truck plan sent to tender cell", { description: `${(open.qty - open.supplied).toLocaleString("en-IN")} bottles left` }); desk.log(`Truck plan sent for ${open.id}`, "info"); }}>
                Send truck plan
              </Btn>
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <KV items={[{ k: "Order", v: `${open.qty.toLocaleString("en-IN")} bottles` }, { k: "Supplied", v: open.supplied.toLocaleString("en-IN") }, { k: "Billed", v: inr(open.billed) }, { k: "Paid", v: inr(open.paid) }, { k: "Oldest unpaid", v: open.overdueDays ? `${open.overdueDays} days` : "—" }, { k: "Late penalty", v: "0.5% a week of undelivered value" }]} />
            <Meter value={open.supplied} max={open.qty} height={8} />
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Stores & cold rooms ---------------- */

function StoresModule() {
  const desk = useDesk();
  const cr1 = useDrift(4.7, 0.08, 3000);
  const cr2 = useDrift(5.4, 0.1, 3000);
  const [view, setView] = React.useState<"Stock" | "Temperatures">("Stock");
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Cold room 1" value={`${cr1.toFixed(1)}°C`} hint="2–8°C · samples & media" icon={Snowflake} tone="ok" />
        <Stat label="Cold room 2" value={`${cr2.toFixed(1)}°C`} hint="hit 8.4°C at 4 AM" icon={Snowflake} tone="warn" />
        <Stat label="Released stock" value={`${(STOCK.reduce((a, s) => a + s.bottles, 0) / 1000).toFixed(0)}k bottles`} icon={PackageCheck} />
        <Stat label="Short against commitments" value={STOCK.filter((s) => s.bottles + s.inHold < s.committed).length} hint="next 14 days" icon={AlertTriangle} tone="late" />
      </div>
      <Panel title={view === "Stock" ? "Finished goods vs tender commitments" : "Room temperatures, last 16 hours"} sub={view === "Stock" ? "Released stock, stock in QC hold, and what's promised in the next 14 days" : "Hover a cell. Cold rooms must stay between 2 and 8°C."} action={<Segmented size="sm" options={["Stock", "Temperatures"] as const} value={view} onChange={setView} />}>
        {view === "Stock" ? (
          <DataTable
            rows={STOCK}
            rowKey={(s) => s.product}
            columns={[
              { key: "p", label: "Product", render: (s) => <span className="font-medium">{s.product}</span> },
              { key: "b", label: "Released", align: "right", render: (s) => <span className="tnum font-mono">{s.bottles.toLocaleString("en-IN")}</span>, sort: (s) => s.bottles },
              { key: "h", label: "In QC hold", align: "right", render: (s) => <span className="tnum font-mono text-d-mute">{s.inHold.toLocaleString("en-IN")}</span> },
              { key: "c", label: "Committed", align: "right", render: (s) => <span className="tnum font-mono">{s.committed.toLocaleString("en-IN")}</span>, sort: (s) => s.committed },
              { key: "cov", label: "Cover", render: (s) => <div className="min-w-[110px]"><Meter value={Math.min(s.bottles + s.inHold, s.committed)} max={s.committed} tone={s.bottles >= s.committed ? "ok" : s.bottles + s.inHold >= s.committed ? "warn" : "late"} /></div>, sort: (s) => (s.bottles + s.inHold) / s.committed },
              {
                key: "a",
                label: "",
                align: "right",
                render: (s) =>
                  s.bottles + s.inHold < s.committed ? (
                    <Btn size="sm" variant="soft" icon={FlaskConical} onClick={() => { toast.success("Batch added to the line plan", { description: `${s.product} · next open slot` }); desk.log(`Extra batch planned: ${s.product}`, "info"); }}>
                      Plan batch
                    </Btn>
                  ) : (
                    <Pill tone="ok">Covered</Pill>
                  ),
              },
            ]}
          />
        ) : (
          <HeatGrid rows={ROOMS} cols={HOURS} values={TEMPS} tone="info" format={(v) => `${v}`} onCell={(r, c) => toast(`${ROOMS[r]} · ${HOURS[c]}`, { description: `${TEMPS[r][c]}°C${r < 2 && TEMPS[r][c] > 8 ? " · excursion" : ""}` })} />
        )}
      </Panel>
      <Panel icon={ClipboardCheck} title="Excursion DV-089" sub="Cold room 2, 4:00 to 6:10 AM, peak 8.4°C">
        <div className="flex flex-wrap items-center gap-4">
          <p className="min-w-[260px] flex-1 text-[13.5px] leading-relaxed">
            The compressor short-cycled overnight. LAL reagents and two API lots were moved to Cold room 1 at 5:10 AM. QA has to decide whether the reagents stay usable; the supplier allows 24 hours up to 10°C.
          </p>
          <Btn
            variant="solid"
            onClick={() => {
              toast.success("Impact note sent to QA", { description: "Reagents within supplier limits; usable" });
              desk.log("DV-089 impact note sent to QA", "ok");
            }}
          >
            Send impact note
          </Btn>
        </div>
      </Panel>
    </div>
  );
}
