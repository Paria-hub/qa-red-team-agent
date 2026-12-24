#!/usr/bin/env node
/**
 * Robot player: plays a game with its real inputs and keeps the shortest way to each problem.
 *
 *   node QA/robot/robot.js [--adapter QA/robot/adapter.js] [--games 200] [--steps 1500] [--seconds 40]
 *   node QA/robot/robot.js --replay "<code printed by the robot>"
 *
 * The adapter connects one game. Its functions are described in QA/robot/README.md.
 * Same seed and same profile = same game, input by input.
 */
const fs = require('node:fs');
const path = require('node:path');
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');

/** Frame times a player can meet, from 240 images per second to a one second freeze. */
const FRAMES = [1 / 240, 1 / 60, 1 / 30, 1 / 10, 1];
/** Called at every input. The command line uses it to see that the game is alive. */
let pulse = () => {};
const FREEZE = Number(process.env.QA_ROBOT_FREEZE) || 5000;
const WAIT = 'Attendre';
/** How many inputs may be played to shorten one path. */
const EFFORT = 600000;

/** Small seeded random generator (mulberry32). */
function dice(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Each profile returns the next [input, frame], both as positions in their list. */
const PROFILES = {
  /** Goes fast and hammers the same key. */
  presse(random, { keys }) {
    let last = 0;
    return () => {
      if (random() > 0.55) last = Math.floor(random() * keys);
      return [last, random() < 0.5 ? 0 : 1];
    };
  },
  /** Holds a direction, waits, comes back. */
  perdu(random, { keys }) {
    let key = 0;
    let hold = 0;
    return () => {
      if (hold <= 0) {
        key = Math.floor(random() * keys);
        hold = 1 + Math.floor(random() * 4);
      }
      hold -= 1;
      return [key, random() < 0.1 ? 4 : 2];
    };
  },
  /** Presses anything, on a slow computer, and has accidents. */
  maladroit(random, { keys, all }) {
    return () => [Math.floor(random() * (random() < 0.15 ? all : keys)), 1 + Math.floor(random() * 3)];
  },
  /** In each place, tries what it has tried least. */
  curieux(random, { keys }) {
    const tried = new Map();
    return (place) => {
      if (!tried.has(place)) tried.set(place, new Array(keys).fill(0));
      const counts = tried.get(place);
      const least = Math.min(...counts);
      const choices = counts.flatMap((count, key) => (count === least ? [key] : []));
      const key = choices[Math.floor(random() * choices.length)];
      counts[key] += 1;
      return [key, 1];
    };
  },
};

/** Waiting is always possible. The adapter receives null for it. */
const inputsOf = (adapter) => [...adapter.inputs, WAIT, ...(adapter.accidents ?? [])];

/**
 * Plays one game. `next(place)` gives the inputs, or null to stop.
 * Stops at the first problem that is not in `known`.
 */
async function play(adapter, seed, next, { known = new Set(), onInput } = {}) {
  const names = inputsOf(adapter);
  const inputs = [];
  const places = new Set();
  const world = await adapter.start(seed);
  let problem = null;
  let finished = false;
  try {
    for (;;) {
      const place = adapter.place ? await adapter.place(world) : '';
      places.add(place);
      const input = next(place);
      if (!input) break;
      inputs.push(input);
      onInput?.(input, inputs.length);
      pulse();
      try {
        await adapter.press(world, names[input[0]] === WAIT ? null : names[input[0]], FRAMES[input[1]]);
      } catch (error) {
        const crash = `Crash : ${error.message}`;
        if (!known.has(crash)) problem = crash;
        break;
      }
      problem = [...await adapter.problems(world)].find((p) => !known.has(p)) ?? null;
      if (problem) break;
      if (await adapter.finished?.(world)) {
        finished = true;
        break;
      }
    }
  } finally {
    await adapter.stop?.(world);
  }
  return { problem, inputs, places, finished };
}

function replayer(inputs) {
  let index = 0;
  return () => inputs[index++] ?? null;
}

/** True when these inputs still lead to this problem, whatever else happens on the way. */
async function leadsTo(adapter, seed, inputs, problem) {
  const everythingElse = { has: (other) => other !== problem };
  return (await play(adapter, seed, replayer(inputs), { known: everythingElse })).problem === problem;
}

/** Removes every input that is not needed (delta debugging), then turns the others into waiting when it changes nothing. */
async function shorten(adapter, seed, inputs, problem, end) {
  // Counted in inputs, not in seconds: a slow computer must find the same path as a fast one.
  // `end` only protects from a game that is really slow.
  let left = EFFORT;
  const goOn = () => left > 0 && Date.now() < end;
  const works = (candidate) => {
    left -= candidate.length + 1;
    return leadsTo(adapter, seed, candidate, problem);
  };
  const cut = async (list) => {
    let best = list;
    for (let size = Math.ceil(best.length / 2); size >= 1;) {
      let removed = false;
      for (let from = 0; from < best.length && goOn();) {
        const shorter = [...best.slice(0, from), ...best.slice(from + size)];
        if (await works(shorter)) {
          best = shorter;
          removed = true;
        } else from += size > 3 ? size : 1;
      }
      if (!goOn()) break;
      if (size > 1) size = Math.floor(size / 2);
      else if (!removed) break;
    }
    return best;
  };

  /** Cuts until nothing more goes away: removing one input can free another. */
  const cutAll = async (list) => {
    let best = list;
    for (let before = Infinity; best.length < before && goOn();) {
      before = best.length;
      best = await cut(best);
    }
    return best;
  };

  const wait = inputsOf(adapter).indexOf(WAIT);
  // A long game: perhaps only the time matters. Try waiting n seconds and m tenths.
  let start = inputs;
  for (let tenths = 0; inputs.length > 100 && start === inputs && tenths < 1200 && goOn(); tenths += 1) {
    const only = [...new Array(Math.floor(tenths / 10)).fill([wait, 4]), ...new Array(tenths % 10).fill([wait, 3])];
    if (only.length < inputs.length && await works(only)) start = only;
  }
  let best = await cutAll(start);
  for (let i = 0; i < best.length && goOn(); i += 1) {
    if (best[i][0] === wait) continue;
    const quieter = best.with(i, [wait, best[i][1]]);
    if (await works(quieter)) best = quieter;
  }
  best = await cutAll(best);
  return best;
}

const encode = (seed, inputs) => `${seed}:${inputs.map(([key, frame]) => `${key.toString(36)}${frame}`).join('.')}`;

function decode(code) {
  const [seed, rest = ''] = code.split(':');
  return { seed: Number(seed), inputs: rest.split('.').filter(Boolean).map((part) => [parseInt(part.slice(0, -1), 36), Number(part.slice(-1))]) };
}

function describe(adapter, inputs) {
  const names = inputsOf(adapter);
  const steps = [];
  for (const [key] of inputs) {
    const last = steps.at(-1);
    if (last?.name === names[key]) last.count += 1;
    else steps.push({ name: names[key], count: 1 });
  }
  return steps.map(({ name, count }) => (count > 1 ? `${name} ×${count}` : name));
}

/** Plays many games, one profile after the other. */
async function campaign(adapter, { games = 200, steps = 1500, seconds = 40, seed = 1, profiles = Object.keys(PROFILES), onGame, onInput } = {}) {
  const end = Date.now() + seconds * 1000;
  const known = new Set();
  const found = [];
  const places = new Set();
  const finished = {};
  let played = 0;
  for (; played < games && Date.now() < end; played += 1) {
    const profile = profiles[played % profiles.length];
    const gameSeed = seed + played;
    const choose = PROFILES[profile](dice(gameSeed), { keys: adapter.inputs.length + 1, all: inputsOf(adapter).length });
    onGame?.(gameSeed, profile);
    let left = steps;
    const game = await play(adapter, gameSeed, (place) => (left-- > 0 && Date.now() < end ? choose(place) : null), { known, onInput });
    game.places.forEach((place) => places.add(place));
    if (game.finished) finished[profile] = (finished[profile] ?? 0) + 1;
    if (!game.problem) continue;
    known.add(game.problem);
    const inputs = await shorten(adapter, gameSeed, game.inputs, game.problem, end);
    // A problem that does not come back is said, not hidden.
    const again = await leadsTo(adapter, gameSeed, inputs, game.problem);
    found.push({ problem: game.problem, profile, seed: gameSeed, inputs, again });
  }
  return { played, found, places: [...places], finished };
}

// ---------------------------------------------------------------- command line

const load = (file) => require(path.resolve(file));

/** A long code goes to a file, so that nobody has to read it. */
function keep(code) {
  if (code.length <= 200) return code;
  const file = path.join('Logs', 'QA', `robot-${code.split(':')[0]}-${code.length}.txt`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, code);
  return file;
}

function report(adapter, { played, found, places, finished }) {
  const ends = Object.entries(finished).map(([profile, count]) => `${profile} ${count}`).join(', ') || 'aucune';
  console.log(`\nROBOT · ${adapter.name} · ${played} parties · ${places.length} lieux vus · parties finies : ${ends}\n`);
  for (const { problem, profile, seed, inputs, again } of found) {
    console.log(`❌ ${problem}`);
    console.log(`   Joueur ${profile}, ${inputs.length} touche(s)${again ? '' : ' · NE SE REPRODUIT PAS, à traiter comme un soupçon'}`);
    const steps = describe(adapter, inputs);
    if (adapter.setup?.(seed)) console.log(`   Départ : ${adapter.setup(seed)}`);
    console.log(`   ${steps.slice(0, 25).join(' → ')}${steps.length > 25 ? ` … (${steps.length} étapes)` : ''}`);
    console.log(`   Rejouer : --replay "${keep(encode(seed, inputs))}"\n`);
  }
  console.log(found.length ? `${found.length} problème(s).` : 'Aucun problème trouvé. Ça ne prouve pas qu\'il n\'y en a pas.');
}

function options(args) {
  const values = {};
  for (let i = 0; i < args.length; i += 2) {
    const name = args[i].replace(/^--/, '');
    if (!['adapter', 'games', 'steps', 'seconds', 'seed', 'profile', 'replay'].includes(name) || args[i + 1] === undefined) throw new Error(`Option inconnue ou vide : ${args[i]}`);
    values[name] = ['adapter', 'profile', 'replay'].includes(name) ? args[i + 1] : Number(args[i + 1]);
  }
  if (values.profile && !PROFILES[values.profile]) throw new Error(`Profils : ${Object.keys(PROFILES).join(', ')}`);
  return values;
}

/** The game runs in a worker, so that a frozen game does not freeze the robot. */
async function main() {
  const chosen = options(process.argv.slice(2));
  const file = path.resolve(chosen.adapter ?? path.join(__dirname, 'adapter.js'));
  const adapter = load(file);
  const steps = chosen.steps ?? 1500;
  const shared = new Int32Array(new SharedArrayBuffer(4 * (3 + 2 * steps)));
  const worker = new Worker(__filename, { workerData: { file, chosen, shared } });

  let beat = -1;
  const watch = setInterval(() => {
    const now = Atomics.load(shared, 0);
    if (now === beat && now !== 0) {
      const count = shared[2];
      const inputs = Array.from({ length: count }, (_, i) => [shared[3 + 2 * i], shared[4 + 2 * i]]);
      console.log(`\n❌ Le jeu est figé depuis ${FREEZE / 1000} s après « ${describe(adapter, inputs).slice(-5).join(' → ')} »`);
      console.log(`   Rejouer : --replay "${keep(encode(shared[1], inputs))}"`);
      process.exit(1);
    }
    beat = now;
  }, FREEZE);

  worker.on('message', (result) => {
    clearInterval(watch);
    if ('replayed' in result) {
      console.log(result.replayed ? `❌ Reproduit : ${result.replayed}` : 'Pas de problème avec ces touches.');
      process.exitCode = result.replayed ? 1 : 0;
      return;
    }
    report(adapter, result);
    process.exitCode = result.found.length ? 1 : 0;
  });
  worker.on('error', (error) => {
    clearInterval(watch);
    console.error(`Le robot n'a pas pu jouer : ${error.stack}`);
    process.exitCode = 2;
  });
}

async function work() {
  const { file, chosen, shared } = workerData;
  const adapter = load(file);
  const onInput = ([key, frame], count) => {
    if (3 + 2 * count <= shared.length) {
      shared[1 + 2 * count] = key;
      shared[2 + 2 * count] = frame;
      shared[2] = count;
    }
  };
  pulse = () => Atomics.add(shared, 0, 1);
  if (chosen.replay) {
    const { seed, inputs } = decode(fs.existsSync(chosen.replay) ? fs.readFileSync(chosen.replay, 'utf8') : chosen.replay);
    shared[1] = seed;
    parentPort.postMessage({ replayed: (await play(adapter, seed, replayer(inputs), { onInput })).problem });
    return;
  }
  const profiles = chosen.profile ? [chosen.profile] : undefined;
  parentPort.postMessage(await campaign(adapter, { ...chosen, profiles, onInput, onGame: (seed) => { shared[1] = seed; shared[2] = 0; } }));
}

if (!isMainThread && workerData?.file) work();
else if (require.main === module) main().catch((error) => { console.error(error.message); process.exitCode = 2; });

module.exports = { campaign, play, replayer, leadsTo, encode, decode, PROFILES };
