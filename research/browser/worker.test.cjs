const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
let listener;
vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'worker.js'),'utf8'), {
  URL, chrome: {runtime: {id:'probe',onMessage:{addListener(fn){listener=fn;}}}}
});
const sender = {id:'probe',frameId:0,url:'https://chatgpt.com/c/synthetic'};
function invoke(message, source) {
  let replies=0;
  listener(message,source,result=>{assert.equal(result.ok,true);replies++;});
  return replies;
}
test('valid top frame receives one reply',()=>assert.equal(invoke({type:'probe-ping'},sender),1));
test('reject malformed and unrelated messages',()=>{
  for(const message of [null,undefined,'probe-ping',[],{}, {type:'other'},{type:'probe-ping',payload:'unexpected'}])
    assert.equal(invoke(message,sender),0);
});
test('reject untrusted and malformed senders',()=>{
  for(const source of [null,{}, {...sender,id:'other'},{...sender,frameId:1},{...sender,url:'bad'},{...sender,url:'https://chatgpt.com.evil.invalid'},{...sender,url:'http://chatgpt.com'}])
    assert.equal(invoke({type:'probe-ping'},source),0);
});
