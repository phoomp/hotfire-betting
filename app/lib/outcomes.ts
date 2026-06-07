export const OUTCOMES = {
  monolith_blowup: {
    label: "Monolith blows up",
    shortLabel: "Monolith",
    detail: "The rocket stand gives up first."
  },
  rudy_blowup: {
    label: "RUDY blows up",
    shortLabel: "RUDY",
    detail: "RUDy"
  },
  hotfire_success: {
    label: "Hotfire succeeds",
    shortLabel: "Success",
    detail: "The test lights clean and survives."
  }
} as const;

export type Outcome = keyof typeof OUTCOMES;

const outcomeValues = Object.keys(OUTCOMES) as Outcome[];

export function isOutcome(value: unknown): value is Outcome {
  return typeof value === "string" && outcomeValues.includes(value as Outcome);
}
