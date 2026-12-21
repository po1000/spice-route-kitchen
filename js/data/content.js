// Puzzle content, all themed on African and Asian food, places and culture.

export const RIDDLES = [
  { q: 'Cousin of the banana, I\'m never eaten raw. Fry me sweet and Nigerians call me dodo. What am I?', a: 'Plantain', opts: ['Plantain', 'Yam', 'Mango', 'Cassava'] },
  { q: 'Cut me and I make you cry, yet almost every West African stew starts with me. What am I?', a: 'Onion', opts: ['Onion', 'Ginger', 'Okra', 'Garlic'] },
  { q: 'I\'m a sour, spongy pancake from Ethiopia. I\'m the plate, the spoon and the bread all at once. What am I?', a: 'Injera', opts: ['Injera', 'Chapati', 'Naan', 'Roti'] },
  { q: 'I flow north through eleven countries and end in a great delta by the Mediterranean Sea. What am I?', a: 'The Nile', opts: ['The Nile', 'The Niger', 'The Congo', 'The Mekong'] },
  { q: 'We come as a pair. Across East Asia we carry noodles and rice from bowl to mouth. What are we?', a: 'Chopsticks', opts: ['Chopsticks', 'Tongs', 'Spoons', 'Skewers'] },
  { q: 'Wrapped in leaves and steamed, I\'m a Nigerian bean pudding that sometimes hides an egg inside. What am I?', a: 'Moi moi', opts: ['Moi moi', 'Akara', 'Fufu', 'Kenkey'] },
  { q: 'I\'m Africa\'s tallest mountain, and I wear snow on my head even though I stand near the equator. What am I?', a: 'Kilimanjaro', opts: ['Kilimanjaro', 'Mount Kenya', 'Table Mountain', 'Mount Cameroon'] },
  { q: 'Spiky outside, creamy inside, so smelly I\'m banned on some trains in South-East Asia. What am I?', a: 'Durian', opts: ['Durian', 'Jackfruit', 'Pineapple', 'Lychee'] },
  { q: 'I\'m a fiery red spice blend from Ethiopia, the heart of doro wat. What am I?', a: 'Berbere', opts: ['Berbere', 'Harissa', 'Garam masala', 'Suya spice'] },
  { q: 'I\'m sliced beef on a stick from northern Nigeria, rubbed with peanut and chilli spice and grilled at night. What am I?', a: 'Suya', opts: ['Suya', 'Satay', 'Kebab', 'Kofta'] },
  { q: 'I\'m pounded from boiled yam until smooth and stretchy, then dipped into egusi. What am I?', a: 'Pounded yam', opts: ['Pounded yam', 'Eba', 'Ugali', 'Banku'] },
  { q: 'I\'m a leaf brewed in India as chai and grown on the green hills of Kericho in Kenya. What am I?', a: 'Tea', opts: ['Tea', 'Coffee', 'Mint', 'Hibiscus'] },
  { q: 'I hang heavy with yellow fruit called the "king of fruits" in India, and my green ones go into chutney. What tree am I?', a: 'Mango', opts: ['Mango', 'Papaya', 'Guava', 'Coconut'] },
  { q: 'I\'m white, I come from the sea, and traders crossed the Sahara to swap me for gold. What am I?', a: 'Salt', opts: ['Salt', 'Sugar', 'Pearls', 'Ivory'] },
  { q: 'I\'m a red flower. In Nigeria I\'m brewed into zobo, in Senegal into bissap. What am I?', a: 'Hibiscus', opts: ['Hibiscus', 'Rose', 'Jasmine', 'Baobab'] },
  { q: 'Cracked open, I give water and milk; grated, I flavour Thai curries and Ghanaian sweets. What am I?', a: 'Coconut', opts: ['Coconut', 'Groundnut', 'Kola nut', 'Cashew'] },
  { q: 'I\'m tiny, alive and sleepy. Wake me with warm water and sugar and I make dough rise. What am I?', a: 'Yeast', opts: ['Yeast', 'Baking soda', 'Flour', 'Salt'] },
];

