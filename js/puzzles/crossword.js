// A small themed crossword, freshly generated from a clue list each time.
import { CROSSWORD_SETS } from '../data/content.js';
import { shuffle, pick, esc } from '../ui.js';
import { sfx } from '../audio.js';

const G = 17;
function generate(list) {
  let best = null;
  for (let attempt = 0; attempt < 40; attempt++) {
    const words = shuffle(list).slice(0, 8).sort((a, b) => b[0].length - a[0].length);
    const grid = [...Array(G)].map(() => Array(G).fill(''));
    const placed = [];
    const at = (r, c) => (r < 0 || c < 0 || r >= G || c >= G) ? '' : grid[r][c];
    const put = (w, r, c, d, clue) => {
      for (let i = 0; i < w.length; i++) grid[r + (d ? i : 0)][c + (d ? 0 : i)] = w[i];
      placed.push({ w, r, c, d, clue });
    };
    const first = words[0];
    put(first[0], Math.floor(G / 2), Math.floor((G - first[0].length) / 2), 0, first[1]);
    for (const [w, clue] of words.slice(1)) {
      const opts = [];
      for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) for (const d of [0, 1]) {
        const dr = d ? 1 : 0, dc = d ? 0 : 1;
        const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1);
        if (er >= G || ec >= G) continue;
        if (at(r - dr, c - dc) || at(er + dr, ec + dc)) continue;
        let cross = 0, ok = true;
        for (let i = 0; i < w.length && ok; i++) {
          const rr = r + dr * i, cc = c + dc * i, ch = grid[rr][cc];
          if (ch) { if (ch !== w[i]) ok = false; else cross++; }
          else if (at(rr + dc, cc + dr) || at(rr - dc, cc - dr)) ok = false; // no side-by-side letters
        }
        if (ok && cross > 0) opts.push({ r, c, d, cross });
      }
      if (!opts.length) continue;
      const top = Math.max(...opts.map(o => o.cross));
      const o = pick(opts.filter(x => x.cross === top));
      put(w, o.r, o.c, o.d, clue);
    }
    if (!best || placed.length > best.placed.length) best = { grid, placed };
    if (placed.length >= 6) break;
  }
  // crop
  let r0 = G, r1 = 0, c0 = G, c1 = 0;
  best.grid.forEach((row, r) => row.forEach((ch, c) => { if (ch) { r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c); } }));
  const rows = r1 - r0 + 1, cols = c1 - c0 + 1;
  const sol = [...Array(rows)].map((_, r) => [...Array(cols)].map((_, c) => best.grid[r + r0][c + c0]));
  const words = best.placed.map(p => ({ ...p, r: p.r - r0, c: p.c - c0 }));
  // numbering
  const starts = [...new Set(words.map(w => w.r * 100 + w.c))].sort((a, b) => a - b);
  words.forEach(w => { w.n = starts.indexOf(w.r * 100 + w.c) + 1; });
  return { sol, rows, cols, words };
}

