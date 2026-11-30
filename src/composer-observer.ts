import { draftState, generationState } from './composer-state.js';
import type { DraftState, GenerationState } from './contracts.js';

/** Experimental selectors. Negative DOM evidence is not proof of idle or no draft. */
export class ComposerObserver {
  #composing: boolean | null = null;
  #candidate: Element | null = null;
  readonly #root: Document;
  constructor(root: Document) { this.#root = root; }
  snapshot(): {draft: DraftState; generation: GenerationState} {
    const candidates = Array.from(this.#root.querySelectorAll('#prompt-textarea')).filter(visible);
    const candidate = candidates.length === 1 ? candidates[0] ?? null : null;
    if (candidate !== this.#candidate) {
      this.#candidate = candidate;
      this.#composing = null;
    }
    const text = candidate instanceof HTMLTextAreaElement ? candidate.value :
      candidate instanceof HTMLElement && candidate.isContentEditable ? candidate.innerText : null;
    const form = candidate?.closest('form');
    const attachments = form?.querySelector('[data-testid="attachment"], [data-fixture-attachment], input[type="file"]');
    const attached = attachments && attachments instanceof HTMLInputElement ? (attachments.files?.length ?? 0) > 0 : Boolean(attachments);
    const stop = Array.from(this.#root.querySelectorAll('button[data-testid="stop-button"]')).filter(visible);
    // A visible stop control is positive evidence; absence cannot establish idle.
    return {
      draft: text !== null && (text.length > 0 || attached) ? 'nonempty' :
        draftState({candidates:candidates.length,text,attachments:attached ? true : null,composing:this.#composing}),
      generation: generationState({generating:stop.length === 1 ? true : null,idleConfirmed:null})
    };
  }
  subscribe(listener: () => void): () => void {
    const handle = (event: Event): void => {
      if (event.target === this.#candidate) {
        if (event.type === 'compositionstart') this.#composing = true;
        if (event.type === 'compositionend') this.#composing = false;
      }
      listener();
    };
    const events = ['input','change','compositionstart','compositionend','focusin','focusout'];
    for (const event of events) this.#root.addEventListener(event,handle,true);
    return () => {
      for (const event of events) this.#root.removeEventListener(event,handle,true);
      this.#composing = null;
      this.#candidate = null;
    };
  }
}
function visible(node: Element): boolean {
  if (node.closest('[hidden],[aria-hidden="true"],[inert]')) return false;
  const style = node.ownerDocument.defaultView?.getComputedStyle(node);
  return style !== undefined && style.display !== 'none' && style.visibility === 'visible' && node.getClientRects().length > 0;
}
