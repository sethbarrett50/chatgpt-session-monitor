import test from 'node:test';
import assert from 'node:assert/strict';
import {allowedPullRequest} from '../scripts/check-branch-policy.mjs';
test('feature PRs target dev and only dev promotes to main',()=>{
 for(const head of ['feature/10-test','docs/research','ci/check','fix/test']) assert.equal(allowedPullRequest('dev',head,true),true);
 assert.equal(allowedPullRequest('main','dev',true),true);
 for(const [base,head,same] of [['main','feature/test',true],['dev','main',true],['dev','feature/test',false],['other','feature/test',true]]) assert.equal(allowedPullRequest(base,head,same),false);
});
