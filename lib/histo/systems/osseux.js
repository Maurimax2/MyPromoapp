// Le tissu osseux, PCEM1 — every word is the course's: the «Polycopié
// d'histologie P1», chapter «Tissu osseux» (pages 33 to 45). Sentences are
// copied, not rewritten; only spelling slips are mended («liseré», «ligne
// cimentante»). `p` is the page of the PDF. The layers of the growth plate are
// named in the lecture «Tissu Osseux», which those parts cite (`src`).

export const SOURCE = 'Polycopié d’histologie P1 — Le tissu osseux, PCEM1';
const LECTURE = 'Cours « Tissu osseux », PCEM1';

export const LEVELS = [
  { id: 'piece', title: 'Les pièces osseuses', zoom: '×1', variants: [
    { id: 'long', title: 'Os long' },
    { id: 'court', title: 'Os court' },
    { id: 'plat', title: 'Os plat' },
  ] },
  { id: 'compact', title: "L'os compact", zoom: '×40' },
  { id: 'osteone', title: "L'ostéone", zoom: '×200' },
  { id: 'spongieux', title: "L'os spongieux", zoom: '×40' },
  { id: 'cellules', title: 'Les cellules osseuses', zoom: '×1000' },
  { id: 'matrice', title: 'La matrice osseuse', zoom: '×50 000' },
  { id: 'ossification', title: "L'ossification", zoom: '×200', variants: [
    { id: 'membraneuse', title: 'Membraneuse' },
    { id: 'endochondrale', title: 'Endochondrale' },
  ] },
];

const PERIOSTE = [
  ['Périoste', 'Le périoste recouvre les surfaces extérieures sauf au niveau des zones articulaires.'],
  ['Deux couches', 'La couche externe est fibreuse (tissu conjonctif dense), peu cellulaire. La couche interne est celluleuse. Ses cellules mésenchymateuses se transforment en ostéoblastes, s’alignent contre l’os déjà formé et produisent de nouvelles lamelles osseuses.'],
  ['Épaississement', 'Cette apposition permet l’épaississement de l’os au cours de la croissance.'],
];
const ENDOSTE = [['Endoste', 'L’endoste recouvre les surfaces intérieures, celles qui délimitent la cavité médullaire et les canaux de Havers. Il est constitué d’une couche de cellules mésenchymateuses.']];
const FONDAMENTAL = ['Système fondamental', 'L’os primaire subsistera sous forme de minces couches circonférentielles du côté interne et externe de la diaphyse, déposées directement sous l’endoste et sous le périoste. Ces zones sont définies comme le système fondamental interne et externe.'];
const HAVERS = ['Canaux de Havers', 'Ces canaux de Havers contiennent des capillaires sanguins et des fibres nerveuses amyéliniques.'];
const OSTEOCYTES = [
  ['Ostéocytes', 'Ce sont des ostéoblastes différenciés, incapables de se diviser, entièrement entourés par la MEC osseuse minéralisée.'],
  ['Ostéoplastes', 'Les ostéocytes siègent dans des logettes (ostéoplastes) d’où partent des canalicules anastomosés contenant leurs prolongements cytoplasmiques, fins, nombreux, plus ou moins longs, reliés entre eux par des jonctions communicantes (GAP).'],
];
const NUTRITION = ['Nutrition', 'Les substances nutritives qui proviennent du sang atteignent les ostéocytes en diffusant soit dans les canalicules autour des prolongements cellulaires, soit dans les cellules elles-mêmes, passant de l’une à l’autre grâce aux jonctions communicantes.'];
const MOELLE = ['Espaces médullaires', 'Ces espaces renferment des vaisseaux et une moelle adipeuse contenant du tissu hématopoïétique.'];

