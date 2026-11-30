import { spawn } from 'node:child_process';

// Linux process group isolates the disposable test browser from normal sessions.
export function runBrowser(binary,args,timeout=60000){
  return new Promise((resolve,reject)=>{
    const child=spawn(binary,args,{detached:true,stdio:['ignore','pipe','pipe']});
    let stdout='',stderr='',failure=null;
    const killGroup=()=>{
      if(!child.pid)return;
      try{process.kill(-child.pid,'SIGKILL');}
      catch(error){if(error.code!=='ESRCH')return error;}
    };
    const stop=reason=>{
      if(failure)return;
      failure=reason;
      const error=killGroup();
      if(error)failure=Error(reason.message+'; cleanup: '+error.message);
    };
    const timer=setTimeout(()=>stop(Error('Browser timeout after '+timeout+'ms: '+stderr)),timeout);
    child.stdout.on('data',chunk=>{
      if(failure)return;
      stdout+=chunk;
      if(stdout.length>4_000_000)stop(Error('Browser output limit exceeded'));
    });
    child.stderr.on('data',chunk=>{stderr=(stderr+chunk).slice(-4000);});
    child.once('error',error=>{clearTimeout(timer);killGroup();reject(error);});
    child.once('exit',()=>{killGroup();});
    child.once('close',(code,signal)=>{
      clearTimeout(timer);
      const cleanup=killGroup();
      if(failure||cleanup)reject(failure||cleanup);
      else if(code!==0)reject(Error('Browser exited '+(code??signal)+' '+stderr));
      else resolve(stdout);
    });
  });
}
