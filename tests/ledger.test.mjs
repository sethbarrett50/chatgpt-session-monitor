import test from 'node:test';
import assert from 'node:assert/strict';
import { TokenLedger } from '../dist/ledger.js';
test('recounts edits, removes missing turns, resets on route and tokenizer changes', () => {
  let calls = 0;
  const tokenizer = { encoding:'synthetic', count(text) { calls++; return text.length; } };
  const ledger = new TokenLedger();
  assert.equal(ledger.reconcile('a', [{id:'1',text:'abc'},{id:'2',text:'d'}],tokenizer),4);
  assert.equal(ledger.reconcile('a', [{id:'1',text:'abc'},{id:'2',text:'de'}],tokenizer),5);
  assert.equal(calls,3);
  assert.equal(ledger.reconcile('a', [{id:'1',text:'abc'}],tokenizer),3);
  assert.equal(calls,3);
  assert.equal(ledger.reconcile('b', [{id:'1',text:'abc'}],tokenizer),3);
  assert.equal(calls,4);
  assert.equal(ledger.reconcile('b', [{id:'1',text:'abc'}],{encoding:'other',count:()=>1}),1);
});
test('ambiguous IDs and invalid counts fail closed', () => {
  const ledger = new TokenLedger(), tokenizer = {encoding:'synthetic',count:()=>1};
  assert.equal(ledger.reconcile('a',[{id:'x',text:'a'},{id:'x',text:'b'}],tokenizer),null);
  assert.equal(ledger.reconcile(null,[],tokenizer),null);
  assert.equal(ledger.reconcile('a',[{id:'x',text:'a'}],{encoding:'bad',count:()=>NaN}),null);
});
