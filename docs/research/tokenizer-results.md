# Tokenizer research results

Observed 2026-11-29, [CI job 141483786362](https://github.com/sethbarrett50/chatgpt-session-monitor/actions/runs/46302109687) (job logs retrieved by ID; use commit check-runs to resolve exact run URL). Source head bc0741aa1fd2897b711aeeb2af0d3a92c8582801, Node v22.23.5, Linux x64. Synthetic repetitive corpus, o200k_base, ten warm repetitions.

| Actual bytes | Tokens | First ms | Median ms | Max ms | Sampled RSS bytes |
| --- | --- | --- | --- | --- | --- |
| 1044 | 360 | 4.065 | 0.119 | 0.164 | 116633600 |
| 32770 | 11300 | 7.272 | 1.804 | 2.745 | 131969024 |
| 262160 | 90400 | 12.618 | 12.511 | 22.054 | 150155264 |
| 1048582 | 361580 | 48.101 | 48.225 | 60.869 | 175910912 |

Import latency 104.762 ms. Entry module 2466 bytes, gzip 867 bytes; these are not bundled tokenizer sizes. Exact ID parity passed in the same job. Repeated-input performance is not representative of all conversation text. RSS is sampled process memory, not peak or incremental memory.

Recommendation: cache per-message counts, debounce streaming, move expensive work off the UI thread where practical. Browser measurements, diverse large inputs, dependency lockfiles and full bundle measurements remain pending. Refs #6.
