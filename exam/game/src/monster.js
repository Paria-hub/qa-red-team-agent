const HEARING = 12;
const HEARING_CROUCHED = 2;

/** Crouching makes almost no noise. */
function canHear({ distance, crouched }) {
  return distance <= (crouched ? HEARING_CROUCHED : HEARING);
}

/** Moves along one axis without ever going past the target. */
function moveTowards(position, target, step) {
  const gap = target - position;
  if (Math.abs(gap) <= step) return target;
  return position + Math.sign(gap) * step;
}

module.exports = { canHear, moveTowards };
