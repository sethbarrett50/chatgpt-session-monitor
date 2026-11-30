import test from 'node:test';
import assert from 'node:assert/strict';
import { startObservation } from '../dist/observation-runtime.js';
test('runtime emits only aggregate state and stops after cleanup',()=>{
  let listener, cleaned=0;
  let snapshot={conversationId:'private-id',epoch:1,modelLabel:null,coverage:'unknown',messages:[{id:'private-message',role:'user',text:'private text',unsupported:[]}],generation:'unknown',draft:'unknown'};
  const summaries=[];
  const stop=startObservation({snapshot:()=>snapshot,subscribe:fn=>{listener=fn;return ()=>cleaned++;}},summary=>summaries.push(summary));
  assert.deepEqual(summaries[0],{epoch:1,conversationKnown:true,observedMessages:1,unsupportedMessages:0,coverage:'unknown',generation:'unknown',draft:'unknown'});
  snapshot={...snapshot,messages:[]};listener();
  assert.equal(summaries[1].observedMessages,0);
  stop();stop();listener();
  assert.equal(cleaned,1);assert.equal(summaries.length,2);
});
test('initial observation failure cleans up subscription',()=>{
  let cleaned=0;
  assert.throws(()=>startObservation({snapshot:()=>{throw Error('unavailable');},subscribe:()=>()=>cleaned++},()=>{}));
  assert.equal(cleaned,1);
});
