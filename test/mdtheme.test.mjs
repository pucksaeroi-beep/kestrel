import test from 'node:test';
import assert from 'node:assert/strict';
import { previewDark, nextPreviewTheme } from '../src/lib/mdtheme.js';

test('mdTheme: auto follows the editor, light/dark are fixed', () => {
  assert.equal(previewDark('auto', true), true);
  assert.equal(previewDark(undefined, false), false);
  assert.equal(previewDark('light', true), false);
  assert.equal(previewDark('dark', false), true);
});
test('mdTheme: the button flips the look, and the editor look is stored as auto', () => {
  assert.equal(nextPreviewTheme('auto', true), 'light');
  assert.equal(nextPreviewTheme('light', true), 'auto');
  assert.equal(nextPreviewTheme('auto', false), 'dark');
  assert.equal(nextPreviewTheme('dark', false), 'auto');
});
