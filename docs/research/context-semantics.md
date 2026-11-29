# Context semantics and budget evidence

Sources reviewed 2026-11-28:
- [OpenAI token guide](https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens)
- [ChatGPT release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes)

The release notes documented a historical manually selected Thinking configuration of 128k input and 128k output, totaling 256k. This is not evidence of a current GPT-6.2 budget. API model limits are not interchangeable with ChatGPT product limits.

Define observed tokens as the tokenization of extracted visible messages only. Hidden instructions, tools, attachments, reasoning and context compaction remain unknown. An estimated pressure score uses a user-configured budget minus reserve; it is not actual server usage. Unknown budget means no percentage; incomplete coverage prevents automatic submission. Keep raw count separate from pressure and allow values above 100 percent.

Registry entries require model, plan, mode, input budget, source URL and verification date. Default unknown until verified; user overrides visibly marked. Remaining: current model-by-plan verification and acceptance review.
