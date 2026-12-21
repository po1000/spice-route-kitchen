// Shared UI helpers.
import { star, aunty, backArrow, speaker } from './art.js';
import { state } from './state.js';
import { toggleSound, sfx } from './audio.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const sleep = (ms) => new Promise(r => setTimeout(r, ms));
export const rand = (n) => Math.floor(Math.random() * n);
export const pick = (a) => a[rand(a.length)];
export function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export const starsRow = (n, max = 3) => `<span class="stars" aria-label="${n} of ${max} stars">${Array.from({ length: max }, (_, i) => star(i < n)).join('')}</span>`;

export const sayBox = (text, mood) => `<div class="say"><div class="face">${aunty(mood)}</div><div class="bubble">${text}</div></div>`;

export function topbar(title, onBack, extra = '') {
  const el = h(`<header class="topbar">
    ${onBack ? `<button class="icon-btn" id="back" aria-label="Back">${backArrow()}</button>` : ''}
    <h2>${title}</h2>${extra}
    <button class="icon-btn" id="snd" aria-label="Sound on or off">${speaker(state.sound)}</button>
  </header>`);
  if (onBack) el.querySelector('#back').onclick = () => { sfx.tap(); onBack(); };
  el.querySelector('#snd').onclick = (e) => { e.currentTarget.innerHTML = speaker(toggleSound()); };
  return el;
}

export function toast(msg, ms = 2200) {
  const t = h(`<div class="toast">${msg}</div>`);
  $('#toasts').append(t);
  setTimeout(() => t.remove(), ms);
}

// modal({art, title, body, buttons:[{label, cls, value}]}) -> Promise<value>
export function modal({ art = '', title = '', body = '', buttons = [{ label: 'OK', value: true }] }) {
  return new Promise(resolve => {
    const m = h(`<div class="modal" role="dialog" aria-modal="true"><div class="m">
      ${art ? `<div class="art">${art}</div>` : ''}
      ${title ? `<h2>${title}</h2>` : ''}<div>${body}</div>
      <div class="row">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${b.label}</button>`).join('')}</div>
    </div></div>`);
    $('#overlay').append(m);
    m.querySelectorAll('[data-i]').forEach(btn => btn.onclick = () => { sfx.tap(); m.remove(); resolve(buttons[+btn.dataset.i].value); });
    m.querySelector('[data-i]')?.focus();
  });
}

export function confetti(n = 70) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cols = ['#ef5b3b', '#ffb627', '#2a9d8f', '#9b3d7a', '#3d7ab8', '#fff'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = pick(cols);
    c.style.animationDuration = 1.6 + Math.random() * 1.6 + 's';
    c.style.animationDelay = Math.random() * 0.5 + 's';
    document.body.append(c);
    setTimeout(() => c.remove(), 4000);
  }
}

// Pointer-drag helper for items: calls onDrop(x, y) in client coordinates.
export function makeDraggable(el, { onStart, onMove, onDrop } = {}) {
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const r = el.getBoundingClientRect();
    const ghost = el.cloneNode(true);
    Object.assign(ghost.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', zIndex: 500, pointerEvents: 'none', transform: 'scale(1.15)' });
    document.body.append(ghost);
    el.style.opacity = '.3';
    const dx = e.clientX - r.left, dy = e.clientY - r.top;
    onStart?.();
    const move = (ev) => { ghost.style.left = ev.clientX - dx + 'px'; ghost.style.top = ev.clientY - dy + 'px'; onMove?.(ev.clientX, ev.clientY); };
    const up = (ev) => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      ghost.remove(); el.style.opacity = '';
      onDrop?.(ev.clientX, ev.clientY);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
}

export const inRect = (x, y, el, pad = 0) => { const r = el.getBoundingClientRect(); return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; };
