/*
 * Open Movies waitlist — core request handler.
 *
 * Runs inside a Supabase Edge Function (Deno) and is also imported by the
 * Node test suite. It uses only Web-standard APIs (fetch, crypto.subtle)
 * so the same code runs in both runtimes.
 *
 * Endpoints (single function):
 *   POST {functionUrl}  action=subscribe        { email, consent, website, elapsedMs, ref }
 *   GET  {functionUrl}/confirm?token=...        confirms a pending subscriber, then redirects
 *   GET  {functionUrl}/unsubscribe?e=...&t=...  unsubscribes, then redirects
 *   POST {functionUrl}  action=admin_*          requires header x-admin-token
 *
 * Secrets stay in edge function environment variables. No email address is
 * written to logs and no subscriber data is stored in the public repository.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TOKEN_RE = /^[0-9a-f]{64}$/;
const CONFIRM_TTL_MS = 48 * 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const IP_WINDOW_MS = 60 * 60 * 1000;
const IP_MAX_PER_WINDOW = 12;
const MIN_FILL_MS = 800;

const encoder = new TextEncoder();

/* ------------------------------------------------------------------ utils */

function hex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(text));
  return hex(digest);
}

async function hmacHex(secret, text) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(text));
  return hex(sig);
}

function randomToken(bytes = 32) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeEmail(value) {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length < 3 || email.length > 254) return null;
  const at = email.indexOf("@");
  if (at < 1 || at !== email.lastIndexOf("@")) return null;
  if (email.slice(at + 1).length > 253) return null;
  if (!EMAIL_RE.test(email)) return null;
  return email;
}

export function csvCell(value) {
  let text = value == null ? "" : String(value);
  // Stop spreadsheet formula injection.
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  if (/[",\r\n]/.test(text)) text = '"' + text.replace(/"/g, '""') + '"';
  return text;
}

/* ------------------------------------------------------------- CORS / HTTP */

function corsHeaders(env, req) {
  const origin = (req.headers.get("origin") || "").trim();
  const defaultOrigin = "https://motasem28.github.io";
  const allowed = (env.ALLOWED_ORIGINS || defaultOrigin)
    .split(",").map((s) => s.trim()).filter(Boolean);
  // GitHub Pages serves the site from the account origin.
  const allow = origin && allowed.includes(origin) ? origin : allowed[0] || defaultOrigin;
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Headers": "content-type, x-admin-token",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function json(status, body, cors) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...cors,
    },
  });
}

function redirect(location, cors) {
  return new Response(null, {
    status: 302,
    headers: { Location: location, "Cache-Control": "no-store", ...cors },
  });
}

/* --------------------------------------------------------------- database */

