import test from 'node:test';
import assert from 'node:assert/strict';
import { extractMessages } from '../dist/extraction.js';
function message(id, role, text) {
  return {getAttribute: k => k === 'data-message-id' ? id : role, cloneNode: () => ({textContent:text, querySelectorAll:()=>[]})};
}
test('extracts text without inferring coverage', () => {
  const result=extractMessages({querySelectorAll:()=>[message('a','assistant','  code\n')]});
  assert.deepEqual(result.messages,[{id:'a',role:'assistant',text:'  code\n',unsupported:[]}]);
  assert.equal(result.coverage,'unknown');
});
test('ambiguous duplicate IDs excluded, unsupported role rejected', () => {
  const result=extractMessages({querySelectorAll:()=>[message('a','user','1'),message('a','assistant','2'),message('a','user','3'),message('b','system','hidden')]});
  assert.deepEqual(result.messages,[]);
  assert.deepEqual(result.warnings,['duplicate-id','unsupported-message']);
});
