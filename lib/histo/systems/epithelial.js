// Les épithéliums, PCEM1 — every word is the polycopié's: «Les tissus
// fondamentaux du corps», chapter «Les épithéliums» (Histologie générale,
// Faculté de médecine de Nouakchott). Sentences are copied, not rewritten;
// only spelling slips are mended («celluls», «Gianuzzi»). `p` is the page of
// the PDF (the printed numbers restart from one chapter to the next).

export const SOURCE = 'Les tissus fondamentaux du corps — Les épithéliums, PCEM1';

export const LEVELS = [
  { id: 'revetement', title: "L'épithélium de revêtement", zoom: '×400', variants: [
    { id: 'pav', title: 'Pavimenteux' },
    { id: 'cub', title: 'Cubique' },
    { id: 'pri', title: 'Prismatique' },
    { id: 'pseudo', title: 'Pseudostratifié' },
    { id: 'malp', title: 'Malpighien' },
    { id: 'kera', title: 'Kératinisé' },
    { id: 'trans', title: 'Urinaire' },
  ] },
  { id: 'apical', title: 'Les différenciations apicales', zoom: '×1000', variants: [
    { id: 'plateau', title: 'Plateau strié' },
    { id: 'brosse', title: 'Bordure en brosse' },
    { id: 'stereo', title: 'Stéréocils' },
    { id: 'cils', title: 'Cils' },
  ] },
  { id: 'exocrine', title: 'Les glandes exocrines', zoom: '×100', variants: [
    { id: 'cal', title: 'Cellule isolée' },
    { id: 'feuillet', title: 'Feuillet' },
    { id: 'tub', title: 'Tubuleuse' },
    { id: 'ram', title: 'Ramifiée' },
    { id: 'pel', title: 'Pelotonnée' },
    { id: 'tubac', title: 'Tubulo-acineuse' },
    { id: 'ac', title: 'Acineuse' },
  ] },
  { id: 'acinus', title: "L'acinus", zoom: '×1000', variants: [
    { id: 'sereux', title: 'Séreux' },
    { id: 'muqueux', title: 'Muqueux' },
    { id: 'mixte', title: 'Mixte' },
  ] },
  { id: 'secretion', title: 'Les modes de sécrétion', zoom: '×1000' },
  { id: 'endocrine', title: 'Les glandes endocrines', zoom: '×400', variants: [
    { id: 'isolee', title: 'Cellule isolée' },
    { id: 'amas', title: 'En amas' },
    { id: 'vesic', title: 'Vésiculaire' },
    { id: 'reticulee', title: 'Réticulée' },
  ] },
  { id: 'foie', title: 'Le foie, glande mixte', zoom: '×100' },
];

const DEF = ['Définition', 'L’épithélium est un tissu composé de cellules juxtaposées et jointives (unies par des systèmes de jonction), reposant sur une membrane basale qui les sépare du tissu conjonctif sous-jacent ou chorion.'];
const VASC = ['Pas de vaisseaux', 'Les épithéliums ne sont pas vascularisés et les échanges avec le sang se font à partir des vaisseaux du tissu conjonctif à travers la membrane basale.'];
const MALP = ['Malpighien', 'Il est composé de plusieurs couches de cellules, dont les plus superficielles sont aplaties. L’assise basale est faite de petites cellules cubiques ou prismatiques. Les autres couches sont formées de cellules volumineuses, polyédriques et aux contours irréguliers.'];

