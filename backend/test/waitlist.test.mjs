// Node test suite for the Open Movies waitlist core.
// Run from the backend folder:  node --test test/
import test from "node:test";
import assert from "node:assert/strict";
import { handleRequest, csvCell, escapeHtml } from "../supabase/functions/waitlist/core.js";

const ENV = {
  SUPABASE_URL: "https://test.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "service-role-test",
  BREVO_API_KEY: "brevo-test",
  BREVO_SENDER_EMAIL: "noreply@openmovies.example",
  SITE_URL: "https://motasem28.github.io/open-movie",
  PUBLIC_FUNCTION_URL: "https://test.supabase.co/functions/v1/waitlist",
  ADMIN_TOKEN: "admin-secret",
  UNSUBSCRIBE_SECRET: "unsub-secret",
  ALLOWED_ORIGINS: "https://motasem28.github.io",
};

function makeWorld() {
  return { rows: [], emails: [], failEmail: false };
}

function makeFetch(world) {
  return async (url, init = {}) => {
    const u = new URL(String(url));
    const method = (init.method || "GET").toUpperCase();
    const headers = init.headers || {};

    if (u.hostname === "api.brevo.com") {
      assert.equal(headers["api-key"], ENV.BREVO_API_KEY);
      if (world.failEmail) return new Response("fail", { status: 500 });
      const body = JSON.parse(init.body);
      world.emails.push(body);
      return new Response(JSON.stringify({ messageId: "m" + world.emails.length }), { status: 201 });
    }

    if (u.pathname === "/rest/v1/waitlist_subscribers") {
      const params = u.searchParams;
      if (method === "GET") {
        let rows = world.rows.slice();
        for (const [key, value] of params.entries()) {
          if (["select", "order", "limit"].includes(key)) continue;
          const dot = value.indexOf(".");
          const op = value.slice(0, dot);
          const val = value.slice(dot + 1);
          rows = rows.filter((r) => {
            if (op === "eq") return String(r[key]) === val;
            if (op === "gte") return r[key] != null && String(r[key]) >= val;
            if (op === "is") return val === "true" ? r[key] === true : val === "false" ? r[key] === false : r[key] == null;
            throw new Error("unsupported op " + op);
          });
        }
        if (params.get("order") === "created_at.desc") rows.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
        if (params.get("order") === "created_at.asc") rows.sort((a, b) => (a.created_at < b.created_at ? -1 : 1));
        const limit = params.get("limit") ? Number(params.get("limit")) : rows.length;
        return new Response(JSON.stringify(rows.slice(0, limit)), { status: 200 });
      }
      if (method === "POST") {
        const body = JSON.parse(init.body);
        if (world.rows.some((r) => r.email === body.email)) return new Response("duplicate", { status: 409 });
        const row = { id: crypto.randomUUID(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), ...body };
        world.rows.push(row);
        return new Response(JSON.stringify([row]), { status: 201 });
      }
      if (method === "PATCH") {
        const id = params.get("id").slice(3);
        const body = JSON.parse(init.body);
        const row = world.rows.find((r) => r.id === id);
        if (!row) return new Response(JSON.stringify([]), { status: 200 });
        Object.assign(row, body);
        return new Response(JSON.stringify([row]), { status: 200 });
      }
    }
    throw new Error("unexpected fetch " + method + " " + url);
  };
}

