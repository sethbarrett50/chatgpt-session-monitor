import test from 'node:test';
import assert from 'node:assert/strict';
import { draftState, generationState } from '../dist/composer-state.js';
const clean={candidates:1,text:'',attachments:false,composing:false};
test('draft guard preserves whitespace, attachments and composition',()=>{
  assert.equal(draftState(clean),'empty');
  assert.equal(draftState({...clean,text:' '}),'nonempty');
  assert.equal(draftState({...clean,attachments:true}),'nonempty');
  assert.equal(draftState({...clean,composing:true}),'unknown');
  assert.equal(draftState({...clean,candidates:2}),'unknown');
});
test('generation requires affirmative idle evidence',()=>{
  assert.equal(generationState({generating:false,idleConfirmed:true}),'idle');
  assert.equal(generationState({generating:false,idleConfirmed:null}),'unknown');
  assert.equal(generationState({generating:true,idleConfirmed:true}),'unknown');
  assert.equal(generationState({generating:true,idleConfirmed:false}),'generating');
});
