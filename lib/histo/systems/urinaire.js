// L'appareil urinaire, PCEM2 — every word is Pr Nozha Chakroun's, from her
// course «Appareil urinaire» (Histologie spéciale, Faculté de médecine de
// Nouakchott). Sentences are copied, not rewritten: a student revising here
// is revising the sentence the exam is written from. `p` is the page of the
// course. Only spelling slips are mended («soutient» → «soutien»).
//
// A level is one scene in the lab (lib/histo/scenes/urinaire.js), from the
// organ down to the filtration barrier; a part is a structure in it, and
// `dive` names the level that opens when the student goes into it.

export const SOURCE = 'Pr N. Chakroun — Appareil urinaire, PCEM2';
// The physiology steps of the barrier quote the physiology course instead.
const PHYSIO = 'Dr A. Beichar — Physiologie rénale';

export const LEVELS = [
  { id: 'rein', title: 'Le rein', zoom: '×1' },
  { id: 'nephron', title: 'Le néphron', zoom: '×40' },
  { id: 'corpuscule', title: 'Le corpuscule de Malpighi', zoom: '×400' },
  { id: 'barriere', title: 'La barrière de filtration', zoom: '×20 000' },
  { id: 'urothelium', title: "L'urothélium", zoom: '×400' },
];

export const PARTS = {
  // ---------------- le rein ----------------
  cortex: { level: 'rein', n: 'Zone corticale', dive: 'nephron', p: 4, d: [
    ['Zone corticale', "La zone corticale est formée par des formations pyramidales étroites et allongées, les pyramides de Ferrein ou irradiations médullaires."],
    ['Ses zones', "Le cortex corticis, région sous-capsulaire peu épaisse, dépourvue de corpuscules ; le labyrinthe rénal, zone située sous le cortex corticis et entre les pyramides de Ferrein ; les colonnes de Bertin, situées entre les pyramides de Malpighi."],
  ] },
  corticis: { level: 'rein', n: 'Cortex corticis', p: 4, d: [
    ['Cortex corticis', 'Région sous-capsulaire peu épaisse, dépourvue de corpuscules.'],
  ] },
  pyramide: { level: 'rein', n: 'Pyramides de Malpighi', dive: 'nephron', p: 4, d: [
    ['Zone médullaire', "L'examen macroscopique du rein montre une zone médullaire, interne et une zone corticale externe."],
    ['Pyramides de Malpighi', "La zone médullaire est faite de formations pyramidales dont le sommet est dirigé vers le hile et la base est du côté périphérique : les pyramides de Malpighi."],
  ] },
  papille: { level: 'rein', n: 'Papille rénale', p: 4, d: [
    ['Papille', "Le sommet de chaque pyramide fait saillie au niveau d'un petit calice formant la papille rénale."],
  ] },
  bertin: { level: 'rein', n: 'Colonnes de Bertin', p: 4, d: [
    ['Colonnes de Bertin', 'Latéralement les pyramides sont séparées par des expansions tissulaires corticales : les colonnes de Bertin.'],
    ['Vaisseaux', 'Les artères interlobaires pénètrent dans les colonnes de Bertin et longent les pyramides de Malpighi.'],
  ] },
  ferrein: { level: 'rein', n: 'Pyramides de Ferrein', dive: 'nephron', p: 4, d: [
    ['Pyramides de Ferrein', "Formations pyramidales étroites et allongées, les pyramides de Ferrein ou irradiations médullaires : leur base se confond avec celle des pyramides de Malpighi, leur sommet est périphérique et n'atteint pas la surface du rein."],
    ['Lobule rénal', 'Le lobule rénal correspond à la portion parenchymateuse centrée sur une pyramide de Ferrein, ainsi que le cortex rénal voisin (labyrinthe).'],
  ] },
  calices: { level: 'rein', n: 'Petits et grands calices', p: 14, d: [
    ['Calices', "Le sommet de chacune des pyramides de Malpighi s'engage dans un petit calice, il existe une dizaine de petits calices qui confluent pour donner deux ou trois cavités plus importantes : les grands calices qui eux-mêmes s'unissent pour former le bassinet."],
  ] },
  bassinet: { level: 'rein', n: 'Bassinet', dive: 'urothelium', p: 14, d: [
    ['Bassinet', "Les grands calices s'unissent pour former le bassinet, lequel se continue par l'uretère qui relie le rein à la vessie."],
    ['Urothélium', "L'épithélium des voies urinaires est spécifique, il s'agit de l'urothélium, que l'on retrouve dans les calices, le bassinet, l'uretère et la vessie."],
  ] },
  uretere: { level: 'rein', n: 'Uretère', dive: 'urothelium', p: 14, d: [
    ['Uretère', "L'uretère est un tube musculaire long et étroit qui véhicule l'urine du rein à la vessie, sa paroi est formée de 3 couches : une muqueuse, une musculeuse et une adventice."],
    ['Muqueuse', "La muqueuse comprend un épithélium particulier appelé urothélium et un chorion conjonctivo-élastique. Elle est plissée à l'état vide, dessinant une lumière étoilée en coupe transversale."],
    ['Musculeuse', "La musculeuse est formée de 2 couches de fibres musculaires lisses dans la partie proximale de l'uretère : une longitudinale interne et une circulaire externe. Dans le 1/3 inférieur, elle s'enrichit d'une couche supplémentaire formée de fibres musculaires longitudinales."],
    ['Péristaltisme', "Les mouvements péristaltiques sous le contrôle du système nerveux végétatif, assurent la progression de l'urine vers la vessie."],
  ] },
  arteres: { level: 'rein', n: 'Artères du rein', p: 13, d: [
    ['Type terminal', 'La vascularisation sanguine du rein est très développée, le réseau artériel est de type terminal.'],
    ['Artère rénale', "L'artère rénale aborde le rein au niveau du hile, se divise en quelques branches d'où se détachent les artères interlobaires."],
    ['Artères arquées', 'À la base des pyramides de Malpighi, les artères interlobaires se divisent pour donner les artères arquées qui empruntent un trajet parallèle à la surface du rein.'],
    ['Artères interlobulaires', 'Des artères arquées naissent des artères interlobulaires qui se dirigent vers la surface et qui longent les pyramides de Ferrein.'],
  ] },
  veines: { level: 'rein', n: 'Veines du rein', p: 13, d: [
    ['Retour veineux', 'Le retour veineux est assuré par les veines étoilées situées dans la capsule, elles se continuent par les veines interlobulaires drainant les réseaux capillaires issus des artères efférentes des glomérules.'],
    ['Jusqu’à la veine rénale', 'Ces veines interlobulaires se jettent dans les veines arciformes qui reçoivent les veines droites ascendantes issues des réseaux capillaires médullaires. Les veines arciformes se jettent dans les veines interlobaires qui confluent pour donner la veine rénale.'],
  ] },

  // ---------------- le néphron ----------------
  n_corpuscule: { level: 'nephron', n: 'Corpuscule de Malpighi', dive: 'corpuscule', p: 5, d: [
    ['Segment glomérulaire filtrant', 'Le néphron est constitué de 2 segments : un segment glomérulaire filtrant, le corpuscule de Malpighi, et un segment tubulaire sécréteur.'],
    ['Un million', "Chaque rein est constitué d'environ 1 million de néphrons, unités morpho-fonctionnelles du rein."],
  ] },
  tcp: { level: 'nephron', n: 'Segment proximal (TCP)', p: 9, d: [
    ['Structure', "Segment le plus long et le plus large du néphron. Prend naissance au niveau du pôle urinaire du glomérule. Il est formé par un épithélium simple cubique avec un pôle apical qui présente une différenciation apicale : la bordure en brosse qui correspond à des microvillosités."],
    ['Pôle basal', "La membrane du pôle basal des cellules s'invagine profondément et les espaces entre ces replis membranaires sont occupés par des mitochondries allongées en séries le long des replis."],
    ['Pourquoi', "Ces dispositifs augmentent considérablement les surfaces d'échange et les mitochondries représentent une source importante d'énergie."],
    ['Deux parties', 'Un segment proximal : constitué par une partie contournée suivie par une partie droite.'],
  ] },
  henle_desc: { level: 'nephron', n: 'Anse de Henlé — branche descendante', p: 10, d: [
    ['Structure', "La transition est brutale entre ce segment et le segment proximal, son diamètre est nettement plus petit et revêtu par un épithélium pavimenteux simple."],
    ['Perméable à l’eau', "La branche descendante de l'anse de Henlé est perméable à l'eau."],
  ] },
  henle_asc: { level: 'nephron', n: 'Anse de Henlé — branche ascendante', p: 10, d: [
    ['Imperméable à l’eau', "La branche ascendante, au contraire, rejette activement le sodium dans l'interstitium et est imperméable à l'eau."],
  ] },
  tcd: { level: 'nephron', n: 'Segment distal (TCD)', p: 10, d: [
    ['Structure', "L'épithélium de revêtement du tube distal est cubique simple fait de cellules à cytoplasme clair sans différenciation apicale mais le pôle basal est occupé par les bâtonnets de Heidenhain."],
    ['En ME', "Le pôle apical comporte quelques microvillosités, au pôle basal, il existe des invaginations avec des mitochondries moins alignées qu'au niveau du segment proximal."],
    ['Fonction', "En plus de son rôle dans la réabsorption du Na+ sous le contrôle de l'aldostérone, le tube distal effectue la sécrétion active d'ions H+ participant ainsi à l'équilibre acido-basique."],
  ] },
  n_macula: { level: 'nephron', n: 'Macula densa', dive: 'corpuscule', p: 11, d: [
    ['Macula densa', "La macula densa est une plaque cellulaire de l'épithélium du segment distal du néphron qui se différencie en regard de l'angle que forment artère afférente et efférente."],
  ] },
  collecteur: { level: 'nephron', n: 'Tube collecteur', p: 12, d: [
    ['Tube collecteur', "Il reçoit les segments distaux des néphrons. La largeur de ces tubes augmente des pyramides de Malpighi jusqu'à la papille où ils s'ouvrent dans un petit calice. Les tubes de Bellini représentent la portion la plus large et distale des tubes collecteurs."],
    ['En MO', "L'épithélium est cubique simple dans sa portion initiale, puis cylindrique dans les tubes de Bellini. Le pôle apical des cellules du tube collecteur bombe dans la lumière, leur cytoplasme est clair pour certaines cellules et sombre pour d'autres."],
    ['En ME', 'Les cellules claires sont pauvres en organites, les cellules sombres présentent de nombreuses mitochondries et ribosomes. Au niveau du pôle apical, il existe quelques microvillosités et des vésicules.'],
    ['ADH', "Les cellules du tube collecteur présentent des récepteurs spécifiques de l'hormone antidiurétique (ADH), cette hormone posthypophysaire assure le contrôle de la perméabilité à l'eau de ces cellules."],
  ] },
  interstitium: { level: 'nephron', n: 'Tissu interstitiel', p: 13, d: [
    ['Tissu interstitiel', 'Les tubes urinaires sont entourés d’un tissu conjonctif lâche, très riche en capillaires sanguins et lymphatiques ainsi que des fibres nerveuses.'],
  ] },

  // ---------------- le corpuscule ----------------
  afferente: { level: 'corpuscule', n: 'Artériole afférente', p: 6, d: [
    ['Pôle vasculaire', 'Une artériole afférente se divise à ce niveau en 4 à 6 branches donnant naissance aux capillaires glomérulaires drainés par une artère efférente au niveau du même pôle formant ainsi un système porte artériel.'],
  ] },
  efferente: { level: 'corpuscule', n: 'Artériole efférente', p: 6, d: [
    ['Système porte artériel', 'Les capillaires glomérulaires sont drainés par une artère efférente au niveau du même pôle, formant ainsi un système porte artériel.'],
  ] },
  flocculus: { level: 'corpuscule', n: 'Capillaires glomérulaires (flocculus)', dive: 'barriere', p: 7, d: [
    ['Fenêtrés', 'Les capillaires glomérulaires constituant le flocculus sont de type fenêtré. L’axe du flocculus étant occupé par un tissu appelé mésangium.'],
    ['Membrane basale', "L'endothélium des capillaires glomérulaires repose sur une membrane basale épaisse formée par 3 couches : une couche centrale dense (lamina densa) et deux couches périphériques moins denses (lamina rara)."],
  ] },
  podocytes: { level: 'corpuscule', n: 'Podocytes (feuillet viscéral)', dive: 'barriere', p: 7, d: [
    ['Feuillet viscéral', 'Est formé par des cellules volumineuses et différenciées : les podocytes qui entourent les capillaires par des prolongements cytoplasmiques de premier et de second ordre et se terminent par des extrémités fines : les pédicelles.'],
    ['Fentes de filtration', 'Les extrémités des pédicelles sont reliées entre elles par des diaphragmes (6 nm) au niveau des fentes de filtration.'],
  ] },
  parietal: { level: 'corpuscule', n: 'Feuillet pariétal (capsule de Bowman)', p: 6, d: [
    ['Capsule de Bowman', "Chaque glomérule est entouré d'une capsule épithéliale, la capsule de Bowman, formée par un feuillet pariétal qui forme la limite interne de la capsule et un feuillet viscéral qui recouvre les anses capillaires glomérulaires."],
    ['Feuillet pariétal', "Est formé par des cellules aplaties. Ce feuillet est en continuité avec l'épithélium du tube contourné proximal."],
    ['Chambre urinaire', 'Entre les deux feuillets se définit un espace virtuel : la chambre urinaire qui se prolonge au niveau du pôle urinaire par le tube contourné proximal.'],
  ] },
  mesangium: { level: 'corpuscule', n: 'Mésangium', p: 8, d: [
    ['Mésangium', 'Le mésangium est formé par une matrice mésangiale (collagène et protéoglycanes) et des cellules mésangiales, riches en organites, possèdent des prolongements qui s’étendent dans la matrice.'],
    ['Rôle', 'Elles jouent un rôle de phagocytose et de soutien du peloton capillaire.'],
  ] },
  pole_urinaire: { level: 'corpuscule', n: 'Pôle urinaire', p: 6, d: [
    ['Pôle urinaire', 'Un pôle urinaire, qui marque le début du tube contourné proximal.'],
  ] },
  ruyter: { level: 'corpuscule', n: 'Cellules myoépithélioïdes (Ruyter)', p: 11, d: [
    ['Cellules granuleuses', "Ce sont des cellules musculaires modifiées de la media de la partie terminale de l'artériole qui prennent la forme de cellules cubiques. Ces cellules sont caractérisées par la présence en même temps de myofilaments et de grains de sécrétion contenant la rénine."],
    ['Rénine', 'Une diminution de la pression sanguine provoquerait, grâce à des barorécepteurs situés dans les cellules granuleuses, une libération de rénine qui a un effet hypertensif.'],
  ] },
  macula: { level: 'corpuscule', n: 'Macula densa', p: 11, d: [
    ['Structure', "Plaque cellulaire de l'épithélium du segment distal du néphron qui se différencie en regard de l'angle que forment artère afférente et efférente par des cellules plus hautes et plus étroites au noyau situé au niveau du pôle apical. Les cellules sont séparées les unes des autres par des espaces cellulaires et reposent sur une basale discontinue au travers de laquelle elles émettent des prolongements vers les cellules granuleuses."],
    ['Chémorécepteurs', 'Les cellules de la macula densa sont sensibles à la concentration en ions Na+ et Cl- dans la lumière du segment distal grâce à des chémorécepteurs. Des modifications au niveau de la macula densa entraînent une modulation de la sécrétion de rénine par les cellules myoépithéliales.'],
  ] },
  lacis: { level: 'corpuscule', n: 'Cellules du lacis', p: 12, d: [
    ['Lacis', "Le lacis est l'espace pyramidal compris entre l'artère afférente, l'artère efférente et le segment distal. Les cellules qui forment le lacis sont disposées en pile d'assiettes et sont entourées par une membrane basale propre."],
    ['Nature', 'Ce sont des cellules mésangiales extraglomérulaires en continuité avec les cellules mésangiales intraglomérulaires.'],
    ['Fonction', "Elles ont une fonction contractile réglant ainsi le flux sanguin dans le glomérule et de synthèse d'érythropoïétine quand la pression d'oxygène diminue dans le sang."],
  ] },
  c_tcd: { level: 'corpuscule', n: 'Segment distal', p: 11, d: [
    ['Au pôle vasculaire', "Le segment distal revient au contact de son propre glomérule : sa paroi s'y différencie en macula densa, en regard de l'angle que forment artère afférente et efférente."],
  ] },

  // ---------------- la barrière ----------------
  endothelium: { level: 'barriere', n: 'Endothélium fenêtré', p: 7, d: [
    ['Premier filtre', "L'endothélium des capillaires glomérulaires, par la présence de pores et d'un glycolemme chargé négativement (refoulement des protéines chargées négativement)."],
  ] },
  rara_int: { level: 'barriere', n: 'Lamina rara interne', p: 7, d: [
    ['Membrane basale', 'Une membrane basale épaisse formée par 3 couches : une couche centrale dense (lamina densa) et deux couches périphériques moins denses (lamina rara).'],
  ] },
  densa: { level: 'barriere', n: 'Lamina densa', p: 7, d: [
    ['Lamina densa', 'La couche centrale dense de la membrane basale glomérulaire.'],
    ['Composition', 'Cette membrane est synthétisée par les cellules endothéliales et par les podocytes ; elle contient du collagène IV, des protéoglycanes et de la fibronectine.'],
  ] },
  rara_ext: { level: 'barriere', n: 'Lamina rara externe', p: 7, d: [
    ['Membrane basale', 'Une membrane basale épaisse formée par 3 couches : une couche centrale dense (lamina densa) et deux couches périphériques moins denses (lamina rara).'],
  ] },
  pedicelles: { level: 'barriere', n: 'Pédicelles', p: 7, d: [
    ['Pédicelles', 'Les podocytes entourent les capillaires par des prolongements cytoplasmiques de premier et de second ordre et se terminent par des extrémités fines : les pédicelles.'],
  ] },
  diaphragme: { level: 'barriere', n: 'Diaphragmes des fentes de filtration', p: 7, d: [
    ['6 nm', 'Les extrémités des pédicelles sont reliées entre elles par des diaphragmes (6 nm) au niveau des fentes de filtration.'],
  ] },
  lumiere: { level: 'barriere', n: 'Lumière capillaire', p: 7, d: [
    ['Ce qui est retenu', 'La barrière sang-urine retient les macromolécules plasmatiques ; toutes les molécules de bas poids moléculaire passent grâce à un gradient de pression.'],
  ] },
  chambre: { level: 'barriere', n: 'Chambre urinaire', p: 6, d: [
    ['Chambre urinaire', 'Entre les deux feuillets se définit un espace virtuel : la chambre urinaire qui se prolonge au niveau du pôle urinaire par le tube contourné proximal.'],
  ] },

  // ---------------- l'urothélium ----------------
  u_basales: { level: 'urothelium', n: 'Cellules basales', p: 15, d: [
    ['Cellules basales', 'Petites cellules cubiques posées sur la lame basale.'],
  ] },
  u_intermediaires: { level: 'urothelium', n: 'Cellules intermédiaires (en raquette)', p: 15, d: [
    ['En raquette', 'Les cellules intermédiaires ont un pôle basal effilé qui vient au contact de la lame basale, et un pôle apical ovale ressemblant ainsi à une raquette d’où leur nom de cellules en raquette.'],
  ] },
  u_parapluie: { level: 'urothelium', n: 'Cellules superficielles (en parapluie)', p: 15, d: [
    ['En parapluie', 'Les cellules superficielles ou cellules en parapluie recouvrent les autres. Elles sont grandes, parfois binucléées et possèdent de nombreuses jonctions entre elles (zonula occludens, étanchéité, interdigitations).'],
    ['Réserves de membrane', "Ce sont également des replis cytoplasmiques qui contiennent des vésicules, qui représentent des réserves de membrane mobilisables lors de l'étirement de l'épithélium."],
  ] },
  u_cuticule: { level: 'urothelium', n: 'Cuticule', p: 15, d: [
    ['Cuticule', "Les cellules superficielles sont recouvertes d'une cuticule, qui protège l'épithélium de l'acidité des urines."],
  ] },
  u_basale: { level: 'urothelium', n: 'Lame basale', p: 15, d: [
    ['Pseudostratifié', 'C’est un épithélium pseudostratifié composé de trois types cellulaires. Le nombre de couches est variable, il dépend du segment, jusqu’à 8 au niveau de la vessie humaine.'],
  ] },
  u_chorion: { level: 'urothelium', n: 'Chorion', p: 14, d: [
    ['Chorion', 'La muqueuse comprend un épithélium particulier appelé urothélium et un chorion conjonctivo-élastique.'],
  ] },
};

