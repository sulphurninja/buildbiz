"use client";

import * as React from "react";
import { toast } from "sonner";
import { cn } from "cn";
import {
  AlarmClock,
  Bot,
  CheckCheck,
  Clock3,
  FileText,
  Globe,
  ListTodo,
  MessageCircle,
  Phone,
  PhoneIncoming,
  Send,
  Sparkles,
  Store,
  ThumbsDown,
  Trophy,
  Users,
  Wrench,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut, HBars } from "../charts";
import { Board } from "../data";
import { AgentsModule, PeopleModule } from "../common";
import { Avatar, Btn, inr, KV, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useNow } from "../hooks";
import type { DeskConfig, DeskModule, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Arunachal Pumps & Motors, Coimbatore. Fictional pump and motor
   maker selling to farmers, apartments, dealers and factories.
   Every enquiry from WhatsApp, IndiaMART, calls, the website and dealers
   lands in one follow-up queue. `due` is hours from opening the desk.
   ============================================================ */

type Source = "WhatsApp" | "IndiaMART" | "Call" | "Website" | "Dealer";
type Stage = "New" | "Contacted" | "Quoted" | "Negotiating" | "Won" | "Lost";
type Msg = { who: "them" | "us"; text: string; at: string };
type Lead = { id: string; name: string; org: string; city: string; source: Source; product: string; value: number; owner: string; due: number; stage: Stage; heat: number; last: string; arriveAt?: number; thread: Msg[] };

const sourceIcon: Record<Source, typeof Phone> = { WhatsApp: MessageCircle, IndiaMART: Store, Call: PhoneIncoming, Website: Globe, Dealer: Wrench };
const sourceTone: Record<Source, Tone> = { WhatsApp: "ok", IndiaMART: "warn", Call: "info", Website: "accent", Dealer: "neutral" };

const seedLeads: Lead[] = [
  { id: "L-2291", name: "Palanisamy K.", org: "Farmer, Pollachi", city: "Pollachi", source: "WhatsApp", product: "7.5 HP submersible set + starter", value: 68000, owner: "Prakash", due: -3.2, stage: "Quoted", heat: 86, last: "Quote sent Tuesday, no reply", thread: [{ who: "them", text: "7.5 HP submersible for 450 ft borewell, price?", at: "Mon 7:10 AM" }, { who: "us", text: "₹68,000 with starter panel and 2 years warranty. Installation free within 40 km.", at: "Tue 10:20 AM" }] },
  { id: "L-2294", name: "Ramesh Gounder", org: "Sri Annamalaiyar Apartments (48 flats)", city: "Saravanampatti", source: "Website", product: "Pressure booster system, 2 pumps", value: 245000, owner: "Sangeetha", due: -1.5, stage: "Negotiating", heat: 92, last: "Wants ₹2.2 L, committee meets Sunday", thread: [{ who: "them", text: "Committee wants a hydro-pneumatic booster for 48 flats. Need quote with AMC.", at: "Fri" }, { who: "us", text: "Quote QT-1184 sent: ₹2,45,000 with 1 year AMC.", at: "Sat" }, { who: "them", text: "Another vendor quoted ₹2.1 L. Can you do ₹2.2 L?", at: "Yesterday 6:40 PM" }] },
  { id: "L-2297", name: "Suresh Babu", org: "Kongu Textiles, Tiruppur", city: "Tiruppur", source: "IndiaMART", product: "15 HP 3-phase motors × 4", value: 312000, owner: "Vinoth", due: -0.6, stage: "Contacted", heat: 74, last: "Asked for IE3 efficiency datasheet", thread: [{ who: "them", text: "Need 4 nos 15 HP IE3 motors for dyeing unit. Delivery in 2 weeks?", at: "Yesterday" }, { who: "us", text: "Yes, 10 days. Sending datasheet and price today.", at: "Yesterday 4:10 PM" }] },
  { id: "L-2300", name: "Jeyakumar", org: "Farmer, Udumalpet", city: "Udumalpet", source: "Call", product: "Solar pump 5 HP (subsidy scheme)", value: 285000, owner: "Prakash", due: 0.4, stage: "New", heat: 63, last: "Missed call at 9:40 AM", thread: [{ who: "them", text: "Missed call. Asked about solar pump subsidy on the IVR.", at: "9:40 AM" }] },
  { id: "L-2302", name: "Lakshmi Hardwares", org: "Dealer, Mettupalayam", city: "Mettupalayam", source: "Dealer", product: "Monoblock 1 HP × 20 (restock)", value: 118000, owner: "Divya", due: 1.1, stage: "Quoted", heat: 81, last: "Waiting on scheme rate for December", thread: [{ who: "them", text: "Send December scheme rate for 20 monoblocks.", at: "Wed" }, { who: "us", text: "₹5,900 each, 2% extra on payment within 15 days.", at: "Wed" }] },
  { id: "L-2305", name: "Arjun Mills", org: "Spinning mill, Palladam", city: "Palladam", source: "Website", product: "Motor rewinding, 30 HP", value: 26000, owner: "Vinoth", due: 1.8, stage: "Contacted", heat: 58, last: "Motor pickup booked for Saturday", thread: [{ who: "them", text: "30 HP motor burnt. Rewinding cost and time?", at: "Yesterday" }] },
  { id: "L-2307", name: "Meena Sundaram", org: "Villa owner, Vadavalli", city: "Vadavalli", source: "WhatsApp", product: "1 HP openwell pump", value: 9800, owner: "Divya", due: 2.5, stage: "Quoted", heat: 70, last: "Asked if plumber can fit it Sunday", thread: [{ who: "them", text: "Openwell pump 1 HP price with fitting?", at: "Today 8:05 AM" }, { who: "us", text: "₹9,800 with fitting. Sunday possible.", at: "Today 8:30 AM" }] },
  { id: "L-2309", name: "Ganesh Agro Agencies", org: "Dealer, Dharapuram", city: "Dharapuram", source: "IndiaMART", product: "Agricultural pump sets × 12", value: 396000, owner: "Sangeetha", due: 4, stage: "New", heat: 66, last: "IndiaMART buy lead, verified buyer", thread: [{ who: "them", text: "Need dealership terms and price list for agri pumps.", at: "Today 10:12 AM" }] },
  { id: "L-2311", name: "Dr. Revathi", org: "Hospital, Gandhipuram", city: "Coimbatore", source: "Call", product: "Fire hydrant pump set", value: 420000, owner: "Sangeetha", due: 6, stage: "Contacted", heat: 77, last: "Site survey fixed for Monday", thread: [{ who: "them", text: "Fire NOC needs a jockey + main hydrant pump.", at: "Wed" }] },
  { id: "L-2313", name: "Thangaraj", org: "Farmer, Annur", city: "Annur", source: "WhatsApp", product: "5 HP submersible", value: 42000, owner: "Prakash", due: 22, stage: "Quoted", heat: 49, last: "Will decide after harvest money", thread: [{ who: "us", text: "₹42,000 with starter. Offer valid till 31 Dec.", at: "Mon" }] },
  { id: "L-2315", name: "Velan Constructions", org: "Builder, Saravanampatti", city: "Coimbatore", source: "Website", product: "Dewatering pumps on rent × 3", value: 54000, owner: "Vinoth", due: 26, stage: "New", heat: 52, last: "Form filled at 11:02 PM", thread: [{ who: "them", text: "Need 3 dewatering pumps for 2 months, basement site.", at: "Last night" }] },
  { id: "L-2286", name: "Senthil Farms", org: "Coconut farm, Kinathukadavu", city: "Kinathukadavu", source: "Dealer", product: "Drip booster pump", value: 36000, owner: "Divya", due: -26, stage: "Won", heat: 100, last: "Paid ₹36,000 by UPI", thread: [] },
  { id: "L-2279", name: "Rajan Textiles", org: "Factory, Avinashi", city: "Avinashi", source: "IndiaMART", product: "10 HP motors × 2", value: 98000, owner: "Vinoth", due: -40, stage: "Lost", heat: 0, last: "Went with a cheaper local brand", thread: [] },
  { id: "L-2318", name: "Murali Krishnan", org: "Farmer, Sulur", city: "Sulur", source: "WhatsApp", product: "3 HP monoblock + pipes", value: 31000, owner: "Prakash", due: 0.8, stage: "New", heat: 61, arriveAt: 25, last: "Just now on WhatsApp", thread: [{ who: "them", text: "3 HP monoblock with 60 ft pipe, rate pls", at: "just now" }] },
  { id: "L-2319", name: "Coimbatore Corporation ward office", org: "Ward 42", city: "Coimbatore", source: "Call", product: "Borewell pump replacement × 6", value: 186000, owner: "Sangeetha", due: 1.5, stage: "New", heat: 72, arriveAt: 70, last: "Incoming call, wants rate contract", thread: [{ who: "them", text: "Need quote for 6 borewell pumps for ward tanks.", at: "just now" }] },
];

const STAGES: { id: Stage; tone: Tone }[] = [
  { id: "New", tone: "late" },
  { id: "Contacted", tone: "info" },
  { id: "Quoted", tone: "accent" },
  { id: "Negotiating", tone: "warn" },
  { id: "Won", tone: "ok" },
  { id: "Lost", tone: "neutral" },
];
const isOpen = (l: Lead) => l.stage !== "Won" && l.stage !== "Lost";

function suggest(l: Lead) {
  if (l.stage === "New") return `Reply in the next 15 minutes. ${l.source === "IndiaMART" ? "IndiaMART buyers usually ask three vendors; first reply wins most of the time." : "Ask for borewell depth, phase and site location before quoting."}`;
  if (l.stage === "Negotiating") return "Hold the price, add value: offer the 1-year AMC free instead of cutting ₹25,000. Committees accept service more easily than a discount.";
  if (l.stage === "Quoted" && l.due < 0) return "Quote has gone quiet. Send a short voice note and the installation photo from a nearby farm; it lifts replies by about a third.";
  if (l.stage === "Quoted") return "Confirm the date and send the UPI advance link. Most of these close on the call.";
  return "Send the datasheet and fix a site visit; the visit converts at 48%.";
}

const team: TeamMember[] = [
  { name: "K. Arunachalam", role: "Managing partner", status: "Busy", load: 88, focus: "Apartment booster deal and dealer schemes", tasks: [{ title: "Approve ₹2.3 L floor for Annamalaiyar Apartments", due: "11:00" }, { title: "Dealer meet, Dharapuram", due: "Sat" }], week: [1, 1, 1, 1, 1, 1], since: "1998" },
  { name: "Prakash Natarajan", role: "Sales, farmers and solar", status: "In field", load: 82, focus: "Pollachi and Udumalpet belt, 3 overdue follow-ups", tasks: [{ title: "Call Palanisamy back", due: "overdue" }, { title: "Jeyakumar solar subsidy call", due: "12:00" }], week: [1, 1, 1, 1, 1, 1], since: "2012" },
  { name: "Sangeetha Ravi", role: "Sales, projects and apartments", status: "Busy", load: 90, focus: "Booster system, fire hydrant, ward office", tasks: [{ title: "Revised quote to Ramesh Gounder", due: "overdue" }, { title: "Hospital site survey", due: "Mon" }], week: [1, 1, 1, 1, 1, 0], since: "2016" },
  { name: "Vinoth Kumar", role: "Sales, factories and motors", status: "On floor", load: 76, focus: "Kongu Textiles IE3 motors", tasks: [{ title: "IE3 datasheet to Suresh Babu", due: "overdue" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Divya Prabhu", role: "Inside sales and dealers", status: "On floor", load: 70, focus: "WhatsApp replies and dealer restocks", tasks: [{ title: "December scheme to Lakshmi Hardwares", due: "1:00" }, { title: "First reply on 3 new enquiries", due: "now" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
];

const agents: WorkforceAgent[] = [
  { name: "Enquiry Catcher", role: "Pulls enquiries from WhatsApp, IndiaMART, calls and the website into one queue", icon: PhoneIncoming, status: "Running", runsToday: 41, hoursSaved: 3.5, accuracy: 96, last: "just now", skills: ["WhatsApp", "IndiaMART", "IVR"], schedule: "Live", log: ["Ganesh Agro Agencies from IndiaMART, verified buyer", "Missed call from Jeyakumar logged", "Velan Constructions web form at 11:02 PM"] },
  { name: "Follow-up Nudger", role: "Reminds each salesperson before a follow-up goes overdue", icon: AlarmClock, status: "Needs you", runsToday: 18, hoursSaved: 4, accuracy: 92, last: "5 min ago", skills: ["Queue", "WhatsApp", "Escalation"], schedule: "Every 15 minutes", inbox: [{ title: "3 follow-ups overdue, ₹6.25 L", detail: "Palanisamy (3 h), Ramesh Gounder (1.5 h), Suresh Babu (36 min). Reassign Suresh to Divya?" }], log: ["Nudged Sangeetha on the booster quote", "Prakash has 2 overdue in the field", "Median first reply today: 14 min"] },
  { name: "Quote Writer", role: "Drafts quotes from the price list and past wins", icon: FileText, status: "Running", runsToday: 9, hoursSaved: 3, accuracy: 90, last: "30 min ago", skills: ["Price list", "GST", "PDF"], schedule: "On request", log: ["Drafted QT-1191 for Ganesh Agro, 12 sets", "IE3 motor quote for Kongu Textiles", "Booster revision with free AMC"] },
  { name: "Win-Loss Reader", role: "Reads lost deals and says why", icon: ThumbsDown, status: "Idle", runsToday: 1, hoursSaved: 1.5, accuracy: 85, last: "Mon", skills: ["Notes", "Price gaps", "Competitors"], schedule: "Weekly Monday", log: ["Lost 9 of 31 on price in November", "Slow first reply lost 4 IndiaMART leads", "Farm demos win 2 in 3"] },
];

/* ============================================================
   Config (built in the desk so the queue is shared)
   ============================================================ */

const baseConfig: Omit<DeskConfig, "signature" | "homeExtras"> = {
  slug: "crm-followups",
  company: "Arunachal Pumps & Motors",
  brand: "Arunachal",
  city: "Coimbatore",
  state: "TN",
  icon: ListTodo,
  tagline: "Pumps and motors · 180 enquiries a month · 4 salespeople · 62 dealers",
  owner: { name: "K. Arunachalam", first: "Arunachalam", initials: "KA", role: "Managing partner" },
  theme: {
    variant: "inbox",
    paper: "#f5f7fc",
    panel: "#ffffff",
    sunk: "#edf1f9",
    ink: "#141c2f",
    mute: "#5f6a82",
    line: "#dfe5f1",
    accent: "#2563eb",
    accentInk: "#ffffff",
    soft: "#e6eefe",
    ok: "#15803d",
    warn: "#ea6a0c",
    late: "#c8362d",
    info: "#0e7490",
    heading: "display",
    radius: 14,
  },
  brief:
    "Three follow-ups worth ₹6.25 L are overdue, and the biggest is the 48-flat booster deal: the committee meets Sunday and wants ₹2.2 L. Offering the AMC free instead of cutting price keeps ₹25,000. Two new enquiries came in overnight from IndiaMART and the website.",
  pulse: [
    { label: "Open enquiries", value: "64", delta: "+7", trend: [52, 55, 54, 58, 60, 57, 64], module: "queue" },
    { label: "Overdue follow-ups", value: "3", delta: "-2", good: true, trend: [8, 7, 6, 6, 5, 5, 3], tone: "late", module: "queue" },
    { label: "Quotes out", value: "₹38.4 L", delta: "+12%", trend: [29, 31, 33, 34, 36, 37, 38.4], module: "quotes" },
    { label: "Win rate", value: "31%", delta: "+3 pts", trend: [26, 27, 28, 27, 29, 30, 31], tone: "ok", module: "sources" },
    { label: "First reply", value: "14 min", delta: "-6 min", good: true, trend: [32, 28, 25, 22, 20, 17, 14], tone: "info", module: "sources" },
  ],
  decisions: [
    { id: "c1", kind: "Approve", from: "Sangeetha Ravi", title: "Annamalaiyar Apartments want ₹2.2 L for the booster system", context: "Quote QT-1184 was ₹2.45 L with 1 year AMC. A local vendor quoted ₹2.1 L without AMC. Committee meets Sunday.", recommendation: "Hold at ₹2.3 L and make the first-year AMC free (costs us about ₹9,000). Margin stays above 22%.", impact: "₹2.3 L order", module: "queue", approveLabel: "Approve ₹2.3 L" },
    { id: "c2", kind: "People", from: "Follow-up Nudger", title: "Move Suresh Babu (Kongu Textiles) from Vinoth to Divya", context: "Vinoth is at the Palladam mill till 3 PM. The IE3 datasheet promise is already 36 minutes late on a ₹3.1 L order.", recommendation: "Divya sends the datasheet and price now; Vinoth keeps the visit.", impact: "₹3.1 L", module: "queue", approveLabel: "Reassign" },
    { id: "c3", kind: "Money", from: "Quote Writer", title: "Dealer rate for Ganesh Agro Agencies (12 pump sets)", context: "New dealer from IndiaMART, GST verified, 8 years in business. They asked for dealership terms.", recommendation: "Offer the standard dealer slab at ₹33,000 a set with 30-day credit capped at ₹2 L until three orders are paid.", impact: "₹3.96 L", module: "quotes", approveLabel: "Send terms" },
    { id: "c4", kind: "Reply", from: "Palanisamy K., Pollachi", title: "\"Will think and tell\" — went quiet after the ₹68,000 quote", context: "7.5 HP submersible for a 450 ft borewell. Quote sent Tuesday. He opened it twice.", recommendation: "Send a voice note from Prakash with the photo of the Kottur farm installation and offer free installation this week.", module: "queue", approveLabel: "Send voice note" },
  ],
  agenda: [
    { at: 9.5, title: "Sales huddle", detail: "3 overdue, 4 new overnight", tone: "late", module: "queue" },
    { at: 11, title: "Booster price decision", detail: "₹2.2 L ask vs ₹2.45 L quote", tone: "warn", module: "queue" },
    { at: 12, title: "Solar pump subsidy call", detail: "Jeyakumar, Udumalpet", tone: "info", module: "queue" },
    { at: 15, title: "Quote reviews", detail: "₹38.4 L out, 9 past 7 days", tone: "accent", module: "quotes" },
    { at: 18, title: "Day close", detail: "No enquiry without a next date", tone: "ok", module: "queue" },
  ],
  activity: [
    { time: "11:28 AM", text: "Enquiry Catcher: Ganesh Agro Agencies from IndiaMART", tone: "info" },
    { time: "10:55 AM", text: "Follow-up Nudger: Suresh Babu datasheet now overdue", tone: "late" },
    { time: "10:20 AM", text: "Meena Sundaram accepted ₹9,800 with Sunday fitting", tone: "ok" },
    { time: "9:40 AM", text: "Missed call from Jeyakumar, Udumalpet (solar pump)", tone: "warn" },
    { time: "9:05 AM", text: "Senthil Farms paid ₹36,000 by UPI", tone: "ok" },
  ],
  asks: [
    { q: "Which follow-ups are overdue?", a: "Three, worth ₹6.25 L:\n\n• Palanisamy K., Pollachi: ₹68,000 submersible, 3 hours overdue (Prakash, in the field)\n• Ramesh Gounder, 48-flat apartment: ₹2.45 L booster, 1.5 hours overdue (Sangeetha)\n• Suresh Babu, Kongu Textiles: ₹3.12 L motors, 36 minutes overdue (Vinoth, at a mill)\n\nReassigning Suresh to Divya clears the last one in 10 minutes.", sources: ["Follow-up queue", "Follow-up Nudger"] },
    { q: "Where do our best enquiries come from?", a: "Last 90 days, win rate by source:\n• Dealers 46% (small tickets, fast)\n• Calls 38%\n• WhatsApp 33%\n• Website 27% (biggest tickets: apartments, hospitals)\n• IndiaMART 17% (buyers ask three vendors)\n\nIndiaMART wins jump to 29% when we reply within 10 minutes, so first reply time matters more there than anywhere else.", sources: ["Win rates", "Win-Loss Reader"] },
    { q: "How much is in quotes right now?", a: "₹38.4 L across 22 open quotes. 9 are older than 7 days (₹11.2 L) and usually need a nudge. The two largest open conversations are the Kongu Textiles motors (₹3.12 L) and the 48-flat booster (₹2.45 L, in negotiation).", sources: ["Quotes", "Price list"] },
    { q: "Why did we lose deals last month?", a: "9 of 31 lost in November were on price, mostly 10 HP and above motors against local brands. 4 IndiaMART leads were lost to slow first replies (over 2 hours). Farm demos win 2 in 3, so Prakash's field days are worth protecting.", sources: ["Win-Loss Reader"] },
    { q: "Draft a reply to Ramesh Gounder", a: "Draft (not sent):\n\n“Vanakkam sir, thank you for considering Arunachal Pumps. We can do ₹2,30,000 for the twin-pump booster system and include the first year's AMC free, with quarterly checks and 4-hour breakdown response. The other quote does not cover service. Happy to present to the committee on Sunday. Sangeetha”", sources: ["Quote QT-1184", "Decision queue"] },
  ],
  run: {
    label: "Runs every 15 minutes. You can run it now.",
    title: "Follow-up Nudger",
    steps: [
      { text: "Read every open enquiry across 5 sources", result: "64 open, 4 new since last night" },
      { text: "Check each one has a next date and an owner", result: "2 had no next date, fixed" },
      { text: "Find follow-ups past their time", result: "3 overdue, ₹6.25 L" },
      { text: "Check who is free right now", result: "Vinoth at a mill till 3 PM; Divya free" },
      { text: "Draft nudges and replies", result: "3 nudges, 2 reply drafts, 1 reassignment" },
    ],
    outcome: "All three overdue follow-ups can be closed before lunch: Divya takes Suresh Babu, Sangeetha sends the booster offer with free AMC, and Prakash sends Palanisamy a voice note from the field.",
    actions: ["Reassign Suresh Babu to Divya", "Send booster offer with free AMC", "Send Palanisamy voice note", "Reply to 4 new enquiries"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

type Store = { leads: Lead[]; setLeads: React.Dispatch<React.SetStateAction<Lead[]>>; visible: Lead[]; open: (id: string) => void };

export default function CrmFollowupsDesk() {
  const [leads, setLeads] = React.useState(seedLeads);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const now = useNow(1000);
  const [t0] = React.useState(() => (typeof window === "undefined" ? 0 : performance.timeOrigin));
  const elapsed = now ? (now.getTime() - t0) / 1000 : 0;
  const visible = leads.filter((l) => (l.arriveAt ?? 0) <= elapsed);
  const store: Store = { leads, setLeads, visible, open: setOpenId };

  const config: DeskConfig = {
    ...baseConfig,
    signature: {
      title: "Follow-up queue",
      sub: "Every enquiry from every source in one line, ordered by when it needs you. New ones drop in live.",
      module: "queue",
      render: () => (
        <>
          <Queue store={store} compact />
          <LeadSheet store={store} id={openId} onClose={() => setOpenId(null)} />
        </>
      ),
    },
    homeExtras: () => <HomeExtras store={store} />,
  };

  const modules: DeskModule[] = [
    {
      id: "queue",
      group: "Sales",
      label: "Follow-up queue",
      count: visible.filter((l) => isOpen(l) && l.due < 2).length,
      title: "Follow-up queue",
      blurb: "Every open enquiry with its owner, its next step and how late it is",
      icon: AlarmClock,
      notes: ["Rows are ordered by when they need you. Red bands are overdue; the timer shows by how much.", "Click a row for the conversation, a suggested next step and one-tap actions.", "Every enquiry must leave the day with an owner and a next date."],
      // the lead sheet lives in the home signature, which stays mounted
      render: () => <Queue store={store} />,
    },
    { id: "quotes", group: "Sales", label: "Quotes", count: visible.filter((l) => l.stage === "Quoted" || l.stage === "Negotiating").length, title: "Quotes and deals", blurb: "Every enquiry by stage. Drag a card to move it.", icon: FileText, render: () => <QuotesTab store={store} /> },
    { id: "sources", group: "Sales", label: "Win rates", title: "Sources and win rates", blurb: "Where enquiries come from, how fast we reply and what we win", icon: Trophy, render: () => <SourcesTab /> },
    { id: "team", group: "Team", label: "People", title: "People", blurb: "Sales and inside sales: who is carrying what today", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", group: "Team", label: "Agents", title: "Agents", blurb: "Four AI agents catching, nudging and quoting", icon: Bot, render: () => <AgentsModule agents={agents} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Queue (signature) ---------------- */

function dueLabel(h: number) {
  const m = Math.round(Math.abs(h) * 60);
  const t = m >= 60 ? `${Math.floor(m / 60)}h ${m % 60 ? `${m % 60}m` : ""}`.trim() : `${m}m`;
  return h < 0 ? `${t} late` : `in ${t}`;
}

function Queue({ store, compact }: { store: Store; compact?: boolean }) {
  const desk = useDesk();
  const [who, setWho] = React.useState("Everyone");
  const [src, setSrc] = React.useState<"All" | Source>("All");
  const list = store.visible
    .filter(isOpen)
    .filter((l) => who === "Everyone" || l.owner === who)
    .filter((l) => src === "All" || l.source === src)
    .sort((a, b) => a.due - b.due);
  const bands = [
    { label: "Overdue", tone: "late" as Tone, rows: list.filter((l) => l.due < 0) },
    { label: "Next 2 hours", tone: "warn" as Tone, rows: list.filter((l) => l.due >= 0 && l.due < 2) },
    { label: "Later today", tone: "info" as Tone, rows: list.filter((l) => l.due >= 2 && l.due < 12) },
    { label: "Tomorrow", tone: "neutral" as Tone, rows: list.filter((l) => l.due >= 12) },
  ];

  function done(l: Lead) {
    store.setLeads((cur) => cur.map((x) => (x.id === l.id ? { ...x, due: 24, stage: x.stage === "New" ? "Contacted" : x.stage, last: "Followed up just now" } : x)));
    toast.success(`${l.name}: follow-up done`, { description: "Next follow-up set for tomorrow, same time" });
    desk.log(`Follow-up done: ${l.name} (${l.product})`, "ok");
  }

  return (
    <div className="space-y-4">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented size="sm" options={["Everyone", "Prakash", "Sangeetha", "Vinoth", "Divya"]} value={who} onChange={setWho} />
          <Segmented size="sm" options={["All", "WhatsApp", "IndiaMART", "Call", "Website", "Dealer"] as const} value={src} onChange={setSrc} />
        </div>
      )}
      {bands.map((b) =>
        b.rows.length === 0 ? null : (
          <div key={b.label}>
            <p className="mb-1.5 flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.1em]" style={{ color: `var(--d-${b.tone === "neutral" ? "mute" : b.tone})` }}>
              {b.label}
              <span className="font-mono text-d-mute">{b.rows.length} · {inr(b.rows.reduce((a, l) => a + l.value, 0), { compact: true })}</span>
            </p>
            <ul className="space-y-1.5">
              {(compact ? b.rows.slice(0, 4) : b.rows).map((l) => {
                const Icon = sourceIcon[l.source];
                const fresh = l.arriveAt !== undefined;
                return (
                  <li key={l.id} className={cn("desk-rise group flex items-center gap-3 rounded-[12px] border bg-d-panel px-3 py-2.5 transition-colors hover:border-d-accent", l.due < 0 ? "border-d-late/40" : "border-d-line", fresh && "ring-2 ring-d-accent/30")}>
                    <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]" style={{ background: `color-mix(in oklab, var(--d-${sourceTone[l.source] === "neutral" ? "mute" : sourceTone[l.source]}) 14%, transparent)`, color: `var(--d-${sourceTone[l.source] === "neutral" ? "mute" : sourceTone[l.source]})` }}>
                      <Icon className="h-4 w-4" />
                      {fresh && <span className="desk-ping absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-d-accent" />}
                    </span>
                    <button type="button" onClick={() => store.open(l.id)} className="min-w-0 flex-1 text-left">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-[13.5px] font-semibold">{l.name}</span>
                        <Pill tone={STAGES.find((s) => s.id === l.stage)?.tone}>{l.stage}</Pill>
                      </span>
                      <span className="block truncate text-[12px] text-d-mute">{l.product} · {l.last}</span>
                    </button>
                    <span className="hidden text-right sm:block">
                      <span className="tnum block font-mono text-[12.5px] font-semibold">{inr(l.value, { compact: true })}</span>
                      <span className={cn("block font-mono text-[11px]", l.due < 0 ? "text-d-late" : "text-d-mute")}>{dueLabel(l.due)}</span>
                    </span>
                    <Avatar name={l.owner} size={26} tone={l.due < 0 ? "late" : "accent"} />
                    <button type="button" onClick={() => done(l)} aria-label="Mark followed up" title="Mark followed up" className="rounded-[8px] border border-d-line p-1.5 text-d-mute hover:border-d-ok hover:text-d-ok">
                      <CheckCheck className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ),
      )}
      {compact && (
        <Btn size="sm" onClick={() => desk.goTab("queue")}>
          Full queue · {list.length} open
        </Btn>
      )}
    </div>
  );
}

function LeadSheet({ store, id, onClose }: { store: Store; id: string | null; onClose: () => void }) {
  const desk = useDesk();
  const l = store.leads.find((x) => x.id === id) ?? null;
  function patch(p: Partial<Lead>, msg: string, tone: Tone = "ok") {
    if (!l) return;
    store.setLeads((cur) => cur.map((x) => (x.id === l.id ? { ...x, ...p } : x)));
    toast.success(msg);
    desk.log(msg, tone);
  }
  return (
    <Sheet
      open={!!l}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={l ? `${l.id} · ${l.source} · ${l.owner}` : ""}
      title={l?.name ?? ""}
      sub={l ? `${l.org} · ${l.product} · ${inr(l.value)}` : ""}
      footer={
        l && (
          <>
            <Btn icon={Clock3} onClick={() => patch({ due: l.due + 24 }, `${l.name} snoozed to tomorrow`, "neutral")}>Tomorrow</Btn>
            <Btn icon={ThumbsDown} onClick={() => { patch({ stage: "Lost", due: 999 }, `${l.name} marked lost`, "late"); onClose(); }}>Lost</Btn>
            <Btn icon={Trophy} onClick={() => { patch({ stage: "Won", due: 999 }, `${l.name} won · ${inr(l.value)}`); onClose(); }}>Won</Btn>
            <Btn variant="solid" icon={Send} onClick={() => patch({ stage: l.stage === "New" || l.stage === "Contacted" ? "Quoted" : l.stage, due: 24, last: "Reply sent just now" }, `Reply sent to ${l.name} on ${l.source === "Call" ? "WhatsApp" : l.source}`)}>
              Send reply
            </Btn>
          </>
        )
      }
    >
      {l && (
        <div className="space-y-5">
          <KV items={[{ k: "Stage", v: <Pill tone={STAGES.find((s) => s.id === l.stage)?.tone}>{l.stage}</Pill> }, { k: "Follow-up", v: <span className={l.due < 0 ? "text-d-late" : ""}>{dueLabel(l.due)}</span> }, { k: "City", v: l.city }, { k: "Heat", v: `${l.heat} / 100` }]} />
          <div className="rounded-[12px] bg-d-soft p-3 text-[13px] leading-relaxed">
            <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-d-accent">
              <Sparkles className="h-3.5 w-3.5" /> Next step
            </p>
            {suggest(l)}
          </div>
          <div>
            <p className="mb-2 text-[12px] font-medium text-d-mute">Conversation</p>
            <ul className="space-y-2">
              {l.thread.map((m, i) => (
                <li key={i} className={cn("max-w-[85%] rounded-[12px] px-3 py-2 text-[13px]", m.who === "us" ? "ml-auto bg-d-accent text-d-accent-ink" : "bg-d-sunk")}>
                  {m.text}
                  <span className="mt-0.5 block text-[10.5px] opacity-70">{m.at}</span>
                </li>
              ))}
              {l.thread.length === 0 && <li className="text-[12.5px] text-d-mute">Closed. {l.last}.</li>}
            </ul>
          </div>
          <div className="flex flex-wrap gap-2">
            <Btn size="sm" icon={Phone} onClick={() => patch({ due: 4, stage: l.stage === "New" ? "Contacted" : l.stage, last: "Called just now" }, `Called ${l.name}; next follow-up in 4 hours`, "info")}>
              Log a call
            </Btn>
            <Btn size="sm" icon={FileText} onClick={() => patch({ stage: "Quoted", due: 48, last: "Quote sent just now" }, `Quote sent to ${l.name}: ${inr(l.value)}`, "accent")}>
              Send quote
            </Btn>
          </div>
        </div>
      )}
    </Sheet>
  );
}

/* ---------------- Home extras ---------------- */

function HomeExtras({ store }: { store: Store }) {
  const open = store.visible.filter(isOpen);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel icon={Users} title="Who owes a follow-up" sub="Open enquiries per salesperson">
        <HBars
          data={["Prakash", "Sangeetha", "Vinoth", "Divya"].map((p) => {
            const mine = open.filter((l) => l.owner === p);
            const late = mine.filter((l) => l.due < 0).length;
            return { label: p, value: mine.length, tone: late ? "late" : "accent", sub: late ? `${late} overdue` : "on time" };
          })}
        />
      </Panel>
      <Panel icon={PhoneIncoming} title="Today by source" sub="New enquiries since 7 AM">
        <Bars height={150} data={[{ label: "WhatsApp", value: 9, tone: "ok" }, { label: "IndiaMART", value: 5, tone: "warn" }, { label: "Calls", value: 6, tone: "info" }, { label: "Website", value: 3, tone: "accent" }, { label: "Dealers", value: 4, tone: "neutral" }]} />
      </Panel>
    </div>
  );
}

/* ---------------- Quotes board ---------------- */

function QuotesTab({ store }: { store: Store }) {
  const desk = useDesk();
  const live = store.visible.filter((l) => l.stage !== "Lost");
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="In quotes and talks" value={inr(live.filter((l) => l.stage === "Quoted" || l.stage === "Negotiating").reduce((a, l) => a + l.value, 0), { compact: true })} hint="on this board · ₹38.4 L firm-wide" icon={FileText} />
        <Stat label="Won this month" value="₹21.6 L" delta="+14%" hint="31 orders" icon={Trophy} tone="ok" trend={[12, 14, 15, 17, 19, 21.6]} />
        <Stat label="Quotes older than 7 days" value="9" hint="₹11.2 L, need a nudge" icon={AlarmClock} tone="warn" />
      </div>
      <Panel title="Pipeline" sub="Drag a card to change its stage">
        <Board
          columns={STAGES.filter((s) => s.id !== "Lost").map((s) => ({ id: s.id, label: s.id, tone: s.tone }))}
          items={live}
          itemKey={(l) => l.id}
          getColumn={(l) => l.stage}
          onMove={(id, col) => {
            const l = store.leads.find((x) => x.id === id);
            store.setLeads((cur) => cur.map((x) => (x.id === id ? { ...x, stage: col as Stage } : x)));
            if (l) {
              toast.success(`${l.name} → ${col}`);
              desk.log(`${l.name} moved to ${col}`, col === "Won" ? "ok" : "info");
            }
          }}
          minColumnWidth={200}
          renderCard={(l) => (
            <button type="button" onClick={() => store.open(l.id)} className="block w-full text-left">
              <p className="pr-4 text-[13px] font-semibold">{l.name}</p>
              <p className="truncate text-[11.5px] text-d-mute">{l.product}</p>
              <p className="mt-1.5 flex items-center justify-between">
                <span className="tnum font-mono text-[12.5px]">{inr(l.value, { compact: true })}</span>
                <span className="text-[11px] text-d-mute">{l.owner}</span>
              </p>
            </button>
          )}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Sources & win rates ---------------- */

function SourcesTab() {
  const rows: { s: Source; leads: number; win: number; reply: number }[] = [
    { s: "WhatsApp", leads: 214, win: 33, reply: 9 },
    { s: "IndiaMART", leads: 132, win: 17, reply: 22 },
    { s: "Call", leads: 98, win: 38, reply: 4 },
    { s: "Website", leads: 61, win: 27, reply: 31 },
    { s: "Dealer", leads: 47, win: 46, reply: 12 },
  ];
  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <Panel title="Win rate by source" sub="Last 90 days, 552 enquiries">
          <HBars format={(v) => `${v}%`} max={60} data={rows.map((r) => ({ label: r.s, value: r.win, tone: sourceTone[r.s], sub: `${r.leads} enquiries` }))} />
        </Panel>
        <Panel title="Enquiry mix" sub="Share of enquiries">
          <Donut size={170} center={<span className="text-[24px] font-semibold">552</span>} sub="in 90 days" segments={rows.map((r) => ({ label: r.s, value: r.leads, tone: sourceTone[r.s] }))} />
        </Panel>
      </div>
      <Panel title="First reply time" sub="Median minutes. IndiaMART wins drop sharply after 10 minutes.">
        <Bars height={180} format={(v) => `${v} min`} data={rows.map((r) => ({ label: r.s, value: r.reply, tone: r.reply > 20 ? "late" : r.reply > 10 ? "warn" : "ok" }))} />
      </Panel>
      <Panel title="IndiaMART: speed decides" sub="Win rate by how fast we replied">
        <Bars height={160} format={(v) => `${v}%`} data={[{ label: "< 10 min", value: 29, tone: "ok" }, { label: "10–30 min", value: 19, tone: "accent" }, { label: "30–120 min", value: 11, tone: "warn" }, { label: "> 2 hours", value: 4, tone: "late" }]} />
      </Panel>
    </div>
  );
}
