import type { ConversationSnapshot, ObservedMessage } from './contracts.js';
function record(v: unknown): Record<string, unknown> | null {
 return typeof v==='object' && v!==null && !Array.isArray(v) ? v as Record<string,unknown> : null;
}
function oneOf<T extends string>(v: unknown, choices: readonly T[]): v is T {
 return typeof v==='string' && choices.some(x=>x===v);
}
function nullableString(v: unknown): v is string | null { return v===null || typeof v==='string'; }
export function parseSnapshot(value: unknown): ConversationSnapshot | null {
 const v=record(value);
 if(!v || !nullableString(v.conversationId) || !nullableString(v.modelLabel) ||
 typeof v.epoch!=='number' || !Number.isSafeInteger(v.epoch) || v.epoch<0 ||
 !oneOf(v.coverage,['unknown','partial','complete'] as const) ||
 !oneOf(v.generation,['idle','generating','unknown'] as const) ||
 !oneOf(v.draft,['empty','nonempty','unknown'] as const) || !Array.isArray(v.messages)) return null;
 const messages: ObservedMessage[]=[];
 const ids=new Set<string>();
 for(const item of v.messages as unknown[]){
  const m=record(item);
  if(!m || typeof m.id!=='string' || !m.id || ids.has(m.id) || typeof m.text!=='string' ||
  !oneOf(m.role,['user','assistant','tool','unknown'] as const) || !Array.isArray(m.unsupported) ||
  !Array.from(m.unsupported).every((x:unknown)=>typeof x==='string')) return null;
  ids.add(m.id);
  messages.push({id:m.id,role:m.role,text:m.text,unsupported:[...m.unsupported] as string[]});
 }
 return {conversationId:v.conversationId,epoch:v.epoch,modelLabel:v.modelLabel,coverage:v.coverage,generation:v.generation,draft:v.draft,messages};
}
