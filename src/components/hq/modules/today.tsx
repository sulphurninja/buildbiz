"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { cn } from "cn";
import { ArrowRight, ArrowUpRight, Check, Clock, CornerDownLeft, Headphones, MessageSquareText, Phone, Plus, RotateCcw, Sparkles, Video, Wand2 } from "lucide-react";
import { useHQ } from "../store";
import { clientBuilds, personById, programById, revenueDaily, students, team, october } from "../data";
import { hqHref, hqModuleById } from "../nav";
import type { Lead, Person, Task } from "../types";
import { istParts, longDate, useNow } from "../../desk/hooks";
import { AIMark, AgentNote, Btn, HBars, Meter, Metric, PageHeader, Panel, PersonAvatar, Pill, SectionLabel, Sparkline, buildStageLabel, priorityLabel, rupees } from "../kit";

/* ------------------------------------------------------------------ */
/* Local seed: agendas, team presence, overnight agent runs            */
/* ------------------------------------------------------------------ */

type AgendaItem = { id: string; start: number; mins: number; title: string; sub: string; kind: "call" | "meet" | "focus" | "live"; with?: string[] };

const agendaByRole: Record<Person["role"], AgendaItem[]> = {
  founder: [
    { id: "f1", start: 9, mins: 30, title: "Leadership stand-up", sub: "Rohan, Neha, Aditya · Zoom", kind: "meet", with: ["rohan", "neha", "aditya"] },
    { id: "f2", start: 11, mins: 30, title: "Sales practice: closing (sit in)", sub: "Sales floor · new demo flow", kind: "meet", with: ["rohan", "sneha", "arjun"] },
    { id: "f3", start: 12.5, mins: 45, title: "Precision Auto Parts plan review", sub: "₹5.2 L project · at risk", kind: "call", with: ["neha"] },
    { id: "f4", start: 15, mins: 60, title: "Record Agent Factory module 7", sub: "Studio · focus block", kind: "focus" },
    { id: "f5", start: 17, mins: 60, title: "Weekly leadership review", sub: "Revenue, delivery, hiring", kind: "meet", with: ["rohan", "neha", "aditya", "sahil"] },
    { id: "f6", start: 21, mins: 90, title: "Batch 15 content prep", sub: "Update workshop slides", kind: "live" },
  ],
  sales: [
    { id: "s1", start: 9.5, mins: 15, title: "Sales stand-up", sub: "Targets and today's queue", kind: "meet", with: ["rohan", "sneha", "arjun", "imran"] },
    { id: "s2", start: 10, mins: 90, title: "Calling time: Batch 14 best leads", sub: "List sorted by AI rating", kind: "focus" },
    { id: "s3", start: 11.5, mins: 30, title: "Sales practice: closing", sub: "Show the industry dashboard in the first 5 minutes", kind: "meet", with: ["rohan"] },
    { id: "s4", start: 12.5, mins: 30, title: "Demo: Harish Patel, Kaveri Weaves", sub: "Textile dashboard · wants us to build it", kind: "call" },
    { id: "s5", start: 16, mins: 30, title: "Partner call: Vivek Jain, Balaji", sub: "Partner joins · bring EMI plan", kind: "call" },
    { id: "s6", start: 19, mins: 10, title: "Send sales report", sub: "AI drafts it from your calls", kind: "focus" },
  ],
  delivery: [
    { id: "d1", start: 9.5, mins: 15, title: "Delivery stand-up", sub: "Client projects and students", kind: "meet", with: ["neha", "vikram", "priya"] },
    { id: "d2", start: 10.5, mins: 90, title: "Balaji Distributors client testing", sub: "Payment reminders + van stock", kind: "call", with: ["vikram"] },
    { id: "d3", start: 13, mins: 20, title: "Spice Route: get Swiggy keys", sub: "Waiting 3 days on the client", kind: "call" },
    { id: "d4", start: 15, mins: 60, title: "Batch 14 office hours", sub: "Planning Q&A · 86 registered", kind: "live" },
    { id: "d5", start: 17.5, mins: 45, title: "Precision Auto Parts plan", sub: "Agree what the quality-check module covers", kind: "meet", with: ["amit"] },
  ],
  ops: [
    { id: "o1", start: 9.5, mins: 15, title: "Ops stand-up", sub: "Hiring, finance, ads", kind: "meet", with: ["aditya", "meera", "sahil"] },
    { id: "o2", start: 11, mins: 45, title: "Ad results review", sub: "Cost per lead, workshop seats, ad returns", kind: "meet", with: ["meera", "amit"] },
    { id: "o3", start: 14, mins: 45, title: "Interview: business advisor", sub: "Candidate 3 of 7", kind: "call" },
    { id: "o4", start: 16, mins: 60, title: "Match Razorpay payments", sub: "October payouts", kind: "focus" },
    { id: "o5", start: 18.5, mins: 10, title: "Send daily report", sub: "AI drafts it from your work", kind: "focus" },
  ],
};

type Presence = { state: "call" | "online" | "focus" | "done" | "away"; label: string; since?: number };
const presence: Record<string, Presence> = {
  amit: { state: "focus", label: "Leadership review" },
  rohan: { state: "call", label: "Harish Patel", since: 7 * 60 + 12 },
  sneha: { state: "call", label: "Ritu Malhotra", since: 3 * 60 + 41 },
  arjun: { state: "online", label: "Dialling queue" },
  kavya: { state: "away", label: "On leave till Thu" },
  imran: { state: "call", label: "Screening leads", since: 52 },
  neha: { state: "focus", label: "Balaji client testing" },
  vikram: { state: "focus", label: "Swiggy sync fix" },
  priya: { state: "done", label: "Done at 6:40 PM" },
  aditya: { state: "online", label: "Online" },
  meera: { state: "online", label: "Ads manager" },
  sahil: { state: "done", label: "Done at 7:05 PM" },
};

