class EventBus {
  constructor() {
    this.listeners = {};
  }

  on(name, listener) {
    (this.listeners[name] ??= []).push(listener);
  }

  off(name, listener) {
    const list = this.listeners[name] ?? [];
    const index = list.indexOf(listener);
    if (index >= 0) list.splice(index, 1);
  }

  emit(name, payload) {
    for (const listener of this.listeners[name] ?? []) listener(payload);
  }
}

module.exports = { EventBus };