export const PARTS = {
  // ---------------- l'épithélium de revêtement ----------------
  r_epith: { level: 'revetement', n: 'Épithélium de revêtement', p: 5, d: [
    DEF,
    ['Polarité', 'Généralement, elles sont polarisées : elles présentent un pôle basal du côté de la lame basale, un pôle apical du côté de la surface de l’épithélium et des faces latérales en contact des cellules voisines.'],
    ['Classement', 'Les épithéliums de revêtement sont classés en fonction du nombre d’assises ou strates cellulaires et de la forme des cellules les plus superficielles.'],
  ], v: {
    pav: [['Simple pavimenteux', 'Les cellules épithéliales sont pavimenteuses, c’est-à-dire aplaties, aux contours irréguliers et aux limites cellulaires engrenées les unes dans les autres. Elles donnent à l’épithélium l’aspect de pavé. Les noyaux des cellules sont ovalaires et centraux.'],
      ['Où', 'Au niveau de la face interne des vaisseaux sanguins et lymphatiques où il prend le nom d’endothélium ; au niveau de la plèvre, le péricarde et le mésentère, où il est appelé mésothélium.']],
    cub: [['Simple cubique', 'Les cellules épithéliales sont aussi hautes que larges, aux contours polygonaux et au noyau central et sphérique.'],
      ['Où', 'À la surface de l’ovaire, dans le segment distal du tubule rénal, et dans les petits canaux excréteurs des glandes exocrines.']],
    pri: [['Simple prismatique', 'Les cellules sont plus hautes que larges avec un noyau ovalaire situé entre le 1/3 inférieur et le 1/3 moyen de la cellule.'],
      ['Sans différenciation apicale', 'Exemple : épithélium de revêtement de la surface interne de l’estomac.']],
    pseudo: [['Pseudostratifié', 'C’est une variété d’épithéliums simples où toutes les cellules sont en relation avec la lame basale, mais les différences de taille et de forme des cellules font que les noyaux peuvent se situer à différents niveaux évoquant une stratification.'],
      ['Voies respiratoires', 'C’est l’épithélium des voies respiratoires. Il comporte trois types de cellules de forme et de taille inégales, mais toutes en relation avec la lame basale.']],
    malp: [MALP, ['Non kératinisé', 'Appelé aussi malpighien non kératinisé. Il tapisse certaines cavités naturelles (cavité buccale, œsophage, vagin…) ou les surfaces humides (conjonctive et cornée de l’œil). Dans cet épithélium les cellules de la couche superficielle restent vivantes, nucléées et ne se kératinisent pas.']],
    kera: [MALP, ['Épiderme', 'C’est l’épithélium de la peau appelé également épithélium malpighien kératinisé. Il est composé de kératinocytes chargés de kératine et disposés en plusieurs couches d’aspect variable.']],
    trans: [['Urinaire', 'C’est un épithélium particulier aux voies excrétrices urinaires (uretère, vessie).'],
      ['S’adapte', 'Cet épithélium s’adapte aux variations de pressions dans les voies urinaires. Lorsque la vessie est pleine, les cellules superficielles s’aplatissent et l’épithélium est moins épais.']],
  } },
  r_basale: { level: 'revetement', n: 'Membrane basale', p: 5, d: [
    DEF,
    ['Stratifiés', 'Dans les épithéliums stratifiés, seule l’assise profonde est en relation avec la lame basale.'],
    VASC,
  ] },
  r_chorion: { level: 'revetement', n: 'Chorion', p: 5, d: [DEF, VASC] },
  r_capillaire: { level: 'revetement', n: 'Capillaire du chorion', p: 5, d: [VASC] },
  r_noyau: { level: 'revetement', n: 'Noyau', p: 8, d: [
    ['Forme', 'Les cellules épithéliales sont de forme et de taille très variables.'],
  ], v: {
    pav: [['Pavimenteux', 'Les noyaux des cellules sont ovalaires et centraux.']],
    cub: [['Cubique', 'Noyau central et sphérique.']],
    pri: [['Prismatique', 'Un noyau ovalaire situé entre le 1/3 inférieur et le 1/3 moyen de la cellule.']],
  }, only: ['pav', 'cub', 'pri'] },
  r_basales: { level: 'revetement', n: 'Cellules basales', p: 16, only: ['pseudo'], d: [
    ['Cellules basales', 'De forme triangulaire ou ovalaire, en relation avec la lame basale.'],
  ] },
  r_ciliees: { level: 'revetement', n: 'Cellules prismatiques ciliées', p: 16, only: ['pseudo'], d: [
    ['Ciliées', 'Des cellules prismatiques ciliées, toutes en relation avec la lame basale.'],
  ] },
  r_calic: { level: 'revetement', n: 'Cellules caliciformes à mucus', p: 16, only: ['pseudo'], dive: 'exocrine', variant: 'cal', d: [
    ['À mucus', 'Des cellules caliciformes à mucus.'],
  ] },
  r_assise: { level: 'revetement', n: 'Assise basale', p: 12, only: ['malp', 'kera'], d: [
    ['Assise basale', 'L’assise basale est faite de petites cellules cubiques ou prismatiques.'],
  ] },
  r_moyennes: { level: 'revetement', n: 'Couches moyennes', p: 12, only: ['malp', 'kera'], d: [
    ['Polyédriques', 'Les autres couches sont formées de cellules volumineuses, polyédriques et aux contours irréguliers.'],
  ] },
  r_superf: { level: 'revetement', n: 'Cellules superficielles aplaties', p: 13, only: ['malp'], d: [
    ['Vivantes', 'Dans cet épithélium les cellules de la couche superficielle restent vivantes, nucléées et ne se kératinisent pas.'],
  ] },
  r_cornee: { level: 'revetement', n: 'Couche cornée', p: 13, only: ['kera'], d: [
    ['Couche cornée', 'Dans la couche superficielle, les cellules sont très aplaties, dépourvues de noyaux et d’organites cytoplasmiques mais remplies de kératine : c’est la couche cornée.'],
  ] },
  r_t_basale: { level: 'revetement', n: 'Couche basale', p: 15, only: ['trans'], d: [
    ['Couche basale', 'Faite de petites cellules triangulaires ou ovalaires.'],
  ] },
  r_t_inter: { level: 'revetement', n: 'Couche intermédiaire', p: 15, only: ['trans'], d: [
    ['En raquette', 'Une couche intermédiaire faite de cellules en forme de poires ou de raquettes.'],
  ] },
  r_t_sup: { level: 'revetement', n: 'Couche superficielle', p: 15, only: ['trans'], d: [
    ['Cuticule', 'Une couche superficielle faite de cellules cubiques volumineuses, parfois binucléées. Leur bord apical est épaissi par un système de réserves membranaires, la cuticule.'],
  ] },

  // ---------------- les différenciations apicales ----------------
  a_cellule: { level: 'apical', n: 'Cellule prismatique', p: 10, d: [
    ['Avec différenciations', 'Les épithéliums simples prismatiques avec différenciations apicales (cils, microvillosités, stéréocils).'],
  ], v: {
    plateau: [['Entérocyte', 'C’est l’épithélium de la face interne du tube intestinal, formé essentiellement de cellules prismatiques, les entérocytes.']],
    brosse: [['Tubule rénal', 'C’est l’épithélium qui tapisse la face interne du segment proximal du tube rénal.']],
    stereo: [['Épididyme', 'C’est l’épithélium qui revêt la face interne du tube épididymaire.']],
    cils: [['Trompe utérine', 'C’est le cas de l’épithélium de revêtement de la trompe utérine.']],
  } },
  a_plateau: { level: 'apical', n: 'Plateau strié', p: 10, only: ['plateau'], d: [
    ['Plateau strié', 'Les entérocytes présentent au pôle apical de nombreuses microvillosités régulières donnant l’aspect de plateau strié.'],
  ] },
  a_brosse: { level: 'apical', n: 'Bordure en brosse', p: 11, only: ['brosse'], d: [
    ['Bordure en brosse', 'Les cellules prismatiques présentent à leur pôle apical de nombreuses microvillosités de hauteur peu régulière donnant l’aspect de brosse.'],
  ] },
  a_stereo: { level: 'apical', n: 'Stéréocils', p: 11, only: ['stereo'], d: [
    ['Stéréocils', 'Les cellules sont prismatiques et présentent à leur pôle apical des microvillosités de hauteur très irrégulière. Les plus hautes sont situées au milieu.'],
  ] },
  a_cils: { level: 'apical', n: 'Cils vibratiles', p: 12, only: ['cils'], d: [
    ['Cils vibratiles', 'Les cellules présentent à leur pôle apical des cils vibratiles qui contribuent au mouvement du liquide tubaire.'],
  ] },
  a_nonciliee: { level: 'apical', n: 'Cellule non ciliée', p: 12, only: ['cils'], d: [
    ['Deux cellules', 'Cellule ciliée et cellule non ciliée.'],
  ] },
  a_noyau: { level: 'apical', n: 'Noyau', p: 9, d: [
    ['Prismatique', 'Un noyau ovalaire situé entre le 1/3 inférieur et le 1/3 moyen de la cellule.'],
  ] },
  a_basale: { level: 'apical', n: 'Membrane basale', p: 5, d: [DEF] },

  // ---------------- les glandes exocrines ----------------
  e_revet: { level: 'exocrine', n: 'Épithélium de revêtement', p: 17, d: [
    ['Toujours reliées', 'Les épithéliums glandulaires exocrines ou glandes exocrines sont toujours reliés à un épithélium de revêtement.'],
    ['Exocrines', 'Des glandes exocrines, qui déversent leurs produits de sécrétion dans le milieu extérieur, à la surface de la peau ou dans la lumière d’une cavité naturelle, le plus souvent par l’intermédiaire d’un système de canaux anatomiquement différenciés.'],
  ] },
  e_chorion: { level: 'exocrine', n: 'Chorion', p: 5, d: [DEF] },
  e_caliciforme: { level: 'exocrine', n: 'Cellule caliciforme', p: 19, only: ['cal'], d: [
    ['Cellule isolée', 'Ce sont des cellules dispersées au sein d’un épithélium de revêtement. Exemple : les cellules caliciformes muqueuses qui se trouvent dans l’épithélium des voies respiratoires et digestives.'],
    ['Calice', 'Elles ont la forme d’un calice avec un pôle apical évasé rempli de mucus et un pôle basal (pied) effilé, qui contient le noyau et les organites.'],
    ['En bloc', 'La cellule caliciforme élimine son produit de sécrétion en bloc puis dégénère. Elle est renouvelée rapidement à partir des cellules de remplacement de l’épithélium où elle se trouve.'],
  ] },
  e_feuillet: { level: 'exocrine', n: 'Feuillet glandulaire', p: 20, only: ['feuillet'], d: [
    ['Feuillet', 'C’est un épithélium de revêtement cylindrique simple où toutes les cellules sécrètent du mucus. On le trouve dans l’estomac.'],
  ] },
  e_lieberkuhn: { level: 'exocrine', n: 'Glande de Lieberkühn', p: 20, only: ['tub'], d: [
    ['Tubuleuse simple et droite', 'C’est une invagination en forme de tube. L’exemple type est celui de la glande intestinale de Lieberkühn, qui est composée de 3 types de cellules : des cellules caliciformes à mucus, des cellules séreuses de Paneth et des entérocytes.'],
  ] },
  e_paneth: { level: 'exocrine', n: 'Cellules de Paneth', p: 21, only: ['tub'], d: [
    ['Séreuses', 'Des cellules séreuses de Paneth.'],
  ] },
  e_ramifiee: { level: 'exocrine', n: 'Glande tubuleuse ramifiée', p: 21, only: ['ram'], d: [
    ['Ramifiée', 'Formée d’un tube droit qui se ramifie en deux ou plusieurs tubes. C’est le cas des glandes cardiales et pyloriques.'],
  ] },
  e_glomerule: { level: 'exocrine', n: 'Glomérule', p: 22, only: ['pel'], d: [
    ['Pelotonnée', 'Elle comporte un court segment droit non sécréteur prolongé par un long segment glandulaire enroulé sur lui-même, le glomérule. C’est le cas de la glande sudoripare.'],
  ] },
  e_canal: { level: 'exocrine', n: 'Canal excréteur', p: 22, only: ['pel', 'ac'], d: [
    ['Canal', 'Les acini sont reliés à l’épithélium de revêtement par un ou plusieurs canaux excréteurs.'],
  ], v: {
    pel: [['Segment droit', 'Un court segment droit non sécréteur.']],
    ac: [['Comme un arbre', 'Les glandes salivaires et le pancréas exocrine comportent des canaux excréteurs très ramifiés comme les branches d’un arbre. Les ramifications terminales se prolongent par un ou plusieurs acini.']],
  } },
  e_brunner: { level: 'exocrine', n: 'Glande de Brunner', p: 22, only: ['tubac'], d: [
    ['Tubulo-acineuse', 'C’est un tube dont l’extrémité distale est très ramifiée. Les ramifications sont parfois dilatées, plus ou moins pelotonnées et anastomosées entre elles (tubulo-acini). C’est le cas de la glande de Brunner dans le duodénum.'],
    ['Séro-muqueux', 'Les tubulo-acini sont le plus souvent muqueux, mais peuvent être séro-muqueux. Les cellules séreuses sont situées au fond du tubulo-acinus sous forme de croissant de Giannuzzi.'],
  ] },
  e_acini: { level: 'exocrine', n: 'Acini', p: 22, only: ['ac'], dive: 'acinus', d: [
    ['Acinus', 'C’est une glande exocrine dont les unités sécrétrices sont des dilatations en forme de sac avec une lumière centrale relativement réduite, c’est l’acinus.'],
    ['Exemples', 'La glande sébacée de la peau, formée d’acini qui s’ouvrent chacun dans un petit canal excréteur annexé au follicule pilo-sébacé ; les glandes salivaires et le pancréas exocrine.'],
  ] },

  // ---------------- l'acinus ----------------
  c_sereuse: { level: 'acinus', n: 'Cellule séreuse', p: 24, only: ['sereux', 'mixte'], d: [
    ['Acinus séreux', 'Dans l’acinus séreux, la lumière est très petite et régulière. Les cellules glandulaires sont pyramidales. Leur pôle apical est parfois granulaire. Leur pôle basal, particulièrement riche en réticulum endoplasmique rugueux, est basophile et contient un noyau rond.'],
    ['Protéines', 'Elles sont formées de cellules qui produisent essentiellement des protéines (enzymes).'],
  ] },
  c_grains: { level: 'acinus', n: 'Grains de zymogène', p: 18, only: ['sereux', 'mixte'], d: [
    ['Zymogènes', 'En microscopie optique, le pôle apical des cellules a un aspect granulaire et très coloré car il est riche en grains de sécrétion, les grains de zymogène ; mais il peut paraître clair quand le produit de sécrétion n’est pas stocké.'],
  ] },
  c_muqueuse: { level: 'acinus', n: 'Cellule muqueuse', p: 23, only: ['muqueux', 'mixte'], d: [
    ['Acinus muqueux', 'Dans l’acinus muqueux, la lumière est large et irrégulière. Les cellules ont un pôle apical clair et vacuolaire. Le noyau est souvent aplati et entouré par une fine zone basophile contenant les organites cytoplasmiques groupés. Parfois le noyau est rond car il y a peu de mucus.'],
    ['Mucus', 'Elle est composée de cellules qui produisent du mucus, substance visqueuse riche en glucides (glycosaminoglycanes) et en glycoprotéines.'],
  ] },
  c_gianuzzi: { level: 'acinus', n: 'Croissant de Giannuzzi', p: 24, only: ['mixte'], d: [
    ['Acinus mixte', 'Il existe des acini mixtes qui contiennent à la fois des cellules séreuses et muqueuses. Les cellules séreuses sont disposées en croissant autour du pôle basal des cellules muqueuses. C’est le croissant de Giannuzzi.'],
  ] },
  c_lumiere: { level: 'acinus', n: 'Lumière', p: 23, d: [
    ['Polarisées', 'Dans les glandes exocrines, les cellules sont toujours polarisées : leur pôle apical orienté vers la lumière contient le produit de sécrétion. Le noyau et les organites sont refoulés au pôle basal.'],
  ], v: {
    sereux: [['Séreux', 'La lumière est très petite et régulière.']],
    muqueux: [['Muqueux', 'La lumière est large et irrégulière.']],
  } },
  c_canal: { level: 'acinus', n: 'Canal excréteur', p: 23, d: [
    ['Canal', 'Les acini sont reliés à l’épithélium de revêtement par un ou plusieurs canaux excréteurs.'],
  ] },

  // ---------------- les modes de sécrétion ----------------
  s_merocrine: { level: 'secretion', n: 'Sécrétion mérocrine', p: 25, d: [
    ['Mérocrinie', 'La sécrétion mérocrine est le mode le plus fréquent. Les grains de sécrétion sont libérés progressivement par exocytose.'],
  ] },
  s_apocrine: { level: 'secretion', n: 'Sécrétion apocrine', p: 25, d: [
    ['Apocrinie', 'Le produit de sécrétion est accumulé au pôle apical de la cellule sous forme d’une goutte volumineuse qui sera libérée en bloc par exocytose, entraînant l’affaissement du pôle apical.'],
  ] },
  s_holocrine: { level: 'secretion', n: 'Sécrétion holocrine', p: 25, d: [
    ['Holocrinie', 'La sécrétion holocrine correspond à une dégénérescence cellulaire, puisque la cellule surchargée de son produit de sécrétion éclate et libère tout son contenu. Elle est régénérée à partir des cellules germinatives. C’est le cas de la glande sébacée.'],
  ] },

  // ---------------- les glandes endocrines ----------------
  n_capillaire: { level: 'endocrine', n: 'Capillaires sanguins', p: 26, d: [
    ['Sans canal', 'La glande endocrine est un tissu épithélial glandulaire dépourvu de canal excréteur. Les cellules glandulaires sont entourées d’un réseau de capillaires sanguins où elles libèrent leurs produits, les hormones, de nature lipidique ou protéique.'],
  ] },
  n_isolee: { level: 'endocrine', n: 'Cellule endocrine isolée', p: 26, only: ['isolee'], d: [
    ['Système endocrinien diffus', 'Ce sont des cellules dispersées au sein de certains épithéliums de revêtement ou glandulaires exocrines. Elles sont particulièrement nombreuses dans le tube digestif, entre les cellules cylindriques de l’épithélium de revêtement ou dans les glandes de Lieberkühn. Elles constituent le système endocrinien diffus.'],
    ['Grains au pôle basal', 'Elles apparaissent sous forme de petites cellules ovalaires ou arrondies, chromophobes. Elles contiennent des grains de sécrétion tassés dans le pôle basal en regard de la membrane basale et des capillaires du chorion. Ces grains ne sont mis en évidence que par les techniques d’imprégnation argentique, d’immunocytochimie et de microscopie électronique.'],
  ] },
  n_revet: { level: 'endocrine', n: 'Épithélium intestinal', p: 26, only: ['isolee'], d: [
    ['Entre les cellules cylindriques', 'Elles sont particulièrement nombreuses dans le tube digestif, entre les cellules cylindriques de l’épithélium de revêtement ou dans les glandes de Lieberkühn.'],
  ] },
  n_ilot: { level: 'endocrine', n: 'Îlot de Langerhans', p: 27, only: ['amas'], d: [
    ['En amas', 'Les cellules sont groupées en petit nombre au sein d’autres structures dont elles sont séparées par du tissu conjonctif. Exemples : la glande interstitielle du testicule, la glande interstitielle de l’ovaire, les îlots de Langerhans du pancréas.'],
  ] },
  n_acini: { level: 'endocrine', n: 'Pancréas exocrine', p: 27, only: ['amas'], d: [
    ['Autour', 'Les cellules sont groupées en petit nombre au sein d’autres structures dont elles sont séparées par du tissu conjonctif.'],
  ] },
  n_follicule: { level: 'endocrine', n: 'Follicule thyroïdien', p: 28, only: ['vesic'], d: [
    ['Vésiculaire', 'Il s’agit de la glande thyroïde. C’est une glande encapsulée, formée par des sphères ou vésicules, les follicules thyroïdiens. Leur paroi est formée par un épithélium glandulaire cubique ou cylindrique.'],
    ['Conjonctif', 'Les vésicules sont séparées par un tissu conjonctif peu abondant, mais très richement vascularisé.'],
  ] },
  n_colloide: { level: 'endocrine', n: 'Colloïde', p: 28, only: ['vesic'], d: [
    ['Cavité centrale', 'Un épithélium glandulaire cubique ou cylindrique limitant une cavité centrale remplie de colloïde.'],
  ] },
  n_cordons: { level: 'endocrine', n: 'Cordons cellulaires', p: 28, only: ['reticulee'], d: [
    ['Réticulée', 'Les glandes réticulées sont constituées par des cordons cellulaires séparés les uns des autres par des capillaires sanguins. Ces cordons peuvent s’anastomoser comme dans la glande hypophyse ou rester parallèles, comme dans la couche fasciculée de la surrénale.'],
  ] },
  n_endo: { level: 'endocrine', n: 'Cellules endocrines', p: 26, only: ['amas', 'vesic', 'reticulee'], d: [
    ['Rarement polarisées', 'Les cellules endocrines sont rarement polarisées. Leurs produits sont habituellement dispersés dans tout le cytoplasme. Les produits de sécrétion sont de nature protéique ou glycoprotéique ou encore lipidique.'],
  ] },

  // ---------------- le foie ----------------
  f_lobule: { level: 'foie', n: 'Lobule hépatique', p: 29, d: [
    ['Glande mixte', 'Le foie est la glande la plus volumineuse de l’organisme. Il est formé de cellules hépatiques ou hépatocytes, qui assurent la sécrétion exocrine de la bile et produisent de nombreux métabolites et protéines plasmatiques qu’elles déversent directement dans le sang.'],
    ['Prisme hexagonal', 'Les cellules sont assemblées en petites unités en forme de prismes hexagonaux, les lobules hépatiques.'],
  ] },
  f_travees: { level: 'foie', n: 'Travées d’hépatocytes', p: 29, d: [
    ['Radiaires', 'Dans les lobules, les cellules forment des lames ou travées cellulaires disposées de façon radiaire autour d’une petite veine, la veine centrolobulaire.'],
  ] },
  f_vcl: { level: 'foie', n: 'Veine centrolobulaire', p: 29, d: [
    ['Au centre', 'Les travées sont disposées de façon radiaire autour d’une petite veine, la veine centrolobulaire.'],
  ] },
  f_sinus: { level: 'foie', n: 'Capillaires veineux', p: 29, d: [
    ['Entre les lames', 'Les lames sont séparées les unes des autres par des capillaires veineux provenant de veinules situées à la périphérie du lobule et se déversant dans la veine centrolobulaire.'],
  ] },
  f_veinule: { level: 'foie', n: 'Veinules périphériques', p: 29, d: [
    ['Périphérie', 'Les capillaires veineux proviennent de veinules situées à la périphérie du lobule.'],
  ] },
  f_biliaire: { level: 'foie', n: 'Canaux biliaires', p: 29, d: [
    ['Périphérie', 'À la périphérie des lobules se trouvent également les canaux biliaires, canaux excréteurs de la bile.'],
  ] },
  f_canalicule: { level: 'foie', n: 'Canalicules biliaires', p: 30, d: [
    ['Entre deux cellules', 'Les canaux biliaires naissent à partir de minuscules canalicules situés dans les travées hépatocytaires et formés par des invaginations localisées des membranes plasmiques de deux cellules voisines.'],
  ] },
};