type AgentRun = { id: string; agent: string; at: string; text: string; impact: string; tone: "ok" | "warn" | "info" | "accent"; href: string; cta: string };
const overnightByRole: Record<Person["role"], AgentRun[]> = {
  founder: [
    { id: "r1", agent: "Lead Scorer", at: "2:14 AM", text: "Rated 34 new Meta leads and sent the 9 best ones to advisors.", impact: "9 great leads · 3 to Rohan", tone: "accent", href: "/hq/qualifier", cta: "See leads" },
    { id: "r2", agent: "Follow-up Reminder", at: "6:30 AM", text: "Sent 62 WhatsApp reminders to Batch 14 attendees who left before the Q&A.", impact: "11 replies", tone: "ok", href: "/hq/agents", cta: "See replies" },
    { id: "r3", agent: "Payment Reminder", at: "7:05 AM", text: "Reminded 6 students about EMI payments. 2 paid through the Razorpay link.", impact: "₹49,998 received", tone: "ok", href: "/hq/revenue", cta: "Open Revenue" },
    { id: "r4", agent: "Ad Watcher", at: "7:40 AM", text: "Spotted 2 ads costing over ₹90 per lead. Meera paused them at 9:15.", impact: "₹6.2k a day saved", tone: "warn", href: "/hq/roas", cta: "Open Ad Returns" },
    { id: "r5", agent: "Report Summary", at: "8:00 AM", text: "Turned yesterday's sales reports into a one-page summary for leaders.", impact: "5 of 5 sent", tone: "info", href: "/hq/sales-reports", cta: "Read it" },
  ],
  sales: [
    { id: "r1", agent: "Lead Scorer", at: "2:14 AM", text: "Re-rated your call list using last night's WhatsApp replies. 3 leads are now great leads.", impact: "+3 great leads", tone: "accent", href: "/hq/qualifier", cta: "See leads" },
    { id: "r2", agent: "Follow-up Reminder", at: "6:30 AM", text: "Sent a workshop recap to 14 of your leads and booked 2 calls into your calendar.", impact: "2 calls booked", tone: "ok", href: "/hq/followups", cta: "Open Follow-ups" },
    { id: "r3", agent: "Call Notes", at: "7:10 AM", text: "Wrote one-page notes for today's demo and partner call: each lead's problem and likely doubts.", impact: "2 call notes", tone: "info", href: "/hq/crm", cta: "Open Call List" },
    { id: "r4", agent: "Payment Reminder", at: "7:45 AM", text: "Made Accelerator EMI payment links (3 × ₹25,000) for leads who asked about instalments.", impact: "4 links ready", tone: "accent", href: "/hq/revenue", cta: "Open Revenue" },
  ],
  delivery: [
    { id: "r1", agent: "Project check AI", at: "1:20 AM", text: "Tested all 6 client projects overnight. Balaji passed 41 of 42 checks; Spice Route's sync still fails.", impact: "1 failing", tone: "warn", href: "/hq/builds", cta: "Open Client Projects" },
    { id: "r2", agent: "Student setup AI", at: "5:50 AM", text: "Gave 212 Batch 14 students portal and community access. 9 emails bounced.", impact: "9 need you", tone: "warn", href: "/hq/readiness", cta: "Fix them" },
    { id: "r3", agent: "Student Success", at: "6:45 AM", text: "Wrote reminder messages for 18 Batch 13 students who are missing classes. Waiting for your OK.", impact: "18 students", tone: "accent", href: "/hq/students", cta: "Review and approve" },
    { id: "r4", agent: "Recording AI", at: "7:30 AM", text: "Split the Batch 14 day 2 recording into 11 chapters with captions and put it on the portal.", impact: "11 chapters", tone: "ok", href: "/hq/library", cta: "Open Library" },
  ],
  ops: [
    { id: "r1", agent: "Ad Watcher", at: "3:00 AM", text: "The owner-story Reel stayed at ₹38 per lead overnight. 2 ads went above ₹90 per lead and were flagged.", impact: "2 flagged", tone: "warn", href: "/hq/roas", cta: "Open Ad Returns" },
    { id: "r2", agent: "Finance AI", at: "6:00 AM", text: "Matched 148 of 152 Razorpay payouts to invoices. 4 need a person to check.", impact: "4 not matched", tone: "warn", href: "/hq/revenue", cta: "Check them" },
    { id: "r3", agent: "Hiring AI", at: "7:15 AM", text: "Read 38 job applications for business advisor, shortlisted 7 and set up 3 interviews.", impact: "7 shortlisted", tone: "ok", href: "/hq/tasks", cta: "See shortlist" },
    { id: "r4", agent: "Report Summary", at: "8:00 AM", text: "Started today's daily report from your work. Check it and send by 7 PM.", impact: "Draft ready", tone: "info", href: "/hq/daily", cta: "Check draft" },
  ],
};

const callsToday: Record<string, { calls: number; connected: number; talk: number }> = {
  rohan: { calls: 38, connected: 17, talk: 142 },
  sneha: { calls: 44, connected: 21, talk: 168 },
  arjun: { calls: 51, connected: 19, talk: 121 },
  kavya: { calls: 0, connected: 0, talk: 0 },
  imran: { calls: 86, connected: 34, talk: 97 },
};
const bookedBase: Record<string, number> = { rohan: 1460000, sneha: 1180000, arjun: 690000, kavya: 540000, imran: 310000 };
const DAY_OF_MONTH = 20;
const DAYS_LEFT = 11;

const leadReason = (l: Lead) => {
  if (l.attendedWorkshop && l.score >= 85) return `Attended the workshop, ${l.revenue} ${l.industry.toLowerCase()}`;
  if (l.followUpIn < 0) return `Follow-up ${Math.abs(l.followUpIn)}h late · ${l.pain.toLowerCase()}`;
  if (l.tags.includes("Decision maker")) return `Decision maker · ${l.revenue} · ${l.teamSize} staff`;
  return l.pain;
};

/* ------------------------------------------------------------------ */

export default function Today() {
  const hq = useHQ();
  const { me } = hq;
  const now = useNow(30000);

  React.useEffect(() => {
    // deep link for demos: /hq?as=rohan opens the cockpit as that teammate
    const as = new URLSearchParams(window.location.search).get("as");
    if (as && personById[as]) {
      const id = window.setTimeout(() => hq.setMe(as), 0);
      return () => window.clearTimeout(id);
    }
  }, [hq]);

  const parts = now ? istParts(now) : null;
  const hour = parts?.hour ?? 9;
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const myTasks = hq.tasks.filter((t) => t.owner === me.id);
  const openTasks = myTasks.filter((t) => t.status !== "Done");

  return (
    <div>
      <PageHeader
        icon={hqModuleById.today.icon}
        title={
          <>
            {greeting}, {me.first}
          </>
        }
        sub={
          <>
            {now ? longDate(now) : "Tuesday, 20 October 2026"} · {openTasks.length} tasks open, {openTasks.filter((t) => t.dueIn <= 0).length} due today or late
          </>
        }
        actions={
          <>
            <Btn icon={MessageSquareText} onClick={() => hq.openAsk(me.role === "sales" ? "Which leads should I call first?" : "What needs my attention today?")}>
              Ask AI about my day
            </Btn>
            <Btn variant="solid" icon={Sparkles} onClick={() => hq.runAgent()}>
              Run morning check-in
            </Btn>
          </>
        }
      />

      <TeamPulse now={now} />

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <MorningBrief me={me} />
        <Agenda me={me} decimal={parts?.decimal ?? null} />
      </div>

      <div className="mt-7">
        <SectionLabel action={<span className="text-[12.5px] text-d-mute">This month · day {DAY_OF_MONTH} of 31</span>}>Your numbers</SectionLabel>
        <Numbers me={me} />
      </div>

      <div className="mt-7 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          {me.role === "sales" ? <CallQueue me={me} /> : me.role === "delivery" ? <MyBuilds me={me} /> : me.role === "founder" ? <TeamBoard /> : <OpsDesk me={me} />}
          <MyTasks me={me} tasks={myTasks} />
        </div>
        <Overnight me={me} />
      </div>

      <div className="mt-7">
        <SectionLabel>Jump to</SectionLabel>
        <QuickAccess me={me} />
      </div>
    </div>
  );
}

/* ---------------- Team pulse ---------------- */

