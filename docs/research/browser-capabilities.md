# Browser capability research and test protocol

[Chrome content scripts](https://developer.chrome.com/docs/extensions/reference/manifest/content-scripts) use isolated execution environments; [worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle/) requires restart-safe state. [Worker basics](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/basics) prohibit remote executable code in MV3.

Proposed baseline: static content script limited to chatgpt.com, storage permission only, top frame only, no remote code, no cookie or webRequest permissions. Reconcile SPA navigation through URL and DOM observation. Do not rely on persistent service-worker timers.

Acceptance protocol on clean Debian Brave and Chrome profiles: record browser version and OS, load unpacked fixture, verify injection on target only, navigate between two synthetic chats, reload, suspend worker, compare settings after wake, repeat Brave Shields default and strict, verify no extension-origin network traffic. Record expected and actual results separately. Actual browser tests have not been run; issue remains open.
