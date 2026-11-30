export interface PressureInput {
  readonly observedTokens: number;
  readonly targetTokens: number | null;
  readonly reserveTokens: number;
}
export function calculatePressure(input: PressureInput): number | null {
  const { observedTokens, targetTokens, reserveTokens } = input;
  if (!Number.isSafeInteger(observedTokens) || observedTokens < 0 || targetTokens === null || !Number.isSafeInteger(targetTokens) || !Number.isSafeInteger(reserveTokens) || reserveTokens < 0 || targetTokens <= reserveTokens) return null;
  return observedTokens / (targetTokens - reserveTokens);
}