async function call(world, path, { method = "POST", body, headers = {} } = {}) {
  const req = new Request("https://test.supabase.co/functions/v1/waitlist" + path, {
    method,
    headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.7", ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  return handleRequest(req, ENV, { fetchImpl: makeFetch(world) });
}

async function jsonOf(res) {
  return JSON.parse(await res.text());
}

function tokenFrom(email) {
  const match = /confirm\?token=([0-9a-f]{64})/.exec(email.textContent);
  assert.ok(match, "confirmation link present");
  return match[1];
}

test("rejects invalid input", async () => {
  const world = makeWorld();
  let res = await call(world, "", { body: { email: "not-an-email", consent: true } });
  assert.equal(res.status, 400);
  assert.equal((await jsonOf(res)).error, "invalid_email");

  res = await call(world, "", { body: { email: "a@example.com" } });
  assert.equal(res.status, 400);
  assert.equal((await jsonOf(res)).error, "consent_required");

  res = await call(world, "", { body: { email: "a@example.com", consent: true, elapsedMs: 100 } });
  assert.equal(res.status, 400);
  assert.equal((await jsonOf(res)).error, "too_fast");

  res = await call(world, "", { method: "POST", body: "{bad json" });
  assert.equal(res.status, 400);
  res = await call(world, "", { method: "GET" });
  assert.equal(res.status, 405);
});

test("honeypot drops bots without storing or emailing", async () => {
  const world = makeWorld();
  const res = await call(world, "", {
    body: { email: "bot@example.com", consent: true, website: "http://spam.example", elapsedMs: 5000 },
  });
  assert.equal(res.status, 200);
  assert.equal((await jsonOf(res)).message, "check_inbox");
  assert.equal(world.rows.length, 0);
  assert.equal(world.emails.length, 0);
});

test("double opt-in: subscribe, duplicate prevention, confirm", async () => {
  const world = makeWorld();
  const email = "Person@Example.com";

  let res = await call(world, "", { body: { email, consent: true, elapsedMs: 4000, website: "" }, headers: { origin: "https://motasem28.github.io" } });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("access-control-allow-origin"), "https://motasem28.github.io");
  assert.equal((await jsonOf(res)).message, "check_inbox");
  assert.equal(world.rows.length, 1);
  assert.equal(world.rows[0].email, "person@example.com");
  assert.equal(world.rows[0].status, "pending");
  assert.equal(world.rows[0].consent_updates, true);
  assert.ok(world.rows[0].confirm_token_hash);
  assert.ok(!("token" in world.rows[0]));
  assert.equal(world.emails.length, 1);
  assert.match(world.emails[0].subject, /Confirm your Open Movies waitlist email/);
  assert.doesNotMatch(world.emails[0].textContent, /undefined/);

  // Second subscribe inside the cooldown does not send another email.
  res = await call(world, "", { body: { email, consent: true, elapsedMs: 4000 } });
  assert.equal((await jsonOf(res)).message, "already_pending");
  assert.equal(world.emails.length, 1);

  // Confirm with the token from the email.
  const token = tokenFrom(world.emails[0]);
  res = await call(world, "/confirm?token=" + token, { method: "GET" });
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("location"), ENV.SITE_URL + "/confirmed.html?status=confirmed");
  assert.equal(world.rows[0].status, "confirmed");
  assert.ok(world.rows[0].confirmed_at);
  assert.equal(world.rows[0].confirm_expires_at, null);

  // Reusing the token reports "already".
  res = await call(world, "/confirm?token=" + token, { method: "GET" });
  assert.equal(res.headers.get("location"), ENV.SITE_URL + "/confirmed.html?status=already");

  // A confirmed subscriber is not emailed again or duplicated.
  res = await call(world, "", { body: { email: "person@example.com", consent: true, elapsedMs: 4000 } });
  assert.equal((await jsonOf(res)).message, "already_confirmed");
  assert.equal(world.rows.length, 1);
  assert.equal(world.emails.length, 1);
});

test("invalid and expired confirmation tokens", async () => {
  const world = makeWorld();
  let res = await call(world, "/confirm?token=deadbeef", { method: "GET" });
  assert.equal(res.headers.get("location"), ENV.SITE_URL + "/confirmed.html?status=invalid");

  await call(world, "", { body: { email: "late@example.com", consent: true, elapsedMs: 4000 } });
  const token = tokenFrom(world.emails[0]);
  world.rows[0].confirm_expires_at = new Date(Date.now() - 1000).toISOString();
  res = await call(world, "/confirm?token=" + token, { method: "GET" });
  assert.equal(res.headers.get("location"), ENV.SITE_URL + "/confirmed.html?status=expired");
  assert.equal(world.rows[0].status, "pending");
});

