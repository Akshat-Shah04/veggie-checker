const R = require('../rules.js');
const cases = [
 ['EN biscuits', 'Ingredients: Wheat flour, sugar, palm oil, milk solids, emulsifier (471, 322), flavour enhancer (E631), salt. May contain traces of egg.', 'none'],
 ['EN biscuits green', 'Ingredients: Wheat flour, sugar, palm oil, milk solids, emulsifier (471, 322), flavour enhancer (E631), salt.', 'green'],
 ['EN gummies brown', 'Ingredients: Glucose syrup, sugar, gelatin, citric acid, colour (E120), pectin, natural flavour.', 'brown'],
 ['DE Gummibärchen', 'Zutaten: Glukosesirup, Zucker, Schweinegelatine, Säuerungsmittel: Citronensäure, Farbstoff: Echtes Karmin, Überzugsmittel: Bienenwachs.', 'none'],
 ['FR fromage', 'Ingrédients : lait pasteurisé, sel, présure, ferments lactiques. Peut contenir des traces d\'œuf.', 'none'],
 ['IT biscotti', 'Ingredienti: farina di frumento, zucchero, burro, uova fresche, sale, emulsionante: mono- e digliceridi degli acidi grassi di origine vegetale.', 'none'],
 ['ES patatas', 'Ingredientes: patatas, aceite de girasol, sal, cebolla en polvo, ajo, potenciador del sabor (E-621, E-627), aroma.', 'none'],
 ['ES cuajo microbiano', 'Ingredientes: leche de vaca, sal, cuajo microbiano.', 'none'],
 ['NL', 'Ingrediënten: tarwebloem, suiker, plantaardige olie, ei, gelatine (rund), kleurstof: karmijn.', 'none'],
 ['Pregelatinised', 'Ingredients: pregelatinised maize starch, sugar, cocoa butter, peanut butter, coconut milk.', 'none'],
 ['Egg free', 'Ingredients: flour, sugar. Egg free. Gelatin-free.', 'none'],
 ['Fish', 'Ingredients: rice, anchovy extract, fish sauce, salt.', 'none'],
];
for (const [name, text, mark] of cases) {
  console.log('\n== ' + name + ' (' + mark + ')');
  for (const diet of ['veg','egg','vegan','jain','pesc']) {
    const r = R.evaluate({ text, mark, diet });
    console.log(diet.padEnd(5), r.title.padEnd(15), '|', r.items.map(i => `${i.label}[${i.status}${i.note?':'+i.note:''}]`).join('; '));
  }
}
console.log('\n== claims');
for (const [n,t] of [['UK veg claim','Ingredients: Sugar, wheat flour, emulsifier (E471). Suitable for vegetarians.'],['UK not veg','Ingredients: sugar, glucose. Not suitable for vegetarians.'],['US','Ingredients: sugar, corn syrup, confectioner\'s glaze, natural flavors, carmine, lanolin. Contains milk.'],['Vegan claim','Ingredients: oat drink (water, oats), sunflower oil, vitamin D3. Vegan.']]) {
  for (const diet of ['veg','vegan']) { const r=R.evaluate({text:t,diet}); console.log(n, diet, r.title, '|', r.items.map(i=>`${i.label}[${i.status}${i.note?':'+i.note:''}]`).join('; ')); }
}
