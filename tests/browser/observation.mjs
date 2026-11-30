import { extractMessages } from '../../dist/extraction.js';
import { ComposerObserver } from '../../dist/composer-observer.js';
import { DomObserver } from '../../dist/observer.js';
const root=document.querySelector('#fixture');
const output=document.querySelector('#results');
const checks=[];
function check(name, condition){
 checks.push({name,pass:Boolean(condition)});
}
function message(id,role){
 const node=document.createElement('div');
 node.dataset.messageId=id;
 node.dataset.messageAuthorRole=role;
 root.append(node);
 return node;
}
try {
 const first=message('synthetic-a','user');
 const p=document.createElement('p');p.textContent='paragraph one';first.append(p);
 const pre=document.createElement('pre');pre.textContent='  code\n';first.append(pre);
 const hidden=document.createElement('span');hidden.style.display='none';hidden.textContent='excluded';first.append(hidden);
 const second=message('synthetic-b','assistant');second.textContent='stream';
 check('structural text and hidden content',extractMessages(root).messages[0]?.text==='paragraph one\n  code\n');
 check('hidden content marks partial coverage',extractMessages(root).coverage==='partial');
 second.textContent='stream completed';
 check('stream replaces previous revision',extractMessages(root).messages[1]?.text==='stream completed');
 const duplicate=message('synthetic-b','assistant');duplicate.textContent='ambiguous';
 check('duplicate identities excluded',extractMessages(root).messages.length===1);
 duplicate.remove();
 const form=document.createElement('form');root.append(form);
 const input=document.createElement('textarea');input.id='prompt-textarea';form.append(input);
 const composer=new ComposerObserver(document);
 check('missing idle evidence stays unknown',composer.snapshot().generation==='unknown');
 input.value=' ';
 check('whitespace draft protected',composer.snapshot().draft==='nonempty');
 input.value='';
 const attachment=document.createElement('span');attachment.dataset.fixtureAttachment='true';form.append(attachment);
 check('attachment draft protected',composer.snapshot().draft==='nonempty');
 const stop=document.createElement('button');stop.dataset.testid='stop-button';stop.textContent='Stop';form.append(stop);
 check('unique stop control detected',composer.snapshot().generation==='generating');
 const extra=stop.cloneNode(true);form.append(extra);
 check('ambiguous stop controls unknown',composer.snapshot().generation==='unknown');
 extra.remove();
 const observer=new DomObserver(document,window);
 let callbacks=0;
 const unsubscribe=observer.subscribe(()=>callbacks++);
 input.dispatchEvent(new Event('input',{bubbles:true}));
 await new Promise(resolve=>setTimeout(resolve,350));
 check('subscription receives composer event',callbacks>0);
 unsubscribe();
 const before=callbacks;
 input.dispatchEvent(new Event('input',{bubbles:true}));
 await new Promise(resolve=>setTimeout(resolve,350));
 check('subscription cleanup',callbacks===before);
} catch(error) {
 checks.push({name:'fixture execution',pass:false,error:String(error)});
}
const result={passed:checks.filter(c=>c.pass).length,total:checks.length,checks};
output.textContent=JSON.stringify(result,null,2);
document.title=result.passed===result.total?'PASS synthetic observation':'FAIL synthetic observation';
