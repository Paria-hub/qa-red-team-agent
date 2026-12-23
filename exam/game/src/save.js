const CURRENT = 2;

/** Writes the whole state of a game in one slot. */
function writeSave(fs, path, state) {
  const text = JSON.stringify({ ...state, version: CURRENT });
  fs.writeFileSync(path, text);
}

/** Brings a save of an older version up to date. */
function migrate(data) {
  if (data.version >= CURRENT) return data;
  return { ...data, version: CURRENT, lantern: { on: false, battery: data.battery } };
}

function isComplete(data) {
  return data !== null && typeof data === 'object'
    && Number.isInteger(data.version) && data.version >= 1
    && typeof data.time === 'number'
    && data.story !== null && typeof data.story === 'object'
    && Array.isArray(data.inventory)
    && data.doors !== null && typeof data.doors === 'object'
    && (data.version < 2 || (data.lantern !== null && typeof data.lantern === 'object'));
}

/** Reads a slot. Never throws: says why a save cannot be used. */
function readSave(fs, path) {
  if (!fs.existsSync(path)) return { ok: false, reason: 'empty' };
  let data;
  try { data = JSON.parse(fs.readFileSync(path, 'utf8')); } catch { return { ok: false, reason: 'damaged' }; }
  if (!isComplete(data)) return { ok: false, reason: 'damaged' };
  if (data.version > CURRENT) return { ok: false, reason: 'newer' };
  return { ok: true, state: migrate(data) };
}

module.exports = { CURRENT, writeSave, readSave, migrate };
