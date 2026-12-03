// Le tissu nerveux, PCEM1 — every word is the polycopié's: «Les tissus
// fondamentaux du corps», chapter «Le tissu nerveux» (Histologie générale,
// Faculté de médecine de Nouakchott). Sentences are copied, not rewritten;
// only spelling slips are mended («tijumeau», «assosié», «TREMINAISONS»,
// «Paccini»). `p` is the page of the PDF. The course gives the synapse only
// as a figure, so no sentence is written for it.

export const SOURCE = 'Les tissus fondamentaux du corps — Le tissu nerveux, PCEM1';

export const LEVELS = [
  { id: 'neurone', title: 'Le neurone', zoom: '×1000' },
  { id: 'types', title: 'Les types de neurones', zoom: '×400', variants: [
    { id: 'pseudo', title: 'En T' },
    { id: 'bipolaire', title: 'Bipolaire' },
    { id: 'multipolaire', title: 'Multipolaire' },
    { id: 'betz', title: 'Pyramidal' },
    { id: 'purkinje', title: 'Purkinje' },
  ] },
  { id: 'nerf', title: 'Le nerf', zoom: '×100' },
  { id: 'myeline', title: 'La gaine de myéline', zoom: '×5000', variants: [
    { id: 'myelinise', title: 'Myélinisé' },
    { id: 'amyelinique', title: 'Non myélinisé' },
    { id: 'oligo', title: 'Oligodendrocyte' },
  ] },
  { id: 'ganglion', title: 'Le ganglion nerveux', zoom: '×400' },
  { id: 'terminaisons', title: 'Les terminaisons sensitives', zoom: '×400', variants: [
    { id: 'libre', title: 'Libre' },
    { id: 'meissner', title: 'Meissner' },
    { id: 'pacini', title: 'Vater-Pacini' },
  ] },
  { id: 'cervelet', title: 'Le cortex cérébelleux', zoom: '×100' },
  { id: 'meninges', title: 'Les méninges', zoom: '×20' },
  { id: 'glie', title: 'Les cellules gliales', zoom: '×1000' },
];


