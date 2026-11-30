import type { ConversationSnapshot, ConversationAdapter } from './contracts.js';
import { NavigationTracker } from './navigation.js';
import { extractMessages } from './extraction.js';
/** Experimental DOM adapter; no page mutation, persistence, or network. */
export class DomObserver implements ConversationAdapter {
  readonly #navigation = new NavigationTracker();
  readonly #root: Document;
  readonly #window: Window;
  constructor(root: Document, window: Window) { this.#root = root; this.#window = window; }
  #blockedIds = new Set<string>();
  #previous: ConversationSnapshot | null = null;
  snapshot(): ConversationSnapshot {
    const route = this.#navigation.update(this.#window.location.href);
    const extracted = route.identity ? extractMessages(this.#root) : null;
    const end = this.#navigation.update(this.#window.location.href);
    const stable = route.epoch === end.epoch && route.identity === end.identity;
    const candidate: ConversationSnapshot = {conversationId:end.identity,epoch:end.epoch,modelLabel:null,coverage:'unknown',messages:stable ? extracted?.messages ?? [] : [],generation:'unknown',draft:'unknown'};
    // A route transition may precede replacement of the previous conversation DOM.
    // Suppress any overlapping old IDs until the new route presents distinct IDs.
    if (this.#previous && this.#previous.epoch !== end.epoch) {
      for (const message of this.#previous.messages) this.#blockedIds.add(message.id);
    }
    const blocked = candidate.messages.some(message => this.#blockedIds.has(message.id));
    const next = blocked ? {...candidate, messages: []} : candidate;
    if (!blocked && candidate.messages.length > 0) this.#blockedIds.clear();
    this.#previous = next;
    return {...next, messages: next.messages.map(message => ({...message, unsupported:[...message.unsupported]}))};
  }
  subscribe(listener: () => void): () => void {
    let stopped = false;
    let pending: number | undefined;
    const schedule = (): void => {
      if (stopped || pending !== undefined) return;
      pending = this.#window.setTimeout(() => { pending = undefined; if (!stopped) listener(); }, 150);
    };
    const Observer = (this.#window as Window & typeof globalThis).MutationObserver;
    const observer = new Observer(schedule);
    observer.observe(this.#root, {childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-message-id','data-message-author-role','hidden','aria-hidden']});
    this.#window.addEventListener('popstate',schedule);
    this.#window.addEventListener('pageshow',schedule);
    let lastHref = this.#window.location.href;
    const poll = this.#window.setInterval(() => {
      const href = this.#window.location.href;
      if (href !== lastHref) { lastHref = href; schedule(); }
    }, 500);
    return () => {
      stopped = true; observer.disconnect();
      this.#window.removeEventListener('popstate',schedule);
      this.#window.removeEventListener('pageshow',schedule);
      this.#window.clearInterval(poll);
      if (pending !== undefined) this.#window.clearTimeout(pending);
    };
  }
}