export function crossword(body, ctx) {
  const set = pick(CROSSWORD_SETS);
  const { sol, rows, cols, words } = generate(set.words);
  ctx.setGoal(`Crossword: ${set.title}`, 'Tap a square and type. Tap it again to switch between across and down.');
  const cs = Math.max(24, Math.min(42, Math.floor((Math.min(window.innerWidth - 40, 520)) / cols) - 3));
  const num = {};
  words.forEach(w => { num[w.r * 100 + w.c] = w.n; });
  body.innerHTML = `<div class="cw-layout">
    <div class="cw" id="cw" style="grid-template-columns:repeat(${cols},var(--cs));--cs:${cs}px">
      ${sol.map((row, r) => row.map((ch, c) => ch ? `<div class="c on" data-r="${r}" data-c="${c}">${num[r * 100 + c] ? `<i>${num[r * 100 + c]}</i>` : ''}<input maxlength="2" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Row ${r + 1} column ${c + 1}"></div>` : `<div class="c"></div>`).join('')).join('')}
    </div>
    <div class="clues" id="clues">
      <h4>Across</h4><ol>${words.filter(w => !w.d).sort((a, b) => a.n - b.n).map(li).join('')}</ol>
      <h4>Down</h4><ol>${words.filter(w => w.d).sort((a, b) => a.n - b.n).map(li).join('')}</ol>
    </div></div>
    <div class="row"><button class="btn ghost" id="hint">Reveal a letter</button><button class="btn teal" id="check">Check</button></div>`;
  function li(w) { return `<li data-k="${w.n}${w.d ? 'd' : 'a'}"><b>${w.n}.</b> ${esc(w.clue)} (${w.w.length})</li>`; }

  const cw = body.querySelector('#cw');
  const inp = (r, c) => cw.querySelector(`[data-r="${r}"][data-c="${c}"] input`);
  let cur = words[0], done = false;
  const cellsOf = (w) => [...Array(w.w.length)].map((_, i) => [w.r + (w.d ? i : 0), w.c + (w.d ? 0 : i)]);
  const wordsAt = (r, c) => words.filter(w => cellsOf(w).some(([a, b]) => a === r && b === c));
  function highlight() {
    cw.querySelectorAll('.inword').forEach(e => e.classList.remove('inword'));
    cellsOf(cur).forEach(([r, c]) => inp(r, c).parentElement.classList.add('inword'));
    body.querySelectorAll('#clues li').forEach(l => l.classList.toggle('act', l.dataset.k === cur.n + (cur.d ? 'd' : 'a')));
    words.forEach(w => body.querySelector(`#clues li[data-k="${w.n}${w.d ? 'd' : 'a'}"]`).classList.toggle('ok', cellsOf(w).every(([r, c]) => inp(r, c).value === sol[r][c])));
  }
  cw.addEventListener('pointerdown', (e) => {
    const cell = e.target.closest('.c.on'); if (!cell) return;
    const r = +cell.dataset.r, c = +cell.dataset.c, ws = wordsAt(r, c);
    if (document.activeElement === inp(r, c) && ws.length > 1) cur = ws.find(w => w !== cur) || cur;
    else if (!ws.includes(cur)) cur = ws[0];
    setTimeout(highlight);
  });
  cw.addEventListener('focusin', (e) => {
    const cell = e.target.closest('.c.on'); const ws = wordsAt(+cell.dataset.r, +cell.dataset.c);
    if (!ws.includes(cur)) cur = ws[0];
    highlight();
  });
  function move(r, c, step) {
    const cells = cellsOf(cur), i = cells.findIndex(([a, b]) => a === r && b === c) + step;
    if (i >= 0 && i < cells.length) inp(...cells[i]).focus();
  }
  cw.addEventListener('input', (e) => {
    const cell = e.target.closest('.c.on'), r = +cell.dataset.r, c = +cell.dataset.c;
    const v = (e.target.value.match(/[a-z]/gi) || []).pop() || '';
    e.target.value = v.toUpperCase();
    cell.classList.remove('badl', 'good');
    if (v) { sfx.tap(); move(r, c, 1); }
    highlight(); checkDone();
  });
  cw.addEventListener('keydown', (e) => {
    const cell = e.target.closest('.c.on'); if (!cell) return;
    const r = +cell.dataset.r, c = +cell.dataset.c;
    if (e.key === 'Backspace' && !e.target.value) { e.preventDefault(); move(r, c, -1); }
    const arrows = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] };
    if (arrows[e.key]) { e.preventDefault(); const [dr, dc] = arrows[e.key]; const n = inp(r + dr, c + dc); if (n) { const ws = wordsAt(r + dr, c + dc); cur = ws.find(w => w.d === (dr !== 0)) || ws[0]; n.focus(); } }
  });
  body.querySelector('#clues').onclick = (e) => {
    const l = e.target.closest('li'); if (!l) return;
    cur = words.find(w => w.n + (w.d ? 'd' : 'a') === l.dataset.k);
    const empty = cellsOf(cur).find(([r, c]) => !inp(r, c).value) || cellsOf(cur)[0];
    inp(...empty).focus();
  };
  body.querySelector('#hint').onclick = () => {
    const cells = cellsOf(cur).filter(([r, c]) => inp(r, c).value !== sol[r][c]);
    const all = cells.length ? cells : words.flatMap(cellsOf).filter(([r, c]) => inp(r, c).value !== sol[r][c]);
    if (!all.length) return;
    const [r, c] = all[0];
    inp(r, c).value = sol[r][c]; inp(r, c).parentElement.classList.add('good');
    sfx.good(); highlight(); checkDone();
  };
  body.querySelector('#check').onclick = () => {
    let wrong = 0;
    sol.forEach((row, r) => row.forEach((ch, c) => {
      if (!ch) return; const i = inp(r, c); if (!i.value) return;
      const ok = i.value === ch; i.parentElement.classList.toggle('good', ok); i.parentElement.classList.toggle('badl', !ok); if (!ok) wrong++;
    }));
    wrong ? sfx.bad() : sfx.good();
  };
  function checkDone() {
    if (done) return;
    if (sol.every((row, r) => row.every((ch, c) => !ch || inp(r, c).value === ch))) {
      done = true; cw.querySelectorAll('.c.on').forEach(x => x.classList.add('good'));
      setTimeout(() => ctx.win(), 500);
    }
  }
  highlight();
}
