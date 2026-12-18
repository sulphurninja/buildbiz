"use client";

import * as React from "react";
import { ArrowRight, Menu, Search, X } from "lucide-react";
import { cn } from "cn";
import { Logo } from "@/components/funnel/logo";

const links = [
  { href: "#industries", label: "Industries" },
  { href: "#how", label: "How it works" },
  { href: "#faq", label: "FAQ" },
];

/** Focus the hero's "I run a…" box, scrolling back up to it first if needed. */
function focusJump() {
  const input = document.getElementById("industry-jump") as HTMLInputElement | null;
  if (!input) return;
  input.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => input.focus({ preventScroll: true }), 250);
}

export function PlatformNav() {
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const [mac, setMac] = React.useState(true);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        focusJump();
      }
    };
    onScroll();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- platform check only runs in the browser
    setMac(/Mac|iPhone|iPad/.test(navigator.platform));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-300",
        scrolled ? "border-white/10 bg-[#120e0d]/85 backdrop-blur-xl" : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
        <a href="#top" className="flex items-center gap-2.5" aria-label="BuildBizAI home">
          <Logo className="size-8" />
          <span className="font-display text-[18px] font-semibold tracking-tight text-white">
            BuildBiz<span className="text-[#f0c27b]">AI</span>
          </span>
        </a>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="rounded-full px-3.5 py-2 text-[13.5px] text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={focusJump}
            className="hidden h-9 items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] pl-3 pr-1.5 text-[13px] text-white/55 transition-colors hover:border-white/25 hover:text-white lg:inline-flex"
          >
            <Search className="h-3.5 w-3.5" />
            Find your industry
            <kbd className="rounded-full bg-white/10 px-2 py-0.5 font-sans text-[11px] font-medium text-white/70">{mac ? "⌘K" : "Ctrl K"}</kbd>
          </button>
          <a
            href="#industries"
            className="hidden h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-semibold text-[#14110f] transition-transform hover:-translate-y-0.5 md:inline-flex"
          >
            Open a desk <ArrowRight className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white md:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <div className={cn("border-t border-white/10 bg-[#120e0d] px-5 py-3 md:hidden", !open && "hidden")}>
        <div className="flex flex-col gap-1">
          {links.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)} className="rounded-lg px-2 py-2.5 text-[14px] text-white/85">
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}
