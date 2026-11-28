const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { createWorkspace, globToRe } = require('../electron/workspace.cjs');

test('paths cannot escape the workspace', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-'));
  const w = createWorkspace(dir);
  assert.equal(w.inside('a/b.txt'), path.join(fs.realpathSync(dir) === dir ? dir : dir, 'a/b.txt'));
  assert.throws(() => w.inside('../etc/passwd'), /outside/);
  assert.throws(() => w.inside('/etc/passwd'), /outside/);
  assert.throws(() => w.inside('a/../../x'), /outside/);
});
test('glob include patterns', () => {
  assert.ok(globToRe('*.ts').test('src/a.ts'));
  assert.ok(!globToRe('*.ts').test('src/a.tsx'));
  assert.ok(globToRe('src/**').test('src/deep/a.js'));
  assert.ok(!globToRe('src/**').test('web/a.js'));
  assert.ok(globToRe('web').test('web/theme.css'));
});
test('search and file listing', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-'));
  fs.mkdirSync(path.join(dir, 'src')); fs.mkdirSync(path.join(dir, 'node_modules'));
  fs.writeFileSync(path.join(dir, 'src/a.ts'), 'const Alpha = 1;\nalpha();\n');
  fs.writeFileSync(path.join(dir, 'node_modules/x.js'), 'alpha');
  const w = createWorkspace(dir);
  assert.deepEqual((await w.files()).sort(), ['src/a.ts']);
  const r = await w.search('alpha');
  assert.equal(r.total, 2);
  assert.equal((await w.search('alpha', { caseSensitive: true })).total, 1);
  assert.equal((await w.search('Al.ha', { regex: true, caseSensitive: true })).results[0].matches[0].col, 7);
  await assert.rejects(w.search('(', { regex: true }), /Invalid regular expression/);
});

test('loose workspace: only the opened files are listed, searched and can be added to', async () => {
  const os = require('os'); const fs = require('fs'); const path = require('path');
  const { createWorkspace } = require('../electron/workspace.cjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-loose-'));
  fs.writeFileSync(path.join(dir, 'notes.md'), 'hello world');
  fs.writeFileSync(path.join(dir, 'other.md'), 'hello there');
  fs.mkdirSync(path.join(dir, 'sub')); fs.writeFileSync(path.join(dir, 'sub', 'x.md'), 'hello');
  const w = createWorkspace(fs.realpathSync(dir), { only: ['notes.md'] });
  assert.deepStrictEqual((await w.list('')).map((e) => e.name), ['notes.md']);
  assert.deepStrictEqual(await w.files(), ['notes.md']);
  assert.deepStrictEqual((await w.search('hello')).results.map((r) => r.file), ['notes.md']);
  assert.strictEqual(await w.gitStatus(), null);
  assert.ok(w.owns(path.join(w.root, 'notes.md')));
  assert.ok(!w.owns(path.join(w.root, 'other.md')));
  w.addLoose('other.md');
  assert.deepStrictEqual((await w.list('')).map((e) => e.name), ['notes.md', 'other.md']);
  await w.create('new.md'); // New File in a loose window shows it too
  await w.rename('other.md', 'renamed.md');
  assert.deepStrictEqual(w.loose.sort(), ['new.md', 'notes.md', 'renamed.md']);
  // a normal workspace owns everything inside it
  const all = createWorkspace(fs.realpathSync(dir));
  assert.ok(all.owns(path.join(all.root, 'sub', 'x.md')));
  assert.ok(!all.owns(path.join(os.tmpdir(), 'elsewhere.md')));
  assert.strictEqual(all.loose, null);
  fs.rmSync(dir, { recursive: true, force: true });
});
