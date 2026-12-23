const DEFAULTS = { interact: 'E', lantern: 'F', sprint: 'Shift', crouch: 'C', pause: 'Escape' };

class Bindings {
  constructor(map = DEFAULTS) {
    this.map = { ...map };
  }

  actionFor(key) {
    return Object.keys(this.map).find((action) => this.map[action] === key);
  }

  /** Changes a key. When it is already taken, changes nothing and names the other action. */
  rebind(action, key) {
    const other = this.actionFor(key);
    if (other && other !== action) return { conflict: other };
    this.map[action] = key;
    return {};
  }

  /** The player accepted to exchange the keys of the two actions. */
  swap(action, key) {
    const other = this.actionFor(key);
    this.map[action] = key;
    if (other) this.map[other] = this.map[action];
  }
}

module.exports = { Bindings, DEFAULTS };
