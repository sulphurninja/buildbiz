"use client";

import * as React from "react";
import { toast } from "sonner";
import { AlertOctagon, Check, Clock, Loader2, MessageCircle, RefreshCw, Send, ShieldCheck, Wand2, X } from "lucide-react";
import {
  AgentNote,
  AIMark,
  Btn,
  Checklist,
  Countdown,
  HBars,
  inputClass,
  Meter,
  Metric,
  PageHeader,
  Panel,
  PersonAvatar,
  PersonChip,
  Pill,
  SearchBox,
  Segmented,
} from "../kit";
import type { Tone } from "../../desk/types";
import { useHQ } from "../store";
import { programById, students } from "../data";
import type { Student } from "../types";

type Item = keyof Student["access"];
type CellState = "granted" | "pending" | "failed" | "sending";

const ITEMS: { id: Item; label: string; short: string; via: string }[] = [
  { id: "zoom", label: "Zoom link", short: "Zoom", via: "Zoom webinar panel" },
  { id: "community", label: "Community", short: "Community", via: "Circle invite" },
  { id: "portal", label: "Learning portal", short: "Portal", via: "portal invite email" },
  { id: "blueprint", label: "Blueprint pack", short: "Blueprint", via: "email + WhatsApp PDF" },
  { id: "whatsapp", label: "WhatsApp group", short: "WhatsApp", via: "WhatsApp group invite" },
];
const COHORTS = [
  { id: "Oct '26 · Batch 14", short: "Batch 14" },
  { id: "Sep '26 · Batch 13", short: "Batch 13" },
  { id: "Aug '26 · Batch 12", short: "Batch 12" },
  { id: "Jul '26 · Batch 11", short: "Batch 11" },
];
const NEXT_SESSION: Record<string, { title: string; when: string; inHours: number; host: string }> = {
  "Oct '26 · Batch 14": { title: "Implementation Clinic, live", when: "Wed 22 Oct · 7:00 PM IST", inHours: 46.2, host: "amit" },
  "Sep '26 · Batch 13": { title: "Week 6 · Hiring SOPs", when: "Wed 22 Oct · 8:00 PM IST", inHours: 47.2, host: "neha" },
  "Aug '26 · Batch 12": { title: "Demo day rehearsal", when: "Fri 24 Oct · 6:30 PM IST", inHours: 93.7, host: "vikram" },
  "Jul '26 · Batch 11": { title: "Alumni office hours", when: "Sat 25 Oct · 11:00 AM IST", inHours: 110.2, host: "priya" },
};

