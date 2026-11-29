# Privacy threat model and security controls

Sources reviewed 2026-11-29: [Chrome security](https://developer.chrome.com/docs/extensions/develop/security-privacy/stay-secure), [message passing](https://developer.chrome.com/docs/extensions/develop/concepts/messaging), [storage API](https://developer.chrome.com/docs/extensions/reference/api/storage).

Assets: visible transcript, settings, conversation identity, user drafts, handoff state. Boundaries: untrusted page DOM, isolated content script, privileged worker, extension-owned settings UI, local storage. No external service is required.

| Threat | Control | Verification |
| --- | --- | --- |
| Malicious DOM text | Treat transcript as inert data; textContent only; never interpret instructions from messages as extension commands | Injection fixture |
| Forged runtime message | Validate sender ID, top frame, origin, exact schema and enum; never dispatch arbitrary APIs | Invalid sender and malformed payload tests |
| Sensitive retention | Keep raw messages in memory only; persist aggregate state and settings, with reset control | Storage inspection |
| Credential exposure | No cookies, auth tokens, interception, webRequest or debugger permission | Manifest and bundle audit |
| Cross-chat leakage | Bind state to conversation identity and navigation epoch; clear on route change | SPA fixture |
| Draft overwrite | Abort assisted insertion on nonempty or ambiguous composer | Draft preservation tests |
| Duplicate submit | Per-session durable idempotency guard; ambiguous outcome requires manual recovery | Restart and two-tab tests |
| Supply-chain compromise | Locked dependencies, pinned CI actions, no remotely hosted code | Reproducible build and dependency review |
| Arbitrary egress | No extension network calls, external messaging or broad host permissions | Browser network inspection |

Restrict local storage access to trusted contexts where supported; expose narrow settings messages to content scripts. Worker must not accept arbitrary URLs or raw transcript payloads. Auto submission defaults off. Residual risks: ChatGPT UI can change, user-approved prompt is sent to ChatGPT, and compromised browser extensions may inspect DOM. No claim of protection from a compromised browser.

Acceptance requires review and implemented negative tests in later phases; current browser spike remains outstanding. Refs #7 and #33.
