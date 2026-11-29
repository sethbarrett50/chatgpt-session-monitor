import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseHTML} from 'linkedom';
import {snapshot} from './probe.mjs';

function fixture() {
  return parseHTML(readFileSync(new URL('./fixture.html', import.meta.url), 'utf8')).document.querySelector('#conversation');
}

test('preserves IDs, roles and indentation and flags attachments', () => {
  const root = fixture();
  const result = snapshot(root);
  assert.deepEqual(result.messages.map(x => x.id), ['u1', 'a1', 'u2']);
  assert.deepEqual(result.messages.map(x => x.role), ['user', 'assistant', 'user']);
  assert.ok(result.messages[1].text.includes('for i in range(3):\n    print(i)'));
  assert.ok(!result.messages[2].text.includes('example.pdf'));
  assert.ok(result.warnings.includes('attachment-content-unknown'));
  assert.equal(result.coverage, 'unknown');
});

test('streaming replaces prior snapshot without duplicate accumulation', () => {
  const root = fixture();
  root.querySelector('[data-message-id="a1"] p').textContent = 'Updated answer';
  const result = snapshot(root);
  assert.equal(result.messages.length, 3);
  assert.ok(result.messages[1].text.includes('Updated answer'));
});

test('duplicate, unsupported and removed messages remain conservative', () => {
  const root = fixture();
  root.append(root.firstElementChild.cloneNode(true));
  const invalid = root.ownerDocument.createElement('article');
  invalid.setAttribute('data-message-author-role','tool');
  root.append(invalid);
  const result = snapshot(root);
  assert.equal(result.messages.length, 3);
  assert.ok(result.warnings.includes('duplicate-id'));
  assert.ok(result.warnings.includes('unsupported-message'));
  root.querySelector('[data-message-id="a1"]').remove();
  const reduced = snapshot(root);
  assert.equal(reduced.messages.length, 2);
  assert.equal(reduced.coverage, 'unknown');
});
