const DEFAULT_VOLUME = 80;

function clampVolume(value) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

/** The volume chosen by the player, or the default one. */
function readVolume(saved) {
  return saved.volume || DEFAULT_VOLUME;
}

function writeVolume(saved, value) {
  return { ...saved, volume: clampVolume(value) };
}

module.exports = { readVolume, writeVolume, clampVolume, DEFAULT_VOLUME };
