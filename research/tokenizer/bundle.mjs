import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
for (const encoding of ['o200k_base','cl100k_base']) {
  const result = await build({
    stdin: {contents: `export { encode } from 'gpt-tokenizer/encoding/${encoding}';`, resolveDir: process.cwd()},
    bundle: true, platform: 'browser', format: 'iife', globalName: 'ResearchTokenizer',
    minify: true, write: false, metafile: true, target: 'chrome120',
  });
  assert.equal(result.outputFiles.length, 1);
  assert.ok(Object.values(result.metafile.outputs).every(o => o.imports.length === 0), 'Unexpected external import');
  const bytes = result.outputFiles[0].contents;
  console.log(JSON.stringify({encoding, bytes: bytes.length, gzipBytes: gzipSync(bytes).length, modules: Object.keys(result.metafile.inputs).length}));
}
