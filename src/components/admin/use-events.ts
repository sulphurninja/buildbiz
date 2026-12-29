"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { TrackedEvent } from "@/lib/admin/store";

export type { TrackedEvent };

/** Loads every tracked click and purchase for the admin. */
export function useEvents() {
  const router = useRouter();
  const [events, setEvents] = React.useState<TrackedEvent[] | null>(null);
  const [error, setError] = React.useState("");

  const load = React.useCallback(async () => {
    const r = await fetch("/api/admin/events", { cache: "no-store" }).catch(() => null);
    if (r?.status === 401) return router.replace("/admin/login");
    const j = (await r?.json().catch(() => null)) as { events?: TrackedEvent[]; error?: string } | null;
    if (!r?.ok || !j?.events) return setError(j?.error ?? "Could not load leads.");
    setError("");
    setEvents(j.events);
  }, [router]);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch
    void load();
  }, [load]);

  return { events, error, reload: load, setEvents };
}

export const campaignOf = (e: TrackedEvent) => e.utm.utm_campaign || e.firstTouch.utm_campaign || "";
export const sourceOf = (e: TrackedEvent) => e.utm.utm_source || e.firstTouch.utm_source || (e.utm.fbclid ? "facebook" : e.utm.gclid ? "google" : "") || "direct";
