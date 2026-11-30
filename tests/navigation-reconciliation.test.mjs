import test from 'node:test';
import assert from 'node:assert/strict';
import { NavigationTracker } from '../dist/navigation.js';
import { DomObserver } from '../dist/observer.js';
test('credentials invalidate same-path identity and returned state is isolated', () => {
  const tracker = new NavigationTracker();
  const first = tracker.update('https://chatgpt.com/c/a');
  first.identity = 'tampered';
  assert.equal(tracker.update('https://chatgpt.com/c/a').identity, 'a');
  assert.deepEqual(tracker.update('https://user@chatgpt.com/c/a'), {identity:null,epoch:2});
  assert.deepEqual(tracker.update('https://chatgpt.com/c/a'), {identity:'a',epoch:3});
});
function message(id, text) {
  return {getAttribute:key=>key==='data-message-id'?id:'assistant',cloneNode:()=>({querySelectorAll:()=>[],textContent:text})};
}
test('stream revisions replace rather than concatenate and old route IDs are suppressed', () => {
  const window = {location:{href:'https://chatgpt.com/c/a'}};
  let nodes = [message('one','hello')];
  const observer = new DomObserver({querySelectorAll:()=>nodes},window);
  assert.equal(observer.snapshot().messages[0].text,'hello');
  nodes = [message('one','hello world')];
  assert.equal(observer.snapshot().messages[0].text,'hello world');
  window.location.href='https://chatgpt.com/c/b';
  assert.deepEqual(observer.snapshot().messages,[]);
  assert.deepEqual(observer.snapshot().messages,[]);
  nodes=[message('two','new')];
  const result=observer.snapshot();
  assert.equal(result.messages[0].text,'new');
  result.messages[0].text='tampered';
  assert.equal(observer.snapshot().messages[0].text,'new');
  nodes=[];
  assert.deepEqual(observer.snapshot().messages,[]);
});
