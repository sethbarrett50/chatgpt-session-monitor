import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
const modules=['content','observer','extraction','composer-observer','observation-runtime','navigation','coverage','composer-state'];
test('observation modules do not introduce network, storage or submission APIs',async()=>{
 const prohibited=new Set(['fetch','XMLHttpRequest','WebSocket','EventSource','sendBeacon','localStorage','sessionStorage','indexedDB','caches','chrome','browser','postMessage','requestSubmit','submit','click','eval','Function']);
 for(const name of modules){
  const source=ts.createSourceFile(name+'.ts',await readFile('src/'+name+'.ts','utf8'),ts.ScriptTarget.Latest,true);
  function visit(node){
   if(ts.isIdentifier(node)) assert.ok(!prohibited.has(node.text),name+': '+node.text);
   if(ts.isElementAccessExpression(node)&&ts.isStringLiteral(node.argumentExpression)) assert.ok(!prohibited.has(node.argumentExpression.text),name+': '+node.argumentExpression.text);
   ts.forEachChild(node,visit);
  }
  visit(source);
 }
});
test('manifest maintains first-party isolated top-frame scope without additional privileges',async()=>{
 const manifest=JSON.parse(await readFile('dist/manifest.json','utf8'));
 assert.equal(manifest.manifest_version,3);
 for(const key of ['permissions','optional_permissions','host_permissions','optional_host_permissions','background','externally_connectable','web_accessible_resources']) assert.equal(manifest[key],undefined,key);
 assert.equal(manifest.content_scripts.length,1);
 const script=manifest.content_scripts[0];
 assert.deepEqual(script.matches,['https://chatgpt.com/*']);
 assert.equal(script.all_frames,false);
 assert.ok(script.world===undefined||script.world==='ISOLATED');
 assert.deepEqual(script.js,['content.js']);
});
