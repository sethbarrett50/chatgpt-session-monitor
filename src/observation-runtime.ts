import type { ConversationAdapter, ConversationSnapshot } from './contracts.js';
export interface ObservationSummary {
  readonly epoch: number;
  readonly conversationKnown: boolean;
  readonly observedMessages: number;
  readonly unsupportedMessages: number;
  readonly coverage: ConversationSnapshot['coverage'];
  readonly generation: ConversationSnapshot['generation'];
  readonly draft: ConversationSnapshot['draft'];
}
export function summarize(snapshot: ConversationSnapshot): ObservationSummary {
  return {epoch:snapshot.epoch,conversationKnown:snapshot.conversationId !== null,
    observedMessages:snapshot.messages.length,unsupportedMessages:snapshot.messages.filter(message=>message.unsupported.length > 0).length,
    coverage:snapshot.coverage,generation:snapshot.generation,draft:snapshot.draft};
}
/** No transcript retention, storage, logging, network or composer writes. */
export function startObservation(adapter: ConversationAdapter, publish: (summary: ObservationSummary)=>void): ()=>void {
  let stopped = false;
  const refresh = (): void => {
    if (!stopped) publish(summarize(adapter.snapshot()));
  };
  const unsubscribe = adapter.subscribe(refresh);
  try { refresh(); } catch (error) { stopped = true; unsubscribe(); throw error; }
  return () => { if (!stopped) { stopped = true; unsubscribe(); } };
}
