import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { SCHEMA, SYSTEM, userMessage, type BlueprintInput } from "@/lib/business-blueprint/prompt";
import { blueprintLink, cleanInput, SHEET_TAG, sheetConfigured, sheetPost, type Blueprint } from "@/lib/business-blueprint/server";

/** A blueprint takes one to two minutes to draft (up to two tries). */
export const maxDuration = 300;

const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";

/* The blueprint schema is too large for strict structured outputs ("compiled grammar is too large"),
   so the schema goes in the instructions and the reply is parsed and checked here. */
const FORMAT = `\n\nReply with only one JSON object and nothing else: no code fences, no text before or after. It must match this JSON Schema exactly, with every key present:\n${JSON.stringify(SCHEMA)}`;
const LANES = ["ai_skill", "micro_app", "dashboard", "automation", "ai_agent"] as const;

async function draft(client: Anthropic, input: BlueprintInput): Promise<Blueprint> {
  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 32000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    thinking: { type: "adaptive" },
    output_config: { effort: "medium" },
    system: SYSTEM + FORMAT,
    messages: [{ role: "user", content: userMessage(input) }],
  });
  const msg = await stream.finalMessage();
  if (msg.stop_reason === "refusal") throw new Error("The model declined this request.");
  if (msg.stop_reason === "max_tokens") throw new Error("The blueprint was cut off.");
  const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("No JSON in the reply.");
  return JSON.parse(text.slice(start, end + 1)) as Blueprint;
}

/** Throws unless every part the report reads is present. */
function validate(b: Blueprint) {
  const isObj = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !Array.isArray(v);
  const strs = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === "string");
  if (typeof b.thesis !== "string" || !Array.isArray(b.pains) || !b.pains.length) throw new Error("Missing verdict or sheets.");
  for (const p of b.pains) {
    if (!isObj(p) || typeof p.pain_title !== "string") throw new Error("Bad sheet.");
    for (const k of LANES) if (!isObj(p[k]) || typeof (p[k] as Record<string, unknown>).name !== "string") throw new Error(`Sheet missing ${k}.`);
    if (!strs((p.automation as Record<string, unknown>).steps)) throw new Error("Automation steps missing.");
  }
  if (!isObj(b.first_domino) || typeof b.first_domino.choice !== "string") throw new Error("Missing first domino.");
  if (!Array.isArray(b.grid_verdict) || !b.grid_verdict.every(isObj)) throw new Error("Missing department verdict.");
  if (!strs(b.stays_human) || !strs(b.compliance_notes)) throw new Error("Missing lists.");
  if (!isObj(b.timeline) || !strs(b.timeline.first_90_days) || !strs(b.timeline.month_12)) throw new Error("Missing timeline.");
  if (typeof b.closing !== "string") throw new Error("Missing closing.");
}

/**
 * POST /api/business-blueprint: drafts a business's AI Blueprint with Claude,
 * saves the submission and the blueprint as a row in the Google Sheet,
 * and returns { blueprint, id } (id is null if the sheet save failed).
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const { input, error } = cleanInput(body);
  if (error) return NextResponse.json({ error }, { status: 400 });

  const id = crypto.randomUUID();
  const submittedAt = new Date().toISOString();
  // The sheet is shared with the clinic tool: the type column says which tool a row came from.
  const row = { id, submitted_at: submittedAt, ...input, profile: { ...input.profile, practice_type: SHEET_TAG + input.profile.practice_type } };

  let blueprint: Blueprint;
  try {
    const client = new Anthropic();
    blueprint = await draft(client, input);
    try {
      validate(blueprint);
    } catch {
      // One more go if anything is missing or malformed.
      blueprint = await draft(client, input);
      validate(blueprint);
    }
  } catch (e) {
    console.error("[business-blueprint] generate failed", e);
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
      console.error("[business-blueprint] sheet save failed", e);
    }
  } else {
    console.warn("[business-blueprint] CLINIC_SHEET_URL / CLINIC_SHEET_SECRET not set: submission not saved");
  }

  return NextResponse.json({ blueprint, id: savedId });
}
