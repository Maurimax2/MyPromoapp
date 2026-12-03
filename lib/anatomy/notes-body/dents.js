// The teeth, the jaws and the gums of the dental set (scripts/carve-dents.mjs),
// keyed by the carve's `b`: one description per kind of tooth — the left and
// the right are the same tooth, as with the bones.
//
// Written here, in French, from standard descriptive dental anatomy; ages are
// the usual ranges, which vary from one child to another. Not copied from any
// book. The headings a tooth adds to the body's are Couronne, Racines, Canaux
// and Éruption (BODY_SECTIONS in lib/anatomy/body.js).
//
// Not yet reviewed by a teacher of dentistry: that review is still owed before
// students rely on these.

const SUP_ANT = ['Nerf alvéolaire supérieur antérieur, branche du nerf infra-orbitaire (V2)'];
const SUP_PM = ['Nerf alvéolaire supérieur moyen (V2) quand il existe ; sinon les nerfs alvéolaires supérieurs antérieur et postérieur'];
const SUP_M = ['Nerf alvéolaire supérieur postérieur (V2) ; la racine mésio-vestibulaire de la première molaire souvent par le nerf alvéolaire supérieur moyen'];
const SUP_V = ['Artères alvéolaires supérieures, branches de l’artère maxillaire'];
const INF_ANT = ['Nerf alvéolaire inférieur (V3), par sa branche incisive'];
const INF_POST = ['Nerf alvéolaire inférieur (V3), dans le canal mandibulaire'];
const INF_V = ['Artère alvéolaire inférieure, branche de l’artère maxillaire'];

