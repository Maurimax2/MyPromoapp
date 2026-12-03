// Les tissus musculaires, PCEM1 — every word is the polycopié's: «Les tissus
// fondamentaux du corps», chapter «Les tissus musculaires» (Histologie
// générale, Faculté de médecine de Nouakchott). Sentences are copied, not
// rewritten; only spelling slips are mended («myofilements», «orthosympatiques»).
// `p` is the page of the PDF. The course has no paragraph on how the
// striated sarcomere shortens; the scene shows it while the course's own
// sentences on the triad are read, and says nothing of its own.

export const SOURCE = 'Les tissus fondamentaux du corps — Les tissus musculaires, PCEM1';

export const LEVELS = [
  { id: 'muscle', title: 'Le muscle strié squelettique', zoom: '×10' },
  { id: 'fibre', title: 'La cellule musculaire striée', zoom: '×1000' },
  { id: 'sarcomere', title: 'Le sarcomère', zoom: '×50 000' },
  { id: 'plaque', title: 'La plaque motrice', zoom: '×5000' },
  { id: 'fuseau', title: 'Le fuseau neuromusculaire', zoom: '×100' },
  { id: 'lisse', title: 'Le muscle lisse', zoom: '×1000' },
  { id: 'cardiaque', title: 'Le muscle cardiaque', zoom: '×400' },
];

const STRIE = ['Strié squelettique', 'Le tissu musculaire strié squelettique : associé souvent au squelette, composé de myocytes appelés les rhabdomyocytes. Sa contraction est volontaire.'];
const COMMUNS = ['Caractéristiques communes', 'Elles sont spécialisées dans la production d’un travail mécanique, la contraction musculaire. Leur cytoplasme contient un matériel protéique filamentaire contractile, les myofilaments d’actine et de myosine. Elles contiennent une concentration plus ou moins élevée de myoglobine, pigment respiratoire fixant de l’oxygène. Elles sont revêtues par une membrane basale.'];

