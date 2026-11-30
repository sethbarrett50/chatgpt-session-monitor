import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { encode as encodeO } from 'gpt-tokenizer/encoding/o200k_base';
import { encode as encodeC } from 'gpt-tokenizer/encoding/cl100k_base';
const reference = JSON.parse(readFileSync(process.argv[2], 'utf8'));
for (const [name, encode] of Object.entries({o200k_base: encodeO, cl100k_base: encodeC})) {
  for (const [index, sample] of reference.encodings[name].entries()) {
    assert.deepEqual(encode(sample.text, {allowedSpecial: new Set(), disallowedSpecial: new Set()}), sample.ids, name + ':' + index);
  }
}
console.log('Synthetic token ID parity passed');
