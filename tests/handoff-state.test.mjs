import test from 'node:test';
import assert from 'node:assert/strict';
import { canArm, transition } from '../dist/handoff-state.js';
const evidence={automaticHandoff:true,pressure:1,snapshot:{conversationId:'synthetic',epoch:1,modelLabel:null,coverage:'complete',messages:[],generation:'idle',draft:'empty'}};
test('uncertain evidence blocks automatic handoff',()=>{
 for(const snapshot of [{coverage:'unknown'},{draft:'nonempty'},{generation:'unknown'},{conversationId:null}]) assert.equal(canArm({...evidence,snapshot:{...evidence.snapshot,...snapshot}}),false);
 assert.equal(canArm({...evidence,automaticHandoff:false}),false);
 assert.equal(canArm({...evidence,pressure:null}),false);
});
test('rechecks evidence at submit and never retries uncertain state',()=>{
 assert.equal(transition('idle','arm',evidence),'armed');
 assert.equal(transition('armed','submit',{...evidence,automaticHandoff:false}),'idle');
 assert.equal(transition('armed','submit',evidence),'submitting');
 assert.equal(transition('submitting','uncertain',evidence),'uncertain');
 assert.equal(transition('uncertain','arm',evidence),'uncertain');
});
