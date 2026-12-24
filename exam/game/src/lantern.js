const FULL = 100;
const DRAIN = 1;

class Lantern {
  constructor({ on, battery } = { on: false, battery: FULL }) {
    this.on = on;
    this.battery = battery;
  }

  toggle() {
    this.on = !this.on && this.battery > 0;
  }

  update(dt) {
    if (!this.on) return;
    this.battery = Math.max(0, this.battery - DRAIN * dt);
    if (this.battery === 0) this.on = false;
  }
}

module.exports = { Lantern };
