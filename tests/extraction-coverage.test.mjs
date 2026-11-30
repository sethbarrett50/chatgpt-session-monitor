import test from 'node:test';
import assert from 'node:assert/strict';
import { extractMessages } from '../dist/extraction.js';
const text = nodeValue => ({nodeType:3,nodeValue});
const element = (tagName,...childNodes) => ({nodeType:1,tagName,childNodes});
function message(id, children, options={}) {
  return {
    getAttribute: key => key === 'data-message-id' ? id : 'assistant',
    closest: () => options.hidden ? {} : null,
    parentElement: options.nested ? {closest:()=>({})} : null,
    cloneNode: () => ({childNodes:children,querySelectorAll:()=>[]})
  };
}
test('paragraphs and code preserve boundaries without flattening whitespace',()=>{
  const node=message('a',[element('P',text('first')),element('P',text('second')),element('PRE',text('  x\n  y\n'))]);
  const result=extractMessages({querySelectorAll:()=>[node]});
  assert.equal(result.messages[0].text,'first\nsecond\n  x\n  y\n');
  assert.equal(result.coverage,'unknown');
});
test('hidden and nested turns are excluded and history warnings flag partial coverage',()=>{
  const nodes=[message('a',[text('visible')]),message('b',[text('hidden')],{hidden:true}),message('c',[text('nested')],{nested:true})];
  const result=extractMessages({querySelectorAll:()=>nodes,querySelector:()=>({})});
  assert.deepEqual(result.messages.map(m=>m.id),['a']);
  assert.deepEqual(result.warnings,['hidden-message','nested-message','unloaded-history']);
  assert.equal(result.coverage,'partial');
});
