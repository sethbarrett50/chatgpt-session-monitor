# Tokenizer evaluation protocol

Sources reviewed 2026-11-29: [gpt-tokenizer](https://www.npmjs.com/package/gpt-tokenizer), [upstream benchmark methodology](https://github.com/niieani/gpt-tokenizer/blob/main/benchmark/README.md), [OpenAI reference cookbook](https://developers.openai.com/cookbook/examples/how_to_count_tokens_with_tiktoken).

Candidate: pure-JS gpt-tokenizer, explicit o200k_base and cl100k_base imports. Compare js-tiktoken as alternate; Python tiktoken is reference only. Published maintainer benchmarks are not independent results and neither encoding is assumed to match GPT-6.2.

## Experiment
Pin packages and runtime versions; record lockfile and encoding. Compare exact token IDs (not only counts) for empty text, whitespace, Python and TypeScript, shell output, XML, Markdown, Chinese, Arabic, emoji, combining marks, CRLF, literal special-token strings and large synthetic logs. Reject or flag malformed surrogate inputs consistently. Use ordinary-text encoding policy. Generate reference fixtures from Python tiktoken; include provenance.

Measure cold initialization, warm count p50/p95, peak memory, gzip and unpacked bundle size; benchmark 1KiB, 32KiB, 256KiB and 1MiB synthetic inputs. Run in Node and actual Brave/Chrome; separate initialization from counting. Proposed gates: exact parity on valid corpus for same encoding, no remote fetch, UI responsiveness via incremental counting. Document measured numbers before setting performance budgets.

Status: protocol only; no independent benchmark executed. Issue #6 stays open.
