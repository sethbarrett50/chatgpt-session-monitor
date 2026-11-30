import { draftState, generationState } from './composer-state.js';
import type { DraftState, GenerationState } from './contracts.js';

/** Experimental selectors. Negative DOM evidence is not proof of idle or no draft. */
export class ComposerObserver {
  #composing: boolean | null = null;
  #candidate: Element | null = null;
  readonly #root: Document;
  constructor(root: Document) { this.#root = root; }
  snapshot(): {draft: DraftState; generation: GenerationState} {
    const candidates = Array.from(this.#root.querySelectorAll('#prompt-textarea, form[data-chatgpt-composer] [data-composer-markdown][contenteditable="true"][role="textbox"]')).filter(visible);
    const candidate = candidates.length === 1 ? candidates[0] ?? null : null;
    if (candidate !== this.#candidate) {
      this.#candidate = candidate;
      this.#composing = null;
    }
    const view = this.#root.defaultView;
    const text = view && candidate instanceof view.HTMLTextAreaElement ? candidate.value :
      view && candidate instanceof view.HTMLElement && candidate.isContentEditable ? candidate.innerText : null;
    const form = candidate?.closest('form');
    const attachments = Array.from(form?.querySelectorAll('[data-testid="attachment"], [data-fixture-attachment], input[type="file"]') ?? []);
    // Container presence alone is not attachment evidence. Its child structure is not yet verified.
    const attached = attachments.some(element => view && element instanceof view.HTMLInputElement ?
      (element.files?.length ?? 0) > 0 : true);
    const stop = Array.from(this.#root.querySelectorAll('button[data-testid="stop-button"]')).filter(visible);
    // A visible stop control is positive evidence; absence cannot establish idle.
    return {
      draft: attached || (text !== null && text.length > 0) ? 'nonempty' :
        draftState({candidates:candidates.length,text,attachments:attached ? true : null,composing:this.#composing}),
      generation: generationState({generating:stop.length === 1 ? true : null,idleConfirmed:null})
    };
  }
  subscribe(listener: () => void): () => void {
    const handle = (event: Event): void => {
      const target = event.target;
      if (this.#candidate && target && (target === this.#candidate || this.#candidate.contains(target as Node))) {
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
