"use client";

import { FormEvent, useMemo, useState } from "react";
import type { Bet } from "../lib/bets";
import { OUTCOMES, type Outcome } from "../lib/outcomes";

type BetResponse = {
  bets?: Bet[];
  bet?: Bet;
  error?: string;
};

const outcomeEntries = Object.entries(OUTCOMES) as Array<
  [Outcome, (typeof OUTCOMES)[Outcome]]
>;

function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(cents / 100);
}

function outcomeTotal(bets: Bet[], outcome: Outcome) {
  return bets
    .filter((bet) => bet.outcome === outcome)
    .reduce((total, bet) => total + bet.amountCents, 0);
}

export default function BettingBoard() {
  const [bets, setBets] = useState<Bet[]>([]);
  const [name, setName] = useState("");
  const [outcome, setOutcome] = useState<Outcome>("hotfire_success");
  const [amount, setAmount] = useState("0");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmittedBet, setHasSubmittedBet] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const totals = useMemo(
    () =>
      outcomeEntries.map(([key, value]) => ({
        key,
        label: value.shortLabel,
        amount: outcomeTotal(bets, key),
        count: bets.filter((bet) => bet.outcome === key).length
      })),
    [bets]
  );

  async function loadBets() {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/bets");
      const data = (await response.json()) as BetResponse;

      if (!response.ok) {
        throw new Error(data.error ?? "Could not load bets.");
      }

      setBets(data.bets ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load bets.");
    } finally {
      setIsLoading(false);
    }
  }

  async function submitBet(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/bets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, outcome, amount })
      });
      const data = (await response.json()) as BetResponse;

      if (!response.ok) {
        throw new Error(data.error ?? "Could not save bet.");
      }

      setMessage("Bet logged. The board is updated.");
      setName("");
      setAmount("0");
      setHasSubmittedBet(true);
      await loadBets();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not save bet.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="shell">
      <section className="masthead" aria-labelledby="page-title">
        <div>
          <p className="eyebrow">PARSEC hotfire pool</p>
          <h1 id="page-title">Hotfire betting board</h1>
          <p className="intro">
            Pick the ending: the stand fails, the engine fails, or the hotfire
            lands clean. Bets are public and can be $0.
          </p>
        </div>
      </section>

      {hasSubmittedBet ? (
        <section className="totals" aria-label="Bet totals">
          {totals.map((total) => (
            <div className="total" key={total.key}>
              <span>{total.label}</span>
              <strong>{formatMoney(total.amount)}</strong>
              <small>
                {total.count} {total.count === 1 ? "bet" : "bets"}
              </small>
            </div>
          ))}
        </section>
      ) : null}

      <div className={hasSubmittedBet ? "workspace leaderboard-only" : "workspace"}>
        {hasSubmittedBet ? null : (
          <form className="panel bet-form" onSubmit={submitBet}>
            <div className="panel-heading">
              <h2>Place a bet</h2>
            </div>

            <label className="field">
              <span>Name</span>
              <input
                autoComplete="name"
                name="name"
                placeholder="Jack"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </label>

            <fieldset className="outcomes">
              <legend>Outcome</legend>
              {outcomeEntries.map(([key, value]) => (
                <label className="outcome" key={key}>
                  <input
                    checked={outcome === key}
                    name="outcome"
                    type="radio"
                    value={key}
                    onChange={() => setOutcome(key)}
                  />
                  <span>
                    <strong>{value.label}</strong>
                    <small>{value.detail}</small>
                  </span>
                </label>
              ))}
            </fieldset>

            <label className="field">
              <span>Bet amount</span>
              <div className="money-input">
                <span>$</span>
                <input
                  inputMode="decimal"
                  min="0"
                  name="amount"
                  placeholder="0"
                  step="0.01"
                  type="number"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                />
              </div>
            </label>

            <button className="submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Logging..." : "Lock bet"}
            </button>

            {error ? <p className="notice error">{error}</p> : null}
          </form>
        )}

        {hasSubmittedBet ? (
          <section className="panel board" aria-live="polite">
            <div className="panel-heading board-heading">
              <div>
                <h2>All bets</h2>
                <p>{bets.length} public entries</p>
              </div>
              <button className="ghost" onClick={loadBets} type="button">
                Refresh
              </button>
            </div>

            {isLoading ? (
              <div className="empty">Loading the board...</div>
            ) : bets.length === 0 ? (
              <div className="empty">No bets yet. First entry gets the clean slate.</div>
            ) : (
              <div className="bet-list">
                {bets.map((bet) => (
                  <article className="bet-row" key={bet.id}>
                    <div>
                      <strong>{bet.name}</strong>
                      <span>{OUTCOMES[bet.outcome].label}</span>
                    </div>
                    <div className="bet-meta">
                      <strong>{formatMoney(bet.amountCents)}</strong>
                      <time dateTime={bet.createdAt}>
                        {new Date(bet.createdAt).toLocaleString([], {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit"
                        })}
                      </time>
                    </div>
                  </article>
                ))}
              </div>
            )}
            {message ? <p className="notice success">{message}</p> : null}
          </section>
        ) : (
          <section className="panel locked-board" aria-label="Hidden public bets">
            <h2>Public board unlocks after your bet</h2>
            <p>
              Submit a pledge first, then you will see every PARSEC entry on the
              board.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
