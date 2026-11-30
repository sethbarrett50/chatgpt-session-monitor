import test from 'node:test';
import assert from 'node:assert/strict';
import { extractMessages } from '../dist/extraction.js';
test('deep structural trees do not overflow recursive text traversal',()=>{
 let child={nodeType:3,nodeValue:'deep'};
 for(let i=0;i<15000;i++) child={nodeType:1,tagName:'SPAN',childNodes:[child]};
 const message={getAttribute:key=>key==='data-message-id'?'a':'user',cloneNode:()=>({querySelectorAll:()=>[],childNodes:[child]})};
 assert.equal(extractMessages({querySelectorAll:()=>[message]}).messages[0].text,'deep');
});
test('shared ancestor styles are cached only for the current extraction',()=>{
 let hidden=false,calls=0;
 const parent={parentElement:null,closest:()=>null};
 const view={getComputedStyle(node){
  if(node===parent) calls++;
  return {display:node===parent&&hidden?'none':'block',visibility:'visible',contentVisibility:'visible'};
 }};
 const nodes=Array.from({length:100},(_,i)=>({
  ownerDocument:{defaultView:view},parentElement:parent,closest:()=>null,
  getAttribute:k=>k==='data-message-id'?String(i):'user',
  cloneNode:()=>({querySelectorAll:()=>[],textContent:'fixture'})
 }));
 const root={querySelectorAll:()=>nodes};
 assert.equal(extractMessages(root).messages.length,100);
 assert.equal(calls,1);
 hidden=true;
 assert.equal(extractMessages(root).messages.length,0);
 assert.equal(calls,2);
});
