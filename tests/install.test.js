const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { install } = require('../install');

const REPO = path.join(__dirname, '..');
const project = () => fs.mkdtempSync(path.join(os.tmpdir(), 'qa-install-'));

test('the agent is installed without the rest of the repository', () => {
  const folder = project();
  install(folder);
  for (const file of ['AGENTS.md', 'QA/MANDAT_RED_TEAM.md', 'QA/lock/lock.js', '.codex/hooks.json', '.agents/hooks.json', '.claude/settings.json']) {
    assert.ok(fs.existsSync(path.join(folder, file)), file);
  }
  for (const file of ['exam', 'docs', 'tests', 'README.md', 'LICENSE', '.github/workflows']) {
    assert.ok(!fs.existsSync(path.join(folder, file)), file);
  }
});

test('a file that already exists is kept and reported', () => {
  const folder = project();
  fs.writeFileSync(path.join(folder, 'AGENTS.md'), 'mine');
  const { kept } = install(folder);
  assert.deepEqual(kept, ['AGENTS.md']);
  assert.equal(fs.readFileSync(path.join(folder, 'AGENTS.md'), 'utf8'), 'mine');
});

test('installing twice changes nothing', () => {
  const folder = project();
  install(folder);
  assert.deepEqual(install(folder), { copied: [], kept: [] });
});

test('every link between the documents works', () => {
  const pages = fs.readdirSync(REPO, { recursive: true }).map(String)
    .filter((file) => file.endsWith('.md') && !/^(?:\.git|node_modules)[\\/]/.test(file));
  assert.ok(pages.length > 15);
  for (const page of pages) {
    const text = fs.readFileSync(path.join(REPO, page), 'utf8');
    for (const [, link] of text.matchAll(/\]\(([^)#\s]+)[^)]*\)/g)) {
      if (/^https?:/.test(link)) continue;
      assert.ok(fs.existsSync(path.join(REPO, path.dirname(page), link)), `${page} -> ${link}`);
    }
  }
});
