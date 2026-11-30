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
  let lastEpoch = 0;
  const refresh = (): void => {
    if (stopped) return;
    let summary: ObservationSummary;
    try {
      summary = summarize(adapter.snapshot());
      lastEpoch = summary.epoch;
    } catch {
      summary = {epoch:lastEpoch,conversationKnown:false,observedMessages:0,unsupportedMessages:0,coverage:'unknown',generation:'unknown',draft:'unknown'};
    }
    publish(summary);
  };
  const unsubscribe = adapter.subscribe(refresh);
  try { refresh(); } catch (error) { stopped = true; unsubscribe(); throw error; }
  return () => { if (!stopped) { stopped = true; unsubscribe(); } };
}
