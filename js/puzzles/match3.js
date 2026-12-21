// Swap neighbouring ingredients to make lines of three or more.
import { icon } from '../art.js';
import { INGREDIENTS } from '../data/ingredients.js';
import { shuffle, sleep, rand } from '../ui.js';
import { sfx } from '../audio.js';

const TYPES = ['tomato', 'onion', 'scotch', 'plantain', 'garlic'];
const N = 7;

export function match3(body, ctx) {
  const goalTypes = shuffle(TYPES).slice(0, 2);
  const goals = Object.fromEntries(goalTypes.map(t => [t, 12]));
  let moves = 20, busy = false, alive = true;
  ctx.setGoal('Match three', `Swap neighbours to line up 3 or more. Collect the goals in ${moves} moves.`);

  body.innerHTML = `<div class="goals" id="goals"></div><div class="m3" id="board"></div>`;
  const board = body.querySelector('#board');
  const size = Math.min(window.innerWidth - 32, 460);
  const cs = (size - 16) / N;
  board.style.width = board.style.height = size + 'px';
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const b = document.createElement('div');
    b.className = 'bgcell' + ((r + c) % 2 ? ' alt' : '');
    Object.assign(b.style, { left: 8 + c * cs + 1 + 'px', top: 8 + r * cs + 1 + 'px', width: cs - 2 + 'px', height: cs - 2 + 'px' });
    board.append(b);
  }

  const grid = [];
  const place = (t, r, c) => { t.el.style.transform = `translate(${8 + c * cs}px, ${8 + r * cs}px)`; };
  function make(type, r, c, fromRow = r) {
    const el = document.createElement('div');
    el.className = 'cell';
    Object.assign(el.style, { width: cs + 'px', height: cs + 'px', left: 0, top: 0 });
    el.innerHTML = icon(type);
    const t = { type, el };
    board.append(el);
    el.style.transition = 'none';
    place(t, fromRow, c);
    el.getBoundingClientRect();
    el.style.transition = '';
    return t;
  }
  for (let r = 0; r < N; r++) {
    grid[r] = [];
    for (let c = 0; c < N; c++) {
      let type;
      do { type = TYPES[rand(TYPES.length)]; } while (
        (c >= 2 && grid[r][c - 1].type === type && grid[r][c - 2].type === type) ||
        (r >= 2 && grid[r - 1][c].type === type && grid[r - 2][c].type === type));
      grid[r][c] = make(type, r, c, r - N);
    }
  }
  setTimeout(() => grid.forEach((row, r) => row.forEach((t, c) => place(t, r, c))), 30);

  function drawGoals() {
    body.querySelector('#goals').innerHTML =
      goalTypes.map(t => `<span class="g ${goals[t] <= 0 ? 'met' : ''}" title="${INGREDIENTS[t].short}">${icon(t)}${goals[t] <= 0 ? '✓' : goals[t]}</span>`).join('') +
      `<span class="g" style="padding-left:14px">Moves ${moves}</span>`;
  }
  drawGoals();

  function findMatches() {
    const hit = new Set();
    for (let r = 0; r < N; r++) for (let c = 0; c < N - 2; c++) {
      const t = grid[r][c].type;
      if (t === grid[r][c + 1].type && t === grid[r][c + 2].type) [0, 1, 2].forEach(k => hit.add(r * N + c + k));
    }
    for (let c = 0; c < N; c++) for (let r = 0; r < N - 2; r++) {
      const t = grid[r][c].type;
      if (t === grid[r + 1][c].type && t === grid[r + 2][c].type) [0, 1, 2].forEach(k => hit.add((r + k) * N + c));
    }
    return [...hit];
  }

  function hasMove() {
    const sw = (r1, c1, r2, c2) => { [grid[r1][c1], grid[r2][c2]] = [grid[r2][c2], grid[r1][c1]]; };
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const r2 = r + dr, c2 = c + dc;
        if (r2 >= N || c2 >= N) continue;
        sw(r, c, r2, c2); const ok = findMatches().length > 0; sw(r, c, r2, c2);
        if (ok) return true;
      }
    }
    return false;
  }

  async function resolve() {
    let combo = 0;
    for (;;) {
      const m = findMatches();
      if (!m.length) break;
      combo++;
      sfx.pop();
      for (const k of m) {
        const r = Math.floor(k / N), c = k % N, t = grid[r][c];
        if (goals[t.type] > 0) goals[t.type]--;
        t.el.classList.add('pop');
        const el = t.el; setTimeout(() => el.remove(), 250);
        grid[r][c] = null;
      }
      drawGoals();
      await sleep(220);
      for (let c = 0; c < N; c++) {
        let write = N - 1;
        for (let r = N - 1; r >= 0; r--) if (grid[r][c]) { const t = grid[r][c]; grid[r][c] = null; grid[write][c] = t; place(t, write, c); write--; }
        for (let r = write, k = 1; r >= 0; r--, k++) grid[r][c] = make(TYPES[rand(TYPES.length)], r, c, -k);
      }
      await sleep(30);
      grid.forEach((row, r) => row.forEach((t, c) => place(t, r, c)));
      await sleep(260);
    }
    if (combo > 1) sfx.good();
  }

  async function trySwap(r1, c1, r2, c2) {
    if (busy || !alive || r2 < 0 || c2 < 0 || r2 >= N || c2 >= N) return;
    busy = true;
    const a = grid[r1][c1], b = grid[r2][c2];
    grid[r1][c1] = b; grid[r2][c2] = a; place(a, r2, c2); place(b, r1, c1);
    await sleep(190);
    if (!findMatches().length) {
      sfx.bad();
      grid[r1][c1] = a; grid[r2][c2] = b; place(a, r1, c1); place(b, r2, c2);
      await sleep(190); busy = false; return;
    }
    moves--; drawGoals();
    await resolve();
    if (!alive) return;
    if (goalTypes.every(t => goals[t] <= 0)) { ctx.win(); return; }
    if (moves <= 0) { ctx.lose('You ran out of moves. The seller says you can try again!'); return; }
    if (!hasMove()) {
      // Reshuffle types in place.
      const all = shuffle(grid.flat().map(t => t.type));
      grid.flat().forEach((t, i) => { t.type = all[i]; t.el.innerHTML = icon(t.type); });
      await resolve();
    }
    busy = false;
  }

  // Input: drag from a tile toward a neighbour, or tap two neighbours.
  let start = null, sel = null;
  const cellAt = (e) => {
    const rect = board.getBoundingClientRect();
    const c = Math.floor((e.clientX - rect.left - 8) / cs), r = Math.floor((e.clientY - rect.top - 8) / cs);
    return r >= 0 && c >= 0 && r < N && c < N ? [r, c] : null;
  };
  board.onpointerdown = (e) => { const p = cellAt(e); if (!p) return; start = { p, x: e.clientX, y: e.clientY, moved: false }; board.setPointerCapture(e.pointerId); };
  board.onpointermove = (e) => {
    if (!start || start.moved) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < cs * 0.4) return;
    start.moved = true;
    const [r, c] = start.p;
    clearSel();
    if (Math.abs(dx) > Math.abs(dy)) trySwap(r, c, r, c + Math.sign(dx)); else trySwap(r, c, r + Math.sign(dy), c);
  };
  board.onpointerup = () => {
    if (start && !start.moved) {
      const [r, c] = start.p;
      if (sel && Math.abs(sel[0] - r) + Math.abs(sel[1] - c) === 1) { const s = sel; clearSel(); trySwap(s[0], s[1], r, c); }
      else { clearSel(); sel = [r, c]; grid[r][c].el.classList.add('sel'); sfx.tap(); }
    }
    start = null;
  };
  function clearSel() { if (sel) grid[sel[0]][sel[1]]?.el.classList.remove('sel'); sel = null; }

  return () => { alive = false; };
}
