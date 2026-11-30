import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
test('built manifest is scoped and its entry exists', async () => {
  const m = JSON.parse(await readFile('dist/manifest.json', 'utf8'));
  assert.equal(m.manifest_version, 3);
  assert.deepEqual(m.content_scripts, [{ matches: ['https://chatgpt.com/*'], js: ['content.js'], run_at: 'document_idle', all_frames: false }]);
  for (const key of ['permissions', 'host_permissions', 'optional_permissions', 'optional_host_permissions', 'externally_connectable', 'web_accessible_resources']) assert.equal(m[key], undefined);
  await access('dist/content.js');
});
