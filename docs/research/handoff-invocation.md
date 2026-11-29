# Skill invocation feasibility protocol

Source reviewed 2026-11-29: [Skills in ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt). Installed relevant skills can be selected automatically. This does not establish an extension-facing invocation API or guaranteed execution.

Default editable prompt: Invoke my session handoff skill. Generate a downloadable Markdown handoff ticket and print the XML continuation prompt in chat. If the skill is unavailable, report that explicitly and do not claim invocation.

Manual copy is baseline; assisted insertion requires an empty composer and user confirmation. Automatic submission is a separate opt-in feature, disabled on ambiguous generation status, unknown conversation identity, existing draft or uncertain coverage. Never use undocumented network endpoints or fabricate a slash command.

## Acceptance experiment
Use disposable synthetic chats and a user-installed handoff skill. Record browser version, ChatGPT mode and skill version. Test direct natural-language request, copy/paste, assisted insertion, generation in progress, existing draft, skill unavailable, route switch, regenerate, cancellation, and timeout. Record visible evidence of actual skill selection separately from output shape. Verify Markdown artifact and XML response; an output resembling a handoff is not proof of skill execution. No auto retry after uncertain submission.

Status: documented feasibility only. Live invocation has not been tested; #8 remains open.