// A mechanism is played in the scene of its level, one sentence per step.
// `show` is what the scene animates for that step (lib/histo/scenes/urinaire.js);
// `part` is lit while the step is read. `slider` puts a control under it.
export const MECHANISMS = [
  { id: 'vasc', level: 'rein', title: 'La vascularisation du rein', steps: [
    { p: 13, part: 'arteres', show: 'renale', t: "L'artère rénale aborde le rein au niveau du hile, se divise en quelques branches d'où se détachent les artères interlobaires." },
    { p: 13, part: 'bertin', show: 'interlobaires', t: 'Les artères interlobaires pénètrent dans les colonnes de Bertin et longent les pyramides de Malpighi.' },
    { p: 13, part: 'pyramide', show: 'arquees', t: 'À la base de ces dernières elles se divisent pour donner les artères arquées qui empruntent un trajet parallèle à la surface du rein.' },
    { p: 13, part: 'ferrein', show: 'interlobulaires', t: 'Des artères arquées naissent, d’une part, des artères interlobulaires qui se dirigent vers la surface et qui longent les pyramides de Ferrein.' },
    { p: 13, part: 'cortex', show: 'afferentes', t: 'Sur leur trajet, elles donnent les artères afférentes aux glomérules.' },
    { p: 13, part: 'veines', show: 'veines', t: 'Le retour veineux : veines étoilées, veines interlobulaires, veines arciformes, veines interlobaires, qui confluent pour donner la veine rénale.' },
  ] },
  { id: 'lobe', level: 'rein', title: 'Lobe et lobule rénal', steps: [
    { p: 5, part: 'pyramide', show: 'lobe', t: 'Le lobe rénal correspond à une portion parenchymateuse centrée sur une pyramide de Malpighi. Il comprend : une pyramide de Malpighi, les pyramides de Ferrein associées, ainsi que le cortex rénal avoisinant.' },
    { p: 5, part: 'ferrein', show: 'lobule', t: 'Le lobule rénal correspond à la portion parenchymateuse centrée sur une pyramide de Ferrein, ainsi que le cortex rénal voisin (labyrinthe).' },
  ] },
  { id: 'nephron', level: 'nephron', title: 'Filtration, réabsorption, sécrétion', steps: [
    { p: 4, part: 'n_corpuscule', show: 'filtre', t: "Chaque néphron est formé par des structures hautement différenciées qui assurent 3 processus fondamentaux : filtration, réabsorption et sécrétion." },
    { p: 9, part: 'tcp', show: 'reabs', t: "À partir de l'urine primitive, une grande quantité d'eau, la totalité de certaines molécules comme le glucose, etc., sont réabsorbées au niveau du tube contourné proximal." },
    { p: 10, part: 'tcp', show: 'na_tcp', t: "Le passage du sodium vers l'interstitium est un phénomène actif corrélé à la présence d'une ATPase Na+/K+ dépendante dans la région basale et latéro-basale des cellules, ce qui explique la richesse en mitochondries dans le pôle basal." },
    { p: 10, part: 'tcd', show: 'distal', t: "En plus de son rôle dans la réabsorption du Na+ sous le contrôle de l'aldostérone, le tube distal effectue la sécrétion active d'ions H+ participant ainsi à l'équilibre acido-basique." },
    { p: 4, part: 'collecteur', show: 'urine', t: "L'ensemble aboutit à la formation de l'urine définitive qui sera transportée et stockée par les voies urinaires." },
  ] },
  { id: 'contre', level: 'nephron', title: 'Le système à contre-courant', steps: [
    { p: 10, part: 'henle_desc', show: 'intro', t: "La concentration finale de l'urine en électrolytes, hypertonique par rapport au plasma et à l'interstitium, est expliquée par le système dit de concentration à contre-courant." },
    { p: 10, part: 'henle_desc', show: 'eau_desc', t: "La branche descendante de l'anse de Henlé est perméable à l'eau." },
    { p: 10, part: 'henle_asc', show: 'na_asc', t: "La branche ascendante, au contraire, rejette activement le sodium dans l'interstitium et est imperméable à l'eau." },
    { p: 10, part: 'interstitium', show: 'gradient', t: "Il résulte de ces mouvements des électrolytes que l'interstitium, enrichi en sodium, devient hypertonique selon un gradient cortico-médullaire." },
    { p: 10, part: 'collecteur', show: 'eau_coll', t: "Ainsi, l'eau contenue dans les urines qui traversent les tubes collecteurs est attirée vers l'interstitium. Il y a donc une concentration de l'urine par perte d'eau." },
  ] },
  { id: 'adh', level: 'nephron', title: "L'ADH et le tube collecteur", slider: { name: 'adh', from: 'Sans ADH', to: 'ADH' }, steps: [
    { p: 13, part: 'collecteur', show: 'adh', t: "Les cellules du tube collecteur présentent des récepteurs spécifiques de l'hormone antidiurétique (ADH), cette hormone posthypophysaire assure le contrôle de la perméabilité à l'eau de ces cellules." },
  ] },
  { id: 'filtration', level: 'barriere', title: 'La barrière de filtration glomérulaire', steps: [
    { p: 7, part: 'endothelium', show: 'endo', t: "L'endothélium des capillaires glomérulaires, par la présence de pores et d'un glycolemme chargé négativement (refoulement des protéines chargées négativement)." },
    { p: 7, part: 'densa', show: 'mb', t: 'La lame basale des cellules endothéliales et des podocytes.' },
    { p: 7, part: 'diaphragme', show: 'fentes', t: 'Les fentes de filtration entre les pédicelles.' },
    { p: 22, src: PHYSIO, part: 'lumiere', show: 'tri', t: "Le filtre glomérulaire laisse passer les molécules du plasma sanguin dans la capsule de Bowman en les triant (différenciant) sur la base de leur dimension moléculaire et leur charge électrique." },
    { p: 7, part: 'lumiere', show: 'seuil', t: "C'est la barrière de filtration glomérulaire : c'est une barrière sélective, seules les molécules ayant un poids moléculaire inférieur à 68 000 daltons passent à travers cette barrière." },
    { p: '22–24', src: PHYSIO, part: 'rara_int', show: 'charge', t: "La MB est une matrice poreuse constituée de protéines chargées négativement. À rayon moléculaire égal, les molécules chargées positivement passent beaucoup plus facilement la barrière de filtration que celles qui sont chargées négativement." },
    { p: 25, src: PHYSIO, part: 'chambre', show: 'petites', t: "On estime qu'environ 7 grammes de petites molécules de protéines passent le filtre glomérulaire par jour. L'urine ne contient pourtant pas de protéines parce que les 7 grammes filtrés sont avidement réabsorbés par les segments initiaux du tube proximal." },
    { p: 26, src: PHYSIO, part: 'pressions', show: 'pression', t: "La pression capillaire moyenne des capillaires glomérulaires est la pression qui régit la filtration, mais deux forces s'opposent à l'effet de cette pression : la pression de la capsule de Bowman et la pression colloïdo-osmotique, force d'attraction qu'exercent les protéines sur les molécules d'eau." },
    { p: '29–30', src: PHYSIO, part: 'pressions', show: 'pnf', t: "Pression nette de filtration (Pnf) = 55 mmHg − (30 mmHg + 15 mmHg) = 10 mmHg. Une Pnf de 10 mmHg suffit à faire passer 170 L de fluide par jour à travers le filtre glomérulaire." },
  ] },
  { id: 'renine', level: 'corpuscule', title: "L'appareil juxtaglomérulaire", steps: [
    { p: 11, part: 'ruyter', show: 'grains', t: "C'est la portion du néphron située au niveau du pôle vasculaire du corpuscule de Malpighi. Les cellules myoépithélioïdes de l'artériole afférente sont caractérisées par la présence en même temps de myofilaments et de grains de sécrétion contenant la rénine." },
    { p: 11, part: 'ruyter', show: 'pression', t: 'Une diminution de la pression sanguine provoquerait, grâce à des barorécepteurs situés dans les cellules granuleuses, une libération de rénine qui a un effet hypertensif.' },
    { p: 12, part: 'macula', show: 'nacl', t: 'Les cellules de la macula densa sont sensibles à la concentration en ions Na+ et Cl- dans la lumière du segment distal grâce à des chémorécepteurs.' },
    { p: 12, part: 'macula', show: 'signal', t: 'Des modifications au niveau de la macula densa entraînent une modulation de la sécrétion de rénine par les cellules myoépithéliales.' },
    { p: 12, part: 'lacis', show: 'lacis', t: "Les cellules du lacis ont une fonction contractile réglant ainsi le flux sanguin dans le glomérule et de synthèse d'érythropoïétine quand la pression d'oxygène diminue dans le sang." },
  ] },
  { id: 'remplissage', level: 'urothelium', title: "L'urothélium, vide ou plein", slider: { name: 'plein', from: 'Vide', to: 'Plein' }, steps: [
    { p: 15, part: 'u_parapluie', show: 'vide', t: "L'urothélium est dit polymorphe, il change d'aspect selon que les conduits sont vides ou pleins. Les cellules ont la capacité de s'étirer et de glisser les unes sur les autres." },
    { p: 15, part: 'u_basales', show: 'vide', t: "À vide, l'épithélium est haut, les cellules basales sont cubiques et serrées, les autres sont aussi relativement cubiques." },
    { p: 16, part: 'u_parapluie', show: 'plein', t: "À plein, l'épithélium s'étire et devient plus plat, les cellules basales sont moins serrées, les autres deviennent pavimenteuses, notamment les superficielles." },
  ] },
];

// The kidney's other work, said once at the top of the lab.
export const INTRO = [
  "L'appareil urinaire comprend deux reins et des voies urinaires. Les reins sont formés par la juxtaposition d'unités morphofonctionnelles : les néphrons.",
  "Le rein assure d'autres fonctions : la sécrétion de la rénine, de l'érythropoïétine et de la prostaglandine. C'est au niveau des cellules épithéliales des tubes que le 25-hydroxy-cholécalciférol est transformé en 1,25-dihydroxycholécalciférol, métabolite actif de la vitamine D3 qui intervient dans la régulation du métabolisme phosphocalcique.",
];
