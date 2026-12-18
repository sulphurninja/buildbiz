"use client";

import * as React from "react";
import { cn } from "cn";
import { toast } from "sonner";
import {
  ArrowLeftRight,
  Boxes,
  Grid3x3,
  IndianRupee,
  Percent,
  Send,
  Shirt,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  Trophy,
  Truck,
  Users,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, HBars } from "../charts";
import { Board, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Vastram Fashions, Ludhiana. Fictional family-wear chain,
   7 stores across Punjab, mid-winter season. Today is Thu 18 Dec.
   ============================================================ */

const STORES = ["Ghumar Mandi", "Model Town", "Sarabha Nagar", "Jalandhar", "Amritsar", "Patiala", "Bathinda"] as const;
const STORE_WEIGHT = [1.4, 1.2, 1.0, 1.0, 1.1, 0.8, 0.7];

type Style = { id: string; name: string; sizes: string[]; colours: { name: string; hex: string }[]; mrp: number; curve: number[]; sold7: number };
const STYLES: Style[] = [
  { id: "VF-JK03", name: "Men's quilted jacket", sizes: ["S", "M", "L", "XL", "XXL"], colours: [{ name: "Black", hex: "#1f2230" }, { name: "Maroon", hex: "#7a1f2b" }, { name: "Navy", hex: "#22305a" }, { name: "Olive", hex: "#5f6b3a" }], mrp: 2499, curve: [0.6, 1.2, 1.4, 1.1, 0.6], sold7: 412 },
  { id: "VF-KT07", name: "Women's printed kurta", sizes: ["XS", "S", "M", "L", "XL", "XXL"], colours: [{ name: "Indigo", hex: "#3b3f9a" }, { name: "Rani pink", hex: "#d1367a" }, { name: "Mustard", hex: "#c99a1e" }, { name: "Sea green", hex: "#2f8f7f" }], mrp: 1199, curve: [0.4, 0.9, 1.3, 1.3, 0.9, 0.5], sold7: 538 },
  { id: "VF-CH12", name: "Men's slim chino", sizes: ["28", "30", "32", "34", "36", "38"], colours: [{ name: "Khaki", hex: "#b59b6d" }, { name: "Navy", hex: "#22305a" }, { name: "Black", hex: "#1f2230" }, { name: "Stone", hex: "#a8a397" }], mrp: 1599, curve: [0.4, 1.0, 1.4, 1.3, 0.8, 0.4], sold7: 276 },
  { id: "VF-SW21", name: "Kids' fleece sweatshirt", sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"], colours: [{ name: "Red", hex: "#c0392b" }, { name: "Royal blue", hex: "#2a55c9" }, { name: "Grey melange", hex: "#9aa0a8" }], mrp: 799, curve: [0.8, 1.2, 1.2, 1.0, 0.7], sold7: 330 },
];

type Stock = Record<string, number[][][]>; // [style][store][colour][size]

function seedStock(): Stock {
  let s = 20261218;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const out: Stock = {};
  STYLES.forEach((st) => {
    out[st.id] = STORES.map((_, si) => st.colours.map(() => st.sizes.map((__, zi) => Math.max(0, Math.round(st.curve[zi] * STORE_WEIGHT[si] * 4.2 * (0.35 + rnd() * 1.1) - 0.8)))));
  });
  // the story: black quilted jacket XL is broken in 3 stores while Ghumar Mandi sits on 11
  const jk = out["VF-JK03"];
  jk[0][0] = [3, 6, 8, 11, 5];
  jk[1][0] = [1, 2, 3, 0, 1];
  jk[3][0] = [0, 2, 1, 0, 2];
  jk[4][0] = [1, 3, 4, 0, 1];
  jk[5][0][3] = 1;
  // kurta: mustard M/L thin in Sarabha Nagar
  out["VF-KT07"][2][2] = [1, 2, 0, 1, 2, 1];
  return out;
}

function cellTotal(stock: Stock, style: string, store: number | "all", c: number, z: number) {
  const st = stock[style];
  return store === "all" ? st.reduce((s, x) => s + x[c][z], 0) : st[store][c][z];
}
/** a colour is a "broken set" in a store when one of its core (best-selling) sizes is at zero */
function brokenCount(stock: Stock, style: Style, store: number) {
  return style.colours.filter((_, c) => style.sizes.some((__, z) => style.curve[z] >= 1 && stock[style.id][store][c][z] === 0)).length;
}

type Transfer = { id: string; item: string; qty: number; from: string; to: string; col: string; why: string };
const seedTransfers: Transfer[] = [
  { id: "TR-881", item: "VF-JK03 Black XL", qty: 3, from: "Ghumar Mandi", to: "Model Town", col: "suggested", why: "Model Town sold 6 last week, has 0" },
  { id: "TR-882", item: "VF-JK03 Black XL", qty: 3, from: "Ghumar Mandi", to: "Jalandhar", col: "suggested", why: "Jalandhar at 0, 4 walk-outs logged" },
  { id: "TR-879", item: "VF-KT07 Mustard M", qty: 4, from: "Amritsar", to: "Sarabha Nagar", col: "approved", why: "Wedding-season demand in Sarabha Nagar" },
  { id: "TR-876", item: "VF-SW21 Red 4-5Y", qty: 6, from: "Patiala", to: "Ghumar Mandi", col: "transit", why: "School winter-wear rush" },
  { id: "TR-872", item: "VF-CH12 Navy 32", qty: 5, from: "Bathinda", to: "Model Town", col: "received", why: "Bathinda slow on chinos" },
];
const TR_COLS = [
  { id: "suggested", label: "AI suggested", tone: "info" as Tone, hint: "From the size-colour grid" },
  { id: "approved", label: "Approved", tone: "accent" as Tone },
  { id: "transit", label: "In transit", tone: "warn" as Tone, hint: "Shop van, daily 4 PM" },
  { id: "received", label: "Received", tone: "ok" as Tone },
];

type Eoss = { id: string; name: string; onHand: number; weekly: number; sellThru: number; cost: number; mrp: number };
const eossRows: Eoss[] = [
  { id: "VF-JK03", name: "Men's quilted jacket", onHand: 1840, weekly: 412, sellThru: 61, cost: 1040, mrp: 2499 },
  { id: "VF-JK05", name: "Men's puffer gilet", onHand: 960, weekly: 74, sellThru: 28, cost: 820, mrp: 1899 },
  { id: "VF-SH19", name: "Women's woollen shawl", onHand: 1120, weekly: 190, sellThru: 47, cost: 380, mrp: 999 },
  { id: "VF-SW21", name: "Kids' fleece sweatshirt", onHand: 1380, weekly: 330, sellThru: 58, cost: 310, mrp: 799 },
  { id: "VF-TH02", name: "Thermal set, unisex", onHand: 2210, weekly: 520, sellThru: 66, cost: 260, mrp: 649 },
  { id: "VF-CD08", name: "Women's long cardigan", onHand: 740, weekly: 52, sellThru: 22, cost: 610, mrp: 1499 },
];

type Staff = { name: string; store: string; sales: number; target: number };
const staff: Staff[] = [
  { name: "Gurpreet Kaur", store: "Ghumar Mandi", sales: 642000, target: 520000 },
  { name: "Mandeep Singh", store: "Model Town", sales: 518000, target: 480000 },
  { name: "Simran Arora", store: "Sarabha Nagar", sales: 433000, target: 450000 },
  { name: "Rajinder Kumar", store: "Jalandhar", sales: 471000, target: 430000 },
  { name: "Neha Sharma", store: "Amritsar", sales: 506000, target: 470000 },
  { name: "Harjot Sandhu", store: "Patiala", sales: 298000, target: 340000 },
  { name: "Aman Bansal", store: "Bathinda", sales: 262000, target: 300000 },
];

const team: TeamMember[] = [
  { name: "Harpreet Singh Bedi", role: "Managing director", status: "Busy", load: 88, focus: "Winter re-order with the Tiruppur and Ludhiana vendors; EOSS dates", tasks: [{ title: "Approve 2 jacket transfers", due: "11:00" }, { title: "Fix EOSS start date", due: "today" }, { title: "Vendor call, quilted jackets", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2004" },
  { name: "Jasleen Bedi", role: "Head of buying", status: "Busy", load: 82, focus: "Spring kurta range and jacket re-order quantities", tasks: [{ title: "Size ratio for JK03 re-order", due: "1:00" }, { title: "Spring range review", due: "Fri" }], week: [1, 1, 1, 1, 1, 0], since: "2012" },
  { name: "Kuldeep Rana", role: "Warehouse & transfers, Focal Point", status: "On floor", load: 76, focus: "4 PM van to Model Town and Jalandhar", tasks: [{ title: "Pick TR-881, TR-882", due: "3:30" }, { title: "Receive Tiruppur thermals", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2010" },
  { name: "Gurpreet Kaur", role: "Store manager, Ghumar Mandi", status: "On floor", load: 80, focus: "Highest footfall store; wedding shoppers", tasks: [{ title: "Pack 6 jackets for transfer", due: "3:00" }], week: [1, 1, 1, 1, 1, 1], since: "2015" },
  { name: "Rohit Malhotra", role: "Accounts & GST", status: "On floor", load: 60, focus: "Staff incentive sheet and vendor payments", tasks: [{ title: "December incentive draft", due: "today", done: true }, { title: "Vendor payment run", due: "Sat" }], week: [1, 1, 1, 1, 1, 1], since: "2016" },
  { name: "Ishita Kapoor", role: "Visual merchandiser", status: "In field", load: 70, focus: "Window change for EOSS at 3 Ludhiana stores", tasks: [{ title: "EOSS window mock-up", due: "Mon" }], week: [1, 1, 0, 1, 1, 1], since: "2021" },
];

const agents: WorkforceAgent[] = [
  { name: "Size Balancer", role: "Finds broken size sets and suggests store-to-store transfers", icon: Grid3x3, status: "Needs you", runsToday: 6, hoursSaved: 5, accuracy: 92, last: "10 min ago", skills: ["POS stock", "Size curves", "Van routes"], schedule: "After every store's closing count, and 11 AM", inbox: [{ title: "2 jacket transfers waiting", detail: "6 Black XL from Ghumar Mandi to Model Town and Jalandhar on today's 4 PM van." }], log: ["Found 6 broken size sets across 7 stores", "Kurta Mustard M short in Sarabha Nagar", "Chino Navy 32 transfer received in Model Town"] },
  { name: "Markdown Planner", role: "Plans end-of-season discounts by style from weeks of cover", icon: Percent, status: "Needs you", runsToday: 2, hoursSaved: 3, accuracy: 86, last: "1 h ago", skills: ["Sell-through", "Margin", "Weeks of cover"], schedule: "Weekly, Mondays", inbox: [{ title: "Gilet and cardigan need 40% from day one", detail: "13 and 14 weeks of cover with 8 weeks of winter left." }], log: ["Thermals need no discount before 15 Jan", "Jackets: 20% from 10 Jan is enough", "Shawls: 30% for Lohri week"] },
  { name: "Incentive Clerk", role: "Works out staff incentives from POS sales and targets", icon: Trophy, status: "Running", runsToday: 1, hoursSaved: 4, accuracy: 98, last: "this morning", skills: ["POS", "Targets", "Payroll sheet"], schedule: "Daily, payout monthly", log: ["5 of 7 store leads above target", "Ghumar Mandi at 123% of target", "Draft payout ₹7,110"] },
  { name: "Walk-out Logger", role: "Logs sizes customers asked for but didn't find", icon: ShoppingBag, status: "Running", runsToday: 38, hoursSaved: 2, accuracy: 90, last: "3 min ago", skills: ["Staff WhatsApp", "Size requests"], schedule: "Live", log: ["Jalandhar: 4 asked for Black jacket XL", "Model Town: 2 asked for kurta XXL", "Amritsar: 3 asked for kids 10-11Y"] },
];

const integrations: Integration[] = [
  { name: "Store POS (7 stores)", category: "Billing", status: "Connected", detail: "Bills, returns and stock by size and colour.", synced: "live", records: "1,184 bills today", mark: "POS", color: "#4338ca" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Purchases, GST and branch transfers.", synced: "25 min ago", records: "48,300 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Store groups, customer offers, walk-out logs.", synced: "just now", records: "9,800 contacts", mark: "W", color: "#1f9d55" },
  { name: "Pine Labs", category: "Payments", status: "Connected", detail: "Card and UPI at every counter.", synced: "2 min ago", records: "₹3.4 L today", mark: "PL", color: "#0f766e" },
  { name: "Google Business Profile", category: "Reviews", status: "Connected", detail: "7 store listings and reviews.", synced: "2 h ago", records: "4.5★ average", mark: "G", color: "#4285f4" },
  { name: "Ajio / marketplace", category: "Online", status: "Available", detail: "List slow stock online during EOSS.", synced: "—", records: "—", mark: "A", color: "#2c4152" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "garment-retail",
  company: "Vastram Fashions",
  brand: "Vastram",
  city: "Ludhiana",
  state: "PB",
  icon: Shirt,
  tagline: "Family wear · 7 stores across Punjab · 64 staff · 11,600 pieces on shelves",
  owner: { name: "Harpreet Singh Bedi", first: "Harpreet", initials: "HB", role: "Managing director" },
  theme: {
    variant: "atelier",
    paper: "#f5f5fc",
    panel: "#ffffff",
    sunk: "#ebebf7",
    ink: "#1b1a3a",
    mute: "#63618a",
    line: "#dddcf0",
    accent: "#4338ca",
    accentInk: "#ffffff",
    soft: "#e6e5fa",
    ok: "#23845e",
    warn: "#c58a1c",
    late: "#c03b52",
    info: "#c2407f",
    heading: "display",
    radius: 14,
  },
  agenda: [
    { at: 10, title: "Stores open, stock counts in", detail: "7 stores synced from POS", tone: "neutral", module: "grid" },
    { at: 11, title: "Transfer approvals", detail: "2 jacket moves on today's van", count: 2, tone: "accent", module: "transfers" },
    { at: 13, title: "Re-order sizing", detail: "Quilted jacket, size ratio with Jasleen", tone: "info", module: "grid" },
    { at: 15, title: "Vendor call", detail: "1,200 more jackets by 5 Jan?", tone: "warn", module: "eoss" },
    { at: 16, title: "Shop van leaves", detail: "Model Town, Jalandhar", tone: "neutral", module: "transfers" },
    { at: 20.5, title: "Day close", detail: "Sales, walk-outs and incentives", tone: "ok", module: "staff" },
  ],
  activity: [
    { time: "11:35 AM", text: "Jalandhar: 4th customer today asked for a Black jacket in XL", tone: "late" },
    { time: "11:10 AM", text: "TR-872 received in Model Town: 5 Navy chinos, size 32", tone: "ok" },
    { time: "10:45 AM", text: "Ghumar Mandi crossed ₹1 L in sales before noon", tone: "ok" },
    { time: "10:20 AM", text: "Size Balancer found 6 broken size sets", tone: "warn" },
    { time: "10:05 AM", text: "Tiruppur thermals dispatched, 1,500 sets, arriving 5 PM", tone: "info" },
    { time: "9:50 AM", text: "Patiala opened 20 min late; Harjot informed", tone: "neutral" },
  ],
  asks: [
    { q: "Where are we losing sales to missing sizes?", a: "The biggest gap is the Black quilted jacket in XL:\n\n• Model Town, Jalandhar and Amritsar have none. Jalandhar logged 4 walk-outs today.\n• Ghumar Mandi is sitting on 11.\n\nMoving 3 each to Model Town and Jalandhar on today's 4 PM van covers the weekend. At ₹2,499 and about 6 sales over the weekend, that's roughly ₹15,000 that would otherwise walk out.\n\nSecond: Mustard kurta in M is out in Sarabha Nagar. Amritsar has spare; TR-879 is approved.", sources: ["Size-colour grid", "Walk-out log"] },
    { q: "When should the end-of-season sale start?", a: "Not the same day for everything.\n\n• Gilets and long cardigans: 13–14 weeks of cover with about 8 weeks of winter left. Start at 40% on 2 Jan.\n• Jackets and kids' sweatshirts: 4–5 weeks of cover. 20% from 10 Jan is enough.\n• Thermals: selling 520 a week; no discount before Lohri.\n\nA blanket 30% from 1 Jan would give away about ₹4.8 L of margin on styles that sell anyway.", sources: ["EOSS planner", "Markdown Planner"] },
    { q: "Who earned incentives this month?", a: "5 of 7 store leads are above target. At 3% of sales above target:\n• Gurpreet Kaur, Ghumar Mandi: 123%, ₹3,660\n• Rajinder Kumar, Jalandhar: 110%, ₹1,230\n• Neha Sharma, Amritsar: 108%, ₹1,080\n• Mandeep Singh, Model Town: 108%, ₹1,140\n\nSimran (Sarabha Nagar) is at 96%. Two good weekend days would get her there; her store is short of Mustard kurtas in M.", sources: ["POS", "Incentive Clerk"] },
    { q: "Should we re-order quilted jackets?", a: "Yes, but only in the sizes that sell. 1,840 on hand, selling 412 a week, so about 4.5 weeks of cover, and winter in Punjab runs till mid-February.\n\nSuggested re-order: 1,200 pieces, size ratio S 1 : M 2 : L 3 : XL 3 : XXL 1, mostly Black and Navy. Olive has sold slowest all season; skip it.", sources: ["Size curves", "Sell-through"] },
    { q: "How did the stores do today?", a: "₹3.4 L by noon across 7 stores, 9% above last Thursday. Ghumar Mandi alone is ₹1.02 L.\n\nBathinda and Patiala are below target again this month; both carry too many chinos for winter. Moving those chinos to Model Town worked: TR-872 sold 3 of 5 within a day.", sources: ["POS", "Pine Labs"] },
  ],
  run: {
    label: "Runs after every store's stock count. You can also run it now.",
    title: "Size Balancer",
    steps: [
      { text: "Read stock by size and colour from 7 stores", result: "11,600 pieces, 4 winter styles in focus" },
      { text: "Find colours missing core sizes", result: "6 broken size sets" },
      { text: "Match with walk-outs logged today", result: "Black jacket XL: 4 walk-outs in Jalandhar" },
      { text: "Find the closest store with spare", result: "Ghumar Mandi has 11, Amritsar has spare kurtas" },
      { text: "Plan transfers on today's 4 PM van", result: "2 transfers, 6 pieces, 1 van stop added" },
    ],
    outcome: "Approve TR-881 and TR-882 to send 6 Black XL jackets to Model Town and Jalandhar on today's van. Add Black and Navy XL to the re-order at the 3 PM vendor call.",
    actions: ["Approve 2 jacket transfers", "Tell Jalandhar: XL arriving tonight", "Add XL to re-order", "Message Simran: kurtas coming"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function GarmentRetailDesk() {
  const [stock, setStock] = React.useState<Stock>(seedStock);
  const [transfers, setTransfers] = React.useState(seedTransfers);
  const pending = transfers.filter((t) => t.col === "suggested").length;

  const moveStock = React.useCallback((style: string, c: number, z: number, from: number, to: number, qty: number) => {
    setStock((cur) => {
      const next = { ...cur, [style]: cur[style].map((st) => st.map((row) => [...row])) };
      const n = Math.min(qty, next[style][from][c][z]);
      next[style][from][c][z] -= n;
      next[style][to][c][z] += n;
      return next;
    });
  }, []);

  const modules: DeskModule[] = [
    {
      id: "grid",
      label: "Size-colour grid",
      count: STYLES.reduce((s, st) => s + STORES.reduce((a, _, i) => a + brokenCount(stock, st, i), 0), 0),
      title: "Size-colour grid",
      blurb: "Every style's stock by size and colour, per store or all together",
      icon: Grid3x3,
      notes: ["Rows are colours, columns are sizes. Darker means more pieces; red is none, amber is one or two.", "Pick a store to see its own shelves. A red flag on a row is a broken size set.", "Click any cell to see that size and colour in all 7 stores and move pieces between them."],
      render: () => <GridHome stock={stock} moveStock={moveStock} setTransfers={setTransfers} />,
    },
    { id: "transfers", label: "Transfers", count: pending, title: "Store transfers", blurb: "Pieces moving between stores on the daily shop van", icon: ArrowLeftRight, render: () => <TransfersTab transfers={transfers} setTransfers={setTransfers} /> },
    { id: "eoss", label: "End-of-season sale", title: "End-of-season sale planner", blurb: "Weeks of cover by style and the discount each one needs", icon: Tag, render: () => <EossTab /> },
    { id: "staff", label: "Staff incentives", title: "Staff incentives", blurb: "Store leads against their monthly target", icon: Trophy, render: () => <IncentiveTab /> },
    { id: "team", label: "People", title: "People", blurb: "Head office, warehouse and store managers", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI helpers for sizes, markdowns, incentives and walk-outs", icon: Zap, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "POS, Tally, Pine Labs and WhatsApp", icon: Send, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Home: size-colour grid ---------------- */

function GridHome({
  stock,
  moveStock,
  setTransfers,
}: {
  stock: Stock;
  moveStock: (style: string, c: number, z: number, from: number, to: number, qty: number) => void;
  setTransfers: React.Dispatch<React.SetStateAction<Transfer[]>>;
}) {
  const sales = useDrift(340000, 1800, 3000);
  const [styleId, setStyleId] = React.useState(STYLES[0].id);
  const [store, setStore] = React.useState<number | "all">("all");
  const [cell, setCell] = React.useState<{ c: number; z: number } | null>(null);
  const style = STYLES.find((s) => s.id === styleId)!;
  const max = Math.max(1, ...style.colours.flatMap((_, c) => style.sizes.map((__, z) => cellTotal(stock, style.id, store, c, z))));
  const broken = STORES.reduce((a, _, i) => a + STYLES.reduce((s, st) => s + brokenCount(stock, st, i), 0), 0);
  const styleTotal = style.colours.reduce((s, _, c) => s + style.sizes.reduce((a, __, z) => a + cellTotal(stock, style.id, store, c, z), 0), 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sales today, 7 stores" value={inr(sales, { compact: true })} delta="+9%" hint="vs last Thursday" icon={IndianRupee} tone="ok" trend={[1.1, 1.6, 2.2, 2.6, 3.0, 3.2, sales / 1e5]} />
        <Stat label="Broken size sets" value={broken} hint="colours missing a core size" icon={Grid3x3} tone="late" />
        <Stat label="Pieces on shelves" value="11,600" hint="winter styles 62%" icon={Boxes} />
        <Stat label="Walk-outs logged today" value="23" delta="+7" deltaGood={false} hint="asked for a size we didn't have" icon={ShoppingBag} tone="warn" trend={[9, 12, 14, 15, 18, 20, 23]} />
      </div>
      <Panel live title="Size-colour grid" sub={`${style.id} ${style.name} · ${styleTotal.toLocaleString("en-IN")} pieces ${store === "all" ? "across 7 stores" : `in ${STORES[store]}`}`}>
        <div className="mb-4 flex flex-col gap-3">
          <Segmented size="sm" options={STYLES.map((s) => ({ value: s.id, label: s.name }))} value={styleId} onChange={(v) => { setStyleId(v); setCell(null); }} />
          <div className="desk-noscroll flex gap-1 overflow-x-auto">
            {(["all", ...STORES.map((_, i) => i)] as const).map((s) => {
              const b = s === "all" ? null : brokenCount(stock, style, s);
              return (
                <button key={String(s)} type="button" onClick={() => setStore(s)} className={cn("inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium", store === s ? "border-d-ink bg-d-ink text-d-paper" : "border-d-line text-d-mute hover:bg-d-sunk")}>
                  <Store className="h-3 w-3" />
                  {s === "all" ? "All stores" : STORES[s]}
                  {b ? <span className="rounded-full bg-d-late px-1 font-mono text-[10px] text-white">{b}</span> : null}
                </button>
              );
            })}
          </div>
        </div>
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <table className="w-full min-w-[520px] border-separate border-spacing-1.5">
            <thead>
              <tr>
                <th />
                {style.sizes.map((z) => (
                  <th key={z} className="pb-1 text-center font-mono text-[12px] font-medium text-d-mute">
                    {z}
                  </th>
                ))}
                <th className="pb-1 text-right font-mono text-[11px] font-medium text-d-mute">Total</th>
              </tr>
            </thead>
            <tbody>
              {style.colours.map((col, c) => {
                const vals = style.sizes.map((_, z) => cellTotal(stock, style.id, store, c, z));
                const isBroken = store !== "all" && style.sizes.some((_, z) => style.curve[z] >= 1 && vals[z] === 0);
                return (
                  <tr key={col.name}>
                    <td className="whitespace-nowrap pr-2">
                      <span className="inline-flex items-center gap-2 text-[13px] font-medium">
                        <span className="h-4 w-4 rounded-full ring-1 ring-black/10" style={{ background: col.hex }} />
                        {col.name}
                        {isBroken && <Pill tone="late">broken</Pill>}
                      </span>
                    </td>
                    {vals.map((v, z) => {
                      const tone = v === 0 ? "late" : v <= 2 ? "warn" : null;
                      return (
                        <td key={z} className="p-0">
                          <button
                            type="button"
                            onClick={() => setCell({ c, z })}
                            className={cn("desk-rise tnum flex h-12 w-full min-w-[54px] items-center justify-center rounded-[10px] font-mono text-[14px] font-semibold transition-transform hover:scale-[1.04]", cell?.c === c && cell?.z === z && "ring-2 ring-d-ink")}
                            style={{
                              animationDelay: `${(c * style.sizes.length + z) * 15}ms`,
                              background: tone ? `color-mix(in oklab, var(--d-${tone}) ${v === 0 ? 22 : 16}%, var(--d-panel))` : `color-mix(in oklab, var(--d-accent) ${12 + (v / max) * 70}%, var(--d-panel))`,
                              color: tone ? `var(--d-${tone})` : v / max > 0.5 ? "var(--d-accent-ink)" : "var(--d-ink)",
                            }}
                          >
                            {v}
                          </button>
                        </td>
                      );
                    })}
                    <td className="text-right font-mono text-[12px] text-d-mute">{vals.reduce((a, b) => a + b, 0)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[12px] text-d-mute">
          Sold last 7 days: <b className="text-d-ink">{style.sold7}</b> pieces · MRP {inr(style.mrp)} · core sizes: {style.sizes.filter((_, i) => style.curve[i] >= 1).join(", ")}
        </p>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel icon={Store} title="Sales by store today" sub="Till noon">
          <HBars
            data={[
              { label: "Ghumar Mandi", value: 102000, tone: "ok" },
              { label: "Amritsar", value: 58000 },
              { label: "Model Town", value: 54000 },
              { label: "Jalandhar", value: 47000 },
              { label: "Sarabha Nagar", value: 39000 },
              { label: "Patiala", value: 22000, tone: "warn" },
              { label: "Bathinda", value: 18000, tone: "warn" },
            ]}
            format={(v) => inr(v, { compact: true })}
          />
        </Panel>
        <Panel icon={ShoppingBag} title="Walk-outs by size" sub="Asked for, not found, last 7 days">
          <Bars
            data={[
              { label: "XS", value: 6 },
              { label: "S", value: 9 },
              { label: "M", value: 21 },
              { label: "L", value: 18 },
              { label: "XL", value: 34, tone: "late", note: "jackets" },
              { label: "XXL", value: 15, tone: "warn" },
              { label: "Kids", value: 11 },
            ]}
            height={160}
          />
        </Panel>
      </div>
      <CellSheet style={style} cell={cell} stock={stock} onClose={() => setCell(null)} moveStock={moveStock} setTransfers={setTransfers} />
    </div>
  );
}

function CellSheet({
  style,
  cell,
  stock,
  onClose,
  moveStock,
  setTransfers,
}: {
  style: Style;
  cell: { c: number; z: number } | null;
  stock: Stock;
  onClose: () => void;
  moveStock: (style: string, c: number, z: number, from: number, to: number, qty: number) => void;
  setTransfers: React.Dispatch<React.SetStateAction<Transfer[]>>;
}) {
  const desk = useDesk();
  if (!cell) return <Sheet open={false} onOpenChange={onClose} title="">{null}</Sheet>;
  const per = STORES.map((_, i) => stock[style.id][i][cell.c][cell.z]);
  const label = `${style.id} ${style.colours[cell.c].name} ${style.sizes[cell.z]}`;
  const richest = per.indexOf(Math.max(...per));
  const poorest = per.indexOf(Math.min(...per));
  const qty = Math.max(0, Math.min(3, Math.floor((per[richest] - per[poorest]) / 2)));
  return (
    <Sheet
      open
      onOpenChange={(o) => !o && onClose()}
      eyebrow={style.name}
      title={`${style.colours[cell.c].name}, size ${style.sizes[cell.z]}`}
      sub={`${per.reduce((a, b) => a + b, 0)} pieces across 7 stores · MRP ${inr(style.mrp)}`}
      footer={
        <>
          <Btn
            icon={Tag}
            onClick={() => {
              toast.success(`${label} marked for the sale`, { description: "Goes into the EOSS list; price changes only when the sale starts." });
              desk.log(`${label} marked for EOSS`);
            }}
          >
            Mark for sale
          </Btn>
          <Btn
            icon={Truck}
            onClick={() => {
              toast.success(`${label} added to the re-order`, { description: "24 pieces with the jacket re-order, vendor call at 3 PM" });
              desk.log(`${label} added to vendor re-order`, "info");
            }}
          >
            Re-order
          </Btn>
          <Btn
            variant="solid"
            icon={ArrowLeftRight}
            disabled={qty === 0}
            onClick={() => {
              moveStock(style.id, cell.c, cell.z, richest, poorest, qty);
              setTransfers((cur) => [{ id: `TR-${890 + cur.length}`, item: label, qty, from: STORES[richest], to: STORES[poorest], col: "transit", why: "Moved from the size grid" }, ...cur]);
              toast.success(`Moving ${qty} from ${STORES[richest]} to ${STORES[poorest]}`, { description: "On today's 4 PM van. Both stores told on WhatsApp." });
              desk.log(`Transfer: ${qty} × ${label}, ${STORES[richest]} → ${STORES[poorest]}`, "ok");
            }}
          >
            {qty ? `Move ${qty} to ${STORES[poorest]}` : "Balanced"}
          </Btn>
        </>
      }
    >
      <div className="space-y-5">
        <ul className="space-y-2">
          {STORES.map((s, i) => (
            <li key={s} className="flex items-center gap-3 text-[13px]">
              <span className="w-28 shrink-0 truncate">{s}</span>
              <Meter value={per[i]} max={Math.max(...per, 1)} tone={per[i] === 0 ? "late" : per[i] <= 2 ? "warn" : "accent"} className="flex-1" height={8} />
              <span className={cn("tnum w-6 text-right font-mono font-semibold", per[i] === 0 && "text-d-late")}>{per[i]}</span>
            </li>
          ))}
        </ul>
        <div className="rounded-[12px] bg-d-soft px-3 py-2.5 text-[13px] leading-relaxed text-d-ink">
          <p className="mb-1 flex items-center gap-1.5 text-[12px] font-semibold text-d-accent">
            <Sparkles className="h-3.5 w-3.5" /> Suggestion
          </p>
          {qty ? (
            <>
              {STORES[poorest]} has {per[poorest]} and {STORES[richest]} has {per[richest]}. Move {qty} on today&apos;s van; {STORES[richest]} still keeps {per[richest] - qty}.
            </>
          ) : (
            <>Stock is spread evenly. If it sells out, add it to the re-order instead.</>
          )}
        </div>
        <KV
          items={[
            { k: "Sold last 7 days (style)", v: `${style.sold7} pcs` },
            { k: "Core size?", v: style.curve[cell.z] >= 1 ? "Yes" : "No, edge size" },
          ]}
        />
      </div>
    </Sheet>
  );
}

/* ---------------- Transfers ---------------- */

function TransfersTab({ transfers, setTransfers }: { transfers: Transfer[]; setTransfers: React.Dispatch<React.SetStateAction<Transfer[]>> }) {
  const desk = useDesk();
  const order = TR_COLS.map((c) => c.id);
  function move(t: Transfer, col: string) {
    setTransfers((cur) => cur.map((x) => (x.id === t.id ? { ...x, col } : x)));
    const label = TR_COLS.find((c) => c.id === col)?.label;
    toast.success(`${t.id}: ${label}`, { description: `${t.qty} × ${t.item}, ${t.from} → ${t.to}` });
    desk.log(`${t.id} ${t.item} → ${label}`, col === "received" ? "ok" : "info");
  }
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Waiting for approval" value={transfers.filter((t) => t.col === "suggested").length} icon={ArrowLeftRight} tone="info" />
        <Stat label="On the van" value={transfers.filter((t) => t.col === "transit").reduce((s, t) => s + t.qty, 0)} hint="pieces" icon={Truck} tone="warn" />
        <Stat label="Sold within 3 days of arriving" value="68%" hint="last 30 days" icon={Trophy} tone="ok" />
      </div>
      <Panel title="Transfer board" sub="Drag or use the button. Stores see their incoming list on WhatsApp.">
        <Board
          columns={TR_COLS}
          items={transfers}
          itemKey={(t) => t.id}
          getColumn={(t) => t.col}
          minColumnWidth={210}
          onMove={(key, col) => {
            const t = transfers.find((x) => x.id === key);
            if (t) move(t, col);
          }}
          renderCard={(t) => {
            const i = order.indexOf(t.col);
            return (
              <div>
                <p className="font-mono text-[11px] text-d-mute">{t.id}</p>
                <p className="text-[13px] font-semibold">
                  {t.qty} × {t.item}
                </p>
                <p className="text-[12px]">
                  {t.from} → {t.to}
                </p>
                <p className="mt-1 text-[11.5px] text-d-mute">{t.why}</p>
                {i < order.length - 1 && (
                  <Btn size="sm" variant={t.col === "suggested" ? "solid" : "soft"} className="mt-2 w-full" onClick={() => move(t, order[i + 1])}>
                    {t.col === "suggested" ? "Approve" : t.col === "approved" ? "Loaded on van" : "Received"}
                  </Btn>
                )}
              </div>
            );
          }}
        />
      </Panel>
    </div>
  );
}

/* ---------------- EOSS ---------------- */

const MARKDOWNS = ["0%", "20%", "30%", "40%", "50%"] as const;

function EossTab() {
  const desk = useDesk();
  const [plan, setPlan] = React.useState<Record<string, (typeof MARKDOWNS)[number]>>({ "VF-JK03": "20%", "VF-JK05": "40%", "VF-SH19": "30%", "VF-SW21": "20%", "VF-TH02": "0%", "VF-CD08": "40%" });
  const weeks = (r: Eoss) => r.onHand / r.weekly;
  const lift: Record<string, number> = { "0%": 1, "20%": 1.5, "30%": 1.9, "40%": 2.4, "50%": 3 };
  return (
    <div className="space-y-5">
      <Panel icon={Percent} title="Discount by style" sub="About 8 weeks of winter selling left. Aim to clear before 15 Feb.">
        <DataTable
          rows={eossRows}
          rowKey={(r) => r.id}
          columns={[
            { key: "n", label: "Style", render: (r) => <span className="font-medium">{r.id} {r.name}</span> },
            { key: "o", label: "On hand", align: "right", render: (r) => <span className="tnum font-mono">{r.onHand.toLocaleString("en-IN")}</span>, wide: true },
            { key: "w", label: "Weeks of cover", align: "right", sort: (r) => weeks(r), render: (r) => <span className={cn("tnum font-mono", weeks(r) > 8 ? "text-d-late" : "text-d-ok")}>{weeks(r).toFixed(1)}</span> },
            { key: "s", label: "Sold so far", render: (r) => <span className="flex min-w-[110px] items-center gap-2"><Meter value={r.sellThru} className="w-16" tone={r.sellThru < 35 ? "late" : "accent"} /><span className="font-mono text-[12px]">{r.sellThru}%</span></span> },
            { key: "d", label: "Discount", render: (r) => <Segmented size="sm" options={MARKDOWNS} value={plan[r.id]} onChange={(v) => setPlan((p) => ({ ...p, [r.id]: v }))} /> },
            {
              key: "p",
              label: "Clears in",
              align: "right",
              render: (r) => {
                const w = r.onHand / (r.weekly * lift[plan[r.id]]);
                return <Pill tone={w > 8 ? "late" : w > 6 ? "warn" : "ok"}>{w.toFixed(1)} wks</Pill>;
              },
            },
          ]}
        />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-d-mute">Thermals sell at full price till Lohri. Gilets and cardigans won&apos;t clear without 40%.</p>
          <Btn
            variant="solid"
            icon={Tag}
            onClick={() => {
              toast.success("Sale plan sent to 7 stores", { description: "Price tags printed per store; starts 2 Jan for gilets and cardigans, 10 Jan for the rest" });
              desk.log("EOSS plan published to stores", "ok");
            }}
          >
            Publish sale plan
          </Btn>
        </div>
      </Panel>
    </div>
  );
}

/* ---------------- Incentives ---------------- */

function IncentiveTab() {
  const desk = useDesk();
  const [approved, setApproved] = React.useState(false);
  const pay = (s: Staff) => Math.max(0, Math.round((s.sales - s.target) * 0.03));
  const total = staff.reduce((a, s) => a + pay(s), 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Above target" value={`${staff.filter((s) => s.sales >= s.target).length} of ${staff.length}`} icon={Trophy} tone="ok" />
        <Stat label="Incentive payout" value={inr(total)} hint="3% of sales above target" icon={IndianRupee} />
        <Stat label="Chain, month to date" value={inr(staff.reduce((a, s) => a + s.sales, 0), { compact: true })} delta="+11%" icon={Store} tone="info" />
      </div>
      <Panel
        title="Store leads, December"
        sub="Sales against target from the POS"
        action={
          <Btn
            size="sm"
            variant={approved ? "soft" : "solid"}
            disabled={approved}
            onClick={() => {
              setApproved(true);
              toast.success(`Incentives approved: ${inr(total)}`, { description: "Added to the December payroll sheet; each lead gets a WhatsApp note" });
              desk.log(`December incentives approved, ${inr(total)}`, "ok");
            }}
          >
            {approved ? "Approved" : "Approve payout"}
          </Btn>
        }
      >
        <ul className="space-y-3">
          {[...staff]
            .sort((x, y) => y.sales / y.target - x.sales / x.target)
            .map((s, i) => {
              const pct = Math.round((s.sales / s.target) * 100);
              return (
                <li key={s.name} className="flex items-center gap-3">
                  <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[12px] font-semibold", i === 0 ? "bg-d-accent text-d-accent-ink" : "bg-d-sunk")}>{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="flex justify-between gap-2 text-[13px]">
                      <span className="truncate font-medium">
                        {s.name} <span className="text-d-mute">· {s.store}</span>
                      </span>
                      <span className="tnum font-mono">{pct}%</span>
                    </p>
                    <Meter value={s.sales} max={Math.max(s.sales, s.target) * 1.05} tone={pct >= 100 ? "ok" : pct >= 90 ? "warn" : "late"} className="mt-1" />
                  </div>
                  <span className="tnum w-20 text-right font-mono text-[13px]">{pay(s) ? inr(pay(s)) : "—"}</span>
                  <Btn size="sm" variant="ghost" onClick={() => toast.message(`Sent ${s.name.split(" ")[0]} their progress`, { description: `${inr(s.sales, { compact: true })} of ${inr(s.target, { compact: true })}` })}>
                    Nudge
                  </Btn>
                </li>
              );
            })}
        </ul>
      </Panel>
    </div>
  );
}