export const PARTS = {
  // ---------------- le neurone ----------------
  n_pericaryon: { level: 'neurone', n: 'Péricaryon', p: 108, d: [
    ['Corps cellulaire', 'Délimité par sa membrane plasmique, le neurone est constitué par un corps cellulaire (ou péricaryon) d’où partent des prolongements (ou neurites) de deux types, les dendrites et l’axone, qui diffèrent par de nombreux caractères.'],
    ['Péricaryon', 'Le péricaryon est constitué du noyau et du cytoplasme qui l’entoure. La taille et la forme du péricaryon sont très variables.'],
    ['Ne se divisent pas', 'Les neurones sont des cellules hautement différenciées. Ils reçoivent, traitent et transmettent des informations (des signaux). Chez l’adulte, les neurones matures ne se renouvellent pas, car ce sont des cellules qui ne se divisent pas.'],
  ] },
  n_noyau: { level: 'neurone', n: 'Noyau et nucléole', p: 108, d: [['Noyau', 'Le noyau unique, volumineux et clair, sphérique ou ovoïde, avec un gros nucléole arrondi et dense.']] },
  n_nissl: { level: 'neurone', n: 'Corps de Nissl', p: 109, d: [['Basophiles', 'L’examen en microscopie optique montre des amas intensément basophiles, répartis de façon variable, se présentant sous forme de blocs assez volumineux ou au contraire d’un fin semis de granulations. Ces corps de Nissl correspondent, en microscopie électronique, à des amas de citernes de réticulum endoplasmique granulaire entre lesquels se trouvent de nombreux ribosomes libres.']] },
  n_golgi: { level: 'neurone', n: 'Appareil de Golgi', p: 109, d: [['Juxta-nucléaire', 'L’appareil de Golgi : volumineux, situé en position juxta-nucléaire.']] },
  n_cyto: { level: 'neurone', n: 'Neurofilaments', p: 109, d: [['Cytosquelette', 'Le cytosquelette est formé essentiellement de neurofilaments associés à quelques microtubules et quelques microfilaments. Il confère une résistance mécanique nécessaire au maintien de l’architecture du neurone et permet également les transports d’organites (mitochondries, vésicules synaptiques, lysosomes) et des neurotransmetteurs entre le corps cellulaire et les neurites.']] },
  n_dendrites: { level: 'neurone', n: 'Dendrites', p: 111, d: [
    ['Courtes, ramifiées', 'Les dendrites sont le plus souvent courtes et épaisses, nombreuses et très ramifiées, avec des collatérales qui s’en détachent et qui présentent une organisation spatiale caractéristique de chaque type de neurone. Elles contiennent tous les organites du péricaryon.'],
    ['Centripète', 'Les dendrites, habituellement multiples et toujours très courtes, conduisent l’influx nerveux vers le corps cellulaire (centripète).'],
  ] },
  n_epines: { level: 'neurone', n: 'Épines dendritiques', p: 111, d: [['Épines', 'Certaines dendrites sont hérissées d’aspérités ou épines dendritiques, constituées d’un pédoncule et d’une dilatation terminale synaptique.']] },
  n_cone: { level: 'neurone', n: 'Cône d’émergence', p: 111, d: [['Origine', 'L’axone naît d’un cône d’émergence, dont la partie initiale a l’aspect cytoplasmique du péricaryon.']] },
  n_axone: { level: 'neurone', n: 'Axone', p: 111, d: [
    ['Unique', 'L’axone est unique, long et fin. Ses ramifications sont rares et les extrémités synaptiques sont dilatées en bouton. La paroi de l’axone est lisse.'],
    ['Sans ribosomes', 'Comme la dendrite, il contient des microtubules, des neurofilaments, du réticulum endoplasmique lisse et de nombreuses mitochondries. Mais il est dépourvu de ribosomes libres et de réticulum endoplasmique rugueux.'],
    ['Centrifuge', 'L’axone, toujours unique, parfois très long (pouvant atteindre 1 mètre), conduit l’influx nerveux à partir du corps cellulaire et en s’en éloignant, jusqu’à ses cibles (centrifuge).'],
  ] },
  n_boutons: { level: 'neurone', n: 'Boutons terminaux', p: 111, d: [['Vésicules', 'Sa caractéristique principale est la présence de vésicules qui s’accumulent dans les boutons terminaux, où elles portent le nom de vésicules synaptiques.'], ['Synapses', 'Les neurones communiquent entre eux au niveau des synapses, réalisant ainsi des réseaux nerveux complexes.']] },
  n_myeline: { level: 'neurone', n: 'Gaine de myéline', p: 118, dive: 'myeline', d: [['Myéline', 'Le neurite est totalement enveloppé d’une épaisse couche de myéline, qui provient de l’enroulement de la membrane plasmique invaginée de la cellule de Schwann.']] },

  // ---------------- les types ----------------
  t_neurone: { level: 'types', n: 'Neurone', p: 111, d: [['Classification', 'On peut distinguer les différents types de neurones en se basant sur la morphologie du corps cellulaire et sur le nombre des prolongements.']], v: {
    pseudo: [['Pseudo-unipolaire', 'Ce sont initialement des neurones bipolaires dont les prolongements se rapprochent progressivement et s’unissent près de leur point d’émergence. Le prolongement en T qui en résulte est caractéristique des cellules ganglionnaires des ganglions rachidiens.']],
    bipolaire: [['Bipolaire', 'Ils possèdent une dendrite et un axone émergeant des deux pôles opposés du péricaryon. Les cellules nerveuses bipolaires se trouvent dans la rétine et au niveau de l’organe vestibulo-acoustique.']],
    multipolaire: [['Multipolaire', 'Ils possèdent un axone et des dendrites multiples. Ils forment la variété de neurones la plus fréquente. Le motoneurone de la moelle épinière possède un péricaryon étoilé.']],
    betz: [['Neurone de Betz', 'C’est la cellule pyramidale de la substance grise du cerveau. Elle a un péricaryon triangulaire et possède de nombreuses dendrites.']],
    purkinje: [['Cellule de Purkinje', 'La cellule de Purkinje du cervelet présente un corps cellulaire piriforme et des dendrites ramifiées formant des arborescences caractéristiques. L’axone est long et va quitter le cervelet.']],
  } },
  t_axone: { level: 'types', n: 'Axone', p: 111, d: [['Axone', 'L’axone est unique, long et fin.']] },
  t_dendrites: { level: 'types', n: 'Dendrites', p: 111, d: [['Dendrites', 'Les dendrites sont le plus souvent courtes et épaisses, nombreuses et très ramifiées.']] },

  // ---------------- le nerf ----------------
  r_epinevre: { level: 'nerf', n: 'Épinèvre', p: 116, d: [['Dense', 'Le nerf est enveloppé par un tissu conjonctif dense, l’épinèvre.'], ['Le nerf', 'Les nerfs périphériques sont constitués de fibres nerveuses périphériques (neurites). Le nerf est un ensemble de complexes axo-schwanniens, groupés en un ou plusieurs faisceaux.']] },
  r_perinevre: { level: 'nerf', n: 'Périnèvre', p: 116, d: [['Faisceau', 'Chaque faisceau est entouré par un tissu conjonctif vascularisé : le périnèvre.']] },
  r_endonevre: { level: 'nerf', n: 'Endonèvre', p: 116, d: [['Lâche', 'À l’intérieur de chaque faisceau et entre les complexes axo-schwanniens se trouve un tissu conjonctif lâche riche en capillaires sanguins continus, appelé l’endonèvre.']] },
  r_fibres: { level: 'nerf', n: 'Complexes axo-schwanniens', p: 116, dive: 'myeline', d: [['Axo-schwannien', 'Chaque neurite est associé à une cellule de la névroglie périphérique appelée la cellule de Schwann. L’ensemble constitue un complexe axo-schwannien (ou plutôt neurito-schwannien), pouvant être myélinisé ou non myélinisé.']] },
  r_vaisseaux: { level: 'nerf', n: 'Vaisseaux', p: 116, d: [['Vascularisé', 'Chaque faisceau est entouré par un tissu conjonctif vascularisé ; l’endonèvre est riche en capillaires sanguins continus.']] },

  // ---------------- la myéline ----------------
  y_axone: { level: 'myeline', n: 'Neurite', p: 116, d: [['Neurite', 'Chaque neurite est associé à une cellule de la névroglie périphérique appelée la cellule de Schwann.']] },
  y_myeline: { level: 'myeline', n: 'Gaine de myéline', p: 118, only: ['myelinise', 'oligo'], d: [
    ['Enroulement', 'Le neurite est totalement enveloppé d’une épaisse couche de myéline. Il n’existe dans ce cas qu’un seul neurite par cellule de Schwann. Cette gaine de myéline provient de l’enroulement de la membrane plasmique invaginée de la cellule de Schwann autour du neurite et de la fusion des membranes des spires accolées.'],
    ['Phospholipides', 'Puisqu’elle provient de la fusion de membranes cellulaires, la myéline est composée en grande partie de phospholipides. La myéline a ainsi un aspect clair en microscopie optique ; le bleu de toluidine la colore en bleu, l’acide osmique en marron.'],
    ['Striation', 'Dans toute son épaisseur, la myéline est caractérisée par l’alternance de lignes épaisses, dites périodiques, et de lignes minces, dites intrapériodiques.'],
  ] },
  y_schwann: { level: 'myeline', n: 'Cellule de Schwann', p: 116, only: ['myelinise', 'amyelinique'], d: [['Névroglie périphérique', 'Chaque neurite est associé à une cellule de la névroglie périphérique appelée la cellule de Schwann.']], v: {
    amyelinique: [['Non myélinisé', 'Le neurite est entièrement logé dans une invagination de la membrane plasmique de la cellule de Schwann, de telle sorte qu’il paraît, en coupe, incorporé dans son cytoplasme. La membrane invaginée de la cellule de Schwann n’est pas modifiée et la cellule de Schwann peut contenir plusieurs neurites non myélinisés.']],
  } },
  y_ranvier: { level: 'myeline', n: 'Nœud de Ranvier', p: 118, only: ['myelinise'], d: [['Discontinue', 'La gaine de myéline est discontinue : entre deux cellules de Schwann, le neurite est nu. Ces intervalles sont appelés les nœuds de Ranvier ; ils interviennent dans la conduction saltatoire de l’influx nerveux.']] },
  y_incisures: { level: 'myeline', n: 'Incisures de Schmidt-Lanterman', p: 118, only: ['myelinise'], d: [['Incisures', 'Parfois, en quelques endroits, de petits restes cytoplasmiques interrompent la ligne périodique ; ce sont les incisures de Schmidt-Lanterman, qui traduisent un défaut dans la fusion des membranes.']] },
  y_oligo: { level: 'myeline', n: 'Oligodendrocyte', p: 126, only: ['oligo'], d: [
    ['SNC', 'L’oligodendrocyte est une petite cellule, à noyau dense et à prolongements courts. Il est responsable de la myélinisation et donc l’équivalent de la cellule de Schwann dans le système nerveux périphérique. Chaque prolongement est en rapport avec un neurite et lui fournit une gaine de myéline.'],
    ['Plusieurs neurites', 'Dans la cellule de Schwann, un neurite unique est inclus dans la cellule qui lui fournit sa gaine de myéline. Par contre, un seul oligodendrocyte assure la myélinisation de plusieurs neurites en émettant des prolongements en forme de voiles dont le bord s’invagine pour envelopper un axone.'],
  ] },

  // ---------------- le ganglion ----------------
  g_pericaryons: { level: 'ganglion', n: 'Péricaryons', p: 115, d: [['Amas', 'Un ganglion nerveux est constitué par un amas de péricaryons neuronaux. Les péricaryons sont volumineux et possèdent tous les caractères du corps cellulaire d’un neurone.'], ['Neurones en T', 'Les ganglions sensitifs spinaux (ou rachidiens) et leurs équivalents sur le trajet des nerfs crâniens sensitifs contiennent le corps cellulaire des neurones sensitifs pseudo-unipolaires (neurones en T).']] },
  g_capsulaires: { level: 'ganglion', n: 'Cellules capsulaires', p: 115, d: [['Couronne', 'Les péricaryons sont entourés par une couche de cellules de la névroglie périphérique appelées les cellules capsulaires : petites cellules de soutien avec un noyau ovoïde et dense et un cytoplasme très mince, généralement pas visible en microscopie optique.']] },
  g_neurites: { level: 'ganglion', n: 'Neurites', p: 115, d: [['Neurites', 'Ces péricaryons sont associés à des neurites (dendrites et axones associés à leurs propres cellules gliales) qui naissent de ces neurones, qui s’y terminent ou qui traversent le ganglion nerveux.']] },
  g_capsule: { level: 'ganglion', n: 'Capsule conjonctive', p: 115, d: [['Capsule', 'Tous ces éléments cellulaires et fibrillaires sont associés à un stroma conjonctif et à des capillaires sanguins. Le ganglion est enveloppé d’une capsule conjonctive dense.']] },
  g_capillaires: { level: 'ganglion', n: 'Capillaires', p: 115, d: [['Stroma', 'Un stroma conjonctif et des capillaires sanguins.']] },

  // ---------------- les terminaisons ----------------
  e_epithelium: { level: 'terminaisons', n: 'Épithélium', p: 119, only: ['libre', 'meissner'], d: [['Entre les cellules', 'La terminaison libre se glisse entre les cellules, notamment dans les épithéliums.']] },
  e_libre: { level: 'terminaisons', n: 'Terminaison libre', p: 119, only: ['libre'], d: [['Libre', 'La terminaison nerveuse sensitive libre est l’extrémité d’une dendrite dépourvue de toute gaine et ramifiée en plusieurs branches. Elle se glisse entre les cellules, notamment dans les épithéliums, et recueille de façon peu sélective les stimuli mécaniques, thermiques ou algésiques.']] },
  e_meissner: { level: 'terminaisons', n: 'Corpuscule de Meissner', p: 119, only: ['meissner'], d: [['Tact fin', 'Le corpuscule de Meissner est situé sous l’épithélium épidermique et est impliqué dans la sensibilité tactile fine. Il est piriforme. L’extrémité dendritique, dépourvue de gaine de myéline, de gaine de Schwann et d’endonèvre, est pelotonnée. La capsule périneurale est très mince.']] },
  e_pacini: { level: 'terminaisons', n: 'Corpuscule de Vater-Pacini', p: 119, only: ['pacini'], d: [['Pression profonde', 'Le corpuscule de Vater-Pacini est un récepteur de la pression profonde, notamment dans le derme. Il a la forme d’une ampoule. Sa capsule, très épaisse, est constituée d’une série de lames périneurales disposées en bulbe d’oignon. Les lames sont séparées par du tissu conjonctif vascularisé.'], ['Centre', 'Le centre du corpuscule est occupé par une ou plusieurs extrémités dendritiques amyélinisées. La gaine de myéline commence dès la sortie du corpuscule.']] },
  e_dendrite: { level: 'terminaisons', n: 'Fibre sensitive', p: 119, d: [['Sensitive', 'La terminaison nerveuse est l’extrémité d’un neurite dans un organe périphérique. Elle est sensitive lorsqu’elle est le début d’une dendrite. La terminaison sensitive est un récepteur sensoriel qui convertit les stimuli provenant du milieu intérieur ou extérieur en influx nerveux, qui sont transmis aux péricaryons.']] },
  e_derme: { level: 'terminaisons', n: 'Derme', p: 119, only: ['meissner', 'pacini'], d: [['Encapsulées', 'La terminaison encapsulée sans support est totalement séparée du tissu environnant par une capsule composée de cellules périneurales et de tissu conjonctif. Ce type de terminaison est observé surtout dans le derme cutané : corpuscules tactiles de Meissner et corpuscules de Vater-Pacini.']] },

  // ---------------- le cervelet ----------------
  c_moleculaire: { level: 'cervelet', n: 'Couche moléculaire', p: 121, d: [['Peu de cellules', 'La couche moléculaire contient peu de cellules. Elle est formée par un enchevêtrement de fibres nerveuses. Elle contient de petits neurones multipolaires et superficiels : les cellules étoilées. Les neurones les plus profonds ont un long axone, parallèle à la surface, dont les collatérales dessinent une corbeille synaptique autour du corps des cellules de la couche sous-jacente : les cellules en corbeille.']] },
  c_purkinje: { level: 'cervelet', n: 'Cellules de Purkinje', p: 121, d: [['Couche ganglionnaire', 'La couche ganglionnaire est formée d’une rangée de cellules volumineuses : les cellules de Purkinje, piriformes et disposées en une rangée régulière. Leur volumineux noyau est sphérique. Leur dendrite s’enfonce dans la couche moléculaire et atteint la superficie du cortex. Elle se ramifie, constituant une arborisation spécifique. L’axone s’enfonce dans la substance blanche et se dirige vers les noyaux gris profonds.']] },
  c_granuleuse: { level: 'cervelet', n: 'Couche granuleuse', p: 121, d: [['Les grains', 'La couche granuleuse est la plus épaisse et la plus colorée. Elle contient de très nombreux grains (cellules granulaires). L’axone des grains remonte vers la surface et fait synapse avec les dendrites des cellules étoilées et des cellules de Purkinje. Leurs dendrites s’articulent avec les fibres en provenance de la moelle et du bulbe.']] },
  c_blanche: { level: 'cervelet', n: 'Substance blanche', p: 120, d: [['Conduction', 'La substance blanche est l’ensemble des axones myélinisés qui parcourent le système nerveux central dans toutes les directions et sont associés en faisceaux. Ce sont les lipides de la myéline qui lui donnent son aspect blanchâtre. La substance blanche est un organe de conduction.'], ['Lamelles', 'Le cortex cérébelleux forme de nombreux replis de substance grise. Chacun contourne une lamelle de substance blanche riche en fibres nerveuses.']] },
  c_grise: { level: 'cervelet', n: 'Substance grise', p: 120, d: [['Péricaryons', 'La substance grise, grisâtre dans un encéphale observé à frais, contient les corps cellulaires des neurones. La vascularisation y est très développée.'], ['Où', 'Dans l’encéphale, la substance grise est localisée dans des noyaux gris profonds et dans le cortex périphérique du cervelet et du cerveau ; la substance blanche y est sous-corticale. Dans la moelle, la substance grise est uniquement centrale ; elle est entourée de substance blanche.']] },

  // ---------------- les méninges ----------------
  m_os: { level: 'meninges', n: 'Os du crâne', p: 123, d: [['Périoste', 'Dans le crâne, la dure-mère se confond avec le périoste.']] },
  m_dure: { level: 'meninges', n: 'Dure-mère', p: 123, d: [['Pachyméninge', 'La pachyméninge, ou dure-mère, est un tissu conjonctif dense. Elle contient les grandes veines du crâne, les sinus veineux. Elle est séparée de l’arachnoïde par un espace virtuel, l’espace sous-dural.'], ['Mésoblastique', 'L’externe, ou pachyméninge, est de nature conjonctive et d’origine mésoblastique.']] },
  m_sinus: { level: 'meninges', n: 'Sinus veineux', p: 124, d: [['Résorption', 'Le LCR est résorbé par les sinus veineux de la dure-mère au niveau des corpuscules de Paccioni.']] },
  m_arachnoide: { level: 'meninges', n: 'Arachnoïde', p: 123, d: [['Aréolaire', 'L’arachnoïde est un tissu aréolaire dont les travées, tapissées par un épithélium pavimenteux simple, contiennent des fibres collagènes, des cellules conjonctives et des capillaires. Ses espaces sont remplis de liquide céphalo-rachidien.'], ['Leptoméninge', 'La leptoméninge comprend la pie-mère et l’arachnoïde ; elle est d’origine ectoblastique.']] },
  m_pie: { level: 'meninges', n: 'Pie-mère', p: 123, d: [['Adhère', 'La pie-mère, composée de cellules aplaties, adhère intimement au système nerveux central dont elle épouse tous les replis.']] },
  m_cortex: { level: 'meninges', n: 'Cortex cérébral', p: 122, d: [['Six couches', 'La structure histologique du cortex cérébral est complexe. Du point de vue cytoarchitectonique, on peut à faible grossissement identifier plusieurs couches cellulaires (six couches en moyenne).']] },
  m_paccioni: { level: 'meninges', n: 'Corpuscule de Paccioni', p: 123, d: [['Expansions', 'La dure-mère est traversée par des expansions arachnoïdiennes qui entrent en relation étroite avec l’endothélium des vaisseaux et assurent la résorption du liquide céphalo-rachidien.']] },

  // ---------------- la glie ----------------
  a_astrocyte: { level: 'glie', n: 'Astrocyte', p: 125, d: [
    ['Soutien', 'Les astrocytes sont les cellules de soutien du système nerveux central. Le corps cellulaire et ses nombreux prolongements sont hérissés de fines expansions qui lui donnent l’aspect d’une pelote d’épingles. Dans la substance blanche, les prolongements sont longs et grêles (fibreux) ; dans la substance grise, ils sont courts et épais (protoplasmique).'],
    ['Pieds', 'Les prolongements astrocytaires s’appliquent contre la paroi des capillaires cérébraux et n’en sont séparés que par la membrane basale du capillaire et le revêtement externe de l’astrocyte. Ils forment ainsi un manchon, la « membrane limitante gliale périvasculaire ».'],
  ] },
  a_capillaire: { level: 'glie', n: 'Capillaire cérébral', p: 126, d: [['Sélective', 'Les cellules endothéliales elles-mêmes sont responsables de cette perméabilité sélective.']] },
  a_neurone: { level: 'glie', n: 'Neurone', p: 126, d: [['Unité', 'D’autres prolongements s’accolent aux péricaryons et aux neurites et s’insinuent même près des fentes synaptiques. Chaque astrocyte forme ainsi, avec un neurone et un capillaire, une unité angio-glio-neurale.']] },
  a_oligo: { level: 'glie', n: 'Oligodendrocyte', p: 126, dive: 'myeline', variant: 'oligo', d: [['Myélinisation', 'L’oligodendrocyte est une petite cellule, à noyau dense et à prolongements courts. Il est responsable de la myélinisation.']] },
  a_microglie: { level: 'glie', n: 'Microglie', p: 127, d: [['Phagocytes', 'Les cellules de la microglie sont très ramifiées ; elles possèdent un noyau allongé, dense, de petite taille et des prolongements fins et très ramifiés. Elles sont mobiles et leur pouvoir phagocytaire est important.']] },
  a_ependyme: { level: 'glie', n: 'Cellules épendymaires', p: 127, d: [['Cavités', 'Ces cellules bordent toutes les cavités du système nerveux central (ventricules et canal épendymaire). Dans le toit des ventricules, l’épithélium forme les plexus choroïdes, séries de replis richement vascularisés qui se projettent dans la cavité. Leurs cellules sont glandulaires, ont de longues microvillosités et un cytoplasme riche en mitochondries. Elles produisent le liquide céphalo-rachidien.']] },
};

