/** Browser-independent contracts. Transcript text is ephemeral, not persisted. */
export type Coverage = 'unknown' | 'partial' | 'complete';
export type Role = 'user' | 'assistant' | 'tool' | 'unknown';
export type GenerationState = 'idle' | 'generating' | 'unknown';
export type DraftState = 'empty' | 'nonempty' | 'unknown';
export interface ObservedMessage {
  readonly id: string;
  readonly role: Role;
  readonly text: string;
  readonly unsupported: readonly string[];
}
export interface ConversationSnapshot {
  readonly conversationId: string | null;
  readonly epoch: number;
  readonly modelLabel: string | null;
  readonly coverage: Coverage;
  readonly messages: readonly ObservedMessage[];
  readonly generation: GenerationState;
  readonly draft: DraftState;
}
export interface ConversationAdapter {
  snapshot(): ConversationSnapshot;
  subscribe(listener: () => void): () => void;
}
export interface Tokenizer {
  readonly encoding: string;
  count(text: string): number;
}
export interface BudgetMetadata {
  readonly inputTokens: number | null;
  readonly source: string | null;
  readonly verifiedOn: string | null;
}
export interface Estimate {
  readonly observedTokens: number;
  readonly encoding: string;
  readonly coverage: Coverage;
  readonly budget: BudgetMetadata;
  readonly pressure: number | null;
}
export interface LocalSettings {
  readonly schemaVersion: 1;
  readonly automaticHandoff: boolean;
  readonly targetTokens: number | null;
  readonly reserveTokens: number;
}
export interface SettingsStore {
  load(): Promise<LocalSettings>;
  save(settings: LocalSettings): Promise<void>;
}
