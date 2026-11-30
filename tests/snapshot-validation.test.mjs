import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {parseSnapshot} from '../dist/snapshot-validation.js';
const fixture=JSON.parse(await readFile(new URL('./fixtures/synthetic-conversation.json',import.meta.url),'utf8'));
test('synthetic fixture conforms to typed contract',()=>assert.deepEqual(parseSnapshot(fixture),fixture));
test('rejects malformed enums, duplicate IDs and invalid epochs',()=>{
 for(const v of [null,{}, {...fixture,epoch:-1},{...fixture,coverage:'exact'},{...fixture,messages:[fixture.messages[0],fixture.messages[0]]},{...fixture,messages:[{...fixture.messages[0],unsupported:[42]}]}]) assert.equal(parseSnapshot(v),null);
});
test('unknown models remain valid and extraneous fields are discarded',()=>{
 assert.deepEqual(parseSnapshot({...fixture,privateExtra:'discard'}),fixture);
});

test('rejects sparse unsupported arrays at runtime',()=>{
 assert.equal(parseSnapshot({...fixture,messages:[{...fixture.messages[0],unsupported:new Array(1)}]}),null);
});
