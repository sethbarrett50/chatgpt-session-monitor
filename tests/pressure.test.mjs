import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePressure } from '../dist/pressure.js';
test('unknown target and invalid inputs fail closed', () => {
  for (const x of [{observedTokens:1,targetTokens:null,reserveTokens:0},{observedTokens:1,targetTokens:10,reserveTokens:10},{observedTokens:-1,targetTokens:10,reserveTokens:0},{observedTokens:1,targetTokens:10,reserveTokens:-1}]) assert.equal(calculatePressure(x),null);
});
test('reserve advances threshold and pressure may exceed one', () => {
  assert.equal(calculatePressure({observedTokens:80,targetTokens:100,reserveTokens:20}),1);
  assert.equal(calculatePressure({observedTokens:100,targetTokens:100,reserveTokens:20}),1.25);
});
