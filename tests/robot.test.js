const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { campaign, play, replayer, leadsTo, encode, decode } = require('../QA/robot/robot');
const { copyGame } = require('../exam/exam');
const { bugs } = require('../exam/key/bugs');
const { create } = require('../exam/key/robot');

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'qa-robot-'));
const cabane = (name, fixes) => create(copyGame(path.join(temp(), name), fixes));
const ROBOT = path.join(__dirname, '..', 'QA', 'robot', 'robot.js');

test('it finds real bugs by playing, each with a way to see it again', async () => {
  const adapter = cabane('broken', []);
  const { found } = await campaign(adapter, { games: 120, seconds: 300 });
  assert.ok(found.length >= 8, `${found.length} found`);
  for (const { problem, seed, inputs } of found) {
    assert.ok(inputs.length <= 70, `${problem}: ${inputs.length} inputs`);
    assert.ok(await leadsTo(adapter, seed, inputs, problem), problem);
  }
});

test('it reports nothing on the repaired game, and can finish it', async () => {
  const { found, finished, places } = await campaign(cabane('repaired', bugs), { games: 80, seconds: 300 });
  assert.deepEqual(found.map((f) => f.problem), []);
  assert.ok(Object.keys(finished).length > 0, 'no game was finished');
  assert.ok(places.some((place) => place.startsWith('cellar')));
});

test('the same seed plays the same game', async () => {
  const run = async () => (await campaign(cabane('same', []), { games: 8, seconds: 300 })).found;
  assert.deepEqual(await run(), await run());
});

test('a replay code gives back the same inputs', () => {
  const inputs = [[0, 1], [12, 4], [35, 0], [36, 2]];
  assert.deepEqual(decode(encode(7, inputs)), { seed: 7, inputs });
});

/** A very small game: the third press on A does something wrong. */
const tiny = (wrong) => ({
  name: 'tiny', inputs: ['A', 'B'], start: () => ({ a: 0, problems: [] }),
  press(world, key) { if (key === 'A' && (world.a += 1) === 3) wrong(world); },
  problems: (world) => world.problems,
});

test('a crash is found and cut down to the inputs that matter', async () => {
  const { found } = await campaign(tiny(() => { throw new Error('boom'); }), { games: 4 });
  assert.equal(found[0].problem, 'Crash : boom');
  assert.deepEqual(found[0].inputs.map(([key]) => key), [0, 0, 0]);
});

test('a problem that does not come back is marked as a suspicion', async () => {
  let once = true;
  const { found } = await campaign(tiny((world) => { if (once) { once = false; world.problems.push('rare'); } }), { games: 1 });
  assert.equal(found[0].again, false);
});

test('a frozen game is reported instead of freezing the robot', () => {
  const file = path.join(temp(), 'adapter.js');
  fs.writeFileSync(file, `module.exports = { name: 'frozen', inputs: ['A'], start: () => ({ n: 0 }), problems: () => [],
    press(world) { if ((world.n += 1) === 3) for (;;); } };`);
  const run = spawnSync(process.execPath, [ROBOT, '--adapter', file, '--games', '1'], { encoding: 'utf8', timeout: 30000, env: { ...process.env, QA_ROBOT_FREEZE: '300' } });
  assert.equal(run.status, 1, run.stderr);
  assert.match(run.stdout, /figé/);
  assert.match(run.stdout, /après « .*(?:A|Attendre)(?: ×\d+)? »/);
});

test('a broken adapter is not taken for a bug of the game', () => {
  const file = path.join(temp(), 'adapter.js');
  fs.writeFileSync(file, 'module.exports = { name: "x", inputs: ["A"], start() { throw new Error("no game"); } };');
  assert.equal(spawnSync(process.execPath, [ROBOT, '--adapter', file], { encoding: 'utf8', timeout: 30000 }).status, 2);
});

test('one input list always gives one result', async () => {
  const adapter = cabane('replay', []);
  assert.equal((await play(adapter, 1, replayer([[11, 0]]))).problem, 'Deux actions partagent la même touche');
});
