import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveBudget, budgetRegistry } from '../dist/budget.js';
const entry = {model:'synthetic-model',plan:'synthetic-plan',mode:'thinking',inputTokens:1000,source:'https://example.invalid/evidence',verifiedOn:'2026-11-30'};
test('unknown models and missing plan or mode never inherit budgets', () => {
  assert.equal(resolveBudget(budgetRegistry.entries,'new-model','plus','thinking'),null);
  assert.equal(resolveBudget([entry],'synthetic-model',null,'thinking'),null);
  assert.equal(resolveBudget([entry],'synthetic-model','synthetic-plan','instant'),null);
});
test('exact unique verified entry resolves; invalid or duplicate entries fail closed', () => {
  assert.deepEqual(resolveBudget([entry],entry.model,entry.plan,entry.mode),entry);
  for (const entries of [[entry,entry],[{...entry,inputTokens:0}],[{...entry,source:'http://example.invalid'}]]) assert.equal(resolveBudget(entries,entry.model,entry.plan,entry.mode),null);
});
