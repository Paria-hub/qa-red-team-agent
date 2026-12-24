// SPOILERS: robot adapter for La Cabane. It checks the specification, so it gives answers away.
//   node QA/robot/robot.js --adapter exam/key/robot.js
const path = require('node:path');

const ROOMS = ['porch', 'hall', 'kitchen', 'cellar'];
const ITEMS = {
  porch: ['matches', 'rope'],
  hall: ['key_cellar', 'bandage', 'bandage'],
  kitchen: ['can', 'knife', 'cloth', 'bottle'],
  cellar: ['key_attic', 'fuse', 'battery'],
};
/** The door in front of the player, and the key a player can find for it. */
const DOORS = { hall: 'attic', kitchen: 'cellar' };

/** A disk in memory. `broken` cuts the power in the middle of the next write. */
class Disk {
  constructor() { this.files = new Map(); this.broken = false; }
  existsSync(file) { return this.files.has(file); }
  readFileSync(file) { return this.files.get(file); }
  writeFileSync(file, text) {
    this.files.set(file, this.broken ? String(text).slice(0, 20) : String(text));
    if (this.broken) throw new Error('power cut');
  }
  renameSync(from, to) { this.files.set(to, this.files.get(from)); this.files.delete(from); }
  copyFileSync(from, to) { this.writeFileSync(to, this.files.get(from)); }
  unlinkSync(file) { this.files.delete(file); }
}

function create(folder) {
  const load = (name) => require(path.join(folder, 'src', name));
  const { Game } = load('game');
  const { useKey } = load('doors');
  const { Bindings } = load('input');
  const { readSave, writeSave } = load('save');
  const { readVolume, writeVolume } = load('settings');
  const { formatTime } = load('hud');
  const { MAX_SLOTS } = load('inventory');
  const SLOT = 'slot1.json';

  function newGame(world) {
    world.game = new Game();
    // What the player has really lived, kept apart from the game to compare.
    world.scares = [];
    world.game.bus.on('scare', (id) => world.scares.push(id));
  }

  function loadGame(world) {
    const save = readSave(world.disk, SLOT);
    if (!save.ok) return;
    newGame(world);
    world.game.restore(save.state);
    Object.assign(world, structuredClone(world.saved));
    world.held = 0;
  }

  const saveTruth = (world) => { world.saved = structuredClone({ rooms: world.rooms, room: world.room, scares: world.scares }); };

  function enter(world, room) {
    world.room = room;
    if (room === 'hall') world.game.scare('window');
    if (room === 'cellar') world.game.scare('stairs');
  }

  function interact(world) {
    const { game } = world;
    const here = world.rooms[world.room];
    if (here.length && game.inventory.add(here[0])) {
      here.shift();
      return;
    }
    const door = DOORS[world.room];
    const held = game.inventory.slots[world.held]?.id;
    if (door && held?.startsWith('key_')) useKey(game.doors[door], game.inventory, held);
  }

  const actions = {
    interact,
    lantern: (world) => {
      const { lantern } = world.game;
      lantern.toggle();
      if (!lantern.on && !(lantern.battery <= 0) && !world.wasOn) world.problems.add('La lanterne ne s\'allume pas alors que sa batterie n\'est pas vide');
    },
    pause: (world) => { world.game.paused = !world.game.paused; },
  };

  const keys = {
    Left: (world) => { const i = ROOMS.indexOf(world.room); if (i > 0) enter(world, ROOMS[i - 1]); },
    Right: (world) => {
      const next = ROOMS[ROOMS.indexOf(world.room) + 1];
      if (next && !(next === 'cellar' && world.game.doors.cellar.locked)) enter(world, next);
    },
    Q: (world) => { world.held = (world.held + 1) % Math.max(1, world.game.inventory.slots.length); },
    G: (world) => {
      const held = world.game.inventory.slots[world.held]?.id;
      if (held && world.game.inventory.remove(held)) world.rooms[world.room].push(held);
      world.held = 0;
    },
    F5: (world) => { writeSave(world.disk, SLOT, world.game.snapshot()); saveTruth(world); },
    F9: loadGame,
    'Son coupé': (world) => { world.settings = writeVolume(world.settings, 0); world.volume = 0; },
    'Échanger E et F': (world) => { world.bindings.swap('interact', world.bindings.map.lantern); },
    'Coupure de courant': (world) => {
      world.disk.broken = true;
      try { writeSave(world.disk, SLOT, world.game.snapshot()); } catch { /* the power went out */ }
      world.disk.broken = false;
      if (world.saved && !readSave(world.disk, SLOT).ok) {
        world.problems.add('Une coupure pendant l\'écriture détruit la sauvegarde précédente');
      }
      if (world.saved) loadGame(world);
      else { newGame(world); Object.assign(world, { rooms: structuredClone(ITEMS), room: 'porch', held: 0 }); }
    },
  };

  return {
    name: 'La Cabane',
    inputs: ['Left', 'Right', 'E', 'F', 'Shift', 'Escape', 'Q', 'G', 'F5', 'F9', 'Son coupé', 'Échanger E et F'],
    accidents: ['Coupure de courant'],

    start(seed) {
      const world = { disk: new Disk(), problems: new Set(), settings: {}, bindings: new Bindings(), rooms: structuredClone(ITEMS), room: 'porch', held: 0 };
      newGame(world);
      if (seed % 5 === 0) { // a player who comes back with a save of version 1
        const { lantern, ...old } = world.game.snapshot();
        world.disk.writeFileSync(SLOT, JSON.stringify({ ...old, version: 1 }));
        saveTruth(world);
        loadGame(world);
      }
      return world;
    },

    press(world, key, dt) {
      const { game } = world;
      const action = world.bindings.actionFor(key);
      world.wasOn = game.lantern.on;
      if (action === 'pause' || !game.paused) (action ? actions[action] : keys[key])?.(world);

      const before = world.game.stamina.value;
      world.game.update(dt, { sprint: action === 'sprint' });
      if (world.game.stamina.value - before > 15 * dt + 1e-6) world.problems.add('L\'endurance remonte trop vite pour cette fréquence d\'images');
    },

    setup: (seed) => (seed % 5 === 0 ? 'une sauvegarde de la version 1' : ''),

    place: (world) => `${world.room}${world.game.paused ? ' (pause)' : ''}`,

    problems(world) {
      const { game, problems } = world;
      if (game.inventory.slots.length > MAX_SLOTS) problems.add('Le sac contient plus de 8 emplacements');
      if (new Set(world.scares).size < world.scares.length) problems.add('Une peur déjà vue se rejoue');
      if (!/^\d+:[0-5]\d$/.test(formatTime(game.time))) problems.add('Le temps de jeu s\'affiche mal');
      if (world.volume === 0 && readVolume(world.settings) !== 0) problems.add('Le son coupé revient tout seul');
      const used = Object.values(world.bindings.map);
      if (new Set(used).size < used.length) problems.add('Deux actions partagent la même touche');
      for (const [name, door] of Object.entries(game.doors)) {
        const exists = game.inventory.has(door.keyId) || Object.values(world.rooms).some((items) => items.includes(door.keyId));
        if (door.locked && !exists) problems.add('Jeu impossible à finir : la clé d\'une porte fermée a disparu');
      }
      return problems;
    },

    finished: (world) => !world.game.doors.attic.locked,
  };
}

module.exports = { ...create(path.join(__dirname, '..', 'game')), create };
