import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm, cp } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
async function digest(root, rel='') {
 const result={};
 for(const entry of (await readdir(join(root,rel),{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){
  const path=join(rel,entry.name);
  if(entry.isDirectory()) Object.assign(result,await digest(root,path));
  else if(entry.isFile()) result[path]=createHash('sha256').update(await readFile(join(root,path))).digest('hex');
  else throw new Error('Unexpected output type: '+path);
 }
 return result;
}
test('clean builds produce identical extension artifacts',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'session-monitor-build-'));
 try{
  await cp('src',join(dir,'src'),{recursive:true});
  await cp('scripts',join(dir,'scripts'),{recursive:true});
  for(const path of ['package.json','tsconfig.json','manifest.json','package-lock.json']) await cp(path,join(dir,path));
  await cp('node_modules',join(dir,'node_modules'),{recursive:true,verbatimSymlinks:true});
  execFileSync('npm',['run','build'],{cwd:dir,stdio:'pipe'});
  assert.deepEqual(await digest(join(dir,'dist')),await digest('dist'));
 }finally{await rm(dir,{recursive:true,force:true});}
});
