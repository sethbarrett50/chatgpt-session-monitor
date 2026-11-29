# Tokenizer research results

Observed 2026-11-29, [CI job 141483786362](https://github.com/sethbarrett50/chatgpt-session-monitor/commit/bc0741aa1fd2897b711aeeb2af0d3a92c8582801/checks) (job logs retrieved by ID; use commit check-runs to resolve exact run URL). Source head bc0741aa1fd2897b711aeeb2af0d3a92c8582801, Node v22.23.5, Linux x64. Synthetic repetitive corpus, o200k_base, ten warm repetitions.

| Actual bytes | Tokens | First ms | Median ms | Max ms | Sampled RSS bytes |
| --- | --- | --- | --- | --- | --- |
| 1044 | 360 | 4.065 | 0.119 | 0.164 | 116633600 |
| 32770 | 11300 | 7.272 | 1.804 | 2.745 | 131969024 |
| 262160 | 90400 | 12.618 | 12.511 | 22.054 | 150155264 |
| 1048582 | 361580 | 48.101 | 48.225 | 60.869 | 175910912 |

Import latency 104.762 ms. Entry module 2466 bytes, gzip 867 bytes; these are not bundled tokenizer sizes. Exact ID parity passed in the same job. Repeated-input performance is not representative of all conversation text. RSS is sampled process memory, not peak or incremental memory.

Recommendation: cache per-message counts, debounce streaming, move expensive work off the UI thread where practical. Browser measurements, diverse large inputs, dependency lockfiles and full bundle measurements remain pending. Refs #6.

## Complete browser bundle results

[CI run 46325173185, job 141542178807](https://github.com/sethbarrett50/chatgpt-session-monitor/actions/runs/46325173185/job/141542178807), source head 93a905245d29c28d9e00512d859f774d2ed9dd39, observed 2026-11-29. Exact ID parity passed before bundle measurements.

| Encoding | Minified bytes | Gzip bytes | Input modules |
| --- | --- | --- | --- |
| o200k_base | 2757760 | 1085905 | 19 |
| cl100k_base | 988723 | 440315 | 19 |

Both builds have no unresolved imports. Prefer a single configured encoding per tokenizer instance and avoid eagerly initializing both vocabularies. These are isolated tokenizer bundles, not the final extension package. No live browser execution was measured. The encoding choice is not evidence of the actual ChatGPT model tokenizer.
