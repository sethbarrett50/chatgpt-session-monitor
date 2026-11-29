# Pinned competitor source and license audit

Observed 2026-11-29 through GitHub repository metadata, trees and source at fixed revisions. No upstream code is incorporated.

| Repository and revision | Source evidence | License and reuse |
| --- | --- | --- |
| [Context Window Meter](https://github.com/joostmbakker/context-window-meter/tree/a51b18431cb226ececd516e0443cf91d86d8d744) | manifest.json declares ChatGPT host permission and MAIN-world document-start script; content.js lines 287–302 query articles and message-role selectors; line 349 observes mutations | MIT LICENSE verified |
| [Token Counter](https://github.com/DrGenAI/Token-Counter/tree/6cb9e9a40f6ba227b7b8d025cfeca0a6a6311026) | manifest.json declares storage, two ChatGPT hosts and MAIN-world injection; src/content.js lines 689, 722 and 738 show DOM query, observer and undocumented conversation request | MIT LICENSE verified; separately licensed bundled tokenizer |
| [ChatGPT Context Meter](https://github.com/katemptiness/chatgpt-context-meter/tree/a661a2ad3417f799bc567b89e190216fc70eeb35) | manifest.json declares storage and bundled o200k script; content.js lines 88–89, 165–169, 235–237 and 549 show tokenizer, text selectors, message roles and observation | No license located in inspected tree; no reuse |
| [ChatGPT Token Counter](https://github.com/brkunver/chatgpt-token-counter/tree/fd597f59bc28079af6b19da0e4b65a94baac8bd4) | wxt.config.ts line 22 declares storage; entrypoints/content/index.tsx mounts a Shadow DOM UI; utils/poll-chat-messages.ts polls message-role nodes, excludes hidden/control elements and preserves block boundaries; utils/conversation-counter.ts caches counts by text while counting repeated turns; utils/token-counter.ts uses bundled gpt-tokenizer | No license located in inspected tree; no reuse |
| [Conversation Token Counter](https://github.com/evigalar6/chatgpt_convo_token_counter/tree/9a2b3d05f1e229ff0caa013584395283060075cc) | manifest.json declares storage, activeTab and ChatGPT hosts; content.js lines 188–214 and 253–263 show authenticated undocumented conversation retrieval; line 610 sends raw text to tokenizer worker | No license located in inspected tree; no reuse |

## Conclusions

DOM observation is practical for observable text, but selector stability and completeness remain uncertain. MAIN-world injection and private endpoints increase trust-boundary and compatibility risks. Prefer an isolated content script, local tokenizer and explicit unknown coverage. Avoid credential extraction, private endpoint retrieval and copying upstream implementation. MIT permits reuse subject to notice obligations, but any future reuse must also review bundled dependencies. No runtime security or maintenance guarantee is inferred from a source snapshot.

## Maintenance snapshot

| Project | Last push (UTC) | Archived | Open issues/PRs reported by API |
| --- | --- | --- | --- |
| Context Window Meter | 2026-07-20 | No | 1 |
| Token Counter | 2026-09-27 | No | 0 |
| ChatGPT Context Meter | 2026-05-13 | No | 0 |
| WXT ChatGPT Token Counter | 2026-09-09 | No | 2 |
| Conversation Token Counter | 2026-10-18 | No | 0 |

Observed 2026-11-29; last push and issue counts are descriptive, not evidence of active support or security. WXT's polling and text cache reinforce the need to preserve block boundaries and avoid recounting unchanged text, but our implementation will be original. All five source trees and relevant extraction paths are now inspected. No upstream code reused.
