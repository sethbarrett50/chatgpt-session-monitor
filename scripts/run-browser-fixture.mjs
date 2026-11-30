import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import assert from 'node:assert/strict';

const browser = process.env.BROWSER_BIN || 'google-chrome';
const root = resolve('.');
const profile = await mkdtemp(join(tmpdir(),'session-monitor-browser-'));
const mime = {'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript'};
const server = createServer(async (req,res)=>{
  try {
    const path = new URL(req.url ?? '/', 'http://127.0.0.1').pathname;
    const file = resolve(root,'.'+path);
    if(!file.startsWith(root+sep) || !(/^\/tests\/browser\//.test(path)||/^\/dist\//.test(path))) {
      res.writeHead(404).end();return;
    }
    const suffix = Object.keys(mime).find(ext=>file.endsWith(ext));
    if(!suffix){res.writeHead(404).end();return;}
    res.writeHead(200,{'Content-Type':mime[suffix],'Cache-Control':'no-store'}).end(await readFile(file));
  } catch {res.writeHead(404).end();}
});
function run(args,timeout=30000){
  return new Promise((resolve,reject)=>{
    const child=spawn(browser,args,{stdio:['ignore','pipe','pipe']});
    let stdout='',stderr='';
    const timer=setTimeout(()=>{child.kill('SIGKILL');reject(Error('Browser timeout'));},timeout);
    child.stdout.on('data',chunk=>{stdout+=chunk;if(stdout.length>4_000_000)child.kill('SIGKILL');});
    child.stderr.on('data',chunk=>{stderr=(stderr+chunk).slice(-4000);});
    child.on('error',error=>{clearTimeout(timer);reject(error);});
    child.on('close',code=>{clearTimeout(timer);if(code!==0)reject(Error('Browser exited '+code+' '+stderr));else resolve(stdout);});
  });
}
try{
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const address=server.address();
  assert.ok(address&&typeof address==='object');
  const version=(await run(['--version'])).trim();
  const html=await run(['--headless=new','--disable-background-networking','--disable-extensions','--disable-gpu','--no-first-run','--no-default-browser-check','--user-data-dir='+profile,'--virtual-time-budget=5000','--dump-dom','http://127.0.0.1:'+address.port+'/tests/browser/observation.html']);
  const match=/<pre id="results">([\s\S]*?)<\/pre>/.exec(html);
  assert.ok(match,'Missing fixture result');
  const result=JSON.parse(match[1].replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&'));
  assert.ok(Number.isInteger(result.total)&&result.total>=10,'Incomplete fixture');
  console.log(JSON.stringify({browser:version,...result},null,2));
  assert.equal(result.passed,result.total,'Synthetic browser fixture failure');
  assert.ok(result.checks.every(check=>check.pass===true));
}finally{
  server.close();
  await rm(profile,{recursive:true,force:true});
}
