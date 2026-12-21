// Cooking mini-games. runStep(step, recipe) opens a panel over the kitchen and
// resolves with a score of 1–3 (or null for steps that are not scored).
import { TOOLS, ICONS, icon, svg, drumstick } from '../art.js';
import { h, sleep, starsRow, makeDraggable, inRect, shuffle } from '../ui.js';
import { sfx } from '../audio.js';

const NS = 'http://www.w3.org/2000/svg';
const ptIn = (svgEl, e) => { const p = svgEl.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svgEl.getScreenCTM().inverse()); };
const mix = (a, b, t) => { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };
const add = (parent, html) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = html; parent.append(g); return g; };
const rnd = (a, b) => a + Math.random() * (b - a);

export async function runStep(step, recipe) {
  const bg = h(`<div class="panelbg"><div class="cpanel" role="dialog" aria-label="${step.title}">
    <h3>${step.title}</h3><p class="hint">${step.hint}</p>
    <div class="arena"><svg class="bgart" viewBox="0 0 400 300" id="sv"></svg></div>
    <div class="ctrls" style="display:flex;flex-direction:column;gap:10px;align-items:center;width:100%"></div>
  </div></div>`);
  document.body.append(bg);
  const panel = bg.querySelector('.cpanel'), sv = bg.querySelector('#sv'), ctrls = bg.querySelector('.ctrls'), arena = bg.querySelector('.arena');
  const game = GAMES[step.type] || GAMES.rest;
  const score = await game({ step, recipe, panel, sv, ctrls, arena });
  if (score != null) {
    const words = ['', 'Good try!', 'Great!', 'Perfect!'];
    score === 3 ? sfx.win() : sfx.good();
    ctrls.innerHTML = `<div class="score">${words[score]}</div><div class="bigstars" style="margin:0">${starsRow(score).replace(/^<span[^>]*>|<\/span>$/g, '')}</div>`;
    await sleep(1400);
  }
  bg.remove();
  return score;
}

