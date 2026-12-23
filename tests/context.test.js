const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8').replaceAll('\r\n', '\n');

/** What an AI loads costs tokens each time. These limits stop the files from growing back. */
const LIMITS = {
  'AGENTS.md': 2200, // loaded in every conversation
  '.agents/skills/qa-red-team/SKILL.md': 6500, // loaded for a campaign
  '.claude/agents/qa-red-team.md': 2200, // loaded by each subagent
};

for (const [file, limit] of Object.entries(LIMITS)) {
  test(`${file} stays under ${limit} characters`, () => {
    assert.ok(read(file).length <= limit, `${read(file).length} characters`);
  });
}

test('every tool receives the same instructions', () => {
  assert.equal(read('.claude/skills/qa-red-team/SKILL.md'), read('.agents/skills/qa-red-team/SKILL.md'));
  const body = (text) => text.split('---\n').slice(2).join('---\n').trim();
  const agent = body(read('.claude/agents/qa-red-team.md'));
  assert.equal(body(read('.agents/agents/qa-red-team.md')), agent);
  assert.ok(read('.codex/agents/qa-red-team.toml').includes(agent));
});
