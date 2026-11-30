import type { ObservedMessage, Coverage } from './contracts.js';
import { assessCoverage } from './coverage.js';
export interface ExtractionResult {
  readonly messages: readonly ObservedMessage[];
  readonly coverage: Coverage;
  readonly warnings: readonly string[];
}
/** Experimental selectors; live browser verification remains required. */
export function extractMessages(root: ParentNode): ExtractionResult {
  const hiddenCache = new WeakMap<Element, boolean>();
  const records = new Map<string, ObservedMessage>();
  const duplicates = new Set<string>();
  const warnings = new Set<string>();
  for (const node of Array.from(root.querySelectorAll('[data-message-author-role]'))) {
    if (node.closest?.('[hidden],[aria-hidden="true"],[inert]') || cssHidden(node, hiddenCache)) {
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
    pruneInvisible(node, copy, unsupported, hiddenCache);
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
  const pending: (Node | null)[] = Array.from(root.childNodes).reverse();
  while (pending.length) {
    const node = pending.pop();
    if (node === null) { boundary(); continue; }
    if (!node) break;
    if (node.nodeType === 3) { text += node.nodeValue ?? ''; continue; }
    if (node.nodeType !== 1) continue;
    const tag = (node as Element).tagName;
    if (tag === 'BR') { text += '\n'; continue; }
    if (blocks.has(tag)) { boundary(); pending.push(null); }
    const children = Array.from(node.childNodes);
    for (let i = children.length - 1; i >= 0; i--) {
      const child = children[i];
      if (child) pending.push(child);
    }
  }
  return text;
}

/** Cache ancestor visibility within one extraction only; never reuse across renders. */
function cssHidden(node: Element, cache: WeakMap<Element, boolean>): boolean {
  const view = node.ownerDocument?.defaultView;
  if (!view) return false;
  const chain: Element[] = [];
  let ancestor: Element | null = node;
  let hidden = false;
  while (ancestor) {
    const known = cache.get(ancestor);
    if (known !== undefined) { hidden = known; break; }
    const style = view.getComputedStyle(ancestor);
    chain.push(ancestor);
    if (style.display === 'none' || style.contentVisibility === 'hidden') {
      cache.set(ancestor, true);
      chain.pop();
      hidden = true;
      break;
    }
    ancestor = ancestor.parentElement;
  }
  for (const item of chain) cache.set(item, hidden);
  if (hidden) return true;
  const style = view.getComputedStyle(node);
  return style.visibility === 'hidden' || style.visibility === 'collapse';
}
function pruneInvisible(source: Element, clone: Element, unsupported: Set<string>, cache: WeakMap<Element, boolean>): void {
  const pending: [Element, Element][] = [[source, clone]];
  while (pending.length) {
    const pair = pending.pop();
    if (!pair) break;
    const [originalParent, cloneParent] = pair;
    if (!originalParent.children || !cloneParent.children) continue;
    const originals = Array.from(originalParent.children);
    const copies = Array.from(cloneParent.children);
    for (let i = 0; i < originals.length; i++) {
      const original = originals[i], copy = copies[i];
      if (!original || !copy) continue;
      if (cssHidden(original, cache)) {
        unsupported.add('css-hidden-content');
        copy.remove();
      } else {
        pending.push([original, copy]);
      }
    }
  }
}