function hash(n: number, salt = 7) {
  let t = Math.imul(n + 1, 0x9e3779b1) ^ Math.imul(salt + 3, 0x85ebca6b);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const idx = (s: Student) => Number(s.id.slice(2)) - 10421;

function seedCells() {
  const out: Record<string, Record<Item, CellState>> = {};
  for (const s of students) {
    const row = {} as Record<Item, CellState>;
    ITEMS.forEach((it, i) => {
      row[it.id] = s.access[it.id] ? "granted" : hash(idx(s) * 7 + i, 77) > 0.62 && it.id !== "blueprint" ? "failed" : "pending";
    });
    out[s.id] = row;
  }
  return out;
}

/** Why a delivery failed, what was attempted and what the agent suggests instead. */
function failure(s: Student, item: Item) {
  const user = s.email.split("@")[0];
  const domain = s.email.split("@")[1];
  const digits = s.phone.replace(/\D/g, "").slice(2);
  switch (item) {
    case "portal":
      return { reason: "Email bounced: this inbox doesn't exist", tried: `${user}@${domain.replace(/\.in$/, ".com")}`, fix: s.email, source: "payment receipt", kind: "email" as const };
    case "community":
      return { reason: "Community invite bounced", tried: `${user.replace(".", "")}@gmial.com`, fix: s.email, source: "workshop registration form", kind: "email" as const };
    case "whatsapp":
      return { reason: "Wrong number: not on WhatsApp", tried: `+91 ${digits.slice(0, 9)}`, fix: s.phone, source: "lead record", kind: "phone" as const };
    case "zoom":
      return { reason: "Registered twice on Zoom, so no link was sent", tried: s.email, fix: s.email, source: "Zoom duplicate check", kind: "email" as const };
    default:
      return { reason: "File too big to email (over 25 MB)", tried: s.email, fix: s.email, source: "Google Drive link option", kind: "email" as const };
  }
}

const CELL_TONE: Record<CellState, Tone> = { granted: "ok", pending: "warn", failed: "late", sending: "info" };
const CELL_LABEL: Record<CellState, string> = { granted: "Done", pending: "Not sent yet", failed: "Didn't reach", sending: "Sending" };

export default function AccessReadiness() {
  const hq = useHQ();
  const [cohort, setCohort] = React.useState(COHORTS[0].id);
  const [cells, setCells] = React.useState(seedCells);
  const [picked, setPicked] = React.useState<Set<string>>(new Set());
  const [view, setView] = React.useState<"all" | "notready" | "failed">("all");
  const [tab, setTab] = React.useState<"students" | "problems">("students");
  const [q, setQ] = React.useState("");
  const [fixes, setFixes] = React.useState<Record<string, string>>({});
  const [checking, setChecking] = React.useState(false);
  const timers = React.useRef<number[]>([]);

  React.useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  const roster = students.filter((s) => s.cohort === cohort);
  const ready = (s: Student) => ITEMS.every((it) => cells[s.id][it.id] === "granted");
  const rows = roster.filter((s) => {
    if (q && !`${s.name} ${s.business} ${s.phone} ${s.email}`.toLowerCase().includes(q.toLowerCase())) return false;
    if (view === "notready") return !ready(s);
    if (view === "failed") return ITEMS.some((it) => cells[s.id][it.id] === "failed");
    return true;
  });

  const pct = (list: Student[], item?: Item) => {
    const its = item ? [item] : ITEMS.map((i) => i.id);
    const total = list.length * its.length;
    const ok = list.reduce((a, s) => a + its.filter((i) => cells[s.id][i] === "granted").length, 0);
    return total ? Math.round((ok / total) * 100) : 0;
  };
  const count = (list: Student[], state: CellState, item?: Item) => list.reduce((a, s) => a + (item ? (cells[s.id][item] === state ? 1 : 0) : ITEMS.filter((i) => cells[s.id][i.id] === state).length), 0);

  /** Deliver: cells flip to "sending", then land as granted a beat later. */
  function deliver(targets: { sid: string; item: Item }[], label: string) {
    if (!targets.length) {
      toast("Nothing to send", { description: "Everyone you picked already has it." });
      return;
    }
    setCells((cur) => {
      const next = { ...cur };
      targets.forEach(({ sid, item }) => {
        next[sid] = { ...next[sid], [item]: "sending" };
      });
      return next;
    });
    const t = window.setTimeout(() => {
      setCells((cur) => {
        const next = { ...cur };
        targets.forEach(({ sid, item }) => {
          if (next[sid][item] === "sending") next[sid] = { ...next[sid], [item]: "granted" };
        });
        return next;
      });
      toast.success(label, { description: `${targets.length} delivered` });
    }, 1300);
    timers.current.push(t);
    hq.log(`${label.toLowerCase()} (${targets.length})`, "ok");
  }

  function grantItem(item: Item, includeFailed = false) {
    const targets = roster.filter((s) => cells[s.id][item] === "pending" || (includeFailed && cells[s.id][item] === "failed")).map((s) => ({ sid: s.id, item }));
    deliver(targets, `${ITEMS.find((i) => i.id === item)?.label} sent`);
  }

  function bulk(mode: "grant" | "resend") {
    const ids = [...picked];
    const targets = ids.flatMap((sid) => ITEMS.filter((it) => (mode === "grant" ? cells[sid][it.id] === "pending" : cells[sid][it.id] !== "granted")).map((it) => ({ sid, item: it.id })));
    deliver(targets, mode === "grant" ? `Sent waiting items to ${ids.length} students` : `Sent everything missing to ${ids.length} students`);
    setPicked(new Set());
  }

  function recheck() {
    setChecking(true);
    const t = window.setTimeout(() => {
      setChecking(false);
      toast("All checked", { description: `Checked Zoom, community, portal, WhatsApp and email for ${roster.length} students. Nothing else went wrong.` });
    }, 1500);
    timers.current.push(t);
  }

  const failures = roster.flatMap((s) => ITEMS.filter((it) => cells[s.id][it.id] === "failed").map((it) => ({ s, item: it, f: failure(s, it.id) })));
  const blueprintPending = count(roster, "pending", "blueprint");
  const allBlueprintPending = students.reduce((a, s) => a + (cells[s.id].blueprint === "pending" ? 1 : 0), 0);
  const session = NEXT_SESSION[cohort];
  const short = COHORTS.find((c) => c.id === cohort)?.short ?? "";
  const typoFixable = failures.filter((x) => (x.f.kind === "email" && x.f.tried !== x.f.fix) || x.f.kind === "phone");

  const notReadyCount = roster.filter((s) => !ready(s)).length;
  const failedRows = roster.filter((s) => ITEMS.some((it) => cells[s.id][it.id] === "failed")).length;

  return (
    <div>
      <PageHeader
        icon={ShieldCheck}
        title="Student Setup"
        sub="Make sure every student has Zoom, community, portal, blueprint and WhatsApp before the next live class."
        actions={
          <>
            <Btn icon={MessageCircle} onClick={() => hq.openAsk(`Who in ${short} still can't join the next session, and why?`)}>
              Ask AI
            </Btn>
            <Btn variant="solid" icon={checking ? Loader2 : RefreshCw} onClick={recheck} disabled={checking} className={checking ? "[&_svg]:animate-spin" : ""}>
              {checking ? "Checking…" : "Check everything again"}
            </Btn>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Segmented
          value={cohort}
          onChange={(v) => {
            setCohort(v);
            setPicked(new Set());
          }}
          options={COHORTS.map((c) => ({ value: c.id, label: c.short, count: pct(students.filter((s) => s.cohort === c.id)) }))}
        />
        <span className="text-[12.5px] text-d-mute">Number shows % set up in each batch</span>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric label={`${short} set up`} value={`${pct(roster)}%`} hint={`${count(roster, "pending")} items still to send`} />
        <Metric label="Students fully set up" value={`${roster.filter(ready).length}/${roster.length}`} hint="have all 5 things" />
        <Metric label="Didn't reach them" value={failures.length} delta={failures.length ? "needs fixing" : undefined} good={false} hint="bounced email or wrong number" onClick={() => setTab("problems")} />
        <div className="desk-card min-w-0 px-4 py-3.5">
          <p className="text-[12.5px] font-medium text-d-mute">Next live class</p>
          <div className="mt-1.5 text-[22px] leading-none [&_span]:!text-[22px]">
            <Countdown key={cohort} inHours={session.inHours} compact />
          </div>
          <p className="mt-1.5 truncate text-[12px] text-d-mute">{session.when}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <AgentNote
          title={allBlueprintPending ? `${allBlueprintPending} blueprint packs not sent yet${blueprintPending ? `, ${blueprintPending} in ${short}` : ""}. Send them now?` : "Every blueprint pack has been sent"}
          action={
            allBlueprintPending ? (
              <>
                <Btn
                  size="sm"
                  variant="solid"
                  icon={Send}
                  onClick={() =>
                    deliver(
                      students.filter((s) => cells[s.id].blueprint === "pending").map((s) => ({ sid: s.id, item: "blueprint" as Item })),
                      "Blueprint packs sent",
                    )
                  }
                >
                  Send all {allBlueprintPending}
                </Btn>
                {blueprintPending > 0 && (
                  <Btn size="sm" onClick={() => grantItem("blueprint")}>
                    Send to {short} only
                  </Btn>
                )}
              </>
            ) : undefined
          }
        >
          {allBlueprintPending
            ? "The 48-page Business OS blueprint goes out as a Google Drive link by email and a PDF on WhatsApp, with each student's business name on it. Sending now beats the 11:30 PM deadline Amit announced."
            : "Every student has opened or downloaded their pack."}
        </AgentNote>
        <AgentNote
          title={typoFixable.length ? `AI can fix ${typoFixable.length} of ${failures.length} problems for you` : "No problems AI can fix on its own"}
          action={
            typoFixable.length ? (
              <Btn
                size="sm"
                variant="solid"
                icon={Wand2}
                onClick={() => {
                  deliver(
                    typoFixable.map((x) => ({ sid: x.s.id, item: x.item.id })),
                    "Contacts corrected and sent again",
                  );
                }}
              >
                Fix and send again ({typoFixable.length})
              </Btn>
            ) : undefined
          }
        >
          AI checked each bounced email or wrong number against the payment receipt, the workshop form and the lead record. Every correction is noted on the student&apos;s profile.
        </AgentNote>
      </div>

      <Panel className="mt-5" title="Progress by item" sub={`${short} · send everything still waiting in one click`}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {ITEMS.map((it) => {
            const p = pct(roster, it.id);
            const pend = count(roster, "pending", it.id);
            const fail = count(roster, "failed", it.id);
            return (
              <div key={it.id} className="rounded-[12px] border border-d-line p-3.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-[13px] font-semibold">{it.label}</span>
                  <span className="tnum text-[22px] font-semibold leading-none">{p}%</span>
                </div>
                <Meter className="mt-2" value={p} tone={p >= 95 ? "ok" : p >= 80 ? "warn" : "late"} />
                <p className="mt-2 text-[12px] text-d-mute">
                  {pend} to send · {fail} didn&apos;t reach · by {it.via}
                </p>
                <div className="mt-2.5 flex gap-1.5">
                  <Btn size="sm" variant={pend ? "solid" : "outline"} disabled={!pend} onClick={() => grantItem(it.id)}>
                    Send {pend || ""}
                  </Btn>
                  <Btn size="sm" disabled={!fail} onClick={() => grantItem(it.id, true)}>
                    Try again
                  </Btn>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <div className="mb-3">
            <Segmented
              value={tab}
              onChange={setTab}
              options={[
                { value: "students", label: "Every student", count: roster.length },
                { value: "problems", label: "Problems to fix", count: failures.length },
              ]}
            />
          </div>

          {tab === "students" ? (
            <Panel
              title="Who has what"
              sub="Click a grey or red icon to send it. Tick students to send in bulk."
              action={
                <Segmented
                  size="sm"
                  value={view}
                  onChange={setView}
                  options={[
                    { value: "all", label: "All", count: roster.length },
                    { value: "notready", label: "Not set up", count: notReadyCount },
                    { value: "failed", label: "Didn't reach", count: failedRows },
                  ]}
                />
              }
            >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <SearchBox value={q} onChange={setQ} placeholder={`Search ${short} by name, business, phone`} className="w-full sm:w-72" />
                <div className="ml-auto flex items-center gap-3 text-[12px] text-d-mute">
                  {(["granted", "pending", "failed"] as const).map((st) => (
                    <span key={st} className="inline-flex items-center gap-1.5">
                      <CellIcon state={st} small /> {CELL_LABEL[st]}
                    </span>
                  ))}
                </div>
              </div>
              {picked.size > 0 && (
                <div className="desk-rise mb-2 flex flex-wrap items-center gap-2 rounded-xl bg-d-soft px-3 py-2 text-[12.5px] text-d-accent">
                  <span className="font-medium">{picked.size} selected</span>
                  <Btn size="sm" variant="solid" onClick={() => bulk("grant")}>
                    Send what&apos;s waiting
                  </Btn>
                  <Btn size="sm" onClick={() => bulk("resend")}>
                    Send everything missing
                  </Btn>
                  <Btn size="sm" variant="ghost" onClick={() => setPicked(new Set())}>
                    Clear selection
                  </Btn>
                </div>
              )}
              <div className="desk-scroll -mx-5 max-h-[1010px] overflow-auto px-5">
                <table className="w-full min-w-[640px] border-collapse text-[13px]">
                  <thead className="sticky top-0 z-[1] bg-d-panel">
                    <tr className="border-b border-d-line text-left">
                      <th className="w-8 pb-2">
                        <input
                          type="checkbox"
                          aria-label="Select all"
                          checked={rows.length > 0 && rows.every((r) => picked.has(r.id))}
                          onChange={(e) => setPicked(e.target.checked ? new Set(rows.map((r) => r.id)) : new Set())}
                          className="h-4 w-4 accent-[var(--d-accent)]"
                        />
                      </th>
                      <th className="pb-2 text-[12px] font-medium text-d-mute">Student</th>
                      {ITEMS.map((it) => (
                        <th key={it.id} className="pb-2 text-center text-[12px] font-medium text-d-mute">
                          {it.short}
                          <span className="tnum block text-[11px] font-normal">{pct(rows, it.id)}%</span>
                        </th>
                      ))}
                      <th className="pb-2 text-right text-[12px] font-medium text-d-mute">Done</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((s) => {
                      const done = ITEMS.filter((it) => cells[s.id][it.id] === "granted").length;
                      return (
                        <tr key={s.id} className={`border-b border-d-line/70 last:border-0 ${picked.has(s.id) ? "bg-d-soft/50" : "hover:bg-d-sunk/50"}`}>
                          <td className="py-2">
                            <input
                              type="checkbox"
                              aria-label={`Select ${s.name}`}
                              checked={picked.has(s.id)}
                              onChange={() =>
                                setPicked((cur) => {
                                  const next = new Set(cur);
                                  if (next.has(s.id)) next.delete(s.id);
                                  else next.add(s.id);
                                  return next;
                                })
                              }
                              className="h-4 w-4 accent-[var(--d-accent)]"
                            />
                          </td>
                          <td className="py-2 pr-3">
                            <span className="flex items-center gap-2">
                              <PersonAvatar name={s.name} size={26} />
                              <span className="min-w-0">
                                <span className="block truncate text-[13px] font-medium">{s.name}</span>
                                <span className="block truncate text-[11.5px] text-d-mute">
                                  {s.business} · {programById[s.program].short}
                                </span>
                              </span>
                            </span>
                          </td>
                          {ITEMS.map((it) => {
                            const st = cells[s.id][it.id];
                            const f = st === "failed" ? failure(s, it.id) : null;
                            return (
                              <td key={it.id} className="py-2 text-center">
                                <button
                                  type="button"
                                  disabled={st === "granted" || st === "sending"}
                                  title={st === "granted" ? `${it.label}: done` : st === "pending" ? `${it.label}: not sent yet. Click to send` : st === "failed" ? `${f?.reason}. Click to try again` : "Sending…"}
                                  onClick={() => deliver([{ sid: s.id, item: it.id }], `${it.label} sent to ${s.name.split(" ")[0]}`)}
                                  className="inline-flex rounded-md p-1 transition-transform enabled:hover:scale-110"
                                >
                                  <CellIcon state={st} />
                                </button>
                              </td>
                            );
                          })}
                          <td className="py-2 text-right">
                            <span className={`tnum text-[12px] ${done === 5 ? "text-d-ok" : "text-d-mute"}`}>{done}/5</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {rows.length === 0 && <p className="py-10 text-center text-[13px] text-d-mute">Everyone in this view is set up.</p>}
              </div>
            </Panel>
          ) : (
            <Panel
              title="Problems to fix"
              sub={`${failures.length} items in ${short} didn't reach the student. Correct the contact and send again.`}
              icon={AlertOctagon}
              action={
                failures.length ? (
                  <Btn size="sm" icon={Send} onClick={() => deliver(failures.map((x) => ({ sid: x.s.id, item: x.item.id })), "Sent again")}>
                    Send all {failures.length} again
                  </Btn>
                ) : undefined
              }
            >
              {failures.length === 0 ? (
                <p className="rounded-xl border border-dashed border-d-line px-4 py-8 text-center text-[13px] text-d-mute">Nothing to fix in {short}.</p>
              ) : (
                <ul className="grid gap-2.5 lg:grid-cols-2">
                  {failures.map(({ s, item, f }) => {
                    const key = `${s.id}-${item.id}`;
                    const value = fixes[key] ?? f.fix;
                    return (
                      <li key={key} className="rounded-[12px] border border-d-line p-3">
                        <div className="flex items-start justify-between gap-2">
                          <span className="min-w-0">
                            <span className="block truncate text-[13.5px] font-semibold">
                              {s.name} <span className="font-normal text-d-mute">· {item.label}</span>
                            </span>
                            <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-d-late">
                              <X className="h-3 w-3" /> {f.reason}
                            </span>
                            <span className="mt-0.5 block truncate text-[12px] text-d-mute line-through">{f.tried}</span>
                          </span>
                          <Pill tone="late">Didn&apos;t reach</Pill>
                        </div>
                        <div className="mt-2.5 flex items-center gap-2">
                          <input value={value} onChange={(e) => setFixes((cur) => ({ ...cur, [key]: e.target.value }))} aria-label={`Correct contact for ${s.name}`} className={`${inputClass} h-8 text-[12px]`} />
                          <Btn size="sm" variant="solid" onClick={() => deliver([{ sid: s.id, item: item.id }], `Fixed and sent again to ${s.name.split(" ")[0]}`)}>
                            Fix and send
                          </Btn>
                        </div>
                        {value === f.fix && f.tried !== f.fix && (
                          <p className="mt-1.5 inline-flex items-center gap-1.5 text-[12px] text-d-mute">
                            <AIMark label="AI suggestion" /> from the {f.source}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          )}
        </div>

        <div className="space-y-5">
          <PreSession key={cohort} cohort={cohort} roster={roster} readyPct={pct(roster)} failures={failures.length} />
          <Panel title="Set up, batch by batch" sub="All 5 items · click a batch to open it">
            <HBars
              max={100}
              format={(v) => `${v}%`}
              onSelect={(l) => setCohort(COHORTS.find((c) => c.short === l)?.id ?? cohort)}
              data={COHORTS.map((c) => {
                const l = students.filter((s) => s.cohort === c.id);
                const p = pct(l);
                return { label: c.short, value: p, sub: `${l.filter(ready).length}/${l.length} fully set up`, tone: (p >= 90 ? "ok" : p >= 80 ? "warn" : "late") as Tone };
              })}
            />
            <details className="mt-5 border-t border-d-line pt-3">
              <summary className="cursor-pointer list-none text-[13px] font-medium text-d-ink">Show Batch 14 workshop numbers (1,248 signed up)</summary>
              <HBars
                max={1248}
                format={(v) => v.toLocaleString("en-IN")}
                data={[
                  { label: "Got the Zoom link", value: 1231, tone: "ok" },
                  { label: "Joined WhatsApp group", value: 1176, tone: "ok" },
                  { label: "Opened 1-hour reminder", value: 1042, tone: "warn" },
                  { label: "Downloaded blueprint", value: 688, tone: "warn" },
                ]}
              />
            </details>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function CellIcon({ state, small }: { state: CellState; small?: boolean }) {
  const size = small ? "h-4 w-4" : "h-6 w-6";
  const icon = small ? "h-2.5 w-2.5" : "h-3.5 w-3.5";
  const color = `var(--d-${CELL_TONE[state]})`;
  return (
    <span className={`inline-flex ${size} items-center justify-center rounded-full`} style={{ color, background: `color-mix(in oklab, ${color} 14%, transparent)` }}>
      {state === "granted" && <Check className={icon} strokeWidth={3} />}
      {state === "pending" && <Clock className={icon} strokeWidth={2.4} />}
      {state === "failed" && <X className={icon} strokeWidth={3} />}
      {state === "sending" && <Loader2 className={`${icon} animate-spin`} strokeWidth={2.4} />}
    </span>
  );
}

function PreSession({ cohort, roster, readyPct, failures }: { cohort: string; roster: Student[]; readyPct: number; failures: number }) {
  const hq = useHQ();
  const session = NEXT_SESSION[cohort];
  const [items, setItems] = React.useState(() => [
    { id: "c1", label: "Zoom webinar scheduled, practice room on", sub: "Webinar ID 864 2210 5531", done: true },
    { id: "c2", label: "Links sent to the hosts", sub: "Amit, Neha, Priya as co-hosts", done: true },
    { id: "c3", label: "WhatsApp reminder to the batch, 1 day before", sub: "Hindi reminder message", done: true },
    { id: "c4", label: "Reminder with the join link, 1 hour before", sub: "Scheduled to go out automatically", done: false },
    { id: "c5", label: "Slides and worksheet uploaded to the portal", sub: "Implementation workbook v3", done: false },
    { id: "c6", label: "Recording saves to the portal automatically", sub: "Ready on the portal within 2 hours", done: true },
    { id: "c7", label: "Hindi Q&A moderator assigned", sub: "Priya on chat, Imran on Q&A", done: false },
    { id: "c8", label: "Every student set up", sub: `${readyPct}% now · ${failures} problems to fix`, done: readyPct >= 98 },
  ]);
  const left = items.filter((i) => !i.done);
  return (
    <Panel title="Before the live class" sub={`${session.title} · ${session.when}`} icon={Clock}>
      <div className="mb-3 flex items-center justify-between rounded-[12px] bg-d-sunk/70 px-3.5 py-3">
        <div>
          <p className="text-[12.5px] font-medium text-d-mute">Starts in</p>
          <div className="mt-1 [&>span]:!text-[26px]">
            <Countdown inHours={session.inHours} />
          </div>
        </div>
        <PersonChip id={session.host} sub="Host" />
      </div>
      <Checklist items={items} onToggle={(id) => setItems((cur) => cur.map((i) => (i.id === id ? { ...i, done: !i.done } : i)))} />
      {left.length > 0 && (
        <AgentNote
          className="mt-3"
          title={`${left.length} things left before the class`}
          action={
            <Btn
              size="sm"
              variant="solid"
              onClick={() => {
                left.forEach((i) => hq.addTask({ title: `${session.title}: ${i.label}`, owner: i.id === "c7" ? "priya" : "aditya", status: "Todo", priority: "P1", due: "Tomorrow", dueIn: 1, area: "Delivery", aiDrafted: true }));
                toast.success(`${left.length} tasks created`, { description: `Due before ${session.when}` });
              }}
            >
              Turn the rest into tasks
            </Btn>
          }
        >
          {left.map((i) => i.label.split(",")[0]).join("; ")}. {roster.length} students in this batch.
        </AgentNote>
      )}
    </Panel>
  );
}
