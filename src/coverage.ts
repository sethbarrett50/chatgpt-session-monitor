import type { Coverage } from './contracts.js';
export interface CoverageEvidence {
  readonly identityKnown: boolean;
  readonly extractionWarnings: readonly string[];
  readonly observedMessages: number;
  readonly historyComplete: boolean | null;
}
export interface CoverageAssessment { readonly coverage: Coverage; readonly reasons: readonly string[] }
/** DOM visibility alone cannot establish complete server context. */
export function assessCoverage(e: CoverageEvidence): CoverageAssessment {
  const reasons = new Set(e.extractionWarnings);
  if (!e.identityKnown) reasons.add('unknown-conversation');
  if (!Number.isSafeInteger(e.observedMessages) || e.observedMessages <= 0) reasons.add('no-reliable-messages');
  if (e.historyComplete !== true) reasons.add('history-not-verified');
  // No verified completeness protocol exists yet; never promote to complete.
  reasons.add('dom-coverage-not-certified');
  return {coverage: e.identityKnown && Number.isSafeInteger(e.observedMessages) && e.observedMessages > 0 && e.extractionWarnings.length > 0 ? 'partial' : 'unknown', reasons:[...reasons]};
}
