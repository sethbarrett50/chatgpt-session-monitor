export interface BudgetEntry {
  readonly model: string;
  readonly plan: string;
  readonly mode: string;
  readonly inputTokens: number;
  readonly source: string;
  readonly verifiedOn: string;
}
export function resolveBudget(entries: readonly BudgetEntry[], model: string | null, plan: string | null, mode: string | null): BudgetEntry | null {
  if (!model || !plan || !mode) return null;
  const matches = entries.filter(e => e.model === model && e.plan === plan && e.mode === mode);
  if (matches.length !== 1) return null;
  const e = matches[0];
  if (!e || !Number.isSafeInteger(e.inputTokens) || e.inputTokens <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(e.verifiedOn)) return null;
  try { if (new URL(e.source).protocol !== 'https:') return null; } catch { return null; }
  return e;
}
// No verified product-specific budgets are assumed by default.
export const budgetRegistry = { schemaVersion: 1, entries: [] as readonly BudgetEntry[] } as const;
