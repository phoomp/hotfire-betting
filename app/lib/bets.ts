import { neon } from "@neondatabase/serverless";
import type { Outcome } from "./outcomes";

export type Bet = {
  id: string;
  name: string;
  outcome: Outcome;
  amountCents: number;
  createdAt: string;
};

function getSql() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }

  return neon(process.env.DATABASE_URL);
}

export async function listBets(): Promise<Bet[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT id::text, name, outcome, amount_cents, created_at
    FROM bets
    ORDER BY created_at DESC, id DESC
  `;

  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    outcome: row.outcome as Outcome,
    amountCents: Number(row.amount_cents),
    createdAt: new Date(row.created_at as string).toISOString()
  }));
}

export async function createBet(input: {
  name: string;
  outcome: Outcome;
  amountCents: number;
}): Promise<Bet> {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO bets (name, outcome, amount_cents)
    VALUES (${input.name}, ${input.outcome}, ${input.amountCents})
    RETURNING id::text, name, outcome, amount_cents, created_at
  `;
  const row = rows[0];

  return {
    id: String(row.id),
    name: String(row.name),
    outcome: row.outcome as Outcome,
    amountCents: Number(row.amount_cents),
    createdAt: new Date(row.created_at as string).toISOString()
  };
}
