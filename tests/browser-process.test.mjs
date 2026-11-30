import test from 'node:test';
import assert from 'node:assert/strict';
import { runBrowser } from '../scripts/browser-process.mjs';
test('browser runner returns output',async()=>{
 assert.equal(await runBrowser(process.execPath,['-e','console.log("ok")'],5000),'ok\n');
});
test('browser runner reports failures',async()=>{
 await assert.rejects(runBrowser(process.execPath,['-e','console.error("bad");process.exit(2)'],5000),/Browser exited 2.*bad/s);
});
test('browser timeout kills descendant holding inherited pipes',async()=>{
 const code='const {spawn}=require("node:child_process");spawn(process.execPath,["-e","setInterval(()=>{},1000)"],{stdio:"inherit"});setInterval(()=>{},1000)';
 await assert.rejects(runBrowser(process.execPath,['-e',code],500),/Browser timeout/);
});
test('wrapper exit cannot leave descendant holding inherited pipes',async()=>{
 const code='const {spawn}=require("node:child_process");spawn(process.execPath,["-e","setInterval(()=>{},1000)"],{stdio:"inherit"}).unref();console.log("ok")';
 assert.equal(await runBrowser(process.execPath,['-e',code],5000),'ok\n');
});
