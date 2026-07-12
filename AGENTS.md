<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Cursor Cloud specific instructions

**Product:** PayRecover — a Next.js 16 (Turbopack) invoice/payment-recovery SaaS. Auth + DB via Supabase, payment links via Razorpay, reminder emails via Resend, i18n via `next-intl` (locales `en`/`hi`). Scripts live in `package.json` (`dev`, `build`, `start`, `lint`, `cron`); the dev server runs on port 3000.

**Runs without any secrets:** the marketing/landing page and locale switching (`/en`, `/hi`) render with `npm run dev` and no env vars. The middleware skips Supabase when its env vars are absent.

**Needs a backend:** login → `/dashboard`, invoices, and `dashboard-stats` need Supabase; add-invoice / payment links need Razorpay; reminder emails need Resend.

### Environment variables
Put them in `.env.local` (gitignored). Consumed keys: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RESEND_API_KEY`, `NEXT_PUBLIC_APP_URL`.
- `NEXT_PUBLIC_*` are inlined at process start — **restart `npm run dev` after editing `.env.local`**.

### Non-obvious gotchas
- **`next build` needs `RESEND_API_KEY`.** `lib/email.js` runs `new Resend(process.env.RESEND_API_KEY)` at module load, and `next build` eagerly evaluates the `/api/send-reminder` route, so the build throws "Missing API key" without it. Any non-empty placeholder (e.g. `re_placeholder_dev_key`) lets the build finish; `npm run dev` does not need it (routes load lazily per request).
- **`npm run lint` works** but the repo currently has pre-existing lint errors in `cron.js` (`require()` imports) and one unused-var warning — these are in committed code, not environment problems.
- The `middleware` deprecation warning ("use proxy instead") is benign.

### Full auth/dashboard flow with a local Supabase stack (no cloud secrets)
If you need the authenticated flow and have no real Supabase project, run a local stack (requires Docker + the `supabase` CLI, which are NOT part of the update script — install them if missing). Then `supabase start`, point `.env.local` at the printed `API_URL` / anon / service-role keys, and apply the schema: run `supabase/schema.sql` and `supabase/webhook_logs.sql` against the DB (e.g. `docker exec -i supabase_db_<project> psql -U postgres -d postgres < supabase/schema.sql`). Two gotchas that will silently break login/data:
- **Auth redirect allowlist:** `supabase/config.toml` `[auth].site_url` + `additional_redirect_urls` must include the exact app origin (`http://localhost:3000`), or magic links fall back to the site root and never reach `/auth/callback`. Use one origin consistently (`localhost` vs `127.0.0.1`) — PKCE stores the code verifier per-origin, so a mismatch breaks the code exchange.
- **RLS needs GRANTs too:** enabling RLS is not enough; the `anon`/`authenticated` roles also need table `GRANT`s or queries fail with "permission denied for table ...". `supabase/schema.sql` includes the required grants.
- Magic-link / signup emails are captured by **Mailpit at http://127.0.0.1:54324** (no real email is sent); open the newest message and click its link in the same browser session to log in.
