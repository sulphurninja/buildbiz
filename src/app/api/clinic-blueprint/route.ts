import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { SCHEMA, SYSTEM, userMessage } from "@/lib/clinic-blueprint/prompt";
import { blueprintLink, cleanInput, sheetConfigured, sheetPost, type Blueprint } from "@/lib/clinic-blueprint/server";

/** A blueprint takes one to two minutes to draft. */
export const maxDuration = 300;

const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";

/**
 * POST /api/clinic-blueprint: drafts a clinic's AI Blueprint with Claude,
 * saves the submission and the blueprint as a row in the Google Sheet,
 * and returns { blueprint, id } (id is null if the sheet save failed).
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const { input, error } = cleanInput(body);
  if (error) return NextResponse.json({ error }, { status: 400 });

  const id = crypto.randomUUID();
  const submittedAt = new Date().toISOString();
  const row = { id, submitted_at: submittedAt, ...input };

  let blueprint: Blueprint;
  try {
    const client = new Anthropic();
    const stream = client.beta.messages.stream({
      model: MODEL,
      max_tokens: 32000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      thinking: { type: "adaptive" },
      output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
      system: SYSTEM,
      messages: [{ role: "user", content: userMessage(input) }],
    });
    const msg = await stream.finalMessage();
    if (msg.stop_reason === "refusal") throw new Error("The model declined this request.");
    if (msg.stop_reason === "max_tokens") throw new Error("The blueprint was cut off.");
    const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    blueprint = JSON.parse(text) as Blueprint;
    if (!Array.isArray(blueprint?.pains) || !blueprint.pains.length) throw new Error("Blueprint came back without any sheets.");
  } catch (e) {
    console.error("[clinic-blueprint] generate failed", e);
    // Keep a record of the lead even when the AI step fails.
    if (sheetConfigured()) await sheetPost({ action: "save", status: "error", error: String((e as Error)?.message ?? e), ...row }).catch(() => {});
    if (e instanceof Anthropic.RateLimitError) {
      return NextResponse.json({ error: "Too many requests right now. Please try again in a minute." }, { status: 429 });
    }
    return NextResponse.json({ error: "We couldn't finish your blueprint. Please try again." }, { status: 500 });
  }

  let savedId: string | null = null;
  if (sheetConfigured()) {
    try {
      await sheetPost({ action: "save", status: "done", link: blueprintLink(new URL(req.url).origin, id), blueprint, ...row });
      savedId = id;
    } catch (e) {
      console.error("[clinic-blueprint] sheet save failed", e);
    }
  } else {
    console.warn("[clinic-blueprint] CLINIC_SHEET_URL / CLINIC_SHEET_SECRET not set: submission not saved");
  }

  return NextResponse.json({ blueprint, id: savedId });
}