// ---------- shared drawings ----------
const rawPiece = (x, y, rot = 0, s = 1) => drumstick(x, y, rot, s).replace(/#a8521f/g, '#f4b7a3').replace(/#7d3a12/g, '#e08f78').replace(/#d9803f/g, '#ffd3c4');
const beans = (n, cx, cy, rx, ry) => Array.from({ length: n }, () => { const a = Math.random() * 6.28, d = Math.sqrt(Math.random()); const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="7" ry="5" fill="#f1dfbf" stroke="#cdb48a"/><circle cx="${(x + 1).toFixed(1)}" cy="${y.toFixed(1)}" r="1.8" fill="#2b1a12"/>`; }).join('');
const grains = (n, cx, cy, rx, ry, col = '#fffdf5') => Array.from({ length: n }, () => { const a = Math.random() * 6.28, d = Math.sqrt(Math.random()); const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="5" ry="2.2" fill="${col}" transform="rotate(${(Math.random() * 180) | 0} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('');

const BASES = {
  chickenbowl: () => TOOLS.bowl('#f1ebe0') + rawPiece(160, 118, -20) + rawPiece(240, 122, 200) + rawPiece(200, 108, 80, .9),
  saucepot: () => TOOLS.pot('#c0391a'),
  stewpot: () => TOOLS.pot('#b8400e'),
  mixbowl: () => TOOLS.bowl('#efe7d6'),
  chickenpot: () => TOOLS.pot('#e9c27a') + `<g>${rawPiece(160, 118, -10, .8)}${rawPiece(236, 122, 190, .8)}</g>`,
  ricepot: () => TOOLS.pot('#d84a22') + grains(80, 200, 124, 112, 22, '#ff8a4c'),
  beanpot: () => TOOLS.pot('#d9c7a4') + beans(40, 200, 124, 110, 22),
  oilpot: () => TOOLS.pot('#f6c445'),
};
const SPRINKLE = { garlic: '#f4eee2', ginger: '#d9a35b', thyme: '#4f7d33', curry: '#f2b705', stock: '#ffb627', salt: '#ffffff', bay: '#5f8f3e', flour: '#ffffff', sugar: '#f8fbff', yeast: '#c99d2b', nutmeg: '#8a5a36', chickenstock: '#f2c66d', water: '#bfe8f5', cookedbeans: '#f1dfbf', onion: '#c06aa0', tomatopaste: '#c8102e' };

// ---------- games ----------
const GAMES = {
  // Rub the food in a bowl of water until it runs clear.
  async wash({ step, sv, ctrls, arena }) {
    arena.classList.add('tile');
    const food = step.food === 'beans' ? beans(36, 200, 126, 110, 24) : grains(140, 200, 126, 118, 24);
    sv.innerHTML = TOOLS.bowl('#d9cba6') + `<g>${food}</g><ellipse id="murk" cx="200" cy="124" rx="136" ry="30" fill="#cdb98a" opacity=".85"/><g id="bub"></g>`;
    ctrls.innerHTML = `<div class="prog"><div id="p"></div></div>`;
    const murk = sv.querySelector('#murk'), bub = sv.querySelector('#bub'), p = ctrls.querySelector('#p');
    return new Promise(res => {
      let dist = 0, last = null, t0 = 0, done = false; const need = 2600;
      sv.style.touchAction = 'none';
      sv.onpointerdown = (e) => { sv.setPointerCapture(e.pointerId); last = ptIn(sv, e); if (!t0) t0 = performance.now(); };
      sv.onpointermove = (e) => {
        if (!last || done) return;
        const q = ptIn(sv, e); const d = Math.hypot(q.x - last.x, q.y - last.y); last = q;
        if (Math.abs(q.y - 124) > 70 || Math.abs(q.x - 200) > 160) return;
        dist += d;
        const t = Math.min(1, dist / need);
        murk.setAttribute('opacity', (0.85 * (1 - t)).toFixed(2));
        p.style.width = t * 100 + '%';
        if (Math.random() < 0.35) {
          const c = document.createElementNS(NS, 'circle');
          c.setAttribute('cx', q.x + rnd(-10, 10)); c.setAttribute('cy', q.y + rnd(-6, 6)); c.setAttribute('r', rnd(3, 8)); c.setAttribute('fill', '#fff'); c.setAttribute('opacity', '.8');
          bub.append(c); setTimeout(() => c.remove(), 600);
        }
        if (Math.random() < 0.05) sfx.splash();
        if (t >= 1) { done = true; const s = (performance.now() - t0) / 1000; res(s < 6 ? 3 : s < 10 ? 2 : 1); }
      };
      sv.onpointerup = () => { last = null; };
    });
  },

  // A knife sweeps across; tap when it is over the dotted guide.
  async chop({ step, sv, ctrls }) {
    const isOnion = step.food === 'onion';
    const x0 = 110, x1 = 290;
    const foodArt = isOnion
      ? `<ellipse cx="200" cy="190" rx="96" ry="52" fill="#9b3d7a"/><ellipse cx="200" cy="200" rx="90" ry="40" fill="#7a2c5f"/><path d="M120 186c40-24 120-24 160 0" stroke="#c06aa0" stroke-width="4" fill="none"/><ellipse cx="170" cy="172" rx="24" ry="8" fill="#fff" opacity=".3"/>`
      : `<path d="M96 196c20-34 180-38 210-8 6 6 4 14-4 16-60 14-150 18-200 8-8-2-10-10-6-16z" fill="#f6c25b"/><path d="M100 206c60 10 140 8 200-2" stroke="#e8a63a" stroke-width="6" fill="none"/><ellipse cx="170" cy="180" rx="40" ry="6" fill="#fff" opacity=".35"/>`;
    const n = step.cuts || 5;
    const guides = Array.from({ length: n }, (_, i) => x0 + (x1 - x0) * (i + 0.5) / n);
    sv.innerHTML = TOOLS.board() + `<g id="food">${foodArt}</g><g id="cuts"></g>` +
      guides.map((x, i) => `<path id="g${i}" d="M${x} 136v110" stroke="#3b2314" stroke-width="3" stroke-dasharray="6 6" opacity=".55"/>`).join('') +
      `<g id="knife"><rect x="-8" y="-118" width="16" height="44" rx="6" fill="#3b2314"/><path d="M-12 -76h24v88l-24 14z" fill="#dfe6ea"/><path d="M6 -76h6v88l-6 4z" fill="#b9c4cc"/></g>`;
    ctrls.innerHTML = `<button class="btn big" id="cut">Chop!</button>`;
    const knife = sv.querySelector('#knife'), cuts = sv.querySelector('#cuts');
    let t = 0, last = performance.now(), running = true, kx = x0, down = 0;
    const left = new Set(guides.map((_, i) => i));
    const errs = [];
    const loop = (now) => {
      if (!running) return;
      t += (now - last) / 1000; last = now;
      kx = 200 + Math.sin(t * 2.1) * 110;
      down = Math.max(0, down - 0.12);
      knife.setAttribute('transform', `translate(${kx} ${150 + down * 60})`);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    return new Promise(res => {
      const doCut = () => {
        if (!running) return;
        down = 1; sfx.chop();
        let best = -1, bd = 1e9;
        left.forEach(i => { const d = Math.abs(guides[i] - kx); if (d < bd) { bd = d; best = i; } });
        left.delete(best); errs.push(bd);
        sv.querySelector('#g' + best).setAttribute('opacity', '0');
        add(cuts, `<path d="M${kx} 140v100" stroke="${bd < 8 ? '#2a9d8f' : '#3b2314'}" stroke-width="4"/>`);
        if (!left.size) {
          running = false;
          const avg = errs.reduce((a, b) => a + b, 0) / errs.length;
          setTimeout(() => res(avg < 9 ? 3 : avg < 18 ? 2 : 1), 300);
        }
      };
      ctrls.querySelector('#cut').onclick = doCut;
      sv.onpointerdown = doCut;
    });
  },

  // Hold to blend; release when smooth.
  async blend({ step, sv, ctrls }) {
    const bits = step.bits || ['#e53b2c'];
    const chunks = Array.from({ length: 22 }, (_, i) => ({ x: rnd(150, 250), y: rnd(150, 225), r: rnd(10, 18), c: bits[i % bits.length] }));
    sv.innerHTML = TOOLS.blender() + `<path id="liq" d="M137 230h126l3-40H134z" fill="${step.color}" opacity="0"/><g id="ch">${chunks.map(c => `<circle cx="${c.x}" cy="${c.y}" r="${c.r}" fill="${c.c}"/>`).join('')}</g>`;
    ctrls.innerHTML = `<div class="bar"><div class="zone" style="left:72%;width:16%"></div><div class="fill" id="f"></div></div><button class="btn big" id="hold">Hold to blend</button>`;
    const ch = sv.querySelector('#ch'), liq = sv.querySelector('#liq'), f = ctrls.querySelector('#f'), btn = ctrls.querySelector('#hold');
    let p = 0, holding = false, last = 0, running = true, whir = 0;
    return new Promise(res => {
      const finish = () => { if (!running) return; running = false; holding = false; res(p >= 0.72 && p <= 0.88 ? 3 : p >= 0.6 && p <= 0.96 ? 2 : 1); };
      const loop = (now) => {
        if (!running) return;
        const dt = last ? (now - last) / 1000 : 0; last = now;
        if (holding) {
          p += dt * 0.32;
          whir += dt; if (whir > 0.22) { whir = 0; sfx.whir(); }
          ch.setAttribute('transform', `translate(${rnd(-3, 3)} ${rnd(-2, 2)})`);
          if (p >= 1.05) finish();
        }
        const t = Math.min(1, p / 0.8);
        [...ch.children].forEach((c, i) => c.setAttribute('r', Math.max(0, chunks[i].r * (1 - t))));
        liq.setAttribute('opacity', t.toFixed(2));
        liq.setAttribute('d', `M137 230h126l${3 + t * 9} ${-40 - t * 110}H${134 - t * 9}z`);
        f.style.width = Math.min(100, p * 100) + '%';
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      const on = (e) => { e.preventDefault(); if (running) holding = true; };
      const off = () => { if (holding) finish(); };
      btn.addEventListener('pointerdown', on); btn.addEventListener('pointerup', off); btn.addEventListener('pointerleave', off); btn.addEventListener('pointercancel', off);
      btn.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); holding = true; } });
      btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') off(); });
      btn.oncontextmenu = (e) => e.preventDefault();
    });
  },

  // Stir in circles.
  async stir({ step, sv, ctrls }) {
    const bowl = step.vessel === 'bowl';
    sv.innerHTML = (bowl ? TOOLS.bowl(step.from) : TOOLS.pot(step.from)) + `<g id="oil"></g>` +
      `<g id="spoon"><path d="M0 0l40 -120" stroke="#c98b55" stroke-width="12" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="16" ry="10" fill="#a66a3a"/></g>`;
    ctrls.innerHTML = `<div class="prog"><div id="p"></div></div>`;
    const sauce = sv.querySelector(bowl ? '.water' : '.sauce'), spoon = sv.querySelector('#spoon'), oil = sv.querySelector('#oil'), p = ctrls.querySelector('#p');
    const cx = 200, cy = 124, need = (step.turns || 4) * Math.PI * 2;
    spoon.setAttribute('transform', `translate(${cx + 60} ${cy})`);
    return new Promise(res => {
      let ang = null, acc = 0, t0 = 0, done = false, dropAt = 0.6;
      sv.style.touchAction = 'none';
      sv.onpointerdown = (e) => { sv.setPointerCapture(e.pointerId); const q = ptIn(sv, e); ang = Math.atan2((q.y - cy) * 3.5, q.x - cx); if (!t0) t0 = performance.now(); };
      sv.onpointermove = (e) => {
        const q = ptIn(sv, e);
        const x = Math.max(cx - 110, Math.min(cx + 110, q.x)), y = Math.max(cy - 22, Math.min(cy + 22, q.y));
        spoon.setAttribute('transform', `translate(${x} ${y})`);
        if (ang == null || done) return;
        const a = Math.atan2((q.y - cy) * 3.5, q.x - cx);
        let d = a - ang; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
        ang = a; acc += Math.min(Math.abs(d), 0.8);
        const t = Math.min(1, acc / need);
        sauce.setAttribute('fill', mix(step.from, step.to, t));
        p.style.width = t * 100 + '%';
        if (t > dropAt) { dropAt += 0.06; add(oil, `<ellipse cx="${rnd(110, 290)}" cy="${rnd(108, 140)}" rx="${rnd(5, 12)}" ry="${rnd(2, 4)}" fill="${bowl ? '#fff4d8' : '#ffb627'}" opacity=".8"/>`); }
        if (Math.random() < 0.03) sfx.sizzle();
        if (t >= 1) { done = true; const s = (performance.now() - t0) / 1000, n = step.turns || 4; res(s < n * 1.6 ? 3 : s < n * 3 ? 2 : 1); }
      };
      sv.onpointerup = () => { ang = null; };
    });
  },

  // Drag each item from the tray into the pot or bowl.
  async season({ step, sv, ctrls }) {
    sv.innerHTML = (BASES[step.base] || BASES.saucepot)() + `<g id="sp"></g>`;
    const sp = sv.querySelector('#sp');
    const items = shuffle(step.add);
    ctrls.innerHTML = `<div class="tray" id="tray">${items.map(id => `<div class="item" data-id="${id}" title="${id}">${icon(id)}</div>`).join('')}</div>`;
    const t0 = performance.now();
    return new Promise(res => {
      let left = items.length;
      ctrls.querySelectorAll('.item').forEach(el => makeDraggable(el, {
        onDrop: (x, y) => {
          if (!inRect(x, y, sv, 10)) return;
          const id = el.dataset.id; el.remove();
          sfx.splash();
          const col = SPRINKLE[id] || '#fff';
          if (id === 'cookedbeans') add(sp, beans(26, 200, 124, 100, 20));
          else if (id === 'chickenstock' || id === 'water') add(sp, `<ellipse cx="200" cy="124" rx="90" ry="18" fill="${col}" opacity=".45"/>`);
          else if (id === 'flour') add(sp, `<ellipse cx="200" cy="140" rx="80" ry="26" fill="#fff"/>`);
          else if (id === 'bay') add(sp, `<path d="M${rnd(150, 230)} ${rnd(110, 130)}q20-16 40 0q-20 12-40 0z" fill="#5f8f3e"/>`);
          else add(sp, Array.from({ length: 14 }, () => `<circle cx="${rnd(120, 280)}" cy="${rnd(104, 146)}" r="${rnd(2, 4.5)}" fill="${col}" stroke="#0002" stroke-width=".5"/>`).join(''));
          if (--left === 0) { const s = (performance.now() - t0) / 1000; setTimeout(() => res(s < items.length * 2.8 ? 3 : s < items.length * 5 ? 2 : 1), 300); }
        },
      }));
    });
  },

  // Turn the food when the needle is in the golden zone.
  async timing({ step, sv, ctrls }) {
    const C = { chicken: ['#f4b7a3', '#c8742a', '#3b2314'], plantain: ['#f7d77a', '#e8892c', '#3b2314'], puffpuff: ['#f3e2bf', '#d98b2b', '#4a2a14'] }[step.food] || ['#f7d77a', '#e8892c', '#3b2314'];
    const piece = (x, y, col, i) => step.food === 'chicken'
      ? `<g transform="translate(${x} ${y}) rotate(${i * 50 - 30})"><path d="M-30 -4c0-16 14-24 30-22s24 16 20 28c-2 6-8 10-14 10l12 10c4-2 8 0 8 4s-4 6-7 4c1 4-3 6-6 3-2-2-2-4 0-6l-14-10c-14 2-29-6-29-21z" fill="${col}"/></g>`
      : step.food === 'puffpuff'
        ? `<g transform="translate(${x} ${y})"><circle r="24" fill="${col}"/><ellipse cx="-8" cy="-9" rx="8" ry="5" fill="#fff" opacity=".35"/></g>`
        : `<g transform="translate(${x} ${y}) rotate(${i * 30 - 20})"><ellipse rx="30" ry="18" fill="${col}"/><ellipse rx="20" ry="11" fill="#fff" opacity=".18"/></g>`;
    sv.innerHTML = TOOLS.pan() + `<g id="food"></g><g id="sz"></g>`;
    ctrls.innerHTML = `<div class="bar" style="background:linear-gradient(90deg,${C[0]},${C[1]} 62%,${C[2]})"><div class="zone" style="left:54%;width:18%;background:#ffffff55;outline:3px solid #2a9d8f"></div><div class="needle" id="nd"></div></div><button class="btn big" id="go">Turn!</button>`;
    const food = sv.querySelector('#food'), nd = ctrls.querySelector('#nd'), sz = sv.querySelector('#sz');
    const rounds = step.rounds || 3, pos = [[120, 190], [180, 200], [240, 186]];
    const results = [];
    for (let r = 0; r < rounds; r++) {
      const score = await new Promise(res => {
        let p = 0, last = 0, running = true, hiss = 0;
        const speed = 0.36 + r * 0.06;
        const loop = (now) => {
          if (!running) return;
          const dt = last ? (now - last) / 1000 : 0; last = now;
          p += dt * speed;
          nd.style.left = Math.min(100, p * 100) + '%';
          const col = p < 0.63 ? mix(C[0], C[1], p / 0.63) : mix(C[1], C[2], (p - 0.63) / 0.37);
          food.lastElementChild?.querySelectorAll('path,circle,ellipse').forEach((el, k) => k === 0 && el.setAttribute('fill', col));
          hiss += dt; if (hiss > 0.6) { hiss = 0; sfx.sizzle(); add(sz, `<circle cx="${rnd(80, 290)}" cy="${rnd(160, 220)}" r="3" fill="#fff" opacity=".7"/>`); if (sz.children.length > 12) sz.firstElementChild.remove(); }
          if (p >= 1) { stop(1); return; }
          requestAnimationFrame(loop);
        };
        const stop = (s) => { running = false; res(s); };
        add(food, piece(...pos[r % 3], C[0], r));
        requestAnimationFrame(loop);
        ctrls.querySelector('#go').onclick = () => { if (!running) return; sfx.pop(); stop(p >= 0.54 && p <= 0.72 ? 3 : p >= 0.44 && p <= 0.8 ? 2 : 1); };
      });
      results.push(score);
      await sleep(350);
    }
    return Math.round(results.reduce((a, b) => a + b, 0) / results.length);
  },

  // Hold to raise the heat; keep it in the green zone until the bar fills.
  async simmer({ step, sv, ctrls }) {
    const [z0, z1] = step.zone || [0.3, 0.6];
    sv.innerHTML = `<rect x="90" y="284" width="220" height="16" rx="6" fill="#3b2314"/><g id="fl"></g>` + (BASES[step.base] || BASES.oilpot)() + `<g id="bb"></g>`;
    const fl = sv.querySelector('#fl'), bb = sv.querySelector('#bb');
    ctrls.innerHTML = `<div class="bar"><div class="zone" style="left:${z0 * 100}%;width:${(z1 - z0) * 100}%"></div><div class="needle" id="nd"></div></div>
      <div class="prog"><div id="p"></div></div><button class="btn big" id="heat">Hold for more heat</button>`;
    const nd = ctrls.querySelector('#nd'), p = ctrls.querySelector('#p'), btn = ctrls.querySelector('#heat');
    let heat = 0.1, prog = 0, holding = false, last = 0, running = true, t = 0, wob = 0, bt = 0;
    return new Promise(res => {
      const loop = (now) => {
        if (!running) return;
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt;
        wob += dt; if (wob > 1.2) { wob = 0; heat += rnd(-0.06, 0.06); }
        heat += (holding ? 0.42 : -0.26) * dt;
        heat = Math.max(0, Math.min(1, heat));
        nd.style.left = heat * 100 + '%';
        fl.innerHTML = TOOLS.flame(heat);
        const inZone = heat >= z0 && heat <= z1;
        if (inZone) prog += dt / 6; else if (heat > z1) prog = Math.max(0, prog - dt / 20);
        p.style.width = Math.min(100, prog * 100) + '%';
        nd.style.background = inZone ? '#2a9d8f' : heat > z1 ? '#d62839' : '#3b2314';
        bt += dt;
        if (heat > 0.2 && bt > 0.5 / heat) { bt = 0; const c = add(bb, `<circle cx="${rnd(100, 300)}" cy="${rnd(110, 138)}" r="${rnd(3, 3 + heat * 8)}" fill="#fff" opacity=".7"/>`); setTimeout(() => c.remove(), 500); if (heat > z1) sfx.sizzle(); }
        if (prog >= 1) { running = false; res(t < 9 ? 3 : t < 14 ? 2 : 1); return; }
        if (t > 24) { running = false; res(1); return; }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      const on = (e) => { e.preventDefault(); holding = true; };
      const off = () => { holding = false; };
      btn.addEventListener('pointerdown', on); btn.addEventListener('pointerup', off); btn.addEventListener('pointerleave', off); btn.addEventListener('pointercancel', off);
      btn.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); holding = true; } });
      btn.addEventListener('keyup', off);
      btn.oncontextmenu = (e) => e.preventDefault();
    });
  },

  // A pause while something happens on its own (dough rising).
  async rest({ step, sv, ctrls }) {
    sv.innerHTML = TOOLS.bowl('#efe0bd') + `<path id="cloth" fill="#ef5b3b"/><path id="stripe" stroke="#ffb627" stroke-width="6" stroke-dasharray="14 10" fill="none"/>`;
    ctrls.innerHTML = `<div class="prog"><div id="p"></div></div>`;
    const p = ctrls.querySelector('#p'), cloth = sv.querySelector('#cloth'), stripe = sv.querySelector('#stripe');
    const T = (step.seconds || 3) * 1000, t0 = performance.now();
    for (;;) {
      const k = Math.min(1, (performance.now() - t0) / T);
      p.style.width = k * 100 + '%';
      cloth.setAttribute('d', `M36 124Q200 ${96 - 110 * k} 364 124l-8 18Q200 ${118 - 100 * k} 44 142z`);
      stripe.setAttribute('d', `M60 126Q200 ${104 - 104 * k} 340 126`);
      if (k >= 1) break;
      await sleep(50);
    }
    sfx.good();
    return null;
  },

  // Drag the parts of the dish onto the plate.
  async plate({ step, sv, ctrls }) {
    sv.innerHTML = TOOLS.plate() + `<g id="on"></g>`;
    const on = sv.querySelector('#on');
    ctrls.innerHTML = `<div class="tray">${step.parts.map((p, i) => `<div class="item" data-p="${p}" data-i="${i}">${svg(PARTS[p](50, 55), '0 0 100 100')}</div>`).join('')}</div>`;
    return new Promise(res => {
      let left = step.parts.length;
      ctrls.querySelectorAll('.item').forEach(el => makeDraggable(el, {
        onDrop: (x, y) => {
          if (!inRect(x, y, sv)) return;
          const q = ptIn(sv, { clientX: x, clientY: y });
          const px = Math.max(90, Math.min(310, q.x)), py = Math.max(160, Math.min(235, q.y));
          add(on, PARTS[el.dataset.p](px, py, true)); el.remove(); sfx.pop();
          if (--left === 0) setTimeout(() => res(3), 500);
        },
      }));
    });
  },
};

// Plate parts drawn around (x, y).
const PARTS = {
  jollofscoop: (x, y, big) => { const s = big ? 1.6 : 1; return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 8c0-24 18-36 40-36s40 12 40 36c-10 8-70 8-80 0z" fill="#e8562a"/><path d="M-40 8c10 8 70 8 80 0-6 6-26 10-40 10s-34-4-40-10z" fill="#b83c17"/>${grains(30, 0, -6, 30, 14, '#ff8a4c')}${grains(5, 0, -6, 26, 12, '#3e9b48')}</g>`; },
  drumstick: (x, y, big) => drumstick(x, y, big ? -20 + Math.random() * 40 : -20, big ? 1.3 : 1),
  redredscoop: (x, y, big) => { const s = big ? 1.6 : 1; return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="40" ry="18" fill="#c2410c"/>${beans(10, 0, -2, 30, 10)}</g>`; },
  plantainslices: (x, y, big) => { const s = big ? 1.4 : 1; return `<g transform="translate(${x} ${y}) scale(${s})">${[[-18, -4], [0, 6], [18, -4], [-6, -12], [12, 10]].map(([a, b], i) => `<g transform="translate(${a} ${b}) rotate(${i * 30})"><ellipse rx="13" ry="8" fill="#e8892c"/><ellipse rx="9" ry="5" fill="#f6b04a"/></g>`).join('')}</g>`; },
  garisprinkle: (x, y, big) => { const s = big ? 1.5 : 1; return `<g transform="translate(${x} ${y}) scale(${s})">${Array.from({ length: 30 }, () => `<circle cx="${rnd(-26, 26).toFixed(1)}" cy="${rnd(-12, 12).toFixed(1)}" r="${rnd(1.2, 2.4).toFixed(1)}" fill="#fffef6" stroke="#d8cfb6" stroke-width=".5"/>`).join('')}</g>`; },
  puffball: (x, y, big) => { const s = big ? 1.3 : 1.4; return `<g transform="translate(${x} ${y}) scale(${s})"><circle r="16" fill="#c9731f"/><circle cx="-4" cy="-4" r="12" fill="#e39a3c"/><ellipse cx="-6" cy="-7" rx="5" ry="3" fill="#fff" opacity=".5"/></g>`; },
};

export { ICONS };
