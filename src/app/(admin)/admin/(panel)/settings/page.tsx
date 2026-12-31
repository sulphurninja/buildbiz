"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, Section, StatusPill, when } from "@/components/admin/kit";
import { useAdmin } from "@/components/admin/shell";

export default function Settings() {
  const router = useRouter();
  const { storage, integrations, saved } = useAdmin();
  const env: [string, string, boolean | null][] = [
    ["ADMIN_PASSWORD", "The password for this admin.", null],
    ["MONGODB_URI", "Your MongoDB connection string.", storage.driver === "mongodb"],
    ["RAZORPAY_KEY_ID", "Optional. Adds buyer details to each lead.", integrations.razorpay],
    ["RAZORPAY_KEY_SECRET", "Optional. Goes with the key ID.", integrations.razorpay],
    ["RAZORPAY_WEBHOOK_SECRET", "Records every payment, even when the buyer never returns to the site.", Boolean(integrations.webhook)],
    ["META_CAPI_TOKEN", "Reports each payment to Meta from the server (Conversions API).", Boolean(integrations.capi)],
  ];

  return (
    <>
      <PageHeader title="Settings" description="Where your data is stored and how this admin is secured." />

      <Section title="Storage" description="Settings and leads are kept in your own database.">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">{storage.driver === "mongodb" ? "MongoDB" : storage.driver === "file" ? "This computer (development)" : "Not connected"}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{storage.note}</p>
          </div>
          <StatusPill tone={storage.driver === "mongodb" ? "good" : "warn"}>{storage.driver === "mongodb" ? "Connected" : storage.ready ? "Local only" : "Action needed"}</StatusPill>
        </div>
        {saved.updatedAt && <p className="mt-4 border-t pt-4 text-xs text-muted-foreground">Settings last saved {when(saved.updatedAt)}.</p>}
      </Section>

      <Section title="Environment" description="Set these in Vercel → Settings → Environment Variables, then redeploy.">
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>What it does</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {env.map(([name, desc, ok]) => (
                <TableRow key={name}>
                  <TableCell className="font-mono text-[13px]">{name}</TableCell>
                  <TableCell className="text-muted-foreground">{desc}</TableCell>
                  <TableCell className="text-right">{ok == null ? <StatusPill tone="good">In use</StatusPill> : ok ? <StatusPill tone="good">Set</StatusPill> : <StatusPill tone="muted">Not set</StatusPill>}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Section>

      <Section title="Session" description="You stay signed in on this browser for 7 days.">
        <Button
          variant="outline"
          onClick={async () => {
            await fetch("/api/admin/login", { method: "DELETE" }).catch(() => null);
            router.replace("/admin/login");
          }}
        >
          <LogOut className="size-4" /> Sign out
        </Button>
      </Section>
    </>
  );
}
