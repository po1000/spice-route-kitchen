// The kitchen: a 1200×800 drawn stage scaled to fit the screen.
// Storage (cupboard, freezer, fridge, seasonings basket) opens with a tap and
// shows what you own. In cooking mode Aunty Ada asks you to fetch ingredients
// to the table, then each step opens a mini-game.
import { go } from '../nav.js';
import { recipeById } from '../data/recipes.js';
import { INGREDIENTS, STORAGE } from '../data/ingredients.js';
import { icon, dish, downArrow, aunty } from '../art.js';
import { topbar, esc, sleep, toast, modal, confetti, sayBox, starsRow, h } from '../ui.js';
import { state, save, count, readyToCook, consume, recordStars, playable } from '../state.js';
import { sfx } from '../audio.js';
import { runStep } from '../cooking/minigames.js';

const ORDER = Object.keys(INGREDIENTS);

export function kitchenScreen(app, params = {}) {
  const r = params.recipe ? recipeById(params.recipe) : null;
  const cooking = !!(params.cook && r && playable(r) && readyToCook(r));
  let alive = true;

  const screen = h(`<div class="kscreen"></div>`);
  screen.append(topbar(cooking ? `Cooking: ${esc(r.name)}` : 'My kitchen', () => leave()));
  screen.insertAdjacentHTML('beforeend', `
    <div class="rotate-tip">Tip: turn your phone sideways for a bigger kitchen.</div>
    <div class="kfit" id="kfit"><div class="stagebox" id="sbox"><div class="stage" id="stage">${sceneSVG()}
      <div class="wrap3d" id="w-cupboard" style="left:40px;top:40px;width:380px;height:210px">
        <div class="inside" style="inset:0;background:#fbe3b3;border-radius:10px;box-shadow:inset 0 0 0 8px #e9b45a">
          <div style="position:absolute;left:8px;right:8px;top:101px;height:10px;background:#e9b45a;border-radius:4px"></div>
          <div class="slots" data-s="cupboard" style="position:absolute;inset:8px 10px;display:flex;flex-wrap:wrap;align-content:space-around;gap:2px 6px"></div>
        </div>
        <div class="door l" style="left:0;top:0;width:190px;height:210px">${doorSVG(190, 210, 'r', '#f6c25b', '#e3a83c')}</div>
        <div class="door right" style="left:190px;top:0;width:190px;height:210px">${doorSVG(190, 210, 'l', '#f6c25b', '#e3a83c')}</div>
      </div>
      <div class="wrap3d" id="w-freezer" style="left:952px;top:98px;width:216px;height:150px">
        <div class="inside" style="inset:0;background:#e3f6fb;border-radius:12px;box-shadow:inset 0 0 0 7px #bfe0ea">
          <div class="slots" data-s="freezer" style="position:absolute;inset:14px;display:flex;flex-wrap:wrap;gap:4px;align-content:center;justify-content:center"></div>
          ${frost()}
        </div>
        <div class="door right" style="left:0;top:0;width:216px;height:150px">${fridgeDoorSVG(216, 150, 'FREEZER')}</div>
      </div>
      <div class="wrap3d" id="w-fridge" style="left:952px;top:254px;width:216px;height:338px">
        <div class="inside" style="inset:0;background:#f3fbfd;border-radius:12px;box-shadow:inset 0 0 0 7px #bfe0ea">
          ${[110, 220].map(y => `<div style="position:absolute;left:7px;right:7px;top:${y}px;height:6px;background:#bfe0ea"></div>`).join('')}
          <div style="position:absolute;left:30%;top:2px;width:40%;height:14px;border-radius:0 0 10px 10px;background:#fff6c4;box-shadow:0 0 30px 10px #fff6c488"></div>
          <div class="slots" data-s="fridge" style="position:absolute;inset:14px 10px;display:flex;flex-wrap:wrap;gap:6px 2px;align-content:flex-start;justify-content:center"></div>
        </div>
        <div class="door right" style="left:0;top:0;width:216px;height:338px">${fridgeDoorSVG(216, 338, '')}</div>
      </div>
      <div class="wrap3d" id="w-basket" style="left:596px;top:320px;width:160px;height:100px">
        <div class="bpanel" style="position:absolute;left:-46px;bottom:96px;width:252px;padding:10px;border-radius:22px;background:#fff8ea;box-shadow:0 6px 0 #0002;display:none">
          <div class="slots" data-s="basket" style="display:flex;flex-wrap:wrap;gap:2px;justify-content:center;min-height:66px"></div>
          <div style="position:absolute;left:50%;bottom:-12px;margin-left:-12px;border:12px solid transparent;border-top-color:#fff8ea;border-bottom:0"></div>
        </div>
        ${basketSVG()}
        <div class="door top" style="left:-6px;top:-6px;width:172px;height:34px">${basketLidSVG()}</div>
      </div>
      <div class="obj tapme" id="tap" style="left:178px;top:318px;width:90px;height:96px">${tapSVG()}</div>
      <div class="water" id="water" style="left:244px;top:364px;height:64px"></div>
      <div class="obj" id="steam" style="left:820px;top:240px;width:100px;height:110px;opacity:0;transition:opacity .6s">${steamSVG()}</div>
      <div class="obj tapme" id="stove" style="left:790px;top:330px;width:140px;height:90px"></div>
      <div class="tablestuff" id="table" style="left:300px;top:568px;width:600px;height:80px"></div>
    </div></div></div>
    <div class="khud" id="hud"></div>`);
  app.append(screen);

  const $ = (s) => screen.querySelector(s);
  const stage = $('#stage'), kfit = $('#kfit'), sbox = $('#sbox');

  // --- scaling ---
  const fit = () => {
    const W = kfit.clientWidth, H = kfit.clientHeight;
    let k = Math.min(W / 1200, H / 800);
    if (W < H) k = Math.min(H / 800, Math.max(k, 0.5));
    stage.style.transform = `scale(${k})`;
    sbox.style.width = 1200 * k + 'px'; sbox.style.height = 800 * k + 'px';
  };
  const ro = new ResizeObserver(fit); ro.observe(kfit); fit();

  // --- storage ---
  const taken = new Set();           // items moved to the table while cooking
  const pending = {};                 // deliveries not yet animated in
  for (const id of state.deliveries) pending[id] = (pending[id] || 0) + 1;
  const wraps = { cupboard: $('#w-cupboard'), freezer: $('#w-freezer'), fridge: $('#w-fridge'), basket: $('#w-basket') };

  function renderStorage(s) {
    const slots = stage.querySelector(`.slots[data-s="${s}"]`);
    const ids = ORDER.filter(id => INGREDIENTS[id].storage === s && count(id) > 0 && !taken.has(id));
    slots.innerHTML = ids.map(id => {
      const shown = count(id) - (pending[id] || 0);
      return `<div class="item" data-id="${id}" title="${esc(INGREDIENTS[id].short)}" style="${shown <= 0 ? 'visibility:hidden' : ''}">${icon(id)}${shown > 1 ? `<span class="n">${shown}</span>` : ''}</div>`;
    }).join('') || (s === 'basket' ? '<span style="font-weight:800;color:#7a5a43;padding:16px 4px">Empty basket</span>' : '');
  }
  Object.keys(wraps).forEach(renderStorage);

  const isOpen = (s) => wraps[s].classList.contains('open');
  function setOpen(s, open) {
    if (isOpen(s) === open) return;
    wraps[s].classList.toggle('open', open);
    if (s === 'basket') wraps.basket.querySelector('.bpanel').style.display = open ? 'block' : 'none';
    sfx.door();
  }
  const closeAll = (except) => Object.keys(wraps).forEach(s => s !== except && setOpen(s, false));

  let onItemTap = null, onStorageTap = null;
  for (const [s, w] of Object.entries(wraps)) {
    w.addEventListener('click', (e) => {
      const it = e.target.closest('.item');
      if (it && isOpen(s)) {
        if (onItemTap) onItemTap(it.dataset.id, it);
        else { sfx.pop(); it.classList.remove('wobble'); void it.offsetWidth; it.classList.add('wobble'); toast(`${esc(INGREDIENTS[it.dataset.id].name)}${count(it.dataset.id) > 1 ? ` × ${count(it.dataset.id)}` : ''}`); }
        return;
      }
      if (onStorageTap) onStorageTap(s);
      const willOpen = !isOpen(s);
      if (willOpen && s !== 'basket') closeAll(s);
      setOpen(s, willOpen);
    });
  }

  // --- playful props ---
  const water = $('#water');
  $('#tap').onclick = () => { water.classList.toggle('on'); water.classList.contains('on') ? sfx.splash() : sfx.tap(); };
  $('#stove').onclick = () => { const st = $('#steam'); st.style.opacity = st.style.opacity === '1' ? '0' : '1'; sfx.sizzle(); };
  stage.querySelector('#clock')?.addEventListener('click', () => { sfx.tap(); toast('Time to cook!'); });

  // --- HUD ---
  const hud = $('#hud');
  function setHud(text, buttons = [], mood) {
    hud.innerHTML = sayBox(text, mood) + `<div class="row" style="flex:none">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}" ${b.disabled ? 'disabled' : ''}>${b.label}</button>`).join('')}</div>`;
    hud.querySelectorAll('[data-i]').forEach(btn => btn.onclick = () => { sfx.tap(); buttons[+btn.dataset.i].onClick(); });
  }

  // --- flying items ---
  async function fly(id, from, to) {
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const f = h(`<div class="flyer">${icon(id)}</div>`);
    const size = 72;
    Object.assign(f.style, { left: a.left + a.width / 2 - size / 2 + 'px', top: a.top + a.height / 2 - size / 2 + 'px' });
    document.body.append(f);
    f.getBoundingClientRect();
    f.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(${Math.max(0.5, b.width / size)})`;
    await sleep(820);
    f.remove();
  }

  // --- arrow pointing at something on stage ---
  let arrowEl = null;
  function pointAt(s) {
    arrowEl?.remove(); arrowEl = null;
    Object.values(wraps).forEach(w => w.classList.remove('glow'));
    if (!s) return;
    const w = wraps[s];
    w.classList.add('glow');
    arrowEl = h(`<div class="arrow">${downArrow()}</div>`);
    const L = parseFloat(w.style.left), T = parseFloat(w.style.top), W = parseFloat(w.style.width);
    Object.assign(arrowEl.style, { left: L + W / 2 - 35 + 'px', top: Math.max(0, T - 76) + 'px' });
    if (s === 'basket') arrowEl.style.top = T - 70 + 'px';
    stage.append(arrowEl);
    w.scrollIntoView?.({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }

  // --- deliveries: new shopping flies into place ---
  async function deliver() {
    const groups = {};
    for (const id of state.deliveries) (groups[INGREDIENTS[id].storage] ||= []).push(id);
    setHud('Here comes your shopping! Watch where everything goes.', [], 'wow');
    const origin = $('#table');
    for (const [s, ids] of Object.entries(groups)) {
      if (!alive) return;
      closeAll(s); setOpen(s, true);
      await sleep(450);
      for (const id of ids) {
        if (!alive) return;
        const slot = stage.querySelector(`.slots[data-s="${s}"] .item[data-id="${id}"]`);
        if (!slot) continue;
        sfx.pop();
        await fly(id, origin, slot);
        pending[id]--;
        renderStorage(s);
        stage.querySelector(`.slots[data-s="${s}"] .item[data-id="${id}"]`)?.classList.add('wobble');
      }
      await sleep(700);
      setOpen(s, false);
      await sleep(300);
    }
    state.deliveries = []; save();
  }

  // --- leaving ---
  let cookingNow = false;
  async function leave() {
    if (cookingNow) {
      const ok = await modal({ title: 'Stop cooking?', body: '<p>Your ingredients stay safe in the kitchen, so you can start again any time.</p>', buttons: [{ label: 'Keep cooking', value: false }, { label: 'Stop', cls: 'ghost', value: true }] });
      if (!ok) return;
    }
    if (r) go('recipe', { id: r.id }); else go('book');
  }

  // --- hub mode ---
  function hubHud() {
    if (r && playable(r)) {
      const ready = readyToCook(r);
      const missing = r.ingredients.filter(i => count(i.id) <= 0).length;
      setHud(ready ? `You have everything for <b>${esc(r.name)}</b>. Ready when you are!` :
        `Tap the cupboard, fridge, freezer and spice basket to see your food. You still need ${missing} more for ${esc(r.name)}.`,
        ready ? [{ label: 'Start cooking', onClick: () => go('kitchen', { recipe: r.id, cook: true }) }, { label: 'Recipe', cls: 'ghost', onClick: () => go('recipe', { id: r.id }) }]
          : [{ label: 'Back to the market', onClick: () => go('recipe', { id: r.id }) }]);
    } else {
      setHud('This is your kitchen! Tap the cupboard, fridge, freezer and spice basket to peek inside. Try the tap and the stove too.',
        [{ label: 'Recipe book', onClick: () => go('book') }]);
    }
  }

  // --- cooking mode ---
  function waitFetch(id) {
    return new Promise(resolve => {
      const s = INGREDIENTS[id].storage;
      const say = `Get the <b>${esc(INGREDIENTS[id].short.toLowerCase())}</b> ${STORAGE[s].where}.`;
      setHud(say, [], 'happy');
      pointAt(isOpen(s) ? null : s);
      const glowItem = () => stage.querySelector(`.slots[data-s="${s}"] .item[data-id="${id}"]`)?.classList.add('glow');
      if (isOpen(s)) glowItem();
      onStorageTap = (tapped) => { if (tapped === s) { pointAt(null); setTimeout(glowItem, 50); } };
      onItemTap = async (tid, el) => {
        if (tid !== id) { sfx.bad(); toast(`That's the ${esc(INGREDIENTS[tid].short.toLowerCase())}. Find the ${esc(INGREDIENTS[id].short.toLowerCase())}!`); return; }
        onItemTap = null; onStorageTap = null;
        sfx.pop();
        el.classList.remove('glow');
        const slotOnTable = addToTable(id, true);
        await fly(id, el, slotOnTable);
        taken.add(id); renderStorage(s);
        slotOnTable.style.visibility = ''; slotOnTable.classList.add('wobble');
        resolve();
      };
    });
  }
  function addToTable(id, hidden) {
    const t = h(`<div class="item" title="${esc(INGREDIENTS[id].short)}">${icon(id)}</div>`);
    if (hidden) t.style.visibility = 'hidden';
    $('#table').append(t);
    return t;
  }

  async function cook() {
    cookingNow = true;
    const onTable = new Set();
    const scores = [];
    for (let i = 0; i < r.steps.length; i++) {
      if (!alive) return;
      const st = r.steps[i];
      const need = [...new Set([...(st.uses || []), ...(st.add || [])])].filter(id => INGREDIENTS[id] && !onTable.has(id));
      if (need.length) {
        for (const id of need) {
          if (!alive) return;
          await waitFetch(id);
          onTable.add(id);
          const s = INGREDIENTS[id].storage;
          const nextSame = need.slice(need.indexOf(id) + 1).some(n => INGREDIENTS[n].storage === s);
          if (!nextSame) setOpen(s, false);
        }
        await sleep(300);
      }
      pointAt(null);
      setHud(`Step ${i + 1} of ${r.steps.length}: <b>${esc(st.title)}</b>`, [], 'happy');
      await sleep(500);
      if (!alive) return;
      const score = await runStep(st, r);
      if (!alive) return;
      if (score != null) scores.push(score);
      if (['simmer', 'stir', 'season'].includes(st.type)) $('#steam').style.opacity = '1';
    }
    cookingNow = false;
    const avg = scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length);
    const stars = avg >= 2.5 ? 3 : avg >= 1.75 ? 2 : 1;
    consume(r);
    const res = recordStars(r.id, stars);
    sfx.win(); confetti(120);
    const unlockText = res.newly.length ? `<p><b>New recipe${res.newly.length > 1 ? 's' : ''} unlocked:</b> ${res.newly.map(x => esc(x.name)).join(', ')}!</p>` : '';
    const words = ['', 'Good effort! Practice makes perfect.', 'Delicious! Aunty is proud of you.', 'Perfect! Even the jollof judges would clap.'];
    const choice = await modal({
      art: `<div style="width:220px;margin:0 auto">${dish(r.dish)}</div>`,
      title: `${esc(r.name)} is ready!`,
      body: `<div class="bigstars">${starsRow(stars).replace(/^<span[^>]*>|<\/span>$/g, '')}</div><p>${words[stars]}</p>${unlockText}<p class="note">To cook it again, win more ingredients at the market.</p>`,
      buttons: [{ label: 'Recipe book', value: 'book' }, { label: 'Kitchen', cls: 'ghost', value: 'kitchen' }],
    });
    if (choice === 'book') go('book'); else go('kitchen', { recipe: r.id });
  }

  (async () => {
    if (state.deliveries.length) { await sleep(400); await deliver(); }
    if (!alive) return;
    if (cooking) {
      setHud(`Let's make <b>${esc(r.name)}</b>! I'll tell you what to fetch. Ready?`, [{ label: 'Let\'s cook!', onClick: () => cook() }], 'wow');
    } else hubHud();
  })();

  return () => { alive = false; ro.disconnect(); document.querySelectorAll('.flyer,.panelbg').forEach(e => e.remove()); };
}

