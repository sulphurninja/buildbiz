/* Business AI Blueprint: shares the sheet and WhatsApp plumbing with the clinic tool. */
import { cleanInput as cleanShared } from "@/lib/clinic-blueprint/server";
import type { BlueprintInput } from "./prompt";

export { digits10, sendBlueprintWhatsApp, sheetConfigured, sheetGet, sheetPost, whatsappConfigured, type Blueprint } from "@/lib/clinic-blueprint/server";

/** Both tools save to one sheet; this marks a row as a business blueprint in its "type" column. */
export const SHEET_TAG = "Business · ";

export function cleanInput(body: unknown): { input: BlueprintInput; error: string | null } {
  const { input } = cleanShared(body);
  const p = input.profile;
  const error =
    p.name.length < 2 ? "Please enter your name."
    : p.clinic_name.length < 2 ? "Please enter your business name."
    : p.phone.length !== 10 ? "Please enter a valid 10 digit WhatsApp number."
    : !input.pains[0].pain.trim() ? "This is missing. Kindly write your problems in words."
    : null;
  return { input, error };
}

/** Absolute link to a saved blueprint, on this site's own domain. */
export function blueprintLink(origin: string, id: string) {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || origin).replace(/\/$/, "");
  return `${base}/business-blueprint/b/${id}`;
}
