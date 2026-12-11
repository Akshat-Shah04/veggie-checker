/* Veggie Checker ingredient rules. Multilingual: EN DE FR IT ES PT NL.
   All patterns are written in normalised form: lower case, accents removed, ß→ss, œ→oe, æ→ae. */
(function (root) {
  'use strict';

  const DIETS = {
    veg:   { name: 'Vegetarian',      ok: 'Vegetarian',        no: 'Not vegetarian', rule: 'Milk and honey are fine. No egg, meat or fish.' },
    egg:   { name: 'Eggetarian',      ok: 'Fine for you',      no: 'Not for you',    rule: 'Vegetarian, plus egg.' },
    vegan: { name: 'Vegan',           ok: 'Vegan',             no: 'Not vegan',      rule: 'Nothing from animals: no milk, ghee or honey.' },
    jain:  { name: 'Jain',            ok: 'Jain-friendly',     no: 'Not Jain',       rule: 'Vegetarian, no onion, garlic, potato or root vegetables, no honey.' },
    pesc:  { name: 'Seafood is fine', ok: 'Fine for you',      no: 'Not for you',    rule: 'Vegetarian, plus fish and seafood. Egg not included.' }
  };

  // What each kind of ingredient means for each diet: no / maybe / ok
  const KIND = {
    meat:     { veg: 'no', egg: 'no', vegan: 'no', jain: 'no', pesc: 'no' },
    fish:     { veg: 'no', egg: 'no', vegan: 'no', jain: 'no', pesc: 'ok' },
    insect:   { veg: 'no', egg: 'no', vegan: 'no', jain: 'no', pesc: 'no' },
    shellac:  { veg: 'maybe', egg: 'maybe', vegan: 'no', jain: 'no', pesc: 'maybe' },
    egg:      { veg: 'no', egg: 'ok', vegan: 'no', jain: 'no', pesc: 'no' },
    eggMaybe: { veg: 'maybe', egg: 'ok', vegan: 'maybe', jain: 'maybe', pesc: 'maybe' },
    dairy:    { veg: 'ok', egg: 'ok', vegan: 'no', jain: 'ok', pesc: 'ok' },
    dairyMaybe:{ veg: 'ok', egg: 'ok', vegan: 'maybe', jain: 'ok', pesc: 'ok' },
    cheese:   { veg: 'maybe', egg: 'maybe', vegan: 'no', jain: 'maybe', pesc: 'maybe' },
    rennet:   { veg: 'maybe', egg: 'maybe', vegan: 'maybe', jain: 'maybe', pesc: 'maybe' },
    honey:    { veg: 'ok', egg: 'ok', vegan: 'no', jain: 'no', pesc: 'ok' },
    root:     { veg: 'ok', egg: 'ok', vegan: 'ok', jain: 'no', pesc: 'ok' },
    rootMaybe:{ veg: 'ok', egg: 'ok', vegan: 'ok', jain: 'maybe', pesc: 'ok' },
    wool:     { veg: 'ok', egg: 'ok', vegan: 'no', jain: 'ok', pesc: 'ok' },
    maybe:    { veg: 'maybe', egg: 'maybe', vegan: 'maybe', jain: 'maybe', pesc: 'maybe' },
    maybeFish:{ veg: 'maybe', egg: 'maybe', vegan: 'maybe', jain: 'maybe', pesc: 'ok' },
    note:     { veg: 'note', egg: 'note', vegan: 'note', jain: 'note', pesc: 'note' }
  };

  // w: whole-word alternatives (regex, normalised). s: substring alternatives (for compounds). e: E/INS numbers.
  const RULES = [
    // ---------- meat ----------
    { id: 'gelatin', label: 'Gelatin', kind: 'meat', why: 'Made from animal skin and bones.', e: ['441'],
      s: ['gelatin', 'gelatine', 'gelatina', 'jelatin'], vegOk: true },
    { id: 'collagen', label: 'Collagen', kind: 'meat', why: 'Protein taken from animal skin, bones or fish.',
      s: ['collagen', 'kollagen', 'collagene', 'colageno', 'collageen'] },
    { id: 'lard', label: 'Lard or tallow', kind: 'meat', why: 'Animal fat.',
      w: ['lard', 'tallow', 'suet', 'saindoux', 'suif', 'strutto', 'sego', 'manteca de cerdo', 'banha', 'reuzel', 'talg', 'schmalz', 'schweineschmalz', 'rindertalg', 'animal fats?', 'tierische[sn]? fett', 'graisses? animales?', 'grass[oi] animal[ei]', 'grasas? animal(es)?', 'gordura animal', 'dierlijke? vet'] },
    { id: 'meat', label: 'Meat', kind: 'meat', why: 'Meat or meat product.',
      w: ['meat', 'chicken', 'beef', 'pork', 'mutton', 'lamb', 'veal', 'turkey(?! tail)', 'duck', "goat(?!(?:'s)? ?(?:milk|cheese|butter|yog))", 'bacon', 'ham', 'salami', 'pepperoni', 'sausages?', 'liver', 'bone broth', 'bones?', 'bone meal', 'meat extract', 'chicken fat', 'beef fat',
          'fleisch', 'speck', 'schinken', 'wurst', 'kalb', 'lamm', 'pute', 'truthahn', 'ente', 'leber', 'knochen',
          'viande', 'poulet', 'boeuf', 'porc', 'mouton', 'agneau', 'jambon', 'saucisses?', 'veau', 'dinde', 'canard', 'foie',
          'carne', 'pollo', 'manzo', 'maiale', 'suino', 'agnello', 'montone', 'pancetta', 'prosciutto', 'salsiccia', 'vitello', 'tacchino', 'anatra', 'fegato', 'ossa',
          'ternera', 'vacuno', 'cerdo', 'cordero', 'tocino', 'jamon', 'salchicha', 'pavo', 'pato', 'higado', 'hueso',
          'frango', 'porco', 'cordeiro', 'toucinho', 'presunto', 'linguica', 'figado', 'osso',
          'vlees', 'kip', 'kippenvlees', 'rundvlees', 'varkensvlees', 'spek', 'kalkoen', 'eend', 'leverworst', 'kippenlever'],
      s: ['schwein', 'rinder', 'rindfleisch', 'huhner', 'huehner', 'hahnchen', 'haehnchen', 'hühn', 'gefluegel', 'geflugel', 'fleischextrakt', 'knochenbruhe'] },
    { id: 'animal-rennet', label: 'Animal rennet', kind: 'meat', why: 'Enzyme from calf stomach.',
      w: ['animal rennet', 'tierisches lab', 'kalberlab', 'presure animale', 'caglio animale', 'cuajo animal', 'coalho animal', 'dierlijk stremsel'] },
    { id: 'pepsin', label: 'Pepsin', kind: 'meat', why: 'Enzyme from pig stomach.', w: ['pepsin', 'pepsine', 'pepsina'] },
    { id: 'bone-phosphate', label: 'Bone phosphate (E542)', kind: 'meat', why: 'Made from animal bones.', e: ['542'],
      w: ['edible bone phosphate', 'bone phosphate', 'knochenphosphat', 'phosphate d.os'] },
    { id: 'cholic', label: 'Cholic acid (E1000)', kind: 'meat', why: 'Taken from animal bile.', e: ['1000'] },
    { id: 'stock', label: 'Animal stock or broth', kind: 'meat', why: 'Stock made from meat or bones.',
      w: ['chicken stock', 'beef stock', 'meat stock', 'bouillon de (poulet|boeuf|volaille)', 'brodo di (pollo|carne|manzo)', 'caldo de (pollo|carne|res)'] },

    // ---------- fish / seafood ----------
    { id: 'fish', label: 'Fish', kind: 'fish', why: 'Fish or fish product.',
      w: ['fish', 'fish oil', 'fish sauce', 'fish gelatin', 'anchov(y|ies)', 'tuna', 'salmon', 'sardines?', 'cod', 'cod liver oil', 'mackerel', 'bonito', 'dashi', 'surimi', 'krill', 'isinglass',
          'thunfisch', 'sardellen?', 'anchovis', 'lachs', 'kabeljau', 'dorsch', 'makrelen?', 'hausenblase', 'lebertran',
          'poissons?', 'huile de poisson', 'anchois', 'thon', 'saumon', 'morue', 'cabillaud', 'maquereaux?', 'colle de poisson',
          'pesce', 'olio di pesce', 'acciugh?[ae]', 'alici', 'tonno', 'salmone', 'sardin[ae]', 'merluzzo', 'sgombro', 'colla di pesce',
          'pescado', 'pez', 'aceite de pescado', 'anchoas?', 'boquerones?', 'atun', 'bacalao', 'caballa', 'cola de pescado',
          'peixe', 'oleo de peixe', 'anchovas?', 'atum', 'salmao', 'sardinhas?', 'bacalhau', 'cavala',
          'vis', 'visolie', 'ansjovis', 'tonijn', 'zalm', 'kabeljauw', 'makreel',
          'trout', 'forelle', 'truite', 'trota', 'trucha', 'truta', 'forel', 'herrings?', 'hering', 'harengs?', 'aringh?[ae]', 'arenques?', 'haring', 'tilapia', 'pangasius', 'hake', 'haddock', 'pollock', 'pollack', 'plaice', 'swordfish', 'eel', 'caviar', 'fish roe', 'seehecht', 'seelachs', 'scholle', 'aal', 'merlu', 'lieu', 'colin', 'nasello', 'merluza', 'pescada', 'abadejo', 'anguille', 'anguilla', 'anguila', 'roe'],
      s: ['fisch', 'hering', 'seelachs', 'lachsfilet', 'thunfisch'] },
    { id: 'seafood', label: 'Shellfish or seafood', kind: 'fish', why: 'Shellfish, crustaceans or molluscs.',
      w: ['shrimps?', 'prawns?', 'crabs?', 'lobsters?', 'oysters?', 'mussels?', 'clams?', 'squid', 'octopus', 'crustaceans?', 'molluscs?', 'mollusks?', 'shellfish', 'oyster sauce', 'chitosan',
          'garnelen?', 'krabben?', 'hummer', 'austern?', 'muscheln?', 'tintenfisch', 'krebstiere', 'krustentiere', 'weichtiere',
          'crevettes?', 'crabes?', 'homards?', 'huitres?', 'moules?', 'calmars?', 'poulpe', 'crustaces', 'mollusques',
          'gamber[io]', 'gamberetti', 'granchio', 'aragosta', 'ostric(a|he)', 'cozze', 'calamar[oi]', 'polpo', 'crostacei', 'molluschi',
          'gambas?', 'camaron(es)?', 'langostinos?', 'cangrejos?', 'langosta', 'ostras?', 'mejillon(es)?', 'calamar(es)?', 'pulpo', 'crustaceos', 'moluscos',
          'camarao', 'camaroes', 'caranguejo', 'lagosta', 'mexilhao', 'lula',
          'garnaal', 'garnalen', 'krab', 'kreeft', 'oesters?', 'mosselen?', 'inktvis', 'schaaldieren', 'weekdieren'] },
    { id: 'omega3', label: 'Omega-3 / DHA', kind: 'maybeFish', why: 'Often from fish oil; sometimes from algae.',
      w: ['omega[- ]?3( fatty acids)?', 'dha', 'epa'] },

    // ---------- insects ----------
    { id: 'carmine', label: 'Carmine / cochineal (E120)', kind: 'insect', why: 'Red colour made from crushed cochineal insects.', e: ['120'],
      s: ['carmin', 'karmin', 'cochenill', 'cochineal', 'cocciniglia', 'cochinilla', 'cochonilha', 'karmijn'], w: ['natural red ?4', 'crimson lake', 'ci ?75470'] },
    { id: 'shellac', label: 'Shellac (E904)', kind: 'shellac', why: 'Glaze made from lac insect secretion.', e: ['904'],
      w: ['shellac', 'schellack', 'gomme laque', 'gommalacca', 'goma laca', 'goma-laca', 'schellak', 'confectioner.?s glaze', 'resinous glaze', 'pharmaceutical glaze', 'lac resin'] },
    { id: 'lanolin', label: 'Lanolin', kind: 'wool', why: 'From sheep wool. Fine for vegetarians, not vegan.', e: ['913'], w: ['lanolin', 'lanoline', 'lanolina', 'wollwachs'] },
    { id: 'castoreum', label: 'Castoreum', kind: 'meat', why: 'Flavouring taken from beavers.', w: ['castoreum', 'bibergeil'] },

    // ---------- egg ----------
    { id: 'egg', label: 'Egg', kind: 'egg', why: 'Egg or egg product.', e: ['1105'],
      w: ['eggs?', 'egg whites?', 'egg yolks?', 'egg powder', 'whole egg', 'albumen', 'ovalbumin', 'lysozyme', 'mayonnaise', 'meringue',
          'ei', 'eier', 'vollei', 'volleipulver', 'eigelb', 'eiklar', 'eidotter', 'eipulver', 'trockenei', 'huh?e?nereie?r?', 'huh?e?nereiweiss', 'freilandeier?', 'bodenhaltungseier?',
          'oeufs?', 'jaunes? d.oeufs?', 'blancs? d.oeufs?', 'ovoproduits?',
          'uov[oa]', 'tuorlo', 'albume', 'ovoprodotti',
          'huevos?', 'yemas?( de huevo)?', 'claras? de huevo', 'ovoproductos',
          'ovos?', 'gemas? de ovo', 'claras? de ovo',
          'eieren', 'eigeel', 'kippenei(eren)?'] },
    { id: 'egg-maybe', label: 'Albumin / egg-white protein', kind: 'eggMaybe', why: 'Usually egg white, sometimes milk protein.',
      w: ['albumin', 'eiweiss', 'eiwit', 'egg lecithin'] },

    // ---------- dairy ----------
    { id: 'milk', label: 'Milk product', kind: 'dairy', why: 'From milk. Fine for vegetarians, not vegan.', e: ['966'],
      w: ['milk', 'milk solids', 'milk powder', 'skimmed milk', 'butter', 'butter ?oil', 'ghee', 'whey', 'whey powder', 'casein', 'caseinates?', 'sodium caseinate', 'lactose', 'yog(h)?urt', 'curd', 'paneer', 'khoa', 'khoya', 'buttermilk', 'lactalbumin', 'milk fat', 'lactitol', 'dairy',
          'milch', 'vollmilch', 'magermilch', 'milchpulver', 'butterreinfett', 'sahne', 'rahm', 'molke', 'molkenpulver', 'kasein', 'laktose', 'joghurt', 'quark', 'milchzucker', 'milcheiweiss',
          'lait', 'lait ecreme', 'poudre de lait', 'beurre', 'lactoserum', 'petit-lait', 'caseine', 'yaourt',
          'latte', 'latte in polvere', 'burro', 'panna', 'siero di latte', 'caseina', 'lattosio',
          'leche', 'leche en polvo', 'mantequilla', 'nata', 'suero de leche', 'lactosa', 'yogur',
          'leite', 'leite em po', 'manteiga', 'natas', 'soro de leite', 'iogurte',
          'melk', 'melkpoeder', 'boter', 'slagroom', 'wei', 'weipoeder', 'yoghurt'],
      s: ['milchpulver', 'magermilch', 'vollmilch'], dairyQual: true },
    { id: 'cream', label: 'Cream', kind: 'dairyMaybe', why: 'Usually dairy cream; sometimes just a name for a filling.',
      w: ['cream', 'creme', 'crema'], dairyQual: true },
    { id: 'cheese', label: 'Cheese', kind: 'cheese', why: 'Hard cheese is often made with animal rennet.',
      w: ['cheese', 'cheese powder', 'parmesan', 'cheddar', 'kase', 'kaese', 'fromage', 'formaggio', 'parmigiano', 'grana padano', 'queso', 'queijo', 'kaas'], vegOk: true },
    { id: 'rennet', label: 'Rennet', kind: 'rennet', why: 'Can be animal (calf) or microbial; the label does not say.',
      w: ['rennet', 'lab', 'labferment', 'presure', 'caglio', 'cuajo', 'coalho', 'stremsel'], vegOk: true },

    // ---------- honey / bee ----------
    { id: 'honey', label: 'Honey or bee product', kind: 'honey', why: 'From bees. Fine for most vegetarians, not vegan or Jain.', e: ['901'],
      w: ['honey', 'beeswax', 'royal jelly', 'propolis', 'honig', 'bienenwachs', 'gelee royale', 'miel', 'cire d.abeilles?', 'miele', 'cera d.api', 'pappa reale', 'cera de abejas?', 'jalea real', 'mel', 'cera de abelha', 'honing', 'bijenwas'] },

    // ---------- Jain ----------
    { id: 'onion-garlic', label: 'Onion or garlic', kind: 'root', why: 'Root vegetable; avoided in Jain diet.',
      w: ['onions?', 'garlic', 'shallots?', 'leeks?', 'chives', 'zwiebeln?', 'knoblauch', 'schalotten?', 'lauch', 'oignons?', 'ail', 'echalotes?', 'poireaux?', 'cipoll[ae]', 'aglio', 'scalogno', 'porro', 'cebollas?', 'ajo', 'chalotas?', 'puerro', 'cebolas?', 'alho', 'ui', 'uien', 'knoflook', 'sjalot', 'prei',
          'onion powder', 'garlic powder', 'zwiebelpulver', 'knoblauchpulver'] },
    { id: 'root-veg', label: 'Potato or root vegetable', kind: 'root', why: 'Grows underground; avoided in Jain diet.',
      w: ['potato(es)?', 'potato starch', 'carrots?', 'beetroot', 'beets?', 'radish(es)?', 'sweet potato(es)?', 'yams?', 'turnips?', 'cassava', 'tapioca',
          'kartoffeln?', 'kartoffelstarke', 'karotten?', 'mohren?', 'mo?e?hren?', 'rote bete', 'rote beete', 'rettich', 'radieschen', 'su?e?sskartoffel',
          'pommes? de terre', 'fecule de pomme de terre', 'carottes?', 'betteraves? rouges?', 'radis', 'patate douce',
          'patat[ae]', 'fecola di patate', 'carot[ae]', 'barbabietol[ae]', 'ravanell[oi]',
          'patatas?', 'fecula de patata', 'zanahorias?', 'remolacha', 'rabanos?', 'batatas?', 'boniato',
          'cenouras?', 'beterraba', 'rabanetes?', 'fecula de batata',
          'aardappel(en)?', 'aardappelzetmeel', 'wortel(en)?', 'rode biet', 'radijs'] },
    { id: 'ginger', label: 'Ginger', kind: 'rootMaybe', why: 'Fresh ginger is avoided in Jain diet; dry ginger is often accepted.',
      w: ['ginger', 'ingwer', 'gingembre', 'zenzero', 'jengibre', 'gengibre', 'gember'] },
    { id: 'mushroom', label: 'Mushroom', kind: 'root', why: 'Fungus; avoided in Jain diet.',
      w: ['mushrooms?', 'pilze?', 'champignons?', 'fungh?[io]', 'setas?', 'champinon(es)?', 'cogumelos?', 'paddenstoelen?'] },
    { id: 'yeast', label: 'Yeast', kind: 'rootMaybe', why: 'Many Jains avoid yeast and fermented food.',
      w: ['yeast', 'yeast extract', 'hefe', 'hefeextrakt', 'levure', 'extrait de levure', 'lievito', 'estratto di lievito', 'levadura', 'extracto de levadura', 'levedura', 'gist', 'gistextract'] },

    // ---------- animal or plant: the label must say ----------
    { id: 'mono-di', label: 'Mono- and diglycerides (E471)', kind: 'maybe', why: 'Made from plant or animal fat; the label does not say which.', e: ['471'],
      w: ['mono-? ?(and|und|et|e|y|en) ?di-? ?glycerides?( of fatty acids)?', 'mono-? ?(and|und|et|e|y|en) ?diglyceride', 'mono-? ?(et|e|y) ?di-? ?glyc?erid[eio]s?', 'mono-? ?(e|y) ?digliceridi', 'mono-? ?y ?digliceridos', 'mono-? ?e ?diglicerideos', 'mono-? ?en ?diglyceriden'] },
    { id: 'mono-di-esters', label: 'Fatty-acid esters (E472)', kind: 'maybe', why: 'Made from plant or animal fat; the label does not say which.',
      e: ['472', '472a', '472b', '472c', '472d', '472e', '472f'] },
    { id: 'emuls-other', label: 'Fat-based emulsifier', kind: 'maybe', why: 'Can be made from animal fat; source not stated.',
      e: ['470', '470a', '470b', '473', '474', '475', '477', '478', '479b', '481', '482', '483', '491', '492', '493', '494', '495', '430', '431', '432', '433', '434', '435', '436'],
      w: ['sodium stearoyl lactylate', 'calcium stearoyl lactylate', 'sorbitan monostearate', 'polysorbate ?(60|65|80)?'] },
    { id: 'stearic', label: 'Stearic acid / stearate (E570, E572)', kind: 'maybe', why: 'Can be from animal fat; source not stated.', e: ['570', '572'],
      w: ['stearic acid', 'stearinsaure', 'acide stearique', 'acido stearico', 'acido estearico', 'magnesium stearate', 'calcium stearate'] },
    { id: 'glycerol', label: 'Glycerol (E422)', kind: 'maybe', why: 'Can be from animal or plant fat.', e: ['422'],
      w: ['glycerol', 'glycerin(e)?', 'glyzerin', 'glicerina', 'glicerol', 'glycerine'] },
    { id: 'inosinate', label: 'Flavour enhancer (E631/E627/E635)', kind: 'maybe', why: 'Often made from meat or fish, sometimes by fermentation.',
      e: ['626', '627', '628', '629', '630', '631', '632', '633', '634', '635'],
      w: ['disodium inosinate', 'disodium guanylate', 'disodium 5.?-?ribonucleotides?', 'dinatriuminosinat', 'dinatriumguanylat', 'inosinate disodique', 'guanylate disodique', 'inosinato disodico', 'guanilato disodico', 'ribonucleotides?'] },
    { id: 'cysteine', label: 'L-cysteine (E920)', kind: 'maybe', why: 'Often made from feathers or hair.', e: ['920', '910', '921'],
      w: ['l-? ?cystein[e]?', 'cisteina'] },
    { id: 'vitd3', label: 'Vitamin D3', kind: 'maybe', why: 'Usually from sheep wool (lanolin) or fish oil; sometimes from lichen.',
      w: ['vitamin d3', 'vitamine d3', 'vitamina d3', 'cholecalciferol', 'colecalciferol'] },
    { id: 'lipase', label: 'Enzymes / lipase', kind: 'maybe', why: 'Can be animal or microbial; source not stated.',
      w: ['enzymes?', 'lipase', 'enzyme', 'enzime?', 'enzimas?', 'enzymen'] },
    { id: 'flavour', label: 'Natural flavouring', kind: 'note', why: 'Source not given. Rarely animal, but cannot be checked.',
      w: ['natural flavou?rs?', 'natural flavou?rings?', 'flavou?rings?', 'aromas?', 'aromen', 'aromes? naturels?', 'aroma naturale', 'aromi naturali', 'aromas? naturales?', 'nature identical flavou?ring substances'] }
  ];

  const VEG_QUAL = ['vegetable', 'vegetables', 'plant', 'plants', 'plant-based', 'plant based', 'veg', 'vegetarian', 'vegan', 'non-animal', 'non animal', 'microbial', 'fungal', 'soy', 'soya', 'palm', 'sunflower', 'rapeseed', 'agar',
    'pflanzlich', 'pflanzliche', 'pflanzlichem', 'pflanzlichen', 'pflanzlicher', 'pflanzen', 'mikrobiell', 'mikrobielles', 'mikrobieller', 'vegetarisch', 'vegetarisches',
    'vegetal', 'vegetale', 'vegetales', 'vegetaux', 'microbien', 'microbienne', 'microbico', 'microbiano', 'microbiana', 'vegetariano', 'vegetarien', 'vegetarienne',
    'plantaardig', 'plantaardige', 'microbieel', 'microbiele', 'soja', 'girasol', 'girassol', 'tournesol', 'sonnenblume', 'sonnenblumen', 'colza', 'raps', 'algae', 'algen', 'algues', 'alghe', 'algas', 'lichen'];
  const DAIRY_QUAL = ['coconut', 'kokos', 'coco', 'cocco', 'cocoa', 'cacao', 'kakao', 'cacau', 'cacaoboter', 'peanut', 'erdnuss', 'cacahuete', 'arachide', 'arachidi', 'amendoim', 'almond', 'mandel', 'amande', 'mandorla', 'almendra', 'amendoa', 'amandel', 'oat', 'hafer', 'avoine', 'avena', 'aveia', 'haver', 'rice', 'reis', 'riz', 'riso', 'arroz', 'rijst', 'soy', 'soya', 'soja', 'shea', 'karite', 'nut', 'nuts', 'nuss', 'noix', 'nocciol[ae]', 'avellana', 'hazelnut', 'haselnuss', 'noisette', 'pistachio', 'cashew', 'sunflower', 'vegan', 'vegane', 'plant', 'plant-based', 'pflanzlich', 'vegetal', 'vegetale', 'plantaardig', 'cream of tartar', 'tartar', 'weinstein', 'creme de tartre', 'cremor tartaro'];
  const NEG = ['free', 'free from', 'without', 'no', 'non', 'less', 'ohne', 'frei', 'freie', 'sans', 'senza', 'privo di', 'sin', 'libre de', 'sem', 'isento de', 'zonder', 'vrij', 'eggless', 'not'];
  const ORIGIN_PHRASE = /(of|from) (vegetable|plant|non-animal|microbial) (origin|source|oils?|fats?)|plant[- ]based|plant (origin|source)|pflanzliche[nrs]? (ursprungs|herkunft)|aus pflanzlichen|d.origine vegetale|origine vegetale|di origine vegetale|de origen vegetal|de origem vegetal|van plantaardige|plantaardige oorsprong|vegetarian source|non-animal|vegetable origin/;
  const CLASS_WORDS = /(emulsifiers?|emulgatoren|emulgator|emulsifiants?|emulsionant[ei]s?|emulsionantes|emulgentes?|stabili[sz]ers?|stabilisatoren|stabilisator|stabilisants?|stabilizzant[ei]|estabilizantes?|estabilizadores?|colou?rs?|farbstoffe?|colorants?|coloranti?|colorantes?|flavou?r enhancers?|geschmacksverstarker|exhausteurs? de gout|esaltator[ei] di sapidita|potenciadores? del sabor|intensificadores? de sabor|thickeners?|verdickungsmittel|epaississants?|addensant[ei]|espesantes?|glazing agents?|uberzugsmittel|agents? d.enrobage|agent[ei] di rivestimento|agentes? de recubrimiento|gelling agents?|geliermittel|gelifiants?|gelificant[ei]|gelificantes?|improvers?|flour treatment agents?|mehlbehandlungsmittel|ins|e-?numbers?)/;
  const HEADERS = /(?<![a-z])(ingredients?|ingredienten|zutaten|ingredienti|ingredientes|ingrediens|ingredienser|ainesosat|skladniki|slozeni|osszetevok|sastojci|sestavine|zlozenie|состав)\s*(?::|\n)/;
  const TRACES = /(atelier utilisant|utilisant egalement|factory (that|which) (also )?(handles|uses)|also handles|may also contain|traces?\s*[(:]|allergens?[^.]{0,20}may contain|may contain|can contain|could contain|produced in a factory|made in a facility|made on equipment|traces? of|kann spuren|spuren von|peut contenir|traces? de|traces eventuelles|puo contenere|tracce di|puede contener|trazas de|pode conter|vestigios de|kan sporen|sporen van)/;

  function norm(t) {
    return String(t || '').toLowerCase()
      .replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/ß/g, 'ss')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[’`´]/g, "'").replace(/[‐‑–—]/g, '-')
      .replace(/\s+/g, ' ');
  }

  const L = '(?<![a-z0-9])', R = '(?![a-z0-9])';
  const compiled = RULES.map((r) => {
    const parts = [];
    if (r.w && r.w.length) parts.push(L + '(?:' + r.w.join('|') + ')' + R);
    if (r.s && r.s.length) parts.push('[a-z]*(?:' + r.s.join('|') + ')[a-z]*');
    return { r, re: parts.length ? new RegExp(parts.join('|'), 'g') : null };
  });
  const E_MAP = {};
  RULES.forEach((r) => (r.e || []).forEach((n) => { E_MAP[n] = r; }));
  const listRe = (arr) => new RegExp(L + '(?:' + arr.join('|') + ')' + R);
  const VEG_RE = listRe(VEG_QUAL), DAIRY_RE = listRe(DAIRY_QUAL);
  const NEG_BEFORE = new RegExp(L + '(?:' + NEG.join('|') + ')[ -]*$');
  const NEG_AFTER = /^[ -]*(free|frei|freie|less|loos|vrij)(?![a-z])/;

  // Find the ingredient item that contains [s,e): walk out to the nearest , ; ( [ on the left and , ; ) ] on the right at the same depth.
  function itemAround(t, s, e) {
    let i = s - 1, d = 0;
    for (; i >= 0; i--) {
      const c = t[i];
      if (c === ')' || c === ']') d++;
      else if (c === '(' || c === '[') { if (d === 0) break; d--; }
      else if ((c === ',' || c === ';' || c === ':' || c === '.' || c === '\n') && d === 0) break;
    }
    const left = i;
    let j = e; d = 0;
    for (; j < t.length; j++) {
      const c = t[j];
      if (c === '(' || c === '[') d++;
      else if (c === ')' || c === ']') { if (d === 0) break; d--; }
      else if ((c === ',' || c === ';' || c === '\n' || (c === '.' && !/[0-9]/.test(t[j + 1] || ''))) && d === 0) break;
    }
    return { start: left + 1, end: j, openParen: left >= 0 && (t[left] === '(' || t[left] === '['), close: j };
  }

  // Text of the parent item when the match sits inside brackets, without the bracket contents.
  function parentText(t, item) {
    if (!item.openParen) return '';
    const open = item.start - 1;
    let d = 0, close = t.length;
    for (let k = open; k < t.length; k++) {
      if (t[k] === '(' || t[k] === '[') d++;
      else if (t[k] === ')' || t[k] === ']') { d--; if (d === 0) { close = k; break; } }
    }
    const p = itemAround(t, open, close + 1);
    return t.slice(p.start, open) + ' ' + t.slice(close + 1, p.end);
  }

  function findSection(t) {
    const m = HEADERS.exec(t);
    if (!m) return { text: t, found: false };
    let rest = t.slice(m.index + m[0].length);
    const stop = /(nutrition(al)? (information|facts|value)|nahrwert|valeurs? nutritionnelles?|valori nutrizionali|informacion nutricional|informacao nutricional|voedingswaarde|declaration nutritionnelle|typical values|best before|mindestens haltbar)/.exec(rest);
    if (stop && stop.index > 20) rest = rest.slice(0, stop.index);
    return { text: rest, found: true };
  }

  const FREE = /(alternative to|alternative a|substitute for|ersatz fur|does not contain|do not contain|contains no|free from|free of|without|no added|enthalt kein|enthalt keine|ohne|sans|ne contient pas|senza|non contiene|sin|no contiene|sem|bevat geen|zonder)(?![a-z])/g;
  function freeRanges(t) {
    const out = []; let m; FREE.lastIndex = 0;
    while ((m = FREE.exec(t))) {
      let end = m.index + m[0].length;
      const lim = Math.min(t.length, end + 70);
      while (end < lim && !'.;'.includes(t[end])) end++;
      out.push([m.index, end]);
    }
    return out;
  }
  function tracesRanges(t) {
    const out = [];
    const re = new RegExp(TRACES.source, 'g');
    let m;
    while ((m = re.exec(t))) {
      let end = t.indexOf('.', m.index);
      if (end < 0) end = t.length;
      out.push([m.index, end]);
    }
    return out;
  }

  // Scan one text. Returns hits: {id, label, kind, why, text, traces, cleared}
  function scanText(raw, source) {
    const t = norm(raw);
    const traces = tracesRanges(t);
    const inTraces = (i) => traces.some(([a, b]) => i >= a && i < b);
    const frees = freeRanges(t);
    const inFree = (i) => frees.some(([a, b]) => i >= a && i < b);
    const hits = [];
    const add = (r, s, e, txt) => {
      const item = itemAround(t, s, e);
      const itemTxt = t.slice(item.start, item.end);
      const before = t.slice(Math.max(item.start, s - 14), s);
      const after = t.slice(e, e + 8);
      if (r.id === 'gelatin' && /gelatini[sz]|gelatinier/.test(txt)) return;
      let cleared = '';
      let rr = r;
      if ((r.kind === 'meat' || r.kind === 'fish') && /^[a-z ]{0,14}(flavou?r(ing|ed)?s?|seasoning|style|aroma|taste|geschmack|gout|sapore|sabor)(?![a-z])/.test(t.slice(e, e + 30))) {
        rr = Object.assign({}, r, { kind: 'maybe', why: 'Named as a flavour or style. It may or may not contain real ' + (r.kind === 'fish' ? 'fish.' : 'meat.') });
      }
      if (NEG_BEFORE.test(before) || NEG_AFTER.test(after) || inFree(s)) cleared = 'Label says free from it';
      else if ((rr.kind === 'maybe' || r.vegOk) && (VEG_RE.test(itemTxt.replace(txt, ' ')) || ORIGIN_PHRASE.test(parentText(t, item)))) cleared = 'Label says plant or microbial source';
      else if (r.dairyQual && DAIRY_RE.test(itemTxt)) cleared = 'Plant-based (e.g. coconut or cocoa)';
      // rennet stated as animal → treat as meat
      if ((r.id === 'rennet' || r.id === 'cheese') && /animal|tierisch|animale|kalber|dierlijk/.test(itemTxt)) rr = RULES.find((x) => x.id === 'animal-rennet');
      // "lab" only counts as rennet near cheese words, to avoid false hits
      if (r.id === 'rennet' && txt === 'lab' && !/kase|kaese|cheese|milch|lab[a-z]/.test(t)) return;
      // "ham"/"cod"/"vis"/"ei"/"ui"/"wei"/"mel"/"lab"/"pez" are short: skip if the text looks like a non-ingredient context
      hits.push({ id: rr.id, label: rr.label, kind: rr.kind, why: rr.why, text: raw.slice ? txt : txt, traces: inTraces(s), cleared, source });
    };
    compiled.forEach(({ r, re }) => {
      if (!re) return;
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(t))) add(r, m.index, m.index + m[0].length, m[0]);
    });
    // E / INS numbers anywhere
    const eRe = /(?<![a-z0-9])(?:e|ins)\s*[-.]?\s*(?:no\.?\s*)?(\d{3,4})\s*([a-f](?![a-z]))?(?!\s*(?:g|mg|kg|ml|kcal|kj|%)(?![a-z]))/g;
    let m;
    while ((m = eRe.exec(t))) {
      const key = m[1] + (m[2] || '');
      const r = E_MAP[key] || E_MAP[m[1]];
      if (r) add(r, m.index, m.index + m[0].length, 'E' + key);
    }
    // bare numbers after an additive class word: "emulsifier (471, 322)", "colour: 120"
    const cRe = new RegExp(L + CLASS_WORDS.source + R, 'g');
    while ((m = cRe.exec(t))) {
      const tail = t.slice(m.index + m[0].length, m.index + m[0].length + 60);
      const end = tail.search(/[;]|\)\s*,|\.\s/);
      const seg = end >= 0 ? tail.slice(0, end + 1) : tail;
      const nRe = /(?<![0-9a-z])(\d{3,4})\s*([a-f](?![a-z]))?(?!\s*(?:g|mg|kg|ml|l|kcal|kj|%|\d))/g;
      let n;
      while ((n = nRe.exec(seg))) {
        const key = n[1] + (n[2] || '');
        const r = E_MAP[key] || E_MAP[n[1]];
        const at = m.index + m[0].length + n.index;
        if (r) add(r, at, at + n[0].length, 'INS ' + key);
      }
    }
    return { hits, norm: t };
  }

  // Printed diet claims (UK/EU/US style) in the label text or in marks the reader saw.
  function claims(textNorm) {
    const t = textNorm;
    const notVegan = /not (suitable|safe) for vegans?|nicht vegan|non vegan|non adatto (ai|a) vegani|no apto para veganos|ne convient pas aux vegetaliens/.test(t);
    const notVeg = /not (suitable|safe) for vegetarians?|nicht vegetarisch|non adatto (ai|a) vegetariani|no apto para vegetarianos|ne convient pas aux vegetariens|non-vegetarian|non vegetarian|nonveg/.test(t);
    const vegan = !notVegan && /(suitable for vegans?|certified vegan|vegan society|vegan (friendly|product|approved)|100 ?% (plant[- ]based|vegan)|(?<![a-z])vegan(?![a-z])|vegane?s?(?![a-z])|vegano|vegana|vegetalien|plant[- ]based)/.test(t);
    const veg = vegan || (!notVeg && /(suitable for vegetarians?|vegetarian society|v-?label|(?<![a-z-])vegetarian(?![a-z])|vegetarisch|vegetariano|vegetarien(ne)?|lacto[- ]vegetarian)/.test(t));
    return { vegan, veg, notVegan, notVeg };
  }

  // mark: 'green' | 'brown' | 'none' | 'unclear'. aiFlags: [{ingredient, reason}] from the AI reader (optional).
  function evaluate({ text = '', translation = '', mark = 'none', diet = 'veg', warnTraces = false, aiFlags = [], otherMarks = [] }) {
    const sec = findSection(norm(text));
    const a = scanText(sec.found ? sec.text : text, 'label');
    const b = translation ? scanText(findSection(norm(translation)).text, 'translation') : { hits: [] };
    const byId = new Map();
    [...a.hits, ...b.hits].forEach((h) => {
      const prev = byId.get(h.id);
      // keep the strongest: not cleared beats cleared; outside traces beats traces
      const score = (x) => (x.cleared ? 0 : 2) + (x.traces ? 0 : 1);
      if (!prev || score(h) > score(prev)) byId.set(h.id, Object.assign({}, h, { seen: prev ? prev.seen.concat(h.text) : [h.text] }));
      else prev.seen.push(h.text);
    });
    const items = [];
    const cl = claims(norm(text + ' ' + translation + ' ' + (otherMarks || []).join(' ')));
    byId.forEach((h) => {
      let status = KIND[h.kind][diet];
      let note = '';
      if (h.cleared) { status = status === 'note' ? 'note' : 'ok'; note = h.cleared; }
      if (h.traces && status !== 'ok') { note = 'Only in a “may contain” line (shared factory)'; status = warnTraces ? 'maybe' : 'trace'; }
      if (status === 'maybe' && mark === 'green' && (h.kind === 'maybe' || h.kind === 'maybeFish' || h.kind === 'rennet' || h.kind === 'cheese' || h.kind === 'shellac' || h.kind === 'eggMaybe')) {
        // FSSAI green mark: manufacturer declares no meat, fish or egg
        if (diet !== 'vegan' || h.kind === 'maybe' || h.kind === 'maybeFish' || h.kind === 'eggMaybe') { status = 'ok'; note = 'Cleared by the green veg mark'; }
      }
      if (status === 'maybe' && cl.vegan) { status = 'ok'; note = 'Cleared by the vegan claim on the pack'; }
      else if (status === 'maybe' && cl.veg && diet !== 'vegan' && h.kind !== 'eggMaybe') { status = 'ok'; note = 'Cleared by the vegetarian claim on the pack'; }
      items.push(Object.assign(h, { status, note, seen: Array.from(new Set(h.seen)) }));
    });
    // AI-noticed items not already covered
    (aiFlags || []).forEach((f) => {
      if (!f || !f.ingredient) return;
      const n = norm(f.ingredient);
      if (items.some((i) => i.seen.some((s) => n.includes(norm(s)) || norm(s).includes(n)))) return;
      const st = mark === 'green' && diet !== 'vegan' ? 'ok' : 'maybe';
      items.push({ id: 'ai-' + n, label: f.ingredient, kind: 'maybe', why: f.reason || 'Could be animal-derived.', status: st, note: st === 'ok' ? 'Cleared by the green veg mark' : 'Spotted by the label reader, not in our list', seen: [f.ingredient], source: 'ai' });
    });

    if (cl.notVeg && diet !== 'pesc' && diet !== 'egg') items.push({ id: 'claim-notveg', label: '“Not suitable for vegetarians”', kind: 'meat', why: 'The pack itself says it is not vegetarian.', status: 'no', note: '', seen: ['printed claim'], source: 'label' });
    if (cl.notVegan && diet === 'vegan') items.push({ id: 'claim-notvegan', label: '“Not suitable for vegans”', kind: 'dairy', why: 'The pack itself says it is not vegan.', status: 'no', note: '', seen: ['printed claim'], source: 'label' });
    const no = items.filter((i) => i.status === 'no');
    const maybe = items.filter((i) => i.status === 'maybe');
    const veganMark = cl.vegan;
    const readable = norm(text).replace(/[^a-z]/g, '').length >= 12 || norm(translation).replace(/[^a-z]/g, '').length >= 12;
    let verdict, reason;
    const D = DIETS[diet];
    if (mark === 'brown' && diet !== 'egg' && diet !== 'pesc') {
      verdict = 'no';
      reason = no.length ? 'The brown non-veg mark is on the pack, and the ingredients agree.' : 'The pack carries the brown non-veg mark.';
    } else if (no.length) {
      verdict = 'no';
      reason = (mark === 'green' ? 'The pack has a green mark, but the ingredients list ' : 'The ingredients include ') + no.map((i) => i.label).slice(0, 3).join(', ') + '.';
    } else if (mark === 'brown') {
      const hasEgg = items.some((i) => i.kind === 'egg');
      const hasFish = items.some((i) => i.kind === 'fish');
      if ((diet === 'egg' && hasEgg) || (diet === 'pesc' && hasFish)) { verdict = maybe.length ? 'maybe' : 'ok'; reason = 'Brown mark is explained by ' + (hasEgg ? 'egg' : 'fish') + ', which your diet allows.'; }
      else { verdict = 'maybe'; reason = 'The pack has a brown non-veg mark, but we could not find which ingredient causes it.'; }
    } else if (!readable) {
      verdict = 'unread'; reason = 'We could not read an ingredients list. Try a sharper photo, or type it in.';
    } else if (maybe.length) {
      verdict = 'maybe';
      reason = (maybe.length === 1 ? 'One ingredient' : maybe.length + ' ingredients') + ' could come from animals' + (mark === 'none' ? ', and there is no veg mark to settle it.' : '.');
    } else {
      verdict = 'ok';
      reason = mark === 'green' ? 'Nothing in the ingredients goes against your diet, and the green veg mark agrees.' : veganMark ? 'Nothing in the ingredients goes against your diet, and the pack is labelled vegan.' : cl.veg ? 'Nothing in the ingredients goes against your diet, and the pack says it is vegetarian.' : 'Nothing in the ingredients goes against your diet.';
    }
    const title = verdict === 'ok' ? D.ok : verdict === 'no' ? D.no : verdict === 'maybe' ? 'Unsure' : 'Couldn’t read';
    const fine = splitIngredients(sec.found ? sec.text : norm(text)).filter((x) => !items.some((i) => i.status !== 'ok' && i.status !== 'note' && i.seen.some((s) => x.includes(norm(s)))));
    return { verdict, title, reason, items, sectionFound: sec.found, fine };
  }

  function splitIngredients(t) {
    const out = []; let d = 0, cur = '';
    for (const c of t) {
      if (c === '(' || c === '[') d++;
      if (c === ')' || c === ']') d = Math.max(0, d - 1);
      if ((c === ',' || c === ';') && d === 0) { out.push(cur); cur = ''; } else cur += c;
    }
    out.push(cur);
    return out.map((s) => s.replace(/\(.*?\)|\[.*?\]/g, '').replace(/[^a-z \-']/g, ' ').replace(/\s+/g, ' ').trim()).filter((s) => s.length > 1 && s.length < 40).slice(0, 30);
  }

  const api = { DIETS, KIND, RULES, norm, scanText, evaluate, claims };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VeggieRules = api;
})(this);
