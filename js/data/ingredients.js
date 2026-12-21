// Every ingredient lives in one place in the kitchen.
// storage: cupboard | fridge | freezer | basket (the seasonings basket)
export const STORAGE = {
  cupboard: { name: 'cupboard', where: 'in the cupboard' },
  fridge: { name: 'fridge', where: 'in the fridge' },
  freezer: { name: 'freezer', where: 'in the freezer' },
  basket: { name: 'seasonings basket', where: 'in the seasonings basket' },
};

export const INGREDIENTS = {
  rice: { name: 'Long-grain parboiled rice', short: 'Rice', storage: 'cupboard' },
  chicken: { name: 'Chicken pieces', short: 'Chicken', storage: 'freezer' },
  tomato: { name: 'Plum tomatoes', short: 'Tomatoes', storage: 'fridge' },
  redpepper: { name: 'Red bell peppers (tatashe)', short: 'Red peppers', storage: 'fridge' },
  scotch: { name: 'Scotch bonnet peppers (ata rodo)', short: 'Scotch bonnet', storage: 'fridge' },
  onion: { name: 'Onions', short: 'Onions', storage: 'fridge' },
  tomatopaste: { name: 'Tomato paste', short: 'Tomato paste', storage: 'cupboard' },
  vegoil: { name: 'Vegetable oil', short: 'Vegetable oil', storage: 'cupboard' },
  stock: { name: 'Stock cubes', short: 'Stock cubes', storage: 'basket' },
  curry: { name: 'Curry powder', short: 'Curry powder', storage: 'basket' },
  thyme: { name: 'Dried thyme', short: 'Thyme', storage: 'basket' },
  bay: { name: 'Bay leaves', short: 'Bay leaves', storage: 'basket' },
  salt: { name: 'Salt', short: 'Salt', storage: 'basket' },
  garlic: { name: 'Garlic', short: 'Garlic', storage: 'fridge' },
  ginger: { name: 'Fresh ginger', short: 'Ginger', storage: 'fridge' },
  beans: { name: 'Black-eyed beans', short: 'Black-eyed beans', storage: 'cupboard' },
  palmoil: { name: 'Red palm oil', short: 'Palm oil', storage: 'cupboard' },
  plantain: { name: 'Ripe plantains', short: 'Ripe plantains', storage: 'fridge' },
  gari: { name: 'Gari (toasted cassava granules)', short: 'Gari', storage: 'cupboard' },
  flour: { name: 'Plain flour', short: 'Flour', storage: 'cupboard' },
  sugar: { name: 'Sugar', short: 'Sugar', storage: 'cupboard' },
  yeast: { name: 'Instant dry yeast', short: 'Yeast', storage: 'cupboard' },
  nutmeg: { name: 'Ground nutmeg', short: 'Nutmeg', storage: 'basket' },
};
