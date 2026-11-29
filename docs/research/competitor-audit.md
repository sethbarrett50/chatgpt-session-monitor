# Competitor preliminary audit

Reviewed public project descriptions on 2026-11-28; source-level pinned commit audit still required.

| Project | Reported approach | Risk |
| --- | --- | --- |
| [Context Window Meter](https://github.com/joostmbakker/context-window-meter) | BPE and conversation payload | Payload compatibility; MIT advertised |
| [Token Counter](https://github.com/DrGenAI/Token-Counter) | Bundled tokenizer, exports, internal endpoints | Endpoint churn explicitly documented |
| [ChatGPT Context Meter](https://github.com/katemptiness/chatgpt-context-meter) | MV3 content script, bundled o200k | DOM coverage |
| [ChatGPT Token Counter](https://github.com/brkunver/chatgpt-token-counter) | Loaded message text | Incomplete history |
| [Conversation Token Counter](https://github.com/evigalar6/chatgpt_convo_token_counter) | Backend JSON using session token | Authentication and unsupported API dependency |

Recommendation: DOM-first, local tokenizer, no credential access; distinguish handoff pressure from actual context. Do not reuse code until license files and commit IDs have been audited. Remaining: inspect manifests, source and licenses at pinned revisions.
