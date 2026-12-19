/**
 * BuildBiz AI · Clinic & Hospital AI Blueprint → Google Sheet
 *
 * Paste this into Extensions → Apps Script of the Google Sheet that should collect
 * every submission, set SECRET below, then Deploy → New deployment → Web app
 * (Execute as: Me, Who has access: Anyone). Put the web app URL in CLINIC_SHEET_URL
 * and the same secret in CLINIC_SHEET_SECRET on Vercel.
 *
 * One row per blueprint. Readable columns first; the full blueprint JSON at the end
 * (split over 3 cells if long) so the WhatsApp link can show it again.
 */

const SECRET = "CHANGE-ME-to-a-long-random-string";
const SHEET_NAME = "Blueprints";
const CHUNK = 45000; // a cell holds up to 50,000 characters

const HEADERS = [
  "Submitted at", "ID", "Status", "Name", "Clinic / hospital", "WhatsApp (form)", "City",
  "Specialties", "Facility type", "Patients / day", "Team size",
  "How patients come", "Software today", "Who answers WhatsApp/calls", "Owner admin hours",
  "Areas picked", "Problems (own words)", "How they imagine it", "Imagined options",
  "Verdict", "First domino", "Blueprint link", "Error",
  "WhatsApp requested at", "Contact name", "Contact email", "Contact WhatsApp", "WhatsApp status", "WhatsApp message ID",
  "Blueprint JSON", "Blueprint JSON (2)", "Blueprint JSON (3)",
];
const col = (name) => HEADERS.indexOf(name) + 1;

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function rowOf_(sh, id) {
  const last = sh.getLastRow();
  if (last < 2) return 0;
  const ids = sh.getRange(2, col("ID"), last - 1, 1).getValues();
  for (let i = ids.length - 1; i >= 0; i--) if (ids[i][0] === id) return i + 2;
  return 0;
}

// Values a spreadsheet would treat as a formula are stored as plain text.
const safe_ = (v) => {
  const s = v == null ? "" : String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
};
const join_ = (a) => (Array.isArray(a) ? a.join(", ") : "");

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: "bad json" }); }
  if (d.secret !== SECRET) return json_({ ok: false, error: "unauthorised" });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_();

    if (d.action === "save") {
      const p = d.profile || {}, c = d.clinic || {}, pain = (d.pains || [])[0] || {}, b = d.blueprint || null;
      const text = b ? JSON.stringify(b) : "";
      const row = new Array(HEADERS.length).fill("");
      const set = (name, v) => { row[col(name) - 1] = safe_(v); };
      set("Submitted at", d.submitted_at); set("ID", d.id); set("Status", d.status);
      set("Name", p.name); set("Clinic / hospital", p.clinic_name); set("WhatsApp (form)", p.phone ? "+91 " + p.phone : "");
      set("City", p.city); set("Specialties", p.specialty); set("Facility type", p.practice_type);
      set("Patients / day", p.footfall); set("Team size", p.team);
      set("How patients come", join_(c.booking)); set("Software today", c.software);
      set("Who answers WhatsApp/calls", c.responder); set("Owner admin hours", c.admin_hours);
      set("Areas picked", join_(pain.topics)); set("Problems (own words)", pain.pain);
      set("How they imagine it", pain.imagined); set("Imagined options", join_(pain.chips));
      set("Verdict", b && b.thesis); set("First domino", b && b.first_domino && b.first_domino.choice);
      set("Blueprint link", d.link); set("Error", d.error);
      // Stored as-is (not through safe_) so it parses back exactly.
      row[col("Blueprint JSON") - 1] = text.slice(0, CHUNK);
      row[col("Blueprint JSON (2)") - 1] = text.slice(CHUNK, CHUNK * 2);
      row[col("Blueprint JSON (3)") - 1] = text.slice(CHUNK * 2, CHUNK * 3);
      sh.getRange(sh.getLastRow() + 1, 1, 1, HEADERS.length).setNumberFormat("@").setValues([row]);
      return json_({ ok: true });
    }

    if (d.action === "whatsapp") {
      const r = rowOf_(sh, d.id);
      if (!r) return json_({ ok: false, error: "not found" });
      const c = d.contact || {};
      const put = (name, v) => sh.getRange(r, col(name)).setNumberFormat("@").setValue(safe_(v));
      put("WhatsApp requested at", d.requested_at); put("Contact name", c.name); put("Contact email", c.email);
      put("Contact WhatsApp", c.phone ? "+91 " + c.phone : ""); put("WhatsApp status", d.status); put("WhatsApp message ID", d.message_id || "");
      return json_({ ok: true });
    }

    return json_({ ok: false, error: "unknown action" });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const q = (e && e.parameter) || {};
  if (q.secret !== SECRET) return json_({ ok: false, error: "unauthorised" });
  const sh = sheet_();
  const r = rowOf_(sh, q.id);
  if (!r) return json_({ ok: true, found: false });
  const v = sh.getRange(r, 1, 1, HEADERS.length).getValues()[0];
  const at = (name) => v[col(name) - 1];
  const text = String(at("Blueprint JSON")) + String(at("Blueprint JSON (2)")) + String(at("Blueprint JSON (3)"));
  if (!text) return json_({ ok: true, found: false });
  const unsafe = (s) => String(s).replace(/^'/, "");
  return json_({
    ok: true,
    found: true,
    record: {
      id: q.id,
      profile: { name: unsafe(at("Name")), clinic_name: unsafe(at("Clinic / hospital")), practice_type: unsafe(at("Facility type")) },
      blueprint: JSON.parse(text),
    },
  });
}
