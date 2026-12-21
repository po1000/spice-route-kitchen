import { go } from '../nav.js';
import { recipeById, PUZZLE_NAMES } from '../data/recipes.js';
import { INGREDIENTS } from '../data/ingredients.js';
import { icon } from '../art.js';
import { topbar, esc, modal, confetti, h } from '../ui.js';
import { addItems } from '../state.js';
import { sfx } from '../audio.js';
import { match3 } from '../puzzles/match3.js';
import { sudoku } from '../puzzles/sudoku.js';
import { riddle } from '../puzzles/riddle.js';
import { wordsearch } from '../puzzles/wordsearch.js';
import { crossword } from '../puzzles/crossword.js';
import { wordmaker } from '../puzzles/wordmaker.js';
import { mapquiz } from '../puzzles/mapquiz.js';

const MODS = { match3, sudoku, riddle, wordsearch, crossword, wordmaker, mapquiz };

export function puzzleScreen(app, { recipe, bundle }) {
  const r = recipeById(recipe);
  const b = r.bundles[bundle];
  const names = b.items.map(id => INGREDIENTS[id].short);
  app.append(topbar(esc(b.stall), () => go('recipe', { id: r.id }),
    `<button class="btn ghost" id="fresh" style="min-height:44px;font-size:16px;padding:6px 16px">New puzzle</button>`));
  const wrap = h(`<main class="pzwrap">
    <div class="pzhead"><div class="goal"><b id="gtitle">${PUZZLE_NAMES[b.puzzle]}</b><span id="gtext"></span></div>
      <div class="reward" title="Prize: ${esc(names.join(', '))}">${b.items.map(icon).join('')}</div></div>
    <div class="pzbody" id="pzbody"></div>
  </main>`);
  app.append(wrap);
  const body = wrap.querySelector('#pzbody');
  let stop = null, won = false;

  const ctx = {
    setGoal(title, text) { wrap.querySelector('#gtitle').textContent = title; wrap.querySelector('#gtext').innerHTML = text; },
    async win() {
      if (won) return; won = true;
      sfx.win(); confetti();
      await modal({
        art: `<div class="reward" style="justify-content:center">${b.items.map(icon).join('')}</div>`,
        title: 'Sold to you!',
        body: `<p>The seller wraps up your <b>${esc(listText(names))}</b>. Let's put ${b.items.length > 1 ? 'them' : 'it'} away in the kitchen.</p>`,
        buttons: [{ label: 'Take it home', value: 1 }],
      });
      addItems(b.items);
      go('kitchen', { recipe: r.id, delivered: true });
    },
    async lose(msg) {
      sfx.bad();
      const again = await modal({ title: 'So close!', body: `<p>${msg}</p>`, buttons: [{ label: 'Try again', value: true }, { label: 'Back to stalls', cls: 'ghost', value: false }] });
      if (again) start(); else go('recipe', { id: r.id });
    },
  };
  function start() {
    try { stop?.(); } catch { }
    body.innerHTML = '';
    won = false;
    stop = MODS[b.puzzle](body, ctx);
  }
  wrap.parentElement.querySelector('#fresh').onclick = () => { sfx.tap(); start(); };
  start();
  return () => { try { stop?.(); } catch { } };
}

const listText = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
