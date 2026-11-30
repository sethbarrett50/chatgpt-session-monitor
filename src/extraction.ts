import type { ObservedMessage, Coverage } from './contracts.js';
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
    for (const child of Array.from(copy.querySelectorAll('img,video,audio,iframe,canvas,svg,[data-fixture-attachment],[data-message-author-role]'))) {
      unsupported.add('non-text-content'); child.remove();
    }
    for (const child of Array.from(copy.querySelectorAll('script,style,button,textarea,input,[hidden],[aria-hidden="true"]'))) child.remove();
    if (unsupported.size) warnings.add('non-text-content');
    records.set(id, { id, role, text: copy.textContent ?? '', unsupported: [...unsupported] });
  }
  return { messages: [...records.values()], coverage: 'unknown', warnings: [...warnings] };
}
