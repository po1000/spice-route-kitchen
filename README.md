# Spice Route Kitchen

A 2D browser cooking game about African and Asian dishes. Plain HTML, CSS and
JavaScript modules: no build step, no dependencies.

## Run it

Any static file server works, for example:

    python3 -m http.server 8000

then open http://localhost:8000.

## How it fits together

- `js/data/recipes.js` – the recipe book: story, culture, ingredients, real method,
  market stalls (one puzzle each) and cooking steps.
- `js/data/ingredients.js` – every ingredient and where it is kept
  (cupboard, fridge, freezer, seasonings basket).
- `js/data/content.js` – riddles, word-search themes and crossword clues.
- `js/data/maps.js`, `js/data/wordbank.js` – generated data (Natural Earth country
  outlines with city positions; English word lists for the letters game).
- `js/puzzles/` – the seven puzzle types.
- `js/cooking/minigames.js` – the cooking mini-games (wash, chop, blend, stir,
  season, fry timing, simmer, rest, plate).
- `js/screens/kitchen.js` – the drawn kitchen, storage doors, deliveries and the
  cooking flow.
- `js/art.js` – all drawings as inline SVG.

## Adding a recipe

1. Add new ingredients to `ingredients.js` and draw an icon for each in `art.js` (`ICONS`).
2. Add the dish drawing to `DISHES` in `art.js`.
3. Add an entry to `RECIPES` with `bundles` and `steps` (copy jollof or red red).
   Entries without `steps` show as "coming soon".

## Making it an app later

The folder is a static web app with a manifest, so it can be wrapped as-is with
Capacitor (iOS/Android) or Tauri/Electron (desktop): point the wrapper's web
directory at this folder. Progress is saved in localStorage under
`spice-route-kitchen-v1`.