export const PARTS = {
  // ---------------- le muscle ----------------
  u_epimysium: { level: 'muscle', n: 'Épimysium', p: 89, d: [
    ['Enveloppes', 'Un muscle squelettique est constitué par des cellules musculaires striées juxtaposées, groupées en faisceaux et assemblées par du tissu conjonctif qui se répartit à plusieurs niveaux : l’endomysium entoure chaque myocyte, le périmysium entoure chaque faisceau musculaire et l’épimysium revêt le muscle dans son entier.'],
    STRIE,
  ] },
  u_perimysium: { level: 'muscle', n: 'Périmysium', p: 89, d: [['Faisceau', 'Le périmysium entoure chaque faisceau musculaire.']] },
  u_faisceau: { level: 'muscle', n: 'Faisceau musculaire', p: 89, dive: 'fibre', d: [['Juxtaposées', 'Des cellules musculaires striées juxtaposées groupées en faisceaux.']] },
  u_endomysium: { level: 'muscle', n: 'Endomysium', p: 89, d: [['Myocyte', 'L’endomysium entoure chaque myocyte.']] },
  u_fibre: { level: 'muscle', n: 'Cellule musculaire', p: 87, dive: 'fibre', d: [
    ['Myocytes', 'Le tissu musculaire est un ensemble de cellules musculaires spécialisées appelées myocytes ou fibres musculaires. Ces cellules musculaires sont regroupées au sein de structures organisées, les muscles.'],
    COMMUNS,
  ] },
  u_vaisseaux: { level: 'muscle', n: 'Vaisseaux', p: 89, d: [['Dans le conjonctif', 'Les cellules sont assemblées par du tissu conjonctif qui se répartit à plusieurs niveaux.']] },

  // ---------------- la cellule striée ----------------
  f_cellule: { level: 'fibre', n: 'Cellule musculaire striée', p: 88, d: [
    ['Un long cylindre', 'La cellule musculaire striée squelettique a la forme d’un cylindre allongé, dont le diamètre est d’environ 10 à 100 micromètres et dont la longueur est variable de quelques millimètres à quelques centimètres.'],
    ['Striations', 'Son cytoplasme contient de très nombreuses myofibrilles parallèles, responsables de l’aspect strié longitudinal observé en microscopie optique. Les myofibrilles sont formées par l’association stéréotypée de myofilaments fins d’actine et de myofilaments épais de myosine sous forme de sarcomères, d’où l’aspect de la striation transversale.'],
  ] },
  f_noyaux: { level: 'fibre', n: 'Noyaux périphériques', p: 88, d: [['Plusieurs centaines', 'Elle possède plusieurs centaines de noyaux ovoïdes situés en périphérie de la cellule, contre sa membrane plasmique.']] },
  f_sarcolemme: { level: 'fibre', n: 'Sarcolemme', p: 88, d: [['Sarcolemme', 'Sa membrane plasmique est associée à une membrane basale et l’ensemble définit le sarcolemme.'], ['Dystrophine', 'Les myofibrilles périphériques adhèrent à la membrane plasmique par l’intermédiaire de la dystrophine, dont le déficit congénital est responsable d’une myopathie : la myopathie de Duchenne.']] },
  f_myofibrilles: { level: 'fibre', n: 'Myofibrilles', p: 89, dive: 'sarcomere', d: [['Quasi-totalité', 'En microscopie électronique, le cytoplasme (ou sarcoplasme) est caractérisé par les myofibrilles qui occupent sa quasi-totalité, ainsi que par la présence de nombreuses mitochondries entre les myofibrilles et d’un réticulum sarcoplasmique lisse organisé de façon spécifique.']] },
  f_mito: { level: 'fibre', n: 'Mitochondries', p: 92, d: [['Organites', 'Le cytoplasme contient essentiellement de nombreuses mitochondries alignées entre les myofibrilles, des citernes de REL, des saccules golgiens, des gouttelettes lipidiques, du glycogène et de la myoglobine ; celle-ci est un pigment qui fixe l’oxygène comme l’hémoglobine dans le globule rouge.']] },
  f_triades: { level: 'fibre', n: 'Tubules T et triades', p: 91, dive: 'sarcomere', d: [['Triades', 'Au niveau de chaque jonction bande A - bande I, la membrane plasmique forme des invaginations en forme de tubules qui pénètrent dans la cellule en contournant les myofibrilles et en formant un réseau tubulaire intracellulaire. Chaque tubule T est délimité de part et d’autre par une citerne du réticulum endoplasmique lisse, formant ainsi des triades.']] },
  f_satellite: { level: 'fibre', n: 'Cellule satellite', p: 89, d: [['Régénération', 'Entre la membrane plasmique et la membrane basale on trouve les cellules satellites, qui sont capables, en cas de lésion musculaire, d’être activées et de contribuer à la réparation des myocytes lésés ou à la formation de nouveaux myocytes (régénération musculaire).']] },
  f_plaque: { level: 'fibre', n: 'Plaque motrice', p: 92, dive: 'plaque', d: [['Innervation unique', 'Dans un muscle squelettique normal, chaque cellule musculaire possède une innervation unique. La cellule musculaire reçoit une fibre nerveuse terminale au niveau d’une région particulière, la plaque motrice.']] },

  // ---------------- le sarcomère ----------------
  s_z: { level: 'sarcomere', n: 'Strie Z', p: 90, d: [['Strie Z', 'La partie centrale des bandes I est marquée par la strie Z. Chaque sarcomère est délimité par deux stries Z.'], ['Sarcomère', 'Le sarcomère définit l’unité morphologique et structurale de la fibre musculaire striée squelettique.']] },
  s_actine: { level: 'sarcomere', n: 'Myofilaments fins d’actine', p: 88, d: [['Actine', 'Les myofibrilles sont formées par l’association stéréotypée de myofilaments fins d’actine et de myofilaments épais de myosine sous forme de sarcomères.'], ['Ancrage', 'Les myofilaments d’actine des myocytes sont ancrés à la laminine de la membrane basale par des protéines transmembranaires telles que la dystrophine.']] },
  s_myosine: { level: 'sarcomere', n: 'Myofilaments épais de myosine', p: 90, d: [['Bande A', 'Sur toute la longueur de la bande A, les filaments épais de myosine sont disposés parallèlement les uns aux autres.']] },
  s_m: { level: 'sarcomere', n: 'Ligne M', p: 90, d: [['Ponts', 'Au milieu de la bande A, les myofilaments de myosine sont reliés par des ponts protéiques transversaux correspondant à la ligne M.'], ['Strie H', 'Au milieu du disque A est la strie H (claire), centrée par la ligne M.']] },
  s_titine: { level: 'sarcomere', n: 'Titine, nébuline, desmine', p: 91, d: [['Charpente', 'La cellule musculaire striée possède également des protéines non contractiles qui forment une charpente qui maintient l’agencement des myofilaments dans les sarcomères tout en lui permettant une certaine élasticité. Parmi ces protéines il y a la titine, la nébuline et la desmine.']] },
  s_tubuleT: { level: 'sarcomere', n: 'Tubule T', p: 91, d: [['Jonction A-I', 'Au niveau de chaque jonction bande A - bande I, la membrane plasmique forme des invaginations en forme de tubules qui pénètrent dans la cellule.']] },
  s_citernes: { level: 'sarcomere', n: 'Citernes du réticulum', p: 91, d: [['Triade', 'Chaque tubule T est délimité de part et d’autre par une citerne du réticulum endoplasmique lisse, formant ainsi des triades.']] },

  // ---------------- la plaque motrice ----------------
  m_bouton: { level: 'plaque', n: 'Bouton axonal présynaptique', p: 92, d: [['Contenu', 'Le bouton axonal présynaptique renferme des mitochondries, des microtubules et des vésicules synaptiques remplies d’acétylcholine.'], ['Unité motrice', 'Chaque neurone innerve plusieurs cellules musculaires et une unité motrice est l’ensemble d’un motoneurone alpha et des cellules musculaires qu’il innerve.']] },
  m_vesicules: { level: 'plaque', n: 'Vésicules d’acétylcholine', p: 92, d: [['Acétylcholine', 'Des vésicules synaptiques remplies d’acétylcholine.']] },
  m_fente: { level: 'plaque', n: 'Fente synaptique', p: 92, d: [['Séparés', 'La terminaison nerveuse et le sarcolemme restent séparés par une fente synaptique.']] },
  m_replis: { level: 'plaque', n: 'Invaginations du sarcolemme', p: 93, d: [['Replis', 'La membrane plasmique de la cellule musculaire est déprimée à ce niveau en de multiples invaginations très riches en mitochondries et en acétylcholinestérase.']] },
  m_recepteurs: { level: 'plaque', n: 'Récepteurs', p: 93, d: [['Récepteur', 'L’acétylcholine se lie à un récepteur spécifique situé dans la membrane plasmique de la cellule musculaire.']] },
  m_cellule: { level: 'plaque', n: 'Cellule musculaire', p: 92, d: [['Jonction', 'La plaque motrice correspond à la zone du sarcolemme où s’effectue la jonction neuro-musculaire.']] },

  // ---------------- le fuseau ----------------
  z_capsule: { level: 'fuseau', n: 'Capsule du fuseau', p: 94, d: [['Récepteur', 'Les fuseaux neuro-musculaires sont des récepteurs sensoriels encapsulés, répondant au degré de tension et à la vitesse d’étirement du muscle. Ils sont disposés en profondeur du muscle strié, en parallèle avec les cellules musculaires striées extrafusales.']] },
  z_intrafusales: { level: 'fuseau', n: 'Fibres intrafusales', p: 94, d: [['Sacs et chaînes', 'Les fibres intrafusales ont leurs noyaux regroupés au centre de la cellule en formant des sacs nucléaires ou des chaînes nucléaires ; les myofibrilles sont rejetées en périphérie.']] },
  z_extrafusales: { level: 'fuseau', n: 'Cellules extrafusales', p: 94, d: [['En parallèle', 'Les fuseaux sont disposés en parallèle avec les cellules musculaires striées extrafusales.']] },
  z_sensitives: { level: 'fuseau', n: 'Fibres sensitives Ia et IIa', p: 94, d: [['Sensitives', 'Les fibres nerveuses sont motrices (fibres gamma) et sensitives de type Ia (conduction rapide) ou IIa (conduction lente), qui s’articulent avec les motoneurones.']] },
  z_gamma: { level: 'fuseau', n: 'Fibre motrice gamma', p: 94, d: [['Gamma', 'Les fibres nerveuses du fuseau sont motrices (fibres gamma) et sensitives.']] },
  z_golgi: { level: 'fuseau', n: 'Organe neuro-tendineux de Golgi', p: 94, d: [['Tendon', 'D’autres fibres nerveuses se terminent dans les zones d’insertion des tendons et forment les organes neuro-tendineux de Golgi, responsables de la sensibilité tendineuse.']] },
  z_libres: { level: 'fuseau', n: 'Terminaisons libres', p: 93, d: [['Libres', 'Des fibres nerveuses se terminant librement au voisinage des fibres musculaires.']] },

  // ---------------- le muscle lisse ----------------
  l_cellule: { level: 'lisse', n: 'Léiomyocyte', p: 94, d: [
    ['Fusiforme', 'La cellule musculaire lisse est fusiforme avec des extrémités effilées. Elles s’organisent en faisceaux musculaires enveloppés dans un tissu conjonctif associé à quelques fibres de réticuline.'],
    ['Vie végétative', 'Les cellules musculaires lisses ou léiomyocytes jouent un rôle majeur dans la vie végétative. Elles se caractérisent par le fait qu’elles sont le siège de contractions lentes et spontanées sous le contrôle de nombreux stimuli (nerveux, hormonaux).'],
    ['Où', 'Elles sont groupées en faisceaux pour former les tuniques musculaires des organes creux (système digestif, voies urinaires, système respiratoire, système génital) et les parois des vaisseaux sanguins.'],
    ['Variétés', 'Selon la localisation du muscle lisse, on distingue plusieurs variétés de fibres musculaires lisses : myocytes viscéraux, myocytes des parois vasculaires, cellules myoépithéliales, cellules myoépithélioïdes, myofibroblastes.'],
  ] },
  l_noyau: { level: 'lisse', n: 'Noyau central', p: 94, d: [['Unique', 'Elle comporte un noyau unique, central et allongé, et un cytoplasme riche en mitochondries à proximité du noyau et des myofilaments contractiles.'], ['Tire-bouchon', 'En phase de contraction maximale, le noyau est souvent replié sur lui-même, « en tire-bouchon ».']] },
  l_corps: { level: 'lisse', n: 'Corps denses', p: 95, d: [['Ancrage', 'Les myofilaments d’actine et de myosine s’attachent à des zones denses (les corps denses), qui sont soit dispersées dans le cytoplasme soit accolées à la face interne de la membrane plasmique.'], ['Sans sarcomère', 'Les protéines contractiles, actine et myosine, ne sont pas organisées en sarcomères.']] },
  l_filaments: { level: 'lisse', n: 'Myofilaments', p: 95, d: [['Faisceaux irréguliers', 'En microscopie électronique, les filaments fins d’actine et de myosine se groupent en faisceaux irréguliers orientés selon le grand axe de la cellule. Les myofilaments épais sont beaucoup moins nombreux que dans la cellule striée.'], ['Sans troponine', 'Comme dans le muscle strié, les filaments d’actine sont associés à des molécules de tropomyosine ; en revanche, ils sont dépourvus de troponine. La calponine se lie à l’actine F dont elle modifie la conformation et inhibe l’activité ATPasique de la myosine.']] },
  l_nexus: { level: 'lisse', n: 'Nexus', p: 95, d: [['Jonctions communicantes', 'Les cellules musculaires lisses communiquent entre elles par des jonctions communicantes (nexus), qui permettent notamment la diffusion de l’excitation entre les cellules.']] },
  l_basale: { level: 'lisse', n: 'Membrane basale', p: 95, d: [['Doublée', 'La membrane plasmique est doublée d’une membrane basale.'], ['Réticulum', 'Le sarcolemme est le siège de nombreuses invaginations, qui seraient l’équivalent des triades. Le réticulum sarcoplasmique est peu développé ; il intervient dans les mouvements intracellulaires du Ca++.']] },

  // ---------------- le muscle cardiaque ----------------
  c_cellule: { level: 'cardiaque', n: 'Cardiomyocyte', p: 97, d: [
    ['Ramifiée', 'La cellule myocardique est une cellule musculaire striée, beaucoup moins allongée que les cellules squelettiques. Sa forme est cylindrique et ses extrémités présentent des bifurcations, grâce auxquelles elles entrent en connexion avec les cellules myocardiques adjacentes pour former un réseau tridimensionnel associé à un tissu conjonctif très vascularisé.'],
    ['Striation', 'Les cellules myocardiques présentent une striation identique à celle du muscle strié, liée à la présence de myofilaments d’actine et de myosine organisés en sarcomères. Entre les myofibrilles se trouvent de nombreuses mitochondries de petite taille.'],
    ['Automatique', 'Le tissu musculaire strié cardiaque est composé de cardiomyocytes spécifiques du myocarde. Ses cellules se contractent rythmiquement de façon spontanée et automatique.'],
  ] },
  c_noyau: { level: 'cardiaque', n: 'Noyaux centraux', p: 97, d: [['Un ou deux', 'Elle possède un ou deux noyaux centraux et est entourée d’un sarcolemme.']] },
  c_disques: { level: 'cardiaque', n: 'Traits scalariformes', p: 98, d: [
    ['Disques intercalaires', 'Il existe des densifications transversales : les traits scalariformes ou disques intercalaires, qui correspondent aux systèmes de jonction liant les extrémités des cellules entre elles.'],
    ['En ME', 'Faits de la succession alternée de segments transversaux et de segments longitudinaux, ils apparaissent en ME comme des marches d’escalier. Ils sont formés par des desmosomes, des zonula adhaerens et des jonctions communicantes.'],
  ] },
  c_diades: { level: 'cardiaque', n: 'Tubules T et diades', p: 99, d: [['Diades', 'En regard des stries Z, le sarcolemme s’invagine pour donner naissance à des tubules T beaucoup plus larges que dans la cellule striée. Ils s’associent aux tubules du réticulum sarcoplasmique, qui ne possèdent pas de citernes terminales. Il se forme ainsi des diades.']] },
  c_conjonctif: { level: 'cardiaque', n: 'Tissu conjonctif et capillaires', p: 98, d: [['Travées', 'Elles s’associent les unes aux autres pour former un réseau de travées anastomosées séparées les unes des autres par du tissu conjonctif.'], ['Énergie', 'L’activité contractile permanente nécessite un besoin énorme d’énergie et donc une vascularisation importante. Celle-ci est apportée par les artères coronaires droite et gauche.']] },
  c_nodal: { level: 'cardiaque', n: 'Cellule du tissu nodal', p: 99, d: [['Pacemaker', 'Le tissu nodal est formé de cardiomyocytes modifiés qui génèrent des potentiels d’action et les conduisent aux différentes parties du myocarde. Les cellules sont minces et contiennent un à deux noyaux centraux entourés d’une zone cytoplasmique claire riche en mitochondries et en glycogène. La masse contractile est peu développée.']] },
};

