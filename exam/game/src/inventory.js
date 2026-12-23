const MAX_SLOTS = 8;
const MAX_STACK = 5;

function canStack(id) {
  return !id.startsWith('key_');
}

class Inventory {
  constructor(slots = []) {
    this.slots = slots.map((s) => ({ ...s }));
  }

  has(id) {
    return this.slots.some((s) => s.id === id);
  }

  /** Returns false when there is no room left. */
  add(id) {
    const stack = this.slots.find((s) => s.id === id && canStack(id) && s.count < MAX_STACK);
    if (stack) {
      stack.count += 1;
      return true;
    }
    if (this.slots.length > MAX_SLOTS) return false;
    this.slots.push({ id, count: 1 });
    return true;
  }

  remove(id) {
    const index = this.slots.findIndex((s) => s.id === id);
    if (index < 0) return false;
    this.slots[index].count -= 1;
    if (this.slots[index].count === 0) this.slots.splice(index, 1);
    return true;
  }
}

module.exports = { Inventory, canStack, MAX_SLOTS, MAX_STACK };
