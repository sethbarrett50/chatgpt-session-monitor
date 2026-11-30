import test from 'node:test';
import assert from 'node:assert/strict';
import { ComposerObserver } from '../dist/composer-observer.js';
test('absent controls never confirm an empty draft or idle generation',()=>{
  const previous = globalThis.HTMLTextAreaElement;
  const previousElement = globalThis.HTMLElement;
  globalThis.HTMLTextAreaElement = class {};
  globalThis.HTMLElement = class {};
  try {
    const root={querySelectorAll:()=>[]};
    assert.deepEqual(new ComposerObserver(root).snapshot(),{draft:'unknown',generation:'unknown'});
  } finally {
    if(previous===undefined) delete globalThis.HTMLTextAreaElement; else globalThis.HTMLTextAreaElement=previous;
    if(previousElement===undefined) delete globalThis.HTMLElement; else globalThis.HTMLElement=previousElement;
  }
});
test('event listeners are removed on unsubscribe',()=>{
  const listeners=new Map();
  const root={addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:(name,fn)=>{assert.equal(listeners.get(name),fn);listeners.delete(name);}};
  let count=0;
  const stop=new ComposerObserver(root).subscribe(()=>count++);
  listeners.get('input')({type:'input',target:{}});
  assert.equal(count,1);
  stop();
  assert.equal(listeners.size,0);
});
