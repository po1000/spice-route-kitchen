// Make words from the letters of a themed word.
import { LETTER_SETS } from '../data/wordbank.js';
import { HINT_BLOCK } from '../data/content.js';
import { shuffle, pick, esc } from '../ui.js';
import { sfx } from '../audio.js';

export function wordmaker(body, ctx) {
  const set = pick(LETTER_SETS);
  const valid = new Set(set.valid);
  const target = Math.min(6, Math.floor(valid.size / 4));
  let letters = shuffle([...set.word]);
  let picked = [];
  const found = [];
  ctx.setGoal('Make words', `Make <b>${target}</b> words of 3 or more letters from <b>${esc(set.word)}</b>. ${esc(set.hint)}.`);
  body.innerHTML = `<div class="wordslot" id="slot" aria-live="polite"></div>
    <div class="letters" id="lt"></div>
    <div class="row"><button class="btn ghost" id="del">Delete</button><button class="btn ghost" id="shuf">Shuffle</button><button class="btn teal" id="ent">Enter</button></div>
    <div class="meter" aria-hidden="true"><div id="mt"></div></div>
    <div class="found" id="fd"></div>
    <div class="row"><button class="btn ghost" id="hint">Hint</button></div>`;
  const $ = (s) => body.querySelector(s);
  function draw() {
    $('#lt').innerHTML = letters.map((l, i) => `<button data-i="${i}" class="${picked.includes(i) ? 'used' : ''}" aria-label="Letter ${l}">${l}</button>`).join('');
    $('#slot').textContent = picked.map(i => letters[i]).join('') || ' ';
    $('#fd').innerHTML = found.map(w => `<span>${esc(w.toUpperCase())}</span>`).join('');
    $('#mt').style.width = Math.min(100, found.length / target * 100) + '%';
  }
  $('#lt').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; if (picked.includes(i)) return; picked.push(i); sfx.tap(); draw(); };
  $('#del').onclick = () => { picked.pop(); draw(); };
  $('#shuf').onclick = () => { const word = picked.map(i => letters[i]); letters = shuffle(letters); picked = []; void word; sfx.tap(); draw(); };
  function enter() {
    const w = picked.map(i => letters[i]).join('').toLowerCase();
    picked = [];
    if (w.length < 3) { sfx.bad(); draw(); return; }
    if (found.includes(w)) { sfx.bad(); flash('Already found!'); }
    else if (valid.has(w)) {
      found.push(w); sfx.good();
      if (found.length >= target) { draw(); setTimeout(() => ctx.win(), 400); return; }
    } else { sfx.bad(); flash('Not in our word list'); }
    draw();
  }
  function flash(msg) { const s = $('#slot'); s.textContent = msg; s.classList.add('wobble'); setTimeout(() => { s.classList.remove('wobble'); draw(); }, 900); }
  $('#ent').onclick = enter;
  $('#hint').onclick = () => {
    const opts = set.valid.filter(w => !found.includes(w) && !HINT_BLOCK.has(w) && w.length >= 3 && w.length <= 5);
    if (!opts.length) return;
    const w = pick(opts);
    flash(`Try: ${w[0].toUpperCase()}${'_ '.repeat(w.length - 1).trim()}`);
  };
  const key = (e) => {
    if (e.key === 'Enter') { enter(); return; }
    if (e.key === 'Backspace') { picked.pop(); draw(); return; }
    const k = e.key.toUpperCase();
    if (/^[A-Z]$/.test(k)) {
      const i = letters.findIndex((l, j) => l === k && !picked.includes(j));
      if (i >= 0) { picked.push(i); sfx.tap(); draw(); }
    }
  };
  addEventListener('keydown', key);
  draw();
  return () => removeEventListener('keydown', key);
}