export const MECHANISMS = [
  { id: 'influx', level: 'neurone', title: 'Le trajet de l’influx', steps: [
    { p: 107, part: 'n_pericaryon', show: 'calme', t: 'Les fonctions du système nerveux sont basées sur deux propriétés cellulaires fondamentales du neurone : l’irritabilité et la conductibilité.' },
    { p: 107, part: 'n_dendrites', show: 'dendrite', t: 'Son irritabilité est sa capacité de réagir aux variations du milieu extracellulaire en modifiant les propriétés électriques de sa membrane et en produisant un influx nerveux. L’influx est induit à l’extrémité de la dendrite ; il se déplace le long de celle-ci pour rejoindre le péricaryon.' },
    { p: 110, part: 'n_axone', show: 'axone', t: 'Il quitte le péricaryon par l’axone et se déplace vers l’extrémité synaptique de l’axone. La conduction est donc centripète dans la dendrite et centrifuge dans l’axone.' },
    { p: 107, part: 'n_boutons', show: 'axone', t: 'La conductibilité d’un neurone est sa capacité de transmettre l’influx nerveux très rapidement et d’un endroit à un autre de l’organisme.' },
    { p: 109, part: 'n_cyto', show: 'transport', t: 'Le cytosquelette permet également les transports d’organites (mitochondries, vésicules synaptiques, lysosomes) et des neurotransmetteurs entre le corps cellulaire et les neurites.' },
  ] },
  { id: 'myelinisation', level: 'myeline', variant: 'myelinise', title: 'La myélinisation', steps: [
    { p: 117, part: 'y_schwann', variant: 'amyelinique', show: 'amye', t: 'Complexe axo-schwannien non myélinisé : le neurite est entièrement logé dans une invagination de la membrane plasmique de la cellule de Schwann. La cellule de Schwann peut contenir plusieurs neurites non myélinisés.' },
    { p: 118, part: 'y_myeline', variant: 'myelinise', show: 'enroule', t: 'Cette gaine de myéline provient de l’enroulement de la membrane plasmique invaginée de la cellule de Schwann autour du neurite et de la fusion des membranes des spires accolées.' },
    { p: 118, part: 'y_incisures', variant: 'myelinise', show: 'fini', t: 'L’enroulement et les fusions membranaires expliquent la structure de la gaine et sa striation très particulière.' },
    { p: 126, part: 'y_oligo', variant: 'oligo', show: 'fini', t: 'Un seul oligodendrocyte assure la myélinisation de plusieurs neurites en émettant des prolongements en forme de voiles dont le bord s’invagine pour envelopper un axone.' },
  ] },
  { id: 'saltatoire', level: 'myeline', variant: 'myelinise', title: 'La conduction saltatoire', steps: [
    { p: 118, part: 'y_ranvier', show: 'saute', t: 'La gaine de myéline est discontinue : entre deux cellules de Schwann, le neurite est nu. Ces intervalles sont appelés les nœuds de Ranvier ; ils interviennent dans la conduction saltatoire de l’influx nerveux.' },
  ] },
  { id: 'lcr', level: 'meninges', title: 'Le liquide céphalo-rachidien', steps: [
    { p: 124, part: 'm_pie', show: 'produit', t: 'Le liquide céphalo-rachidien est produit dans les ventricules par les cellules des plexus choroïdes, des toiles choroïdiennes et les cellules épendymaires.' },
    { p: 124, part: 'm_arachnoide', show: 'circule', t: 'Le LCR s’écoule à travers les trous de la base du crâne et circule dans l’espace sous-arachnoïdien.' },
    { p: 124, part: 'm_paccioni', show: 'resorbe', t: 'Il est résorbé par les sinus veineux de la dure-mère au niveau des corpuscules de Paccioni.' },
    { p: 124, part: 'm_arachnoide', show: 'circule', t: 'Ce liquide contient quelques protéines, des sels minéraux et du glucose. Son rôle est surtout mécanique : il allège le cerveau, qui flotte littéralement dans la boîte crânienne, et le protège des traumatismes.' },
  ] },
  { id: 'bhe', level: 'glie', title: 'La barrière hémato-encéphalique', steps: [
    { p: 125, part: 'a_astrocyte', show: 'pieds', t: 'Les astrocytes interviennent dans les échanges entre les neurones et les vaisseaux. Les prolongements astrocytaires s’appliquent contre la paroi des capillaires cérébraux. Ils forment ainsi un manchon, la « membrane limitante gliale périvasculaire ».' },
    { p: 126, part: 'a_neurone', show: 'unite', t: 'Chaque astrocyte forme ainsi, avec un neurone et un capillaire, une unité angio-glio-neurale.' },
    { p: 126, part: 'a_capillaire', show: 'barriere', t: 'Cette unité est le support morphologique de la barrière hémato-encéphalique, sorte de filtre qui empêche certaines molécules circulant dans le sang d’atteindre les espaces intercellulaires du système nerveux central. Les cellules endothéliales elles-mêmes sont responsables de cette perméabilité sélective.' },
  ] },
  { id: 'pacini', level: 'terminaisons', variant: 'pacini', title: 'Du stimulus à l’influx', steps: [
    { p: 119, part: 'e_dendrite', variant: 'libre', show: 'stimule', t: 'La terminaison sensitive est un récepteur sensoriel qui convertit les stimuli provenant du milieu intérieur ou extérieur en influx nerveux, qui sont transmis aux péricaryons.' },
    { p: 119, part: 'e_meissner', variant: 'meissner', show: 'stimule', t: 'Le corpuscule de Meissner est situé sous l’épithélium épidermique et est impliqué dans la sensibilité tactile fine.' },
    { p: 119, part: 'e_pacini', variant: 'pacini', show: 'stimule', t: 'Le corpuscule de Vater-Pacini est un récepteur de la pression profonde, notamment dans le derme.' },
  ] },
];

export const INTRO = [
  'Le système nerveux est l’ensemble des structures qui coordonnent les fonctions d’un individu et permettent ses relations avec le milieu extérieur. Il est composé de deux types de cellules : les cellules nerveuses spécialisées ou neurones, et les cellules de soutien, ou cellules gliales. Ces deux types de cellules sont associés à un tissu conjonctif richement vascularisé, et l’ensemble constitue le tissu nerveux.',
  'Morphologiquement, le système nerveux périphérique est formé par les nerfs, les ganglions nerveux et les terminaisons nerveuses, et le système nerveux central par le cerveau, le cervelet et la moelle épinière.',
];
