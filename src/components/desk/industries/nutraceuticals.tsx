"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  BadgeCheck,
  Boxes,
  FlaskConical,
  Leaf,
  Link2,
  Microscope,
  Package,
  Plug,
  RotateCcw,
  Send,
  ShieldCheck,
  Sprout,
  Stamp,
  Tag,
  Users,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { HBars } from "../charts";
import { Board, Checklist, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Ojas Herbal Labs, Haridwar. Fictional herbal nutraceutical
   maker: own brand plus private label for D2C wellness brands.
   ============================================================ */

const STAMPS = ["Herb lot", "Extraction", "Blend", "Fill", "COA", "Label", "Release"] as const;
type StampId = (typeof STAMPS)[number];
type StampState = "done" | "pending" | "hold";
type StampEntry = { state: StampState; by?: string; on?: string; detail: string };

type Batch = {
  id: string;
  product: string;
  form: string;
  client: string;
  units: string;
  value: number;
  herbLot: string;
  mfg: string;
  exp: string;
  stamps: Record<StampId, StampEntry>;
};

function s(state: StampState, detail: string, by?: string, on?: string): StampEntry {
  return { state, detail, by, on };
}

const seedBatches: Batch[] = [
  {
    id: "OJ-2611",
    product: "Ashwagandha root extract 500 mg",
    form: "Veg capsules, 60s",
    client: "Vedura Wellness",
    units: "2,000 bottles",
    value: 412000,
    herbLot: "HL-0931",
    mfg: "Nov 2026",
    exp: "Oct 2028",
    stamps: {
      "Herb lot": s("done", "Withania somnifera root, Neemuch. HPTLC identity matched, moisture 7.8%.", "Dr. Kavita", "2 Dec"),
      Extraction: s("done", "Hydro-alcoholic, 12:1. Yield 8.4%. Withanolides 5.2% by HPLC.", "Vinod", "6 Dec"),
      Blend: s("done", "Extract + MCC + silica. Blend uniformity RSD 2.1%.", "Vinod", "9 Dec"),
      Fill: s("done", "1,20,000 capsules, weight variation within ±5%.", "Sonu", "11 Dec"),
      COA: s("pending", "Assay and heavy metals passed. Microbial count due tomorrow 11 AM."),
      Label: s("done", "FSSAI nutraceutical label approved by Vedura on WhatsApp.", "Ritu", "8 Dec"),
      Release: s("pending", "Waits on COA."),
    },
  },
  {
    id: "OJ-2609",
    product: "Shilajit resin, purified",
    form: "Amber jar, 20 g",
    client: "Ojas (own brand)",
    units: "3,500 jars",
    value: 1225000,
    herbLot: "HL-0924",
    mfg: "Nov 2026",
    exp: "Nov 2029",
    stamps: {
      "Herb lot": s("done", "Raw shilajit, Kinnaur. Fulvic acid 62%.", "Dr. Kavita", "18 Nov"),
      Extraction: s("done", "Water purification, 3 washes, sun-dried.", "Vinod", "26 Nov"),
      Blend: s("done", "Single ingredient, homogenised.", "Vinod", "28 Nov"),
      Fill: s("done", "3,500 jars filled, 20.1 g average.", "Sonu", "2 Dec"),
      COA: s("hold", "Lead 1.8 ppm against our 1.5 ppm in-house limit (FSSAI limit is higher). Retest sent to NABL lab."),
      Label: s("done", "Own label, batch printed.", "Ritu", "1 Dec"),
      Release: s("hold", "On hold till retest."),
    },
  },
  {
    id: "OJ-2612",
    product: "Moringa + spirulina tablets",
    form: "Tablets, 90s",
    client: "NutriRoots",
    units: "4,000 bottles",
    value: 548000,
    herbLot: "HL-0935",
    mfg: "Dec 2026",
    exp: "Nov 2028",
    stamps: {
      "Herb lot": s("done", "Moringa leaf powder, Tirunelveli. Identity matched.", "Dr. Kavita", "5 Dec"),
      Extraction: s("done", "Powder, no extraction. Sieved 80 mesh.", "Vinod", "7 Dec"),
      Blend: s("pending", "Spirulina lot arriving today from Madurai."),
      Fill: s("pending", "Tableting booked on press 2, Friday."),
      COA: s("pending", "—"),
      Label: s("pending", "NutriRoots wants the protein claim reworded."),
      Release: s("pending", "—"),
    },
  },
  {
    id: "OJ-2608",
    product: "Curcumin 95% with piperine",
    form: "Veg capsules, 60s",
    client: "PeakVeda",
    units: "5,000 bottles",
    value: 890000,
    herbLot: "HL-0920",
    mfg: "Nov 2026",
    exp: "Oct 2028",
    stamps: {
      "Herb lot": s("done", "Curcumin 95% extract, Erode supplier with COA.", "Dr. Kavita", "12 Nov"),
      Extraction: s("done", "Bought as extract. Re-tested: 95.4%.", "Vinod", "13 Nov"),
      Blend: s("done", "Curcumin + piperine 5 mg. RSD 1.8%.", "Vinod", "20 Nov"),
      Fill: s("done", "3,00,000 capsules.", "Sonu", "24 Nov"),
      COA: s("done", "All tests passed. COA OJ-2608 signed.", "Dr. Kavita", "3 Dec"),
      Label: s("done", "Approved by PeakVeda.", "Ritu", "28 Nov"),
      Release: s("done", "Released. Dispatched to Gurugram warehouse.", "Dr. Kavita", "4 Dec"),
    },
  },
  {
    id: "OJ-2614",
    product: "Triphala churna",
    form: "Pouch, 100 g",
    client: "Himgiri Organics",
    units: "6,000 pouches",
    value: 270000,
    herbLot: "HL-0937",
    mfg: "Dec 2026",
    exp: "Nov 2028",
    stamps: {
      "Herb lot": s("pending", "Amla lot moisture 11.2%, above 10%. Drying in progress."),
      Extraction: s("pending", "—"),
      Blend: s("pending", "—"),
      Fill: s("pending", "—"),
      COA: s("pending", "—"),
      Label: s("done", "Artwork approved.", "Ritu", "10 Dec"),
      Release: s("pending", "—"),
    },
  },
];

type HerbLot = { id: string; herb: string; part: string; supplier: string; origin: string; kg: number; moisture: number; identity: "Matched" | "Pending" | "Failed"; status: "Quarantine" | "Approved" | "Rejected"; rate: number };
const seedHerbs: HerbLot[] = [
  { id: "HL-0937", herb: "Amla", part: "Fruit, dried", supplier: "Pratapgarh Amla Udyog", origin: "Pratapgarh, UP", kg: 1200, moisture: 11.2, identity: "Matched", status: "Quarantine", rate: 142 },
  { id: "HL-0938", herb: "Haritaki", part: "Fruit", supplier: "Uttarakhand Jadi Booti Kendra", origin: "Dehradun", kg: 600, moisture: 8.1, identity: "Matched", status: "Approved", rate: 180 },
  { id: "HL-0939", herb: "Bibhitaki", part: "Fruit", supplier: "Uttarakhand Jadi Booti Kendra", origin: "Dehradun", kg: 600, moisture: 8.6, identity: "Pending", status: "Quarantine", rate: 165 },
  { id: "HL-0935", herb: "Moringa", part: "Leaf powder", supplier: "Tirunelveli Moringa Growers FPO", origin: "Tirunelveli", kg: 900, moisture: 6.4, identity: "Matched", status: "Approved", rate: 230 },
  { id: "HL-0931", herb: "Ashwagandha", part: "Root", supplier: "Neemuch Mandi, Agarwal Traders", origin: "Neemuch, MP", kg: 2400, moisture: 7.8, identity: "Matched", status: "Approved", rate: 310 },
  { id: "HL-0940", herb: "Giloy", part: "Stem", supplier: "Haridwar Van Upaj", origin: "Haridwar", kg: 450, moisture: 9.4, identity: "Failed", status: "Quarantine", rate: 120 },
  { id: "HL-0924", herb: "Shilajit", part: "Resin, raw", supplier: "Kinnaur Himalayan Minerals", origin: "Kinnaur, HP", kg: 90, moisture: 14, identity: "Matched", status: "Approved", rate: 2800 },
];

type Stage = "brief" | "label" | "production" | "qc" | "shipped";
type PLOrder = { id: string; client: string; sku: string; qty: string; value: number; stage: Stage; due: string; note: string };
const seedOrders: PLOrder[] = [
  { id: "PL-118", client: "Vedura Wellness", sku: "Ashwagandha 500 mg × 60", qty: "2,000", value: 412000, stage: "qc", due: "19 Dec", note: "Micro result tomorrow" },
  { id: "PL-121", client: "NutriRoots", sku: "Moringa + spirulina × 90", qty: "4,000", value: 548000, stage: "production", due: "28 Dec", note: "Spirulina arriving" },
  { id: "PL-122", client: "Himgiri Organics", sku: "Triphala churna 100 g", qty: "6,000", value: 270000, stage: "production", due: "2 Jan", note: "Amla drying" },
  { id: "PL-124", client: "Saatvik Daily", sku: "Brahmi + shankhpushpi gummies", qty: "10,000", value: 960000, stage: "brief", due: "Jan", note: "Formula trial 2 of 3" },
  { id: "PL-125", client: "PeakVeda", sku: "Curcumin repeat × 60", qty: "8,000", value: 1424000, stage: "label", due: "10 Jan", note: "New claim needs FSSAI review" },
  { id: "PL-115", client: "PeakVeda", sku: "Curcumin 95% × 60", qty: "5,000", value: 890000, stage: "shipped", due: "4 Dec", note: "Delivered Gurugram" },
  { id: "PL-126", client: "Vedura Wellness", sku: "Shatavari women's blend × 60", qty: "3,000", value: 486000, stage: "brief", due: "Jan", note: "Sample approved" },
];
const STAGE_COLS: { id: Stage; label: string; tone: Tone }[] = [
  { id: "brief", label: "Formulation", tone: "info" },
  { id: "label", label: "Label & FSSAI", tone: "warn" },
  { id: "production", label: "Production", tone: "accent" },
  { id: "qc", label: "QC & COA", tone: "warn" },
  { id: "shipped", label: "Shipped", tone: "ok" },
];

const labelChecks = [
  { id: "c1", label: "FSSAI licence number and logo", sub: "10026012000xxx, central licence", done: true },
  { id: "c2", label: "Category: Nutraceutical under FSS (Health Supplements) Regulations", done: true },
  { id: "c3", label: "“NOT FOR MEDICINAL USE” in capitals", done: true },
  { id: "c4", label: "Recommended dose and “not to exceed” line", done: true },
  { id: "c5", label: "Green veg mark and allergen line", done: false },
  { id: "c6", label: "Claim wording: no ‘cures’, ‘treats’ or ‘prevents’", sub: "PeakVeda repeat says “boosts immunity naturally”, reword", done: false },
  { id: "c7", label: "Batch, MFD, best before and MRP block", done: true },
];

const team: TeamMember[] = [
  { name: "Aditi Saini", role: "Founder, formulations", status: "Busy", load: 88, focus: "Shilajit retest and the Saatvik gummy trial", tasks: [{ title: "Call NABL lab on OJ-2609", due: "11:00" }, { title: "Gummy trial 3", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2017" },
  { name: "Dr. Kavita Rawat", role: "QC head, signs COAs", status: "On floor", load: 84, focus: "Micro plates for OJ-2611", tasks: [{ title: "Read micro plates", due: "tomorrow 11:00" }, { title: "Giloy identity re-test", due: "2:00" }], week: [1, 1, 1, 1, 1, 0], since: "2018" },
  { name: "Vinod Negi", role: "Production in-charge", status: "On floor", load: 80, focus: "Extraction column 2, moringa sieving", tasks: [{ title: "Amla drying check", due: "1:00" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Ritu Bhatt", role: "Regulatory & labels", status: "Busy", load: 72, focus: "PeakVeda claim rewording", tasks: [{ title: "Reword immunity claim", due: "12:00" }, { title: "Veg mark on 2 labels", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
  { name: "Sonu Kashyap", role: "Encapsulation & packing", status: "On floor", load: 68, focus: "Capsule machine cleaning for OJ-2612", tasks: [{ title: "Line clearance", due: "5:00" }], week: [1, 1, 1, 0, 1, 1], since: "2020" },
  { name: "Manish Goyal", role: "Client accounts", status: "In field", load: 60, focus: "Saatvik Daily visit in Delhi", tasks: [{ title: "Gummy samples to Saatvik", due: "Fri" }], week: [1, 1, 1, 1, 1, 1], since: "2022" },
];

const agents: WorkforceAgent[] = [
  { name: "Passport Keeper", role: "Fills each batch passport as stages are signed", icon: Stamp, status: "Needs you", runsToday: 14, hoursSaved: 4, accuracy: 98, last: "5 min ago", skills: ["BMR", "COA", "Traceability"], schedule: "On every stage sign-off", inbox: [{ title: "OJ-2609 shilajit on hold", detail: "Lead 1.8 ppm vs 1.5 in-house. Retest result due Friday; 3,500 jars waiting." }], log: ["Stamped OJ-2611 Fill", "Linked HL-0935 to OJ-2612", "Shared OJ-2608 passport with PeakVeda"] },
  { name: "Herb Inspector", role: "Reads lab results on incoming herb lots", icon: Microscope, status: "Running", runsToday: 6, hoursSaved: 2.5, accuracy: 95, last: "30 min ago", skills: ["HPTLC", "Moisture", "Supplier scorecard"], schedule: "On every GRN", log: ["Giloy HL-0940 failed identity, likely adulterated", "Amla HL-0937 moisture 11.2%", "Haritaki approved"] },
  { name: "Label Checker", role: "Checks artwork against FSSAI rules", icon: Tag, status: "Needs you", runsToday: 4, hoursSaved: 3, accuracy: 92, last: "1 h ago", skills: ["FSSAI", "Claims", "Artwork"], schedule: "On every artwork upload", inbox: [{ title: "PeakVeda claim not allowed", detail: "“Boosts immunity naturally” reads as a health claim. Suggested: “Supports general wellbeing”." }], log: ["Flagged missing veg mark on 2 labels", "Approved Himgiri Triphala artwork"] },
  { name: "Client Desk", role: "Answers private-label clients on WhatsApp", icon: Send, status: "Running", runsToday: 9, hoursSaved: 3, accuracy: 90, last: "12 min ago", skills: ["Orders", "Passports", "WhatsApp"], schedule: "On incoming message", log: ["Told Vedura COA lands tomorrow", "Sent NutriRoots claim options"] },
];

const integrations: Integration[] = [
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Client invoices, herb purchases and GST.", synced: "8 min ago", records: "5,120 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Client approvals and passport links.", synced: "just now", records: "740 chats", mark: "W", color: "#1f9d55" },
  { name: "HPLC software", category: "QC", status: "Syncing", detail: "Assay results straight into the COA.", synced: "live", records: "38 runs this week", mark: "LC", color: "#3f7d4e" },
  { name: "FoSCoS (FSSAI)", category: "Compliance", status: "Connected", detail: "Licence, product approvals and annual returns.", synced: "yesterday", records: "24 products", mark: "FS", color: "#c8a75b" },
  { name: "Google Drive", category: "Documents", status: "Connected", detail: "BMRs, artwork and supplier COAs.", synced: "1 h ago", records: "1,406 files", mark: "GD", color: "#0f9d58" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "nutraceuticals",
  company: "Ojas Herbal Labs",
  brand: "Ojas",
  city: "Haridwar",
  state: "UK",
  icon: Leaf,
  tagline: "Herbal extracts, capsules and churnas · own brand + 6 private-label clients · 44 people",
  owner: { name: "Aditi Saini", first: "Aditi", initials: "AS", role: "Founder" },
  theme: {
    variant: "ledger",
    paper: "#f6f3e8",
    panel: "#fffcf3",
    sunk: "#ede8d6",
    ink: "#1f2a1f",
    mute: "#6a7062",
    line: "#e0d9c2",
    accent: "#3f7d4e",
    accentInk: "#fbfaf2",
    soft: "#e6efdf",
    ok: "#2f7a5a",
    warn: "#a8822a",
    late: "#a8432f",
    info: "#4a6b8a",
    heading: "serif",
  },
  agenda: [
    { at: 9.5, title: "QC stand-up", detail: "OJ-2611 micro, OJ-2609 retest", tone: "warn", module: "passports" },
    { at: 11, title: "Call the NABL lab", detail: "Shilajit lead retest", tone: "late", module: "passports" },
    { at: 12, title: "Label review", detail: "PeakVeda claim, 2 veg marks", count: 2, tone: "info", module: "labels" },
    { at: 15, title: "Gummy trial 3", detail: "Saatvik Daily brahmi gummies", tone: "accent", module: "orders" },
    { at: 17, title: "Herb GRN review", detail: "Giloy failed, amla drying", count: 3, tone: "neutral", module: "herbs" },
  ],
  activity: [
    { time: "11:40 AM", text: "Herb Inspector: Giloy HL-0940 failed HPTLC identity", tone: "late" },
    { time: "11:05 AM", text: "OJ-2611 assay passed: withanolides 5.2%", tone: "ok" },
    { time: "10:30 AM", text: "NutriRoots asked to reword the protein claim", tone: "info" },
    { time: "9:50 AM", text: "OJ-2609 shilajit sent for lead retest", tone: "warn" },
    { time: "9:15 AM", text: "PeakVeda opened the OJ-2608 passport link", tone: "neutral" },
  ],
  asks: [
    { q: "Which batches are stuck and why?", a: "Two are held.\n\n• OJ-2609 shilajit (own brand, ₹12.25 L): lead 1.8 ppm against our in-house limit of 1.5. It is within the FSSAI limit, but we sell on the stricter number. Retest result Friday.\n• OJ-2611 ashwagandha for Vedura (₹4.12 L): only the microbial count is left, due tomorrow 11 AM.\n\nOJ-2614 Triphala can't start until the amla lot dries below 10%.", sources: ["Batch passports", "QC log"] },
    { q: "Can I send Vedura their COA today?", a: "Not the final one. Assay (5.2% withanolides) and heavy metals have passed; the microbial plates are read tomorrow at 11 AM. You can send a provisional passport link now showing 5 of 7 stamps, and the COA updates on its own once Dr. Kavita signs.", sources: ["OJ-2611 passport"] },
    { q: "Which herb supplier should we drop?", a: "Haridwar Van Upaj. Their giloy lot HL-0940 failed identity today, the second failure in 4 lots this year. Uttarakhand Jadi Booti Kendra has passed 11 of 11.", sources: ["Herb lots", "Supplier scorecard"] },
    { q: "How much private-label business is in the pipeline?", a: "₹49.9 L across 7 orders. ₹8.9 L shipped (PeakVeda curcumin), ₹12.3 L in QC or production right now, and ₹28.7 L still in formulation or label review, the biggest being PeakVeda's ₹14.24 L curcumin repeat waiting on claim wording.", sources: ["Private-label board"] },
    { q: "What's wrong with the PeakVeda label?", a: "“Boosts immunity naturally” reads as a health claim that isn't allowed without approval. Label Checker suggests “Supports general wellbeing”. The veg mark and allergen line are also missing.", sources: ["Label check"] },
  ],
  run: {
    label: "Runs whenever a stage is signed, and every evening.",
    title: "Passport Keeper",
    steps: [
      { text: "Read 5 open batch records", result: "35 stamps, 20 signed" },
      { text: "Pull HPLC and lab results", result: "OJ-2611 assay passed, OJ-2609 lead high" },
      { text: "Trace herb lots to batches", result: "HL-0937 amla blocks OJ-2614" },
      { text: "Check labels against FSSAI rules", result: "1 claim, 2 veg marks to fix" },
      { text: "Draft client updates", result: "Vedura provisional passport, NutriRoots claim" },
    ],
    outcome: "Send Vedura a provisional passport today; the COA follows tomorrow. Keep OJ-2609 on hold until Friday's retest and reject giloy HL-0940.",
    actions: ["Share OJ-2611 passport with Vedura", "Reject giloy HL-0940", "Send PeakVeda the reworded claim"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function NutraceuticalsDesk() {
  const [batches, setBatches] = React.useState(seedBatches);
  const [herbs, setHerbs] = React.useState(seedHerbs);
  const held = batches.filter((b) => STAMPS.some((st) => b.stamps[st].state === "hold")).length;

  const modules: DeskModule[] = [
    {
      id: "passports",
      label: "Batch passports",
      group: "Making",
      count: held,
      title: "Batch passports",
      blurb: "Every batch's life story, from herb lot to release, one stamp per stage",
      icon: Stamp,
      notes: ["Each passport is one batch. A filled stamp is a signed stage; dashed is pending; red is on hold.", "Click a stamp to sign it, ask for a retest or share the passport with the client."],
      render: () => <PassportHome batches={batches} setBatches={setBatches} />,
    },
    { id: "herbs", label: "Herb lots", group: "Making", count: herbs.filter((h) => h.status === "Quarantine").length, title: "Herb lots", blurb: "Raw herbs in quarantine and approved stock, with identity and moisture", icon: Sprout, render: () => <HerbsTab herbs={herbs} setHerbs={setHerbs} /> },
    { id: "orders", label: "Private label", group: "Clients", count: seedOrders.filter((o) => o.stage !== "shipped").length, title: "Private-label orders", blurb: "Client orders from formulation to shipped. Drag a card to move it.", icon: Package, render: () => <OrdersTab /> },
    { id: "labels", label: "Labels & FSSAI", group: "Clients", count: labelChecks.filter((c) => !c.done).length, title: "Labels & FSSAI", blurb: "Label rules every pack must meet before it prints", icon: Tag, render: () => <LabelsTab /> },
    { id: "team", label: "People", group: "Company", title: "People", blurb: "Formulation, QC, production, labels and clients", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", group: "Company", title: "Agents", blurb: "Four AI agents keeping passports, testing herbs and checking labels", icon: Zap, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", group: "Company", title: "Connections", blurb: "Tally, WhatsApp, HPLC and FoSCoS", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: batch passport ---------------- */

const stampTone: Record<StampState, Tone> = { done: "ok", pending: "neutral", hold: "late" };

function PassportHome({ batches, setBatches }: { batches: Batch[]; setBatches: React.Dispatch<React.SetStateAction<Batch[]>> }) {
  const desk = useDesk();
  const [pick, setPick] = React.useState(batches[0].id);
  const [stamp, setStamp] = React.useState<StampId | null>(null);
  const capsules = useDrift(84200, 220, 2500);
  const batch = batches.find((b) => b.id === pick) ?? batches[0];
  const entry = stamp ? batch.stamps[stamp] : null;
  const done = STAMPS.filter((st) => batch.stamps[st].state === "done").length;

  function setState(id: StampId, state: StampState, msg: string) {
    setBatches((cur) => cur.map((b) => (b.id === batch.id ? { ...b, stamps: { ...b.stamps, [id]: { ...b.stamps[id], state, by: state === "done" ? "Dr. Kavita" : b.stamps[id].by, on: state === "done" ? "Today" : b.stamps[id].on } } } : b)));
    toast.success(msg);
    desk.log(msg, state === "done" ? "ok" : "warn");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Batches open" value={batches.filter((b) => b.stamps.Release.state !== "done").length} hint="5 passports in the book" icon={Stamp} />
        <Stat label="On hold" value={batches.filter((b) => STAMPS.some((st) => b.stamps[st].state === "hold")).length} hint="OJ-2609 lead retest" icon={ShieldCheck} tone="late" />
        <Stat label="Capsules filled this week" value={Math.round(capsules).toLocaleString("en-IN")} delta="+9%" icon={FlaskConical} tone="ok" />
        <Stat label="Value waiting on QC" value={inr(1637000, { compact: true })} hint="OJ-2611 + OJ-2609" icon={BadgeCheck} tone="warn" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
        <Panel title="Passport book" sub="Pick a batch">
          <ul className="-mx-2 space-y-1">
            {batches.map((b) => {
              const n = STAMPS.filter((st) => b.stamps[st].state === "done").length;
              const hold = STAMPS.some((st) => b.stamps[st].state === "hold");
              return (
                <li key={b.id}>
                  <button type="button" onClick={() => setPick(b.id)} className={`w-full rounded-[4px] px-2 py-2 text-left ${b.id === pick ? "bg-d-soft" : "hover:bg-d-sunk"}`}>
                    <span className="flex justify-between font-mono text-[11.5px]">
                      <span className="font-semibold">{b.id}</span>
                      <span className={hold ? "text-d-late" : "text-d-mute"}>{hold ? "hold" : `${n}/7`}</span>
                    </span>
                    <span className="block truncate text-[12.5px]">{b.product}</span>
                    <span className="block truncate text-[11px] text-d-mute">{b.client}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>
        <section className="desk-card desk-rise relative overflow-hidden">
          <div className="border-b border-d-line bg-d-accent px-6 py-5 text-d-accent-ink">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-80">Batch passport · Ojas Herbal Labs, Haridwar</p>
            <h2 className="desk-h mt-1 text-[26px] font-semibold leading-tight">{batch.product}</h2>
            <p className="mt-1 text-[13px] opacity-85">
              {batch.id} · {batch.form} · {batch.units} for {batch.client}
            </p>
          </div>
          <div className="grid gap-x-6 gap-y-2 border-b border-d-line px-6 py-4 text-[12.5px] sm:grid-cols-4">
            {[
              ["Herb lot", batch.herbLot],
              ["Mfd", batch.mfg],
              ["Best before", batch.exp],
              ["Stamps", `${done} of 7`],
            ].map(([k, v]) => (
              <div key={k}>
                <p className="text-d-mute">{k}</p>
                <p className="font-mono font-medium">{v}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4 px-6 py-6 sm:grid-cols-4 lg:grid-cols-7">
            {STAMPS.map((id, i) => {
              const e = batch.stamps[id];
              const color = e.state === "done" ? "var(--d-ok)" : e.state === "hold" ? "var(--d-late)" : "var(--d-mute)";
              return (
                <button key={id} type="button" onClick={() => setStamp(id)} className="group flex flex-col items-center text-center">
                  <span
                    className="flex h-[78px] w-[78px] flex-col items-center justify-center rounded-full transition-transform group-hover:scale-105"
                    style={{
                      border: `2px ${e.state === "pending" ? "dashed" : "solid"} ${color}`,
                      boxShadow: e.state === "pending" ? "none" : `inset 0 0 0 4px var(--d-panel), inset 0 0 0 5px ${color}`,
                      color,
                      transform: `rotate(${e.state === "pending" ? 0 : ((i * 37) % 17) - 8}deg)`,
                      background: e.state === "pending" ? "transparent" : `color-mix(in oklab, ${color} 7%, transparent)`,
                    }}
                  >
                    <span className="font-mono text-[9px] uppercase tracking-wider">{e.state === "done" ? "Passed" : e.state === "hold" ? "Hold" : "Open"}</span>
                    <span className="text-[11.5px] font-semibold leading-tight">{id}</span>
                    {e.on && <span className="font-mono text-[9px]">{e.on}</span>}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-d-line px-6 py-3">
            <Btn
              size="sm"
              icon={Link2}
              onClick={() => {
                toast.success(`Passport link sent to ${batch.client}`, { description: `${done} of 7 stamps visible, updates live` });
                desk.log(`${batch.id} passport shared with ${batch.client}`, "info");
              }}
            >
              Share with client
            </Btn>
            <Btn size="sm" variant="ghost" icon={Sprout} onClick={() => desk.goTab("herbs")}>
              Trace herb lot {batch.herbLot}
            </Btn>
          </div>
        </section>
      </div>

      <Sheet
        open={!!entry}
        onOpenChange={(o) => !o && setStamp(null)}
        eyebrow={`${batch.id} · ${batch.product}`}
        title={stamp ?? ""}
        sub={entry ? (entry.state === "done" ? `Signed by ${entry.by} on ${entry.on}` : entry.state === "hold" ? "On hold" : "Not signed yet") : ""}
        footer={
          stamp &&
          entry && (
            <>
              <Btn icon={RotateCcw} disabled={entry.state === "hold"} onClick={() => setState(stamp, "hold", `${batch.id} ${stamp}: retest requested`)}>
                Ask for retest
              </Btn>
              <Btn variant="solid" icon={Stamp} disabled={entry.state === "done"} onClick={() => setState(stamp, "done", `${batch.id} ${stamp} stamped`)}>
                Sign stamp
              </Btn>
            </>
          )
        }
      >
        {entry && (
          <div className="space-y-4">
            <Pill tone={stampTone[entry.state]}>{entry.state === "done" ? "Passed" : entry.state === "hold" ? "On hold" : "Pending"}</Pill>
            <p className="text-[14px] leading-relaxed">{entry.detail}</p>
            <KV items={[{ k: "Client", v: batch.client }, { k: "Batch value", v: inr(batch.value) }, { k: "Herb lot", v: batch.herbLot }, { k: "Pack", v: batch.form }]} />
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Herb lots ---------------- */

function HerbsTab({ herbs, setHerbs }: { herbs: HerbLot[]; setHerbs: React.Dispatch<React.SetStateAction<HerbLot[]>> }) {
  const desk = useDesk();
  const tone: Record<HerbLot["status"], Tone> = { Quarantine: "warn", Approved: "ok", Rejected: "late" };
  function decide(h: HerbLot, status: HerbLot["status"]) {
    setHerbs((cur) => cur.map((x) => (x.id === h.id ? { ...x, status } : x)));
    toast.success(`${h.id} ${h.herb} ${status.toLowerCase()}`, { description: status === "Rejected" ? `Return note raised to ${h.supplier}` : "Moved to approved store" });
    desk.log(`${h.id} ${h.herb} ${status.toLowerCase()}`, status === "Rejected" ? "late" : "ok");
  }
  return (
    <div className="space-y-5">
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Herb lots" sub="Nothing goes to extraction until identity and moisture pass">
          <DataTable
            rows={herbs}
            rowKey={(h) => h.id}
            search={(h) => `${h.id} ${h.herb} ${h.supplier}`}
            searchPlaceholder="Search herb or supplier"
            filter={{ get: (h) => h.status, options: ["Quarantine", "Approved", "Rejected"] }}
            columns={[
              { key: "id", label: "Lot", render: (h) => <span className="font-mono text-[12px]">{h.id}</span> },
              { key: "h", label: "Herb", render: (h) => <span className="font-medium">{h.herb}</span>, sort: (h) => h.herb },
              { key: "s", label: "Supplier", render: (h) => <span className="text-d-mute">{h.supplier}</span>, wide: true },
              { key: "kg", label: "kg", align: "right", render: (h) => <span className="tnum font-mono">{h.kg.toLocaleString("en-IN")}</span> },
              { key: "m", label: "Moisture", align: "right", render: (h) => <span className={`tnum font-mono ${h.moisture > 10 ? "text-d-late" : ""}`}>{h.moisture}%</span> },
              { key: "i", label: "Identity", render: (h) => <Pill tone={h.identity === "Matched" ? "ok" : h.identity === "Failed" ? "late" : "neutral"}>{h.identity}</Pill> },
              { key: "st", label: "Status", render: (h) => <Pill tone={tone[h.status]}>{h.status}</Pill> },
              {
                key: "a",
                label: "",
                align: "right",
                render: (h) =>
                  h.status === "Quarantine" ? (
                    <span className="inline-flex gap-1.5">
                      <Btn size="sm" variant="ghost" onClick={() => decide(h, "Rejected")}>
                        Reject
                      </Btn>
                      <Btn size="sm" variant="soft" disabled={h.identity !== "Matched" || h.moisture > 10} onClick={() => decide(h, "Approved")}>
                        Approve
                      </Btn>
                    </span>
                  ) : null,
              },
            ]}
          />
        </Panel>
        <Panel icon={Boxes} title="Approved herb stock" sub="kg in the store">
          <HBars format={(v) => `${v.toLocaleString("en-IN")} kg`} data={herbs.filter((h) => h.status === "Approved").map((h) => ({ label: h.herb, sub: h.origin, value: h.kg, tone: "accent" as Tone }))} />
          <p className="mt-4 text-[12.5px] text-d-mute">Supplier scorecard: Haridwar Van Upaj has failed 2 of 4 lots this year. Uttarakhand Jadi Booti Kendra 11 of 11 passed.</p>
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- Private label ---------------- */

function OrdersTab() {
  const desk = useDesk();
  const [orders, setOrders] = React.useState(seedOrders);
  const [filter, setFilter] = React.useState<"All" | string>("All");
  const clients = Array.from(new Set(orders.map((o) => o.client)));
  const shown = orders.filter((o) => filter === "All" || o.client === filter);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Pipeline" value={inr(orders.reduce((a, o) => a + o.value, 0), { compact: true })} hint={`${orders.length} orders`} icon={Package} />
        <Stat label="In formulation or labels" value={orders.filter((o) => o.stage === "brief" || o.stage === "label").length} hint="biggest: PeakVeda repeat" icon={FlaskConical} tone="info" />
        <Stat label="Shipped this month" value={inr(890000, { compact: true })} icon={BadgeCheck} tone="ok" />
      </div>
      <Panel title="Private-label board" sub="Drag a card to move it; the client gets a WhatsApp update">
        <div className="mb-4">
          <Segmented size="sm" options={["All", ...clients]} value={filter} onChange={setFilter} />
        </div>
        <Board
          columns={STAGE_COLS.map((c) => ({ id: c.id, label: c.label, tone: c.tone }))}
          items={shown}
          itemKey={(o) => o.id}
          getColumn={(o) => o.stage}
          minColumnWidth={200}
          onMove={(key, col) => {
            const o = orders.find((x) => x.id === key);
            setOrders((cur) => cur.map((x) => (x.id === key ? { ...x, stage: col as Stage } : x)));
            const label = STAGE_COLS.find((c) => c.id === col)?.label;
            toast.success(`${key} moved to ${label}`, { description: `${o?.client} told on WhatsApp` });
            desk.log(`${key} ${o?.client} moved to ${label}`, "info");
          }}
          renderCard={(o) => (
            <div>
              <p className="flex justify-between font-mono text-[11px] text-d-mute">
                <span>{o.id}</span>
                <span>{o.due}</span>
              </p>
              <p className="mt-0.5 text-[13px] font-semibold">{o.client}</p>
              <p className="text-[12px]">{o.sku}</p>
              <p className="mt-1.5 flex justify-between text-[11.5px]">
                <span className="text-d-mute">{o.note}</span>
                <span className="font-mono">{inr(o.value, { compact: true })}</span>
              </p>
            </div>
          )}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Labels ---------------- */

function LabelsTab() {
  const desk = useDesk();
  const [items, setItems] = React.useState(labelChecks);
  const [sku, setSku] = React.useState<"PeakVeda curcumin repeat" | "NutriRoots moringa" | "Himgiri Triphala">("PeakVeda curcumin repeat");
  const open = items.filter((i) => !i.done).length;
  return (
    <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
      <Panel icon={ShieldCheck} title="Label check" sub={`${open} of ${items.length} rules still open`}>
        <div className="mb-3">
          <Segmented size="sm" options={["PeakVeda curcumin repeat", "NutriRoots moringa", "Himgiri Triphala"] as const} value={sku} onChange={setSku} />
        </div>
        <Checklist
          items={items}
          onToggle={(id) => {
            const it = items.find((i) => i.id === id);
            setItems((cur) => cur.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
            if (it && !it.done) desk.log(`${sku}: “${it.label}” checked`, "ok");
          }}
        />
        <Btn
          className="mt-4"
          variant="solid"
          icon={Send}
          disabled={open > 0}
          onClick={() => {
            toast.success(`${sku} artwork approved for print`, { description: "Sent to Shivalik Printers, Roorkee" });
            desk.log(`${sku} label approved for print`, "ok");
          }}
        >
          {open > 0 ? `${open} rules open` : "Approve for print"}
        </Btn>
      </Panel>
      <Panel icon={Tag} title="Claim rewrite" sub="Label Checker's suggestions">
        <ul className="space-y-3 text-[13px]">
          {[
            ["Boosts immunity naturally", "Supports general wellbeing"],
            ["Clinically proven strength", "With 95% curcuminoids"],
            ["High protein superfood", "Source of plant protein (per serving)"],
          ].map(([from, to]) => (
            <li key={from} className="rounded-[4px] border border-d-line p-3">
              <p className="text-d-late line-through">{from}</p>
              <p className="mt-1 font-medium text-d-ok">{to}</p>
              <Btn size="sm" variant="ghost" className="mt-1 -ml-2" onClick={() => toast.success("Rewording sent to client for OK", { description: to })}>
                Send to client
              </Btn>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
