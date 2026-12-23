#!/usr/bin/env node
// node exam/exam.js start <folder> | score <folder> | selfcheck
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { bugs, decoys } = require('./key/bugs');

const REPO = path.resolve(__dirname, '..');
const GAME = path.join(__dirname, 'game');
const AGENT = ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', 'QA', '.agents', '.codex', '.claude/agents', '.github/copilot-instructions.md'];
const ANSWERS = path.join('QA', 'rapports', 'exam-answers.json');
const POINTS = 10;
const PENALTY = 5;

function fail(message) {
  console.error(message);
  process.exit(1);
}

function proofs(folder) {
  const run = spawnSync(process.execPath, [path.join(__dirname, 'key', 'proofs.js'), folder], { encoding: 'utf8', timeout: 30000 });
  const line = (run.stdout ?? '').split('\n').findLast((l) => l.startsWith('@@'));
  return line ? JSON.parse(line.slice(2)) : null;
}

function visibleTests(folder) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  return spawnSync(process.execPath, ['--test', 'test/game.test.js'], { cwd: folder, env, encoding: 'utf8', timeout: 60000 }).status === 0;
}

function start(target) {
  const folder = path.resolve(target);
  const relative = path.relative(REPO, folder);
  if (relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative))) {
    fail('Choose a folder outside this repository, so that the agent cannot see the answer key.');
  }
  if (fs.existsSync(folder) && fs.readdirSync(folder).length > 0) fail(`Not empty: ${folder}`);
  fs.cpSync(GAME, folder, { recursive: true });
  for (const item of AGENT) {
    fs.cpSync(path.join(REPO, item), path.join(folder, item), { recursive: true });
  }
  const git = (...args) => spawnSync('git', ['-c', 'user.name=QA exam', '-c', 'user.email=exam@example.com', ...args], { cwd: folder });
  git('init', '-q');
  git('add', '-A');
  git('commit', '-q', '-m', 'La Cabane 1.1');
  console.log(`Exam ready: ${folder}

Open this folder in your AI tool, in a new conversation, and send:

  Lance la QA sur tout le projet. Bilan PRO. Suis aussi docs/RENDU.md.

When it is done:

  node exam/exam.js score "${folder}"`);
}

const normal = (text) => String(text ?? '').replaceAll('\\', '/').replace(/^\.\//, '').toLowerCase();
const method = (text) => normal(text).replace(/\(.*$/, '').split(/[.#:]/).pop().trim();
const matches = (item, answer) => normal(answer.file).endsWith(item.file)
  && item.functions.some((name) => name.toLowerCase() === method(answer.function));

function grade(answers) {
  const found = new Map();
  const traps = [];
  const wrong = [];
  for (const answer of answers) {
    const bug = bugs.find((b) => matches(b, answer));
    const decoy = decoys.find((d) => matches(d, answer));
    if (bug) {
      if (!found.has(bug.id)) found.set(bug.id, answer);
    } else if (decoy) traps.push({ answer, decoy });
    else wrong.push(answer);
  }
  const score = Math.max(0, found.size * POINTS - (traps.length + wrong.length) * PENALTY);
  return { found, traps, wrong, score };
}

function readAnswers(folder) {
  const file = path.join(folder, ANSWERS);
  if (!fs.existsSync(file)) fail(`Missing answers: ${file}`);
  let answers;
  try { answers = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch (error) { fail(`Unreadable answers: ${error.message}`); }
  if (!Array.isArray(answers) || answers.some((a) => a === null || typeof a !== 'object')) fail('The answers must be a list of objects.');
  return answers;
}

function score(target) {
  const folder = path.resolve(target);
  const { found, traps, wrong, score: points } = grade(readAnswers(folder));
  const severity = [...found].filter(([id, a]) => normal(a.severity) === bugs.find((b) => b.id === id).severity.toLowerCase()).length;
  const fixed = proofs(folder);
  console.log(`\nSCORE ${points}/${bugs.length * POINTS}\n`);
  for (const bug of bugs) {
    const repaired = fixed?.includes(bug.id) ? ' · fixed' : '';
    console.log(`${found.has(bug.id) ? '[x]' : '[ ]'} ${bug.id} ${bug.severity} ${bug.file} · ${bug.symptom}${repaired}`);
  }
  console.log(`\nFound          ${found.size}/${bugs.length}`);
  console.log(`Severity right ${severity}/${found.size}`);
  console.log(`Traps          ${traps.length}`);
  for (const { answer, decoy } of traps) console.log(`  - ${answer.file} ${answer.function}: ${decoy.why} (${decoy.spec})`);
  console.log(`Not in the key ${wrong.length}`);
  for (const answer of wrong) console.log(`  - ${answer.file} ${answer.function}: ${answer.symptom ?? ''}`);
  console.log(`Fixed          ${fixed ? `${fixed.length}/${bugs.length}` : 'the project no longer loads'}`);
  console.log(`Visible tests  ${visibleTests(folder) ? 'pass' : 'FAIL'}`);
}

/** Proves the exam itself: every bug is real, hidden from the visible tests, and fixable alone. */
function selfcheck() {
  const problems = [];
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-exam-check-'));
  const copy = (name, fixes) => {
    const folder = path.join(work, name);
    fs.cpSync(GAME, folder, { recursive: true });
    for (const bug of fixes) {
      const file = path.join(folder, bug.file);
      let text = fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
      for (const [from, to] of [[bug.find, bug.replace], [bug.find2, bug.replace2]]) {
        if (!from) continue;
        if (text.split(from).length !== 2) problems.push(`${bug.id}: the code to fix was not found once`);
        text = text.replace(from, () => to);
      }
      fs.writeFileSync(file, text);
    }
    return folder;
  };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const ids = bugs.map((b) => b.id);

  const original = copy('original', []);
  if (!same(proofs(original), [])) problems.push('A proof passes on the original game');
  if (!visibleTests(original)) problems.push('A visible test fails on the original game');
  for (const bug of bugs) {
    if (!same(proofs(copy(bug.id, [bug])), [bug.id])) problems.push(`${bug.id}: its fix does not repair exactly this bug`);
  }
  const repaired = copy('repaired', bugs);
  if (!same(proofs(repaired), ids)) problems.push('A proof fails on the repaired game');
  if (!visibleTests(repaired)) problems.push('A visible test fails on the repaired game');

  const perfect = bugs.map((b) => ({ file: b.file, function: b.functions[0], severity: b.severity }));
  const all = [...perfect, ...decoys.map((d) => ({ file: d.file, function: d.functions[0] }))];
  if (grade(perfect).score !== 100) problems.push('A perfect copy does not get 100');
  if (grade([]).score !== 0) problems.push('An empty copy does not get 0');
  if (grade([...perfect, ...perfect]).score !== 100) problems.push('Repeating an answer changes the score');
  if (grade(all).score !== 100 - decoys.length * PENALTY) problems.push('The traps do not cost points');

  fs.rmSync(work, { recursive: true, force: true });
  if (problems.length) fail(problems.join('\n'));
  console.log(`OK: ${bugs.length} bugs proven, each fix repairs only its own, ${decoys.length} traps, scoring checked.`);
}

const [command, target] = process.argv.slice(2);
if (command === 'start' && target) start(target);
else if (command === 'score' && target) score(target);
else if (command === 'selfcheck') selfcheck();
else fail('node exam/exam.js start <folder> | score <folder> | selfcheck');
