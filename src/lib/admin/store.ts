/* Storage for admin settings and tracked events.
   Production: MongoDB (via Mongoose) when MONGODB_URI is set.
   Development without it: JSON files in .data/ so everything still works locally. */
import { promises as fs } from "node:fs";
import path from "node:path";
import mongoose, { Schema, type Model } from "mongoose";

export type TrackedEvent = {
  id: string;
  type: "click" | "purchase";
  page: string;
  source: string;
  sessionId: string;
  paymentId: string;
  name: string;
  email: string;
  phone: string;
  amount: number | null;
  status: string;
  utm: Record<string, string>;
  firstTouch: Record<string, string>;
  landingUrl: string;
  referrer: string;
  userAgent: string;
  params: Record<string, string>;
  createdAt: string;
};

const MONGODB_URI = process.env.MONGODB_URI;
const useMongo = Boolean(MONGODB_URI);
const onVercel = Boolean(process.env.VERCEL);

export type StorageInfo = { driver: "mongodb" | "file" | "none"; ready: boolean; note: string };

export function storageInfo(): StorageInfo {
  if (useMongo) return { driver: "mongodb", ready: true, note: "Connected to MongoDB." };
  if (onVercel) return { driver: "none", ready: false, note: "No database connected. Add MONGODB_URI in Vercel." };
  return { driver: "file", ready: true, note: "Local development storage (.data folder)." };
}

export class StorageError extends Error {}

/* ---------------- MongoDB ---------------- */

type ConfigDoc = { key: string; value: unknown };

const configSchema = new Schema<ConfigDoc>({ key: { type: String, required: true, unique: true }, value: { type: Schema.Types.Mixed, required: true } }, { timestamps: true, collection: "bb_config" });

const eventSchema = new Schema<TrackedEvent>(
  {
    id: { type: String, required: true, unique: true },
    type: { type: String, enum: ["click", "purchase"], required: true, index: true },
    page: { type: String, default: "" },
    source: { type: String, default: "" },
    sessionId: { type: String, default: "" },
    paymentId: { type: String, default: "" },
    name: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    amount: { type: Number, default: null },
    status: { type: String, default: "" },
    utm: { type: Schema.Types.Mixed, default: {} },
    firstTouch: { type: Schema.Types.Mixed, default: {} },
    landingUrl: { type: String, default: "" },
    referrer: { type: String, default: "" },
    userAgent: { type: String, default: "" },
    params: { type: Schema.Types.Mixed, default: {} },
    createdAt: { type: String, required: true, index: true },
  },
  { collection: "bb_events", minimize: false, versionKey: false },
);
// One record per payment: a refresh or a second tab can't double count a sale.
eventSchema.index({ paymentId: 1 }, { unique: true, partialFilterExpression: { type: "purchase", paymentId: { $gt: "" } } });

// Reuse one connection across requests and hot reloads (serverless functions stay warm between calls).
const cache = globalThis as unknown as { __bbMongo?: Promise<typeof mongoose> };

async function db() {
  const connect = () => mongoose.connect(MONGODB_URI!, { serverSelectionTimeoutMS: 15000, maxPoolSize: 5 });
  cache.__bbMongo ??= connect();
  try {
    await cache.__bbMongo;
  } catch {
    // A cold start can miss the first attempt; try once more before giving up.
    cache.__bbMongo = connect();
    try {
      await cache.__bbMongo;
    } catch (e) {
      cache.__bbMongo = undefined;
      throw new StorageError(`Could not reach the database: ${String((e as Error).message).slice(0, 160)}`);
    }
  }
  return {
    Config: (mongoose.models.BbConfig as Model<ConfigDoc>) ?? mongoose.model<ConfigDoc>("BbConfig", configSchema),
    Event: (mongoose.models.BbEvent as Model<TrackedEvent>) ?? mongoose.model<TrackedEvent>("BbEvent", eventSchema),
  };
}

const clean = (doc: Record<string, unknown>): TrackedEvent => {
  const { _id, ...rest } = doc;
  void _id;
  return rest as TrackedEvent;
};

/* ---------------- Local files ---------------- */

