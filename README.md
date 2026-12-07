# skimurl

Shorten long links and see who clicks them. Anyone can shorten a link without an account. Sign up with a username and a password to pick custom aliases and see clicks by day, referrer, country, device and browser.

Built with the [T3 stack](https://create.t3.gg): Next.js (App Router), tRPC, Drizzle ORM, NextAuth and Tailwind CSS, on SQLite through libSQL. Locally the database is a file. In production it is a free [Turso](https://turso.tech) database.

## Run it locally

Needs Node 20+ and pnpm.

```bash
pnpm install
pnpm db:setup  # creates .env, the local SQLite database and a demo account
pnpm dev
```

Open http://localhost:3000 and sign in as `demo` / `password123`, or create your own account. The demo account has four links with 90 days of clicks, so the charts have something to show. Run `pnpm db:seed` again at any time to reset it.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm verify` | Typecheck, lint (zero warnings) and unit tests |
| `pnpm test` | Unit and component tests (Vitest) |
| `pnpm test:e2e` | Browser tests (Playwright) on a throwaway database |
| `pnpm build` / `pnpm start` | Production build and server |
| `pnpm db:generate` | Create a migration after changing `src/server/db/schema.ts` |
| `pnpm db:migrate` | Apply migrations to the database in `DATABASE_URL` |
| `pnpm db:setup` | Create `.env`, migrate the local database and seed the demo account |
| `pnpm db:seed` | Reset the local demo account |
| `pnpm db:studio` | Browse the database |

## Deploy to Vercel

A Vercel function can't keep a SQLite file between requests, so production uses Turso, which is hosted SQLite with a free tier.

1. Create the database with the [Turso CLI](https://docs.turso.tech/cli/introduction):
   ```bash
   turso db create skimurl
   turso db show skimurl --url        # -> DATABASE_URL (libsql://...)
   turso db tokens create skimurl     # -> DATABASE_AUTH_TOKEN
   ```
2. Import the repository in Vercel and add these environment variables:

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | the `libsql://` URL from step 1 |
   | `DATABASE_AUTH_TOKEN` | the token from step 1 |
   | `AUTH_SECRET` | any long random string, e.g. `openssl rand -base64 32` |
   | `SITE_URL` | optional: your custom domain, e.g. `https://skim.example` |

3. Deploy. The `vercel-build` script applies database migrations before building, so the tables are created on the first deploy.

Country stats come from Vercel's `x-vercel-ip-country` header, so locally every visit shows as "Unknown".

## How it works

- **Short links**: `/[slug]` looks up the link, records the click and redirects with a 307. Unknown codes get a 404 page. Codes are 7 random base62 characters, and the server retries if one is already taken.
- **Clicks**: each click stores the referrer's host, country, device and browser. It doesn't store IP addresses or full user agents. Crawlers and link-preview bots (Slack, WhatsApp, Googlebot and others) are redirected but not counted.
- **Guest links**: links made without an account have no owner and a random claim token, which the browser keeps in localStorage. After signing up or signing in, the dashboard sends those tokens to `link.claim` and the links (and their clicks) join the account. Each token works once.
- **Accounts**: passwords are hashed with scrypt and a per-user salt. Sessions are signed JWT cookies from NextAuth's credentials provider. There's no email, so there's no password reset either.

```
src/
  app/                 pages: landing, login/signup, dashboard, [slug] redirect
  lib/                 pure helpers: URL and slug rules, visitor parsing, formatting
  server/
    api/routers/       tRPC: auth.register, link.create/createGuest/claim/list/delete/stats/overview
    auth/              NextAuth config, accounts, password hashing
    db/                Drizzle schema and client
    analytics.ts       click aggregation queries
    links.ts           link creation
    redirect.ts        lookup + click recording
drizzle/               SQL migrations
e2e/                   Playwright tests
```

## Releases

Each release is a git tag (`v1.0.0`, `v1.1.0`, …) on `main`, and [CHANGELOG.md](CHANGELOG.md) lists what changed. To ship the next version:

1. Do the work on feature branches and merge them into `main` once `pnpm verify` and `pnpm test:e2e` pass
2. On a `release/vX.Y.Z` branch, bump `version` in `package.json` and add a section to `CHANGELOG.md`
   - **Patch** (1.0.1): bug fixes only
   - **Minor** (1.1.0): new features that don't break anything
   - **Major** (2.0.0): changes that break existing links, accounts or data
3. Merge it into `main`, then tag and push:
   ```bash
   git tag -a vX.Y.Z -m "skimurl vX.Y.Z"
   git push origin vX.Y.Z
   ```
4. Vercel deploys `main` automatically. To roll back, redeploy an earlier deployment from the Vercel dashboard

## Not done yet

- Rate limiting on sign-in and link creation (more important now that guests can shorten)
- Password change or reset
- Expiring links and QR codes