function restDb(env, fetchImpl) {
  const base = String(env.SUPABASE_URL || "").replace(/\/+$/, "") + "/rest/v1/waitlist_subscribers";
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  const headers = {
    apikey: key,
    Authorization: "Bearer " + key,
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  async function request(method, url, body, prefer) {
    const res = await fetchImpl(url, {
      method,
      headers: prefer ? { ...headers, Prefer: prefer } : headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error("db_" + res.status + "_" + text.slice(0, 200));
    }
    if (res.status === 204) return null;
    const text = await res.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }

  async function selectOne(query) {
    const rows = await request("GET", base + "?" + query);
    return Array.isArray(rows) && rows.length ? rows[0] : null;
  }

  return {
    async findByEmail(email) {
      return selectOne("email=eq." + encodeURIComponent(email) + "&select=*&limit=1");
    },
    async findByConfirmHash(hash) {
      return selectOne("confirm_token_hash=eq." + encodeURIComponent(hash) + "&select=*&limit=1");
    },
    async findById(id) {
      return selectOne("id=eq." + encodeURIComponent(id) + "&select=*&limit=1");
    },
    async recentCountByIp(ipHash, sinceIso) {
      const rows = await request(
        "GET",
        base + "?ip_hash=eq." + encodeURIComponent(ipHash) + "&created_at=gte." + encodeURIComponent(sinceIso) + "&select=id",
      );
      return Array.isArray(rows) ? rows.length : 0;
    },
    async insert(row) {
      const rows = await request("POST", base, row, "return=representation");
      return Array.isArray(rows) ? rows[0] : null;
    },
    async update(id, patch) {
      const rows = await request("PATCH", base + "?id=eq." + encodeURIComponent(id), patch, "return=representation");
      return Array.isArray(rows) ? rows[0] : null;
    },
    async listAll() {
      return await request("GET", base + "?select=*&order=created_at.desc&limit=5000") || [];
    },
    async listLaunchBatch(limit) {
      return await request(
        "GET",
        base +
          "?select=*&status=eq.confirmed&consent_updates=is.true&launch_sent_at=is.null&order=created_at.asc&limit=" +
          encodeURIComponent(String(limit)),
      ) || [];
    },
  };
}

/* ------------------------------------------------------------------ email */

function emailLayout(inner) {
  return [
    '<!doctype html><html><body style="margin:0;padding:0;background:#09090a;">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#09090a;padding:28px 12px;">',
    '<tr><td align="center">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#121214;border:1px solid #27272a;border-radius:12px;">',
    '<tr><td style="padding:26px 28px 8px 28px;font-family:Arial,Helvetica,sans-serif;">',
    '<span style="display:inline-block;width:7px;height:24px;background:#c9151f;vertical-align:middle;border-radius:2px;"></span>',
    '<span style="display:inline-block;width:7px;height:24px;background:#c9151f;vertical-align:middle;border-radius:2px;margin-left:4px;"></span>',
    '<span style="display:inline-block;margin-left:10px;font-size:12px;letter-spacing:3px;font-weight:bold;color:#f4f4f5;vertical-align:middle;">OPEN MOVIES</span>',
    "</td></tr>",
    '<tr><td style="padding:18px 28px 28px 28px;font-family:Arial,Helvetica,sans-serif;color:#f4f4f5;font-size:16px;line-height:1.6;">',
    inner,
    "</td></tr>",
    "</table>",
    '<p style="max-width:560px;margin:16px auto 0 auto;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#71717a;text-align:center;">',
    "Open Movies is a personal media-library and streaming application in development. It does not provide movies or copyrighted media.",
    "</p>",
    "</td></tr></table></body></html>",
  ].join("");
}

function htmlButton(url, label) {
  return (
    '<p style="margin:24px 0;"><a href="' +
    escapeHtml(url) +
    '" style="display:inline-block;background:#c9151f;color:#ffffff;text-decoration:none;font-weight:bold;font-size:14px;letter-spacing:1px;padding:14px 24px;border-radius:8px;">' +
    escapeHtml(label) +
    "</a></p>"
  );
}

function confirmationEmail(confirmUrl, siteUrl) {
  const subject = "Confirm your Open Movies waitlist email";
  const text = [
    "Confirm your Open Movies waitlist email",
    "",
    "Open this link to confirm your email address:",
    confirmUrl,
    "",
    "The link works for 48 hours.",
    "If you did not ask to join the Open Movies waitlist, ignore this email. Nothing is saved without your confirmation.",
    "",
    "Open Movies is a personal media-library application in development.",
    siteUrl,
  ].join("\n");
  const html = emailLayout(
    [
      '<h1 style="margin:0 0 12px 0;font-size:24px;line-height:1.25;color:#f4f4f5;">Confirm your waitlist email</h1>',
      '<p style="margin:0 0 8px 0;color:#d4d4d8;">Open the button below to confirm your email address for the Open Movies waitlist.</p>',
      htmlButton(confirmUrl, "CONFIRM MY EMAIL"),
      '<p style="margin:0 0 8px 0;font-size:13px;color:#a1a1aa;">The link works for 48 hours. If the button does not open, copy this address into your browser:</p>',
      '<p style="margin:0 0 16px 0;font-size:13px;word-break:break-all;"><a href="' +
        escapeHtml(confirmUrl) +
        '" style="color:#f4f4f5;">' +
        escapeHtml(confirmUrl) +
        "</a></p>",
      '<p style="margin:0;font-size:13px;color:#a1a1aa;">If you did not ask to join, ignore this email. Nothing is saved without your confirmation.</p>',
    ].join(""),
  );
  return { subject, html, text };
}

function validateAnnouncement(input) {
  const src = input && typeof input === "object" ? input : {};
  const str = (v) => (typeof v === "string" ? v.trim() : "");
  const subject = str(src.subject);
  const heading = str(src.heading);
  const body = str(src.body);
  const ctaLabel = str(src.ctaLabel);
  const ctaUrl = str(src.ctaUrl);

  if (!subject || subject.length > 140) return { error: "invalid_subject" };
  if (!heading || heading.length > 140) return { error: "invalid_heading" };
  if (!body || body.length > 6000) return { error: "invalid_body" };
  if (ctaLabel.length > 60) return { error: "invalid_cta" };
  if (ctaUrl) {
    if (ctaUrl.length > 500 || !/^https:\/\/\S+$/i.test(ctaUrl)) return { error: "invalid_cta_url" };
    if (!ctaLabel) return { error: "invalid_cta" };
  }
  return { value: { subject, heading, body, ctaLabel: ctaUrl ? ctaLabel : "", ctaUrl } };
}

function launchEmail(announcement, unsubscribeUrl, siteUrl) {
  const paragraphs = announcement.body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const text = [
    announcement.heading,
    "",
    announcement.body,
    ...(announcement.ctaUrl ? ["", announcement.ctaLabel + ": " + announcement.ctaUrl] : []),
    "",
    "— Open Movies",
    siteUrl,
    "",
    "You receive this email because you confirmed your address on the Open Movies waitlist.",
    "Unsubscribe: " + unsubscribeUrl,
  ].join("\n");

  const html = emailLayout(
    [
      '<h1 style="margin:0 0 14px 0;font-size:24px;line-height:1.25;color:#f4f4f5;">',
      escapeHtml(announcement.heading),
      "</h1>",
      paragraphs
        .map(
          (p) =>
            '<p style="margin:0 0 14px 0;color:#d4d4d8;">' + escapeHtml(p).replace(/\n/g, "<br>") + "</p>",
        )
        .join(""),
      announcement.ctaUrl ? htmlButton(announcement.ctaUrl, announcement.ctaLabel) : "",
      '<p style="margin:22px 0 0 0;font-size:13px;color:#a1a1aa;">You receive this email because you confirmed your address on the Open Movies waitlist.</p>',
      '<p style="margin:8px 0 0 0;font-size:13px;color:#a1a1aa;"><a href="' +
        escapeHtml(unsubscribeUrl) +
        '" style="color:#a1a1aa;">Unsubscribe</a> from Open Movies waitlist emails.</p>',
    ].join(""),
  );
  return { subject: announcement.subject, html, text };
}

async function sendEmail(env, fetchImpl, message) {
  if (!env.BREVO_API_KEY || !env.BREVO_SENDER_EMAIL) {
    const err = new Error("email_not_configured");
    err.code = "email_not_configured";
    throw err;
  }
  const payload = {
    sender: { name: env.BREVO_SENDER_NAME || "Open Movies", email: env.BREVO_SENDER_EMAIL },
    to: [{ email: message.to }],
    subject: message.subject,
    htmlContent: message.html,
    textContent: message.text,
  };
  if (message.headers && Object.keys(message.headers).length) payload.headers = message.headers;

  const res = await fetchImpl("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": env.BREVO_API_KEY,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    const err = new Error("email_" + res.status + "_" + detail.slice(0, 200));
    err.code = res.status === 401 || res.status === 403 ? "email_auth" : "email_failed";
    throw err;
  }
}

/* --------------------------------------------------------------- helpers */

function siteBase(env) {
  return String(env.SITE_URL || "https://motasem28.github.io/open-movie").replace(/\/+$/, "");
}

function functionBase(env, req) {
  if (env.PUBLIC_FUNCTION_URL) return String(env.PUBLIC_FUNCTION_URL).replace(/\/+$/, "");
  const u = new URL(req.url);
  return u.origin + u.pathname.replace(/\/+$/, "");
}

async function unsubscribeUrlFor(env, req, email) {
  const secret = env.UNSUBSCRIBE_SECRET;
  const token = await hmacHex(secret, "unsubscribe:" + email);
  return (
    functionBase(env, req) +
    "/unsubscribe?e=" + encodeURIComponent(email) + "&t=" + token
  );
}

/* --------------------------------------------------------------- handlers */

async function handleSubscribe(req, env, fetchImpl, db, body, cors) {
  const email = normalizeEmail(body.email);
  if (!email) return json(400, { ok: false, error: "invalid_email" }, cors);
  if (body.consent !== true) return json(400, { ok: false, error: "consent_required" }, cors);

  // Honeypot: a filled hidden field means a bot. Answer as success, store nothing.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return json(200, { ok: true, message: "check_inbox" }, cors);
  }
  if (typeof body.elapsedMs === "number" && body.elapsedMs < MIN_FILL_MS) {
    return json(400, { ok: false, error: "too_fast" }, cors);
  }

  const now = new Date();
  const nowIso = now.toISOString();

  // Abuse limit per connection, keyed by a salted hash of the client IP.
  const forwarded = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  const clientIp = forwarded || req.headers.get("cf-connecting-ip") || "";
  let ipHash = null;
  if (clientIp) {
    ipHash = await sha256Hex((env.IP_SALT || "open-movies") + ":" + clientIp);
    const since = new Date(now.getTime() - IP_WINDOW_MS).toISOString();
    const recent = await db.recentCountByIp(ipHash, since);
    if (recent >= IP_MAX_PER_WINDOW) {
      return json(429, { ok: false, error: "rate_limited" }, cors);
    }
  }

  const existing = await db.findByEmail(email);
  if (existing && existing.status === "confirmed") {
    return json(200, { ok: true, message: "already_confirmed" }, cors);
  }
  if (existing && existing.status === "pending") {
    const last = Date.parse(existing.updated_at || existing.created_at || 0) || 0;
    if (now.getTime() - last < RESEND_COOLDOWN_MS) {
      return json(200, { ok: true, message: "already_pending" }, cors);
    }
  }

  const token = randomToken(32);
  const tokenHash = await sha256Hex(token);
  const expiresIso = new Date(now.getTime() + CONFIRM_TTL_MS).toISOString();
  const ref = typeof body.ref === "string" ? body.ref.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) : "";

  const fields = {
    email,
    status: "pending",
    consent_updates: true,
    confirm_token_hash: tokenHash,
    confirm_expires_at: expiresIso,
    unsubscribed_at: null,
    launch_sent_at: null,
    updated_at: nowIso,
  };

  if (existing) {
    // A pending entry gets a fresh token. A former subscriber must opt in again.
    await db.update(existing.id, fields);
  } else {
    await db.insert({
      ...fields,
      created_at: nowIso,
      ip_hash: ipHash,
      ref: ref || null,
    });
  }

  const confirmUrl = functionBase(env, req) + "/confirm?token=" + token;
  const mail = confirmationEmail(confirmUrl, siteBase(env));
  try {
    await sendEmail(env, fetchImpl, {
      to: email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });
  } catch (err) {
    console.error("waitlist confirmation email failed: " + (err.code || err.message));
    return json(502, { ok: false, error: "email_failed" }, cors);
  }

  return json(200, { ok: true, message: "check_inbox" }, cors);
}

