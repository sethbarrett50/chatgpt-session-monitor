# Synthetic tokenizer parity experiment

Refs #6. Corpus includes multilingual text, code, XML, Unicode combining characters, CRLF and literal special-token markers. Generate reference JSON using Python tiktoken and compare exact token IDs using the JavaScript candidate. Use a disposable environment and record resolved dependency versions. Reference encoding initialization may download vocabulary data; this is a research operation, not extension runtime behavior.

Run from the repository root: install tiktoken in a disposable Python environment, run python research/tokenizer/reference.py > reference.json, install gpt-tokenizer in an isolated Node environment accessible to compare.mjs, and run node research/tokenizer/compare.mjs reference.json. Do not commit private data or generated environment directories.

Parity, package pinning, benchmark timings and actual browser results remain outstanding. The corpus is synthetic and no results are claimed yet.