// `part` is lit while the step is read. `slider` puts a control under it.
export const MECHANISMS = [
  { id: 'echanges', level: 'revetement', variant: 'pri', title: 'Un épithélium et son chorion', steps: [
    { p: 5, part: 'r_epith', show: 'cellules', t: 'L’épithélium est un tissu composé de cellules juxtaposées et jointives (unies par des systèmes de jonction), reposant sur une membrane basale qui les sépare du tissu conjonctif sous-jacent ou chorion.' },
    { p: 5, part: 'r_capillaire', show: 'sang', t: 'Les épithéliums ne sont pas vascularisés.' },
    { p: 5, part: 'r_basale', show: 'echange', t: 'Les échanges avec le sang se font à partir des vaisseaux du tissu conjonctif à travers la membrane basale.' },
    { p: 5, part: 'r_epith', show: 'polarite', t: 'Généralement, elles sont polarisées : elles présentent un pôle basal du côté de la lame basale, un pôle apical du côté de la surface de l’épithélium et des faces latérales en contact des cellules voisines.' },
  ] },
  { id: 'classes', level: 'revetement', variant: 'pav', title: 'Simple, stratifié, pseudostratifié', steps: [
    { p: 6, part: 'r_epith', variant: 'pav', show: 'classe', t: 'Les épithéliums de revêtement sont classés en fonction du nombre d’assises ou strates cellulaires et de la forme des cellules les plus superficielles.' },
    { p: 6, part: 'r_epith', variant: 'cub', show: 'classe', t: 'Les épithéliums de revêtement simples comportent une seule assise de cellules qui reposent sur la lame basale.' },
    { p: 7, part: 'r_assise', variant: 'malp', show: 'classe', t: 'Les épithéliums stratifiés comportent plusieurs assises de cellules. Seule l’assise profonde est en relation avec la lame basale.' },
    { p: 7, part: 'r_basales', variant: 'pseudo', show: 'classe', t: 'Les épithéliums pseudostratifiés : toutes les cellules sont en relation avec la lame basale, mais les différences de taille et de forme des cellules font que les noyaux peuvent se situer à différents niveaux évoquant une stratification.' },
  ] },
  { id: 'vessie', level: 'revetement', variant: 'trans', title: 'L’épithélium urinaire', slider: { name: 'plein', from: 'Vessie vide', to: 'Vessie pleine' }, steps: [
    { p: 15, part: 'r_t_basale', show: 'vide', t: 'Il est formé d’une couche basale faite de petites cellules triangulaires ou ovalaires, d’une couche intermédiaire faite de cellules en forme de poires ou de raquettes et d’une couche superficielle faite de cellules cubiques volumineuses, parfois binucléées.' },
    { p: 15, part: 'r_t_sup', show: 'vide', t: 'Leur bord apical est épaissi par un système de réserves membranaires, la cuticule.' },
    { p: 15, part: 'r_t_sup', show: 'plein', t: 'Cet épithélium s’adapte aux variations de pressions dans les voies urinaires. Lorsque la vessie est pleine, les cellules superficielles s’aplatissent et l’épithélium est moins épais.' },
  ] },
  { id: 'cils', level: 'apical', variant: 'cils', title: 'Les cils de la trompe', steps: [
    { p: 12, part: 'a_cils', show: 'battement', t: 'C’est le cas de l’épithélium de revêtement de la trompe utérine. Les cellules présentent à leur pôle apical des cils vibratiles qui contribuent au mouvement du liquide tubaire.' },
    { p: 12, part: 'a_nonciliee', show: 'battement', t: 'Cellule ciliée, cellule non ciliée.' },
  ] },
  { id: 'caliciforme', level: 'exocrine', variant: 'cal', title: 'La cellule caliciforme', steps: [
    { p: 19, part: 'e_caliciforme', show: 'plein', t: 'Elles ont la forme d’un calice avec un pôle apical évasé rempli de mucus et un pôle basal (pied) effilé. Il contient le noyau et les organites.' },
    { p: 19, part: 'e_caliciforme', show: 'expulse', t: 'La cellule caliciforme élimine son produit de sécrétion en bloc puis dégénère.' },
    { p: 19, part: 'e_revet', show: 'renouvelle', t: 'Elle est renouvelée rapidement à partir des cellules de remplacement de l’épithélium où elle se trouve.' },
  ] },
  { id: 'modes', level: 'secretion', title: 'Mérocrine, holocrine, apocrine', steps: [
    { p: 25, part: 's_merocrine', show: 'intro', t: 'On décrit 3 modes de sécrétion exocrine : la mérocrinie, l’apocrinie et l’holocrinie.' },
    { p: 25, part: 's_merocrine', show: 'mero', t: 'La sécrétion mérocrine est le mode le plus fréquent. Les grains de sécrétion sont libérés progressivement par exocytose.' },
    { p: 25, part: 's_holocrine', show: 'holo', t: 'La sécrétion holocrine correspond à une dégénérescence cellulaire, puisque la cellule surchargée de son produit de sécrétion éclate et libère tout son contenu.' },
    { p: 25, part: 's_holocrine', show: 'regen', t: 'Elle est régénérée à partir des cellules germinatives. C’est le cas de la glande sébacée.' },
    { p: 25, part: 's_apocrine', show: 'apo', t: 'Dans la sécrétion apocrine, le produit de sécrétion est accumulé au pôle apical de la cellule sous forme d’une goutte volumineuse qui sera libérée en bloc par exocytose, entraînant l’affaissement du pôle apical.' },
  ] },
  { id: 'hormones', level: 'endocrine', variant: 'isolee', title: 'Sans canal excréteur', steps: [
    { p: 26, part: 'n_capillaire', variant: 'isolee', show: 'liberation', t: 'La glande endocrine est un tissu épithélial glandulaire dépourvu de canal excréteur. Les cellules glandulaires sont entourées d’un réseau de capillaires sanguins où elles libèrent leurs produits, les hormones.' },
    { p: 26, part: 'n_isolee', variant: 'isolee', show: 'liberation', t: 'Elles contiennent des grains de sécrétion tassés dans le pôle basal en regard de la membrane basale et des capillaires du chorion.' },
    { p: 27, part: 'n_ilot', variant: 'amas', show: 'liberation', t: 'Les cellules sont groupées en petit nombre au sein d’autres structures dont elles sont séparées par du tissu conjonctif : les îlots de Langerhans du pancréas.' },
    { p: 28, part: 'n_colloide', variant: 'vesic', show: 'liberation', t: 'La glande thyroïde : des follicules dont la paroi est formée par un épithélium glandulaire cubique ou cylindrique limitant une cavité centrale remplie de colloïde.' },
    { p: 28, part: 'n_cordons', variant: 'reticulee', show: 'liberation', t: 'Les glandes réticulées sont constituées par des cordons cellulaires séparés les uns des autres par des capillaires sanguins.' },
  ] },
  { id: 'lobule', level: 'foie', title: 'Le sang et la bile dans le lobule', steps: [
    { p: 29, part: 'f_lobule', show: 'calme', t: 'Il est formé de cellules hépatiques ou hépatocytes, qui assurent la sécrétion exocrine de la bile et produisent de nombreux métabolites et protéines plasmatiques qu’elles déversent directement dans le sang.' },
    { p: 29, part: 'f_sinus', show: 'sang', t: 'Les lames sont séparées les unes des autres par des capillaires veineux provenant de veinules situées à la périphérie du lobule et se déversant dans la veine centrolobulaire.' },
    { p: 30, part: 'f_canalicule', show: 'bile', t: 'Les canaux biliaires naissent à partir de minuscules canalicules situés dans les travées hépatocytaires et formés par des invaginations localisées des membranes plasmiques de deux cellules voisines.' },
    { p: 29, part: 'f_vcl', show: 'les2', t: 'La circulation du sang dans le lobule est centripète ; celle de la bile est centrifuge.' },
  ] },
];

// Said once at the top of the lab.
export const INTRO = [
  'On distingue deux grands groupes d’épithéliums : les épithéliums de revêtement qui recouvrent les organes, la surface de l’organisme et les cavités naturelles ; les épithéliums glandulaires qui dérivent des premiers et sont spécialisés dans l’élaboration et l’exportation de produits de sécrétion.',
  'On distingue 3 types principaux de glandes : des glandes exocrines, des glandes endocrines dont les produits de sécrétion sont déversés directement dans la circulation sanguine, et des glandes mixtes à la fois exocrine et endocrine.',
];
