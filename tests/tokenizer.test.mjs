import test from 'node:test';
import assert from 'node:assert/strict';
import { createTokenizer } from '../dist/tokenizer.js';
test('counts supplied local encoder output without model assumptions',()=>{
  const t=createTokenizer({encoding:'synthetic',encode:text=>Array.from(text,()=>1)});
  assert.equal(t.count(''),0);
  assert.equal(t.count('a😀'),2);
  assert.equal(t.encoding,'synthetic');
});
test('invalid encoding or count fails explicitly',()=>{
  assert.throws(()=>createTokenizer({encoding:'',encode:()=>[]}));
  assert.throws(()=>createTokenizer({encoding:'test',encode:()=>({length:-1})}).count('x'));
});
