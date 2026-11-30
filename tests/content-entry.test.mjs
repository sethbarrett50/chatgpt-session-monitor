import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
test('classic content bundle starts and clears aggregate diagnostics on pagehide',async()=>{
  const source=await readFile('dist/content.js','utf8');
  const listeners=new Map();
  const location={origin:'https://chatgpt.com',href:'https://chatgpt.com/c/test'};
  const window={location,MutationObserver:class{observe(){} disconnect(){}},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>2,clearTimeout:()=>{},addEventListener:(n,f)=>listeners.set(n,f),removeEventListener:n=>listeners.delete(n)};
  window.top=window;
  const document={querySelectorAll:()=>[],addEventListener:()=>{},removeEventListener:()=>{}};
  const context=vm.createContext({window,document,location,URL});
  vm.runInContext(source,context);
  const summary=JSON.parse(JSON.stringify(context.__sessionMonitorObservation()));
  assert.deepEqual(summary,{epoch:1,conversationKnown:true,observedMessages:0,unsupportedMessages:0,coverage:'unknown',generation:'unknown',draft:'unknown'});
  listeners.get('pagehide')();
  assert.equal(context.__sessionMonitorObservation(),null);
});
