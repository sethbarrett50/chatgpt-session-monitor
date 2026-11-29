// Synthetic DOM experiment only. Selectors are not verified against ChatGPT.
export function snapshot(root) {
  const records = new Map();
  const warnings = new Set();
  for (const node of root.querySelectorAll('[data-message-author-role]')) {
    const id = node.getAttribute('data-message-id');
    const role = node.getAttribute('data-message-author-role');
    if (!id || !['user', 'assistant'].includes(role)) {
      warnings.add('unsupported-message');
      continue;
    }
    if (records.has(id)) {
      warnings.add('duplicate-id');
      continue;
    }
    const copy = node.cloneNode(true);
    for (const element of copy.querySelectorAll('[data-fixture-attachment]')) {
      warnings.add('attachment-content-unknown');
      element.remove();
    }
    records.set(id, { id, role, text: copy.textContent.trim() });
  }
  return { messages: [...records.values()], warnings: [...warnings], coverage: 'unknown' };
}
