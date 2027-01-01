# Deployment

## Prerequisites
- Aiven MySQL service (or any MySQL 8+ with SSL)
- Supabase project with a Storage bucket (default name: `portfolio-media`, set it to public)
- SMTP credentials for contact-form email notifications (optional but recommended)

## Backend (Render — Web Service)
1. Push this repo to GitHub.
2. Render → New → Web Service → point at `backend/`.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add all variables from `.env.example` under Environment.
6. After the first deploy, run migrations once (Render Shell or locally against the
   same DB): `npm run migrate && npm run seed`.

## Frontend (Render — Static Site or Vercel)
1. Point at `frontend/`.
2. Build command: `npm install && npm run build`
3. Set `NEXT_PUBLIC_API_URL` to your deployed backend's `/api` URL.
4. On Render use a Web Service with `npm start` (Next.js needs a Node runtime for
   server components/API calls); on Vercel it works out of the box.

## Environment variables
See `.env.example` at the repo root — copy it to `backend/.env` for local dev, and
mirror the same keys in your hosting provider's dashboard for production.

## GitHub Actions: CI and automated backups
- `.github/workflows/ci.yml` runs backend lint + tests and frontend lint + build on
  every push/PR to `main`. No secrets are required — it never touches the real
  database or Supabase project (DB-dependent tests are skipped automatically; the
  frontend build's sitemap fetch fails open to static routes if the API is
  unreachable).
- `.github/workflows/backup.yml` runs `backend/scripts/backup.js` on a daily cron
  (03:00 UTC) plus a manual "Run workflow" trigger, dumping the database and
  uploading it to Supabase Storage under `backups/`. This one **does** need repo
  secrets set under Settings → Secrets and variables → Actions:
  - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL`
  - `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `SUPABASE_BUCKET`
  - Optional: `BACKUP_PREFIX` (default `backups`), `BACKUP_RETENTION_COUNT`
    (default `14`)
- To restore a backup: download the `.sql.gz` file from Supabase Storage, then
  `gunzip -c portfolio-backup-<timestamp>.sql.gz | mysql -h <host> -u <user> -p <database>`.

## Generating the admin password hash
```
node -e "console.log(require('bcryptjs').hashSync('yourpassword', 10))"
```
Paste the output into `ADMIN_PASSWORD_HASH`.

## Admin console at /admin

`npm run build` builds the public site into `dist` and the admin console into
`dist/admin`. One static site serves both. Local admin dev: `npm run dev:admin`,
then open http://localhost:5174/admin/.

On the static site, add these rewrite rules **above** the `/*` rule:

| Source | Destination | Action |
|---|---|---|
| `/admin` | `/admin/index.html` | Rewrite |
| `/admin/*` | `/admin/index.html` | Rewrite |
