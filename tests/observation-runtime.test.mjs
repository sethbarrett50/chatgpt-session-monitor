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
test('initial publisher failure cleans up subscription',()=>{
  let cleaned=0;
  assert.throws(()=>startObservation({snapshot:()=>({conversationId:null,epoch:0,modelLabel:null,messages:[],coverage:'unknown',generation:'unknown',draft:'unknown'}),subscribe:()=>()=>cleaned++},()=>{throw Error('unavailable');}));
  assert.equal(cleaned,1);
});

test('transient snapshot failures invalidate stale diagnostics and recover',()=>{
 let listener, fail=false;
 const summaries=[];
 const snapshot={conversationId:'a',epoch:3,modelLabel:null,messages:[],coverage:'partial',generation:'generating',draft:'nonempty'};
 const stop=startObservation({snapshot:()=>{if(fail)throw Error('transient');return snapshot;},subscribe:fn=>{listener=fn;return ()=>{};}},s=>summaries.push(s));
 fail=true;listener();
 assert.deepEqual(summaries[1],{epoch:3,conversationKnown:false,observedMessages:0,unsupportedMessages:0,coverage:'unknown',generation:'unknown',draft:'unknown'});
 fail=false;listener();assert.equal(summaries[2].generation,'generating');stop();
});
