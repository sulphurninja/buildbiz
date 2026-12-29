/** Turns a Vimeo link into its player address. Handles public, unlisted (with hash) and player links. Returns null if it isn't a Vimeo video link. */
export function vimeoEmbed(url: string): { id: string; src: string } | null {
  const m = url.trim().match(/^https?:\/\/(?:www\.|player\.)?vimeo\.com\/(?:video\/)?(\d{5,12})(?:\/([0-9a-f]{6,16}))?(?:[?#].*)?$/i);
  if (!m) return null;
  const hash = m[2] ?? url.match(/[?&]h=([0-9a-f]{6,16})/i)?.[1];
  const q = new URLSearchParams({ autoplay: "1", muted: "1", playsinline: "1", title: "0", byline: "0", portrait: "0", dnt: "1" });
  if (hash) q.set("h", hash);
  return { id: m[1], src: `https://player.vimeo.com/video/${m[1]}?${q}` };
}