async function handleConfirm(req, env, db, url, cors) {
  const site = siteBase(env);
  const token = (url.searchParams.get("token") || "").trim().toLowerCase();
  if (!TOKEN_RE.test(token)) return redirect(site + "/confirmed.html?status=invalid", cors);

  const hash = await sha256Hex(token);
  const row = await db.findByConfirmHash(hash);
  if (!row) return redirect(site + "/confirmed.html?status=invalid", cors);
  if (row.status === "confirmed") return redirect(site + "/confirmed.html?status=already", cors);

  const expires = Date.parse(row.confirm_expires_at || 0) || 0;
  const now = new Date();
  if (!expires || now.getTime() > expires) {
    return redirect(site + "/confirmed.html?status=expired", cors);
  }

  await db.update(row.id, {
    status: "confirmed",
    consent_updates: true,
    confirmed_at: now.toISOString(),
    updated_at: now.toISOString(),
    // Keep the hash so a second click on the same link reports "already".
    confirm_expires_at: null,
    unsubscribed_at: null,
  });
  return redirect(site + "/confirmed.html?status=confirmed", cors);
}

async function handleUnsubscribe(env, db, url, cors) {
  const site = siteBase(env);
  const email = normalizeEmail(url.searchParams.get("e") || "");
  const token = (url.searchParams.get("t") || "").trim().toLowerCase();
  if (!email || !token || !env.UNSUBSCRIBE_SECRET) {
    return redirect(site + "/unsubscribed.html?status=invalid", cors);
  }
  const expected = await hmacHex(env.UNSUBSCRIBE_SECRET, "unsubscribe:" + email);
  if (!timingSafeEqual(expected, token)) {
    return redirect(site + "/unsubscribed.html?status=invalid", cors);
  }
  const row = await db.findByEmail(email);
  if (row) {
    await db.update(row.id, {
      status: "unsubscribed",
      consent_updates: false,
      unsubscribed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      confirm_token_hash: null,
      confirm_expires_at: null,
    });
  }
  return redirect(site + "/unsubscribed.html?status=unsubscribed", cors);
}

