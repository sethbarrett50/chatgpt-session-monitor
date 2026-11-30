import { performance } from 'node:perf_hooks';
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const start = performance.now();
const { encode } = await import('gpt-tokenizer/encoding/o200k_base');
const importMs = performance.now() - start;
const sample = 'Synthetic log: status=200; value=42; 你好; const x = 1;\n';
const options = {allowedSpecial: new Set(), disallowedSpecial: new Set()};
const rows = [];
for (const kib of [1, 32, 256, 1024]) {
  const unitBytes = Buffer.byteLength(sample);
  const input = sample.repeat(Math.ceil(kib * 1024 / unitBytes));
  const warmStart = performance.now();
  const count = encode(input, options).length;
  const firstMs = performance.now() - warmStart;
  const times = [];
  for (let i = 0; i < 10; i++) {
    const t = performance.now();
    if (encode(input, options).length !== count) throw new Error('Unstable token count');
    times.push(performance.now() - t);
  }
  times.sort((a,b) => a-b);
  rows.push({kib, actualBytes: Buffer.byteLength(input), count, firstMs, medianMs: (times[4]+times[5])/2, maxMs: times[9], rssBytes: process.memoryUsage().rss});
}
const entry = readFileSync(require.resolve('gpt-tokenizer/encoding/o200k_base'));
console.log(JSON.stringify({node: process.version, platform: process.platform, arch: process.arch, importMs, entryBytes: entry.length, entryGzipBytes: gzipSync(entry).length, rows}, null, 2));
