const { Inventory } = require('./inventory');
const { Door } = require('./doors');
const { Story } = require('./story');
const { Stamina } = require('./stamina');
const { Lantern } = require('./lantern');
const { EventBus } = require('./events');

class Game {
  constructor() {
    this.time = 0;
    this.paused = false;
    this.bus = new EventBus();
    this.inventory = new Inventory();
    this.story = new Story();
    this.stamina = new Stamina();
    this.lantern = new Lantern();
    this.doors = { cellar: new Door('key_cellar'), attic: new Door('key_attic') };
  }

  update(dt, { sprint = false } = {}) {
    if (this.paused) return;
    this.time += dt;
    this.stamina.update(dt, sprint);
    this.lantern.update(dt);
  }

  scare(id) {
    if (this.story.trigger(id)) this.bus.emit('scare', id);
  }

  snapshot() {
    const doors = {};
    for (const [name, door] of Object.entries(this.doors)) doors[name] = door.locked;
    return {
      time: this.time,
      story: this.story.snapshot(),
      inventory: this.inventory.slots.map((s) => ({ ...s })),
      doors,
      lantern: { on: this.lantern.on, battery: this.lantern.battery },
    };
  }

  restore(state) {
    this.time = state.time;
    this.paused = false;
    this.story.restore(state.story);
    this.inventory = new Inventory(state.inventory);
    this.stamina = new Stamina();
    this.lantern = new Lantern(state.lantern);
    for (const [name, door] of Object.entries(this.doors)) door.locked = state.doors[name] ?? true;
  }
}

module.exports = { Game };
