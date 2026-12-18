# Consegne Reception · Cresta et Duc

Shift handover app for the reception (Italian UI). Each receptionist closes their shift with a *consegna*; the next one sees it on the board, marks it as read and ticks off the open tasks.

- Accounts (login by name tile, username = email): Meryem, Claudio, Simone, Waiel (reception) and Manager. They are created on the first start from `src/lib/seed.ts`, each with its own temporary password (only the bcrypt hash is stored). At the first login each person must choose their own password.
- The manager has an extra **Account** page: add accounts, edit name/email/role, create a temporary password for someone who forgot theirs, disable or re-enable an account.
- Each handover has: shift + date, urgent flag, shift notes (free text), arrivals, departures, guests to follow, problems/maintenance, cash float + note, and a task list (with room numbers).
- Tasks stay on the board until someone ticks them. The app records who wrote each handover, who read it and who did each task, with times.
- History page: search by room/name/word, filter by author, shift, dates or unread.
- The board refreshes itself every 30 s, so it can stay open on the reception PC.
- Drafts are saved on the computer while typing, so a closed tab loses nothing.

## Deploy on Vercel

1. Put this folder in a GitHub repository and import it in Vercel (**Add New → Project**).
2. In the Vercel project: **Storage → Create Database → Neon (Postgres)**, then connect it to the project. This adds `DATABASE_URL` automatically. Any Postgres works, e.g. Supabase: set `DATABASE_URL` or `POSTGRES_URL` yourself.
3. In **Settings → Environment Variables** add:
   - `AUTH_SECRET`: a random string of at least 32 characters (e.g. the output of `openssl rand -hex 32`)
4. Deploy. The tables and the accounts are created automatically on the first visit (only when the database is empty).

## Local

```bash
npm install
# .env.local: DATABASE_URL=postgres://…  AUTH_SECRET=…
npm run dev
```
