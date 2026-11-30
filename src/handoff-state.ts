import type { ConversationSnapshot } from './contracts.js';
export type HandoffState = 'idle' | 'armed' | 'submitting' | 'completed' | 'uncertain';
export interface HandoffEvidence {
  readonly snapshot: ConversationSnapshot;
  readonly pressure: number | null;
  readonly automaticHandoff: boolean;
}
export function canArm(e: HandoffEvidence): boolean {
  return e.automaticHandoff && !!e.snapshot.conversationId &&
    e.snapshot.coverage === 'complete' && e.snapshot.generation === 'idle' &&
    e.snapshot.draft === 'empty' && e.pressure !== null &&
    Number.isFinite(e.pressure) && e.pressure >= 1;
}
export type HandoffEvent = 'arm' | 'cancel' | 'submit' | 'confirmed' | 'uncertain';
/** Pure policy only: no browser actions. Caller must durably claim before submitting. */
export function transition(state: HandoffState, event: HandoffEvent, evidence: HandoffEvidence): HandoffState {
  if (state === 'idle' && event === 'arm' && canArm(evidence)) return 'armed';
  if (state === 'armed' && event === 'cancel') return 'idle';
  if (state === 'armed' && event === 'submit') return canArm(evidence) ? 'submitting' : 'idle';
  if (state === 'submitting' && event === 'confirmed') return 'completed';
  if (state === 'submitting' && (event === 'uncertain' || event === 'cancel')) return 'uncertain';
  return state;
}
