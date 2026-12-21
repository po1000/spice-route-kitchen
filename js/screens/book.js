import { go } from '../nav.js';
import { RECIPES } from '../data/recipes.js';
import { dish, lock, star, potGlyph } from '../art.js';
import { topbar, starsRow, esc, toast } from '../ui.js';
import { state, totalStars, isUnlocked, playable } from '../state.js';
import { sfx } from '../audio.js';

export function bookScreen(app) {
  const total = totalStars();
  app.append(topbar('Recipe book', () => go('title'),
    `<span class="pill" title="Stars earned">${star(true)} ${total}</span>
     <button class="icon-btn" id="tokitchen" aria-label="Open my kitchen">${potGlyph()}</button>`));
  const main = document.createElement('main');
  main.className = 'wrap';
  main.innerHTML = `
    <p style="max-width:62ch;font-weight:700">Two dishes are ready to cook. Earn stars by cooking well to unlock the rest of the book.</p>
    <div class="grid">${RECIPES.map(card).join('')}</div>`;
  app.append(main);
  app.querySelector('#tokitchen').onclick = () => { sfx.pop(); go('kitchen', {}); };
  main.querySelectorAll('.card').forEach(c => c.onclick = () => {
    const r = RECIPES.find(x => x.id === c.dataset.id);
    if (!isUnlocked(r)) { sfx.bad(); toast(`Earn ${r.unlock} stars to unlock ${esc(r.name)}`); return; }
    sfx.pop(); go('recipe', { id: r.id });
  });
}

function card(r) {
  const open = isUnlocked(r);
  const best = state.stars[r.id] || 0;
  return `<button class="card ${open ? '' : 'locked'}" data-id="${r.id}" aria-label="${esc(r.name)}${open ? '' : ', locked'}">
    <div class="thumb">${dish(r.dish)}</div>
    ${open && !playable(r) ? '<span class="tag">Coming soon</span>' : ''}
    ${open ? '' : `<div class="lock">${lock()}<span>${star(true).replace('<svg', '<svg style="width:20px;height:20px;display:inline-block;vertical-align:-3px"')} ${r.unlock} to unlock</span></div>`}
    <h3>${esc(r.name)}</h3>
    <span class="where">${esc(r.country)} · ${esc(r.diet)}</span>
    ${open && playable(r) ? starsRow(best) : ''}
  </button>`;
}
