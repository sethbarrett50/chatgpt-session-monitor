# ADR 0004: Model-independent estimation

Status: proposed. Refs #3, #18, #20, #21.

## Decision
Separate observation, encoding strategy, budget metadata and pressure calculation. New or unrecognized model labels must not disable observable token counts. Model labels are opaque strings, not a closed enum. Never infer budgets from model names, marketing generations, API context windows or historical limits.

Use a versioned local data registry keyed by model, plan and mode with dated provenance, nullable verified input budget and optional encoding metadata. Preserve unknown values explicitly. User overrides are local, validated and labeled. New known models can be added through data-only updates; unknown models require no update for basic observation. Registry changes do not execute code or require remote requests.

Use an independently configured local encoding for unknown models and label counts as estimates under that encoding. Encoding changes invalidate cached counts; conversation observation remains independent. Unknown budget suppresses pressure percentage unless the user explicitly sets a local target. A local target is not a server limit. Unknown coverage or uncertain state prevents automatic submission.

## Acceptance tests
- Unrecognized and empty model labels preserve observation and estimated token counts.
- Unknown budget never becomes zero or a guessed percentage.
- Adding a registry entry requires no adapter or pressure algorithm changes.
- Changing encoding invalidates token caches.
- Invalid registry data and overrides fail closed.
- No network requests or remote executable code are needed for model discovery.

Real ChatGPT UI changes may still require adapter updates. This decision does not guarantee selector stability or exact model tokenization.
