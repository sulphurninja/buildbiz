"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  BookOpenCheck,
  Bot,
  CalendarClock,
  ClipboardCheck,
  GraduationCap,
  IndianRupee,
  MessageCircle,
  Phone,
  Plug,
  School,
  Send,
  TrendingDown,
  UserCheck,
  Users,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { Bars, HBars, Sparkline } from "../charts";
import { AgingBar, ApprovalQueue, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Vidyapeeth Classes, Kota. Fictional JEE/NEET institute.
   Main building, today. Instalment 2 of the session fell due on 10 Dec.
   ============================================================ */

const NOW = 11.33; // 11:20 AM
const START = 7;
const END = 20;

type Course = "JEE" | "NEET" | "Foundation";
type Batch = { id: string; name: string; course: Course; students: number; attendance: number; test: number; outOf: number; pending: number; defaulters: number; mentor: string };
const batches: Batch[] = [
  { id: "B1", name: "JEE Pinnacle 12A", course: "JEE", students: 168, attendance: 94, test: 186, outOf: 300, pending: 620000, defaulters: 14, mentor: "A.K. Verma" },
  { id: "B2", name: "JEE Pinnacle 12B", course: "JEE", students: 172, attendance: 91, test: 171, outOf: 300, pending: 780000, defaulters: 19, mentor: "Saurabh Gupta" },
  { id: "B3", name: "JEE Lakshya Dropper", course: "JEE", students: 180, attendance: 88, test: 204, outOf: 300, pending: 940000, defaulters: 22, mentor: "N.K. Jain" },
  { id: "B4", name: "NEET Shikhar 12N", course: "NEET", students: 176, attendance: 93, test: 512, outOf: 720, pending: 510000, defaulters: 12, mentor: "Dr. Sunita Goyal" },
  { id: "B5", name: "NEET Aarohan Dropper", course: "NEET", students: 180, attendance: 90, test: 548, outOf: 720, pending: 860000, defaulters: 21, mentor: "Dr. Sunita Goyal" },
  { id: "B6", name: "NEET Shikhar 11N", course: "NEET", students: 150, attendance: 95, test: 468, outOf: 720, pending: 430000, defaulters: 10, mentor: "Dr. Ravi Meena" },
  { id: "B7", name: "JEE Udaan 11A", course: "JEE", students: 160, attendance: 92, test: 158, outOf: 300, pending: 390000, defaulters: 9, mentor: "Deepak Choudhary" },
  { id: "B8", name: "Nurture Class 10", course: "Foundation", students: 90, attendance: 96, test: 71, outOf: 100, pending: 160000, defaulters: 6, mentor: "Saurabh Gupta" },
];
// 8 batches in the main building · 1,276 students · ₹46.9 L pending from 113 students

type Lecture = { id: string; room: string; from: number; to: number; batch: string; subject: string; faculty: string; sub?: boolean };
const ROOMS = ["Hall A · 200", "Hall B · 200", "Room 3 · 180", "Room 4 · 160", "Doubt room"];
const seedLectures: Lecture[] = [
  { id: "L1", room: ROOMS[0], from: 7, to: 8.5, batch: "B3", subject: "Physics", faculty: "N.K. Jain" },
  { id: "L2", room: ROOMS[0], from: 8.75, to: 10.25, batch: "B3", subject: "Chemistry", faculty: "Preeti Sharma" },
  { id: "L3", room: ROOMS[0], from: 10.5, to: 12, batch: "B3", subject: "Maths", faculty: "A.K. Verma" },
  { id: "L4", room: ROOMS[0], from: 14, to: 15.5, batch: "B1", subject: "Physics", faculty: "N.K. Jain" },
  { id: "L5", room: ROOMS[0], from: 15.75, to: 17.25, batch: "B1", subject: "Maths", faculty: "A.K. Verma" },
  { id: "L6", room: ROOMS[0], from: 17.5, to: 19, batch: "B1", subject: "Chemistry", faculty: "Preeti Sharma" },
  { id: "L7", room: ROOMS[1], from: 7, to: 8.5, batch: "B5", subject: "Biology", faculty: "Dr. Sunita Goyal" },
  { id: "L8", room: ROOMS[1], from: 8.75, to: 10.25, batch: "B5", subject: "Chemistry", faculty: "Mohd. Arif" },
  { id: "L9", room: ROOMS[1], from: 10.5, to: 12, batch: "B5", subject: "Physics", faculty: "N.K. Jain" },
  { id: "L10", room: ROOMS[1], from: 14, to: 15.5, batch: "B4", subject: "Biology", faculty: "Dr. Sunita Goyal" },
  { id: "L11", room: ROOMS[1], from: 15.75, to: 17.25, batch: "B4", subject: "Physics", faculty: "Vikas Rathore", sub: true },
  { id: "L12", room: ROOMS[1], from: 17.5, to: 19, batch: "B4", subject: "Chemistry", faculty: "Mohd. Arif" },
  { id: "L13", room: ROOMS[2], from: 8, to: 9.5, batch: "B2", subject: "Maths", faculty: "Saurabh Gupta" },
  { id: "L14", room: ROOMS[2], from: 9.75, to: 11.25, batch: "B2", subject: "Physics", faculty: "Deepak Choudhary" },
  { id: "L15", room: ROOMS[2], from: 11.5, to: 13, batch: "B2", subject: "Chemistry", faculty: "Mohd. Arif" },
  { id: "L16", room: ROOMS[2], from: 15, to: 16.5, batch: "B7", subject: "Maths", faculty: "Saurabh Gupta" },
  { id: "L17", room: ROOMS[2], from: 16.75, to: 18.25, batch: "B7", subject: "Physics", faculty: "Vikas Rathore", sub: true },
  { id: "L18", room: ROOMS[3], from: 9, to: 10.5, batch: "B6", subject: "Biology", faculty: "Dr. Ravi Meena" },
  { id: "L19", room: ROOMS[3], from: 10.75, to: 12.25, batch: "B6", subject: "Chemistry", faculty: "Preeti Sharma" },
  { id: "L20", room: ROOMS[3], from: 13, to: 14.5, batch: "B6", subject: "Physics", faculty: "Deepak Choudhary" },
  { id: "L21", room: ROOMS[3], from: 16, to: 17.5, batch: "B8", subject: "Science", faculty: "Dr. Ravi Meena" },
  { id: "L22", room: ROOMS[3], from: 17.75, to: 19.25, batch: "B8", subject: "Maths", faculty: "Saurabh Gupta" },
  { id: "L23", room: ROOMS[4], from: 12.5, to: 14, batch: "B1", subject: "JEE doubts", faculty: "A.K. Verma" },
  { id: "L24", room: ROOMS[4], from: 18, to: 20, batch: "B5", subject: "NEET doubts", faculty: "Dr. Sunita Goyal" },
];
// Vikas Rathore is on leave: 2 physics lectures need a substitute (Deepak free 3:45, N.K. Jain free 4:45)

const subjectTone: Record<string, Tone> = { Physics: "accent", Chemistry: "warn", Maths: "info", Biology: "ok", Science: "ok", "JEE doubts": "neutral", "NEET doubts": "neutral" };

function busy(faculty: string, from: number, to: number, list: Lecture[]) {
  return list.some((l) => l.faculty === faculty && l.from < to && l.to > from);
}

type Student = { roll: string; name: string; batch: string; parent: string; phone: string; scores: number[]; attendance: number; due: number; dueDays: number; city: string };
const students: Student[] = [
  { roll: "VP25-1184", name: "Aryan Mishra", batch: "B3", parent: "Sanjay Mishra", phone: "94150 22871", scores: [212, 198, 176, 151], attendance: 71, due: 48000, dueDays: 8, city: "Gorakhpur" },
  { roll: "VP25-0932", name: "Khushi Agarwal", batch: "B5", parent: "Ritu Agarwal", phone: "98290 41102", scores: [588, 602, 611, 624], attendance: 97, due: 0, dueDays: 0, city: "Jaipur" },
  { roll: "VP25-1407", name: "Harsh Vardhan Singh", batch: "B2", parent: "Rajendra Singh", phone: "94142 70329", scores: [188, 172, 166, 149], attendance: 76, due: 41000, dueDays: 8, city: "Bikaner" },
  { roll: "VP25-0718", name: "Sneha Kumari", batch: "B5", parent: "Ajay Prasad", phone: "93341 18820", scores: [520, 498, 472, 455], attendance: 82, due: 46000, dueDays: 8, city: "Patna" },
  { roll: "VP25-1290", name: "Ritik Yadav", batch: "B3", parent: "Ramesh Yadav", phone: "98390 51466", scores: [242, 251, 239, 258], attendance: 95, due: 0, dueDays: 0, city: "Varanasi" },
  { roll: "VP25-1552", name: "Ananya Jain", batch: "B1", parent: "Manoj Jain", phone: "98280 16654", scores: [201, 214, 222, 231], attendance: 96, due: 0, dueDays: 0, city: "Kota" },
  { roll: "VP25-1631", name: "Mohit Choudhary", batch: "B7", parent: "Sukhram Choudhary", phone: "99500 32710", scores: [142, 131, 118, 104], attendance: 68, due: 39000, dueDays: 8, city: "Sikar" },
  { roll: "VP25-0844", name: "Priyanshi Tiwari", batch: "B4", parent: "Alok Tiwari", phone: "94251 60092", scores: [498, 506, 521, 530], attendance: 94, due: 23000, dueDays: 8, city: "Jabalpur" },
  { roll: "VP25-1179", name: "Aditya Raj", batch: "B3", parent: "Pankaj Kumar", phone: "70040 81256", scores: [196, 188, 190, 184], attendance: 84, due: 48000, dueDays: 38, city: "Ranchi" },
  { roll: "VP25-0990", name: "Tanya Saxena", batch: "B6", parent: "Vivek Saxena", phone: "98370 44518", scores: [440, 452, 461, 470], attendance: 93, due: 0, dueDays: 0, city: "Bareilly" },
];
// 4 students with falling scores and attendance under 80%: Aryan, Harsh, Mohit, Sneha (82%)

const team: TeamMember[] = [
  { name: "Mahendra Pratap Sharma", role: "Director", status: "Busy", load: 90, focus: "Instalment 2 follow-up and the dropper batch results", tasks: [{ title: "Parent meet, Lakshya dropper", due: "5:00" }, { title: "Approve 2 physics substitutes", due: "1:00" }, { title: "Hostel tie-up review", due: "Fri" }], week: [1, 1, 1, 1, 1, 1], since: "2006" },
  { name: "N.K. Jain", role: "HOD Physics", status: "On floor", load: 92, focus: "Lakshya and Aarohan physics; free at 4:45", tasks: [{ title: "DPP 14 for droppers", due: "tonight" }], week: [1, 1, 1, 1, 1, 1], since: "2008" },
  { name: "Dr. Sunita Goyal", role: "HOD Biology", status: "On floor", load: 88, focus: "NEET part test on Sunday", tasks: [{ title: "Paper set for Sunday", due: "Thu" }, { title: "NEET doubt counter", due: "6:00" }], week: [1, 1, 1, 1, 1, 1], since: "2011" },
  { name: "A.K. Verma", role: "HOD Maths", status: "On floor", load: 84, focus: "JEE doubt counter after lunch", tasks: [{ title: "Rank list check", due: "3:00", done: true }], week: [1, 1, 1, 1, 0, 1], since: "2010" },
  { name: "Vikas Rathore", role: "Physics faculty", status: "On leave", load: 0, focus: "Family function in Alwar, back Monday", tasks: [], week: [1, 1, 1, 0, 0, 0], since: "2019" },
  { name: "Neelam Bhatia", role: "Accounts & fees", status: "Busy", load: 86, focus: "113 instalments overdue in the main building", tasks: [{ title: "Loan partner files for 6 families", due: "today" }, { title: "Receipts for Tuesday's UPI", due: "2:00", done: true }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
  { name: "Rohit Khandelwal", role: "Student counsellor", status: "On floor", load: 72, focus: "4 students with falling scores and attendance", tasks: [{ title: "Call Aryan Mishra's father", due: "12:30" }, { title: "Hostel warden visit", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2020" },
];

const agents: WorkforceAgent[] = [
  { name: "Timetable Keeper", role: "Finds clashes and free faculty when someone is absent", icon: CalendarClock, status: "Needs you", runsToday: 6, hoursSaved: 2.5, accuracy: 96, last: "12 min ago", skills: ["Rooms", "Faculty load", "Substitutes"], schedule: "6 AM daily and on every leave", inbox: [{ title: "2 physics lectures without a teacher", detail: "Deepak Choudhary is free 3:45–5:15 and N.K. Jain 4:45–6:15. Both have taught these batches before." }], log: ["Vikas Rathore's leave applied, 2 lectures uncovered", "Moved B2 chemistry to Room 3 at 11:30", "No room clashes today"] },
  { name: "Fee Chaser", role: "Sends polite instalment reminders to parents on WhatsApp", icon: IndianRupee, status: "Running", runsToday: 3, hoursSaved: 5, accuracy: 93, last: "9:30 AM", skills: ["Instalments", "UPI links", "Loan partner"], schedule: "Daily 9:30 AM", log: ["Reminders to 61 parents, 18 paid since", "6 families asked for the education loan option", "Escalated 9 over 30 days to Neelam"] },
  { name: "Score Watcher", role: "Spots students whose scores and attendance slide together", icon: TrendingDown, status: "Needs you", runsToday: 1, hoursSaved: 3, accuracy: 91, last: "8:00 AM", skills: ["Test series", "Attendance", "Counsellor"], schedule: "After every test", inbox: [{ title: "4 students sliding 3 tests in a row", detail: "Aryan, Harsh, Mohit and Sneha. Counsellor calls suggested before Sunday's test." }], log: ["Sunday test analysed: 1,276 students", "Rank list sent to parents", "Flagged 4 students for counselling"] },
  { name: "Parent Desk", role: "Answers parent questions on attendance, tests and fees", icon: MessageCircle, status: "Running", runsToday: 38, hoursSaved: 4.5, accuracy: 89, last: "just now", skills: ["WhatsApp", "Attendance", "Report card"], schedule: "Always on", log: ["Sent 1,276 attendance messages at 8 AM", "Answered 22 'when is the next test' questions", "Shared 14 report cards"] },
];

const integrations: Integration[] = [
  { name: "RFID attendance", category: "Attendance", status: "Connected", detail: "Card taps at the gate and every hall.", synced: "live", records: "1,212 taps today", mark: "ID", color: "#1e40af" },
  { name: "WhatsApp Business", category: "Parents", status: "Connected", detail: "Attendance, results and fee reminders.", synced: "just now", records: "9,400 chats", mark: "W", color: "#1f9d55" },
  { name: "Test platform (OMR + online)", category: "Tests", status: "Connected", detail: "Sunday test scores and ranks.", synced: "Sun 9 PM", records: "38 tests", mark: "T", color: "#f97316" },
  { name: "Razorpay", category: "Fees", status: "Connected", detail: "Instalment links and UPI.", synced: "4 min ago", records: "₹6.1 Cr this session", mark: "R", color: "#2563eb" },
  { name: "Education loan partner", category: "Fees", status: "Syncing", detail: "No-cost EMI files for parents.", synced: "1 h ago", records: "42 files", mark: "EL", color: "#0e7490" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "Fee receipts and GST.", synced: "20 min ago", records: "14,800 vouchers", mark: "TP", color: "#1c4f9c" },
];

/* ============================================================
   Config
   ============================================================ */

const config: DeskConfig = {
  slug: "coaching-school",
  company: "Vidyapeeth Classes",
  brand: "Vidyapeeth",
  city: "Kota",
  state: "RJ",
  icon: School,
  tagline: "JEE and NEET coaching · 2,340 students · 38 batches · 46 faculty",
  owner: { name: "Mahendra Pratap Sharma", first: "Mahendra", initials: "MS", role: "Director" },
  theme: {
    variant: "atelier",
    paper: "#f5f7fc",
    panel: "#ffffff",
    sunk: "#eaeef8",
    ink: "#14204a",
    mute: "#5f6a8a",
    line: "#dde3f0",
    accent: "#1e40af",
    accentInk: "#ffffff",
    soft: "#e6ecfa",
    ok: "#1f8a5b",
    warn: "#d0661a",
    late: "#c2362b",
    info: "#0e7490",
    heading: "display",
  },
  agenda: [
    { at: 7, title: "Morning lectures", detail: "Droppers in Hall A and B", tone: "neutral", module: "timetable" },
    { at: 9.5, title: "Fee reminders out", detail: "61 parents, ₹46.9 L pending", tone: "warn", module: "fees" },
    { at: 12.5, title: "Counsellor calls", detail: "4 students sliding", count: 4, tone: "late", module: "tests" },
    { at: 13, title: "Approve substitutes", detail: "2 physics lectures, Vikas on leave", count: 2, tone: "accent", module: "timetable" },
    { at: 17, title: "Parent meet, Lakshya dropper", detail: "180 students, 22 fee defaulters", tone: "info", module: "fees" },
    { at: 18, title: "NEET doubt counter", detail: "Dr. Goyal, doubt room", tone: "ok", module: "timetable" },
  ],
  activity: [
    { time: "11:05 AM", text: "18 parents paid instalment 2 since this morning's reminder", tone: "ok" },
    { time: "10:40 AM", text: "Timetable Keeper: 2 physics lectures need a substitute", tone: "warn" },
    { time: "9:30 AM", text: "Fee Chaser sent reminders to 61 parents", tone: "info" },
    { time: "8:02 AM", text: "Attendance messages sent to 1,276 parents", tone: "neutral" },
    { time: "Sunday", text: "Part test analysed; 4 students flagged for counselling", tone: "late" },
  ],
  asks: [
    { q: "Who will take Vikas sir's classes today?", a: "Two physics lectures are uncovered:\n• NEET Shikhar 12N, Hall B, 3:45 to 5:15. Deepak Choudhary is free then and taught this batch in October.\n• JEE Udaan 11A, Room 3, 4:45 to 6:15. N.K. Jain finishes at 3:30 and is free.\n\nApprove both in the timetable and the batches get a WhatsApp note. Vikas is back on Monday.", sources: ["Timetable", "Leave register"] },
    { q: "How much fee is pending?", a: "₹46.9 L of instalment 2 is pending from 113 students in the main-building batches. It fell due on 10 Dec. The biggest gaps are JEE Lakshya Dropper (₹9.4 L, 22 students) and NEET Aarohan Dropper (₹8.6 L, 21). 18 parents have paid since this morning's reminder. 6 families asked about the education-loan EMI.", sources: ["Fee register", "Razorpay"] },
    { q: "Which students are slipping?", a: "4 students have fallen three tests in a row:\n• Aryan Mishra (Lakshya Dropper): 212 → 151, attendance 71%\n• Harsh Vardhan Singh (Pinnacle 12B): 188 → 149, attendance 76%\n• Mohit Choudhary (Udaan 11A): 142 → 104, attendance 68%\n• Sneha Kumari (Aarohan Dropper): 520 → 455, attendance 82%\n\nAll four also have instalment 2 pending. Rohit should call the parents before Sunday's test, about the studies first, not the fee.", sources: ["Test series", "RFID attendance"] },
    { q: "Which batch is doing best?", a: "By average score against the paper: NEET Aarohan Dropper (548 of 720, 76%) and Nurture Class 10 (71%). Among JEE batches, Lakshya Dropper leads at 204 of 300 (68%). Pinnacle 12B is lowest at 171 (57%) and has the third-biggest fee gap (₹7.8 L).", sources: ["Sunday part test"] },
    { q: "Draft a note to Aryan Mishra's father", a: "Draft (not sent):\n\n“Namaste Sanjay ji, this is Rohit from Vidyapeeth Classes. Aryan has worked hard, but his last three test scores have dropped (212, 198, 176, 151) and his attendance is 71% this month. Could we speak this week? We would like to make a plan with him before the next test. Regards, Rohit Khandelwal, Counsellor”", sources: ["Score Watcher"] },
  ],
  run: {
    label: "Runs at 6 AM and whenever leave is applied.",
    title: "Timetable Keeper",
    steps: [
      { text: "Read today's 24 lectures across 5 rooms", result: "No room clashes" },
      { text: "Apply faculty leave", result: "Vikas Rathore out: 2 physics lectures uncovered" },
      { text: "Find free physics faculty for each slot", result: "Deepak at 3:45, N.K. Jain at 4:45" },
      { text: "Check batch fee and attendance flags", result: "Lakshya Dropper: 22 defaulters before 5 PM parent meet" },
      { text: "Draft batch notes and substitute requests", result: "2 requests, 2 batch notes" },
    ],
    outcome: "Approving Deepak and N.K. Jain covers both lectures. The 5 PM Lakshya parent meet is the right moment for the 22 fee defaulters in that batch; Neelam has the list.",
    actions: ["Approve 2 substitutes", "Send batch notes", "Print Lakshya defaulter list"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function CoachingDesk() {
  const [lectures, setLectures] = React.useState(seedLectures);
  const subs = lectures.filter((l) => l.sub).length;

  const modules: DeskModule[] = [
    { id: "timetable", label: "Timetable & fee chase", count: subs, title: "Batch timetable & fee chase", blurb: "Every lecture in every room today, with each batch's attendance, test average and fee gap", icon: CalendarClock, notes: ["Each block is a lecture. The blue line is now; a dashed red block has no teacher yet.", "The small ₹ tag on a block is that batch's pending instalment.", "Click a block to assign a substitute, remind the batch's parents or send notes."], render: () => <TimetableModule lectures={lectures} setLectures={setLectures} /> },
    { id: "tests", label: "Tests & students", count: 4, title: "Tests & students", blurb: "Sunday test results by batch and the students who are sliding", icon: ClipboardCheck, render: () => <TestsModule /> },
    { id: "fees", label: "Fee instalments", count: batches.reduce((a, b) => a + b.defaulters, 0), title: "Fee instalments", blurb: "Instalment 2 by batch, parent reminders and loan EMI files", icon: IndianRupee, render: () => <FeesModule /> },
    { id: "faculty", label: "Faculty load", count: 2, title: "Faculty load", blurb: "Lecture hours this week against each teacher's contract", icon: BookOpenCheck, render: () => <FacultyModule lectures={lectures} /> },
    { id: "team", label: "People", title: "People", blurb: "Heads of department, accounts and counselling", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", title: "Agents", blurb: "Four AI agents on timetable, fees, scores and parents", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", title: "Connections", blurb: "RFID, WhatsApp, test platform and fees", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- 01 Timetable & fee chase ---------------- */

function fmt(at: number) {
  const h = Math.floor(at);
  const m = Math.round((at - h) * 60);
  return `${h > 12 ? h - 12 : h}:${String(m).padStart(2, "0")}`;
}

function TimetableModule({ lectures, setLectures }: { lectures: Lecture[]; setLectures: React.Dispatch<React.SetStateAction<Lecture[]>> }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [course, setCourse] = React.useState<"All" | Course>("All");
  const present = useDrift(1212, 1.2, 3000);
  const lecture = lectures.find((l) => l.id === open) ?? null;
  const pct = (t: number) => `${((t - START) / (END - START)) * 100}%`;
  const hours = Array.from({ length: END - START }, (_, i) => START + i);
  const pending = batches.reduce((a, b) => a + b.pending, 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Students in building" value={Math.round(present).toLocaleString("en-IN")} hint="of 1,276 by RFID" icon={UserCheck} tone="ok" />
        <Stat label="Lectures today" value={lectures.length} hint={`${lectures.filter((l) => l.to <= NOW).length} done`} icon={CalendarClock} />
        <Stat label="Need a substitute" value={lectures.filter((l) => l.sub).length} hint="Vikas Rathore on leave" icon={AlertTriangle} tone={lectures.some((l) => l.sub) ? "late" : "ok"} />
        <Stat label="Instalment 2 pending" value={inr(pending, { compact: true })} hint={`${batches.reduce((a, b) => a + b.defaulters, 0)} students`} icon={IndianRupee} tone="warn" />
      </div>
      <Panel live title="Today in the main building" sub="Rooms down the side, the day across. Click a lecture." action={<Segmented size="sm" options={["All", "JEE", "NEET", "Foundation"] as const} value={course} onChange={setCourse} />}>
        <div className="desk-scroll -mx-5 overflow-x-auto px-5">
          <div className="min-w-[900px]">
            <div className="relative ml-[120px] h-5 text-[10.5px] text-d-mute">
              {hours.map((h) => (
                <span key={h} className="absolute -translate-x-1/2 font-mono" style={{ left: pct(h) }}>
                  {h > 12 ? h - 12 : h}
                  {h >= 12 ? "p" : "a"}
                </span>
              ))}
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute bottom-0 top-0 z-10 w-[2px] bg-d-accent" style={{ left: `calc(120px + (100% - 120px) * ${(NOW - START) / (END - START)})` }}>
                <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-d-accent" />
              </span>
              {ROOMS.map((room) => (
                <div key={room} className="flex items-stretch border-t border-d-line py-1.5">
                  <span className="w-[120px] shrink-0 pr-2 text-[12.5px] font-semibold leading-tight">
                    {room.split(" · ")[0]}
                    {room.includes("·") && <span className="block text-[10.5px] font-normal text-d-mute">{room.split(" · ")[1]} seats</span>}
                  </span>
                  <div className="relative h-[62px] flex-1 rounded-[8px] bg-d-sunk/60">
                    {lectures
                      .filter((l) => l.room === room)
                      .map((l) => {
                        const b = batches.find((x) => x.id === l.batch)!;
                        const dim = course !== "All" && b.course !== course;
                        const done = l.to <= NOW;
                        const live = l.from <= NOW && l.to > NOW;
                        const tone = l.sub ? "late" : subjectTone[l.subject] ?? "accent";
                        return (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => setOpen(l.id)}
                            className="desk-rise absolute bottom-1 top-1 overflow-hidden rounded-[7px] border px-2 py-1 text-left text-[11px] leading-tight transition-transform hover:z-20 hover:scale-[1.03]"
                            style={{
                              left: `calc(${pct(l.from)} + 2px)`,
                              width: `calc(${pct(l.to + START - l.from)} - 4px)`,
                              opacity: dim ? 0.25 : done ? 0.55 : 1,
                              borderStyle: l.sub ? "dashed" : "solid",
                              borderColor: `var(--d-${tone})`,
                              background: `color-mix(in oklab, var(--d-${tone}) ${live ? 22 : 12}%, var(--d-panel))`,
                            }}
                          >
                            <span className="block truncate font-semibold">{b.name}</span>
                            <span className="block truncate text-d-mute">
                              {l.subject} · {l.sub ? "no teacher" : l.faculty}
                            </span>
                            <span className="mt-0.5 flex items-center gap-1">
                              {live && <span className="desk-ping h-1.5 w-1.5 rounded-full bg-d-ok" />}
                              {b.pending > 0 && !l.subject.includes("doubts") && (
                                <span className="rounded-full bg-d-panel px-1 font-mono text-[9.5px]" style={{ color: "var(--d-warn)" }}>
                                  ₹{(b.pending / 1e5).toFixed(1)}L · {b.defaulters}
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-[11.5px] text-d-mute">
          {["Physics", "Chemistry", "Maths", "Biology"].map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: `var(--d-${subjectTone[s]})` }} /> {s}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-4 rounded-[3px] border border-dashed border-d-late" /> needs a substitute
          </span>
          <span>₹ tag: the batch’s pending instalment · students who owe</span>
        </div>
      </Panel>
      <Panel title="Fee chase by batch" sub="Instalment 2, due 10 Dec. Click a bar for the batch.">
        <Bars
          height={170}
          format={(v) => `₹${(v / 1e5).toFixed(1)}L`}
          data={batches.map((b) => ({ label: b.name.replace("JEE ", "").replace("NEET ", ""), value: b.pending, tone: b.pending > 800000 ? "late" : b.pending > 500000 ? "warn" : "accent" }))}
          onSelect={(label) => {
            const b = batches.find((x) => x.name.includes(label));
            if (b) toast(`${b.name}`, { description: `${inr(b.pending)} pending from ${b.defaulters} students · mentor ${b.mentor}` });
          }}
        />
      </Panel>
      <LectureSheet
        lecture={lecture}
        lectures={lectures}
        onClose={() => setOpen(null)}
        onAssign={(l, who) => {
          setLectures((cur) => cur.map((x) => (x.id === l.id ? { ...x, faculty: who, sub: false } : x)));
          toast.success(`${who} will take ${l.subject}`, { description: `${batches.find((b) => b.id === l.batch)?.name}, ${fmt(l.from)}–${fmt(l.to)}. Batch told on WhatsApp.` });
          desk.log(`${who} substitutes ${l.subject} for ${batches.find((b) => b.id === l.batch)?.name}`, "ok");
        }}
      />
    </div>
  );
}

function LectureSheet({ lecture: l, lectures, onClose, onAssign }: { lecture: Lecture | null; lectures: Lecture[]; onClose: () => void; onAssign: (l: Lecture, who: string) => void }) {
  const desk = useDesk();
  const b = l ? batches.find((x) => x.id === l.batch) : undefined;
  const pool = l ? ["Deepak Choudhary", "N.K. Jain"].filter((f) => !busy(f, l.from, l.to, lectures)) : [];
  return (
    <Sheet
      open={!!l}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={l ? `${l.room.split(" · ")[0]} · ${fmt(l.from)}–${fmt(l.to)}` : ""}
      title={b ? `${b.name} · ${l?.subject}` : ""}
      sub={b ? `${b.students} students · mentor ${b.mentor} · ${l?.sub ? "no teacher yet" : l?.faculty}` : ""}
      footer={
        <>
          <Btn icon={Send} onClick={() => { toast.success("Notes and DPP sent to the batch group", { description: b?.name }); desk.log(`Notes sent to ${b?.name}`); }}>
            Send notes
          </Btn>
          <Btn
            variant="solid"
            icon={MessageCircle}
            onClick={() => {
              if (!b) return;
              toast.success(`Reminders sent to ${b.defaulters} parents`, { description: `${inr(b.pending)} pending in ${b.name}` });
              desk.log(`Fee reminders to ${b.defaulters} parents of ${b.name}`, "info");
            }}
          >
            Remind {b?.defaulters} parents
          </Btn>
        </>
      }
    >
      {l && b && (
        <div className="space-y-5">
          {l.sub && (
            <div className="rounded-[14px] border border-dashed border-d-late p-4">
              <p className="text-[13.5px] font-semibold text-d-late">{l.faculty} is on leave</p>
              <p className="mt-1 text-[12.5px] text-d-mute">Free physics faculty in this slot:</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {pool.map((f) => (
                  <Btn key={f} size="sm" variant="solid" onClick={() => onAssign(l, f)}>
                    Assign {f}
                  </Btn>
                ))}
                {!pool.length && <span className="text-[12.5px] text-d-mute">Nobody free; merge with another batch.</span>}
              </div>
            </div>
          )}
          <KV
            items={[
              { k: "Attendance today", v: `${b.attendance}%` },
              { k: "Last test average", v: `${b.test} / ${b.outOf}` },
              { k: "Instalment 2 pending", v: inr(b.pending) },
              { k: "Students who owe", v: b.defaulters },
            ]}
          />
          <div>
            <p className="mb-1 text-[12px] text-d-mute">Paid instalment 2</p>
            <Meter value={b.students - b.defaulters} max={b.students} tone="ok" />
          </div>
          <div>
            <p className="mb-2 text-[12px] font-medium text-d-mute">Students to watch in this batch</p>
            <ul className="space-y-1.5">
              {students.filter((s) => s.batch === b.id).map((s) => (
                <li key={s.roll} className="flex items-center gap-3 rounded-[10px] border border-d-line px-3 py-2 text-[13px]">
                  <span className="min-w-0 flex-1 truncate font-medium">{s.name}</span>
                  <Sparkline data={s.scores} tone={s.scores[3] < s.scores[0] ? "late" : "ok"} height={22} className="w-16" />
                  {s.due ? <Pill tone="warn">{inr(s.due)}</Pill> : <Pill tone="ok">paid</Pill>}
                </li>
              ))}
              {!students.some((s) => s.batch === b.id) && <li className="text-[12.5px] text-d-mute">No one flagged.</li>}
            </ul>
          </div>
        </div>
      )}
    </Sheet>
  );
}

/* ---------------- 02 Tests & students ---------------- */

function TestsModule() {
  const desk = useDesk();
  const [called, setCalled] = React.useState<Set<string>>(new Set());
  const sliding = (s: Student) => s.scores[3] < s.scores[2] && s.scores[2] < s.scores[1] && s.scores[1] < s.scores[0];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sunday test takers" value="1,248" hint="of 1,276, 98%" icon={ClipboardCheck} />
        <Stat label="Sliding 3 tests in a row" value={students.filter(sliding).length} icon={TrendingDown} tone="late" />
        <Stat label="Top JEE score" value="258 / 300" hint="Ritik Yadav, Lakshya" icon={GraduationCap} tone="ok" />
        <Stat label="Top NEET score" value="624 / 720" hint="Khushi Agarwal, Aarohan" icon={GraduationCap} tone="ok" />
      </div>
      <Panel title="Batch average, last Sunday" sub="Percent of the paper">
        <Bars height={180} format={(v) => `${v}%`} data={batches.map((b) => ({ label: b.name.replace("JEE ", "").replace("NEET ", ""), value: Math.round((b.test / b.outOf) * 100), tone: b.course === "NEET" ? "ok" : b.course === "JEE" ? "accent" : "info" }))} />
      </Panel>
      <Panel title="Students to watch" sub="Last four tests, attendance and fee status">
        <DataTable
          rows={students}
          rowKey={(s) => s.roll}
          search={(s) => `${s.name} ${s.roll} ${s.city}`}
          searchPlaceholder="Search student or roll no."
          filter={{ get: (s) => (sliding(s) ? "Sliding" : s.scores[3] > s.scores[0] ? "Rising" : "Steady"), options: ["Sliding", "Steady", "Rising"] }}
          columns={[
            { key: "n", label: "Student", render: (s) => <span><span className="font-medium">{s.name}</span><span className="block text-[11px] text-d-mute">{batches.find((b) => b.id === s.batch)?.name}</span></span>, sort: (s) => s.name },
            { key: "t", label: "Last 4 tests", render: (s) => <div className="flex items-center gap-2"><Sparkline data={s.scores} tone={sliding(s) ? "late" : "ok"} height={24} className="w-20" /><span className="font-mono text-[11.5px]">{s.scores[3]}</span></div>, sort: (s) => s.scores[3] - s.scores[0] },
            { key: "a", label: "Attendance", align: "right", render: (s) => <span className="tnum font-mono" style={{ color: s.attendance < 80 ? "var(--d-late)" : undefined }}>{s.attendance}%</span>, sort: (s) => s.attendance },
            { key: "f", label: "Fee", render: (s) => (s.due ? <Pill tone="warn">{inr(s.due)}</Pill> : <Pill tone="ok">clear</Pill>), wide: true },
            {
              key: "x",
              label: "",
              align: "right",
              render: (s) =>
                called.has(s.roll) ? (
                  <Pill tone="info">Call booked</Pill>
                ) : (
                  <Btn size="sm" variant={sliding(s) ? "soft" : "ghost"} icon={Phone} onClick={(e) => { e.stopPropagation(); setCalled((c) => new Set(c).add(s.roll)); toast.success(`Counsellor call booked with ${s.parent}`, { description: `${s.phone} · today 12:30` }); desk.log(`Counsellor call booked for ${s.name}`); }}>
                    Parent call
                  </Btn>
                ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}

/* ---------------- 03 Fee instalments ---------------- */

function FeesModule() {
  const desk = useDesk();
  const [sent, setSent] = React.useState<Set<string>>(new Set());
  const total = batches.reduce((a, b) => a + b.pending, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Instalment 2 pending" value={inr(total, { compact: true })} hint="main building" icon={IndianRupee} tone="warn" />
        <Stat label="Students who owe" value={batches.reduce((a, b) => a + b.defaulters, 0)} icon={Users} />
        <Stat label="Paid since 9:30 reminder" value="18" hint="₹7.9 L" icon={IndianRupee} tone="ok" />
        <Stat label="Loan EMI files" value="6" hint="asked this week" icon={BookOpenCheck} tone="info" />
      </div>
      <Panel title="How late" sub="Instalment 2 by days past 10 Dec">
        <AgingBar buckets={[{ label: "1–7 days", value: 3120000, tone: "info" }, { label: "8–15 days", value: 1080000, tone: "warn" }, { label: "Over 30 days (instalment 1)", value: 490000, tone: "late" }]} format={(v) => inr(v, { compact: true })} />
      </Panel>
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Parents to remind" sub="Select and send. Each message has a UPI link and the EMI option.">
          <DataTable
            rows={students.filter((s) => s.due > 0)}
            rowKey={(s) => s.roll}
            search={(s) => `${s.name} ${s.parent}`}
            searchPlaceholder="Search student or parent"
            bulk={[{ label: "Send WhatsApp reminder", run: (k) => { setSent((s) => new Set([...s, ...k])); toast.success(`${k.length} parents reminded`); desk.log(`${k.length} instalment reminders sent`); } }]}
            columns={[
              { key: "n", label: "Student", render: (s) => <span className="font-medium">{s.name}</span>, sort: (s) => s.name },
              { key: "p", label: "Parent", render: (s) => <span className="text-d-mute">{s.parent} · {s.city}</span>, wide: true },
              { key: "d", label: "Due", align: "right", render: (s) => <span className="tnum font-mono">{inr(s.due)}</span>, sort: (s) => s.due },
              { key: "l", label: "Late", align: "right", render: (s) => <span className="tnum font-mono" style={{ color: s.dueDays > 30 ? "var(--d-late)" : undefined }}>{s.dueDays}d</span>, sort: (s) => s.dueDays },
              { key: "x", label: "", render: (s) => (sent.has(s.roll) ? <Pill tone="info">Reminded</Pill> : null) },
            ]}
          />
        </Panel>
        <Panel title="Pending by batch" sub="Students who owe">
          <HBars format={(v) => inr(v, { compact: true })} data={[...batches].sort((a, b) => b.pending - a.pending).map((b) => ({ label: b.name, value: b.pending, sub: `${b.defaulters}`, tone: b.pending > 800000 ? "late" : "accent" }))} />
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- 04 Faculty load ---------------- */

function FacultyModule({ lectures }: { lectures: Lecture[] }) {
  const desk = useDesk();
  const names = Array.from(new Set(lectures.map((l) => l.faculty)));
  const today = names.map((n) => ({ n, h: lectures.filter((l) => l.faculty === n && !l.sub).reduce((a, l) => a + (l.to - l.from), 0) }));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Faculty" value="46" hint="9 in the main building today" icon={Users} />
        <Stat label="On leave" value="1" hint="Vikas Rathore, till Monday" icon={CalendarClock} tone="warn" />
        <Stat label="Average load, this week" value="24.5 h" hint="contract 27 h" icon={BookOpenCheck} />
        <Stat label="Doubt-counter hours" value="3.5 h" hint="today" icon={MessageCircle} tone="ok" />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Teaching hours today" sub="From the live timetable">
          <HBars format={(v) => `${v} h`} max={6} data={today.sort((a, b) => b.h - a.h).map((x) => ({ label: x.n, value: x.h, tone: x.h >= 4.5 ? "warn" : "accent" }))} />
        </Panel>
        <Panel title="Waiting on Mahendra" sub="Leave and extra-class requests">
          <ApprovalQueue
            items={[
              { id: "f1", title: "Extra class: Lakshya Dropper organic chemistry", sub: "Preeti Sharma · Saturday 2–5 PM, Hall A", amount: "3 h" },
              { id: "f2", title: "Leave: Dr. Ravi Meena, 24 Dec", sub: "Nurture Class 10 science would need cover", amount: "1 day" },
              { id: "f3", title: "Test paper printing, 1,300 copies", sub: "Sunday part test, Shree Offset", amount: inr(18200) },
            ]}
            onDecide={(id, d) => d && desk.log(`Request ${id} ${d}`, d === "approved" ? "ok" : "warn")}
          />
        </Panel>
      </div>
    </div>
  );
}
