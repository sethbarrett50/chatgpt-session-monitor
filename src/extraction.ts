import type { ObservedMessage, Coverage } from './contracts.js';
import { assessCoverage } from './coverage.js';
export interface ExtractionResult {
  readonly messages: readonly ObservedMessage[];
  readonly coverage: Coverage;
  readonly warnings: readonly string[];
}
/** Experimental selectors; live browser verification remains required. */
export function extractMessages(root: ParentNode): ExtractionResult {
  const records = new Map<string, ObservedMessage>();
  const duplicates = new Set<string>();
  const warnings = new Set<string>();
  for (const node of Array.from(root.querySelectorAll('[data-message-author-role]'))) {
    if (node.closest?.('[hidden],[aria-hidden="true"],[inert]') || cssHidden(node)) {
      warnings.add('hidden-message'); continue;
    }
    if (node.parentElement?.closest('[data-message-author-role]')) {
      warnings.add('nested-message'); continue;
    }
    const id = node.getAttribute('data-message-id');
    const role = node.getAttribute('data-message-author-role');
    if (!id || !/^[A-Za-z0-9_-]{1,128}$/.test(id) || (role !== 'user' && role !== 'assistant')) {
      warnings.add('unsupported-message'); continue;
    }
    if (records.has(id) || duplicates.has(id)) {
      records.delete(id); duplicates.add(id); warnings.add('duplicate-id'); continue;
    }
    const copy = node.cloneNode(true) as Element;
    const unsupported = new Set<string>();
    pruneInvisible(node, copy, unsupported);
    for (const child of Array.from(copy.querySelectorAll('img,video,audio,iframe,canvas,svg,object,embed,math,[data-fixture-attachment],[data-testid="attachment"],[data-fixture-tool],[data-message-author-role]'))) {
      unsupported.add('non-text-content'); child.remove();
    }
    for (const child of Array.from(copy.querySelectorAll('script,style,button,textarea,input,select,[role="button"],[hidden],[aria-hidden="true"],[inert]'))) child.remove();
    if (unsupported.size) warnings.add('non-text-content');
    records.set(id, { id, role, text: renderedBoundaries(copy), unsupported: [...unsupported] });
  }
  if (root.querySelector?.('[data-fixture-unloaded-history],[data-testid="load-more-messages"]')) warnings.add('unloaded-history');
  const messages = [...records.values()];
  const assessment = assessCoverage({identityKnown:true,extractionWarnings:[...warnings],observedMessages:messages.length,historyComplete:null});
  return { messages, coverage: assessment.coverage, warnings: [...warnings] };
}

/** Preserve structural boundaries without inserting detached clones into the page. */
function renderedBoundaries(root: Element): string {
  if (!root.childNodes) return root.textContent ?? '';
  const blocks = new Set(['P','DIV','PRE','LI','BLOCKQUOTE','H1','H2','H3','H4','H5','H6','TR','SECTION','ARTICLE']);
  let text = '';
  const boundary = (): void => { if (text && !text.endsWith('\n')) text += '\n'; };
  const visit = (node: Node): void => {
    if (node.nodeType === 3) { text += node.nodeValue ?? ''; return; }
    if (node.nodeType !== 1) return;
    const tag = (node as Element).tagName;
    if (tag === 'BR') { text += '\n'; return; }
    if (blocks.has(tag)) boundary();
    for (const child of Array.from(node.childNodes)) visit(child);
    if (blocks.has(tag)) boundary();
  };
  for (const child of Array.from(root.childNodes)) visit(child);
  return text;
}

/** Inspect the connected source tree; detached clones cannot resolve page CSS. */
function cssHidden(node: Element): boolean {
  const view = node.ownerDocument?.defaultView;
  if (!view) return false;
  for (let current: Element | null = node; current; current = current.parentElement) {
    const style = view.getComputedStyle(current);
    if (style.display === 'none' || style.contentVisibility === 'hidden') return true;
  }
  const style = view.getComputedStyle(node);
  return style.visibility === 'hidden' || style.visibility === 'collapse';
}
function pruneInvisible(source: Element, clone: Element, unsupported: Set<string>): void {
  if (!source.children || !clone.children) return;
  const originals = Array.from(source.children);
  const copies = Array.from(clone.children);
  for (let i = 0; i < originals.length; i++) {
    const original = originals[i], copy = copies[i];
    if (!original || !copy) continue;
    if (cssHidden(original)) {
      unsupported.add('css-hidden-content');
      copy.remove();
    } else {
      pruneInvisible(original, copy, unsupported);
    }
  }
}
