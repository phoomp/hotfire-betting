import { NextResponse } from "next/server";
import { createBet, listBets } from "../../lib/bets";
import { isOutcome } from "../../lib/outcomes";

export const runtime = "nodejs";

function parseAmountCents(value: unknown): number | null {
  if (typeof value !== "string" && typeof value !== "number") {
    return null;
  }

  const normalized = String(value).trim();
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }

  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount < 0) {
    return null;
  }

  return Math.round(amount * 100);
}

export async function GET() {
  try {
    const bets = await listBets();
    return NextResponse.json({ bets });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not load bets. Check DATABASE_URL and run the migration." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: unknown;
      outcome?: unknown;
      amount?: unknown;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const amountCents = parseAmountCents(body.amount);

    if (!name) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }

    if (!isOutcome(body.outcome)) {
      return NextResponse.json({ error: "Choose a valid outcome." }, { status: 400 });
    }

    if (amountCents === null) {
      return NextResponse.json(
        { error: "Enter a dollar amount of 0 or more, with up to two decimals." },
        { status: 400 }
      );
    }

    try {
      const bet = await createBet({ name, outcome: body.outcome, amountCents });
      return NextResponse.json({ bet }, { status: 201 });
    } catch (createError) {
      if (
        createError instanceof Error &&
        (createError as Error & { code?: string }).code === "23505"
      ) {
        return NextResponse.json(
          { error: "That name has already placed a bet." },
          { status: 409 }
        );
      }

      throw createError;
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not save bet. Check DATABASE_URL and run the migration." },
      { status: 500 }
    );
  }
}
