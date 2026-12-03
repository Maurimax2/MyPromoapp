// La peau et ses annexes, PCEM2 — every word is Pr Nozha Chakroun Feki's,
// from her course «Peau et annexes» (Histologie spéciale, Faculté de médecine
// de Nouakchott), with the mammary gland it ends on. Sentences are copied,
// not rewritten; only spelling slips are mended («Paccini» → «Pacini»). `p`
// is the page of the course.

export const SOURCE = 'Pr N. Chakroun Feki — Peau et annexes, PCEM2';

export const LEVELS = [
  { id: 'peau', title: 'La peau', zoom: '×20' },
  { id: 'epiderme', title: "L'épiderme", zoom: '×1000' },
  { id: 'follicule', title: "L'appareil pilo-sébacé", zoom: '×100' },
  { id: 'sudoripare', title: 'Les glandes sudoripares', zoom: '×400' },
  { id: 'mamelle', title: 'La glande mammaire', zoom: '×5', variants: [
    { id: 'enfant', title: 'Avant la puberté' },
    { id: 'repos', title: 'Au repos' },
    { id: 'grossesse', title: 'Grossesse' },
    { id: 'lactation', title: 'Lactation' },
    { id: 'menopause', title: 'Ménopause' },
  ] },
];

export const PARTS = {
  // ---------------- la peau ----------------
  k_epiderme: { level: 'peau', n: 'Épiderme', dive: 'epiderme', p: 4, d: [
    ['Épithélium', 'L’épiderme est un épithélium de revêtement pluristratifié pavimenteux kératinisé, qui comprend les kératinocytes (80 % des cellules) et, dispersés entre eux, les mélanocytes, les cellules de Langerhans et les cellules de Merkel.'],
    ['Interface', 'L’interface dermo-épidermique suit une courbe grossièrement sinusoïdale avec des crêtes dermiques correspondant aux papilles dermiques et des crêtes épidermiques correspondant aux bourgeons interpapillaires.'],
  ] },
  k_jonction: { level: 'peau', n: 'Jonction dermo-épidermique', p: 10, d: [
    ['Cohésion', 'La basale dermo-épidermique joue un rôle essentiel dans la cohésion dermo-épidermique. Elle est PAS positive ; en microscopie électronique, elle est formée de protéoglycanes, de laminine et de collagène de type IV.'],
    ['Lame réticulaire', 'Formée par du collagène de type VII, elle joue un rôle essentiel dans l’ancrage de la lamina basale à la matrice extracellulaire. Dans les régions soumises en permanence à des forces de cisaillement, le système de crêtes est très développé (doigts, paumes et plantes).'],
  ] },
  k_derme_pap: { level: 'peau', n: 'Derme papillaire', p: 10, d: [
    ['Derme papillaire', 'Tissu conjonctif lâche, riche en fibroblastes, leucocytes, mastocytes. Il existe de nombreux capillaires, veinules, lymphatiques : réseau micro-circulatoire important dans la papille dermique.'],
  ] },
  k_derme_ret: { level: 'peau', n: 'Derme réticulaire', p: 10, d: [
    ['Derme réticulaire', 'Plus épais, il est constitué de volumineuses bandes de collagène dense. Le derme contient un réseau de fibres élastiques, les plus épaisses étant typiquement présentes dans le derme réticulaire.'],
    ['Élasticité', 'Le réseau élastique donne l’élasticité de la peau et perd ses fonctions avec l’âge et l’exposition aux UV.'],
  ] },
  k_hypoderme: { level: 'peau', n: 'Hypoderme', p: 10, d: [
    ['Hypoderme', 'Tissu adipeux séparé par des cloisons fibreuses, contenant les principaux vaisseaux sanguins et nerfs destinés au derme sus-jacent. Il rend possible le glissement de la peau par rapport aux plans sous-jacents.'],
  ] },
  k_poil: { level: 'peau', n: 'Follicule pileux', dive: 'follicule', p: 12, d: [
    ['Appareil pilo-sébacé', 'L’appareil pilo-sébacé est constitué du follicule pileux, des glandes sébacées et du muscle arrecteur du poil.'],
  ] },
  k_sebacee: { level: 'peau', n: 'Glande sébacée', dive: 'follicule', p: 13, d: [
    ['Position', 'Une glande sébacée est située entre le muscle arrecteur et la gaine épithéliale externe.'],
  ] },
  k_arrecteur: { level: 'peau', n: 'Muscle arrecteur du poil', p: 13, d: [
    ['Muscle lisse', 'Le muscle arrecteur sous-tend l’angle obtus formé par le follicule pileux et l’épiderme. Il est constitué d’une bande de muscle lisse ; sa contraction verticalise le follicule et la tige.'],
  ] },
  k_eccrine: { level: 'peau', n: 'Glande sudoripare eccrine', dive: 'sudoripare', p: 15, d: [
    ['Glomérule', 'Ce sont des glandes tubuleuses dont la partie sécrétrice (glomérule) est pelotonnée. Elles sont situées dans la région profonde du derme.'],
  ] },
  k_vaisseaux: { level: 'peau', n: 'Vascularisation', p: 11, d: [
    ['Deux réseaux', 'À la partie profonde du derme, les vaisseaux forment un réseau artériel planiforme profond. Des branches en émanent, traversent le derme et constituent à la surface le réseau planiforme superficiel ou sous-papillaire. Des artérioles terminales pénètrent dans la papille et forment un réseau capillaire drainé par une veinule.'],
    ['Lymphatiques', 'Les vaisseaux lymphatiques naissent dans les papilles dermiques par des extrémités closes et se jettent dans des plexus lymphatiques sous-papillaires.'],
  ] },
  k_pacini: { level: 'peau', n: 'Corpuscule de Vater-Pacini', p: 11, d: [
    ['Bulbe d’oignon', 'Volumineux (1-2 mm), situés dans l’hypoderme. La fibre nerveuse centrale est entourée par les prolongements des cellules de Schwann en lamelles concentriques (aspect en bulbe d’oignon). Ils sont sensibles à la pression et à la vibration.'],
  ] },
  k_meissner: { level: 'peau', n: 'Corpuscule de Meissner', p: 12, d: [
    ['Pile d’assiettes', 'De forme grossièrement cylindrique, entourés d’une capsule avec des cellules corpusculaires disposées en pile d’assiettes entre lesquelles chemine une fibre nerveuse.'],
  ] },

  // ---------------- l'épiderme ----------------
  e_basale: { level: 'epiderme', n: 'Couche basale (germinative)', p: 5, d: [
    ['Couche basale', 'Couche la plus profonde de l’épiderme. Elle est constituée par une seule assise de cellules cubiques hautes ou cylindriques basophiles. Des tonofilaments s’attachent aux plaques denses des desmosomes (avec cadhérines) et des hémidesmosomes (avec intégrines).'],
    ['Renouvellement', 'Les cellules de la couche basale sont le siège de mitoses assez nombreuses et sont responsables du renouvellement des kératinocytes.'],
  ] },
  e_epineuse: { level: 'epiderme', n: 'Couche épineuse', p: 6, d: [
    ['Couche épineuse', 'Elle est formée de 5 à 6 couches de cellules polyédriques en peau épaisse ; les kératinocytes s’aplatissent au fur et à mesure de leur ascension.'],
    ['Épines', 'En microscopie électronique, on observe de très nombreux desmosomes au niveau des interdigitations des membranes plasmiques des kératinocytes voisins (épines), des mélanosomes et des kératinosomes.'],
  ] },
  e_granuleuse: { level: 'epiderme', n: 'Couche granuleuse', p: 6, d: [
    ['Kératohyaline', 'Comporte 3 à 6 assises de cellules aplaties, à noyau pycnotique et à cytoplasme bourré de grains de kératohyaline, très basophiles. Plus la kératohyaline est abondante, plus la cellule perd ses organites et le noyau devient pycnotique.'],
    ['Kératinosomes', 'Les kératinosomes ou corps d’Odland s’ouvrent au niveau de la membrane et déversent leur contenu dans l’espace intercellulaire : c’est l’équivalent d’un ciment intercellulaire, agissant comme une barrière à la pénétration des corps étrangers. Cette substance imperméabilise également la surface cutanée.'],
  ] },
  e_claire: { level: 'epiderme', n: 'Couche claire', p: 7, d: [
    ['Stratum lucidum', 'Plus apparente en peau épaisse, fine couche cellulaire translucide de cellules éosinophiles aplaties. Les organites et le noyau ne sont plus apparents.'],
  ] },
  e_cornee: { level: 'epiderme', n: 'Couche cornée', p: 7, d: [
    ['Cornéocytes', 'Formée par plusieurs assises de cellules anucléées (cornéocytes), aplaties, parallèles à la jonction dermo-épidermique. Les plus superficielles d’entre elles desquament.'],
    ['Barrière', 'Membrane plasmique épaissie par des protéines (involucrine, cornifine) jouant le rôle de protection contre les agressions externes. Les cornéocytes superficiels vont desquamer, après dissolution des cornéodesmosomes.'],
  ] },
  e_melanocyte: { level: 'epiderme', n: 'Mélanocyte', p: 8, d: [
    ['Crêtes neurales', 'Dérivant des crêtes neurales, situés dans l’assise basale de l’épiderme où ils apparaissent comme des cellules à cytoplasme clair. Ils sont riches en mélanosomes et prémélanosomes.'],
    ['Unité épidermo-mélanique', 'Leurs prolongements cytoplasmiques s’insinuent entre les kératinocytes, dans la proportion de 1 mélanocyte pour 35 kératinocytes, qui définit l’unité épidermo-mélanique.'],
  ] },
  e_langerhans: { level: 'epiderme', n: 'Cellule de Langerhans', p: 9, d: [
    ['Phagocytes mononucléés', 'Situées dans les couches profondes de l’épiderme, cellules claires à noyau découpé. En microscopie électronique, elles contiennent des granules de Birbeck spécifiques, en forme de bâtonnet souvent terminé par une vésicule (aspect en raquette).'],
    ['Défense', 'Cellules présentatrices de l’antigène, elles assurent une première ligne de défense.'],
  ] },
  e_merkel: { level: 'epiderme', n: 'Cellule de Merkel', p: 9, d: [
    ['Sensorielle', 'D’origine neuroectoblastique, sensorielles et neurosécrétrices, elles se trouvent dans la couche germinative. Elles contiennent des granules denses neuroendocrines et font synapse à leur base avec des terminaisons nerveuses périphériques.'],
  ] },
  e_derme: { level: 'epiderme', n: 'Papille dermique', p: 10, d: [
    ['Papille', 'Il existe de nombreux capillaires, veinules, lymphatiques : réseau micro-circulatoire important dans la papille dermique.'],
  ] },

  // ---------------- l'appareil pilo-sébacé ----------------
  f_tige: { level: 'follicule', n: 'Tige du poil', p: 12, d: [
    ['Trois parties', 'La tige du poil comprend de dedans en dehors : une partie centrale ou moelle formée de cellules volumineuses, un cortex à cellules nucléées, recouvert par l’épidermicule, fait de lamelles cornées qui se recouvrent à la manière des tuiles d’un toit.'],
  ] },
  f_gaine_int: { level: 'follicule', n: 'Gaine épithéliale interne', p: 13, d: [
    ['Trois couches', 'La gaine épithéliale interne est constituée de 3 couches : la cuticule, la couche de Huxley et la couche de Henle.'],
  ] },
  f_gaine_ext: { level: 'follicule', n: 'Gaine épithéliale externe', p: 12, d: [
    ['Invagination', 'La gaine épithéliale externe est une invagination de l’épiderme dont les différentes couches (basale, à épines et granuleuse) s’amenuisent progressivement et perdent leurs assises superficielles vers la région bulbaire.'],
  ] },
  f_sac: { level: 'follicule', n: 'Sac fibreux', p: 12, d: [
    ['Derme', 'La racine du poil est entourée par une gaine épithéliale externe, elle-même entourée par une différenciation du derme : le sac fibreux.'],
  ] },
  f_bulbe: { level: 'follicule', n: 'Bulbe pileux', p: 13, d: [
    ['Cellules germinatives', 'Au sein du bulbe pileux, de nombreuses cellules germinatives prolifèrent activement pour produire la tige du poil et la gaine épithéliale interne. Elles ont un cytoplasme basophile et sont mêlées à quelques mélanocytes.'],
  ] },
  f_papille: { level: 'follicule', n: 'Papille dermique du poil', p: 12, d: [
    ['Papille', 'La racine a son extrémité épaissie en un bulbe creusé d’une papille dermique. Celle-ci reçoit de nombreuses terminaisons nerveuses et de nombreux vaisseaux sanguins.'],
  ] },
  f_sebacee: { level: 'follicule', n: 'Glande sébacée', p: 14, d: [
    ['Holocrine', 'Les glandes sébacées sont des glandes acino-alvéolaires holocrines, entourées d’une capsule conjonctive. Les cellules les plus périphériques, cubiques basophiles, sont souvent le siège de mitoses. En évoluant vers le centre, les cellules augmentent de volume, deviennent polyédriques et se chargent en gouttelettes lipidiques. Le noyau devient pycnotique, la cellule est éliminée en totalité avec son produit de sécrétion.'],
    ['Sébum', 'Le sébum est riche en lipides (cholestérol, triglycérides, acides gras), il forme à la surface de l’épiderme un film de protection. La sécrétion est contrôlée par les hormones sexuelles. L’acné est secondaire à une obstruction du canal excréteur des glandes sébacées.'],
  ] },
  f_arrecteur: { level: 'follicule', n: 'Muscle arrecteur', p: 13, d: [
    ['Muscle lisse', 'Il sous-tend l’angle obtus formé par le follicule pileux et l’épiderme. Sa contraction verticalise le follicule et la tige.'],
  ] },

  // ---------------- les glandes sudoripares ----------------
  s_claires: { level: 'sudoripare', n: 'Cellules claires', p: 15, d: [
    ['Eau et ions', 'Cellules claires éosinophiles, pyramidales, pauvres en organites, à noyau basal avec invaginations de la membrane basale. Elles participent au transport de l’eau et des ions.'],
  ] },
  s_sombres: { level: 'sudoripare', n: 'Cellules sombres', p: 15, d: [
    ['Glycoprotéines', 'Cellules sombres, basophiles, à noyau plus apical que celui des précédentes, riches en REG, contenant des grains de sécrétion glycoprotéique.'],
  ] },
  s_myo: { level: 'sudoripare', n: 'Cellules myoépithéliales', p: 15, d: [
    ['Évacuation', 'Cet épithélium est doublé en dehors par des cellules myoépithéliales qui assurent l’évacuation de la sueur par leur contraction. Leur mode de sécrétion est la mérocrinie.'],
  ] },
  s_excreteur: { level: 'sudoripare', n: 'Segment excréteur', p: 15, d: [
    ['Canal', 'Le segment excréteur traverse le derme et est revêtu par un épithélium cubique bistratifié, puis l’épiderme où il est formé exclusivement par des kératinocytes modifiés.'],
  ] },
  s_apocrine: { level: 'sudoripare', n: 'Glande apocrine', p: 16, d: [
    ['Localisation', 'Les glandes apocrines sont localisées au niveau du creux axillaire, du mamelon, du mont de Vénus, du conduit auditif externe, de la région périnéale, des petites lèvres et du prépuce.'],
    ['Structure', 'Le segment sécréteur, large, est bordé de cellules prismatiques dont le cytoplasme contient des grains de sécrétion et qui sont entourées de cellules myoépithéliales. Leur canal excréteur s’ouvre soit à la surface de l’épiderme, soit dans la gaine du poil. Ces glandes sont hormonodépendantes.'],
  ] },
  s_capillaires: { level: 'sudoripare', n: 'Capillaires', p: 15, d: [
    ['Ultrafiltrat', 'La sueur est un ultrafiltrat du plasma sanguin.'],
  ] },

  // ---------------- la glande mammaire ----------------
  m_mamelon: { level: 'mamelle', n: 'Mamelon et aréole', p: 19, d: [
    ['Peau', 'La peau de l’aréole et du mamelon est fine, pigmentée et possède de longues papilles. Le tissu conjonctif sous-jacent est formé de nombreuses fibres élastiques et de faisceaux de cellules musculaires lisses (circulaires et radiaires).'],
    ['Montgomery', 'Le mamelon est entouré de l’aréole qui contient de volumineuses glandes sébacées formant de petites élévations nodulaires : les tubercules de Montgomery.'],
  ] },
  m_galacto: { level: 'mamelle', n: 'Canaux galactophores', p: 19, d: [
    ['5 à 10 lobes', 'Chaque glande mammaire est constituée de 5 à 10 lobes drainés par des canaux galactophores collecteurs s’ouvrant individuellement à la peau au niveau du mamelon.'],
    ['Épithélium', 'Les canaux excréteurs sont d’abord intralobulaires puis interlobulaires (galactophores de 2e ordre) à épithélium cubique avec des cellules myoépithéliales, et enfin interlobaires (de 1er ordre) à épithélium pavimenteux stratifié.'],
  ] },
  m_lobules: { level: 'mamelle', n: 'Lobules et tubuloalvéoles', p: 19, d: [
    ['Lobules', 'Chaque lobe est constitué de 20 à 40 lobules, chaque lobule est constitué de tubuloalvéoles sécréteurs. Le tissu conjonctif intralobulaire ou palléal est un tissu conjonctif lâche.'],
    ['Au repos', 'Les tubuloalvéoles de la glande mammaire au repos sont constitués de 3 types de cellules : superficielles, basales et myoépithéliales.'],
  ], v: {
    enfant: [['Avant la puberté', 'Le système canaliculaire excréteur de la glande mammaire est rudimentaire et les tubuloalvéoles sont absents.']],
    repos: [['Au repos', 'En dehors des grossesses et des périodes d’allaitement, les glandes mammaires restent au repos. Seuls quelques tubuloalvéoles peuvent se développer au cours de la 2e partie du cycle sous l’influence de la progestérone.']],
    grossesse: [['Grossesse', 'Allongement et ramification des galactophores ; le nombre d’acini par lobule augmente ; diminution du tissu conjonctif intra- et interlobulaire. Au 3e trimestre, constitution du colostrum riche en protéines et pauvre en lipides sous contrôle de la prolactine.']],
    lactation: [['Lactation', 'Les cellules glandulaires sont hautes et se chargent de grains de sécrétion. La sécrétion se fait par mérocrinie pour les protéines et par apocrinie pour les lipides.']],
    menopause: [['Après la ménopause', 'Il se produit une involution progressive du système canaliculaire et des tubuloalvéoles restants.']],
  } },
  m_tissu: { level: 'mamelle', n: 'Tissu conjonctif et adipeux', p: 19, d: [
    ['Cloisons', 'Les lobes sont séparés par du tissu conjonctif dense et entourés par du tissu adipeux abondant ; de même les lobules sont entourés par du tissu conjonctif dense.'],
  ] },
};

