import type { DraftState, GenerationState } from './contracts.js';
export interface ComposerEvidence {
  readonly candidates: number;
  readonly text: string | null;
  readonly attachments: boolean | null;
  readonly composing: boolean | null;
}
export function draftState(e: ComposerEvidence): DraftState {
  if (e.candidates !== 1 || e.text === null || e.attachments === null || e.composing === null) return 'unknown';
  if (e.composing) return 'unknown';
  return e.text.length > 0 || e.attachments ? 'nonempty' : 'empty';
}
export function generationState(e: { readonly generating: boolean | null; readonly idleConfirmed: boolean | null }): GenerationState {
  if (e.generating === true && e.idleConfirmed !== true) return 'generating';
  if (e.generating === false && e.idleConfirmed === true) return 'idle';
  return 'unknown';
}