function publicSubscriber(row) {
  return {
    id: row.id,
    email: row.email,
    status: row.status,
    consent_updates: row.consent_updates === true,
    ref: row.ref || "",
    created_at: row.created_at,
    confirmed_at: row.confirmed_at,
    unsubscribed_at: row.unsubscribed_at,
    launch_sent_at: row.launch_sent_at,
  };
}

async function handleAdmin(req, env, fetchImpl, db, body, cors) {
  const provided = req.headers.get("x-admin-token") || "";
  if (!env.ADMIN_TOKEN) return json(503, { ok: false, error: "admin_not_configured" }, cors);
  const a = await sha256Hex(provided);
  const b = await sha256Hex(env.ADMIN_TOKEN);
  if (!provided || !timingSafeEqual(a, b)) return json(401, { ok: false, error: "unauthorized" }, cors);

  const action = body.action;

  if (action === "admin_stats" || action === "admin_list") {
    const rows = await db.listAll();
    const stats = { total: rows.length, confirmed: 0, pending: 0, unsubscribed: 0, launch_sent: 0, consent_updates: 0 };
    for (const row of rows) {
      if (row.status === "confirmed") stats.confirmed++;
      else if (row.status === "pending") stats.pending++;
      else if (row.status === "unsubscribed") stats.unsubscribed++;
      if (row.launch_sent_at) stats.launch_sent++;
      if (row.consent_updates === true && row.status === "confirmed") stats.consent_updates++;
    }
    return json(200, {
      ok: true,
      stats,
      subscribers: action === "admin_list" ? rows.map(publicSubscriber) : [],
    }, cors);
  }

  if (action === "admin_export") {
    const rows = await db.listAll();
    const header = ["email", "status", "consent_updates", "ref", "created_at", "confirmed_at", "unsubscribed_at", "launch_sent_at"];
    const lines = [header.join(",")];
    for (const row of rows) {
      const sub = publicSubscriber(row);
      lines.push(header.map((key) => csvCell(sub[key])).join(","));
    }
    return json(200, { ok: true, filename: "open-movies-waitlist.csv", csv: lines.join("\r\n") + "\r\n" }, cors);
  }

  if (action === "admin_preview" || action === "admin_send_test") {
    const checked = validateAnnouncement(body.announcement);
    if (checked.error) return json(400, { ok: false, error: checked.error }, cors);
    const announcement = checked.value;

    if (action === "admin_send_test") {
      const to = normalizeEmail(body.testEmail);
      if (!to) return json(400, { ok: false, error: "invalid_email" }, cors);
      const unsub = await unsubscribeUrlFor(env, req, to);
      const mail = launchEmail(announcement, unsub, siteBase(env));
      try {
        await sendEmail(env, fetchImpl, {
          to,
          subject: "[TEST] " + mail.subject,
          html: mail.html,
          text: mail.text,
          headers: { "List-Unsubscribe": "<" + unsub + ">" },
        });
      } catch (err) {
        console.error("launch test email failed: " + (err.code || err.message));
        return json(502, { ok: false, error: err.code === "email_not_configured" ? "email_not_configured" : "email_failed" }, cors);
      }
      return json(200, { ok: true, test: true }, cors);
    }

    const rows = await db.listAll();
    const eligible = rows.filter((r) => r.status === "confirmed" && r.consent_updates === true && !r.launch_sent_at);
    const previewTo = rows.find((r) => r.status === "confirmed") || { email: "subscriber@example.com" };
    const unsub = await unsubscribeUrlFor(env, req, previewTo.email);
    const mail = launchEmail(announcement, unsub, siteBase(env));
    return json(200, {
      ok: true,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      recipients: eligible.length,
      already_sent: rows.filter((r) => r.launch_sent_at).length,
    }, cors);
  }

  if (action === "admin_send_launch") {
    if (body.approved !== true || body.confirm !== "SEND") {
      return json(400, { ok: false, error: "approval_required" }, cors);
    }
    const checked = validateAnnouncement(body.announcement);
    if (checked.error) return json(400, { ok: false, error: checked.error }, cors);
    const announcement = checked.value;

    const limit = Math.min(Math.max(parseInt(env.LAUNCH_BATCH_SIZE || "50", 10) || 50, 1), 200);
    const rows = await db.listLaunchBatch(limit);
    let sent = 0;
    let failed = 0;
    for (const row of rows) {
      try {
        const unsub = await unsubscribeUrlFor(env, req, row.email);
        const mail = launchEmail(announcement, unsub, siteBase(env));
        await sendEmail(env, fetchImpl, {
          to: row.email,
          subject: mail.subject,
          html: mail.html,
          text: mail.text,
          headers: { "List-Unsubscribe": "<" + unsub + ">" },
        });
        await db.update(row.id, { launch_sent_at: new Date().toISOString(), updated_at: new Date().toISOString() });
        sent++;
      } catch (err) {
        failed++;
        console.error("launch send failed for one subscriber: " + (err.code || err.message));
        if (err.code === "email_auth" || err.code === "email_not_configured") break;
      }
    }
    const remaining = (await db.listLaunchBatch(1000)).length;
    return json(200, { ok: sent > 0 || rows.length === 0, sent, failed, remaining }, cors);
  }

  return json(400, { ok: false, error: "unknown_action" }, cors);
}

