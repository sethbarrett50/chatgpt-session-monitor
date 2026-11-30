import test from 'node:test';
import assert from 'node:assert/strict';
import { assessCoverage } from '../dist/coverage.js';
test('visible messages never certify full context',()=>{
 const e={identityKnown:true,extractionWarnings:[],observedMessages:3,historyComplete:true};
 assert.equal(assessCoverage(e).coverage,'unknown');
 assert.equal(assessCoverage({...e,extractionWarnings:['attachment']}).coverage,'partial');
 assert.equal(assessCoverage({...e,identityKnown:false}).coverage,'unknown');
 assert.ok(assessCoverage({...e,historyComplete:null}).reasons.includes('history-not-verified'));
});
