"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Aperture,
  BookImage,
  Bot,
  Camera,
  CalendarDays,
  Check,
  CloudUpload,
  HardDrive,
  IndianRupee,
  Images,
  MessageCircle,
  Plug,
  Send,
  SkipForward,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, Donut } from "../charts";
import { AgingBar, DataTable, Gantt, type GanttRow } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Roshni Frames, Udaipur. Fictional wedding & product studio.
   Today is 18 Dec, peak wedding season.
   ============================================================ */

const STAGES = ["Booked", "Shot", "Backed up", "Culled", "Edited", "Client picks", "Album", "Delivered"] as const;
type Stage = (typeof STAGES)[number];

type Project = {
  id: string;
  title: string;
  kind: "Wedding" | "Pre-wedding" | "Product";
  venue: string;
  shot: string;
  stage: Stage;
  daysIn: number;
  promise: string;
  promiseIn: number;
  raw: number;
  edited: number;
  lead: string;
  crew: string[];
  pkg: number;
  paid: number;
  client: string;
  phone: string;
  note: string;
};

const seedProjects: Project[] = [
  { id: "RF-W41", title: "Aanya & Vikram", kind: "Wedding", venue: "Ranakpur Hill Resort", shot: "2–4 Dec", stage: "Client picks", daysIn: 6, promise: "Album by 15 Jan", promiseIn: 28, raw: 14200, edited: 1150, lead: "Devendra", crew: ["Arjun", "Farhan", "Kavya", "Lokesh"], pkg: 680000, paid: 544000, client: "Aanya Kapoor, Mumbai", phone: "98200 41187", note: "Client has picked 212 of 300 album photos. Nudge sent twice." },
  { id: "RF-W43", title: "Meher & Arjun", kind: "Wedding", venue: "Lakeside Haveli, Pichola", shot: "9–10 Dec", stage: "Culled", daysIn: 4, promise: "Edited gallery by 24 Dec", promiseIn: 6, raw: 9800, edited: 0, lead: "Devendra", crew: ["Kavya", "Farhan", "Lokesh"], pkg: 450000, paid: 360000, client: "Meher Bhandari, Delhi", phone: "98111 50923", note: "1,640 selects after cull. Neha starts colour today." },
  { id: "RF-W44", title: "Ishita & Rohan", kind: "Wedding", venue: "Kumbhalgarh Fort Resort", shot: "13–14 Dec", stage: "Backed up", daysIn: 3, promise: "Teaser reel by 21 Dec", promiseIn: 3, raw: 11400, edited: 0, lead: "Arjun", crew: ["Kavya", "Farhan", "Lokesh"], pkg: 520000, paid: 416000, client: "Ishita Agarwal, Jaipur", phone: "94140 22816", note: "Cards from Farhan's video cameras are on 2 copies only." },
  { id: "RF-W45", title: "Devika & Siddharth", kind: "Wedding", venue: "Jagmandir Lawns, Udaipur", shot: "16 Dec", stage: "Shot", daysIn: 2, promise: "Teaser reel by 23 Dec", promiseIn: 5, raw: 6200, edited: 0, lead: "Devendra", crew: ["Arjun", "Lokesh"], pkg: 285000, paid: 142500, client: "Devika Shrimali, Udaipur", phone: "99280 31475", note: "6 cards still in the shoot bag. Nothing backed up yet." },
  { id: "RF-P12", title: "Marwar Silver Crafts catalogue", kind: "Product", venue: "Studio, Hiran Magri", shot: "11–12 Dec", stage: "Edited", daysIn: 1, promise: "220 SKUs by 19 Dec", promiseIn: 1, raw: 2860, edited: 220, lead: "Kavya", crew: ["Lokesh"], pkg: 88000, paid: 44000, client: "Marwar Silver Crafts", phone: "98290 77412", note: "White-background SKUs for Amazon and their own site. Due tomorrow." },
  { id: "RF-P13", title: "Haldighati Rose Products", kind: "Product", venue: "On location, Haldighati", shot: "5 Dec", stage: "Client picks", daysIn: 9, promise: "Final 60 by 20 Dec", promiseIn: 2, raw: 1900, edited: 140, lead: "Kavya", crew: ["Lokesh"], pkg: 65000, paid: 32500, client: "Haldighati Rose Products", phone: "97848 11260", note: "Gulkand and rose-water lifestyle set. Client silent for 9 days." },
  { id: "RF-W38", title: "Tanvi & Harsh", kind: "Wedding", venue: "Bagore Ki Haveli Lawns", shot: "22–23 Nov", stage: "Album", daysIn: 5, promise: "Album by 28 Dec", promiseIn: 10, raw: 10300, edited: 980, lead: "Devendra", crew: ["Arjun", "Kavya", "Farhan"], pkg: 410000, paid: 328000, client: "Tanvi Mehta, Ahmedabad", phone: "98250 66193", note: "40-sheet layflat, design v2 sent. 3 spreads to change." },
  { id: "RF-W35", title: "Riya & Aakash", kind: "Wedding", venue: "Fateh Bagh Palace Hotel", shot: "3–4 Nov", stage: "Album", daysIn: 12, promise: "Album by 20 Dec", promiseIn: 2, raw: 12100, edited: 1240, lead: "Arjun", crew: ["Kavya", "Farhan", "Lokesh"], pkg: 560000, paid: 448000, client: "Riya Sethi, Indore", phone: "98931 72044", note: "Album at the Delhi lab for 12 days. Lab promised dispatch today." },
  { id: "RF-PW22", title: "Nidhi & Kartik pre-wedding", kind: "Pre-wedding", venue: "Sajjan Hills & Fateh Sagar", shot: "28 Nov", stage: "Delivered", daysIn: 0, promise: "Delivered 12 Dec", promiseIn: 0, raw: 2400, edited: 85, lead: "Kavya", crew: ["Farhan"], pkg: 95000, paid: 95000, client: "Nidhi Jain, Udaipur", phone: "99299 18820", note: "Reel crossed 40k views on the studio Instagram." },
  { id: "RF-W46", title: "Simran & Kabir", kind: "Wedding", venue: "Ranakpur Hill Resort", shot: "21–23 Dec", stage: "Booked", daysIn: 0, promise: "Shoot in 3 days", promiseIn: 3, raw: 0, edited: 0, lead: "Devendra", crew: ["Arjun", "Kavya", "Farhan", "Lokesh"], pkg: 720000, paid: 216000, client: "Simran Oberoi, Chandigarh", phone: "98140 63308", note: "Shot list approved. Shoot-day instalment ₹3.6 L due on 21 Dec." },
];
// 10 projects · ₹38.73 L booked · ₹26.26 L received · ₹12.47 L to collect

