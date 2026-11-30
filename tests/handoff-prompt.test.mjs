import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_HANDOFF_PROMPT, validateHandoffPrompt } from '../dist/handoff-prompt.js';
test('default prompt requests Markdown and XML without guaranteeing skill invocation',()=>{
 assert.match(DEFAULT_HANDOFF_PROMPT,/Markdown/);
 assert.match(DEFAULT_HANDOFF_PROMPT,/XML/);
 assert.match(DEFAULT_HANDOFF_PROMPT,/if available/);
 assert.equal(validateHandoffPrompt(DEFAULT_HANDOFF_PROMPT),DEFAULT_HANDOFF_PROMPT);
});
test('rejects malformed values and preserves explicit custom text',()=>{
 for(const v of [null,{},' ','a'.repeat(8193),'a\0b']) assert.equal(validateHandoffPrompt(v),null);
 assert.equal(validateHandoffPrompt(' Custom prompt '),' Custom prompt ');
});
