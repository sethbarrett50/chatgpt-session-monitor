import test from 'node:test';
import assert from 'node:assert/strict';
import { DomObserver } from '../dist/observer.js';
test('empty render before navigation cannot erase stale-route quarantine',()=>{
 const window={location:{href:'https://chatgpt.com/c/a'}};
 const message={getAttribute:k=>k==='data-message-id'?'old':'user',cloneNode:()=>({querySelectorAll:()=>[],textContent:'old text'})};
 let nodes=[message];
 const observer=new DomObserver({querySelectorAll:()=>nodes},window);
 assert.equal(observer.snapshot().messages.length,1);
 nodes=[];observer.snapshot();
 window.location.href='https://chatgpt.com/c/b';nodes=[message];
 assert.deepEqual(observer.snapshot().messages,[]);
});