// ---------- drawings ----------
function sceneSVG() {
  const tiles = [];
  for (let x = 0; x < 930; x += 46) for (let y = 300; y < 412; y += 38) tiles.push(`<rect x="${x + 2}" y="${y + 2}" width="42" height="34" rx="5" fill="${(x / 46 + y / 38) % 2 ? '#fdf6e9' : '#e8f4f1'}"/>`);
  const floor = [];
  for (let x = 0; x < 1200; x += 80) for (let y = 600; y < 800; y += 50) floor.push(`<rect x="${x}" y="${y}" width="80" height="50" fill="${(x / 80 + (y - 600) / 50) % 2 ? '#eaa66c' : '#f4b97f'}"/>`);
  const kente = (x) => `<g>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(i => `<rect x="${x}" y="${44 + i * 18}" width="58" height="18" fill="${['#ffb627', '#2a9d8f', '#c8402a', '#3b2314'][i % 4]}"/>${i % 2 ? `<rect x="${x + 8}" y="${48 + i * 18}" width="42" height="10" fill="#ffb627" opacity=".8"/>` : ''}`).join('')}</g>`;
  return `<svg viewBox="0 0 1200 800" width="1200" height="800" style="position:absolute;inset:0" aria-hidden="true">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd6f5"/><stop offset="1" stop-color="#fff1c1"/></linearGradient></defs>
    <rect width="1200" height="600" fill="#8fd3c4"/>
    <rect y="0" width="1200" height="24" fill="#7cc4b5"/>
    ${tiles.join('')}
    ${floor.join('')}
    <rect y="596" width="1200" height="8" fill="#c98b55"/>
    <!-- window -->
    <rect x="466" y="46" width="268" height="232" rx="18" fill="#fff"/>
    <rect x="482" y="62" width="236" height="200" rx="10" fill="url(#sky)"/>
    <circle cx="660" cy="110" r="26" fill="#ffd166"/>
    <path d="M482 230c40-30 80-18 120-6s80 0 116-14v52H482z" fill="#7cbf6a"/>
    <path d="M482 246c50-16 100-4 140 4s60-2 96-10v22H482z" fill="#5aa650"/>
    <path d="M540 236c-4-40 0-70 10-96" stroke="#8b5a3c" stroke-width="8" fill="none" stroke-linecap="round"/>
    <g fill="#3e9b48"><path d="M550 140c-30-10-48 4-56 16 20-8 36-8 56-16z"/><path d="M550 140c20-24 44-22 56-12-22 0-38 4-56 12z"/><path d="M550 140c-10-26 0-42 12-48-4 18-6 32-12 48z"/><path d="M550 140c26-4 40 10 44 24-14-12-28-18-44-24z"/></g>
    <rect x="596" y="62" width="8" height="200" fill="#fff"/><rect x="482" y="158" width="236" height="8" fill="#fff"/>
    <rect x="452" y="270" width="296" height="16" rx="8" fill="#f3e6cf"/>
    ${kente(430)}${kente(712)}
    <rect x="420" y="34" width="360" height="12" rx="6" fill="#8b5a3c"/>
    <!-- clock -->
    <g id="clock" style="cursor:pointer"><circle cx="840" cy="110" r="38" fill="#ef5b3b"/><circle cx="840" cy="110" r="30" fill="#fff8ea"/><path d="M840 110V88M840 110l14 8" stroke="#3b2314" stroke-width="5" stroke-linecap="round"/><circle cx="840" cy="110" r="4" fill="#3b2314"/></g>
    <!-- utensil rail -->
    <rect x="772" y="196" width="140" height="8" rx="4" fill="#8b5a3c"/>
    <g stroke="#3b2314" stroke-width="5" stroke-linecap="round" fill="none"><path d="M792 204v56"/><path d="M842 204v50"/><path d="M890 204v54"/></g>
    <ellipse cx="792" cy="270" rx="12" ry="16" fill="#c98b55"/><circle cx="842" cy="262" r="14" fill="#9aa3ad"/><path d="M880 256h20l-4 30h-12z" fill="#ef5b3b"/>
    <!-- counter -->
    <rect x="0" y="420" width="934" height="180" fill="#ef7f4f"/>
    ${[0, 1, 2, 3, 4].map(i => `<rect x="${16 + i * 184}" y="452" width="168" height="132" rx="14" fill="#f39a6d"/><rect x="${80 + i * 184}" y="468" width="40" height="10" rx="5" fill="#3b2314"/>`).join('')}
    <rect x="0" y="406" width="940" height="24" rx="6" fill="#fdf6e9"/><rect x="0" y="424" width="940" height="8" fill="#e6d8c2"/>
    <!-- sink -->
    <rect x="96" y="408" width="250" height="20" rx="8" fill="#b9c4cc"/><rect x="110" y="410" width="222" height="12" rx="6" fill="#7f8c96"/>
    <!-- mortar & pestle -->
    <path d="M382 360h86l-10 46h-66z" fill="#8b5a3c"/><ellipse cx="425" cy="360" rx="43" ry="10" fill="#a66a3a"/><rect x="430" y="306" width="14" height="62" rx="7" fill="#c98b55" transform="rotate(18 437 336)"/>
    <!-- stove -->
    <rect x="790" y="396" width="144" height="16" rx="6" fill="#3b2314"/>
    <rect x="804" y="330" width="116" height="70" rx="12" fill="#4a5560"/><rect x="792" y="340" width="18" height="12" rx="5" fill="#3b2314"/><rect x="914" y="340" width="18" height="12" rx="5" fill="#3b2314"/>
    <ellipse cx="862" cy="330" rx="62" ry="12" fill="#6b7783"/><ellipse cx="862" cy="332" rx="52" ry="8" fill="#e8562a"/>
    <!-- fridge body -->
    <rect x="940" y="86" width="240" height="514" rx="22" fill="#d2ebf1"/>
    <rect x="946" y="92" width="228" height="502" rx="18" fill="#e9f6f8"/>
    <rect x="958" y="596" width="30" height="10" rx="4" fill="#3b2314"/><rect x="1132" y="596" width="30" height="10" rx="4" fill="#3b2314"/>
    <!-- rug and table -->
    <ellipse cx="600" cy="770" rx="420" ry="30" fill="#c8402a" opacity=".85"/>
    <ellipse cx="600" cy="770" rx="380" ry="22" fill="#ffb627" opacity=".7"/>
    <rect x="320" y="680" width="26" height="110" rx="8" fill="#8f5a2e"/><rect x="854" y="680" width="26" height="110" rx="8" fill="#8f5a2e"/>
    <rect x="270" y="634" width="660" height="56" rx="20" fill="#a66a3a"/>
    <rect x="270" y="626" width="660" height="40" rx="18" fill="#c98b55"/>
    <path d="M300 640h600" stroke="#dba36d" stroke-width="5" stroke-linecap="round"/>
  </svg>`;
}