const late = (p: Project) => p.stage !== "Delivered" && p.stage !== "Booked" && p.promiseIn <= 2;

type Card = { id: string; project: string; shooter: string; size: string; files: number; copies: { ssd: boolean; nas: boolean; cloud: boolean } };
const seedCards: Card[] = [
  { id: "CF-07", project: "RF-W45", shooter: "Devendra", size: "256 GB", files: 1820, copies: { ssd: false, nas: false, cloud: false } },
  { id: "CF-11", project: "RF-W45", shooter: "Arjun", size: "256 GB", files: 1650, copies: { ssd: false, nas: false, cloud: false } },
  { id: "SD-23", project: "RF-W45", shooter: "Lokesh (drone)", size: "128 GB", files: 410, copies: { ssd: false, nas: false, cloud: false } },
  { id: "CF-04", project: "RF-W44", shooter: "Farhan (video A)", size: "512 GB", files: 96, copies: { ssd: true, nas: true, cloud: false } },
  { id: "CF-05", project: "RF-W44", shooter: "Farhan (video B)", size: "512 GB", files: 88, copies: { ssd: true, nas: true, cloud: false } },
  { id: "CF-09", project: "RF-W44", shooter: "Kavya", size: "256 GB", files: 2240, copies: { ssd: true, nas: true, cloud: true } },
  { id: "CF-02", project: "RF-W43", shooter: "Devendra", size: "256 GB", files: 2110, copies: { ssd: true, nas: true, cloud: true } },
];

type Instalment = { id: string; project: string; what: "Token" | "Shoot day" | "Album delivery" | "Delivery"; amount: number; due: string; days: number; status: "Due" | "Overdue" | "Paid" };
const instalments: Instalment[] = [
  { id: "I-1", project: "RF-W46", what: "Shoot day", amount: 360000, due: "21 Dec", days: -3, status: "Due" },
  { id: "I-2", project: "RF-W45", what: "Shoot day", amount: 142500, due: "16 Dec", days: 2, status: "Overdue" },
  { id: "I-3", project: "RF-W41", what: "Album delivery", amount: 136000, due: "on album", days: -28, status: "Due" },
  { id: "I-4", project: "RF-W43", what: "Album delivery", amount: 90000, due: "on album", days: -40, status: "Due" },
  { id: "I-5", project: "RF-W44", what: "Album delivery", amount: 104000, due: "on album", days: -45, status: "Due" },
  { id: "I-6", project: "RF-P12", what: "Delivery", amount: 44000, due: "19 Dec", days: -1, status: "Due" },
  { id: "I-7", project: "RF-P13", what: "Delivery", amount: 32500, due: "8 Dec", days: 10, status: "Overdue" },
  { id: "I-8", project: "RF-W38", what: "Album delivery", amount: 82000, due: "28 Dec", days: -10, status: "Due" },
  { id: "I-9", project: "RF-W35", what: "Album delivery", amount: 112000, due: "20 Dec", days: -2, status: "Due" },
  { id: "I-10", project: "RF-W46", what: "Album delivery", amount: 144000, due: "on album", days: -60, status: "Due" },
];
// each project balance (pkg − paid) equals the sum of its open instalments

