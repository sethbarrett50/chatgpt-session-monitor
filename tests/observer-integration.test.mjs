import test from 'node:test';
import assert from 'node:assert/strict';
import { DomObserver } from '../dist/observer.js';
test('partial coverage is propagated and stale-route evidence is cleared',()=>{
  const window={location:{href:'https://chatgpt.com/c/a'}};
  let id='a';
  const root={querySelectorAll:()=>[{getAttribute:key=>key==='data-message-id'?id:'user',cloneNode:()=>({querySelectorAll:()=>[],textContent:'fixture'})}],querySelector:()=>({})};
  const observer=new DomObserver(root,window);
  assert.equal(observer.snapshot().coverage,'partial');
  window.location.href='https://chatgpt.com/c/b';
  const blocked=observer.snapshot();
  assert.equal(blocked.coverage,'unknown');
  assert.deepEqual(blocked.messages,[]);
  assert.equal(blocked.generation,'unknown');
  id='b';
  assert.equal(observer.snapshot().coverage,'partial');
});
test('composer events and DOM mutations coalesce and teardown cancels work',()=>{
  const listeners=new Map(), documentListeners=new Map(), timers=new Map();
  let sequence=0, disconnected=0, mutation;
  const window={location:{href:'https://chatgpt.com/c/a'},
    MutationObserver:class {constructor(fn){mutation=fn;} observe(){} disconnect(){disconnected++;}},
    setTimeout:fn=>{timers.set(++sequence,fn);return sequence;},
    clearTimeout:id=>timers.delete(id),
    setInterval:()=>++sequence,clearInterval:()=>{},
    addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:name=>listeners.delete(name)};
  const root={querySelectorAll:()=>[],addEventListener:(name,fn)=>documentListeners.set(name,fn),removeEventListener:name=>documentListeners.delete(name)};
  let count=0;
  const stop=new DomObserver(root,window).subscribe(()=>count++);
  documentListeners.get('input')({type:'input',target:{}});
  mutation();
  assert.equal(timers.size,1);
  const [key,fn]=timers.entries().next().value;timers.delete(key);fn();
  assert.equal(count,1);
  mutation();stop();stop();
  assert.equal(disconnected,1);assert.equal(timers.size,0);assert.equal(listeners.size,0);assert.equal(documentListeners.size,0);
  mutation();assert.equal(timers.size,0);
});
