import { runBrowser } from './browser-process.mjs';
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
const timeout=Number(process.env.BROWSER_TIMEOUT_MS || 60000);
try{
  assert.ok(Number.isSafeInteger(timeout)&&timeout>=1000&&timeout<=180000,'Invalid browser timeout');
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const address=server.address();
  assert.ok(address&&typeof address==='object');
  const version=(await runBrowser(browser,['--version'],timeout)).trim();
  const html=await runBrowser(browser,['--headless=new','--disable-background-networking','--disable-extensions','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--user-data-dir='+profile,'--virtual-time-budget=5000','--dump-dom','http://127.0.0.1:'+address.port+'/tests/browser/observation.html'],timeout);
  const match=/<pre id="results">([\s\S]*?)<\/pre>/.exec(html);
  assert.ok(match,'Missing fixture result');
  const result=JSON.parse(match[1].replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&'));
  assert.ok(Number.isInteger(result.total)&&result.total===29,'Incomplete fixture');
  console.log(JSON.stringify({browser:version,...result},null,2));
  assert.equal(result.passed,result.total,'Synthetic browser fixture failure');
  assert.equal(result.checks.length,result.total);
  assert.ok(result.checks.every(check=>check.pass===true));
}finally{
  server.close();
  await rm(profile,{recursive:true,force:true});
}
