import test from 'node:test';
import assert from 'node:assert/strict';
import { suggestName } from '../src/lib/names.js';

test('suggestName: first heading becomes the file name', () => {
  assert.equal(suggestName('# Shopping list\n\n- milk\n', 'md', 'Untitled-1'), 'Shopping list.md');
  assert.equal(suggestName('\r\n\r\n## Notes: May/June\r\nbody', 'md'), 'Notes May June.md');
});
test('suggestName: empty or symbol-only text falls back', () => {
  assert.equal(suggestName('', 'md', 'Untitled-2'), 'Untitled-2.md');
  assert.equal(suggestName('   \n\n', 'txt', 'Untitled-3'), 'Untitled-3.txt');
  assert.equal(suggestName('...', 'txt', 'Untitled-4'), 'Untitled-4.txt');
});
test('suggestName: long first lines are cut to 40 characters', () => {
  const n = suggestName('a'.repeat(100), 'js');
  assert.equal(n, 'a'.repeat(40) + '.js');
});
