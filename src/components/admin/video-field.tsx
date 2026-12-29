"use client";

import { Input } from "@/components/ui/input";
import { Field } from "@/components/admin/kit";
import { vimeoEmbed } from "@/lib/video";

/** A Vimeo link input that says whether the link is understood and shows the video's thumbnail-size preview. */
export function VideoField({ id, label, value, onChange, emptyHint }: { id: string; label: string; value: string; onChange: (v: string) => void; emptyHint: string }) {
  const video = vimeoEmbed(value);
  const bad = Boolean(value) && !video;
  return (
    <Field
      label={label}
      htmlFor={id}
      hint={
        bad ? (
          <span className="text-destructive">This doesn&apos;t look like a Vimeo video link. Use one like https://vimeo.com/123456789</span>
        ) : video ? (
          `Vimeo video ${video.id}. It plays automatically, muted, with a “Tap for sound” button.`
        ) : (
          `Paste a Vimeo link, e.g. https://vimeo.com/123456789. ${emptyHint}`
        )
      }
    >
      <Input id={id} className="font-mono text-[13px]" placeholder="https://vimeo.com/…" aria-invalid={bad} value={value} onChange={(e) => onChange(e.target.value.trim())} />
      {video && (
        <div className="relative mt-3 aspect-video w-full max-w-sm overflow-hidden rounded-lg border bg-black">
          <iframe src={video.src.replace("autoplay=1", "autoplay=0")} title={`${label} preview`} allow="fullscreen; picture-in-picture" className="absolute inset-0 size-full border-0" />
        </div>
      )}
    </Field>
  );
}
