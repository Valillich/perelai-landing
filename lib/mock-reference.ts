/**
 * The instant every product mock is drawn at: noon UTC on the 15th of the
 * build month, so the calendars show the current month with the 15th as
 * "today". The finance ledger only uses days 1–15, so any month fits.
 *
 * `next.config.mjs` fixes `PERELAI_MOCK_REFERENCE` once per build and inlines
 * it into server and client bundles alike: a page never disagrees with its
 * own hydration, and two builds in the same month emit the same HTML. Set the
 * variable in the environment to pin a month (tests pin December 2026).
 */
export function mockReferenceFor(date: Date): string {
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid mock reference date: ${String(date)}`)
  }
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 15, 12)).toISOString()
}

export const MOCK_REFERENCE: string = mockReferenceFor(
  process.env.PERELAI_MOCK_REFERENCE ? new Date(process.env.PERELAI_MOCK_REFERENCE) : new Date(),
)