test("unsubscribe link is signed and stops all future email", async () => {
  const world = makeWorld();
  await call(world, "", { body: { email: "reader@example.com", consent: true, elapsedMs: 4000 } });
  const token = tokenFrom(world.emails[0]);
  await call(world, "/confirm?token=" + token, { method: "GET" });

  // Wrong signature is refused.
  let res = await call(world, "/unsubscribe?e=reader%40example.com&t=" + "0".repeat(64), { method: "GET" });
  assert.equal(res.headers.get("location"), ENV.SITE_URL + "/unsubscribed.html?status=invalid");
  assert.equal(world.rows[0].status, "confirmed");

  // Get the real signed link via the admin preview.
  res = await call(world, "", {
    headers: { "x-admin-token": "admin-secret" },
    body: {
      action: "admin_preview",
      announcement: { subject: "Launch", heading: "Open Movies", body: "Hello there.", ctaLabel: "", ctaUrl: "" },
    },
  });
  const preview = await jsonOf(res);
  const unsub = /unsubscribe\?e=[^"<\s]+/.exec(preview.html)[0].replace(/&amp;/g, "&");
  res = await call(world, "/" + unsub, { method: "GET" });
  assert.equal(res.headers.get("location"), ENV.SITE_URL + "/unsubscribed.html?status=unsubscribed");
  assert.equal(world.rows[0].status, "unsubscribed");
  assert.equal(world.rows[0].consent_updates, false);

  // A former subscriber can opt in again.
  res = await call(world, "", { body: { email: "reader@example.com", consent: true, elapsedMs: 4000 } });
  assert.equal((await jsonOf(res)).message, "check_inbox");
  assert.equal(world.rows[0].status, "pending");
});

test("rate limit per connection", async () => {
  const world = makeWorld();
  world.rows = [];
  for (let i = 0; i < 12; i++) {
    world.rows.push({ id: crypto.randomUUID(), email: `old${i}@example.com`, status: "pending", ip_hash: null, created_at: new Date().toISOString() });
  }
  await call(world, "", { body: { email: "first@example.com", consent: true, elapsedMs: 4000 } });
  const ipHash = world.rows[world.rows.length - 1].ip_hash;
  assert.ok(ipHash);
  for (const row of world.rows) row.ip_hash = ipHash;
  const res = await call(world, "", { body: { email: "one-more@example.com", consent: true, elapsedMs: 4000 } });
  assert.equal(res.status, 429);
  assert.equal((await jsonOf(res)).error, "rate_limited");
  assert.equal(world.rows.length, 13);
});

test("email failures return a clean error and keep the row pending", async () => {
  const world = makeWorld();
  world.failEmail = true;
  const res = await call(world, "", { body: { email: "x@example.com", consent: true, elapsedMs: 4000 } });
  assert.equal(res.status, 502);
  assert.equal((await jsonOf(res)).error, "email_failed");
  assert.equal(world.rows[0].status, "pending");
});

test("admin endpoints require the admin token", async () => {
  const world = makeWorld();
  for (const action of ["admin_stats", "admin_list", "admin_export", "admin_preview", "admin_send_launch"]) {
    const res = await call(world, "", { body: { action } });
    assert.equal(res.status, 401, action);
    const wrong = await call(world, "", { body: { action }, headers: { "x-admin-token": "wrong" } });
    assert.equal(wrong.status, 401, action);
  }
});

test("admin export, preview and approved launch send", async () => {
  const world = makeWorld();
  // Two confirmed subscribers, one unsubscribed, one pending, one confirmed without consent.
  await call(world, "", { body: { email: "one@example.com", consent: true, elapsedMs: 4000 } });
  await call(world, "", { body: { email: "two@example.com", consent: true, elapsedMs: 4000 }, headers: { "x-forwarded-for": "203.0.113.8" } });
  await call(world, "", { body: { email: "three@example.com", consent: true, elapsedMs: 4000 }, headers: { "x-forwarded-for": "203.0.113.9" } });
  await call(world, "", { body: { email: "four@example.com", consent: true, elapsedMs: 4000 }, headers: { "x-forwarded-for": "203.0.113.10" } });
  const tokens = world.emails.map((m) => tokenFrom(m));
  await call(world, "/confirm?token=" + tokens[0], { method: "GET" });
  await call(world, "/confirm?token=" + tokens[1], { method: "GET" });
  await call(world, "/confirm?token=" + tokens[2], { method: "GET" });
  world.rows[2].status = "unsubscribed";
  world.rows[2].consent_updates = false;
  world.rows[3].consent_updates = false; // pending anyway
  world.emails.length = 0;

  const admin = { "x-admin-token": "admin-secret" };
  let res = await call(world, "", { headers: admin, body: { action: "admin_stats" } });
  let data = await jsonOf(res);
  assert.equal(data.stats.total, 4);
  assert.equal(data.stats.confirmed, 2);
  assert.equal(data.stats.unsubscribed, 1);
  assert.equal(data.stats.pending, 1);
  assert.equal(data.stats.consent_updates, 2);
  assert.equal(data.subscribers.length, 0);

  res = await call(world, "", { headers: admin, body: { action: "admin_list" } });
  data = await jsonOf(res);
  assert.equal(data.subscribers.length, 4);

  res = await call(world, "", { headers: admin, body: { action: "admin_export" } });
  data = await jsonOf(res);
  assert.match(data.csv, /^email,status,consent_updates,ref,created_at,confirmed_at,unsubscribed_at,launch_sent_at/);
  assert.match(data.csv, /one@example\.com,confirmed,true/);
  assert.equal(data.csv.trim().split("\r\n").length, 5);

  const announcement = {
    subject: "Open Movies is ready",
    heading: "Open Movies is ready",
    body: "Hello!\n\nThe waitlist is now open.\n\nThank you for waiting.",
    ctaLabel: "Open Open Movies",
    ctaUrl: "https://example.com/open",
  };

  res = await call(world, "", { headers: admin, body: { action: "admin_preview", announcement } });
  data = await jsonOf(res);
  assert.equal(data.ok, true);
  assert.equal(data.recipients, 2);
  assert.match(data.html, /Open Open Movies/);
  assert.match(data.html, /unsubscribe\?e=/);

  // Invalid announcement data is refused.
  res = await call(world, "", { headers: admin, body: { action: "admin_preview", announcement: { ...announcement, ctaUrl: "javascript:alert(1)" } } });
  assert.equal(res.status, 400);
  assert.equal((await jsonOf(res)).error, "invalid_cta_url");

  // HTML is escaped in the email body.
  res = await call(world, "", { headers: admin, body: { action: "admin_preview", announcement: { ...announcement, heading: "<script>x</script>" } } });
  data = await jsonOf(res);
  assert.doesNotMatch(data.html, /<script>x<\/script>/);
  assert.match(data.html, /&lt;script&gt;x&lt;\/script&gt;/);

  // A test send reaches only the test address.
  res = await call(world, "", { headers: admin, body: { action: "admin_send_test", announcement, testEmail: "owner@example.com" } });
  assert.equal((await jsonOf(res)).ok, true);
  assert.equal(world.emails.length, 1);
  assert.equal(world.emails[0].to[0].email, "owner@example.com");
  assert.match(world.emails[0].subject, /^\[TEST\] /);
  world.emails.length = 0;

  // Without explicit approval nothing is sent.
  res = await call(world, "", { headers: admin, body: { action: "admin_send_launch", announcement } });
  assert.equal(res.status, 400);
  assert.equal((await jsonOf(res)).error, "approval_required");
  assert.equal(world.emails.length, 0);

  // Approved launch sends only to confirmed + consented subscribers.
  res = await call(world, "", { headers: admin, body: { action: "admin_send_launch", announcement, approved: true, confirm: "SEND" } });
  data = await jsonOf(res);
  assert.equal(data.ok, true);
  assert.equal(data.sent, 2);
  assert.equal(data.failed, 0);
  assert.equal(data.remaining, 0);
  assert.deepEqual(world.emails.map((m) => m.to[0].email).sort(), ["one@example.com", "two@example.com"]);
  for (const mail of world.emails) {
    assert.match(mail.textContent, /Unsubscribe: https:\/\/test\.supabase\.co\/functions\/v1\/waitlist\/unsubscribe\?e=/);
    assert.match(mail.headers["List-Unsubscribe"], /^<https:\/\/test\.supabase\.co\/functions\/v1\/waitlist\/unsubscribe\?e=/);
  }
  assert.ok(world.rows[0].launch_sent_at && world.rows[1].launch_sent_at);
  assert.equal(world.rows[2].launch_sent_at, null);

  // Running again does not email anyone twice.
  world.emails.length = 0;
  res = await call(world, "", { headers: admin, body: { action: "admin_send_launch", announcement, approved: true, confirm: "SEND" } });
  data = await jsonOf(res);
  assert.equal(data.sent, 0);
  assert.equal(world.emails.length, 0);
});

test("small helpers", () => {
  assert.equal(csvCell("=cmd|' /C calc'!A0"), "'=cmd|' /C calc'!A0");
  assert.equal(csvCell("=1,2"), "\"'=1,2\"");
  assert.equal(csvCell('a,"b"'), '"a,""b"""');
  assert.equal(escapeHtml("<b>&\"'"), "&lt;b&gt;&amp;&quot;&#39;");
});