const team: TeamMember[] = [
  { name: "Devendra Singh Ranawat", role: "Owner, lead photographer", status: "Busy", load: 93, focus: "Prepping Simran & Kabir; backing up Devika cards tonight", tasks: [{ title: "Ranakpur recce call", due: "11:00" }, { title: "Approve Tanvi album v2", due: "4:00" }, { title: "Back up Devika cards", due: "tonight" }], week: [1, 1, 1, 1, 1, 1], since: "2011" },
  { name: "Arjun Purohit", role: "Second shooter", status: "In field", load: 78, focus: "Lens service at Jaipur, back tomorrow", tasks: [{ title: "Collect 70-200 from service", due: "today" }], week: [1, 1, 1, 0, 1, 1], since: "2016" },
  { name: "Kavya Joshi", role: "Candid & product", status: "On floor", load: 84, focus: "Marwar Silver SKUs due tomorrow", tasks: [{ title: "Export 220 SKUs, white bg", due: "6:00" }, { title: "Haldighati picks call", due: "12:30" }], week: [1, 1, 1, 1, 1, 1], since: "2018" },
  { name: "Farhan Sheikh", role: "Cinematographer", status: "Busy", load: 88, focus: "Ishita & Rohan teaser by 21 Dec", tasks: [{ title: "Teaser rough cut", due: "Fri" }, { title: "Cloud copy of video cards", due: "today" }], week: [1, 1, 1, 1, 1, 1], since: "2017" },
  { name: "Lokesh Meena", role: "Drone & assistant", status: "On floor", load: 62, focus: "Battery and card prep for Ranakpur", tasks: [{ title: "Charge 12 batteries", due: "20 Dec" }, { title: "Format freed cards", due: "today" }], week: [1, 1, 1, 1, 1, 0], since: "2020" },
  { name: "Neha Paliwal", role: "Editor, colour", status: "On floor", load: 91, focus: "Meher & Arjun colour, 1,640 selects", tasks: [{ title: "Colour pass day 1", due: "today" }, { title: "Skin retouch set", due: "Sat" }], week: [1, 1, 1, 1, 1, 1], since: "2019" },
  { name: "Ravi Suthar", role: "Album designer", status: "On floor", load: 70, focus: "Tanvi & Harsh v3, Riya album tracking", tasks: [{ title: "3 spreads for Tanvi", due: "3:00" }, { title: "Call Delhi lab on Riya", due: "11:30" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
];

const agents: WorkforceAgent[] = [
  { name: "Card Keeper", role: "Tracks every memory card until it has three copies", icon: HardDrive, status: "Needs you", runsToday: 7, hoursSaved: 2, accuracy: 99, last: "10 min ago", skills: ["Checksums", "NAS", "Cloud"], schedule: "Every hour while cards are in", inbox: [{ title: "Devika & Siddharth: 3 cards, 0 copies", detail: "3,880 files from 16 Dec are only on the cards. Back up before any card is formatted." }], log: ["CF-09 verified on cloud, card freed", "CF-04 and CF-05 waiting for cloud upload", "Blocked formatting of CF-07"] },
  { name: "Cull Assistant", role: "Drops blinks, blur and duplicates before the editor starts", icon: Aperture, status: "Running", runsToday: 2, hoursSaved: 9, accuracy: 92, last: "1 h ago", skills: ["Blink check", "Focus", "Burst groups"], schedule: "After backup is verified", log: ["Meher & Arjun: 9,800 → 1,640 selects", "Flagged 22 near-duplicates for Neha", "Ishita & Rohan queued after cloud copy"] },
  { name: "Picks Chaser", role: "Nudges clients to pick album photos and approve designs", icon: MessageCircle, status: "Running", runsToday: 5, hoursSaved: 3, accuracy: 90, last: "35 min ago", skills: ["WhatsApp", "Gallery links", "Reminders"], schedule: "Daily 11 AM", log: ["Aanya: 212 of 300 picked, nudge 3 sent", "Haldighati: no reply in 9 days, escalated", "Tanvi approved 37 of 40 spreads"] },
  { name: "Balance Collector", role: "Sends instalment reminders tied to milestones", icon: IndianRupee, status: "Idle", runsToday: 1, hoursSaved: 1.5, accuracy: 94, last: "9:00 AM", skills: ["UPI links", "Milestones", "Invoices"], schedule: "Daily 9 AM", log: ["Devika shoot-day ₹1.43 L overdue 2 days", "Simran shoot-day ₹3.6 L reminder for 21 Dec", "Haldighati delivery ₹32,500 overdue"] },
];

const integrations: Integration[] = [
  { name: "Synology NAS", category: "Backup", status: "Connected", detail: "Second copy of every card, checksummed.", synced: "4 min ago", records: "38.2 TB", mark: "N", color: "#334155" },
  { name: "Google Drive (2 TB)", category: "Backup", status: "Syncing", detail: "Third copy, off-site.", synced: "uploading", records: "1.4 TB this month", mark: "GD", color: "#0f9d58" },
  { name: "Client gallery", category: "Delivery", status: "Connected", detail: "Password galleries with favourites for album picks.", synced: "12 min ago", records: "41 galleries", mark: "G", color: "#ea580c" },
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Client groups, nudges and payment links.", synced: "just now", records: "860 chats", mark: "W", color: "#1f9d55" },
  { name: "Razorpay", category: "Payments", status: "Connected", detail: "Instalment links and UPI.", synced: "1 h ago", records: "₹26.3 L received", mark: "R", color: "#2563eb" },
  { name: "Album lab portal", category: "Printing", status: "Error", detail: "Login expired; Riya album status unknown.", synced: "3 days ago", records: "—", mark: "L", color: "#9333ea" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "photography-studio",
  company: "Roshni Frames",
  brand: "Roshni",
  city: "Udaipur",
  state: "RJ",
  icon: Camera,
  tagline: "Destination weddings and product shoots · 7 crew · 38 weddings this season",
  owner: { name: "Devendra Singh Ranawat", first: "Devendra", initials: "DR", role: "Owner, lead photographer" },
  theme: {
    variant: "atelier",
    paper: "#f7f5f2",
    panel: "#ffffff",
    sunk: "#efebe6",
    ink: "#141821",
    mute: "#6b6f78",
    line: "#e4dfd8",
    accent: "#c2410c",
    accentInk: "#ffffff",
    soft: "#fbeadf",
    ok: "#2f7d5b",
    warn: "#c27a12",
    late: "#c0392b",
    info: "#3a5f8f",
    heading: "display",
  },
  agenda: [
    { at: 9, title: "Card check", detail: "Devika cards: 0 copies", tone: "late", module: "cards" },
    { at: 11, title: "Ranakpur recce call", detail: "Simran & Kabir, shoot in 3 days", tone: "accent", module: "crew" },
    { at: 11.5, title: "Delhi lab call", detail: "Riya album, 12 days at the lab", tone: "warn", module: "flow" },
    { at: 12.5, title: "Haldighati picks call", detail: "Silent 9 days, ₹32,500 overdue", tone: "warn", module: "money" },
    { at: 16, title: "Approve Tanvi album v2", detail: "3 spreads to change", tone: "info", module: "flow" },
    { at: 18, title: "Marwar Silver export", detail: "220 SKUs due tomorrow", tone: "ok", module: "flow" },
  ],
  activity: [
    { time: "10:12 AM", text: "Card Keeper verified CF-09 on cloud; card freed for formatting", tone: "ok" },
    { time: "9:40 AM", text: "Tanvi approved 37 of 40 album spreads", tone: "info" },
    { time: "9:05 AM", text: "Balance Collector: Devika shoot-day balance 2 days overdue", tone: "warn" },
    { time: "8:30 AM", text: "Cull Assistant: Meher & Arjun cut to 1,640 selects", tone: "ok" },
    { time: "Yesterday", text: "Aanya picked 38 more album photos (212 of 300)", tone: "neutral" },
  ],
  asks: [
    { q: "Which projects will miss their promise?", a: "Three are tight:\n• Riya & Aakash album, promised 20 Dec, has been at the Delhi lab 12 days. The lab portal login has expired, so call them.\n• Haldighati Rose Products, final 60 due 20 Dec, but the client hasn't picked in 9 days.\n• Marwar Silver Crafts, 220 SKUs due tomorrow. Kavya is exporting today, so this one is fine.\n\nIshita & Rohan's teaser (21 Dec) is the next risk: video cards are not on the cloud yet, so the edit hasn't started.", sources: ["Shoot-to-album flow", "Lab portal"] },
    { q: "Is every card backed up?", a: "No. 7 cards are in the studio:\n• Devika & Siddharth (16 Dec): CF-07, CF-11 and SD-23, 3,880 files, 0 copies. This is the risk; do it tonight.\n• Ishita & Rohan video: CF-04 and CF-05 on SSD and NAS, cloud upload pending.\n• CF-09 and CF-02 have all three copies and can be formatted.\n\nLokesh needs freed cards for Ranakpur on 21 Dec.", sources: ["Card Keeper", "NAS"] },
    { q: "How much money is still to come in?", a: "₹12.47 L across 9 open projects. ₹1.75 L is overdue: Devika & Siddharth's shoot-day ₹1,42,500 (2 days) and Haldighati's ₹32,500 (10 days). The biggest coming in is Simran & Kabir's shoot-day ₹3.6 L on 21 Dec. Album-delivery balances (₹6.68 L) come in as albums go out, so moving Riya and Tanvi's albums brings ₹1.94 L this month.", sources: ["Razorpay", "Instalments"] },
    { q: "Is the crew free for Simran & Kabir?", a: "Yes. Devendra, Arjun, Kavya, Farhan and Lokesh are all clear from 21 to 23 Dec. Arjun is in Jaipur today collecting the 70-200 from service and back tomorrow. The only clash is Kavya's Marwar Silver export, and that finishes on the 19th.", sources: ["Crew calendar"] },
    { q: "Draft a nudge to Aanya for album picks", a: "Draft (not sent):\n\n“Hi Aanya! Your wedding gallery is looking lovely. You have picked 212 of 300 photos for the album. Could you finish the last 88 by Sunday? Then Ravi can start the design and the album reaches you by 15 Jan. Tap the heart on any photo in the gallery to add it. Team Roshni Frames”", sources: ["Client gallery"] },
  ],
  run: {
    label: "Runs every morning at 9 and after each shoot.",
    title: "Flow Watcher",
    steps: [
      { text: "Read 10 projects and where each sits in the flow", result: "2 in picks, 2 in album, 1 shot but not backed up" },
      { text: "Check every memory card for three copies", result: "3 cards with 0 copies, 2 waiting for cloud" },
      { text: "Compare promises with today", result: "Riya album and Haldighati finals due in 2 days" },
      { text: "Match instalments to milestones", result: "₹1.75 L overdue, ₹3.6 L due 21 Dec" },
      { text: "Draft client nudges and the lab call note", result: "3 drafts ready" },
    ],
    outcome: "Back up the Devika cards tonight before anything else. Call the Delhi lab about Riya's album, and send Haldighati and Aanya their nudges. Collecting the two overdue balances brings in ₹1.75 L.",
    actions: ["Start Devika backup", "Send 3 client nudges", "Remind 2 overdue balances"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

function balanceOf(p: Project) {
  return p.pkg - p.paid;
}

export default function PhotographyDesk() {
  const [projects, setProjects] = React.useState(seedProjects);
  const [cards, setCards] = React.useState(seedCards);
  const unsafe = cards.filter((c) => !c.copies.ssd || !c.copies.nas || !c.copies.cloud).length;

  const modules: DeskModule[] = [
    { id: "flow", label: "Shoot-to-album flow", count: projects.filter(late).length, title: "Shoot-to-album flow", blurb: "Every wedding and product shoot from booking to the album in the client's hands", icon: Images, notes: ["Each line is a project. The glowing station is where it is today; filled stations are done.", "A red promise means the date is two days away or less.", "Click a project to move it along, send the gallery or nudge the client."], render: () => <FlowModule projects={projects} setProjects={setProjects} /> },
    { id: "crew", label: "Crew calendar", title: "Crew calendar", blurb: "Who is shooting where for the next three weeks", icon: CalendarDays, render: () => <CrewModule /> },
    { id: "cards", label: "Card backups", count: unsafe, title: "Card backups", blurb: "No card is formatted until it lives in three places", icon: HardDrive, render: () => <CardsModule cards={cards} setCards={setCards} /> },
    { id: "money", label: "Payments", count: instalments.filter((i) => i.status === "Overdue").length, title: "Payments", blurb: "Packages, instalments by milestone and what is overdue", icon: IndianRupee, render: () => <MoneyModule projects={projects} /> },
    { id: "team", label: "Crew", title: "Crew", blurb: "Shooters, editor and album designer", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents guarding cards, culling and chasing picks", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "NAS, cloud, galleries, WhatsApp and the album lab", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- 01 Shoot-to-album flow ---------------- */

function FlowModule({ projects, setProjects }: { projects: Project[]; setProjects: React.Dispatch<React.SetStateAction<Project[]>> }) {
  const desk = useDesk();
  const [kind, setKind] = React.useState<"All" | Project["kind"]>("All");
  const [open, setOpen] = React.useState<string | null>(null);
  const editedToday = useDrift(312, 4, 2600);
  const shown = projects.filter((p) => kind === "All" || p.kind === kind);
  const project = projects.find((p) => p.id === open) ?? null;

  function advance(p: Project) {
    const i = STAGES.indexOf(p.stage);
    const next = STAGES[i + 1];
    if (!next) return;
    setProjects((cur) => cur.map((x) => (x.id === p.id ? { ...x, stage: next, daysIn: 0, promiseIn: next === "Delivered" ? 0 : x.promiseIn } : x)));
    toast.success(`${p.title}: ${next}`, { description: next === "Delivered" ? "Balance reminder goes with the delivery note." : "Next owner notified on WhatsApp." });
    desk.log(`${p.title} moved to ${next}`, next === "Delivered" ? "ok" : "info");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Projects in flow" value={projects.filter((p) => p.stage !== "Delivered").length} hint="7 weddings, 2 product" icon={Images} />
        <Stat label="Promises due in 2 days" value={projects.filter(late).length} icon={AlertTriangle} tone="late" />
        <Stat label="Waiting on clients" value={projects.filter((p) => p.stage === "Client picks").length} hint="album picks and finals" icon={MessageCircle} tone="warn" />
        <Stat label="Photos edited today" value={Math.round(editedToday).toLocaleString("en-IN")} hint="Neha, colour pass" icon={Aperture} tone="ok" trend={[40, 92, 150, 196, 240, 281, editedToday]} />
      </div>
      <Panel live title="Shoot-to-album flow" sub="Every project, station by station" action={<Segmented size="sm" options={["All", "Wedding", "Pre-wedding", "Product"] as const} value={kind} onChange={setKind} />}>
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <div className="min-w-[820px]">
            <div className="grid grid-cols-[210px_1fr_150px] items-end gap-4 pb-2">
              <span />
              <div className="grid grid-cols-8 text-center text-[10.5px] font-medium uppercase tracking-wide text-d-mute">
                {STAGES.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
              <span className="text-right text-[10.5px] font-medium uppercase tracking-wide text-d-mute">Promise</span>
            </div>
            <div className="space-y-1">
              {shown.map((p, row) => {
                const at = STAGES.indexOf(p.stage);
                const pct = (at / (STAGES.length - 1)) * 100;
                const red = late(p);
                return (
                  <button key={p.id} type="button" onClick={() => setOpen(p.id)} className="desk-rise grid w-full grid-cols-[210px_1fr_150px] items-center gap-4 rounded-[12px] px-2 py-2.5 text-left transition-colors hover:bg-d-sunk" style={{ animationDelay: `${row * 40}ms` }}>
                    <span className="min-w-0">
                      <span className="block truncate text-[13.5px] font-semibold">{p.title}</span>
                      <span className="block truncate text-[11.5px] text-d-mute">{p.kind} · {p.venue}</span>
                    </span>
                    <span className="relative block h-6">
                      <span className="absolute left-[6.25%] right-[6.25%] top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-d-sunk" />
                      <span className="desk-growx absolute left-[6.25%] top-1/2 h-[3px] -translate-y-1/2 rounded-full" style={{ width: `calc(${pct}% * 0.875)`, background: red ? "var(--d-late)" : "var(--d-accent)" }} />
                      <span className="absolute inset-0 grid grid-cols-8">
                        {STAGES.map((s, i) => (
                          <span key={s} className="flex items-center justify-center">
                            <span
                              className={`rounded-full border-2 ${i === at && p.stage !== "Delivered" ? "desk-ping h-4 w-4" : "h-3 w-3"}`}
                              style={{
                                borderColor: i <= at ? (red && i === at ? "var(--d-late)" : "var(--d-accent)") : "var(--d-line)",
                                background: i < at || p.stage === "Delivered" ? "var(--d-accent)" : i === at ? "var(--d-panel)" : "var(--d-panel)",
                              }}
                            />
                          </span>
                        ))}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className="block text-[12px]" style={{ color: red ? "var(--d-late)" : undefined }}>{p.promise}</span>
                      <span className="block text-[11px] text-d-mute">{p.stage === "Booked" ? "not shot yet" : p.stage === "Delivered" ? "done" : `${p.daysIn}d at this station`}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Days from shoot to album" sub="Weddings delivered, last 6 months">
          <Bars height={180} format={(v) => `${v}d`} data={[{ label: "Jul", value: 52 }, { label: "Aug", value: 49 }, { label: "Sep", value: 47 }, { label: "Oct", value: 44, tone: "ok" }, { label: "Nov", value: 51, tone: "warn" }, { label: "Dec", value: 58, tone: "late", note: "season peak" }]} />
        </Panel>
        <Panel title="Where the work sits" sub="Projects by station">
          <Donut center={String(projects.filter((p) => p.stage !== "Delivered").length)} sub="open" segments={[{ label: "Shot & backup", value: projects.filter((p) => p.stage === "Shot" || p.stage === "Backed up").length, tone: "late" }, { label: "Cull & edit", value: projects.filter((p) => p.stage === "Culled" || p.stage === "Edited").length, tone: "accent" }, { label: "Client picks", value: projects.filter((p) => p.stage === "Client picks").length, tone: "warn" }, { label: "Album", value: projects.filter((p) => p.stage === "Album").length, tone: "info" }, { label: "Booked", value: projects.filter((p) => p.stage === "Booked").length, tone: "neutral" }]} />
        </Panel>
      </div>
      <ProjectSheet project={project} onClose={() => setOpen(null)} onAdvance={advance} />
    </div>
  );
}

function ProjectSheet({ project: p, onClose, onAdvance }: { project: Project | null; onClose: () => void; onAdvance: (p: Project) => void }) {
  const desk = useDesk();
  const next = p ? STAGES[STAGES.indexOf(p.stage) + 1] : undefined;
  return (
    <Sheet
      open={!!p}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={p ? `${p.id} · ${p.kind} · shot ${p.shot}` : ""}
      title={p?.title ?? ""}
      sub={p ? `${p.venue} · lead ${p.lead} · ${p.client}` : ""}
      footer={
        <>
          <Btn icon={Send} onClick={() => { toast.success("Gallery link sent", { description: `Password gallery to ${p?.phone}` }); desk.log(`Gallery link sent for ${p?.title}`); }}>
            Send gallery
          </Btn>
          <Btn variant="solid" icon={SkipForward} disabled={!next} onClick={() => p && onAdvance(p)}>
            {next ? `Move to ${next}` : "Delivered"}
          </Btn>
        </>
      }
    >
      {p && (
        <div className="space-y-5">
          <KV
            items={[
              { k: "Station", v: p.stage },
              { k: "Promise", v: <span style={{ color: late(p) ? "var(--d-late)" : undefined }}>{p.promise}</span> },
              { k: "Raw frames", v: p.raw.toLocaleString("en-IN") },
              { k: "Edited", v: p.edited.toLocaleString("en-IN") },
              { k: "Package", v: inr(p.pkg) },
              { k: "Balance", v: inr(balanceOf(p)) },
            ]}
          />
          <div>
            <p className="mb-1 text-[12px] text-d-mute">Paid so far</p>
            <Meter value={p.paid} max={p.pkg} tone={p.paid >= p.pkg ? "ok" : "accent"} />
          </div>
          <p className="rounded-[12px] bg-d-sunk p-3 text-[13px] leading-relaxed">{p.note}</p>
          <div>
            <p className="mb-2 text-[12px] font-medium text-d-mute">Crew</p>
            <div className="flex flex-wrap gap-1.5">
              {[p.lead, ...p.crew].map((c) => (
                <Pill key={c} tone={c === p.lead ? "accent" : "neutral"}>{c}</Pill>
              ))}
            </div>
          </div>
          <Btn size="sm" variant="soft" icon={MessageCircle} onClick={() => { toast.success("Nudge sent on WhatsApp", { description: p.client }); desk.log(`Nudge sent to ${p.client}`); }}>
            Nudge client
          </Btn>
        </div>
      )}
    </Sheet>
  );
}

/* ---------------- 02 Crew calendar ---------------- */

// day 0 = 15 Dec, today = day 3
const crewRows: GanttRow[] = [
  { id: "dev", title: "Devendra", sub: "Lead", bars: [{ from: 1, to: 2, label: "Devika", tone: "neutral" }, { from: 6, to: 9, label: "Simran & Kabir", tone: "accent" }, { from: 12, to: 14, label: "Gupta, Nathdwara", tone: "accent" }, { from: 17, to: 19, label: "Pooja & Neil", tone: "info", dashed: true }] },
  { id: "arj", title: "Arjun", sub: "Second shooter", bars: [{ from: 1, to: 2, label: "Devika", tone: "neutral" }, { from: 3, to: 4, label: "Jaipur service", tone: "warn" }, { from: 6, to: 9, label: "Simran & Kabir", tone: "accent" }, { from: 12, to: 14, label: "Gupta", tone: "accent" }] },
  { id: "kav", title: "Kavya", sub: "Candid & product", bars: [{ from: 3, to: 5, label: "Marwar export", tone: "warn" }, { from: 6, to: 9, label: "Simran & Kabir", tone: "accent" }, { from: 10, to: 11, label: "Sukhadia catalogue", tone: "info" }] },
  { id: "far", title: "Farhan", sub: "Cinema", bars: [{ from: 3, to: 6, label: "Ishita teaser edit", tone: "warn" }, { from: 6, to: 9, label: "Simran & Kabir", tone: "accent" }, { from: 12, to: 14, label: "Gupta", tone: "accent" }] },
  { id: "lok", title: "Lokesh", sub: "Drone & assist", bars: [{ from: 1, to: 2, label: "Devika", tone: "neutral" }, { from: 6, to: 9, label: "Simran & Kabir", tone: "accent" }, { from: 10, to: 11, label: "Sukhadia", tone: "info" }, { from: 12, to: 14, label: "Gupta", tone: "accent" }] },
];

function CrewModule() {
  const desk = useDesk();
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Shoot days booked, Dec" value="19" delta="+4" hint="vs Dec last year" icon={CalendarDays} />
        <Stat label="Next shoot" value="21 Dec" hint="Ranakpur, 5 crew" icon={Camera} tone="accent" />
        <Stat label="Freelancers needed" value="1" hint="Pooja & Neil, 1 Jan" icon={Users} tone="warn" />
        <Stat label="Enquiries this week" value="14" hint="6 for Feb muhurats" icon={MessageCircle} tone="ok" />
      </div>
      <Panel title="Next three weeks" sub="Bars are shoot and edit days. Dashed means tentative.">
        <Gantt
          rows={crewRows}
          days={21}
          labelWidth={170}
          ticks={[0, 3, 6, 9, 12, 15, 18].map((d) => ({ at: d, label: `${((15 + d - 1) % 31) + 1} ${15 + d > 31 ? "Jan" : "Dec"}` }))}
          today={{ at: 3.5, label: "Today" }}
          markers={[{ at: 17, label: "New Year muhurat", tone: "info" }]}
          onRow={(r) => toast(`${r.title}'s calendar`, { description: (r.bars ?? []).map((b) => b.label).join(" · ") })}
        />
      </Panel>
      <Panel title="Tentative: Pooja & Neil, 1–3 Jan" sub="Needs a second cinematographer; Farhan is the only one on staff" action={<Btn size="sm" variant="solid" onClick={() => { toast.success("Freelancer request sent", { description: "Imran Qureshi, Jodhpur · ₹14,000 a day" }); desk.log("Asked freelancer Imran Qureshi for 1–3 Jan"); }}>Book freelancer</Btn>}>
        <p className="text-[13.5px] leading-relaxed">₹6.2 L package, token not paid yet. Confirming the freelancer before the token is a risk of ₹42,000 if they cancel.</p>
      </Panel>
    </div>
  );
}

/* ---------------- 03 Card backups ---------------- */

function CardsModule({ cards, setCards }: { cards: Card[]; setCards: React.Dispatch<React.SetStateAction<Card[]>> }) {
  const desk = useDesk();
  const safe = (c: Card) => c.copies.ssd && c.copies.nas && c.copies.cloud;
  const copyNext = (c: Card) => {
    const key = !c.copies.ssd ? "ssd" : !c.copies.nas ? "nas" : !c.copies.cloud ? "cloud" : null;
    if (!key) return;
    setCards((cur) => cur.map((x) => (x.id === c.id ? { ...x, copies: { ...x.copies, [key]: true } } : x)));
    toast.success(`${c.id} copied to ${key === "ssd" ? "shoot SSD" : key === "nas" ? "NAS" : "cloud"}`, { description: `${c.files.toLocaleString("en-IN")} files, checksums match` });
    desk.log(`${c.id} copy to ${key.toUpperCase()} verified`, "ok");
  };
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Cards in studio" value={cards.length} icon={HardDrive} />
        <Stat label="Not fully backed up" value={cards.filter((c) => !safe(c)).length} icon={AlertTriangle} tone="late" />
        <Stat label="Files at risk" value={cards.filter((c) => !c.copies.ssd).reduce((a, c) => a + c.files, 0).toLocaleString("en-IN")} hint="only on the card" icon={Camera} tone="late" />
        <Stat label="Free to format" value={cards.filter(safe).length} icon={Check} tone="ok" />
      </div>
      <Panel title="Every card, three copies" sub="Shoot SSD, studio NAS, cloud. Format only when all three are green.">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((c) => (
            <article key={c.id} className="desk-card desk-rise p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[15px] font-semibold">{c.id}</p>
                  <p className="text-[12px] text-d-mute">{seedProjects.find((p) => p.id === c.project)?.title} · {c.shooter}</p>
                </div>
                <Pill tone={safe(c) ? "ok" : c.copies.ssd ? "warn" : "late"}>{safe(c) ? "Safe" : c.copies.ssd ? "Partial" : "Card only"}</Pill>
              </div>
              <div className="mt-3 flex gap-1.5">
                {(["ssd", "nas", "cloud"] as const).map((k) => (
                  <span key={k} className="flex flex-1 items-center justify-center gap-1 rounded-[8px] py-1.5 text-[11px] font-medium" style={{ background: c.copies[k] ? "color-mix(in oklab, var(--d-ok) 14%, transparent)" : "var(--d-sunk)", color: c.copies[k] ? "var(--d-ok)" : "var(--d-mute)" }}>
                    {k === "cloud" ? <CloudUpload className="h-3 w-3" /> : <HardDrive className="h-3 w-3" />}
                    {k.toUpperCase()}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-[12px] text-d-mute">{c.size} · {c.files.toLocaleString("en-IN")} files</p>
              <div className="mt-3">
                {safe(c) ? (
                  <Btn size="sm" variant="ghost" onClick={() => { setCards((cur) => cur.filter((x) => x.id !== c.id)); toast.success(`${c.id} formatted`, { description: "Back in Lokesh's kit for Ranakpur" }); desk.log(`${c.id} formatted and returned to kit`); }}>
                    Format and return to kit
                  </Btn>
                ) : (
                  <Btn size="sm" variant="soft" onClick={() => copyNext(c)}>
                    Copy to {!c.copies.ssd ? "SSD" : !c.copies.nas ? "NAS" : "cloud"}
                  </Btn>
                )}
              </div>
            </article>
          ))}
        </div>
      </Panel>
    </div>
  );
}

/* ---------------- 04 Payments ---------------- */

function MoneyModule({ projects }: { projects: Project[] }) {
  const desk = useDesk();
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  const name = (id: string) => projects.find((p) => p.id === id)?.title ?? id;
  const booked = projects.reduce((a, p) => a + p.pkg, 0);
  const received = projects.reduce((a, p) => a + p.paid, 0);
  const overdue = instalments.filter((i) => i.status === "Overdue");
  const tone: Record<Instalment["status"], Tone> = { Due: "info", Overdue: "late", Paid: "ok" };
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Booked, open projects" value={inr(booked, { compact: true })} icon={IndianRupee} />
        <Stat label="Received" value={inr(received, { compact: true })} hint={`${Math.round((received / booked) * 100)}%`} icon={Check} tone="ok" />
        <Stat label="To collect" value={inr(booked - received, { compact: true })} icon={IndianRupee} tone="warn" />
        <Stat label="Overdue" value={inr(overdue.reduce((a, i) => a + i.amount, 0), { compact: true })} hint={`${overdue.length} instalments`} icon={AlertTriangle} tone="late" />
      </div>
      <Panel title="Collected vs to collect" sub="Across open projects">
        <AgingBar buckets={[{ label: "Received", value: received, tone: "ok" }, { label: "Due on milestones", value: booked - received - overdue.reduce((a, i) => a + i.amount, 0), tone: "info" }, { label: "Overdue", value: overdue.reduce((a, i) => a + i.amount, 0), tone: "late" }]} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <Panel title="Instalments" sub="Each is tied to a milestone: token, shoot day, delivery">
        <DataTable
          rows={instalments}
          rowKey={(i) => i.id}
          search={(i) => `${name(i.project)} ${i.what}`}
          searchPlaceholder="Search project"
          filter={{ get: (i) => i.status, options: ["Due", "Overdue"] }}
          bulk={[{ label: "Send payment links", run: (k) => { setSent((s) => new Set([...s, ...k])); toast.success(`${k.length} Razorpay links sent`); desk.log(`${k.length} payment links sent`); } }]}
          columns={[
            { key: "p", label: "Project", render: (i) => <span className="font-medium">{name(i.project)}</span>, sort: (i) => name(i.project) },
            { key: "w", label: "Milestone", render: (i) => i.what },
            { key: "a", label: "Amount", align: "right", render: (i) => <span className="tnum font-mono">{inr(i.amount)}</span>, sort: (i) => i.amount },
            { key: "d", label: "Due", render: (i) => <span className="font-mono text-[12px]">{i.due}</span>, wide: true },
            { key: "s", label: "Status", render: (i) => (sent.has(i.id) ? <Pill tone="info">Link sent</Pill> : <Pill tone={tone[i.status]}>{i.status === "Overdue" ? `${i.days}d overdue` : i.status}</Pill>) },
            {
              key: "x",
              label: "",
              align: "right",
              render: (i) => (
                <Btn size="sm" variant="ghost" icon={Send} onClick={(e) => { e.stopPropagation(); setSent((s) => new Set(s).add(i.id)); toast.success("Payment link sent", { description: `${name(i.project)} · ${inr(i.amount)}` }); desk.log(`Payment link sent: ${name(i.project)} ${inr(i.amount)}`); }}>
                  Link
                </Btn>
              ),
            },
          ]}
        />
      </Panel>
      <Panel title="Season bookings" sub="Packages signed by month, ₹ lakh">
        <Bars height={170} format={(v) => `₹${v}L`} data={[{ label: "Jul", value: 9.4 }, { label: "Aug", value: 14.1 }, { label: "Sep", value: 21.6 }, { label: "Oct", value: 18.2 }, { label: "Nov", value: 26.8, tone: "ok" }, { label: "Dec", value: 12.4, tone: "info", note: "so far" }]} />
      </Panel>
      <div className="flex justify-end">
        <Btn variant="soft" icon={BookImage} onClick={() => { toast.success("Season statement ready", { description: "PDF for the CA, all packages and GST" }); desk.log("Season statement exported for the CA"); }}>
          Export for CA
        </Btn>
      </div>
    </div>
  );
}
