// 6×6 sudoku with ingredients instead of numbers (boxes are 2 rows × 3 columns).
import { icon } from '../art.js';
import { shuffle, rand } from '../ui.js';
import { sfx } from '../audio.js';

const SYM = ['tomato', 'onion', 'plantain', 'garlic', 'bay', 'ginger'];
const NAMES = ['tomato', 'onion', 'plantain', 'garlic', 'bay leaf', 'ginger'];
const box = (r, c) => Math.floor(r / 2) * 2 + Math.floor(c / 3);

function solution() {
  const base = [...Array(6)].map((_, r) => [...Array(6)].map((_, c) => (c + 3 * (r % 2) + Math.floor(r / 2)) % 6));
  const sym = shuffle([0, 1, 2, 3, 4, 5]);
  const bands = shuffle([0, 1, 2]).flatMap(b => shuffle([0, 1]).map(i => b * 2 + i));
  const stacks = shuffle([0, 1]).flatMap(s => shuffle([0, 1, 2]).map(i => s * 3 + i));
  return bands.map(r => stacks.map(c => sym[base[r][c]]));
}

function countSolutions(g, limit = 2) {
  let n = 0;
  const ok = (r, c, v) => {
    for (let i = 0; i < 6; i++) if (g[r][i] === v || g[i][c] === v) return false;
    const br = Math.floor(r / 2) * 2, bc = Math.floor(c / 3) * 3;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) if (g[br + i][bc + j] === v) return false;
    return true;
  };
  (function rec() {
    if (n >= limit) return;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) if (g[r][c] < 0) {
      for (let v = 0; v < 6; v++) if (ok(r, c, v)) { g[r][c] = v; rec(); g[r][c] = -1; if (n >= limit) return; }
      return;
    }
    n++;
  })();
  return n;
}

export function sudoku(body, ctx) {
  const sol = solution();
  const g = sol.map(r => [...r]);
  let givens = 36;
  for (const k of shuffle([...Array(36).keys()])) {
    if (givens <= 15) break;
    const r = Math.floor(k / 6), c = k % 6, keep = g[r][c];
    g[r][c] = -1;
    if (countSolutions(g.map(x => [...x])) !== 1) g[r][c] = keep; else givens--;
  }
  const given = g.map(r => r.map(v => v >= 0));
  let sel = null, done = false;
  ctx.setGoal('Spice sudoku', 'Every row, column and box of 6 needs one of each ingredient.');
  body.innerHTML = `<div class="sdk" id="sdk"></div>
    <div class="palette" id="pal">${SYM.map((s, i) => `<button data-v="${i}" aria-label="${NAMES[i]}">${icon(s)}</button>`).join('')}<button class="erase" data-v="-1" aria-label="Clear cell">Clear</button></div>
    <div class="row"><button class="btn ghost" id="hint">Hint</button></div>`;
  const el = body.querySelector('#sdk');

  function draw() {
    const bad = new Set();
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
      const v = g[r][c]; if (v < 0) continue;
      for (let r2 = 0; r2 < 6; r2++) for (let c2 = 0; c2 < 6; c2++) {
        if ((r2 !== r || c2 !== c) && g[r2][c2] === v && (r2 === r || c2 === c || box(r, c) === box(r2, c2))) bad.add(r * 6 + c);
      }
    }
    el.innerHTML = g.map((row, r) => row.map((v, c) => {
      const cls = [given[r][c] ? 'given' : '', sel && sel[0] === r && sel[1] === c ? 'sel' : '', bad.has(r * 6 + c) && !given[r][c] ? 'bad' : '', c === 2 ? 'cb' : '', r % 2 === 1 && r < 5 ? 'rb' : ''].join(' ');
      return `<button class="${cls}" data-r="${r}" data-c="${c}" aria-label="Row ${r + 1} column ${c + 1}${v >= 0 ? ': ' + NAMES[v] : ', empty'}">${v >= 0 ? icon(SYM[v]) : ''}</button>`;
    }).join('')).join('');
    if (!done && g.every((row, r) => row.every((v, c) => v === sol[r][c]))) { done = true; sfx.good(); setTimeout(() => ctx.win(), 500); }
  }
  el.onclick = (e) => {
    const b = e.target.closest('button'); if (!b || done) return;
    const r = +b.dataset.r, c = +b.dataset.c;
    if (given[r][c]) return;
    sel = [r, c]; sfx.tap(); draw();
  };
  body.querySelector('#pal').onclick = (e) => {
    const b = e.target.closest('button'); if (!b || !sel || done) return;
    g[sel[0]][sel[1]] = +b.dataset.v; sfx.pop(); draw();
  };
  body.querySelector('#hint').onclick = () => {
    if (done) return;
    const empty = [];
    g.forEach((row, r) => row.forEach((v, c) => { if (v !== sol[r][c]) empty.push([r, c]); }));
    if (!empty.length) return;
    const [r, c] = empty[rand(empty.length)];
    g[r][c] = sol[r][c]; given[r][c] = true; sel = null; sfx.good(); draw();
  };
  // pick the first empty cell so the palette works straight away
  outer: for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) if (!given[r][c]) { sel = [r, c]; break outer; }
  draw();
}
