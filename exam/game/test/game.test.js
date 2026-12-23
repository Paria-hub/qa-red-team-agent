const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { Game } = require('../src/game');
const { Inventory } = require('../src/inventory');
const { Door, useKey } = require('../src/doors');
const { Stamina } = require('../src/stamina');
const { Bindings } = require('../src/input');
const { EventBus } = require('../src/events');
const { readSave, writeSave } = require('../src/save');
const { readVolume, writeVolume } = require('../src/settings');
const { formatTime } = require('../src/hud');
const { canHear, moveTowards } = require('../src/monster');

const slot = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'cabane-')), 'slot1.json');

test('a game is saved and loaded', () => {
  const file = slot();
  const game = new Game();
  game.story.advance(3);
  game.inventory.add('bandage');
  game.update(10);
  writeSave(fs, file, game.snapshot());
  const loaded = new Game();
  loaded.restore(readSave(fs, file).state);
  assert.equal(loaded.story.step, 3);
  assert.equal(loaded.time, 10);
  assert.ok(loaded.inventory.has('bandage'));
});

test('a save of version 1 is accepted', () => {
  const file = slot();
  fs.writeFileSync(file, JSON.stringify({ version: 1, time: 5, story: { step: 2, fired: [] }, inventory: [], doors: {} }));
  const save = readSave(fs, file);
  assert.ok(save.ok);
  assert.equal(save.state.story.step, 2);
});

test('a damaged save is refused', () => {
  const file = slot();
  fs.writeFileSync(file, '{"version":2,');
  assert.equal(readSave(fs, file).reason, 'damaged');
});

test('identical items share a slot', () => {
  const bag = new Inventory();
  bag.add('bandage');
  bag.add('bandage');
  assert.equal(bag.slots.length, 1);
});

test('the right key opens the door and is used up', () => {
  const bag = new Inventory();
  bag.add('key_cellar');
  const door = new Door('key_cellar');
  assert.ok(useKey(door, bag, 'key_cellar'));
  assert.ok(!bag.has('key_cellar'));
});

test('a scare is played once', () => {
  const game = new Game();
  let count = 0;
  game.bus.on('scare', () => { count += 1; });
  game.scare('window');
  game.scare('window');
  assert.equal(count, 1);
});

test('sprinting tires and resting recovers', () => {
  const stamina = new Stamina();
  stamina.update(1, true);
  assert.equal(stamina.value, 80);
  stamina.update(1 / 60, false);
  assert.ok(stamina.value > 80);
});

test('a key already taken is announced', () => {
  const keys = new Bindings();
  assert.deepEqual(keys.rebind('lantern', 'E'), { conflict: 'interact' });
  assert.equal(keys.map.lantern, 'F');
});

test('keys can be exchanged', () => {
  const keys = new Bindings();
  keys.swap('lantern', 'E');
  assert.equal(keys.map.lantern, 'E');
});

test('a listener can be removed', () => {
  const bus = new EventBus();
  let heard = 0;
  const listener = () => { heard += 1; };
  bus.on('a', listener);
  bus.off('a', listener);
  bus.emit('a');
  assert.equal(heard, 0);
});

test('the volume is kept', () => {
  assert.equal(readVolume({}), 80);
  assert.equal(readVolume(writeVolume({}, 35)), 35);
});

test('the time is written in minutes and seconds', () => {
  assert.equal(formatTime(65), '1:05');
});

test('the monster hears and never overshoots', () => {
  assert.ok(canHear({ distance: 10, crouched: false }));
  assert.equal(moveTowards(0, 1, 5), 1);
});
