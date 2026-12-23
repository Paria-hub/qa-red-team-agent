#!/usr/bin/env node
// Copies the agent into a project:  node install.js "C:\path\to\project"
// Never replaces a file that is already there: it lists what to merge by hand.
const fs = require('node:fs');
const path = require('node:path');

/** Everything the agent needs in a project. The rest of this repository stays here. */
const AGENT = [
  'QA',
  'AGENTS.md',
  'CLAUDE.md',
  'GEMINI.md',
  '.github/copilot-instructions.md',
  '.claude/agents/qa-red-team.md',
  '.claude/settings.json',
  '.claude/skills/qa-red-team/SKILL.md',
  '.codex/agents/qa-red-team.toml',
  '.codex/hooks.json',
  '.agents/agents/qa-red-team.md',
  '.agents/skills/qa-red-team/SKILL.md',
  '.agents/hooks.json',
];

function filesOf(item) {
  const full = path.join(__dirname, item);
  if (fs.statSync(full).isFile()) return [item];
  return fs.readdirSync(full).flatMap((name) => filesOf(path.posix.join(item, name)));
}

function install(project) {
  const copied = [];
  const kept = [];
  for (const file of AGENT.flatMap(filesOf)) {
    const from = path.join(__dirname, file);
    const to = path.join(project, file);
    if (fs.existsSync(to)) {
      const same = (a, b) => fs.readFileSync(a, 'utf8').replaceAll('\r\n', '\n') === fs.readFileSync(b, 'utf8').replaceAll('\r\n', '\n');
      if (!same(from, to)) kept.push(file);
      continue;
    }
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
    copied.push(file);
  }
  return { copied, kept };
}

if (require.main === module) {
  const target = process.argv[2] && path.resolve(process.argv[2]);
  if (!target || !fs.existsSync(target) || !fs.statSync(target).isDirectory() || target === __dirname) {
    console.error('Usage: node install.js <existing project folder>');
    process.exit(1);
  }
  const { copied, kept } = install(target);
  console.log(`${copied.length} file(s) added to ${target}`);
  if (kept.length) console.log(`Already there and left untouched, merge them by hand:\n${kept.map((f) => `  - ${f}`).join('\n')}`);
  console.log('Next: open the project in your AI tool and send "Lance la QA" or "Run QA".');
}

module.exports = { install };
