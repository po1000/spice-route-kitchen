import { go } from '../nav.js';
import { recipeById, PUZZLE_NAMES, PUZZLE_COLORS } from '../data/recipes.js';
import { INGREDIENTS, STORAGE } from '../data/ingredients.js';
import { dish, icon, PUZZLE_GLYPH, potGlyph } from '../art.js';
import { topbar, starsRow, esc, sayBox } from '../ui.js';
import { state, has, bundleDone, readyToCook, playable } from '../state.js';
import { sfx } from '../audio.js';

export function recipeScreen(app, { id }) {
  const r = recipeById(id);
  app.append(topbar(esc(r.name), () => go('book'),
    `<button class="icon-btn" id="tokitchen" aria-label="Open my kitchen">${potGlyph()}</button>`));
  const ready = playable(r) && readyToCook(r);
  const main = document.createElement('main');
  main.className = 'wrap';
  main.innerHTML = `<div class="recipe">
    <section>
      <div class="hero">
        <div class="dish">${dish(r.dish)}</div>
        <div class="flagline"><span class="chip">${esc(r.country)}</span><span class="chip">${esc(r.region)}</span><span class="chip">${esc(r.diet)}</span>${r.serves ? `<span class="chip">${esc(r.serves)}</span>` : ''}${r.time ? `<span class="chip">${esc(r.time)}</span>` : ''}</div>
        <p style="font-size:18px;font-weight:700;margin-top:10px">${esc(r.blurb)}</p>
        ${playable(r) ? `<div class="row" style="justify-content:flex-start;align-items:center">Best: ${starsRow(state.stars[r.id] || 0)}</div>` : ''}
      </div>
      <div class="box" style="margin-top:22px">
        <h3>In the culture</h3>
        <div class="culture">${r.culture.map(p => `<p>${esc(p)}</p>`).join('')}</div>
      </div>
      ${playable(r) ? `<details class="box" open><summary><h3 style="display:inline">The real recipe</h3></summary>
        <ol class="method">${r.method.map(m => `<li>${esc(m)}</li>`).join('')}</ol>
        ${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}
      </details>` : ''}
    </section>
    <section>
      ${playable(r) ? playableParts(r, ready) : comingSoon(r)}
    </section>
  </div>`;
  app.append(main);
  app.querySelector('#tokitchen').onclick = () => { sfx.pop(); go('kitchen', { recipe: r.id }); };
  main.querySelectorAll('[data-bundle]').forEach(b => b.onclick = () => { sfx.pop(); go('puzzle', { recipe: r.id, bundle: +b.dataset.bundle }); });
  main.querySelector('#cook')?.addEventListener('click', () => { sfx.pop(); go('kitchen', { recipe: r.id, cook: true }); });
  main.querySelector('#kit')?.addEventListener('click', () => { sfx.pop(); go('kitchen', { recipe: r.id }); });
}

function playableParts(r, ready) {
  const got = r.ingredients.filter(i => has(i.id)).length;
  return `
    <div class="box">
      <h3>Ingredients <span class="chip">${got} of ${r.ingredients.length} in your kitchen</span></h3>
      <ul class="ing">${r.ingredients.map(i => `<li class="${has(i.id) ? 'have' : ''}">${icon(i.id)}<span><b>${esc(INGREDIENTS[i.id].short)}</b><span class="q">${esc(i.qty)}</span></span>${has(i.id) ? '<span class="tick" aria-label="In your kitchen">✓</span>' : ''}</li>`).join('')}</ul>
      ${r.extras ? `<p class="note" style="margin-top:10px">${esc(r.extras)}</p>` : ''}
    </div>
    <div class="box">
      <h3>Market stalls</h3>
      <p class="note">Each stall sells its ingredients for one puzzle. Win it and they go straight to your kitchen.</p>
      <div class="stalls">${r.bundles.map((b, i) => stall(b, i)).join('')}</div>
    </div>
    <div class="box">
      ${ready ? sayBox('Everything is in the kitchen. Wash your hands, let\'s cook!', 'wow') : sayBox(`Visit the stalls to fill your kitchen. You still need ${r.ingredients.length - got} ingredient${r.ingredients.length - got === 1 ? '' : 's'}.`)}
      <div class="actions" style="margin-top:14px">
        <button class="btn big" id="cook" ${ready ? '' : 'disabled'}>Start cooking</button>
        <button class="btn big ghost" id="kit">See my kitchen</button>
      </div>
    </div>
`;
}

function stall(b, i) {
  const done = bundleDone(b);
  return `<div class="stall">
    <div class="pz" style="background:${PUZZLE_COLORS[b.puzzle]};color:${PUZZLE_COLORS[b.puzzle]}">${PUZZLE_GLYPH[b.puzzle]()}</div>
    <div><b>${esc(b.stall)}</b><small>${PUZZLE_NAMES[b.puzzle]} for ${b.items.map(id => esc(INGREDIENTS[id].short)).join(', ')}</small>
      <div class="reward">${b.items.map(icon).join('')}</div></div>
    ${done ? '<span class="done">Bought ✓</span>' : `<button class="btn" data-bundle="${i}">Play</button>`}
  </div>`;
}

function comingSoon(r) {
  return `<div class="box">
    <h3>What goes in it</h3>
    <ul class="method">${r.shopping.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
  </div>
  <div class="box">${sayBox(`You unlocked ${esc(r.name)}! Its market stalls and kitchen steps are still being prepared. Come back soon.`, 'wow')}</div>`;
}
