const KEY = 'darts-tracker-v2';
// dart: {n: segment (0=miss, 1-20, 25=bull), m: multiplier}; visit: {d: [darts], bust?: true}
// game: null (training) or {from: index of the leg's first visit, start: 301|501}; out: 'double'|'single'
let S = JSON.parse(localStorage.getItem(KEY) || 'null');
if (!S) { // migrate v1 data (flat dart list, 3 darts per visit)
  const old = JSON.parse(localStorage.getItem('darts-tracker') || '[]');
  S = { visits: [], cur: [], game: null };
  for (let i = 0; i < old.length; i += 3) {
    const c = old.slice(i, i + 3);
    if (c.length === 3) S.visits.push({ d: c }); else S.cur = c;
  }
}
S.out ??= 'double';
if (S.game) S.game.start ??= 501; // saves from before 301 existed
let mult = 1;

// --- game ---
const legVisits = () => S.visits.slice(S.game.from);
const remaining = () => S.game.start -sum(legVisits().filter(v => !v.bust).flatMap(v => v.d)) - sum(S.cur);
const won = () => S.game && !S.cur.length && remaining() === 0;

function setMult(m) {
  mult = m;
  document.querySelectorAll('.mult button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m == m));
  render();
}

function closeVisit(bust) {
  S.visits.push(bust ? { d: S.cur, bust: true } : { d: S.cur });
  S.cur = [];
}

function add(n) {
  const d = { n, m: n === 0 ? 1 : mult };
  S.cur.push(d);
  if (S.game) {
    const r = remaining();
    const dbl = S.out === 'double';
    if (r < 0 || (dbl && (r === 1 || (r === 0 && d.m !== 2)))) closeVisit(true);
    else if (r === 0) closeVisit();
  }
  if (S.cur.length === 3) closeVisit();
  setMult(1);
  save();
}

function undo() {
  if (S.cur.length) S.cur.pop();
  else if (S.visits.length > (S.game ? S.game.from : 0)) S.cur = S.visits.pop().d.slice(0, -1);
  save();
}

function startLeg(start) {
  if (S.cur.length) closeVisit();
  S.game = { from: S.visits.length, start };
  save();
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(S));
  render();
}

function render() {
  const $ = id => document.getElementById(id);
  const all = [...S.visits.flatMap(v => v.d), ...S.cur];

  $('m-train').setAttribute('aria-pressed', !S.game);
  $('m-301').setAttribute('aria-pressed', S.game?.start === 301);
  $('m-501').setAttribute('aria-pressed', S.game?.start === 501);
  $('o-double').setAttribute('aria-pressed', S.out === 'double');
  $('o-single').setAttribute('aria-pressed', S.out === 'single');
  $('mode-label').textContent = S.game ? `${S.game.start} · ${S.out === 'double' ? 'Double' : 'Single'} Out` : 'Training';
  $('game').hidden = !S.game;
  $('current').hidden = !S.game && !S.cur.length; // nothing to show in training before the first dart
  const isWon = won();
  if (S.game) {
    const max = S.out === 'double' ? 170 : 180;
    const r = remaining(), left = 3 - S.cur.length, c = r <= max ? checkout(r, left, S.out) : null;
    $('rem').textContent = r;
    $('hint').textContent = isWon ? `Checkout! 🎉 Leg in ${legVisits().reduce((a, v) => a + v.d.length, 0)} Darts`
      : c ? 'Checkout: ' + c.map(label).join(' · ')
      : r <= max ? `Kein Checkout mit ${left} Dart${left > 1 ? 's' : ''}` : '';
    $('newleg').hidden = !isWon;
  }
  document.querySelectorAll('#nums button, .seg').forEach(b => b.disabled = isWon);
  $('bull').disabled = isWon || mult === 3; // no triple bull
  $('undo').disabled = !S.cur.length && S.visits.length <= (S.game ? S.game.from : 0);

  $('visit').innerHTML = S.cur.length
    ? S.cur.map(d => `<span>${label(d)}</span>`).join('') + `<span class="sum">${sum(S.cur)}</span>`
    : '';

  const sums = S.visits.map(v => sum(v.d));
  const hits = all.filter(d => d.n > 0).length;
  const stat = (val, txt) => `<div><b>${val}</b><small>${txt}</small></div>`;
  $('stats').innerHTML = [
    stat(all.length, 'Darts'),
    stat(all.length ? (sum(all) / all.length * 3).toFixed(1) : '–', '3-Dart-Ø'),
    stat(sums.length ? Math.max(...sums) : '–', 'Höchste Aufnahme'),
    stat(sums.filter(s => s === 180).length, '180er'),
    stat(sums.filter(s => s >= 100).length, '100+'),
    stat(all.length ? Math.round(hits / all.length * 100) + ' %' : '–', 'Board-Treffer'),
  ].join('');

  $('history').innerHTML = S.visits.map(v =>
    `<li class="${v.bust ? 'bust' : ''}">${v.d.map(label).join(' · ')}<span class="s">${v.bust ? 'BUST' : sum(v.d)}</span></li>`
  ).reverse().join('');
}

const nums = document.getElementById('nums');
for (let n = 1; n <= 20; n++) {
  const b = document.createElement('button');
  b.textContent = n;
  b.onclick = () => add(n);
  nums.append(b);
}
document.querySelectorAll('.mult button').forEach(b => b.onclick = () => setMult(+b.dataset.m));
document.getElementById('bull').onclick = () => add(25);
document.getElementById('miss').onclick = () => add(0);
document.getElementById('undo').onclick = undo;
document.getElementById('m-train').onclick = () => { S.game = null; save(); };
document.querySelectorAll('[data-start]').forEach(b => b.onclick = () => startLeg(+b.dataset.start));
document.getElementById('newleg').onclick = () => startLeg(S.game.start);
document.getElementById('o-double').onclick = () => { S.out = 'double'; save(); };
document.getElementById('o-single').onclick = () => { S.out = 'single'; save(); };
document.getElementById('clear').onclick = () => {
  if (confirm('Alle Würfe löschen?')) { S = { visits: [], cur: [], out: S.out, game: S.game && { from: 0, start: S.game.start } }; save(); }
};

render();
