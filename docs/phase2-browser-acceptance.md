# Phase 2 browser acceptance

Use a disposable Brave or Chrome profile and synthetic conversations only. Run npm ci --ignore-scripts --no-audit --no-fund, npm run lint, npm run typecheck, npm test, then npm run build. Load dist as an unpacked extension. Open chatgpt.com and select the extension's isolated execution context in DevTools.

Evaluate globalThis.__sessionMonitorObservation?.() to inspect aggregate state only. Never share conversation text, IDs, credentials or screenshots of private chats. Record browser version, tested commit SHA, expected versus observed aggregate behavior, and pass/fail for each scenario.

Scenarios: initial route, new chat, navigation between conversations, back/forward, streaming, edit/regenerate, draft text and attachments, unsupported content, and reload. Unknown state is acceptable where positive evidence cannot establish a claim. Never submit automatically. Verify no extension network requests or persistent transcript storage. This checklist is a procedure, not completed acceptance evidence.
