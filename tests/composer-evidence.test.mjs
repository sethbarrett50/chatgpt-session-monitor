import test from 'node:test';
import assert from 'node:assert/strict';
import { ComposerObserver } from '../dist/composer-observer.js';
function fixture(){
 class Element {
  constructor(){this.ownerDocument=root;}
  closest(selector){return selector==='form'?form:null;}
  getClientRects(){return [1];}
  contains(node){return node===this.child;}
 }
 class Textarea extends Element {value='';}
 class Input extends Element {files=[];}
 const view={HTMLElement:Element,HTMLTextAreaElement:Textarea,HTMLInputElement:Input,getComputedStyle:()=>({display:'block',visibility:'visible'})};
 let candidates=[],stops=[],attachments=[];
 const root={defaultView:view,querySelectorAll:selector=>selector.startsWith('#prompt-textarea')?candidates:selector.includes('stop-button')?stops:[]};
 const form={querySelectorAll:()=>attachments};
 const composer=new Textarea(), stop=new Element();
 candidates=[composer];
 return {observer:new ComposerObserver(root),composer,stop,Input,Element,setCandidates:value=>candidates=value,setStops:value=>stops=value,setAttachments:value=>attachments=value};
}
test('draft whitespace and later attachment controls protect user input',()=>{
 const f=fixture();
 assert.equal(f.observer.snapshot().draft,'unknown');
 f.composer.value=' ';
 assert.equal(f.observer.snapshot().draft,'nonempty');
 f.composer.value='';
 const empty=new f.Input(), filled=new f.Input();filled.files=[{}];
 f.setAttachments([empty,filled]);
 assert.equal(f.observer.snapshot().draft,'nonempty');
 f.setAttachments([]);
 assert.equal(f.observer.snapshot().draft,'unknown');
});
test('generation needs unique positive evidence and ambiguous composers stay unknown',()=>{
 const f=fixture();
 f.setStops([f.stop]);assert.equal(f.observer.snapshot().generation,'generating');
 f.setStops([f.stop,new f.Element()]);assert.equal(f.observer.snapshot().generation,'unknown');
 f.setCandidates([f.composer,new f.Element()]);assert.equal(f.observer.snapshot().draft,'unknown');
 f.setStops([]);assert.equal(f.observer.snapshot().generation,'unknown');
});
