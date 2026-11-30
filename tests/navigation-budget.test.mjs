import test from 'node:test';
import assert from 'node:assert/strict';
import { DomObserver } from '../dist/observer.js';
function message(id){
 return {getAttribute:k=>k==='data-message-id'?id:'assistant',cloneNode:()=>({querySelectorAll:()=>[],textContent:'synthetic'})};
}
test('first snapshot racing navigation quarantines discarded identities',()=>{
 const window={location:{href:'https://chatgpt.com/c/a'}};
 let nodes=[message('old')],race=true;
 const observer=new DomObserver({querySelectorAll:()=>{if(race){race=false;window.location.href='https://chatgpt.com/c/b';}return nodes;}},window);
 assert.deepEqual(observer.snapshot().messages,[]);
 assert.deepEqual(observer.snapshot().messages,[]);
 nodes=[message('new')];
 assert.equal(observer.snapshot().messages[0].id,'new');
});
test('identity budget exhaustion remains fail closed for observer lifetime',()=>{
 const window={location:{href:'https://chatgpt.com/c/a'}};
 let nodes=Array.from({length:DomObserver.identityLimit+1},(_,i)=>message('id-'+i));
 const observer=new DomObserver({querySelectorAll:()=>nodes},window);
 assert.deepEqual(observer.snapshot().messages,[]);
 nodes=[message('new')];window.location.href='https://chatgpt.com/c/b';
 const result=observer.snapshot();
 assert.equal(result.coverage,'unknown');
 assert.deepEqual(result.messages,[]);
 assert.equal(result.generation,'unknown');
});