const DIR = path.join(process.cwd(), ".data");
async function readFile<T>(name: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(path.join(DIR, name), "utf8")) as T;
  } catch {
    return fallback;
  }
}
async function writeFile(name: string, value: unknown) {
  if (onVercel) throw new StorageError("No database connected. Add MONGODB_URI in Vercel.");
  await fs.mkdir(DIR, { recursive: true });
  await fs.writeFile(path.join(DIR, name), JSON.stringify(value, null, 2), "utf8");
}

/* ---------------- API ---------------- */

export async function getDoc(key: string): Promise<unknown | null> {
  if (useMongo) {
    const { Config } = await db();
    return (await Config.findOne({ key }).lean())?.value ?? null;
  }
  return readFile<unknown | null>(`${key}.json`, null);
}

export async function setDoc(key: string, value: unknown) {
  if (useMongo) {
    const { Config } = await db();
    await Config.updateOne({ key }, { $set: { value } }, { upsert: true });
    return;
  }
  await writeFile(`${key}.json`, value);
}

/** Saves an event. A purchase whose payment id is already recorded is ignored, not duplicated. */
export async function saveEvent(e: TrackedEvent) {
  if (useMongo) {
    const { Event } = await db();
    try {
      await Event.create(e);
    } catch (err) {
      if ((err as { code?: number }).code === 11000) return; // already recorded
      throw err;
    }
    return;
  }
  const all = await readFile<TrackedEvent[]>("events.json", []);
  if (e.type === "purchase" && e.paymentId && all.some((x) => x.paymentId === e.paymentId)) return;
  all.unshift(e);
  await writeFile("events.json", all.slice(0, 20000));
}

/** What each source knows best: Razorpay has the buyer and the amount, the browser has the ad campaign. */
const BUYER = ["name", "email", "phone", "amount", "status"] as const;
const VISIT = ["page", "sessionId", "utm", "firstTouch", "landingUrl", "referrer", "userAgent", "params"] as const;

/**
 * Records a purchase, or fills in an existing one. Razorpay's webhook and the thank-you page can
 * both report the same payment, in either order: one record, with the buyer from Razorpay and the
 * campaign from the browser. Returns true when this call created the record.
 */
export async function savePurchase(e: TrackedEvent, from: "browser" | "razorpay"): Promise<boolean> {
  const mine: readonly (keyof TrackedEvent)[] = from === "razorpay" ? BUYER : e.email || e.phone ? [...VISIT, ...BUYER] : VISIT;
  const set = Object.fromEntries(mine.map((k) => [k, e[k]]));
  const rest = Object.fromEntries(Object.entries(e).filter(([k]) => !(mine as readonly string[]).includes(k)));
  if (useMongo) {
    const { Event } = await db();
    try {
      const r = await Event.updateOne({ type: "purchase", paymentId: e.paymentId }, { $set: set, $setOnInsert: rest }, { upsert: true });
      return r.upsertedCount > 0;
    } catch (err) {
      if ((err as { code?: number }).code === 11000) return false; // both arrived at the same moment
      throw err;
    }
  }
  const all = await readFile<TrackedEvent[]>("events.json", []);
  const found = all.find((x) => x.type === "purchase" && x.paymentId === e.paymentId);
  if (found) Object.assign(found, set);
  else all.unshift(e);
  await writeFile("events.json", all.slice(0, 20000));
  return !found;
}

export async function listEvents(limit = 5000): Promise<TrackedEvent[]> {
  if (useMongo) {
    const { Event } = await db();
    const rows = await Event.find({}).sort({ createdAt: -1 }).limit(limit).lean();
    return rows.map((r) => clean(r as unknown as Record<string, unknown>));
  }
  if (onVercel) return [];
  return (await readFile<TrackedEvent[]>("events.json", [])).slice(0, limit);
}

export async function deleteEvent(id: string) {
  if (useMongo) {
    const { Event } = await db();
    await Event.deleteOne({ id });
    return;
  }
  const all = await readFile<TrackedEvent[]>("events.json", []);
  await writeFile("events.json", all.filter((x) => x.id !== id));
}
