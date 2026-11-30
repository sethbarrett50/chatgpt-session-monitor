import test from 'node:test';
import assert from 'node:assert/strict';
import { DomObserver } from '../dist/observer.js';
function message(id){
 return {getAttribute:k=>k==='data-message-id'?id:'assistant',cloneNode:()=>({querySelectorAll:()=>[],textContent:'synthetic'})};
}
test('previously virtualized IDs remain quarantined after route change',()=>{
 const window={location:{href:'https://chatgpt.com/c/a'}};
 let nodes=[message('old-first')];
 const observer=new DomObserver({querySelectorAll:()=>nodes},window);
 observer.snapshot();
 nodes=[message('old-last')];observer.snapshot();
 window.location.href='https://chatgpt.com/c/b';
 nodes=[message('old-first')];
 assert.deepEqual(observer.snapshot().messages,[]);
 nodes=[];observer.snapshot();
 nodes=[message('old-last')];
 assert.deepEqual(observer.snapshot().messages,[]);
 nodes=[message('new')];
 assert.equal(observer.snapshot().messages[0].id,'new');
});
