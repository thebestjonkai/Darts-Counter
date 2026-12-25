// Run: node tests/darts.test.js
const assert = require('node:assert');
const { sum, label, checkout } = require('../js/darts.js');

const c170 = checkout(170, 3);
assert.deepStrictEqual(c170.map(label), ['T20', 'T20', 'Bull']);
assert.strictEqual(checkout(169, 3), null, 'bogey number');
assert.strictEqual(checkout(41, 1), null, 'no 1-dart finish for 41');
assert.strictEqual(label(checkout(32, 1)[0]), 'D16');
assert.strictEqual(checkout(100, 3).length, 2);
for (let r = 2; r <= 170; r++) {
  const c = checkout(r, 3);
  if (c) assert.ok(sum(c) === r && c.at(-1).m === 2, 'double-out route ' + r);
}

assert.strictEqual(label(checkout(60, 1, 'single')[0]), 'T20');
assert.strictEqual(checkout(1, 1, 'single').length, 1);
for (let r = 1; r <= 180; r++) {
  const c = checkout(r, 3, 'single');
  if (c) assert.strictEqual(sum(c), r, 'single-out route ' + r);
}

console.log('ok');
