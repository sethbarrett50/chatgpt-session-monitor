# Tokenizer performance experiment

Refs #6. Run research/tokenizer/benchmark.mjs after installing the pinned research dependencies. It reports module import latency, first and repeated encoding latency, actual input bytes, token counts and sampled process RSS for four synthetic input sizes. The entry-module byte measurement is not a complete bundled extension size; browser measurements and an actual bundle-size check remain required.

Ten timed repetitions yield a median and maximum, not a robust tail percentile. Results are environment dependent and do not establish a release performance threshold. The experiment fails if repeated token counts differ. No private conversation data is used.
