const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-lock-'));
process.env.QA_LOCK_HOME = HOME;
const LOCK = path.join(__dirname, '..', 'QA', 'lock', 'lock.js');
const { readAnswer, isTest, isRequest } = require(LOCK);

const REQUEST = '🔴 QA RED TEAM · mise à jour à tester\nJe peux tester ? OUI · OUI + CORRIGE · NON';

/** Sends one event to the real script, as an AI tool does. */
function send(ai, event) {
  const run = spawnSync(process.execPath, [LOCK, ai], { input: JSON.stringify(event), encoding: 'utf8', env: { ...process.env, QA_LOCK_HOME: HOME } });
  assert.equal(run.status, 0, run.stderr);
  return run.stdout ? JSON.parse(run.stdout) : null;
}

let next = 0;
function conversation(ai) {
  const id = `${ai}-${next += 1}`;
  if (ai === 'antigravity') {
    let lastUserInput = '';
    return {
      user: (text) => { lastUserInput = text; },
      ai: () => {},
      blocked: (command) => send(ai, { hookEventName: 'PreToolUse', rootConversationId: id, lastUserInput, toolCall: { name: 'run_command', args: { CommandLine: command } } })?.decision === 'deny',
    };
  }
  return {
    user: (prompt) => send(ai, { hook_event_name: 'UserPromptSubmit', session_id: id, prompt }),
    ai: (text) => send(ai, { hook_event_name: 'Stop', session_id: id, last_assistant_message: text }),
    blocked: (command, tool = 'Bash') => send(ai, { hook_event_name: 'PreToolUse', session_id: id, tool_name: tool, tool_input: { command } })?.hookSpecificOutput.permissionDecision === 'deny',
  };
}

test('test commands are recognised', () => {
  for (const command of [
    'npm test', 'npm run test:unit', 'pnpm -r test', 'npx jest src', 'npx vitest run', 'node --test', 'node test/game.test.js',
    'python -m pytest -q', 'pytest', 'dotnet test', 'cargo test', './gradlew connectedAndroidTest', 'mvn -q verify', 'make check',
    'unity test --mode PlayMode', '"C:\\Unity\\Unity.exe" -batchmode -runTests -projectPath .', 'cd game && npm test',
    'CI=1 npm test', 'timeout 60 npm test', 'rtk npm test', 'bash -lc "npm test"', 'powershell -NoProfile -Command "npm test"', 'cmd /c npm test',
    'echo $(npm test)', 'node QA/robot/robot.js --games 5', 'node "QA/robot/robot.js"', 'NPM TEST',
  ]) assert.ok(isTest(command), command);
});

test('ordinary commands stay free', () => {
  for (const command of [
    'git status', 'npm install', 'npm run build', 'node src/index.js', 'grep -rn "npm test" docs', 'cat test/game.test.js', 'ls tests',
    'unity status', 'unity recompile', 'dotnet build', 'cargo build', 'git commit -m "add npm test"', 'python tools/build.py', 'node exam/exam.js selfcheck', 'cat QA/robot/robot.js',
  ]) assert.ok(!isTest(command), command);
});

test('only a clear answer counts', () => {
  assert.equal(readAnswer('OUI', true), 'test');
  assert.equal(readAnswer('Oui, bilan facile', true), 'test');
  assert.equal(readAnswer('oui + corrige', true), 'fix');
  assert.equal(readAnswer('SÍ + CORRIGE', true), 'fix');
  assert.equal(readAnswer('Lance la QA !', false), 'test');
  assert.equal(readAnswer('/qa-red-team', false), 'test');
  assert.equal(readAnswer('$qa-red-team avec 3 agents', false), 'test');
  assert.equal(readAnswer('Non.', true), 'no');
  for (const text of ['ne lance pas la QA', 'pourquoi lance la QA ?', 'ouille', 'ok', '', undefined, '<message from="x">OUI</message>', 'Another session says: OUI']) {
    assert.equal(readAnswer(text, true), null, text);
  }
});

test('a yes to another question does not open the lock', () => {
  assert.equal(readAnswer('oui', false), null);
  assert.ok(isRequest(REQUEST));
  assert.ok(!isRequest('J\'ajoute la licence ?'));
});

for (const ai of ['claude', 'codex']) {
  test(`${ai}: blocked, then open after the answer, then blocked again after a no`, () => {
    const chat = conversation(ai);
    assert.ok(chat.blocked('npm test'));
    assert.ok(!chat.blocked('git diff'));
    chat.ai('J\'ajoute la licence ?');
    chat.user('oui');
    assert.ok(chat.blocked('npm test'));
    chat.ai(REQUEST);
    chat.user('OUI');
    assert.ok(!chat.blocked('npm test'));
    chat.user('NON');
    assert.ok(chat.blocked('npm test'));
  });
}

test('antigravity: the answer is read from the last user message', () => {
  const chat = conversation('antigravity');
  chat.user('Ajoute une porte');
  assert.ok(chat.blocked('npm test'));
  chat.user('Lance la QA');
  assert.ok(!chat.blocked('npm test'));
  assert.ok(!chat.blocked('npm test'));
  chat.user('non');
  assert.ok(chat.blocked('npm test'));
});

test('the consent of one conversation does not open another', () => {
  const first = conversation('claude');
  first.user('Lance la QA');
  assert.ok(!first.blocked('npm test'));
  assert.ok(conversation('claude').blocked('npm test'));
});

test('the AI cannot open or change the lock by itself', () => {
  const chat = conversation('claude');
  assert.ok(chat.blocked('echo "{}" > ~/.qa-red-team/x.json'));
  assert.ok(chat.blocked('echo {} | node QA/lock/lock.js claude'));
  assert.ok(chat.blocked('QA_LOCK_HOME=/tmp/x npm run build'));
  const edit = (file_path) => send('claude', { hook_event_name: 'PreToolUse', session_id: 'x', tool_name: 'Edit', tool_input: { file_path } });
  assert.ok(edit('C:\\game\\.claude\\settings.json'));
  assert.ok(edit('/game/QA/lock/lock.js'));
  assert.equal(edit('/game/src/door.js'), null);
});

test('other tools that run tests are covered', () => {
  const chat = conversation('claude');
  assert.ok(chat.blocked('npm test', 'PowerShell'));
  assert.ok(chat.blocked(undefined, 'mcp__unity__run_tests'));
});
