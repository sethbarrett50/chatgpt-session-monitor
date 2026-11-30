import test from 'node:test';
import assert from 'node:assert/strict';
import { DomObserver } from '../dist/observer.js';
function message(id){
 return {getAttribute:k=>k==='data-message-id'?id:'user',cloneNode:()=>({querySelectorAll:()=>[],textContent:'fixture'})};
}
test('route events preserve intermediate epochs before debounced callback',()=>{
 const listeners=new Map();
 const window={location:{href:'https://chatgpt.com/c/a'},MutationObserver:class{observe(){} disconnect(){}},
 setTimeout:()=>1,clearTimeout:()=>{},setInterval:()=>2,clearInterval:()=>{},
 addEventListener:(n,f)=>listeners.set(n,f),removeEventListener:n=>listeners.delete(n)};
 let nodes=[message('old')];
 const root={querySelectorAll:()=>nodes,addEventListener:()=>{},removeEventListener:()=>{}};
 const observer=new DomObserver(root,window);
 const initial=observer.snapshot();
 const stop=observer.subscribe(()=>{});
 window.location.href='https://chatgpt.com/c/b';listeners.get('popstate')();
 window.location.href='https://chatgpt.com/c/a';listeners.get('popstate')();
 const result=observer.snapshot();
 assert.equal(result.epoch,initial.epoch+2);
 assert.deepEqual(result.messages,[]);
 nodes=[message('new')];
 assert.equal(observer.snapshot().messages[0].id,'new');
 stop();
});
test('route change during extraction discards the in-flight observation',()=>{
 const window={location:{href:'https://chatgpt.com/c/a'}};
 const root={querySelectorAll:()=>{
  window.location.href='https://chatgpt.com/c/b';
  return [message('old')];
 }};
 const observer=new DomObserver(root,window);
 const result=observer.snapshot();
 assert.equal(result.conversationId,'b');
 assert.equal(result.epoch,2);
 assert.deepEqual(result.messages,[]);
 assert.equal(result.coverage,'unknown');
 assert.equal(result.generation,'unknown');
});
