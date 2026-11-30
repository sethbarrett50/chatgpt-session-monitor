import test from 'node:test';
import assert from 'node:assert/strict';
import { localTokenizer } from '../dist/bpe.js';
test('local BPE handles ordinary text, empty text and literal special-token markers',()=>{
 assert.equal(localTokenizer.encoding,'o200k_base');
 assert.equal(localTokenizer.count(''),0);
 assert.equal(localTokenizer.count('hello world'),2);
 assert.ok(localTokenizer.count('<|endoftext|>')>0);
});
