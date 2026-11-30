import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultSettings, validateSettings, loadSettings } from '../dist/settings.js';
test('unknown schemas and invalid targets fail closed',()=>{
  for (const value of [null,{}, {...defaultSettings,schemaVersion:2}, {...defaultSettings,automaticHandoff:true}, {...defaultSettings,targetTokens:10,reserveTokens:10}]) {
    assert.equal(validateSettings(value),null); assert.deepEqual(loadSettings(value),defaultSettings);
  }
});
test('explicit valid settings retain opt-in without arbitrary fields',()=>{
  const value={...defaultSettings,targetTokens:100,reserveTokens:20,automaticHandoff:true};
  assert.deepEqual(validateSettings({...value,transcript:'discard'}),value);
});