export const WORDSEARCH_THEMES = [
  { title: 'West African kitchen', words: ['JOLLOF', 'EGUSI', 'SUYA', 'FUFU', 'AKARA', 'OKRA', 'GARI', 'BANKU', 'KENKEY', 'ZOBO', 'DODO', 'OGBONO'] },
  { title: 'Spices of Asia', words: ['GINGER', 'CUMIN', 'CLOVE', 'NUTMEG', 'CHILLI', 'SAFFRON', 'PEPPER', 'CARDAMOM', 'FENNEL', 'MACE', 'ANISE'] },
  { title: 'African cities', words: ['LAGOS', 'ACCRA', 'NAIROBI', 'CAIRO', 'DAKAR', 'KANO', 'KUMASI', 'LUSAKA', 'ABUJA', 'TUNIS', 'KAMPALA'] },
  { title: 'Dishes of Asia', words: ['SUSHI', 'RAMEN', 'PHO', 'BIRYANI', 'KIMCHI', 'SATAY', 'DOSA', 'LAKSA', 'MOMO', 'ADOBO', 'CONGEE'] },
  { title: 'Market day', words: ['YAM', 'MANGO', 'CASSAVA', 'TOMATO', 'ONION', 'PEPPER', 'MILLET', 'SORGHUM', 'BAOBAB', 'COWPEA', 'TARO'] },
];

export const CROSSWORD_SETS = [
  { title: 'West African food', words: [
    ['JOLLOF', 'Smoky party rice cooked in tomato sauce'],
    ['EGUSI', 'Soup thickened with ground melon seeds'],
    ['SUYA', 'Spicy grilled beef skewers from northern Nigeria'],
    ['AKARA', 'Fried bean fritters for breakfast'],
    ['OKRA', 'Green pod that makes soup "draw"'],
    ['FUFU', 'Soft "swallow" made from cassava or plantain'],
    ['GARI', 'Toasted cassava granules, soaked or sprinkled'],
    ['KENKEY', 'Fermented corn dough wrapped in leaves, from Ghana'],
    ['ZOBO', 'Red hibiscus drink'],
    ['DODO', 'Nigerian name for fried ripe plantain'],
  ] },
  { title: 'Taste of Asia', words: [
    ['RAMEN', 'Japanese noodle soup'],
    ['KIMCHI', 'Korean spicy fermented cabbage'],
    ['SATAY', 'Grilled skewers with peanut sauce'],
    ['NAAN', 'Flatbread baked in a tandoor oven'],
    ['MISO', 'Japanese fermented soybean paste'],
    ['DOSA', 'Crispy South Indian rice-and-lentil crepe'],
    ['LAKSA', 'Spicy coconut noodle soup from Malaysia'],
    ['MOMO', 'Nepali and Tibetan dumpling'],
    ['CHAI', 'Spiced milky tea from India'],
    ['WASABI', 'Hot green paste served with sushi'],
  ] },
  { title: 'Around Africa', words: [
    ['NILE', 'The world\'s longest river'],
    ['SAHARA', 'Huge desert across North Africa'],
    ['ACCRA', 'Capital city of Ghana'],
    ['LAGOS', 'Nigeria\'s biggest city'],
    ['CAIRO', 'Capital of Egypt'],
    ['ZANZIBAR', 'Spice island off Tanzania'],
    ['NAIROBI', 'Capital of Kenya'],
    ['BAOBAB', 'Giant "upside-down" tree'],
    ['CONGO', 'Deep river that crosses the equator twice'],
    ['NIGER', 'River that gave two countries their names'],
  ] },
];

// Words never offered as hints in the letters game.
export const HINT_BLOCK = new Set(['ass', 'anal', 'turd', 'damn', 'dam', 'god']);
