// Find themed words hidden in a 10×10 letter grid. Drag across a word to circle it.
import { WORDSEARCH_THEMES } from '../data/content.js';
import { shuffle, pick, rand, esc } from '../ui.js';
import { sfx } from '../audio.js';

const S = 10;
const DIRS = [[0, 1], [1, 0], [1, 1], [-1, 1]];
const COLORS = ['#ef5b3b', '#2a9d8f', '#9b3d7a', '#e3940c', '#3d7ab8', '#5a8f3a', '#c8402a'];

function build(words) {
  for (let attempt = 0; attempt < 50; attempt++) {
    const g = [...Array(S)].map(() => Array(S).fill(''));
    const placed = [];
    for (const w of words) {
      let ok = false;
      for (let t = 0; t < 200 && !ok; t++) {
        const [dr, dc] = pick(DIRS);
        const r0 = rand(S), c0 = rand(S);
        const r1 = r0 + dr * (w.length - 1), c1 = c0 + dc * (w.length - 1);
        if (r1 < 0 || r1 >= S || c1 < 0 || c1 >= S) continue;
        let fits = true;
        for (let i = 0; i < w.length; i++) { const ch = g[r0 + dr * i][c0 + dc * i]; if (ch && ch !== w[i]) { fits = false; break; } }
        if (!fits) continue;
        for (let i = 0; i < w.length; i++) g[r0 + dr * i][c0 + dc * i] = w[i];
        placed.push({ w, r0, c0, r1, c1 }); ok = true;
      }
      if (!ok) break;
    }
    if (placed.length === words.length) {
      const fill = 'AAEEIOOUBCDGKLMNRSTY';
      for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) if (!g[r][c]) g[r][c] = fill[rand(fill.length)];
      return { g, placed };
    }
  }
  return null;
}

export function wordsearch(body, ctx) {
  const theme = pick(WORDSEARCH_THEMES);
  let words = shuffle(theme.words.filter(w => w.length <= S)).slice(0, 7).sort((a, b) => b.length - a.length);
  let built = null;
  while (!built) { built = build(words); if (!built) words = words.slice(0, -1); }
  const { g, placed } = built;
  const found = new Set();
  ctx.setGoal(`Word search: ${theme.title}`, 'Drag across a word to circle it. Words go across, down or diagonally.');
  body.innerHTML = `<div class="ws" id="ws" style="grid-template-columns:repeat(${S},1fr)">
      <svg class="marks" viewBox="0 0 ${S} ${S}" preserveAspectRatio="none" id="marks"></svg>
      ${g.map((row, r) => row.map((ch, c) => `<div class="l" data-r="${r}" data-c="${c}">${ch}</div>`).join('')).join('')}
    </div>
    <div class="wordlist" id="wl"></div>`;
  const ws = body.querySelector('#ws'), marks = body.querySelector('#marks');
  const drawList = () => body.querySelector('#wl').innerHTML = words.map(w => `<span class="${found.has(w) ? 'found' : ''}">${esc(w)}</span>`).join('');
  drawList();

  const cellAt = (e) => {
    const r = marks.getBoundingClientRect();
    const c = Math.floor((e.clientX - r.left) / r.width * S), rr = Math.floor((e.clientY - r.top) / r.height * S);
    return rr >= 0 && c >= 0 && rr < S && c < S ? [rr, c] : null;
  };
  let a = null, b = null, temp = null;
  const line = (p, q, col, w = 0.78, op = 0.9) => `<line x1="${p[1] + .5}" y1="${p[0] + .5}" x2="${q[1] + .5}" y2="${q[0] + .5}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
  function snap(p, q) {
    const dr = q[0] - p[0], dc = q[1] - p[1];
    if (dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc)) return q;
    // snap to the nearest straight line
    if (Math.abs(dr) > Math.abs(dc) * 2) return [q[0], p[1]];
    if (Math.abs(dc) > Math.abs(dr) * 2) return [p[0], q[1]];
    const m = Math.min(Math.abs(dr), Math.abs(dc));
    return [p[0] + Math.sign(dr) * m, p[1] + Math.sign(dc) * m];
  }
  ws.onpointerdown = (e) => { a = cellAt(e); b = a; if (!a) return; ws.setPointerCapture(e.pointerId); showTemp(); };
  ws.onpointermove = (e) => { if (!a) return; const q = cellAt(e); if (!q) return; b = snap(a, q); showTemp(); };
  ws.onpointerup = () => {
    if (!a) return;
    temp?.remove(); temp = null;
    const dr = Math.sign(b[0] - a[0]), dc = Math.sign(b[1] - a[1]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) + 1;
    let s = '';
    for (let i = 0; i < n; i++) s += g[a[0] + dr * i][a[1] + dc * i];
    const rev = [...s].reverse().join('');
    const hit = words.find(w => !found.has(w) && (w === s || w === rev));
    if (hit) {
      found.add(hit);
      const col = COLORS[found.size % COLORS.length];
      marks.insertAdjacentHTML('beforeend', line(a, b, col));
      for (let i = 0; i < n; i++) ws.querySelector(`[data-r="${a[0] + dr * i}"][data-c="${a[1] + dc * i}"]`).classList.add('hit');
      sfx.good(); drawList();
      if (found.size === words.length) setTimeout(() => ctx.win(), 500);
    } else if (n > 1) sfx.bad();
    a = b = null;
  };
  function showTemp() {
    temp?.remove();
    marks.insertAdjacentHTML('beforeend', line(a, b, '#ffb627', 0.8, 0.75));
    temp = marks.lastElementChild;
  }
  void placed;
}
