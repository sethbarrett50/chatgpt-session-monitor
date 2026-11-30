import type { ConversationSnapshot, ConversationAdapter } from './contracts.js';
import { NavigationTracker } from './navigation.js';
import { extractMessages } from './extraction.js';
/** Experimental DOM adapter; no page mutation, persistence, or network. */
export class DomObserver implements ConversationAdapter {
  readonly #navigation = new NavigationTracker();
  readonly #root: Document;
  readonly #window: Window;
  constructor(root: Document, window: Window) { this.#root = root; this.#window = window; }
  snapshot(): ConversationSnapshot {
    const route = this.#navigation.update(this.#window.location.href);
    const extracted = route.identity ? extractMessages(this.#root) : null;
    return {conversationId:route.identity,epoch:route.epoch,modelLabel:null,coverage:'unknown',messages:extracted?.messages ?? [],generation:'unknown',draft:'unknown'};
  }
  subscribe(listener: () => void): () => void {
    let stopped = false;
    let pending: number | undefined;
    const schedule = (): void => {
      if (stopped || pending !== undefined) return;
      pending = this.#window.setTimeout(() => { pending = undefined; if (!stopped) listener(); }, 150);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(this.#root, {childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-message-id','data-message-author-role','hidden','aria-hidden']});
    this.#window.addEventListener('popstate',schedule);
    let lastHref = this.#window.location.href;
    const poll = this.#window.setInterval(() => {
      const href = this.#window.location.href;
      if (href !== lastHref) { lastHref = href; schedule(); }
    }, 500);
    return () => {
      stopped = true; observer.disconnect();
      this.#window.removeEventListener('popstate',schedule);
      this.#window.clearInterval(poll);
      if (pending !== undefined) this.#window.clearTimeout(pending);
    };
  }
}