export const DENTS_NOTES = {
  // ------------------------------------------------------------ maxillaires
  'dent-sup-1': {
    what: 'La plus large des incisives, en forme de pelle, de part et d’autre de la ligne médiane : la dent la plus visible du sourire.',
    crown: [
      'Face vestibulaire trapézoïdale, plus haute que large ; bord libre rectiligne, avec trois mamelons à l’éruption qui s’usent ensuite',
      'Angle mésial presque droit, angle distal arrondi',
      'Face palatine en pelle : cingulum près du collet, deux crêtes marginales, une fosse palatine entre elles',
    ],
    roots: ['Une racine conique, de section triangulaire arrondie, environ une fois et demie la hauteur de la couronne'],
    canals: ['Un canal, large'],
    eruption: ['7 à 8 ans', 'Racine achevée vers 10 ans'],
    nerve: SUP_ANT, vessels: SUP_V,
  },
  'dent-sup-2': {
    what: 'L’incisive latérale supérieure : plus petite et plus arrondie que la centrale, et la dent la plus variable après la dent de sagesse.',
    crown: [
      'Plus étroite et plus courte que la centrale ; angles mésial et distal arrondis, le distal davantage',
      'Fosse palatine profonde ; un puits palatin (foramen cæcum) au-dessus du cingulum est fréquent',
      'Variantes : incisive riziforme (conique), agénésie',
    ],
    roots: ['Une racine conique, longue par rapport à la couronne, l’apex souvent incliné vers distal'],
    canals: ['Un canal'],
    eruption: ['8 à 9 ans', 'Racine achevée vers 11 ans'],
    nerve: SUP_ANT, vessels: SUP_V,
  },
  'dent-sup-3': {
    what: 'La canine supérieure, à l’angle de l’arcade : la dent la plus longue de la denture (environ 27 mm), solidement ancrée, qui guide les mouvements latéraux de la mandibule.',
    crown: [
      'Une cuspide pointue, dont la crête mésiale est plus courte que la crête distale',
      'Face vestibulaire convexe, parcourue d’une crête vestibulaire verticale',
      'Face palatine : crête linguale et cingulum marqués, entre deux fossettes',
    ],
    roots: ['La racine la plus longue de la denture, unique, aplatie mésio-distalement, creusée de sillons sur ses faces proximales'],
    canals: ['Un canal'],
    eruption: ['11 à 12 ans', 'Racine achevée vers 13 à 15 ans'],
    nerve: SUP_ANT, vessels: SUP_V,
    note: 'Sa racine soulève la face vestibulaire du maxillaire : le jugum canin.',
  },
  'dent-sup-4': {
    what: 'La première prémolaire supérieure : deux cuspides et, le plus souvent, deux racines.',
    crown: [
      'Deux cuspides, vestibulaire et palatine ; la vestibulaire est la plus haute, d’environ 1 mm',
      'Contour occlusal hexagonal ; sillon central mésio-distal',
      'Un sillon marginal mésial franchit la crête marginale mésiale ; une concavité marque la face mésiale près du collet',
    ],
    roots: ['Deux racines, vestibulaire et palatine, dans environ deux cas sur trois ; sinon une racine bifide ou unique'],
    canals: ['Deux le plus souvent, vestibulaire et palatin ; rarement un ou trois'],
    eruption: ['10 à 11 ans', 'Racine achevée vers 12 à 13 ans'],
    nerve: SUP_PM, vessels: SUP_V,
  },
  'dent-sup-5': {
    what: 'La deuxième prémolaire supérieure : plus symétrique et plus arrondie que la première, à une seule racine.',
    crown: [
      'Deux cuspides, vestibulaire et palatine, de hauteur presque égale',
      'Sillon central court, avec de nombreux sillons secondaires ; pas de sillon marginal mésial',
    ],
    roots: ['Une racine, aplatie mésio-distalement'],
    canals: ['Un ou deux, en proportions voisines selon les séries'],
    eruption: ['10 à 12 ans', 'Racine achevée vers 12 à 14 ans'],
    nerve: SUP_PM, vessels: SUP_V,
  },
  'dent-sup-6': {
    what: 'La première molaire supérieure, la plus volumineuse de l’arcade supérieure : la « dent de six ans », première dent permanente à faire son éruption derrière les dents de lait.',
    crown: [
      'Quatre cuspides : mésio-palatine (la plus grande), mésio-vestibulaire, disto-vestibulaire et disto-palatine (la plus petite)',
      'Une crête oblique relie la cuspide mésio-palatine à la disto-vestibulaire et sépare la fosse centrale de la fosse distale',
      'Tubercule de Carabelli fréquent sur la face palatine de la cuspide mésio-palatine',
    ],
    roots: ['Trois racines : mésio-vestibulaire, disto-vestibulaire et palatine, la plus longue et la plus divergente'],
    canals: ['Trois ou quatre : un par racine, et très souvent un second canal dans la racine mésio-vestibulaire (MV2)'],
    eruption: ['6 à 7 ans', 'Racines achevées vers 9 à 10 ans'],
    nerve: SUP_M, vessels: SUP_V,
    note: 'Ses racines sont proches du plancher du sinus maxillaire : une infection de la dent peut gagner le sinus.',
  },
  'dent-sup-7': {
    what: 'La deuxième molaire supérieure : semblable à la première, en plus petit, avec une cuspide disto-palatine réduite.',
    crown: [
      'Quatre cuspides, la disto-palatine réduite ou absente — couronne en forme de cœur quand elle manque',
      'Crête oblique moins marquée ; tubercule de Carabelli rare',
    ],
    roots: ['Trois racines, plus rapprochées que celles de la première molaire, parfois fusionnées'],
    canals: ['Trois le plus souvent ; un second canal mésio-vestibulaire est possible'],
    eruption: ['12 à 13 ans', 'Racines achevées vers 14 à 16 ans'],
    nerve: SUP_M, vessels: SUP_V,
  },
  'dent-sup-8': {
    what: 'La troisième molaire supérieure, ou dent de sagesse : la plus variable des dents, absente ou incluse chez beaucoup.',
    crown: ['Souvent trois cuspides seulement, la couronne triangulaire ; formes très variables'],
    roots: ['Racines souvent fusionnées, courtes, courbées vers distal'],
    canals: ['Variables, de un à quatre'],
    eruption: ['17 à 21 ans, quand elle fait son éruption', 'Agénésie fréquente'],
    nerve: SUP_M, vessels: SUP_V,
  },

  // ---------------------------------------------------------- mandibulaires
  'dent-inf-1': {
    what: 'L’incisive centrale inférieure, la plus petite dent permanente : étroite et symétrique, souvent la première dent permanente à faire son éruption.',
    crown: [
      'Très étroite (environ 5 mm), symétrique ; angles mésial et distal presque droits',
      'Bord libre rectiligne ; face linguale lisse, cingulum discret',
    ],
    roots: ['Une racine aplatie mésio-distalement, en ruban, creusée de sillons sur ses faces proximales'],
    canals: ['Un ; deux, vestibulaire et lingual, dans environ un cas sur quatre'],
    eruption: ['6 à 7 ans', 'Racine achevée vers 9 ans'],
    nerve: INF_ANT, vessels: INF_V,
  },
  'dent-inf-2': {
    what: 'L’incisive latérale inférieure : un peu plus large que la centrale, la couronne tournée vers distal sur sa racine.',
    crown: [
      'Un peu plus large et plus haute que la centrale ; angle distal plus arrondi',
      'Le bord libre s’incline vers distal, la couronne légèrement tournée sur la racine',
    ],
    roots: ['Une racine aplatie mésio-distalement, un peu plus longue que celle de la centrale'],
    canals: ['Un, parfois deux'],
    eruption: ['7 à 8 ans', 'Racine achevée vers 10 ans'],
    nerve: INF_ANT, vessels: INF_V,
  },
  'dent-inf-3': {
    what: 'La canine inférieure : plus étroite et moins pointue que la supérieure, la couronne dans l’axe de la racine.',
    crown: [
      'Cuspide moins pointue que celle de la canine supérieure ; crête mésiale plus courte que la distale',
      'Face linguale lisse, cingulum discret',
    ],
    roots: ['Une racine longue, aplatie mésio-distalement, parfois bifide (vestibulaire et linguale)'],
    canals: ['Un, rarement deux'],
    eruption: ['9 à 10 ans', 'Racine achevée vers 12 à 14 ans'],
    nerve: INF_ANT, vessels: INF_V,
  },
  'dent-inf-4': {
    what: 'La première prémolaire inférieure : la plus proche d’une canine, avec une grande cuspide vestibulaire et une petite cuspide linguale.',
    crown: [
      'Cuspide vestibulaire haute et pointue ; cuspide linguale petite, non fonctionnelle',
      'Couronne inclinée vers lingual sur la racine ; un sillon mésio-lingual est fréquent',
    ],
    roots: ['Une racine, conique'],
    canals: ['Un ; deux dans environ un cas sur quatre, vestibulaire et lingual'],
    eruption: ['10 à 12 ans', 'Racine achevée vers 12 à 13 ans'],
    nerve: INF_POST, vessels: INF_V,
    note: 'Le foramen mentonnier s’ouvre le plus souvent sous l’apex des prémolaires inférieures.',
  },
  'dent-inf-5': {
    what: 'La deuxième prémolaire inférieure : une dent à deux ou trois cuspides, à une racine.',
    crown: [
      'Deux formes : bicuspide, avec une cuspide linguale ; tricuspide, avec deux cuspides linguales (mésio- et disto-linguale), la plus fréquente',
      'Sillons en Y sur la forme tricuspide, sillon central droit sur la forme bicuspide',
    ],
    roots: ['Une racine, conique, plus grosse que celle de la première prémolaire'],
    canals: ['Un le plus souvent'],
    eruption: ['11 à 12 ans', 'Racine achevée vers 13 à 14 ans'],
    nerve: INF_POST, vessels: INF_V,
  },
  'dent-inf-6': {
    what: 'La première molaire inférieure, la plus volumineuse de l’arcade inférieure : la « dent de six ans », qui s’installe derrière les molaires de lait.',
    crown: [
      'Cinq cuspides : mésio-vestibulaire, disto-vestibulaire, distale, mésio-linguale et disto-linguale',
      'Les cuspides linguales sont plus hautes et plus pointues que les vestibulaires',
      'Sillons en Y, qui séparent les cinq cuspides',
    ],
    roots: ['Deux racines, mésiale et distale, bien séparées ; la mésiale courbée vers distal'],
    canals: ['Trois le plus souvent : mésio-vestibulaire, mésio-lingual et distal ; quatre quand la racine distale en a deux'],
    eruption: ['6 à 7 ans', 'Racines achevées vers 9 à 10 ans'],
    nerve: INF_POST, vessels: INF_V,
  },
  'dent-inf-7': {
    what: 'La deuxième molaire inférieure : quatre cuspides de taille voisine, séparées par des sillons en croix.',
    crown: [
      'Quatre cuspides : mésio-vestibulaire, disto-vestibulaire, mésio-linguale et disto-linguale',
      'Sillons en croix ; pas de cuspide distale',
    ],
    roots: ['Deux racines, mésiale et distale, plus rapprochées et plus inclinées vers distal que celles de la première molaire'],
    canals: ['Trois le plus souvent ; un canal en C, d’un seul tenant, est possible quand les racines sont fusionnées'],
    eruption: ['11 à 13 ans', 'Racines achevées vers 14 à 15 ans'],
    nerve: INF_POST, vessels: INF_V,
  },
  'dent-inf-8': {
    what: 'La troisième molaire inférieure, ou dent de sagesse : variable, souvent incluse faute de place.',
    crown: ['Quatre ou cinq cuspides, formes très variables'],
    roots: ['Racines souvent fusionnées et courbées vers distal'],
    canals: ['Variables'],
    eruption: ['17 à 21 ans, quand elle fait son éruption'],
    nerve: INF_POST, vessels: INF_V,
    near: ['Ses racines peuvent approcher le canal mandibulaire et le nerf alvéolaire inférieur ; sur sa face linguale passe le nerf lingual'],
  },

  // ------------------------------------------------------- les os, la gencive
  maxillaire: {
    what: 'Os pair de la face, au centre du massif facial : il porte l’arcade dentaire supérieure, forme l’essentiel du palais osseux, le plancher de l’orbite et la paroi latérale des fosses nasales.',
    parts: [
      'Corps : creusé du sinus maxillaire',
      'Processus frontal, vers l’os frontal',
      'Processus zygomatique, vers l’os zygomatique',
      'Processus palatin : les deux tiers antérieurs du palais osseux',
      'Processus alvéolaire : porte les dents supérieures',
    ],
    through: [
      'Foramen infra-orbitaire : nerf et vaisseaux infra-orbitaires',
      'Canaux alvéolaires : nerfs et vaisseaux alvéolaires supérieurs',
      'Canal incisif, en avant du palais : nerf naso-palatin',
    ],
    note: 'Dans ce modèle, le processus alvéolaire est une structure à part.',
  },
  'maxillaire-alveolaire': {
    what: 'Le processus alvéolaire du maxillaire : son bord inférieur, creusé des alvéoles où sont implantées les racines des dents supérieures.',
    parts: [
      'Alvéoles dentaires, une par racine ou par groupe de racines',
      'Septums interalvéolaires entre les dents, septums inter-radiculaires entre les racines des molaires',
      'Jugums alvéolaires : les saillies des racines sur la face vestibulaire, dont le jugum canin',
    ],
    note: 'Il n’existe que par les dents : après leur perte, il se résorbe.',
  },
  mandibule: {
    what: 'Os impair et médian de la face, en fer à cheval : le seul os mobile du crâne. Il porte l’arcade dentaire inférieure et s’articule aux temporaux par les articulations temporo-mandibulaires.',
    parts: [
      'Corps : horizontal, porte la partie alvéolaire',
      'Branches : verticales, de part et d’autre',
      'Angle de la mandibule, entre le corps et la branche',
      'Processus coronoïde, en avant du sommet de la branche',
      'Processus condylaire, en arrière : tête et col',
    ],
    through: [
      'Foramen mandibulaire, sur la face médiale de la branche : entrée du nerf et des vaisseaux alvéolaires inférieurs',
      'Canal mandibulaire : leur trajet sous les racines des dents',
      'Foramen mentonnier, sous les prémolaires : sortie du nerf et des vaisseaux mentonniers',
    ],
    muscles: [
      'Masséter : face latérale de la branche et de l’angle',
      'Ptérygoïdien médial : face médiale de l’angle',
      'Temporal : processus coronoïde',
      'Ptérygoïdien latéral : fovéa ptérygoïdienne du col',
      'Digastrique (fosse digastrique), mylo-hyoïdien (ligne mylo-hyoïdienne), génio-hyoïdien et génioglosse (épines mentonnières)',
    ],
    note: 'Dans ce modèle, la partie alvéolaire et les processus condylaires sont des structures à part.',
  },
  'mandibule-alveolaire': {
    what: 'La partie alvéolaire de la mandibule : le bord supérieur du corps, creusé des alvéoles où sont implantées les racines des dents inférieures.',
    parts: [
      'Alvéoles dentaires, une par racine ou par groupe de racines',
      'Septums interalvéolaires entre les dents, septums inter-radiculaires entre les racines des molaires',
    ],
    note: 'Comme le processus alvéolaire du maxillaire, elle se résorbe après la perte des dents.',
  },
  'mandibule-condyle': {
    what: 'Le processus condylaire, en haut et en arrière de la branche : la partie de la mandibule qui s’articule avec le crâne.',
    parts: [
      'Tête de la mandibule : allongée transversalement, recouverte de fibrocartilage',
      'Col : porte en avant la fovéa ptérygoïdienne',
    ],
    joints: ['Articulation temporo-mandibulaire : tête de la mandibule, disque articulaire, fosse mandibulaire et tubercule articulaire du temporal'],
    muscles: ['Ptérygoïdien latéral : fovéa ptérygoïdienne du col, et disque articulaire'],
  },
  'gencive-sup': {
    what: 'La gencive supérieure : la muqueuse masticatoire qui recouvre le processus alvéolaire du maxillaire et entoure le collet des dents supérieures ; en dedans, elle se continue avec la muqueuse du palais.',
    parts: [
      'Gencive libre (marginale) : le liseré autour du collet, séparé de la dent par le sillon gingivo-dentaire',
      'Gencive attachée : adhérente à l’os alvéolaire, jusqu’à la ligne muco-gingivale',
      'Papilles interdentaires : entre les dents, sous leur point de contact',
    ],
  },
  'gencive-inf': {
    what: 'La gencive inférieure : la muqueuse masticatoire qui recouvre la partie alvéolaire de la mandibule et entoure le collet des dents inférieures ; elle se continue avec la muqueuse du vestibule en dehors et du plancher de la bouche en dedans.',
    parts: [
      'Gencive libre (marginale) : le liseré autour du collet, séparé de la dent par le sillon gingivo-dentaire',
      'Gencive attachée : adhérente à l’os alvéolaire, jusqu’à la ligne muco-gingivale',
      'Papilles interdentaires : entre les dents, sous leur point de contact',
    ],
  },
};
