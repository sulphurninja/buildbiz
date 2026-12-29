"use client";

import * as React from "react";
import { Download, RefreshCw, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Empty, PageHeader, StatusPill, inr, when } from "@/components/admin/kit";
import { useAdmin } from "@/components/admin/shell";
import { campaignOf, sourceOf, useEvents, type TrackedEvent } from "@/components/admin/use-events";
import { PAGE_KEYS, type PageKey } from "@/lib/site-config";

const csvCell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@]/.test(s)) s = `'${s}`; // keep spreadsheets from running it as a formula
  return `"${s.replace(/"/g, '""')}"`;
};

function Detail({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-3 border-b py-2.5 text-sm last:border-b-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={`break-words ${mono ? "font-mono text-[13px]" : ""}`}>{value || <span className="text-muted-foreground/60">—</span>}</dd>
    </div>
  );
}

export default function Leads() {
  const { draft } = useAdmin();
  const { events, error, reload, setEvents } = useEvents();
  const [type, setType] = React.useState<"purchase" | "click">("purchase");
  const [page, setPage] = React.useState("all");
  const [q, setQ] = React.useState("");
  const [open, setOpen] = React.useState<TrackedEvent | null>(null);
  const pageName = (k: string) => ((PAGE_KEYS as readonly string[]).includes(k) ? draft.pages[k as PageKey].name : k || "Unknown");

  const rows = (events ?? []).filter((e) => {
    if (e.type !== type) return false;
    if (page !== "all" && e.page !== page) return false;
    if (!q.trim()) return true;
    const hay = [e.paymentId, e.name, e.email, e.phone, e.source, campaignOf(e), sourceOf(e), e.utm.utm_medium, e.utm.utm_content].join(" ").toLowerCase();
    return hay.includes(q.trim().toLowerCase());
  });
  const count = (t: "purchase" | "click") => (events ?? []).filter((e) => e.type === t).length;

  function exportCsv() {
    const head = ["When", "Type", "Page", "Button", "Payment ID", "Status", "Name", "Email", "Phone", "Amount", "Source", "Medium", "Campaign", "Content", "Term", "First source", "First campaign", "Landing URL", "Referrer"];
    const lines = rows.map((e) =>
      [e.createdAt, e.type, pageName(e.page), e.source, e.paymentId, e.status, e.name, e.email, e.phone, e.amount ?? "", sourceOf(e), e.utm.utm_medium, e.utm.utm_campaign, e.utm.utm_content, e.utm.utm_term, e.firstTouch.utm_source, e.firstTouch.utm_campaign, e.landingUrl, e.referrer].map(csvCell).join(","),
    );
    const blob = new Blob(["\ufeff" + [head.map(csvCell).join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `buildbiz-${type === "purchase" ? "purchases" : "register-clicks"}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function remove(e: TrackedEvent) {
    const r = await fetch(`/api/admin/events?id=${e.id}`, { method: "DELETE" }).catch(() => null);
    if (!r?.ok) return toast.error("Could not delete. Please try again.");
    setEvents((all) => (all ?? []).filter((x) => x.id !== e.id));
    setOpen(null);
    toast.success("Deleted.");
  }

  return (
    <>
      <PageHeader
        title="Leads"
        description="Every payment and every Register click, with the campaign that brought it."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => void reload()}>
              <RefreshCw className="size-3.5" /> Refresh
            </Button>
            <Button size="sm" onClick={exportCsv} disabled={!rows.length}>
              <Download className="size-3.5" /> Export CSV
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Tabs value={type} onValueChange={(v) => setType(v as "purchase" | "click")}>
          <TabsList>
            <TabsTrigger value="purchase">
              Purchases <span className="tabular ml-1.5 text-muted-foreground">{count("purchase")}</span>
            </TabsTrigger>
            <TabsTrigger value="click">
              Register clicks <span className="tabular ml-1.5 text-muted-foreground">{count("click")}</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative ml-auto w-full max-w-64">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search leads" placeholder="Search payment, email, campaign…" className="pl-8" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Select value={page} onValueChange={setPage}>
          <SelectTrigger className="w-44" aria-label="Filter by page">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All pages</SelectItem>
            {PAGE_KEYS.map((k) => (
              <SelectItem key={k} value={k}>
                {draft.pages[k].name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
        {error ? (
          <Empty title="Couldn't load leads" description={error} />
        ) : !events ? (
          <div className="space-y-3 p-5">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-9" />
            ))}
          </div>
        ) : !rows.length ? (
          <Empty
            title={type === "purchase" ? "No purchases yet" : "No Register clicks yet"}
            description={type === "purchase" ? "Purchases appear here when Razorpay sends a buyer back to the thank-you page." : "Clicks appear here when someone presses a Register button."}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>{type === "purchase" ? "Payment" : "Button"}</TableHead>
                {type === "purchase" && <TableHead>Buyer</TableHead>}
                <TableHead>Page</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Campaign</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.slice(0, 500).map((e) => (
                <TableRow key={e.id} className="cursor-pointer" onClick={() => setOpen(e)}>
                  <TableCell className="tabular whitespace-nowrap text-muted-foreground">{when(e.createdAt)}</TableCell>
                  <TableCell>
                    {type === "purchase" ? (
                      <span className="flex items-center gap-2">
                        <span className="font-mono text-[13px]">{e.paymentId || "—"}</span>
                        {e.status === "captured" ? <StatusPill tone="good">Paid</StatusPill> : e.status && e.status !== "reported" ? <StatusPill tone="warn">{e.status}</StatusPill> : null}
                      </span>
                    ) : (
                      <span className="font-mono text-[13px]">{e.source || "—"}</span>
                    )}
                  </TableCell>
                  {type === "purchase" && (
                    <TableCell>
                      {e.email || e.phone ? (
                        <>
                          <p className="truncate">{e.name || e.email}</p>
                          <p className="text-xs text-muted-foreground">{e.phone}</p>
                        </>
                      ) : (
                        <span className="text-muted-foreground/60">—</span>
                      )}
                    </TableCell>
                  )}
                  <TableCell>{pageName(e.page)}</TableCell>
                  <TableCell>{sourceOf(e)}</TableCell>
                  <TableCell className="max-w-48 truncate">{campaignOf(e) || <span className="text-muted-foreground/60">—</span>}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
      {rows.length > 500 && <p className="mt-3 text-xs text-muted-foreground">Showing the newest 500 of {rows.length}. Export CSV for the full list.</p>}

      <Sheet open={Boolean(open)} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {open && (
            <>
              <SheetHeader>
                <SheetTitle>{open.type === "purchase" ? "Purchase" : "Register click"}</SheetTitle>
                <SheetDescription>{when(open.createdAt)} · {pageName(open.page)}</SheetDescription>
              </SheetHeader>
              <div className="space-y-6 px-4 pb-6">
                {open.type === "purchase" && (
                  <dl>
                    <Detail label="Payment ID" value={open.paymentId} mono />
                    <Detail label="Status" value={open.status === "reported" ? "Reported by the thank-you page" : open.status} />
                    <Detail label="Amount" value={open.amount != null ? inr(open.amount) : ""} />
                    <Detail label="Name" value={open.name} />
                    <Detail label="Email" value={open.email} />
                    <Detail label="Phone" value={open.phone} />
                  </dl>
                )}
                <div>
                  <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Campaign (latest)</p>
                  <dl>
                    <Detail label="Source" value={open.utm.utm_source ?? ""} />
                    <Detail label="Medium" value={open.utm.utm_medium ?? ""} />
                    <Detail label="Campaign" value={open.utm.utm_campaign ?? ""} />
                    <Detail label="Content" value={open.utm.utm_content ?? ""} />
                    <Detail label="Term" value={open.utm.utm_term ?? ""} />
                    <Detail label="Click ID" value={open.utm.fbclid || open.utm.gclid || ""} mono />
                  </dl>
                </div>
                <div>
                  <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">First visit</p>
                  <dl>
                    <Detail label="Source" value={open.firstTouch.utm_source ?? ""} />
                    <Detail label="Campaign" value={open.firstTouch.utm_campaign ?? ""} />
                    <Detail label="Landing page" value={open.landingUrl} mono />
                    <Detail label="Came from" value={open.referrer} mono />
                    {open.type === "click" && <Detail label="Button" value={open.source} mono />}
                  </dl>
                </div>
                <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => void remove(open)}>
                  <Trash2 className="size-3.5" /> Delete this record
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
