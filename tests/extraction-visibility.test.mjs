import test from 'node:test';
import assert from 'node:assert/strict';
import { extractMessages } from '../dist/extraction.js';
const view={getComputedStyle:node=>node.style};
const shown={display:'block',visibility:'visible',contentVisibility:'visible'};
function message(id, style=shown, parentElement=null){
 return {ownerDocument:{defaultView:view},style,parentElement,closest:()=>null,getAttribute:key=>key==='data-message-id'?id:'assistant',cloneNode:()=>({querySelectorAll:()=>[],textContent:'fixture'})};
}
test('CSS-hidden messages and hidden ancestors are excluded',()=>{
 const hidden=message('hidden',{...shown,display:'none'});
 const ancestor={style:{...shown,contentVisibility:'hidden'},parentElement:null,closest:()=>null};
 const result=extractMessages({querySelectorAll:()=>[message('visible'),hidden,message('descendant',shown,ancestor)]});
 assert.deepEqual(result.messages.map(m=>m.id),['visible']);
 assert.equal(result.coverage,'partial');
 assert.ok(result.warnings.includes('hidden-message'));
});
test('CSS-hidden descendants are removed from clone only',()=>{
 const source=message('visible');
 const original={ownerDocument:{defaultView:view},style:{...shown,visibility:'hidden'},parentElement:source};
 source.children=[original];
 let removed=false;
 const child={remove:()=>{removed=true;}};
 source.cloneNode=()=>({children:[child],querySelectorAll:()=>[],get textContent(){return removed?'visible':'visible secret';}});
 const result=extractMessages({querySelectorAll:()=>[source]});
 assert.equal(result.messages[0].text,'visible');
 assert.deepEqual(result.messages[0].unsupported,['css-hidden-content']);
 assert.equal(source.children[0],original);
 assert.equal(result.coverage,'partial');
});