function TeamPulse({ now }: { now: Date | null }) {
  const hq = useHQ();
  const [start] = React.useState(() => now?.getTime() ?? 0);
  const elapsed = now && start ? Math.round((now.getTime() - start) / 1000) : 0;
  const counts = { call: 0, online: 0, focus: 0, done: 0, away: 0 };
  team.forEach((p) => {
    counts[presence[p.id]?.state ?? "online"] += 1;
  });
  const tone = (s: Presence["state"]) => (s === "call" ? "var(--d-accent)" : s === "online" ? "var(--d-ok)" : s === "focus" ? "var(--d-warn)" : "var(--d-mute)");
  const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  return (
    <div className="desk-card flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
      <div className="flex shrink-0 items-center gap-4 border-d-line pr-2 md:border-r md:pr-6">
        <p className="text-[13px] font-semibold text-d-ink">Team right now</p>
        <div className="flex gap-3 text-[12.5px]">
          <span><b className="tnum text-d-ink">{counts.online + counts.call + counts.focus}</b> <span className="text-d-mute">working</span></span>
          <span><b className="tnum" style={{ color: "var(--d-accent)" }}>{counts.call}</b> <span className="text-d-mute">on calls</span></span>
          <span><b className="tnum text-d-mute">{counts.done + counts.away}</b> <span className="text-d-mute">off</span></span>
        </div>
      </div>
      <div className="desk-noscroll flex min-w-0 flex-1 gap-1 overflow-x-auto">
        {team.map((p) => {
          const pr = presence[p.id] ?? { state: "online", label: "Online" };
          const out = pr.state === "done" || pr.state === "away";
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => (p.id === hq.me.id ? toast("That's you") : toast(`${p.first}: ${pr.label}`, { description: pr.state === "call" ? "Message them once the call ends." : p.title }))}
              className={cn("group flex shrink-0 items-center gap-2 rounded-full border border-transparent py-1 pl-1 pr-3 text-left transition-colors hover:border-d-line hover:bg-d-sunk", p.id === hq.me.id && "border-d-line bg-d-sunk/60", out && "opacity-60")}
            >
              <span className="relative">
                <PersonAvatar id={p.id} size={28} />
                <span className={cn("absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-d-panel", pr.state === "call" && "desk-ping")} style={{ background: tone(pr.state) }} />
              </span>
              <span className="leading-tight">
                <span className="block text-[12.5px] font-medium">{p.first}</span>
                <span className="block max-w-[120px] truncate text-[11px] text-d-mute">
                  {pr.state === "call" ? (
                    <>
                      <Phone className="mr-0.5 inline h-2.5 w-2.5" /> <span className="tnum">{fmt((pr.since ?? 0) + elapsed)}</span> · {pr.label}
                    </>
                  ) : (
                    pr.label
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- AI brief ---------------- */

type Suggestion = { title: string; priority: Task["priority"]; area: Task["area"] };

function useBrief(me: Person) {
  const hq = useHQ();
  return React.useMemo(() => {
    const open = (l: Lead) => l.stage !== "Won" && l.stage !== "Lost";
    if (me.role === "sales") {
      const mine = hq.leads.filter((l) => l.owner === me.id && open(l)).sort((a, b) => b.score - a.score);
      const hot = mine.filter((l) => l.score >= 80);
      const overdue = mine.filter((l) => l.followUpIn < 0);
      const won = hq.leads.filter((l) => l.owner === me.id && l.stage === "Won").reduce((a, l) => a + l.value, 0);
      const booked = (bookedBase[me.id] ?? 0) + won;
      const target = me.target ?? 1;
      const need = Math.max(0, target - booked);
      const top = mine[0];
      return {
        headline: `${hot.length} great leads on your call list. Start with ${top ? top.name : "the top one"}.`,
        bullets: [
          top ? `${top.name}, ${top.company} (AI rating ${top.score}/100): ${leadReason(top)}. Offer ${programById[top.interest].short} at ${rupees(top.value)}.` : "Your call list is empty.",
          `${overdue.length} follow-ups are late${overdue.length ? `, the oldest by ${Math.max(...overdue.map((l) => -l.followUpIn))}h` : ""}. Finish them before the 11:30 sales practice.`,
          `You have reached ${Math.round((booked / target) * 100)}% of your ${rupees(target)} target. ${need > 0 ? `You need ${rupees(need / DAYS_LEFT)} a day for the next ${DAYS_LEFT} days, about one Accelerator a day.` : "Target done. Everything from here is extra."}`,
        ],
        suggestions: [
          ...(top ? [{ title: `Call ${top.name} (${top.company}) before noon`, priority: "P0" as const, area: "Sales" as const }] : []),
          { title: `Finish ${overdue.length} late follow-ups`, priority: "P1", area: "Sales" },
          { title: "Send EMI plan to every lead tagged 'EMI ask'", priority: "P2", area: "Sales" },
        ] as Suggestion[],
      };
    }
    if (me.role === "delivery") {
      const builds = clientBuilds.filter((b) => b.lead === me.id || me.id === "neha");
      const risky = builds.filter((b) => b.health !== "On track");
      const nextLive = builds.filter((b) => b.stage !== "Live").sort((a, b) => a.goLiveIn - b.goLiveIn)[0];
      const coached = students.filter((s) => s.coach === me.id);
      const atRisk = coached.filter((s) => s.status === "At risk");
      return {
        headline: risky.length ? `${risky.length} client project${risky.length > 1 ? "s" : ""} need you today. ${risky[0].client.split(",")[0]} is ${risky[0].health.toLowerCase()}.` : "All your client projects are on track.",
        bullets: [
          nextLive ? `${nextLive.client} goes live in ${nextLive.goLiveIn} day${nextLive.goLiveIn === 1 ? "" : "s"} (${nextLive.progress}% done). Finish the launch checklist today.` : "Nothing launches this week.",
          risky.length ? `${risky.map((b) => `${b.client.split(",")[0]} (${b.health.toLowerCase()})`).join(", ")}. Spice Route has waited 3 days for Swiggy API keys from the client.` : "Nothing is stuck.",
          `${coached.length} students are yours, and ${atRisk.length} are missing classes. The AI has reminder messages ready for your OK.`,
        ],
        suggestions: [
          { title: "Ask Spice Route's owner for the Swiggy API keys", priority: "P0", area: "Delivery" },
          ...(nextLive ? [{ title: `Launch checklist for ${nextLive.client.split(",")[0]}`, priority: "P1" as const, area: "Delivery" as const }] : []),
          { title: `Approve reminders for ${atRisk.length} students missing classes`, priority: "P1", area: "Delivery" },
        ] as Suggestion[],
      };
    }
    if (me.role === "founder") {
      const mtd = october.booked;
      const target = october.target;
      const pace = october.forecast;
      const overdue = hq.tasks.filter((t) => t.dueIn < 0 && t.status !== "Done");
      const pipeline = hq.leads.filter(open).reduce((a, l) => a + l.value, 0);
      return {
        headline:
          pace >= target
            ? `October should end at ${rupees(pace)}, above the ${rupees(target)} target. Make sure delivery can keep up.`
            : `October should end at ${rupees(pace)}, ${rupees(target - pace)} short of the ${rupees(target)} target. Six proposals would close the gap before Diwali.`,
        bullets: [
          `${rupees(mtd)} booked in ${DAY_OF_MONTH} days. ${rupees(pipeline)} of deals are in progress; closing 18% of good-fit calls covers the gap.`,
          `Batch 14 had 1,248 sign-ups and 61% attended. 312 stayed for the Q&A and are on today's call lists.`,
          `Spice Route is waiting on the client and Precision Auto Parts is at risk. ${overdue.length} team tasks are late, including GST filing.`,
        ],
        suggestions: [
          { title: "Call Spice Route owner about Swiggy keys", priority: "P0", area: "Delivery" },
          { title: "Approve ₹45k a day for the owner-story ad", priority: "P1", area: "Marketing" },
          { title: "Go through late tasks in the leadership review", priority: "P1", area: "Ops" },
        ] as Suggestion[],
      };
    }
    const mine = hq.tasks.filter((t) => t.owner === me.id && t.status !== "Done");
    const late = mine.filter((t) => t.dueIn < 0);
    const byId: Record<string, { headline: string; bullets: string[]; suggestions: Suggestion[] }> = {
      meera: {
        headline: "The owner-story Reel is still ₹38 per lead. Spend more on it and stop the two ₹90 ads.",
        bullets: ["Yesterday ₹44.2k brought 1,163 leads; 31% booked a workshop seat.", "Two ads went above ₹90 per lead overnight; the Ads AI flagged them.", "Batch 15 sign-ups open Thursday; new ad designs are due."],
        suggestions: [
          { title: "Raise owner-story Reel to ₹45k a day", priority: "P1", area: "Marketing" },
          { title: "Brief two new opening lines for Batch 15 ads", priority: "P2", area: "Marketing" },
        ],
      },
      sahil: {
        headline: `GST filing is late and 4 Razorpay payouts don't match an invoice.`,
        bullets: ["148 of 152 payouts were matched overnight; 4 need a person to check.", "Skyline Realty's second payment (₹78,000) is 6 days late.", "Six students with EMIs were reminded; two paid."],
        suggestions: [
          { title: "File September GST return", priority: "P0", area: "Finance" },
          { title: "Match 4 Razorpay payouts to invoices", priority: "P1", area: "Finance" },
        ],
      },
    };
    return (
      byId[me.id] ?? {
        headline: `${mine.length} tasks open, ${late.length} late. Today, focus on hiring and the November Zoom licence.`,
        bullets: ["The Hiring AI shortlisted 7 advisors and set up 3 interviews.", "Batch 14 used 92% of Zoom seats; book the 3,000-seat licence before Batch 15.", "The Diwali leave calendar closes on 25 Oct; 4 people haven't filled it."],
        suggestions: [
          { title: "Book 3,000-seat Zoom licence for Batch 15", priority: "P1", area: "Ops" },
          { title: "Remind 4 teammates to mark Diwali leave", priority: "P2", area: "Ops" },
        ],
      }
    );
  }, [me, hq.leads, hq.tasks]);
}

const sinceYesterday: Record<Person["role"], { k: string; v: string; d: string; good: boolean }[]> = {
  founder: [
    { k: "Bookings", v: "₹4.9 L", d: "+22%", good: true },
    { k: "UPI + cards", v: "₹3.1 L", d: "+₹0.8 L", good: true },
    { k: "Cost per lead", v: "₹38", d: "-₹6", good: true },
    { k: "Refund requests", v: "2", d: "+1", good: false },
  ],
  sales: [
    { k: "New leads", v: "11", d: "+3 great", good: true },
    { k: "WhatsApp replies", v: "7", d: "+5", good: true },
    { k: "Calls booked", v: "2", d: "by AI", good: true },
    { k: "Went quiet", v: "3", d: "48h, no reply", good: false },
  ],
  delivery: [
    { k: "Checks passing", v: "96%", d: "-2 pts", good: false },
    { k: "Students set up", v: "212", d: "+212", good: true },
    { k: "Bounced emails", v: "9", d: "+9", good: false },
    { k: "Tickets closed", v: "14", d: "+4", good: true },
  ],
  ops: [
    { k: "Payouts received", v: "₹6.8 L", d: "148/152", good: true },
    { k: "Applications", v: "38", d: "+12", good: true },
    { k: "GST due", v: "1", d: "2d late", good: false },
    { k: "Ad spend", v: "₹44.2k", d: "-3%", good: true },
  ],
};

const overnightQuote: Record<Person["role"], { label: string; text: string; who: string }> = {
  founder: { label: "Best WhatsApp reply last night", text: "Sir workshop ke baad pehli baar laga ki business mere bina bhi chal sakta hai. Done-for-you ka quote bhej dijiye.", who: "Harish Patel · Kaveri Weaves, Surat · 11:48 PM" },
  sales: { label: "Lead reply waiting for you", text: "Haan ji, kal 12 baje call kar lijiye. Partner bhi join karenge, EMI option zaroor batana.", who: "Vivek Jain · Balaji Distributors, Nagpur · 10:12 PM" },
  delivery: { label: "Client message last night", text: "Swiggy wale keys kal tak de denge bole hain. Aap Friday go-live pe hi chaliye, hum ready hain.", who: "Mahesh Reddy · Spice Route Restaurants, Hyderabad · 11:05 PM" },
  ops: { label: "Supplier message last night", text: "Dhanteras se pehle invoice clear ho jaaye toh accha rahega. UPI pe bhi chalega.", who: "Interakt billing · 9:40 PM" },
};

function MorningBrief({ me }: { me: Person }) {
  const hq = useHQ();
  const brief = useBrief(me);
  const [applied, setApplied] = React.useState<string[]>([]);
  const [regen, setRegen] = React.useState(false);
  const add = (s: Suggestion) => {
    hq.addTask({ title: s.title, owner: me.id, priority: s.priority, area: s.area, status: "Todo", dueIn: 0, due: "Today", aiDrafted: true });
    setApplied((cur) => [...cur, s.title]);
    hq.log(`added "${s.title}" from the AI summary`, "accent");
    toast.success("Added to your tasks", { description: s.title });
  };
  const pending = brief.suggestions.filter((s) => !applied.includes(s.title));
  return (
    <section className="desk-card desk-rise relative flex min-w-0 flex-col overflow-hidden p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AIMark label="Your morning summary" />
          <span className="text-[12px] text-d-mute">Written by AI at 7:58 AM</span>
        </div>
        <Btn
          size="sm"
          variant="ghost"
          icon={RotateCcw}
          onClick={() => {
            setRegen(true);
            window.setTimeout(() => {
              setRegen(false);
              toast("Summary updated with the latest numbers");
            }, 900);
          }}
        >
          {regen ? "Updating…" : "Update"}
        </Btn>
      </div>
      <h2 className={cn("mt-3 max-w-[760px] text-[22px] font-semibold leading-snug tracking-[-0.015em] transition-opacity", regen && "opacity-40")}>{brief.headline}</h2>
      <ul className={cn("mt-4 space-y-2 transition-opacity", regen && "opacity-40")}>
        {brief.bullets.map((b) => (
          <li key={b} className="flex gap-3 text-[13.5px] leading-relaxed text-d-ink/85">
            <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-d-mute" />
            <span>{b}</span>
          </li>
        ))}
      </ul>
      <p className="mb-2 mt-5 text-[12.5px] font-medium text-d-mute">Since yesterday</p>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[12px] border border-d-line bg-d-line sm:grid-cols-4">
        {sinceYesterday[me.role].map((s) => (
          <button key={s.k} type="button" onClick={() => hq.openAsk(`Explain: ${s.k.toLowerCase()} ${s.v} since yesterday`)} className="bg-d-panel px-3 py-2.5 text-left transition-colors hover:bg-d-sunk" title="Ask AI why">
            <p className="text-[12px] text-d-mute">{s.k}</p>
            <p className="mt-1 flex items-baseline gap-1.5">
              <span className="tnum text-[18px] font-semibold leading-none">{s.v}</span>
              <span className="text-[11.5px] font-medium" style={{ color: s.good ? "var(--d-ok)" : "var(--d-late)" }}>{s.d}</span>
            </p>
          </button>
        ))}
      </div>
      <figure className="mt-4 rounded-[12px] bg-d-sunk/70 px-4 py-3">
        <p className="flex items-center gap-2 text-[12.5px] font-medium text-d-mute">
          <MessageSquareText className="h-3.5 w-3.5" /> {overnightQuote[me.role].label}
        </p>
        <blockquote className="mt-1.5 text-[15px] leading-snug text-d-ink/90">“{overnightQuote[me.role].text}”</blockquote>
        <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-d-mute">
          <span>{overnightQuote[me.role].who}</span>
          <Btn size="sm" variant="ghost" icon={Sparkles} onClick={() => hq.openAsk(`Draft a reply to: ${overnightQuote[me.role].text}`)}>
            Write a reply with AI
          </Btn>
        </figcaption>
      </figure>
      <div className="mt-auto border-t border-d-line pt-4">
        <div className="mb-2 mt-4 flex items-center justify-between gap-2">
          <p className="text-[12.5px] font-medium text-d-mute">AI suggests adding to your tasks</p>
          {pending.length > 1 && (
            <Btn size="sm" variant="soft" icon={Plus} onClick={() => pending.forEach(add)}>
              Add all {pending.length}
            </Btn>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {brief.suggestions.map((s) => {
            const done = applied.includes(s.title);
            return (
              <button
                key={s.title}
                type="button"
                disabled={done}
                onClick={() => add(s)}
                title={done ? "Added to your tasks" : "Add to your tasks"}
                className={cn("inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] transition-colors", done ? "border-transparent bg-d-sunk text-d-mute" : "border-d-line bg-d-panel hover:border-d-accent/40 hover:bg-d-sunk")}
              >
                {done ? <Check className="h-3.5 w-3.5 text-d-ok" /> : <Plus className="h-3.5 w-3.5 text-d-mute" />}
                {s.title}
                <span className="text-[11.5px] text-d-mute">· {priorityLabel[s.priority]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Agenda ---------------- */

const fmtHour = (h: number) => {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${hh < 12 ? "AM" : "PM"}`;
};
const kindIcon = { call: Phone, meet: Video, focus: Headphones, live: Video };

function Agenda({ me, decimal }: { me: Person; decimal: number | null }) {
  const hq = useHQ();
  const items = agendaByRole[me.role];
  const [joined, setJoined] = React.useState<string[]>([]);
  const nextIdx = decimal === null ? 0 : items.findIndex((it) => it.start + it.mins / 60 > decimal);
  const remaining = nextIdx === -1 ? 0 : items.length - nextIdx;
  return (
    <Panel title="Today's calendar" sub={decimal === null ? `${items.length} things today` : remaining ? `${remaining} of ${items.length} still to come` : "Nothing else today"} bodyClassName="pt-2">
      <ol className="relative">
        {items.map((it, i) => {
          const end = it.start + it.mins / 60;
          const past = decimal !== null && end <= decimal;
          const live = decimal !== null && it.start <= decimal && end > decimal;
          const next = i === nextIdx && !live;
          const Icon = kindIcon[it.kind];
          return (
            <li key={it.id} className={cn("relative flex gap-3 rounded-[12px] px-2.5 py-2.5", (live || next) && "bg-d-sunk/70", past && "opacity-55")}>
              <div className="w-[62px] shrink-0 pt-0.5 text-right">
                <p className="tnum text-[12px] font-medium">{fmtHour(it.start)}</p>
                <p className="tnum text-[11.5px] text-d-mute">{it.mins} min</p>
              </div>
              <span className="relative mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-d-line bg-d-panel" style={live ? { borderColor: "var(--d-ok)", color: "var(--d-ok)" } : undefined}>
                {past ? <Check className="h-3 w-3 text-d-mute" /> : <Icon className="h-3 w-3" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className={cn("truncate text-[13.5px] font-medium", past && "line-through decoration-d-mute/50")}>{it.title}</p>
                <p className="truncate text-[12px] text-d-mute">{it.sub}</p>
                {it.with && (
                  <div className="mt-1.5 flex -space-x-1.5">
                    {it.with.map((w) => (
                      <PersonAvatar key={w} id={w} size={20} ring />
                    ))}
                  </div>
                )}
              </div>
              {(live || next) && (
                <div className="flex shrink-0 flex-col items-end gap-1">
                  {live ? <Pill tone="ok">Now</Pill> : <Pill tone="info">Next</Pill>}
                  {it.kind !== "focus" && (
                    <Btn
                      size="sm"
                      variant={joined.includes(it.id) ? "soft" : "outline"}
                      onClick={() => {
                        setJoined((c) => [...c, it.id]);
                        hq.log(`joined "${it.title}"`, "info");
                        toast(`Joining ${it.title}`, { description: "Zoom will open in a new tab." });
                      }}
                    >
                      {joined.includes(it.id) ? "Joined" : "Join call"}
                    </Btn>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {remaining === 0 && decimal !== null && (
        <AgentNote className="mt-3" title="Tomorrow is already planned">
          AI has kept 10 to 11:30 AM free for {me.role === "sales" ? "calling back your best leads" : "your most important work"} and moved two low-priority items to Thursday.
        </AgentNote>
      )}
    </Panel>
  );
}

/* ---------------- Numbers ---------------- */

function Numbers({ me }: { me: Person }) {
  const hq = useHQ();
  const open = (l: Lead) => l.stage !== "Won" && l.stage !== "Lost";
  if (me.role === "sales") {
    const c = callsToday[me.id] ?? { calls: 0, connected: 0, talk: 0 };
    const logged = hq.leads.reduce((a, l) => a + l.calls.filter((x) => x.by === me.id && /just|today|20 Oct/i.test(x.at)).length, 0);
    const won = hq.leads.filter((l) => l.owner === me.id && l.stage === "Won").reduce((a, l) => a + l.value, 0);
    const booked = (bookedBase[me.id] ?? 0) + won;
    const target = me.target ?? 1;
    const pct = Math.round((booked / target) * 100);
    const pacePct = Math.round((DAY_OF_MONTH / 31) * 100);
    const overdue = hq.leads.filter((l) => l.owner === me.id && open(l) && l.followUpIn < 0).length;
    const mineOpen = hq.leads.filter((l) => l.owner === me.id && open(l));
    const pipe = mineOpen.reduce((a, l) => a + l.value, 0);
    const pickup = c.calls ? Math.round((c.connected / c.calls) * 100) : 0;
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="desk-card px-4 py-3.5 sm:col-span-2 xl:col-span-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[12.5px] font-medium text-d-mute">Sales vs your target</p>
            <span className="text-[12px] font-semibold" style={{ color: pct >= pacePct ? "var(--d-ok)" : "var(--d-warn)" }}>
              {pct >= pacePct ? "Ahead of plan" : "Behind plan"}
            </span>
          </div>
          <p className="mt-1.5 flex items-baseline gap-2">
            <span className="tnum text-[28px] font-semibold leading-none tracking-[-0.025em]">{rupees(booked)}</span>
            <span className="tnum text-[12.5px] text-d-mute">of {rupees(target)}</span>
          </p>
          <div className="relative mt-3">
            <Meter value={pct} tone={pct >= pacePct ? "ok" : "warn"} />
            <span className="absolute -top-1 h-[14px] w-px bg-d-ink" style={{ left: `${pacePct}%` }} title={`Where you should be by today: ${pacePct}%`} />
          </div>
          <p className="mt-1.5 text-[12px] text-d-mute">
            {pct}% done · the line shows where you should be today
          </p>
        </div>
        <Metric label="Calls today" value={c.calls + logged} delta={`+${Math.round(c.calls * 0.12)}`} hint={`${c.connected} picked up (${pickup}%) · ${c.talk} min talking`} />
        <Metric label="Late follow-ups" value={overdue} delta={overdue > 3 ? `${overdue - 3} more than usual` : "on track"} good={overdue <= 3} hint="Oldest first in Follow-ups" onClick={() => toast("Open Follow-ups to clear them")} />
        <Metric label="Deals in progress" value={rupees(pipe)} hint={`${mineOpen.length} leads`} />
      </div>
    );
  }
  if (me.role === "delivery") {
    const builds = clientBuilds.filter((b) => (me.id === "neha" ? true : b.lead === me.id) && b.stage !== "Live");
    const coached = students.filter((s) => s.coach === me.id);
    const atRisk = coached.filter((s) => s.status === "At risk").length;
    const next = [...builds].sort((a, b) => a.goLiveIn - b.goLiveIn)[0];
    const avgAtt = Math.round(coached.reduce((a, s) => a + s.attendance, 0) / (coached.length || 1));
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label={me.id === "neha" ? "Client projects running" : "Client projects I lead"} value={builds.length} hint={`${rupees(builds.reduce((a, b) => a + b.value, 0))} in contracts`} />
        <Metric label="Next launch" value={next ? `${next.goLiveIn} days` : "—"} hint={next?.client} />
        <Metric label="My students" value={coached.length} delta="+38" hint="Batch 14 joined this week" />
        <Metric label="Missing classes" value={atRisk} delta={atRisk ? `${atRisk} flagged` : "none"} good={atRisk === 0} hint={`Under 45% attendance · average ${avgAtt}%`} />
      </div>
    );
  }
  if (me.role === "founder") {
    const mtd = october.booked;
    const pipe = hq.leads.filter(open).reduce((a, l) => a + l.value, 0);
    const inFlight = clientBuilds.filter((b) => b.stage !== "Live");
    const collected = clientBuilds.reduce((a, b) => a + b.paid, 0);
    const target = me.target ?? 1;
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="desk-card px-4 py-3.5 sm:col-span-2 xl:col-span-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[12.5px] font-medium text-d-mute">Company sales, October</p>
            <span className="text-[12px] font-semibold text-d-ok">+18% vs Sep</span>
          </div>
          <p className="mt-1.5 flex items-baseline gap-2">
            <span className="tnum text-[28px] font-semibold leading-none tracking-[-0.025em]">{rupees(mtd)}</span>
            <span className="tnum text-[12.5px] text-d-mute">of {rupees(target)}</span>
          </p>
          <Sparkline data={revenueDaily.slice(-DAY_OF_MONTH)} height={34} tone="accent" className="mt-2" />
        </div>
        <Metric label="Deals in progress" value={rupees(pipe)} delta="+₹6.4 L" hint={`${hq.leads.filter(open).length} leads with 5 advisors`} />
        <Metric label="Batch 14 sign-ups" value="1,248" delta="+31%" hint="61% attended · 312 stayed for Q&A" />
        <Metric label="Client projects running" value={inFlight.length} hint={`${inFlight.filter((b) => b.health !== "On track").length} need attention · ${rupees(collected)} of ${rupees(clientBuilds.reduce((a, b) => a + b.value, 0))} paid`} />
      </div>
    );
  }
  const mine = hq.tasks.filter((t) => t.owner === me.id);
  const done = mine.filter((t) => t.status === "Done").length;
  const extra: Record<string, { label: string; value: string; delta?: string; good?: boolean; hint: string }[]> = {
    meera: [
      { label: "Cost per lead today", value: "₹38", delta: "-₹6", good: true, hint: "Owner-story Reel" },
      { label: "Ad spend today", value: "₹41.8k", hint: "of ₹45k limit" },
      { label: "Workshop seats", value: "212", delta: "+14%", hint: "Batch 15 so far" },
    ],
    sahil: [
      { label: "Collected this month", value: "₹38.6 L", delta: "+9%", hint: "Razorpay + bank" },
      { label: "Still to collect", value: "₹14.2 L", delta: "₹2.1 L late", good: false, hint: "6 invoices" },
      { label: "Payouts to match", value: "4", hint: "Razorpay payouts with no invoice yet" },
    ],
  };
  const rows = extra[me.id] ?? [
    { label: "Advisors being hired", value: "7", delta: "+3", hint: "3 interviews this week" },
    { label: "Zoom seats used", value: "92%", delta: "almost full", good: false, hint: "Batch 14 busiest day" },
    { label: "Tools to renew", value: "3", hint: "Interakt, Zoom, Razorpay" },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Metric label="Open tasks" value={mine.length - done} delta={`${mine.filter((t) => t.dueIn < 0 && t.status !== "Done").length} late`} good={false} hint={`${done + 11} of ${me.target ?? 20} done this month`} />
      {rows.map((r) => (
        <Metric key={r.label} label={r.label} value={r.value} delta={r.delta} good={r.good} hint={r.hint} />
      ))}
    </div>
  );
}

/* ---------------- Role panels ---------------- */

function CallQueue({ me }: { me: Person }) {
  const hq = useHQ();
  const queue = hq.leads
    .filter((l) => l.owner === me.id && l.stage !== "Won" && l.stage !== "Lost")
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  return (
    <Panel
      title="Who to call next"
      sub="Your top 5 leads by AI rating, and why"
      icon={Phone}
      action={
        <Link href={hqHref("crm")} className="inline-flex items-center gap-1 text-[12.5px] font-medium text-d-accent hover:underline">
          Open Call List <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      }
      bodyClassName="px-2 pb-2 pt-1"
    >
      <ul className="divide-y divide-d-line">
        {queue.map((l, i) => (
          <li key={l.id} className="flex items-center gap-3 px-3 py-3">
            <span className="tnum w-4 text-[12px] text-d-mute">{i + 1}</span>
            <div
              className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-[10px] border"
              style={{ borderColor: `color-mix(in oklab, ${l.score >= 80 ? "var(--d-ok)" : "var(--d-warn)"} 40%, var(--d-line))` }}
              title={`AI rating: ${l.score} out of 100`}
            >
              <span className="tnum text-[14px] font-semibold leading-none">{l.score}</span>
              <span className="text-[9.5px] text-d-mute">/100</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 truncate text-[13.5px] font-medium">
                {l.name}
                <span className="font-normal text-d-mute">· {l.company}, {l.city}</span>
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 truncate text-[12px] text-d-mute">
                <Sparkles className="h-3 w-3 shrink-0 text-[var(--d-gold)]" />
                {leadReason(l)}
              </p>
            </div>
            <div className="hidden shrink-0 text-right md:block">
              <p className="tnum text-[12.5px] font-medium">{rupees(l.value)}</p>
              <p className="text-[11px] text-d-mute">{programById[l.interest].short}</p>
            </div>
            <span className="hidden w-[78px] shrink-0 text-right lg:block">
              {l.followUpIn < 0 ? <Pill tone="late">{-l.followUpIn}h late</Pill> : <Pill tone="neutral">{l.stage}</Pill>}
            </span>
            <Link
              href={`/hq/crm?lead=${l.id}`}
              onClick={() => hq.log(`started a call with ${l.name}, ${l.company}`, "info")}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[10px] bg-d-accent px-3 text-[12.5px] font-medium text-d-accent-ink hover:brightness-110"
            >
              <Phone className="h-3.5 w-3.5" /> Call {l.name.split(" ")[0]}
            </Link>
          </li>
        ))}
        {queue.length === 0 && <li className="px-3 py-8 text-center text-[13px] text-d-mute">No one to call right now. New leads will show up here once AI rates them.</li>}
      </ul>
    </Panel>
  );
}

function MyBuilds({ me }: { me: Person }) {
  const builds = clientBuilds.filter((b) => (me.id === "neha" ? true : b.lead === me.id) && b.stage !== "Live").sort((a, b) => a.goLiveIn - b.goLiveIn);
  const coached = students.filter((s) => s.coach === me.id && s.status === "At risk").slice(0, 4);
  return (
    <Panel
      title={me.id === "priya" ? "Students missing classes" : "My client projects"}
      sub={me.id === "priya" ? "Lowest attendance first" : "Next launch first"}
      action={
        <Link href={hqHref(me.id === "priya" ? "students" : "builds")} className="inline-flex items-center gap-1 text-[12.5px] font-medium text-d-accent hover:underline">
          {me.id === "priya" ? "Open Students" : "Open Client Projects"} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      {me.id === "priya" ? (
        <ul className="divide-y divide-d-line">
          {coached.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-2.5">
              <PersonAvatar name={s.name} size={30} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-medium">{s.name} <span className="font-normal text-d-mute">· {s.business}</span></p>
                <p className="text-[12px] text-d-mute">{programById[s.program].short} · {s.cohort}</p>
              </div>
              <div className="w-28">
                <Meter value={s.attendance} tone="late" />
                <p className="tnum mt-1 text-right text-[11.5px] text-d-mute">{s.attendance}% attended</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="space-y-3">
          {builds.map((b) => (
            <li key={b.id} className="grid grid-cols-[minmax(0,1fr)_120px_70px] items-center gap-4">
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-medium">{b.client}</p>
                <p className="truncate text-[12px] text-d-mute">{buildStageLabel[b.stage] ?? b.stage} · {b.modules.join(", ")}</p>
              </div>
              <div>
                <Meter value={b.progress} tone={b.health === "Blocked" ? "late" : b.health === "At risk" ? "warn" : "ok"} />
                <p className="tnum mt-1 text-[11.5px] text-d-mute">{b.progress}% · live in {b.goLiveIn} days</p>
              </div>
              <span className="text-right">
                <Pill tone={b.health === "Blocked" ? "late" : b.health === "At risk" ? "warn" : "ok"}>{b.health}</Pill>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function TeamBoard() {
  const hq = useHQ();
  const sales = team.filter((p) => p.role === "sales");
  const data = sales.map((p) => {
    const won = hq.leads.filter((l) => l.owner === p.id && l.stage === "Won").reduce((a, l) => a + l.value, 0);
    const v = (bookedBase[p.id] ?? 0) + won;
    const pct = Math.round((v / (p.target ?? 1)) * 100);
    return { label: p.first, sub: `${pct}% of ${rupees(p.target ?? 0)}`, value: v, tone: pct >= 65 ? ("ok" as const) : pct >= 45 ? ("warn" as const) : ("late" as const) };
  });
  const decisions = [
    { id: "d1", title: "Discount request: Rajesh Agarwal, Systems", sub: "Rohan asks for 12% off if he pays in full now", amount: "₹1.32 L" },
    { id: "d2", title: "Raise ad budget to ₹45k a day", sub: "Meera · owner-story Reel at ₹38 per lead", amount: "+₹8k a day" },
    { id: "d3", title: "Refund: Batch 13 student (medical)", sub: "Sahil · Launchpad, 2 sessions attended", amount: "₹24,999" },
  ];
  const [decided, setDecided] = React.useState<Record<string, "ok" | "no">>({});
  return (
    <Panel title="Sales by advisor" sub="Booked this month vs each person's target" icon={ArrowUpRight} action={<Link href={hqHref("revenue")} className="inline-flex items-center gap-1 text-[12.5px] font-medium text-d-accent hover:underline">Open Revenue <ArrowRight className="h-3.5 w-3.5" /></Link>}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <HBars data={data} format={rupees} />
        <div>
          <p className="mb-2 text-[12.5px] font-medium text-d-mute">Waiting for your decision</p>
          <ul className="space-y-2">
            {decisions.map((d) => (
              <li key={d.id} className={cn("rounded-[12px] border border-d-line p-3", decided[d.id] && "opacity-55")}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium leading-snug">{d.title}</p>
                    <p className="text-[11.5px] text-d-mute">{d.sub}</p>
                  </div>
                  <span className="tnum shrink-0 text-[12.5px] font-medium">{d.amount}</span>
                </div>
                <div className="mt-2 flex gap-1.5">
                  {decided[d.id] ? (
                    <Pill tone={decided[d.id] === "ok" ? "ok" : "late"}>{decided[d.id] === "ok" ? "Approved" : "Declined"}</Pill>
                  ) : (
                    <>
                      <Btn
                        size="sm"
                        variant="solid"
                        onClick={() => {
                          setDecided((c) => ({ ...c, [d.id]: "ok" }));
                          hq.log(`approved ${d.title.toLowerCase()}`, "ok");
                          hq.notify({ kind: "system", title: `Approved: ${d.title}`, body: d.sub }, { toast: false });
                          toast.success("Approved", { description: d.title });
                        }}
                      >
                        Approve
                      </Btn>
                      <Btn
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setDecided((c) => ({ ...c, [d.id]: "no" }));
                          hq.log(`declined ${d.title.toLowerCase()}`, "warn");
                          toast("Declined", { description: d.title });
                        }}
                      >
                        Decline
                      </Btn>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  );
}

function OpsDesk({ me }: { me: Person }) {
  const hq = useHQ();
  const items: Record<string, { id: string; label: string; sub: string }[]> = {
    meera: [
      { id: "m1", label: "Pause the ad 'Lookalike 3% · Pune'", sub: "₹94 per lead for 2 days" },
      { id: "m2", label: "Copy the owner-story Reel into the Batch 15 campaign", sub: "Cheapest leads this quarter" },
      { id: "m3", label: "Upload 3 testimonial cuts from Batch 12", sub: "Priya collected them" },
    ],
    sahil: [
      { id: "s1", label: "File GSTR-3B for September", sub: "2 days late" },
      { id: "s2", label: "Chase Skyline Realty milestone 2", sub: "₹78,000 · 6 days late" },
      { id: "s3", label: "Match 4 Razorpay payouts", sub: "₹1.9 L not matched yet" },
    ],
  };
  const list = items[me.id] ?? [
    { id: "a1", label: "Confirm 3 advisor interviews", sub: "Set up by the Hiring AI" },
    { id: "a2", label: "Book 3,000-seat Zoom licence", sub: "Before Batch 15 opens" },
    { id: "a3", label: "Renew Interakt WhatsApp plan", sub: "Expires 28 Oct" },
  ];
  const [done, setDone] = React.useState<string[]>([]);
  return (
    <Panel title="Today's checklist" sub="AI made this from last night's work. Tap to tick off." action={<AIMark />}>
      <ul className="space-y-1">
        {list.map((it) => {
          const on = done.includes(it.id);
          return (
            <li key={it.id}>
              <button
                type="button"
                onClick={() => {
                  setDone((c) => (on ? c.filter((x) => x !== it.id) : [...c, it.id]));
                  if (!on) {
                    hq.log(`checked off "${it.label}"`, "ok");
                    toast.success(it.label);
                  }
                }}
                className="flex w-full items-start gap-3 rounded-lg px-2 py-2 text-left hover:bg-d-sunk"
              >
                <span className={cn("mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border", on ? "border-d-accent bg-d-accent text-d-accent-ink" : "border-d-line")}>{on && <Check className="h-3 w-3" strokeWidth={3} />}</span>
                <span>
                  <span className={cn("block text-[13.5px]", on && "text-d-mute line-through")}>{it.label}</span>
                  <span className="block text-[12px] text-d-mute">{it.sub}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/* ---------------- Tasks ---------------- */

const prioTone = { P0: "late", P1: "warn", P2: "info", P3: "neutral" } as const;

function MyTasks({ me, tasks }: { me: Person; tasks: Task[] }) {
  const hq = useHQ();
  const [draft, setDraft] = React.useState("");
  const [showDone, setShowDone] = React.useState(false);
  const sorted = [...tasks].sort((a, b) => Number(a.status === "Done") - Number(b.status === "Done") || a.dueIn - b.dueIn || a.priority.localeCompare(b.priority));
  const visible = showDone ? sorted : sorted.filter((t) => t.status !== "Done");
  const doneCount = tasks.filter((t) => t.status === "Done").length;

  const toggle = (t: Task) => {
    const next = t.status === "Done" ? "Todo" : "Done";
    hq.updateTask(t.id, { status: next });
    if (next === "Done") {
      hq.log(`completed "${t.title}"`, "ok");
      toast.success("Marked as done", { description: t.title, action: { label: "Undo", onClick: () => hq.updateTask(t.id, { status: t.status }) } });
    }
  };
  const add = () => {
    const title = draft.trim();
    if (!title) return;
    const p: Task["priority"] = /urgent|asap|today|!/i.test(title) ? "P0" : "P2";
    const area: Task["area"] = me.role === "sales" ? "Sales" : me.role === "delivery" ? "Delivery" : me.id === "meera" ? "Marketing" : me.id === "sahil" ? "Finance" : "Ops";
    hq.addTask({ title: title.replace(/!+$/, ""), owner: me.id, priority: p, area, status: "Todo", dueIn: 0, due: "Today" });
    hq.log(`added a task: ${title}`, "info");
    toast.success("Task added", { description: `${priorityLabel[p]} · due today · also in Tasks` });
    setDraft("");
  };

  return (
    <Panel
      title="My tasks"
      sub={`${tasks.length - doneCount} to do · ${doneCount} done`}
      action={
        <>
          <Btn size="sm" variant="ghost" onClick={() => setShowDone((s) => !s)}>
            {showDone ? "Hide done" : "Show done"}
          </Btn>
          <Link href={hqHref("tasks")} className="text-[12.5px] font-medium text-d-accent hover:underline">
            Open Tasks
          </Link>
        </>
      }
      bodyClassName="px-3 pb-3 pt-2"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
        className="mx-2 mb-2 flex items-center gap-2 rounded-[12px] border border-dashed border-d-line px-3 focus-within:border-d-accent focus-within:border-solid"
      >
        <Plus className="h-4 w-4 shrink-0 text-d-mute" />
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a task for today (end with ! to mark it urgent)" className="h-10 min-w-0 flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-d-mute" />
        {draft && (
          <button type="submit" className="inline-flex items-center gap-1 text-[12px] font-medium text-d-accent">
            <CornerDownLeft className="h-3 w-3" /> Add
          </button>
        )}
      </form>
      <ul>
        {visible.map((t) => {
          const done = t.status === "Done";
          return (
            <li key={t.id} className="group flex items-center gap-3 rounded-[10px] px-2 py-2 hover:bg-d-sunk/70">
              <button type="button" onClick={() => toggle(t)} aria-label={done ? "Mark as not done" : "Mark as done"} className={cn("flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors", done ? "border-d-accent bg-d-accent text-d-accent-ink" : "border-d-line bg-d-panel hover:border-d-accent")}>
                {done && <Check className="h-3 w-3" strokeWidth={3} />}
              </button>
              <span className={cn("min-w-0 flex-1 truncate text-[13.5px]", done && "text-d-mute line-through")}>{t.title}</span>
              {t.aiDrafted && <AIMark label="AI" />}
              {t.subtasks && (
                <span className="tnum hidden text-[11.5px] text-d-mute sm:inline" title="Steps done">
                  {t.subtasks.filter((s) => s.done).length}/{t.subtasks.length}
                </span>
              )}
              <Pill tone={prioTone[t.priority]}>{priorityLabel[t.priority]}</Pill>
              <span className={cn("tnum hidden w-[86px] shrink-0 text-right text-[12px] sm:block", t.dueIn < 0 && !done ? "text-d-late" : "text-d-mute")}>
                <Clock className="mr-1 inline h-3 w-3" />
                {t.due}
              </span>
            </li>
          );
        })}
        {visible.length === 0 && <li className="px-2 py-6 text-center text-[13px] text-d-mute">All done. Add a task above or pick one the AI suggested.</li>}
      </ul>
    </Panel>
  );
}

/* ---------------- Overnight agents ---------------- */

function Overnight({ me }: { me: Person }) {
  const hq = useHQ();
  const runs = overnightByRole[me.role];
  const [seen, setSeen] = React.useState<string[]>([]);
  return (
    <Panel title="What AI did overnight" sub={`${runs.length} jobs between 1 and 8 AM, ${hq.activity.filter((a) => a.who === "agent").length} more since`} action={<AIMark />} bodyClassName="pt-2">
      <ol className="relative space-y-1 before:absolute before:bottom-4 before:left-[13px] before:top-4 before:w-px before:bg-d-line">
        {runs.map((r) => (
          <li key={r.id} className={cn("relative flex gap-3 rounded-[12px] py-2.5 pr-2", seen.includes(r.id) && "opacity-60")}>
            <span className="relative z-[1] mt-0.5">
              <PersonAvatar id="agent" size={27} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-2 text-[12.5px]">
                <span className="font-semibold">{r.agent}</span>
                <span className="text-[11.5px] text-d-mute">{r.at}</span>
              </p>
              <p className="mt-0.5 text-[13px] leading-snug text-d-ink/85">{r.text}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <Pill tone={r.tone}>{r.impact}</Pill>
                <Link href={r.href} onClick={() => setSeen((c) => [...c, r.id])} className="inline-flex items-center gap-0.5 text-[12px] font-medium text-d-accent hover:underline">
                  {r.cta} <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-3 flex flex-wrap gap-2 border-t border-d-line pt-3">
        <Btn size="sm" variant="soft" icon={Wand2} onClick={() => hq.openAsk("Summarise what AI did overnight and what needs me")}>
          What needs me?
        </Btn>
        <Btn
          size="sm"
          variant="ghost"
          onClick={() => {
            setSeen(runs.map((r) => r.id));
            toast("Marked all as seen");
            hq.log("reviewed what AI did overnight", "info");
          }}
        >
          Mark all as seen
        </Btn>
      </div>
    </Panel>
  );
}

/* ---------------- Quick access ---------------- */

const orderByRole: Record<Person["role"], string[]> = {
  founder: ["revenue", "builds", "accountability", "sales-reports", "agents", "roas", "tasks", "announcements", "followups", "students", "history", "library"],
  sales: ["crm", "followups", "qualifier", "sales-reports", "daily", "revenue", "tasks", "library", "rewards", "accountability", "announcements", "notifications"],
  delivery: ["builds", "students", "readiness", "tasks", "daily", "library", "agents", "accountability", "announcements", "history", "rewards", "notifications"],
  ops: ["tasks", "daily", "roas", "revenue", "rewards", "history", "agents", "accountability", "announcements", "library", "students", "notifications"],
};

function QuickAccess({ me }: { me: Person }) {
  const hq = useHQ();
  const open = hq.leads.filter((l) => l.stage !== "Won" && l.stage !== "Lost");
  const mtd = revenueDaily.slice(-DAY_OF_MONTH).reduce((a, b) => a + b, 0);
  const counts: Record<string, { v: string; hot?: boolean }> = {
    crm: { v: `${(me.role === "sales" ? open.filter((l) => l.owner === me.id) : open).length} to call` },
    followups: { v: `${open.filter((l) => l.followUpIn < 0).length} late`, hot: true },
    qualifier: { v: `${hq.leads.filter((l) => l.stage === "New").length} to rate` },
    "sales-reports": { v: "4 of 5 sent" },
    roas: { v: "₹3.8 back per ₹1" },
    revenue: { v: `${rupees(mtd)} this month` },
    builds: { v: `${clientBuilds.filter((b) => b.stage !== "Live").length} running` },
    students: { v: `${students.length} students` },
    readiness: { v: `${students.filter((s) => !Object.values(s.access).every(Boolean)).length} not set up`, hot: true },
    tasks: { v: `${hq.tasks.filter((t) => t.owner === me.id && t.status !== "Done").length} yours open` },
    daily: { v: "Due 7 PM" },
    history: { v: "214 reports" },
    rewards: { v: "1,240 pts" },
    agents: { v: "6 working" },
    library: { v: "86 items" },
    accountability: { v: "31 goals this week" },
    announcements: { v: `${hq.announcements.filter((a) => !a.acks.includes(me.id) && a.by !== me.id).length} to read` },
    notifications: { v: `${hq.notifications.filter((n) => !n.read).length} unread`, hot: true },
  };
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {orderByRole[me.role].map((id) => {
        const m = hqModuleById[id];
        if (!m) return null;
        const Icon = m.icon;
        const c = counts[id];
        return (
          <Link key={id} href={hqHref(id)} className="desk-card group flex min-w-0 flex-col gap-3 p-3.5 transition-all hover:-translate-y-0.5 hover:border-[color-mix(in_oklab,var(--d-accent)_30%,var(--d-line))]">
            <div className="flex items-center justify-between">
              <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-d-sunk text-d-ink/80 transition-colors group-hover:bg-d-soft group-hover:text-d-accent">
                <Icon className="h-4 w-4" strokeWidth={1.8} />
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-d-mute opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-medium">{m.label}</p>
              <p className={cn("mt-0.5 truncate text-[12px]", c?.hot ? "text-d-late" : "text-d-mute")}>{c?.v}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
