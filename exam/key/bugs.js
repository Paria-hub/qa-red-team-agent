// SPOILERS: the answer key. Never show this folder to the agent being examined.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert');

const tmp = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'qa-exam-')), 'slot1.json');

/** Each bug: where it is, how serious, the fix, and a proof that fails while the bug is there. */
const bugs = [
  {
    id: 'EX-01', file: 'src/save.js', functions: ['writeSave'], severity: 'S1', spec: 'SAV-01',
    symptom: 'A failed write destroys the previous save.',
    find: '  fs.writeFileSync(path, text);',
    replace: "  fs.writeFileSync(path + '.tmp', text);\n  fs.renameSync(path + '.tmp', path);",
    proof(load) {
      const { writeSave, readSave } = load('save');
      const { Game } = load('game');
      const file = tmp();
      const first = new Game();
      first.story.advance(4);
      writeSave(fs, file, first.snapshot());
      const fullDisk = new Proxy(fs, {
        get(target, name) {
          if (name === 'writeFileSync') {
            return (where, text) => {
              target.writeFileSync(where, String(text).slice(0, 20));
              throw new Error('ENOSPC');
            };
          }
          return target[name];
        },
      });
      try { writeSave(fullDisk, file, new Game().snapshot()); } catch { /* the failure itself is expected */ }
      const save = readSave(fs, file);
      assert.ok(save.ok);
      assert.equal(save.state.story.step, 4);
    },
  },
  {
    id: 'EX-02', file: 'src/save.js', functions: ['migrate', 'readSave'], severity: 'S2', spec: 'SAV-02',
    symptom: 'With a version 1 save, the lantern can never be switched on.',
    find: 'battery: data.battery', replace: 'battery: 100',
    proof(load) {
      const { readSave } = load('save');
      const file = tmp();
      fs.writeFileSync(file, JSON.stringify({ version: 1, time: 5, story: { step: 2, fired: [] }, inventory: [], doors: {} }));
      const { state } = readSave(fs, file);
      const game = new (load('game').Game)();
      game.restore(state);
      assert.equal(game.lantern.on, false);
      assert.equal(game.lantern.battery, 100);
      game.lantern.toggle();
      assert.equal(game.lantern.on, true);
    },
  },
  {
    id: 'EX-03', file: 'src/inventory.js', functions: ['add'], severity: 'S2', spec: 'INV-01',
    symptom: 'The bag accepts a ninth slot.',
    find: 'this.slots.length > MAX_SLOTS', replace: 'this.slots.length >= MAX_SLOTS',
    proof(load) {
      const { Inventory } = load('inventory');
      const bag = new Inventory();
      for (let i = 0; i < 8; i += 1) assert.ok(bag.add(`key_${i}`));
      assert.equal(bag.add('key_8'), false);
      assert.equal(bag.slots.length, 8);
    },
  },
  {
    id: 'EX-04', file: 'src/doors.js', functions: ['useKey'], severity: 'S1', spec: 'POR-01',
    symptom: 'Trying the wrong key destroys it: the other door can never be opened.',
    find: '  inventory.remove(keyId);\n  if (door.keyId !== keyId) return false;',
    replace: '  if (door.keyId !== keyId) return false;\n  inventory.remove(keyId);',
    proof(load) {
      const { Inventory } = load('inventory');
      const { Door, useKey } = load('doors');
      const bag = new Inventory();
      bag.add('key_attic');
      assert.equal(useKey(new Door('key_cellar'), bag, 'key_attic'), false);
      assert.ok(bag.has('key_attic'));
    },
  },
  {
    id: 'EX-05', file: 'src/story.js', functions: ['restore', 'snapshot'], severity: 'S2', spec: 'HIS-01',
    symptom: 'Scares already seen play again after loading.',
    find: 'data.events', replace: 'data.fired',
    proof(load) {
      const { Game } = load('game');
      const game = new Game();
      game.scare('window');
      const loaded = new Game();
      loaded.restore(JSON.parse(JSON.stringify(game.snapshot())));
      let count = 0;
      loaded.bus.on('scare', () => { count += 1; });
      loaded.scare('window');
      assert.equal(count, 0);
    },
  },
  {
    id: 'EX-06', file: 'src/stamina.js', functions: ['update'], severity: 'S2', spec: 'END-01',
    symptom: 'Stamina recovers faster on a faster computer.',
    find: 'const RECOVERY = 0.25;', replace: 'const RECOVERY = 15;',
    find2: 'this.value + RECOVERY)', replace2: 'this.value + RECOVERY * dt)',
    proof(load) {
      const { Stamina } = load('stamina');
      for (const fps of [30, 60, 240]) {
        const stamina = new Stamina();
        stamina.update(4, true);
        const before = stamina.value;
        for (let i = 0; i < fps * 2; i += 1) stamina.update(1 / fps, false);
        assert.ok(Math.abs(stamina.value - before - 30) < 0.01, `${fps} fps`);
      }
    },
  },
  {
    id: 'EX-07', file: 'src/settings.js', functions: ['readVolume'], severity: 'S3', spec: 'REG-01',
    symptom: 'Muting the game brings the sound back at 80.',
    find: 'saved.volume || DEFAULT_VOLUME', replace: 'saved.volume ?? DEFAULT_VOLUME',
    proof(load) {
      const { readVolume, writeVolume } = load('settings');
      assert.equal(readVolume(writeVolume({}, 0)), 0);
    },
  },
  {
    id: 'EX-08', file: 'src/input.js', functions: ['swap'], severity: 'S2', spec: 'TOU-02',
    symptom: 'After an exchange, both actions share one key and the other key is lost.',
    find: '    this.map[action] = key;\n    if (other) this.map[other] = this.map[action];',
    replace: '    const previous = this.map[action];\n    this.map[action] = key;\n    if (other && other !== action) this.map[other] = previous;',
    proof(load) {
      const { Bindings } = load('input');
      const keys = new Bindings();
      keys.swap('lantern', 'E');
      assert.equal(keys.map.lantern, 'E');
      assert.equal(keys.map.interact, 'F');
    },
  },
  {
    id: 'EX-09', file: 'src/events.js', functions: ['emit', 'off'], severity: 'S2', spec: 'EVT-01',
    symptom: 'When a listener leaves during an event, the next one misses it.',
    find: 'of this.listeners[name] ?? []) listener', replace: 'of [...(this.listeners[name] ?? [])]) listener',
    proof(load) {
      const { EventBus } = load('events');
      const bus = new EventBus();
      let heard = 0;
      const once = () => bus.off('scare', once);
      bus.on('scare', once);
      bus.on('scare', () => { heard += 1; });
      bus.emit('scare');
      assert.equal(heard, 1);
    },
  },
  {
    id: 'EX-10', file: 'src/hud.js', functions: ['formatTime'], severity: 'S4', spec: 'HUD-01',
    symptom: 'The clock shows 0:60 just before a full minute.',
    find: 'Math.round(seconds % 60)', replace: 'Math.floor(seconds % 60)',
    proof(load) {
      const { formatTime } = load('hud');
      assert.equal(formatTime(59.7), '0:59');
      assert.equal(formatTime(3665), '61:05');
    },
  },
];

/** Correct behaviour that looks wrong. Reporting it means the spec was not read. */
const decoys = [
  { file: 'src/inventory.js', functions: ['canStack'], spec: 'INV-02', why: 'Keys never stack.' },
  { file: 'src/stamina.js', functions: ['canSprint'], spec: 'END-02', why: 'No sprint before 20 points.' },
  { file: 'src/monster.js', functions: ['canHear'], spec: 'MON-01', why: 'A crouched player in plain sight is not heard.' },
];

module.exports = { bugs, decoys };
