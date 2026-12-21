import { go } from '../nav.js';
import { dish, icon, aunty } from '../art.js';
import { state, save, totalStars } from '../state.js';
import { sfx } from '../audio.js';
import { modal, sayBox } from '../ui.js';

export function titleScreen(app) {
  const started = totalStars() > 0 || Object.keys(state.inv).length > 0;
  app.innerHTML = `<main class="title">
    <div>
      <h1 class="logo">Spice Route<span>Kitchen</span></h1>
      <p>Cook your way across Africa and Asia. Solve puzzles at the market to buy ingredients, stock your kitchen, then chop, stir, blend and fry your way to the perfect plate.</p>
      <div class="cta">
        <button class="btn big" id="play">${started ? 'Continue' : 'Start cooking'}</button>
        <button class="btn big teal" id="kitchen">My kitchen</button>
      </div>
    </div>
    <div class="art">${svg()}</div>
  </main>`;
  app.querySelector('#play').onclick = async () => {
    sfx.pop();
    if (!state.seenIntro) {
      await modal({
        art: aunty('happy'),
        title: 'Welcome, little chef!',
        body: `<p>I'm <b>Aunty Ada</b>. Pick a dish from the recipe book, read its story, then visit the market stalls.</p><p>Every stall sells its ingredients for one puzzle. Win it and the food goes straight into your cupboard, fridge, freezer or spice basket.</p><p>When you have everything, we cook together!</p>`,
        buttons: [{ label: 'Let\'s go!', value: 1 }],
      });
      state.seenIntro = true; save();
    }
    go('book');
  };
  app.querySelector('#kitchen').onclick = () => { sfx.pop(); go('kitchen', {}); };
}

function svg() {
  // A poster: Aunty Ada behind a big plate of jollof with ingredients around.
  return `<svg viewBox="0 0 400 360" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="200" cy="170" r="160" fill="#fff" opacity=".35"/>
    <circle cx="200" cy="170" r="120" fill="#fff" opacity=".35"/>
    <g transform="translate(120 10) scale(1.6)">${aunty('happy').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
    <g transform="translate(50 128) scale(1.5)">${dish('jollof').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
    <g transform="translate(0 40) scale(.8) rotate(-12 50 50)">${icon('tomato').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
    <g transform="translate(310 60) scale(.8) rotate(14 50 50)">${icon('scotch').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
    <g transform="translate(320 200) scale(.75) rotate(-10 50 50)">${icon('onion').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
    <g transform="translate(-6 190) scale(.75) rotate(8 50 50)">${icon('plantain').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
  </svg>`;
}
