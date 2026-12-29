"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandMark } from "@/components/admin/kit";

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) }).catch(() => null);
    setBusy(false);
    if (r?.ok) return router.replace("/admin");
    const j = (await r?.json().catch(() => null)) as { error?: string } | null;
    setError(j?.error ?? "Could not sign in. Check your connection.");
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col justify-between p-8 sm:p-12">
        <BrandMark />
        <form onSubmit={submit} className="mx-auto w-full max-w-sm">
          <span className="flex size-10 items-center justify-center rounded-lg border bg-card shadow-xs">
            <LockKeyhole className="size-4.5" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">Sign in to the admin</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Manage landing pages, workshop dates, tracking and leads.</p>
          <div className="mt-7 space-y-2">
            <Label htmlFor="password">Admin password</Label>
            <Input id="password" type="password" autoFocus autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={Boolean(error)} className="h-10" />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <Button type="submit" className="mt-5 h-10 w-full" disabled={busy || !password}>
            {busy ? "Signing in…" : "Sign in"} <ArrowRight className="size-4" />
          </Button>
        </form>
        <p className="text-xs text-muted-foreground">BuildBiz AI · Internal tool</p>
      </div>
      <div className="relative hidden overflow-hidden border-l bg-[oklch(0.24_0.012_60)] lg:block">
        <div aria-hidden className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:44px_44px]" />
        <div aria-hidden className="absolute -right-32 -top-32 size-[520px] rounded-full bg-[var(--ad-gold)] opacity-25 blur-3xl" />
        <div className="relative flex h-full flex-col justify-end p-12 text-white">
          <p className="max-w-md text-[28px] font-semibold leading-tight tracking-tight">One place for every landing page, every date and every lead.</p>
          <ul className="mt-6 space-y-2 text-sm text-white/65">
            <li>· Change workshop dates and headlines without a deploy</li>
            <li>· A Meta Pixel per landing page</li>
            <li>· Every payment, with the campaign that brought it</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