function doorSVG(w, h, knobSide, col, dark) {
  const kx = knobSide === 'r' ? w - 28 : 18;
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="12" fill="${col}"/>
    <rect x="16" y="16" width="${w - 32}" height="${h - 32}" rx="10" fill="none" stroke="${dark}" stroke-width="6"/>
    <path d="M30 30l30 0" stroke="#fff" stroke-width="5" opacity=".45" stroke-linecap="round"/>
    <rect x="${kx}" y="${h / 2 - 22}" width="10" height="44" rx="5" fill="#3b2314"/></svg>`;
}
function fridgeDoorSVG(w, h, text) {
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="16" fill="#f7fcfd"/>
    <rect x="${w - 10}" width="10" height="${h}" rx="5" fill="#d2ebf1"/>
    <rect x="18" y="${h > 200 ? 28 : h / 2 - 36}" width="12" height="72" rx="6" fill="#3b2314"/>
    ${text ? `<text x="${w / 2 + 10}" y="${h / 2 + 8}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="20" fill="#9fc6cf">${text}</text><g fill="#bfe0ea"><path d="M${w / 2 + 10} ${h / 2 + 22}l6 10-6 10-6-10z"/></g>` : `
      <rect x="70" y="70" width="64" height="44" rx="6" fill="#ffd166" transform="rotate(-5 102 92)"/><text x="102" y="98" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="14" fill="#3b2314" transform="rotate(-5 102 92)">shopping</text>
      <circle cx="102" cy="66" r="7" fill="#ef5b3b"/>
      <circle cx="160" cy="150" r="16" fill="#2a9d8f"/><circle cx="150" cy="180" r="12" fill="#ef5b3b"/><rect x="60" y="200" width="70" height="56" rx="8" fill="#fff" stroke="#e3e3e3" stroke-width="3" transform="rotate(4 95 228)"/>
      <path d="M72 238c8-14 16-14 22-4s14 10 24-6" stroke="#2a9d8f" stroke-width="4" fill="none" transform="rotate(4 95 228)"/>`}
    <path d="M${w - 30} 20v${h - 40}" stroke="#fff" stroke-width="5" opacity=".8" stroke-linecap="round"/></svg>`;
}
function frost() {
  return `<svg viewBox="0 0 216 150" width="216" height="150" style="position:absolute;inset:0;pointer-events:none"><g fill="#fff" opacity=".8"><path d="M8 8h200v10c-10 6-16 0-24 6s-14-2-22 4-16-4-26 2-12-2-22 2-18-6-30 0-18-4-28 2-18-6-28-2-14-4-20 0z"/></g></svg>`;
}
function basketSVG() {
  const weave = [];
  for (let x = 8; x < 152; x += 18) weave.push(`<path d="M${x} 30v62" stroke="#a66a3a" stroke-width="4"/>`);
  for (let y = 40; y < 94; y += 14) weave.push(`<path d="M6 ${y}q74 10 148 0" stroke="#e0b075" stroke-width="5" fill="none"/>`);
  return `<svg viewBox="0 0 160 100" width="160" height="100" style="position:absolute;inset:0"><path d="M2 26h156l-10 70a8 8 0 0 1-8 4H20a8 8 0 0 1-8-4z" fill="#c98b55"/>${weave.join('')}
    <path d="M30 26c0-30 100-30 100 0" stroke="#8b5a3c" stroke-width="7" fill="none"/></svg>`;
}
function basketLidSVG() {
  return `<svg viewBox="0 0 172 34" width="172" height="34"><rect y="6" width="172" height="26" rx="13" fill="#e0b075"/><rect y="6" width="172" height="10" rx="5" fill="#f0cb92"/>
    ${[20, 46, 72, 98, 124, 150].map(x => `<path d="M${x} 10v18" stroke="#c98b55" stroke-width="4"/>`).join('')}
    <rect x="70" y="0" width="32" height="12" rx="6" fill="#ef5b3b"/></svg>`;
}
function tapSVG() {
  return `<svg viewBox="0 0 90 96" width="90" height="96"><rect x="20" y="70" width="40" height="22" rx="6" fill="#9aa3ad"/><rect x="32" y="10" width="16" height="64" rx="8" fill="#b9c4cc"/>
    <path d="M40 16h30a10 10 0 0 1 10 10v20" stroke="#b9c4cc" stroke-width="14" fill="none" stroke-linecap="round"/>
    <rect x="22" y="2" width="36" height="12" rx="6" fill="#2a9d8f"/><circle cx="40" cy="8" r="4" fill="#fff"/></svg>`;
}
function steamSVG() {
  return `<svg viewBox="0 0 100 110" width="100" height="110"><g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85">
    <path d="M30 100c-12-16 12-24 0-44s10-28 2-44"><animate attributeName="opacity" values="0;1;0" dur="2s" repeatCount="indefinite"/></path>
    <path d="M62 100c-12-16 12-24 0-44s10-28 2-44"><animate attributeName="opacity" values="1;0;1" dur="2s" repeatCount="indefinite"/></path></g></svg>`;
}
