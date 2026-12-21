// Saved progress. Lives in localStorage (and in Claude's hot-reload snapshot
// when the page is hosted as an artifact). Keep KEY and field names stable.
import { RECIPES } from './data/recipes.js';

const KEY = 'spice-route-kitchen-v1';
const fresh = () => ({ v: 1, inv: {}, stars: {}, deliveries: [], sound: true, seenIntro: false, cooked: {} });

export const state = fresh();

export function loadState(hotData) {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { saved = null; }
  if (!saved && hotData && hotData.v === 1) saved = hotData;
  if (saved && saved.v === 1) Object.assign(state, fresh(), saved);
  window.claude?.hot?.snapshot?.(() => state);
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: keep in memory */ }
}

export const has = (id) => (state.inv[id] || 0) > 0;
export const count = (id) => state.inv[id] || 0;

export function addItems(ids) {
  for (const id of ids) {
    state.inv[id] = (state.inv[id] || 0) + 1;
    state.deliveries.push(id);
  }
  save();
}

export function consume(recipe) {
  const used = new Set(recipe.ingredients.map(i => i.id));
  for (const id of used) if (state.inv[id] > 0) state.inv[id]--;
  save();
}

export const totalStars = () => Object.values(state.stars).reduce((a, b) => a + b, 0);
export const isUnlocked = (r) => totalStars() >= (r.unlock || 0);
export const playable = (r) => Array.isArray(r.steps) && r.steps.length > 0;
export const bundleDone = (b) => b.items.every(has);
export const readyToCook = (r) => r.ingredients.every(i => has(i.id));

export function recordStars(recipeId, n) {
  const before = totalStars();
  const unlockedBefore = RECIPES.filter(isUnlocked).map(r => r.id);
  state.stars[recipeId] = Math.max(state.stars[recipeId] || 0, n);
  state.cooked[recipeId] = (state.cooked[recipeId] || 0) + 1;
  save();
  const newly = RECIPES.filter(r => isUnlocked(r) && !unlockedBefore.includes(r.id));
  return { gained: totalStars() - before, newly };
}

export function resetAll() {
  Object.assign(state, fresh());
  save();
}