export const PARTS = {
  // ---------------- les pièces osseuses ----------------
  p_compact: { level: 'piece', n: 'Os compact', p: 41, dive: 'compact', d: [
    ['Résistance', 'Dans l’os cortical (corticale des os longs, plats et courts, tables des os du crâne), le tissu osseux compact représente 95 % du volume total du tissu (espaces conjonctifs réduits à 5 %), ce qui explique sa grande résistance mécanique.'],
  ], v: {
    long: [['Os long', 'L’os long est formé d’un cylindre creux, la diaphyse, et de deux extrémités renflées, les épiphyses, qui sont composées de travées d’os spongieux et recouvertes d’une fine couche d’os compact, ou d’une couche de cartilage hyalin au niveau des articulations.']],
    court: [['Os court', 'L’os court est un bloc de tissu spongieux enveloppé d’une mince coque de tissu compact.']],
    plat: [['Os plat', 'L’os plat est formé d’une couche d’os spongieux, le diploé, compris entre deux épaisseurs d’os compact.']],
  } },
  p_spongieux: { level: 'piece', n: 'Os spongieux', p: 40, dive: 'spongieux', d: [
    ['Une éponge', 'Lorsqu’il est formé de minces travées disposées en réseau autour de nombreuses cavités, il a l’aspect d’une éponge et s’appelle os spongieux.'],
  ], v: {
    plat: [['Diploé', 'L’os plat est formé d’une couche d’os spongieux, le diploé, compris entre deux épaisseurs d’os compact.']],
  } },
  p_cavite: { level: 'piece', n: 'Cavité médullaire', p: 35, only: ['long'], d: [
    ['Moelle', 'Le tissu osseux abrite la moelle hématogène qui assure le renouvellement des cellules sanguines.'],
  ] },
  p_conjugaison: { level: 'piece', n: 'Cartilage de conjugaison', p: 40, only: ['long'], dive: 'ossification', variant: 'endochondrale', d: [
    ['Métaphyse', 'La métaphyse est la zone qui unit la diaphyse à chacune des deux épiphyses. Dans l’os en croissance, elle est occupée par le cartilage de conjugaison.'],
  ] },
  p_articulaire: { level: 'piece', n: 'Cartilage articulaire', p: 40, only: ['long'], d: [
    ['Articulations', 'Les épiphyses sont recouvertes d’une fine couche d’os compact, ou d’une couche de cartilage hyalin au niveau des articulations.'],
  ] },
  p_perioste: { level: 'piece', n: 'Périoste', p: 44, d: PERIOSTE },
  p_endoste: { level: 'piece', n: 'Endoste', p: 44, only: ['long'], d: ENDOSTE },

  // ---------------- l'os compact ----------------
  k_osteone: { level: 'compact', n: 'Ostéone', p: 41, dive: 'osteone', d: [
    ['Ostéones', 'L’os compact est composé par la juxtaposition d’ostéones cylindriques de 200 à 300 µm de diamètre, alignés parallèlement à l’axe diaphysaire.'],
    ['Lamelles', 'Chaque ostéone est composé de lamelles concentriques et centré par un canal dit « de Havers ».'],
  ] },
  k_havers: { level: 'compact', n: 'Canal de Havers', p: 41, d: [HAVERS] },
  k_volkmann: { level: 'compact', n: 'Canal de Volkmann', p: 41, d: [['Canaux de Volkmann', 'Les canaux de Havers sont reliés entre eux, ainsi qu’avec la cavité médullaire et la surface de l’os, par des canaux transversaux ou obliques, appelés les canaux de Volkmann.']] },
  k_interstitiel: { level: 'compact', n: 'Système interstitiel', p: 41, d: [['Vestiges', 'Entre les ostéones se trouvent des lamelles osseuses, vestiges d’ostéones anciens partiellement résorbés et constituant les systèmes interstitiels.']] },
  k_externe: { level: 'compact', n: 'Système fondamental externe', p: 43, d: [FONDAMENTAL] },
  k_interne: { level: 'compact', n: 'Système fondamental interne', p: 43, d: [FONDAMENTAL] },
  k_perioste: { level: 'compact', n: 'Périoste', p: 44, d: PERIOSTE },
  k_endoste: { level: 'compact', n: 'Endoste', p: 44, d: ENDOSTE },

  // ---------------- l'ostéone ----------------
  o_lamelles: { level: 'osteone', n: 'Lamelles concentriques', p: 35, d: [
    ['Lamelle', 'La lamelle est l’unité du tissu osseux. Son épaisseur varie de 3 à 7 microns, et sa matrice est percée par de petites cavités qui logent chacune une cellule (ostéocyte). Ces cavités sont reliées entre elles par de fins canalicules.'],
  ] },
  o_collagene: { level: 'osteone', n: 'Fibres de collagène', p: 41, dive: 'matrice', d: [
    ['Direction', 'Les fibres de collagène sont arrangées parallèlement selon une direction qui se modifie dans chaque lamelle successive, conférant au tissu cortical une résistance mécanique optimale, avec un aspect biréfringent caractéristique en microscopie optique.'],
  ] },
  o_osteocytes: { level: 'osteone', n: 'Ostéocytes', p: 37, dive: 'cellules', d: [...OSTEOCYTES, NUTRITION] },
  o_havers: { level: 'osteone', n: 'Canal de Havers', p: 41, d: [HAVERS] },
  o_lisere: { level: 'osteone', n: 'Liseré préosseux', p: 43, d: [
    ['Pas encore calcifiée', 'La lamelle la plus centrale, n’étant pas encore calcifiée, est constituée de substance ostéoïde et est toujours plus colorable que les autres ; elle porte le nom de « liseré préosseux ».'],
    ['Ostéone achevé', 'Dans un ostéone achevé, il n’y a plus de liseré préosseux parce que la lamelle la plus centrale s’est calcifiée.'],
  ] },
  o_osteoblastes: { level: 'osteone', n: 'Ostéoblastes', p: 42, d: [['Dans le canal', 'De nouvelles cellules ostéoprogénitrices se déposent sur la matrice osseuse ainsi formée, se transforment en ostéoblastes qui sécrètent à leur tour une matrice dans laquelle ils seront piégés.']] },
  o_cimentante: { level: 'osteone', n: 'Ligne cimentante', p: 43, d: [['Limite', 'L’ostéone est formé de lamelles osseuses concentriques ; la plus externe est séparée du tissu voisin par une ligne irrégulière, la « ligne cimentante », qui délimite l’ancienne cavité de résorption.']] },
  o_ancien: { level: 'osteone', n: 'Os primaire', p: 42, d: [
    ['Os primaire', 'L’os primaire est formé de lamelles parallèles, concentriques à la cavité médullaire, élaborées par appositions successives à partir du périoste et de l’endoste. L’os primaire forme la presque totalité de l’os compact chez le nouveau-né.'],
  ] },

  // ---------------- l'os spongieux ----------------
  s_travees: { level: 'spongieux', n: 'Travées osseuses', p: 41, d: [
    ['Réseau', 'Il s’agit de travées anastomosées entre elles dans les trois dimensions de l’espace, réalisant une véritable « éponge » enserrant dans ses mailles des espaces médullaires volumineux.'],
    ['Orientation', 'L’orientation des travées dépend essentiellement des lignes de forces auxquelles elles sont soumises (contraintes mécaniques).'],
    ['Résistance', 'Il est caractérisé par un volume beaucoup plus important d’espaces conjonctifs (70 à 80 %), d’où sa plus faible résistance mécanique.'],
  ] },
  s_osteocytes: { level: 'spongieux', n: 'Logettes des ostéocytes', p: 41, dive: 'cellules', d: [['Orifices', 'Les différentes travées sont percées de petits orifices noirs qui sont les logettes des ostéocytes.']] },
  s_moelle: { level: 'spongieux', n: 'Tissu hématopoïétique', p: 41, d: [MOELLE, ['Avec l’âge', 'Le territoire hématopoïétique, diffus chez le sujet jeune, se rétrécit progressivement au cours de la vie.']] },
  s_adipeuse: { level: 'spongieux', n: 'Moelle adipeuse', p: 41, d: [MOELLE] },
  s_vaisseaux: { level: 'spongieux', n: 'Vaisseaux', p: 41, d: [MOELLE] },

  // ---------------- les cellules osseuses ----------------
  c_osteoblaste: { level: 'cellules', n: 'Ostéoblastes', p: 36, d: [
    ['Ostéoformation', 'Ce sont les cellules de l’ostéoformation, c’est-à-dire la synthèse de la matrice osseuse organique. Elles se disposent sur un support en une couche continue de petites cellules cuboïdes mononucléées, dont le noyau occupe le pôle opposé à celui du support de l’ostéosynthèse (pôle basal).'],
    ['Basophile', 'Le pôle apical est très basophile, le réticulum endoplasmique rugueux (RER) y est très développé et dilaté en citernes. La membrane cytoplasmique apicale est riche en phosphatases alcalines.'],
    ['Origine', 'Les ostéoblastes ont pour origine les cellules souches mésenchymateuses pluripotentes, qui proviennent soit de l’endoste, soit du périoste.'],
  ] },
  c_osteoide: { level: 'cellules', n: 'Substance ostéoïde', p: 37, d: [['Matrice organique', 'La fonction principale des ostéoblastes est de synthétiser la matrice organique, appelée aussi substance ostéoïde, et de participer à sa minéralisation.']] },
  c_bordantes: { level: 'cellules', n: 'Cellules bordantes', p: 37, d: [['Au repos', 'D’autres sont mis au repos sous forme de cellules bordantes tapissant les surfaces osseuses. En cas de besoin, ces cellules sont capables de se multiplier et de se redifférencier en ostéoblastes actifs.']] },
  c_osteocyte: { level: 'cellules', n: 'Ostéocytes', p: 37, d: [...OSTEOCYTES,
    ['Rôle', 'Les ostéocytes, avec des capacités de synthèse et de résorption limitées, participent au maintien de la matrice osseuse et contribuent à l’homéostasie phospho-calcique.']] },
  c_canalicules: { level: 'cellules', n: 'Canalicules', p: 37, d: [NUTRITION] },
  c_osteoclaste: { level: 'cellules', n: 'Ostéoclaste', p: 38, d: [
    ['Géante', 'Les ostéoclastes sont des cellules géantes, plurinucléées (10 à 20 noyaux), qui sont hautement mobiles, pouvant se déplacer sur les travées osseuses et dans les lacunes de résorption qu’elles créent : les lacunes de Howship.'],
    ['Noyaux', 'Les noyaux sont refoulés au pôle opposé à la surface osseuse.'],
    ['Origine', 'La lignée ostéoclastique dérive de précurseurs hématopoïétiques circulants, apparentés à la lignée monocytaire, qui colonisent la moelle osseuse et se différencient en pré-ostéoclastes mononucléés. Ces derniers fusionnent plus tard pour former des ostéoclastes matures multinucléés.'],
  ] },
  c_bordure: { level: 'cellules', n: 'Bordure en brosse', p: 38, d: [['Replis', 'Le pôle de la cellule en contact avec l’os présente de nombreux replis au niveau de la membrane plasmique, à l’aspect d’une bordure en brosse, permettant d’augmenter la surface de contact.']] },
  c_zone: { level: 'cellules', n: 'Zone claire', p: 38, d: [['Une ventouse', 'La zone de contact est pauvre en organites, d’où son aspect clair en microscopie optique. Cette « zone claire », à fonction contractile, agirait comme une ventouse en fixant l’ostéoclaste sur le pourtour de la lacune de résorption.']] },
  c_howship: { level: 'cellules', n: 'Lacune de Howship', p: 38, d: [['Lacune de résorption', 'Les ostéoclastes peuvent se déplacer sur les travées osseuses et dans les lacunes de résorption qu’elles créent : les lacunes de Howship.']] },
  c_os: { level: 'cellules', n: 'Matrice osseuse', p: 35, dive: 'matrice', d: [['Deux phases', 'La MEC occupe environ 95 % du volume tissulaire et peut être subdivisée en deux phases : une phase organique (20 %), composée de fibres collagènes et de substance fondamentale, et une phase minérale (70 %) constituée essentiellement de phosphates calciques.']] },

  // ---------------- la matrice ----------------
  x_collagene: { level: 'matrice', n: 'Fibres de collagène', p: 36, d: [['Phase organique', 'Elle est composée de 90 % de fibres de collagène (la plupart de type I) et 10 % de substance fondamentale.']] },
  x_cristaux: { level: 'matrice', n: 'Cristaux d’hydroxyapatite', p: 36, d: [
    ['Phase minérale', 'La phase minérale se compose de deux fractions : une fraction amorphe constituée de phosphates calciques et une fraction cristalline constituée de cristaux d’hydroxyapatites (phosphate de calcium cristallisé), dont la formule globale est Ca10 (PO4)6 (OH)2.'],
    ['Aiguilles', 'Ces cristaux sont visibles en ME entre les fibres de collagène et/ou à l’intérieur de celles-ci, sous la forme de petites aiguilles hexagonales, denses aux électrons.'],
    ['Échanges', 'Les ions Ca2+ et PO4 3- situés en surface des cristaux participent à des échanges rapides avec le liquide interstitiel et donc avec le sang.'],
  ] },
  x_proteines: { level: 'matrice', n: 'Protéines non collagéniques', p: 36, d: [['Minéralisation', 'Des protéines non collagéniques comme l’ostéopontine, l’ostéonectine et l’ostéocalcine. Ces protéines interviennent dans la minéralisation du tissu osseux et la cohésion entre ses différents composants.']] },
  x_fondamentale: { level: 'matrice', n: 'Substance fondamentale', p: 36, d: [['Peu hydratée', 'La faible teneur en protéoglycans est à l’origine de la faible teneur en eau du tissu osseux, ce qui en fait un des tissus les moins hydratés après l’émail des dents.']] },

  // ---------------- l'ossification ----------------
  f_mesenchyme: { level: 'ossification', n: 'Cellules mésenchymateuses', p: 38, only: ['membraneuse'], d: [['Support', 'Lorsque ce support est un tissu conjonctif muqueux, l’ossification est dite membraneuse.'], ['Os plats', 'L’ossification membraneuse est à l’origine de la plupart des os plats.']] },
  f_travees: { level: 'ossification', n: 'Travées denses', p: 39, only: ['membraneuse'], d: [['Travées', 'Par endroits, la substance fondamentale du tissu mésenchymateux se modifie et forme un réseau de travées denses.']] },
  f_osteoblastes: { level: 'ossification', n: 'Ostéoblastes', p: 39, d: [], v: {
    membraneuse: [['En rangées', 'Des cellules mésenchymateuses s’appliquent en rangées contre ces travées, se transforment en ostéoblastes et élaborent la matrice organique.']],
    endochondrale: [['Sur les travées', 'Des cellules mésenchymateuses prennent appui sur les travées calcifiées et s’y transforment en ostéoblastes.']],
  } },
  f_osteocytes: { level: 'ossification', n: 'Ostéocytes', p: 39, only: ['membraneuse'], d: [['Enfermés', 'Les ostéoblastes s’enferment dans la substance ostéoïde néoformée et se transforment ainsi en ostéocytes.']] },
  f_hyaline: { level: 'ossification', n: 'Couche hyaline', p: 55, src: LECTURE, only: ['endochondrale'], d: [['Réserve', 'Couche hyaline : réserve de chondrocytes.']] },
  f_serie: { level: 'ossification', n: 'Cartilage sérié', p: 55, src: LECTURE, only: ['endochondrale'], d: [['Croissance axiale', 'Couche de cartilage sérié : croissance isogénique axiale.']] },
  f_hypertrophie: { level: 'ossification', n: 'Cartilage hypertrophié', p: 39, only: ['endochondrale'], d: [['Hypertrophie', 'Dans le cartilage de conjugaison, les chondrocytes s’hypertrophient, sécrètent des enzymes qui déclenchent la calcification de la matrice extracellulaire (phosphatases alcalines), puis dégénèrent.']] },
  f_logettes: { level: 'ossification', n: 'Travées calcifiées', p: 39, only: ['endochondrale'], d: [['Logettes vides', 'Ceci aboutit à la formation de logettes vides séparées par des travées calcifiées.']] },
  f_vaisseaux: { level: 'ossification', n: 'Vaisseaux', p: 39, only: ['endochondrale'], d: [['Invasion', 'Ces logettes sont envahies par des vaisseaux accompagnés de cellules mésenchymateuses.']] },
};