/* ------------------------------------------------------------- entrypoint */

export async function handleRequest(req, env, options = {}) {
  const fetchImpl = options.fetchImpl || ((...args) => fetch(...args));
  const cors = corsHeaders(env || {}, req);
  const url = new URL(req.url);

  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

  try {
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
      return json(503, { ok: false, error: "backend_not_configured" }, cors);
    }
    const db = restDb(env, fetchImpl);
    const segments = url.pathname.replace(/\/+$/, "").split("/");
    const last = segments[segments.length - 1];

    if (req.method === "GET" && last === "confirm") return await handleConfirm(req, env, db, url, cors);
    if (req.method === "GET" && last === "unsubscribe") return await handleUnsubscribe(env, db, url, cors);

    if (req.method !== "POST") return json(405, { ok: false, error: "method_not_allowed" }, cors);

    let body;
    try {
      body = await req.json();
    } catch {
      return json(400, { ok: false, error: "invalid_json" }, cors);
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json(400, { ok: false, error: "invalid_json" }, cors);
    }

    const action = typeof body.action === "string" ? body.action : "subscribe";
    if (action === "subscribe") return await handleSubscribe(req, env, fetchImpl, db, body, cors);
    if (action.startsWith("admin_")) return await handleAdmin(req, env, fetchImpl, db, body, cors);
    return json(400, { ok: false, error: "unknown_action" }, cors);
  } catch (err) {
    // Never log email addresses or tokens.
    console.error("waitlist request failed: " + (err && err.message ? err.message.slice(0, 160) : "unknown"));
    return json(500, { ok: false, error: "server_error" }, cors);
  }
}
