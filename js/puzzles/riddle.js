import { RIDDLES } from '../data/content.js';
import { shuffle, esc, sleep } from '../ui.js';
import { sfx } from '../audio.js';

let last = [];
export function riddle(body, ctx) {
  const pool = RIDDLES.filter(r => !last.includes(r.q));
  const R = shuffle(pool)[0];
  last = [R.q, ...last].slice(0, 6);
  ctx.setGoal('Answer the riddle', 'Pick the right answer to buy the goods.');
  body.innerHTML = `<div class="riddle">${esc(R.q)}</div>
    <div class="choices">${shuffle(R.opts).map(o => `<button class="btn" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
  let done = false;
  body.querySelectorAll('[data-o]').forEach(b => b.onclick = async () => {
    if (done || b.classList.contains('wrong')) return;
    if (b.dataset.o === R.a) {
      done = true; b.classList.add('right'); sfx.good();
      await sleep(700); ctx.win();
    } else { b.classList.add('wrong'); sfx.bad(); }
  });
}