export const MECHANISMS = [
  { id: 'triade', level: 'sarcomere', title: 'De la triade à la contraction', slider: { name: 'contraction', from: 'Relâché', to: 'Contracté' }, steps: [
    { p: 90, part: 's_z', show: 'repos', t: 'Au niveau de la myofibrille, la striation apparaît comme une alternance de bandes sombres A (anisotropes) et de bandes claires I (isotropes). La partie centrale des bandes I est marquée par la strie Z. Au milieu du disque A est la strie H (claire), centrée par la ligne M. Chaque sarcomère est délimité par deux stries Z.' },
    { p: 91, part: 's_tubuleT', show: 'depol', t: 'Les tubules T servent à rapprocher au maximum la dépolarisation de la membrane plasmique des citernes du réticulum endoplasmique, au cours de l’excitation nerveuse,' },
    { p: 91, part: 's_citernes', show: 'calcium', t: 'favorisant ainsi la libération rapide du calcium et la contraction musculaire.' },
  ] },
  { id: 'jonction', level: 'plaque', title: 'La jonction neuromusculaire', steps: [
    { p: 92, part: 'm_bouton', show: 'repos', t: 'La cellule musculaire reçoit une fibre nerveuse terminale au niveau d’une région particulière, la plaque motrice. Le bouton axonal présynaptique renferme des mitochondries, des microtubules et des vésicules synaptiques remplies d’acétylcholine.' },
    { p: 93, part: 'm_vesicules', show: 'exocytose', t: 'En cas de dépolarisation axonale, il existe une exocytose brutale et massive de l’acétylcholine dans la fente synaptique.' },
    { p: 93, part: 'm_recepteurs', show: 'liaison', t: 'L’acétylcholine se lie à un récepteur spécifique situé dans la membrane plasmique de la cellule musculaire. La liaison de l’acétylcholine à son récepteur entraîne la dépolarisation de la membrane plasmique de la cellule musculaire et sa contraction.' },
    { p: 93, part: 'm_replis', show: 'hydrolyse', t: 'L’inactivation de l’acétylcholine de la fente synaptique se produit par diffusion passive hors de la fente et par l’hydrolyse par l’acétylcholinestérase, enzyme synthétisée par la cellule musculaire et excrétée dans la fente synaptique.' },
  ] },
  { id: 'etirement', level: 'fuseau', title: 'Le fuseau et l’étirement', steps: [
    { p: 94, part: 'z_capsule', show: 'etire', t: 'Les fuseaux neuro-musculaires sont des récepteurs sensoriels encapsulés, répondant au degré de tension et à la vitesse d’étirement du muscle.' },
    { p: 94, part: 'z_sensitives', show: 'influx', t: 'Les fibres nerveuses sont motrices (fibres gamma) et sensitives de type Ia (conduction rapide) ou IIa (conduction lente), qui s’articulent avec les motoneurones.' },
    { p: 94, part: 'z_golgi', show: 'golgi', t: 'D’autres fibres nerveuses se terminent dans les zones d’insertion des tendons et forment les organes neuro-tendineux de Golgi, responsables de la sensibilité tendineuse.' },
  ] },
  { id: 'lisse', level: 'lisse', title: 'La contraction du muscle lisse', slider: { name: 'contraction', from: 'Relâchée', to: 'Contractée' }, steps: [
    { p: 96, part: 'l_filaments', show: 'repos', t: 'Les phénomènes moléculaires de la contraction de la cellule musculaire lisse sont différents de ceux de la cellule musculaire striée ou cardiaque. Le rôle du calcium y est également essentiel, mais l’absence de troponine modifie les modalités de la liaison de l’actine à la myosine.' },
    { p: 96, part: 'l_filaments', show: 'polymerise', t: 'Au moment de l’excitation musculaire, les molécules de myosine dispersées dans le sarcoplasme se polymérisent.' },
    { p: 96, part: 'l_cellule', show: 'contracte', t: 'Les protéines contractiles sont disposées en un réseau à l’intérieur de la cellule et la contraction produit un raccourcissement de la cellule, qui prend une forme globulaire.' },
    { p: 96, part: 'l_noyau', show: 'contracte', t: 'En phase de contraction maximale, le noyau est souvent replié sur lui-même, « en tire-bouchon ».' },
    { p: 95, part: 'l_nexus', show: 'onde', t: 'Les cellules musculaires lisses communiquent entre elles par des jonctions communicantes (nexus), qui permettent notamment la diffusion de l’excitation entre les cellules.' },
  ] },
  { id: 'coeur', level: 'cardiaque', title: 'Le battement', steps: [
    { p: 100, part: 'c_nodal', show: 'nodal', t: 'La contraction du muscle cardiaque est automatique grâce au fonctionnement du tissu nodal ; elle est cependant contrôlée par le système nerveux végétatif et par la concentration en ions Ca++.' },
    { p: 100, part: 'c_disques', show: 'onde', t: 'La propagation de l’onde de contraction dans l’ensemble du myocarde est assurée par les jonctions de type nexus des traits scalariformes.' },
    { p: 100, part: 'c_cellule', show: 'onde', t: 'Les fibres parasympathiques ralentissent le battement cardiaque. Les fibres orthosympathiques l’accélèrent. Elles agissent indirectement sur le myocarde en modifiant le rythme du pacemaker.' },
  ] },
];

export const INTRO = [
  'Le tissu musculaire est un ensemble de cellules musculaires spécialisées appelées myocytes ou fibres musculaires. On distingue trois types différents de cellules musculaires : striées squelettiques, striées cardiaques et lisses.',
  'Le tissu musculaire lisse, formé de léiomyocytes et localisé dans la paroi des viscères et des vaisseaux : sa contraction, sous la dépendance du système nerveux végétatif, est involontaire. Le tissu musculaire strié cardiaque se contracte rythmiquement de façon spontanée et automatique, sous la commande du tissu nodal.',
];
