import { register, go } from './nav.js';
import { loadState } from './state.js';
import { titleScreen } from './screens/title.js';
import { bookScreen } from './screens/book.js';
import { recipeScreen } from './screens/recipe.js';
import { puzzleScreen } from './screens/puzzle.js';
import { kitchenScreen } from './screens/kitchen.js';

register('title', titleScreen);
register('book', bookScreen);
register('recipe', recipeScreen);
register('puzzle', puzzleScreen);
register('kitchen', kitchenScreen);

function start(hotData) {
  loadState(hotData);
  go('title');
}
const hot = window.claude?.hot;
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