export const MECHANISMS = [
  { id: 'remaniement', level: 'osteone', title: 'Le remaniement haversien', steps: [
    { p: 42, part: 'o_ancien', show: 'primaire', t: 'L’os primaire est formé de lamelles parallèles, concentriques à la cavité médullaire. La transformation d’os primaire en os secondaire est le résultat d’un remaniement continuel.' },
    { p: 42, part: 'o_cimentante', show: 'creuse', t: 'Les ostéoclastes s’enfoncent dans l’os lamellaire de la paroi du cylindre osseux et y creusent des canaux d’abord obliques puis longitudinaux. Sous l’action lytique des ostéoclastes, ces canaux vont, dans un premier temps, s’élargir.' },
    { p: 42, part: 'o_osteoblastes', show: 'colonise', t: 'Ils sont colonisés par des cellules ostéoprogénitrices attachées à la paroi du canal et se transformant en ostéoblastes.' },
    { p: 42, part: 'o_lamelles', show: 'depot', t: 'Les ostéoblastes sécrètent de la matrice ostéoïde qui va rapidement se minéraliser. De nouvelles cellules ostéoprogénitrices se déposent sur la matrice osseuse ainsi formée, se transforment en ostéoblastes qui sécrètent à leur tour une matrice dans laquelle ils seront piégés,' },
    { p: 43, part: 'o_havers', show: 'havers', t: 'et ainsi de suite jusqu’à ce que le tunnel primitif soit réduit à un étroit canal, le canal de Havers, contenant un vaisseau sanguin et du tissu conjonctif. La structure qui l’entoure est un ostéone ou « système de Havers ».' },
  ] },
  { id: 'osteocyte', level: 'cellules', title: 'De l’ostéoblaste à l’ostéocyte', steps: [
    { p: 37, part: 'c_osteoblaste', show: 'synthese', t: 'La fonction principale des ostéoblastes est de synthétiser la matrice organique, appelée aussi substance ostéoïde, et de participer à sa minéralisation.' },
    { p: 37, part: 'c_osteoide', show: 'enferme', t: 'Au fur et à mesure que la matrice est synthétisée et minéralisée, les ostéoblastes deviennent moins actifs et s’aplatissent.' },
    { p: 37, part: 'c_osteocyte', show: 'piege', t: 'Certains ostéoblastes s’incorporent à l’ostéoïde et deviennent alors des ostéocytes.' },
    { p: 37, part: 'c_bordantes', show: 'piege', t: 'D’autres sont mis au repos sous forme de cellules bordantes tapissant les surfaces osseuses.' },
  ] },
  { id: 'resorption', level: 'cellules', title: 'La résorption osseuse', steps: [
    { p: 38, part: 'c_zone', show: 'adhere', t: 'La résorption débute par l’adhérence de l’ostéoclaste sur la travée osseuse avec constitution d’une « poche » hermétique entre membrane plissée et os,' },
    { p: 38, part: 'c_bordure', show: 'protons', t: 'dans laquelle l’ostéoclaste relargue notamment des ions H+ grâce à une pompe à protons.' },
    { p: 38, part: 'c_howship', show: 'enzymes', t: 'Il s’ensuit une dissolution de la phase minérale du tissu osseux sous l’action d’acides organiques et sous l’effet d’enzymes lysosomiales.' },
    { p: 38, part: 'c_osteoclaste', show: 'phagocytose', t: 'Les résidus de cette digestion sont alors résorbés par phagocytose pour subir une seconde digestion lysosomiale, intracellulaire.' },
  ] },
  { id: 'hormones', level: 'cellules', title: 'PTH et calcitonine', steps: [
    { p: 44, part: 'c_os', show: 'reserve', t: 'L’os représente une réserve considérable de sels minéraux. Il renferme 99 % du calcium et 88 % du phosphore de l’organisme.' },
    { p: 44, part: 'c_osteoclaste', show: 'pth', t: 'L’hormone parathyroïdienne (PTH) est une hormone hypercalcémiante qui a comme rôle essentiel de stimuler la résorption osseuse. La PTH agit directement sur l’ostéoclaste ou indirectement, en induisant la sécrétion de facteurs locaux par les ostéoblastes qui activent à leur tour l’ostéoclaste.' },
    { p: 44, part: 'c_osteoclaste', show: 'calcitonine', t: 'La calcitonine est une hormone antagoniste de la PTH (hypocalcémiante, hypophosphorémiante). Elle agit directement sur les ostéoclastes, diminuant ainsi l’ostéoclasie et favorisant le stockage du calcium dans l’os.' },
  ] },
  { id: 'calcification', level: 'matrice', title: 'La calcification', steps: [
    { p: 40, part: 'x_proteines', show: 'ions', t: 'Dépôt de la fraction amorphe : les ions calcium sont excrétés dans la MEC par les ostéoblastes ou les ostéocytes, sous forme de complexes protéine-calcium.' },
    { p: 40, part: 'x_fondamentale', show: 'amorphe', t: 'Ils s’en détachent immédiatement et s’associent aux ions phosphates pour précipiter sous forme de sels insolubles instables.' },
    { p: 40, part: 'x_cristaux', show: 'nucleation', t: 'La nucléation est le dépôt des premières mailles du réseau cristallin.' },
    { p: 40, part: 'x_cristaux', show: 'accretion', t: 'L’étape suivante est l’accrétion, au cours de laquelle les cristaux s’accroissent à partir des premières mailles produites au cours de la nucléation. De cette façon, une vague de minéralisation rapide se propage dans l’ostéoïde nouvellement formé.' },
  ] },
  { id: 'membraneuse', level: 'ossification', variant: 'membraneuse', title: 'L’ossification membraneuse', steps: [
    { p: 39, part: 'f_travees', show: 'travees', t: 'Par endroits, la substance fondamentale du tissu mésenchymateux se modifie et forme un réseau de travées denses.' },
    { p: 39, part: 'f_osteoblastes', show: 'osteoblastes', t: 'Des cellules mésenchymateuses s’appliquent en rangées contre ces travées, se transforment en ostéoblastes et élaborent la matrice organique.' },
    { p: 39, part: 'f_osteocytes', show: 'osteocytes', t: 'Les ostéoblastes s’enferment dans la substance ostéoïde néoformée et se transforment ainsi en ostéocytes.' },
  ] },
  { id: 'endochondrale', level: 'ossification', variant: 'endochondrale', title: 'L’ossification endochondrale', steps: [
    { p: 39, part: 'f_serie', show: 'proliferation', t: 'Jusqu’à l’âge adulte, la croissance en longueur des os s’effectue grâce à la prolifération des cartilages de conjugaison suivie d’une ossification endochondrale.' },
    { p: 39, part: 'f_hypertrophie', show: 'hypertrophie', t: 'Dans le cartilage de conjugaison, les chondrocytes s’hypertrophient, sécrètent des enzymes qui déclenchent la calcification de la matrice extracellulaire (phosphatases alcalines), puis dégénèrent.' },
    { p: 39, part: 'f_logettes', show: 'logettes', t: 'Ceci aboutit à la formation de logettes vides séparées par des travées calcifiées.' },
    { p: 39, part: 'f_vaisseaux', show: 'vaisseaux', t: 'Ces logettes sont envahies par des vaisseaux accompagnés de cellules mésenchymateuses' },
    { p: 39, part: 'f_osteoblastes', show: 'osteoblastes', t: 'qui prennent appui sur les travées calcifiées et s’y transforment en ostéoblastes.' },
  ] },
];

export const INTRO = [
  'Le tissu osseux est un tissu conjonctif spécialisé, de structure lamellaire, dont la substance fondamentale est minéralisée. Cette minéralisation confère à l’os sa rigidité et sa solidité.',
  'Il joue 3 fonctions essentielles : une fonction mécanique, une fonction métabolique et une fonction hématopoïétique.',
];
