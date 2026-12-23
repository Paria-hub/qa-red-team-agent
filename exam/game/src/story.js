class Story {
  constructor() {
    this.step = 0;
    this.fired = new Set();
  }

  /** True the first time only: a scare is never played twice. */
  trigger(id) {
    if (this.fired.has(id)) return false;
    this.fired.add(id);
    return true;
  }

  advance(step) {
    this.step = Math.max(this.step, step);
  }

  snapshot() {
    return { step: this.step, fired: [...this.fired] };
  }

  restore(data) {
    this.step = data.step;
    this.fired = new Set(data.events);
  }
}

module.exports = { Story };
