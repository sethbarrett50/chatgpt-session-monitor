# ADR 0002: Chromium extension trust boundaries

Status: proposed; real-browser acceptance pending.

## Decision
Use Manifest V3 with a top-frame content script limited to chatgpt.com, isolated UI, local tokenizer and a restart-safe service worker. Treat page DOM and runtime message payloads as untrusted. Do not request cookies, debugger, webRequest or broad host permissions. Do not transmit raw transcript data or persist it by default.

Manual handoff is the baseline. Assisted insertion requires preserving drafts and explicit user intent. Automatic submission is a separately opted-in capability with fail-closed state checks and an idempotency mechanism; uncertain outcomes require manual recovery.

## Alternatives
Persistent background pages and remote tokenizer services are rejected. Browser UI integration is intentionally behind an adapter because ChatGPT markup is not a supported stable interface.

## Acceptance
Verify scoped injection, restart behavior, sender validation, no extension-origin network requests, and Brave Shields compatibility before release. Refs #4, #7, #8, #9.
