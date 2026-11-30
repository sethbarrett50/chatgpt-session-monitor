import test from 'node:test';
import assert from 'node:assert/strict';
import {parseBudget,parseEstimate} from '../dist/estimate-validation.js';
const unknown={inputTokens:null,source:null,verifiedOn:null};
const estimate={observedTokens:12,encoding:'o200k_base',coverage:'unknown',budget:unknown,pressure:null};
test('preserves unknown budget and coverage, discards extra fields',()=>{
 assert.deepEqual(parseEstimate({...estimate,transcript:'discard'}),estimate);
 assert.deepEqual(parseEstimate({...estimate,pressure:1.5}),{...estimate,pressure:1.5});
});
test('rejects nonfinite counts and invalid metadata',()=>{
 for(const v of [{...estimate,observedTokens:NaN},{...estimate,observedTokens:-1},{...estimate,pressure:Infinity},{...estimate,coverage:'exact'},{...estimate,encoding:''}]) assert.equal(parseEstimate(v),null);
 assert.equal(parseBudget({inputTokens:100,source:'https://example.invalid',verifiedOn:'2026-02-30'}),null);
 assert.equal(parseBudget({inputTokens:100,source:null,verifiedOn:null}),null);
});
