// Pure scoring logic, shared by the page (classic script) and the Node tests.
const score = d => d.n * d.m;
const label = d => d.n === 0 ? 'Miss' : d.n === 25 ? (d.m === 2 ? 'Bull' : '25') : ['', '', 'D', 'T'][d.m] + d.n;
const sum = darts => darts.reduce((a, d) => a + score(d), 0);

const seg = (n, m) => ({ n, m });
const range = (a, b) => Array.from({ length: a - b + 1 }, (_, i) => a - i);
const DOUBLES = [20, 16, 18, 12, 10, 8, 14, 6, 4, 2, 19, 17, 15, 13, 11, 9, 7, 5, 3, 1].map(n => seg(n, 2)).concat(seg(25, 2));
const SETUP = [...range(20, 1).map(n => seg(n, 3)), seg(25, 1), seg(25, 2), ...range(20, 1).map(n => seg(n, 1)), ...range(20, 1).map(n => seg(n, 2))];
function setup(need, k) {
  if (need === 0) return [];
  if (k === 0) return null;
  for (const a of SETUP) {
    if (score(a) > need) continue;
    const r = setup(need - score(a), k - 1);
    if (r) return [a, ...r];
  }
  return null;
}
// fewest darts first, finishing on the most popular double possible (or any dart for single out)
function checkout(rem, left, out = 'double') {
  for (let k = 1; k <= left; k++)
    for (const dbl of out === 'double' ? DOUBLES : SETUP) {
      const need = rem - score(dbl);
      if (need < 0) continue;
      const r = setup(need, k - 1);
      if (r && r.length === k - 1) return [...r, dbl];
    }
  return null;
}

if (typeof module !== 'undefined') module.exports = { score, label, sum, checkout };