export const MECHANISMS = [
  { id: 'thermo', level: 'peau', slider: { name: 'chaleur', from: 'Froid', to: 'Chaud', start: 0.5 }, title: 'La peau et la chaleur', steps: [
    { p: 17, part: 'k_vaisseaux', show: 'perte', t: 'La peau assure l’homéostasie thermique de l’organisme dans un milieu extérieur à température variable. Au niveau de la peau il existe une perte calorique physiologique permanente, que ce soit par convection, radiation ou par évaporation.' },
    { p: 17, part: 'k_vaisseaux', show: 'vaso', t: 'La convection et la radiation sont modulées par la vasoconstriction ou la vasodilatation du réseau capillaire papillaire.' },
    { p: 17, part: 'k_eccrine', show: 'sueur', t: 'L’évaporation est modulée par l’activité des glandes sudoripares.' },
  ] },
  { id: 'barriere', level: 'peau', title: 'Les fonctions de protection', steps: [
    { p: 17, part: 'k_epiderme', show: 'barriere', t: 'La peau joue le rôle de double barrière : une barrière contre la pénétration des toxines et une barrière contre la perte d’eau et des ions. Cette barrière est située dans l’épiderme et plus particulièrement dans la couche cornée. Sa nature est lipido-protéique.' },
    { p: 17, part: 'k_derme_ret', show: 'traction', t: 'C’est grâce à l’armature extensible de collagène et des fibres élastiques du derme que la peau résiste aux tractions.' },
    { p: 11, part: 'k_pacini', show: 'tact', t: 'L’innervation de la peau est très riche : terminaisons libres et corpuscules tactiles, qui font de la peau un organe sensoriel, l’organe du tact.' },
  ] },
  { id: 'keratinisation', level: 'epiderme', title: 'La kératinisation', steps: [
    { p: 4, part: 'e_basale', show: 'mitose', t: 'Les kératinocytes migrent de la profondeur vers la surface, donnant à l’épiderme sa morphologie : stratification en plusieurs couches, cellules superficielles pavimenteuses et anucléées.' },
    { p: 6, part: 'e_epineuse', show: 'montee', t: 'Les kératinocytes s’aplatissent au fur et à mesure de leur ascension, leur cytoplasme de moins en moins basophile.' },
    { p: 7, part: 'e_granuleuse', show: 'ciment', t: 'Les kératinosomes déversent leur contenu dans l’espace intercellulaire. Au fur et à mesure de leur ascension, les cellules perdent leurs organites, leurs noyaux dégénèrent et la membrane plasmique se densifie.' },
    { p: 8, part: 'e_cornee', show: 'desquamation', t: 'Les cornéocytes superficiels vont desquamer, après dissolution des cornéodesmosomes et désagrégation de leur matrice.' },
  ] },
  { id: 'melanine', level: 'epiderme', title: 'La mélanogenèse', steps: [
    { p: 8, part: 'e_melanocyte', show: 'synthese', t: 'Les grains de sécrétion contiennent de la tyrosinase qui joue un rôle dans la production de la mélanine en oxydant la tyrosine en DOPA qui sera finalement transformée en mélanine.' },
    { p: 8, part: 'e_melanocyte', show: 'transfert', t: 'La mélanogenèse commence par la synthèse de granules de mélanine dans les mélanocytes, qui migrent dans les prolongements cytoplasmiques et sont transférés aux cellules du stratum germinativum et du stratum spinosum.' },
    { p: 8, part: 'e_basale', show: 'coiffe', t: 'Dans les kératinocytes, les grains de mélanine s’accumulent dans la région supranucléaire du cytoplasme (protection contre les UV).' },
    { p: 9, part: 'e_melanocyte', show: 'uv', t: 'La mélanogenèse est l’objet de régulations multiples : action de la MSH, qui stimule l’activité tyrosinase et favorise l’étalement des mélanosomes dans les prolongements des mélanocytes ; action des UV qui stimulent la production du pigment.' },
  ] },
  { id: 'sebum', level: 'follicule', title: 'Le sébum et le poil', steps: [
    { p: 14, part: 'f_sebacee', show: 'mitoses', t: 'Les cellules les plus périphériques de la glande sébacée sont souvent le siège de mitoses, sont cubiques basophiles.' },
    { p: 14, part: 'f_sebacee', show: 'lipides', t: 'En évoluant vers le centre, les cellules augmentent de volume, deviennent polyédriques et se chargent en gouttelettes lipidiques. Le noyau devient pycnotique, la cellule est éliminée en totalité avec son produit de sécrétion.' },
    { p: 14, part: 'f_sebacee', show: 'film', t: 'Le sébum forme à la surface de l’épiderme un film de protection.' },
    { p: 13, part: 'f_arrecteur', show: 'arrecteur', t: 'Le muscle arrecteur est constitué d’une bande de muscle lisse ; sa contraction verticalise le follicule et la tige.' },
    { p: 13, part: 'f_bulbe', show: 'pousse', t: 'Au sein du bulbe pileux, de nombreuses cellules germinatives prolifèrent activement pour produire la tige du poil et la gaine épithéliale interne.' },
  ] },
  { id: 'sueur', level: 'sudoripare', title: 'La sueur', steps: [
    { p: 15, part: 's_capillaires', show: 'filtrat', t: 'La sueur est un ultrafiltrat du plasma sanguin.' },
    { p: 15, part: 's_claires', show: 'secretion', t: 'Les cellules claires participent au transport de l’eau et des ions ; les cellules sombres contiennent des grains de sécrétion glycoprotéique.' },
    { p: 15, part: 's_myo', show: 'myo', t: 'Les cellules myoépithéliales assurent l’évacuation de la sueur par leur contraction.' },
    { p: 15, part: 's_excreteur', show: 'excretion', t: 'L’ultrafiltrat est transformé au niveau du segment excréteur en sueur définitive riche en urée et en sodium. Les sueurs jouent un rôle important dans la thermorégulation.' },
  ] },
  { id: 'vie', level: 'mamelle', title: 'La glande au cours de la vie génitale', steps: [
    { p: 20, part: 'm_lobules', show: 'enfant', variant: 'enfant', t: 'Avant la puberté, le système canaliculaire excréteur de la glande mammaire est rudimentaire et les tubuloalvéoles sont absents.' },
    { p: 20, part: 'm_galacto', show: 'repos', variant: 'repos', t: 'À la puberté, sous l’effet des œstrogènes sécrétés par les ovaires, les glandes mammaires se développent : prolifération canaliculaire, développement du tissu conjonctif interlobaire et interlobulaire et du tissu adipeux.' },
    { p: 21, part: 'm_lobules', show: 'grossesse', variant: 'grossesse', t: 'Durant la grossesse : allongement et ramification des galactophores, le nombre d’acini par lobule augmente, diminution du tissu conjonctif intra- et interlobulaire.' },
    { p: 21, part: 'm_lobules', show: 'lactation', variant: 'lactation', t: 'La lactogenèse ou montée laiteuse s’effectue dans les jours qui suivent l’accouchement par l’accroissement de sécrétion de prolactine. Sous l’effet de la succion et de la stimulation hormonale, le cycle de sécrétion reprend.' },
    { p: 21, part: 'm_lobules', show: 'lactation', variant: 'lactation', t: 'À côté de ce cycle de sécrétion, les cellules sont le siège d’une transcytose : c’est le passage des anticorps des capillaires sanguins dans la cellule puis dans le lait.' },
    { p: 20, part: 'm_lobules', show: 'menopause', variant: 'menopause', t: 'Après la ménopause, il se produit une involution progressive du système canaliculaire et des tubuloalvéoles restants.' },
  ] },
];

export const INTRO = [
  'La peau ou tégument externe constitue l’enveloppe de revêtement de l’organisme et représente 6 % du poids corporel pour une surface exposée d’environ 2 m². Elle comporte une couche superficielle épithéliale d’origine épiblastique, l’épiderme, une couche profonde conjonctive d’origine mésodermique, le derme, et une couche de tissu adipeux, l’hypoderme.',
  'Les annexes cutanées partagent avec la peau une origine embryologique épiblastique ; elles comportent les follicules pilo-sébacés, les glandes sudoripares et l’ongle.',
];
