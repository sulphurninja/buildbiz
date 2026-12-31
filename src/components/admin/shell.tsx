"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarClock, ChevronsUpDown, ExternalLink, Gauge, LayoutTemplate, LogOut, PartyPopper, Radar, Settings2, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { BrandMark } from "@/components/admin/kit";
import { PAGE_KEYS, type SiteConfig } from "@/lib/site-config";

type Storage = { driver: "mongodb" | "file" | "none"; ready: boolean; note: string };
type AdminState = {
  saved: SiteConfig;
  draft: SiteConfig;
  storage: Storage;
  integrations: { razorpay: boolean; webhook?: boolean; capi?: boolean };
  dirty: boolean;
  saving: boolean;
  /** Change the draft. Nothing goes live until save(). */
  update: (fn: (draft: SiteConfig) => void) => void;
  save: () => Promise<void>;
  discard: () => void;
};

const AdminContext = React.createContext<AdminState | null>(null);
export function useAdmin() {
  const ctx = React.useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside the admin shell");
  return ctx;
}

const NAV = [
  { label: "Overview", items: [{ href: "/admin", title: "Dashboard", icon: Gauge }] },
  {
    label: "Content",
    items: [
      { href: "/admin/workshop", title: "Workshop", icon: CalendarClock },
      { href: "/admin/pages", title: "Landing pages", icon: LayoutTemplate },
      { href: "/admin/thank-you", title: "Thank-you page", icon: PartyPopper },
    ],
  },
  {
    label: "Growth",
    items: [
      { href: "/admin/leads", title: "Leads", icon: Users },
      { href: "/admin/tracking", title: "Tracking & payment", icon: Radar },
    ],
  },
  { label: "System", items: [{ href: "/admin/settings", title: "Settings", icon: Settings2 }] },
];
const titleFor = (path: string) => NAV.flatMap((g) => g.items).find((i) => i.href === path)?.title ?? "Admin";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [saved, setSaved] = React.useState<SiteConfig | null>(null);
  const [draft, setDraft] = React.useState<SiteConfig | null>(null);
  const [storage, setStorage] = React.useState<Storage>({ driver: "none", ready: false, note: "" });
  const [integrations, setIntegrations] = React.useState<{ razorpay: boolean; webhook?: boolean; capi?: boolean }>({ razorpay: false });
  const [saving, setSaving] = React.useState(false);
  const [loadError, setLoadError] = React.useState("");

  React.useEffect(() => {
    let alive = true;
    (async () => {
      const r = await fetch("/api/admin/config", { cache: "no-store" }).catch(() => null);
      if (!alive) return;
      if (r?.status === 401) return router.replace("/admin/login");
      const j = (await r?.json().catch(() => null)) as { config?: SiteConfig; storage?: Storage; integrations?: { razorpay: boolean; webhook?: boolean; capi?: boolean }; error?: string } | null;
      if (!r?.ok || !j?.config) return setLoadError(j?.error ?? "Could not load settings.");
      setSaved(j.config);
      setDraft(structuredClone(j.config));
      if (j.storage) setStorage(j.storage);
      if (j.integrations) setIntegrations(j.integrations);
    })();
    return () => {
      alive = false;
    };
  }, [router]);

  const dirty = Boolean(saved && draft && JSON.stringify(saved) !== JSON.stringify(draft));

  // Warn before closing the tab with unsaved changes.
  React.useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const update = React.useCallback((fn: (d: SiteConfig) => void) => {
    setDraft((d) => {
      if (!d) return d;
      const next = structuredClone(d);
      fn(next);
      return next;
    });
  }, []);

  const save = React.useCallback(async () => {
    if (!draft) return;
    setSaving(true);
    const r = await fetch("/api/admin/config", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ config: draft }) }).catch(() => null);
    setSaving(false);
    if (r?.status === 401) return router.replace("/admin/login");
    const j = (await r?.json().catch(() => null)) as { config?: SiteConfig; error?: string } | null;
    if (!r?.ok || !j?.config) {
      toast.error(j?.error ?? "Could not save. Please try again.");
      return;
    }
    setSaved(j.config);
    setDraft(structuredClone(j.config));
    toast.success("Saved. Your pages are updating now.");
  }, [draft, router]);

  const discard = React.useCallback(() => saved && setDraft(structuredClone(saved)), [saved]);

  async function signOut() {
    await fetch("/api/admin/login", { method: "DELETE" }).catch(() => null);
    router.replace("/admin/login");
  }

  const ready = saved && draft;
  const value = React.useMemo<AdminState | null>(
    () => (ready ? { saved, draft, storage, integrations, dirty, saving, update, save, discard } : null),
    [ready, saved, draft, storage, integrations, dirty, saving, update, save, discard],
  );

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader className="h-14 justify-center border-b px-3">
          <BrandMark compactWhenCollapsed />
        </SidebarHeader>
        <SidebarContent>
          {NAV.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton asChild isActive={pathname === item.href} tooltip={item.title}>
                        <Link href={item.href}>
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter className="border-t">
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton size="lg" tooltip="Account">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">A</span>
                    <span className="grid flex-1 text-left leading-tight">
                      <span className="text-sm font-medium">Admin</span>
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span className={`size-1.5 rounded-full ${storage.ready ? "bg-[var(--ad-good)]" : "bg-[var(--ad-warn)]"}`} />
                        {storage.driver === "mongodb" ? "Database connected" : storage.driver === "file" ? "Local storage" : "No database"}
                      </span>
                    </span>
                    <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="start" className="w-56">
                  <DropdownMenuLabel>Signed in as admin</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/admin/settings">
                      <Settings2 /> Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={signOut}>
                    <LogOut /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-5" />
          <nav className="flex items-center gap-1.5 text-sm" aria-label="Breadcrumb">
            <span className="text-muted-foreground">Admin</span>
            <span className="text-muted-foreground/50">/</span>
            <span className="font-medium">{titleFor(pathname)}</span>
          </nav>
          <div className="ml-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  View site <ExternalLink className="size-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Open in a new tab</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {PAGE_KEYS.map((k) => (
                  <DropdownMenuItem key={k} asChild>
                    <a href={draft?.pages[k].path ?? "/workshop"} target="_blank" rel="noopener noreferrer">
                      {draft?.pages[k].name ?? k}
                    </a>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuItem asChild>
                  <a href="/thank-you" target="_blank" rel="noopener noreferrer">
                    Thank-you page
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-8 sm:px-8">
          {value ? (
            <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
          ) : loadError ? (
            <div className="rounded-xl border bg-card p-8 text-center">
              <p className="font-medium">Couldn&apos;t load the admin</p>
              <p className="mt-1 text-sm text-muted-foreground">{loadError}</p>
              <Button className="mt-4" variant="outline" onClick={() => window.location.reload()}>
                Try again
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <Skeleton className="h-8 w-56" />
              <Skeleton className="h-4 w-80" />
              <div className="grid gap-4 pt-4 sm:grid-cols-3">
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
              </div>
              <Skeleton className="h-64" />
            </div>
          )}
        </main>

        {/* Unsaved-changes bar */}
        {value && (
          <div
            className={`pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4 transition-all duration-300 ${dirty ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
            aria-hidden={!dirty}
          >
            <div className="pointer-events-auto flex items-center gap-3 rounded-full border bg-primary py-1.5 pl-5 pr-1.5 text-primary-foreground shadow-[0_18px_40px_-16px_rgba(0,0,0,0.5)]">
              <span className="flex items-center gap-2 text-sm">
                <span className="size-1.5 rounded-full bg-[var(--ad-gold)]" /> Unsaved changes
              </span>
              <Button size="sm" variant="ghost" className="rounded-full text-primary-foreground/70 hover:bg-white/10 hover:text-primary-foreground" onClick={discard} disabled={saving || !dirty}>
                Discard
              </Button>
              <Button size="sm" className="rounded-full bg-white text-black hover:bg-white/90" onClick={save} disabled={saving || !dirty}>
                {saving ? "Saving…" : "Save & publish"}
              </Button>
            </div>
          </div>
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
