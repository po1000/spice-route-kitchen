import { MAPS } from '../data/maps.js';
import { shuffle, esc, sleep, pick } from '../ui.js';
import { sfx } from '../audio.js';

export function mapquiz(body, ctx) {
  const M = pick(MAPS);
  const [target, ...others] = shuffle(M.cities);
  const opts = shuffle([target, ...others.slice(0, 3)]);
  ctx.setGoal(`Where in ${esc(M.country)}?`, 'Which city is the red pin showing?');
  // Keep labels inside the 320 box.
  const lx = Math.min(Math.max(target.x, 60), 260), ly = target.y < 60 ? target.y + 34 : target.y - 18;
  body.innerHTML = `<div class="mapq"><svg viewBox="0 0 320 320">
      <path class="land" d="${M.path}"/>
      ${M.cities.filter(c => c !== target).map(c => `<circle cx="${c.x}" cy="${c.y}" r="3.5" fill="#7b4a2d" opacity=".45"/>`).join('')}
      <circle class="ring" cx="${target.x}" cy="${target.y}" r="10"/>
      <circle class="ping" cx="${target.x}" cy="${target.y}" r="8"/>
      <text class="label" id="lbl" x="${lx}" y="${ly}" text-anchor="middle" opacity="0" paint-order="stroke" stroke="#fff" stroke-width="5">${esc(target.name)}</text>
    </svg></div>
    <p style="font-weight:700;text-align:center;max-width:560px;margin:0">${esc(M.country)}: ${esc(M.fact)}</p>
    <div class="choices">${opts.map(o => `<button class="btn" data-o="${esc(o.name)}">${esc(o.name)}</button>`).join('')}</div>`;
  let done = false;
  body.querySelectorAll('[data-o]').forEach(b => b.onclick = async () => {
    if (done || b.classList.contains('wrong')) return;
    if (b.dataset.o === target.name) {
      done = true; b.classList.add('right'); sfx.good();
      body.querySelector('#lbl').setAttribute('opacity', 1);
      await sleep(1200); ctx.win();
    } else { b.classList.add('wrong'); sfx.bad(); }
  });
}
