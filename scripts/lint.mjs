import { readdir, readFile } from 'node:fs/promises';
import ts from 'typescript';
let failures = 0;
async function walk(dir) {
 for (const entry of await readdir(dir,{withFileTypes:true})) {
  const path = dir+'/'+entry.name;
  if(entry.isDirectory()) { await walk(path); continue; }
  if(!/\.(ts|mjs)$/.test(path)) continue;
  const text=await readFile(path,'utf8');
  const source=ts.createSourceFile(path,text,ts.ScriptTarget.Latest,true,path.endsWith('.ts')?ts.ScriptKind.TS:ts.ScriptKind.JS);
  function fail(message){ console.error(path+': '+message); failures++; }
  if(!text.endsWith('\n')) fail('missing final newline');
  if(text.split('\n').some(line=>/[ \t]+$/.test(line))) fail('trailing whitespace');
  function visit(node){
   if(node.kind===ts.SyntaxKind.DebuggerStatement) fail('debugger statement');
   if(node.kind===ts.SyntaxKind.AnyKeyword) fail('explicit any');
   if(ts.isCallExpression(node)&&ts.isIdentifier(node.expression)&&node.expression.text==='eval') fail('eval');
   if(ts.isNewExpression(node)&&ts.isIdentifier(node.expression)&&node.expression.text==='Function') fail('dynamic Function');
   ts.forEachChild(node,visit);
  }
  visit(source);
 }
}
for(const dir of ['src','scripts','tests']) await walk(dir);
if(failures) process.exitCode=1;
