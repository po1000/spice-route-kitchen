// Tiny screen router. Each screen is fn(appEl, params) -> optional cleanup fn.
const screens = {};
let cleanup = null;
export let current = { name: '', params: {} };
export const register = (name, fn) => { screens[name] = fn; };
export function go(name, params = {}) {
  try { cleanup?.(); } catch (e) { console.error(e); }
  cleanup = null;
  document.querySelector('#overlay').innerHTML = '';
  const app = document.querySelector('#app');
  app.innerHTML = '';
  window.scrollTo(0, 0);
  current = { name, params };
  cleanup = screens[name](app, params) || null;
}
