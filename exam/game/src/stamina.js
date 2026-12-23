const MAX = 100;
const DRAIN = 20;
const RECOVERY = 0.25;
const SECOND_WIND = 20;

class Stamina {
  constructor() {
    this.value = MAX;
    this.exhausted = false;
  }

  canSprint() {
    return !this.exhausted;
  }

  update(dt, sprinting) {
    if (sprinting && this.canSprint()) {
      this.value = Math.max(0, this.value - DRAIN * dt);
      if (this.value === 0) this.exhausted = true;
      return;
    }
    this.value = Math.min(MAX, this.value + RECOVERY);
    if (this.value >= SECOND_WIND) this.exhausted = false;
  }
}

module.exports = { Stamina };
