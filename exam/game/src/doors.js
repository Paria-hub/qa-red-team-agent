class Door {
  constructor(keyId, locked = true) {
    this.keyId = keyId;
    this.locked = locked;
  }
}

/** Tries a key of the inventory on a door. Returns true when the door is open. */
function useKey(door, inventory, keyId) {
  if (!door.locked) return true;
  if (!inventory.has(keyId)) return false;
  inventory.remove(keyId);
  if (door.keyId !== keyId) return false;
  door.locked = false;
  return true;
}

module.exports = { Door, useKey };
