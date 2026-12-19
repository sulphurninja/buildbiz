# Clinic & Hospital AI Blueprint: go-live setup

Live at **`/clinic-blueprint`** on the BuildBiz AI site. A doctor fills 3 steps, Claude drafts their
AI Blueprint, every submission lands as a row in a Google Sheet, and "WhatsApp me the blueprint"
sends them a link to their blueprint through Zaptick.

| Piece | Where |
|---|---|
| Form + report page | `public/clinic-blueprint/app.html` (served at `/clinic-blueprint` and `/clinic-blueprint/b/<id>`) |
| AI prompt + schema | `src/lib/clinic-blueprint/prompt.ts` (server only) |
| Draft a blueprint | `POST /api/clinic-blueprint` |
| Open a saved blueprint | `GET /api/clinic-blueprint/<id>` |
| WhatsApp it | `POST /api/clinic-blueprint/send` |
| Sheet script | `docs/clinic-blueprint/apps-script.gs` |

## 1. Google Sheet (collects every submission)

1. Create a Google Sheet, e.g. "Clinic AI Blueprints".
2. **Extensions → Apps Script**, delete the sample code, paste all of `apps-script.gs`.
3. Change `SECRET` at the top to a long random string (keep it; Vercel needs the same value).
4. **Deploy → New deployment → Web app.** Execute as: **Me**. Who has access: **Anyone**. Authorise when asked.
5. Copy the web app URL (ends in `/exec`).

The script creates a `Blueprints` tab: one row per submission with the doctor's answers, the verdict,
the first domino, the blueprint link, WhatsApp status, and the full blueprint JSON in the last columns
(that's what the WhatsApp link reads back, so don't edit those cells). Failed AI runs are logged too,
with status `error`, so no lead is lost.

If you edit the script later: **Deploy → Manage deployments → Edit → New version**, or the old code keeps running.

## 2. Zaptick WhatsApp template

Create and get approved in Zaptick (Templates → New), on the WhatsApp number you want to send from:

- **Name:** `clinic_blueprint_ready`
- **Category:** Utility
- **Language:** English (`en`)
- **Body:**

```
Hi {{1}}, your AI Blueprint for {{2}} is ready.

Open it here: {{3}}

It shows what to automate first, what stays with your team, and your 90-day plan. Reply to this message if you'd like to walk through it on a call.

Team BuildBiz AI
```

Sample values for approval: `Dr Asha Rao`, `Arogya Clinic`, `https://buildbizai.vercel.app/clinic-blueprint/b/2451622c-a85c-476d-9181-8def0c3c1012`.

Then **Developer → API keys** in Zaptick: create a key for that account.

## 3. Vercel environment variables

| Variable | Value |
|---|---|
| `ANTHROPIC_API_KEY` | From console.anthropic.com → API keys |
| `CLINIC_SHEET_URL` | The Apps Script `/exec` URL from step 1 |
| `CLINIC_SHEET_SECRET` | The same `SECRET` you set in the script |
| `ZAPTICK_API_KEY` | The Zaptick API key from step 2 |
| `ZAPTICK_BLUEPRINT_TEMPLATE` | Optional. Defaults to `clinic_blueprint_ready` |
| `ZAPTICK_TEMPLATE_LANGUAGE` | Optional. Defaults to `en` |
| `CLAUDE_MODEL` | Optional. Defaults to `claude-opus-5-5` |
| `NEXT_PUBLIC_SITE_URL` | Optional. The domain used in WhatsApp links; defaults to the site you're on |

Redeploy after adding them. A blueprint takes 1–2 minutes; the route allows 300 s, which needs a
Vercel plan whose function limit is at least that (Pro, or Hobby with Fluid compute).

## 4. Check it

1. Open `/clinic-blueprint`, fill it in with your own number, press **Build my blueprint**.
2. A row appears in the sheet with status `done` and a link.
3. Press **WhatsApp me the blueprint**: the message arrives, the row shows `sent`, and the link opens the same report.

If something is missing the tool says so plainly: without the sheet, blueprints still work but can't be
sent; without the Zaptick key, the WhatsApp button answers "Sending is not set up yet".

## Optional

At the top of the script in `app.html`, `CONFIG.ctaUrl` (booking link) and `CONFIG.whatsapp`
(e.g. `919876543210`) add "Book my systems audit call" and "Talk to us on WhatsApp" buttons to the report.
