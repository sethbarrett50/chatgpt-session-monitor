import test from 'node:test';
import assert from 'node:assert/strict';
import { ComposerObserver } from '../dist/composer-observer.js';
function fixture(){
 class HTMLElement {
  constructor(text,shown){this.innerText=text;this.shown=shown;this.isContentEditable=true;}
  closest(selector){return selector==='form'?this.form:null;}
  getClientRects(){return this.shown?[{}]:[];}
 }
 class HTMLTextAreaElement extends HTMLElement {}
 class HTMLInputElement extends HTMLElement {}
 const view={HTMLElement,HTMLTextAreaElement,HTMLInputElement,getComputedStyle:()=>({display:'block',visibility:'visible'})};
 const editors=[new HTMLElement('hidden draft',false),new HTMLElement('synthetic draft',true),new HTMLElement('',false)];
 const root={defaultView:view,querySelectorAll(selector){
  if(selector.includes('data-composer-markdown')&&selector.includes('form[data-chatgpt-composer]'))return editors;
  return [];
 }};
 for(const editor of editors){
  editor.ownerDocument=root;
  editor.form={querySelectorAll:()=>[]};
 }
 return {editors,observer:new ComposerObserver(root)};
}
test('observed live composer shape chooses unique visible rich-text editor',()=>{
 const {editors,observer}=fixture();
 assert.deepEqual(observer.snapshot(),{draft:'nonempty',generation:'unknown'});
 editors[1].innerText=' ';
 assert.equal(observer.snapshot().draft,'nonempty');
 editors[1].innerText='';
 assert.equal(observer.snapshot().draft,'unknown');
});
test('multiple visible modern composers remain ambiguous',()=>{
 const {editors,observer}=fixture();
 editors[0].shown=true;
 assert.deepEqual(observer.snapshot(),{draft:'unknown',generation:'unknown'});
});
