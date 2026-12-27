# Open Movies waitlist backend

The website in `site/` is static and runs on GitHub Pages. The waitlist uses a small serverless backend so subscriber emails are never stored in the public repository.

## Architecture

| Part | Service | Free plan (checked December 2026) |
| --- | --- | --- |
| Website | GitHub Pages | Free for public repositories |
| Database + API | Supabase (Postgres + Edge Functions) | 2 active projects, 500 MB database, 500,000 function calls per month. Projects pause after 1 week of low activity. |
| Email | Brevo transactional email API | 300 emails per day, 100,000 contacts. |

Flow:

1. Visitor submits the form on the landing page. The browser posts to the `waitlist` Edge Function.
2. The function validates the email, checks consent, limits abuse, stores a **pending** row with a hashed one-time token, and sends a confirmation email. Nothing else is stored until the visitor confirms.
3. The confirmation link calls the function. It marks the row **confirmed** and redirects to `confirmed.html`.
4. Every email contains a signed unsubscribe link. It marks the row **unsubscribed** and stops future email.
5. The owner opens `/admin.html`, enters the admin token, reviews subscribers, exports a CSV, previews the launch announcement, sends a test, then approves a batch send with the approval box and typing `SEND`.

Security:

- Row level security is enabled on `waitlist_subscribers`; the public anon key has no access. Only the service role (inside the Edge Function) reads or writes.
- Tokens are random, stored only as SHA-256 hashes, and expire after 48 hours.
- Unsubscribe links use an HMAC-SHA256 signature.
- The admin token is compared in constant time and is never stored in the browser or the repository.
- Honeypot field, minimum form fill time and a per-IP hash limit reduce spam.
- No subscriber email is written to logs.

## One-time setup (about 15 minutes)

You need a Supabase account and a Brevo account. Both are free. Do not commit secrets.

### 1. Supabase

1. Create a project at <https://supabase.com/dashboard>. Choose a region near you and save the database password in a password manager.
2. Open **SQL Editor**, paste the content of `supabase/migrations/20261227000001_waitlist.sql`, and run it.
3. Install the Supabase CLI (`npm install -g supabase`, or use `npx supabase`), then link the project:
   ```sh
   supabase login
   supabase link --project-ref <project-ref>
   ```
4. Deploy the function from the `backend` folder, without JWT verification (the function does its own validation):
   ```sh
   supabase functions deploy waitlist --no-verify-jwt
   ```
5. Set the secrets (replace each placeholder):
   ```sh
   supabase secrets set \
     BREVO_API_KEY=<brevo-api-key> \
     BREVO_SENDER_EMAIL=<verified sender address> \
     BREVO_SENDER_NAME="Open Movies" \
     SITE_URL=https://motasem28.github.io/open-movie \
     PUBLIC_FUNCTION_URL=https://<project-ref>.supabase.co/functions/v1/waitlist \
     ALLOWED_ORIGINS=https://motasem28.github.io \
     ADMIN_TOKEN=<long random string> \
     UNSUBSCRIBE_SECRET=<long random string> \
     IP_SALT=<long random string>
   ```
   `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided automatically to Edge Functions. Generate each random value with `openssl rand -hex 32`.

### 2. Brevo

1. Create an account at <https://app.brevo.com>. Verify the phone number when asked.
2. In **Senders, Domains & Dedicated IPs → Senders**, add a sender address. Without your own domain, Brevo sends a 6-digit code to that address. Enter the code to verify it. Gmail and other free addresses can be verified this way but have weaker deliverability; a verified domain is better when one is available.
3. In **SMTP & API → API keys**, create an API key and use it as `BREVO_API_KEY`.
4. Use the verified sender address as `BREVO_SENDER_EMAIL`.

### 3. Connect the website

Edit `site/config.js` and set:

```js
waitlistUrl: "https://<project-ref>.supabase.co/functions/v1/waitlist"
```

Commit and push. The GitHub Pages workflow deploys the site again.

### 4. Test the full flow

1. Open the live site, enter your own email, tick the consent box, and submit. You should see "Check your inbox."
2. Open the confirmation email and click the button. You should land on the confirmed page.
3. Open `/admin.html`, paste `ADMIN_TOKEN`, and load the waitlist. Your email should show `confirmed`.
4. Click **Preview**, then **Send test** to your own address. Check the test email and its unsubscribe link.
5. Click the unsubscribe link. The row should change to `unsubscribed`.
6. Confirm that the table cannot be read with the public anon key:
   ```sh
   curl -s "https://<project-ref>.supabase.co/rest/v1/waitlist_subscribers?select=email" \
     -H "apikey: <anon-key>"
   ```
   The result must be an error or an empty array, never email addresses.

### 5. Launch announcement

1. In `/admin.html`, write the announcement. Add the access link only when the official link exists.
2. Preview it and send a test to yourself.
3. Get the owner's approval, tick the approval box, type `SEND`, and click **Send launch batch**.
4. With the Brevo free plan (300 emails a day), batches of 50 fit easily. Click again for the next batch.

## Run the tests

From the `backend` folder:

```sh
node --test test/
```

The tests use an in-memory fake of the Supabase REST API and the Brevo API. They cover validation, consent, honeypot, double opt-in, duplicate prevention, expired and reused tokens, signed unsubscribe, rate limiting, admin authentication, CSV export, preview escaping, approval gating, batch send and duplicate-send prevention.

## Local secret storage on the owner's Mac

Keep temporary credential files off flash drives. On macOS, store values in
Keychain with `security add-generic-password`, then remove the source file.
The waitlist admin token is stored under service `open-movies-supabase-admin-token`
(account `open-movies`) and was removed from `/Volumes/64 gigs/om-work/tmp/`
on 2026-12-27.
