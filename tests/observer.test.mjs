import test from 'node:test';
import assert from 'node:assert/strict';
import { DomObserver } from '../dist/observer.js';
test('snapshot isolates conversations and never assumes idle or coverage',()=>{
 const window={location:{href:'https://chatgpt.com/c/a'}};
 const root={querySelectorAll:()=>[]};
 const observer=new DomObserver(root,window);
 assert.equal(observer.snapshot().conversationId,'a');
 assert.equal(observer.snapshot().generation,'unknown');
 assert.equal(observer.snapshot().coverage,'unknown');
 window.location.href='https://chatgpt.com/c/b';
 assert.equal(observer.snapshot().epoch,2);
 window.location.href='https://chatgpt.com/';
 assert.equal(observer.snapshot().conversationId,null);
 assert.deepEqual(observer.snapshot().messages,[]);
});
