import { loadEnvConfig } from "@next/env";
import { neon } from "@neondatabase/serverless";

loadEnvConfig(process.cwd());

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to run migrations.");
}

const sql = neon(databaseUrl);

async function migrate() {
  await sql`
    CREATE TABLE IF NOT EXISTS bets (
      id BIGSERIAL PRIMARY KEY,
      name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
      outcome TEXT NOT NULL CHECK (outcome IN ('monolith_blowup', 'rudy_blowup', 'hotfire_success')),
      amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS bets_created_at_idx ON bets (created_at DESC)
  `;

  await sql`
    DELETE FROM bets
    WHERE id IN (
      SELECT id
      FROM (
        SELECT
          id,
          row_number() OVER (
            PARTITION BY lower(trim(name))
            ORDER BY created_at ASC, id ASC
          ) AS duplicate_rank
        FROM bets
      ) ranked_bets
      WHERE duplicate_rank > 1
    )
  `;

  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS bets_unique_normalized_name_idx
    ON bets (lower(trim(name)))
  `;

  console.log("Migration complete.");
}

migrate().catch((error) => {
  console.error(error);
  process.exit(1);
});
