// Runs every proof against a project folder and prints the ids that pass, as JSON.
const path = require('node:path');
const { bugs } = require('./bugs');

const root = path.resolve(process.argv[2]);
const load = (name) => require(path.join(root, 'src', name));
const passed = [];
for (const bug of bugs) {
  try { bug.proof(load); passed.push(bug.id); } catch { /* the bug is still there */ }
}
process.stdout.write(`\n@@${JSON.stringify(passed)}\n`);
