import test from 'node:test';
import assert from 'node:assert/strict';
import { conversationIdentity, NavigationTracker } from '../dist/navigation.js';
test('only recognized first-party conversation routes are accepted', () => {
  assert.equal(conversationIdentity('https://chatgpt.com/c/abc-123?x=1'), 'abc-123');
  for (const url of ['https://chatgpt.com/', 'https://chatgpt.com/share/abc', 'https://evil.example/c/abc', 'https://chatgpt.com/c/a%2Fb', 'not a URL', 'https://chatgpt.com/c/a/extra']) assert.equal(conversationIdentity(url), null);
});
test('route changes invalidate state and unknown routes are not merged', () => {
  const tracker = new NavigationTracker();
  assert.equal(tracker.update('https://chatgpt.com/c/a').epoch, 1);
  assert.equal(tracker.update('https://chatgpt.com/c/a?x=1').epoch, 1);
  assert.equal(tracker.update('https://chatgpt.com/c/b').epoch, 2);
  assert.deepEqual(tracker.update('https://chatgpt.com/'), { identity: null, epoch: 3 });
  assert.equal(tracker.update('https://chatgpt.com/c/a').epoch, 4);
});
