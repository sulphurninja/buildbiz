"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CopyField, Field, PageHeader, Section, StatusPill } from "@/components/admin/kit";
import { useAdmin } from "@/components/admin/shell";
import { PAGE_KEYS, paymentUrlFor, pixelFor, thankYouPixel } from "@/lib/site-config";

export default function Tracking() {
  const { draft, update, integrations } = useAdmin();
  const [origin, setOrigin] = React.useState("");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the site's address is only known in the browser
  React.useEffect(() => setOrigin(window.location.origin), []);

  return (
    <>
      <PageHeader title="Tracking & payment" description="Meta Pixels, the payment link behind every Register button, and the return address that brings buyers back with their campaign data." />

      <Section title="Meta Pixel" description="Each landing page can report to its own pixel. Pages without one use the default.">
        <Field label="Default pixel ID" htmlFor="default-pixel" hint="Used by any landing page without its own pixel.">
          <Input id="default-pixel" inputMode="numeric" placeholder="e.g. 1234567890123456" className="tabular max-w-sm font-mono" value={draft.tracking.defaultPixelId} onChange={(e) => update((d) => void (d.tracking.defaultPixelId = e.target.value.replace(/\D/g, "")))} />
        </Field>
        <div className="mt-6 overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Page</TableHead>
                <TableHead>Its own pixel</TableHead>
                <TableHead className="text-right">Reports to</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PAGE_KEYS.map((k) => (
                <TableRow key={k}>
                  <TableCell>
                    <p className="font-medium">{draft.pages[k].name}</p>
                    <p className="font-mono text-xs text-muted-foreground">{draft.pages[k].path}</p>
                  </TableCell>
                  <TableCell>
                    <Input aria-label={`Pixel ID for ${draft.pages[k].name}`} inputMode="numeric" placeholder="Use default" className="tabular h-8 max-w-52 font-mono" value={draft.pages[k].pixelId} onChange={(e) => update((d) => void (d.pages[k].pixelId = e.target.value.replace(/\D/g, "")))} />
                  </TableCell>
                  <TableCell className="text-right">
                    {pixelFor(draft, k) ? <StatusPill tone="good">{pixelFor(draft, k)}</StatusPill> : <StatusPill tone="warn">Nothing</StatusPill>}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell>
                  <p className="font-medium">Thank-you page</p>
                  <p className="font-mono text-xs text-muted-foreground">/thank-you</p>
                </TableCell>
                <TableCell>
                  <Input aria-label="Pixel ID for the thank-you page" inputMode="numeric" placeholder="Buyer's landing page" className="tabular h-8 max-w-52 font-mono" value={draft.thankYou.pixelId} onChange={(e) => update((d) => void (d.thankYou.pixelId = e.target.value.replace(/\D/g, "")))} />
                </TableCell>
                <TableCell className="text-right">
                  {draft.thankYou.pixelId ? <StatusPill tone="good">{draft.thankYou.pixelId}</StatusPill> : thankYouPixel(draft, null) ? <StatusPill tone="muted">Buyer&apos;s page pixel</StatusPill> : <StatusPill tone="warn">Nothing</StatusPill>}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
          {[
            ["PageView", "When a landing page opens"],
            ["InitiateCheckout", "When someone presses Register"],
            ["Purchase", "On the thank-you page, after payment"],
          ].map(([name, desc]) => (
            <div key={name} className="rounded-lg bg-muted/50 p-3">
              <dt className="font-mono text-xs font-medium">{name}</dt>
              <dd className="mt-0.5 text-xs text-muted-foreground">{desc}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="Payment link" description="Every Register button sends people straight here. No pop-up form in between.">
        <Field label="Default payment link" htmlFor="pay-url" hint="Your Razorpay payment page.">
          <Input id="pay-url" className="font-mono text-[13px]" value={draft.payment.url} onChange={(e) => update((d) => void (d.payment.url = e.target.value.trim()))} />
        </Field>
        <div className="mt-6 overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Page</TableHead>
                <TableHead>Its own link</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PAGE_KEYS.map((k) => (
                <TableRow key={k}>
                  <TableCell className="font-medium">{draft.pages[k].name}</TableCell>
                  <TableCell>
                    <Input aria-label={`Payment link for ${draft.pages[k].name}`} placeholder={paymentUrlFor({ ...draft, pages: { ...draft.pages, [k]: { ...draft.pages[k], paymentUrl: "" } } }, k)} className="h-8 font-mono text-[13px]" value={draft.pages[k].paymentUrl} onChange={(e) => update((d) => void (d.pages[k].paymentUrl = e.target.value.trim()))} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Section>

      <Section title="After payment" description="Tell Razorpay to send buyers back to your thank-you page. That is what records the sale and its campaign.">
        <Field label="Paste this in Razorpay" hint="Razorpay dashboard → Payment Pages → your page → Settings → “Redirect to your website after payment”.">
          <CopyField value={`${origin}/thank-you`} />
        </Field>
        <ol className="mt-5 space-y-2 text-sm text-muted-foreground">
          <li>1. A visitor lands with UTM tags. They are saved in their browser.</li>
          <li>2. They press Register and pay on Razorpay.</li>
          <li>3. Razorpay returns them to the thank-you page, which attaches the saved UTM tags to the payment.</li>
        </ol>
        <div className="mt-5 flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-4 py-3">
          <div>
            <p className="text-sm font-medium">Razorpay details lookup</p>
            <p className="text-xs text-muted-foreground">Adds each buyer&apos;s email, phone and amount to the lead, and confirms the payment is real.</p>
          </div>
          {integrations.razorpay ? <StatusPill tone="good">Connected</StatusPill> : <StatusPill tone="muted">Not connected</StatusPill>}
        </div>
      </Section>
    </>
  );
}
