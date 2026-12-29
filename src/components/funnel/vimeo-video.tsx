"use client";

import * as React from "react";
import { Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { vimeoEmbed } from "@/lib/video";

/**
 * A Vimeo video that starts playing on its own, muted (browsers only allow autoplay without sound).
 * A "Tap for sound" button turns the sound on. Renders nothing for an empty or non-Vimeo link.
 */
export function VimeoVideo({ url, title, className }: { url: string; title: string; className?: string }) {
  const frame = React.useRef<HTMLIFrameElement>(null);
  const [muted, setMuted] = React.useState(true);
  const video = vimeoEmbed(url);
  if (!video) return null;

  function unmute() {
    const send = (method: string, value: unknown) => frame.current?.contentWindow?.postMessage(JSON.stringify({ method, value }), "https://player.vimeo.com");
    send("setMuted", false);
    send("setVolume", 1);
    setMuted(false);
  }

  return (
    <div className={cn("relative aspect-video w-full overflow-hidden bg-black", className)}>
      <iframe ref={frame} src={video.src} title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen loading="eager" className="absolute inset-0 size-full border-0" />
      {muted && (
        <button
          type="button"
          onClick={unmute}
          className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-black/70 px-3.5 py-2 text-[13px] font-semibold text-white backdrop-blur transition-colors hover:bg-black/85"
        >
          <Volume2 className="size-4" /> Tap for sound
        </button>
      )}
    </div>
  );
}
