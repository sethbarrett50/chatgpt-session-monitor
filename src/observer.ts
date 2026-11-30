import type { ConversationSnapshot, ConversationAdapter } from './contracts.js';
import { NavigationTracker } from './navigation.js';
import { extractMessages } from './extraction.js';
import { ComposerObserver } from './composer-observer.js';
/** Experimental DOM adapter; no page mutation, persistence, or network. */
export class DomObserver implements ConversationAdapter {
  readonly #navigation = new NavigationTracker();
  readonly #root: Document;
  readonly #window: Window;
  readonly #composer: ComposerObserver;
  constructor(root: Document, window: Window) { this.#root = root; this.#window = window; this.#composer = new ComposerObserver(root); }
  #blockedIds = new Set<string>();
  #identityOverflow = false;
  static readonly identityLimit = 16384;
  #remember(target: Set<string>, ids: Iterable<string>): void {
    for (const id of ids) {
      if (target.has(id)) continue;
      if (target.size >= DomObserver.identityLimit) { this.#identityOverflow = true; return; }
      target.add(id);
    }
  }
  #previous: {epoch: number; ids: readonly string[]} | null = null;
  snapshot(): ConversationSnapshot {
    const route = this.#observeRoute();
    const extracted = route.identity ? extractMessages(this.#root, route.identity) : null;
    const evidence = route.identity && this.#root.defaultView ? this.#composer.snapshot() : {generation:'unknown' as const,draft:'unknown' as const};
    const end = this.#observeRoute();
    const stable = route.epoch === end.epoch && route.identity === end.identity;
    if (!stable) this.#remember(this.#blockedIds, extracted?.messages.map(message=>message.id) ?? []);
    const candidate: ConversationSnapshot = {conversationId:end.identity,epoch:end.epoch,modelLabel:null,coverage:stable ? extracted?.coverage ?? 'unknown' : 'unknown',messages:stable ? extracted?.messages ?? [] : [],generation:stable ? evidence.generation : 'unknown',draft:stable ? evidence.draft : 'unknown'};
    // A route transition may precede replacement of the previous conversation DOM.
    // Suppress any overlapping old IDs until the new route presents distinct IDs.
    // An empty render alone is not evidence of route ownership. Retain quarantine.
    const blocked = this.#identityOverflow || candidate.messages.some(message => this.#blockedIds.has(message.id));
    const next: ConversationSnapshot = blocked || (!stable) ? {...candidate, coverage:'unknown',messages:[],generation:'unknown',draft:'unknown'} : candidate;
    if (stable && !blocked && candidate.messages.length > 0) this.#blockedIds.clear();
    // Preserve IDs across transient empty renders in the same epoch.
    const prior = this.#previous?.epoch === next.epoch ? this.#previous.ids : [];
    // Keep all IDs seen in this epoch, including edits and virtualized turns.
    const seen = new Set(prior);
    this.#remember(seen, next.messages.map(message=>message.id));
    this.#previous = {epoch:next.epoch,ids:[...seen]};
    if (this.#identityOverflow) return {...next,coverage:'unknown',messages:[],generation:'unknown',draft:'unknown'};
    return {...next, messages: next.messages.map(message => ({...message, unsupported:[...message.unsupported]}))};
  }
  #observeRoute(): ReturnType<NavigationTracker['update']> {
    const route = this.#navigation.update(this.#window.location.href);
    if (this.#previous && this.#previous.epoch !== route.epoch) {
      this.#remember(this.#blockedIds, this.#previous.ids);
      this.#previous = {epoch:route.epoch,ids:[]};
    }
    return route;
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
    observer.observe(this.#root, {childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-message-id','data-message-author-role','hidden','aria-hidden','inert','data-testid','id','class','style','disabled','contenteditable','aria-disabled','role','data-chatgpt-composer','data-composer-markdown','data-composer-attachments','aria-label','data-user-message-bubble','data-user-message-has-prompt','data-chatgpt-search-message-ids','data-response-body','data-dil-response','data-dil-message-id','data-dil-source-message-id','data-chatgpt-selection-message-id','data-chatgpt-selection-conversation-id']});
    const stopComposer = this.#composer.subscribe(schedule);
    const routeEvent = (): void => { this.#observeRoute(); schedule(); };
    this.#window.addEventListener('popstate',routeEvent);
    this.#window.addEventListener('pageshow',routeEvent);
    let lastHref = this.#window.location.href;
    const poll = this.#window.setInterval(() => {
      const href = this.#window.location.href;
      if (href !== lastHref) { lastHref = href; routeEvent(); }
    }, 500);
    return () => {
      if (stopped) return;
      stopped = true; observer.disconnect(); stopComposer();
      this.#window.removeEventListener('popstate',routeEvent);
      this.#window.removeEventListener('pageshow',routeEvent);
      this.#window.clearInterval(poll);
      if (pending !== undefined) this.#window.clearTimeout(pending);
    };
  }
}
