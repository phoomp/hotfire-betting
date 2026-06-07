# Hotfire Bet

A Vercel-ready Next.js betting board for the PARSEC Monolith/RUDY hotfire.

Users can enter their name, pick one outcome, pledge any dollar amount including `$0`, and then see every submitted bet after placing their own.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a Postgres database. For Vercel, use a Marketplace Postgres provider such as Neon.

3. Add `DATABASE_URL` to `.env.local` locally and to the Vercel project environment variables.

4. Run the migration:

```bash
npm run db:migrate
```

5. Start the app:

```bash
npm run dev
```

## Deploying To Vercel

Connect the project to Vercel, add the same `DATABASE_URL`, and deploy. Run `npm run db:migrate` once against the production database before opening betting.

Deploy in one command after Vercel auth/project linking and database env setup:

```bash
npm run deploy
```
