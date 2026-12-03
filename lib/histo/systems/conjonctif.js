// Les tissus conjonctifs, PCEM1 — every word is the polycopié's: «Les tissus
// fondamentaux du corps», chapter «Histologie des tissus conjonctifs»
// (Histologie générale, Faculté de médecine de Nouakchott). Sentences are
// copied, not rewritten; only spelling slips are mended («protéoglycans»
// stays, «fushine» → «fuchsine»). `p` is the page of the PDF.

export const SOURCE = 'Les tissus fondamentaux du corps — Les tissus conjonctifs, PCEM1';

export const LEVELS = [
  { id: 'lache', title: 'Le tissu conjonctif lâche', zoom: '×400' },
  { id: 'mec', title: 'La matrice extracellulaire', zoom: '×50 000', variants: [
    { id: 'collagene', title: 'Collagène' },
    { id: 'elastique', title: 'Fibre élastique' },
    { id: 'pg', title: 'Protéoglycans' },
    { id: 'fn', title: 'Fibronectine' },
  ] },
  { id: 'varietes', title: 'Les variétés de tissu conjonctif', zoom: '×100', variants: [
    { id: 'mesenchyme', title: 'Mésenchymateux' },
    { id: 'muqueux', title: 'Muqueux' },
    { id: 'irregulier', title: 'Dense irrégulier' },
    { id: 'fasciculaire', title: 'Tendon' },
    { id: 'lamellaire', title: 'Cornée' },
    { id: 'elastique', title: 'Élastique' },
  ] },
  { id: 'specialises', title: 'Réticulé et adipeux', zoom: '×400', variants: [
    { id: 'reticule', title: 'Réticulé' },
    { id: 'blanche', title: 'Graisse blanche' },
    { id: 'brune', title: 'Graisse brune' },
  ] },
  { id: 'cartilage', title: 'Le tissu cartilagineux', zoom: '×400', variants: [
    { id: 'hyalin', title: 'Hyalin' },
    { id: 'elastique', title: 'Élastique' },
    { id: 'fibreux', title: 'Fibreux' },
  ] },
];

const DEF = ['Définition', 'Le tissu conjonctif (TC) est un tissu formé par des cellules indépendantes non jointives dispersées dans une matrice extra-cellulaire (MEC) qui se compose de fibres (collagène et élastiques) et d’une substance fondamentale.'];
const MOBILES = ['Cellules mobiles', 'Les cellules mobiles sont des cellules de défense d’origine sanguine représentées par des lymphocytes, des plasmocytes, des polynucléaires neutrophiles et éosinophiles, des mastocytes et des macrophages ou histiocytes.'];
const CHONDRO = ['Chondrocytes', 'Les cellules cartilagineuses ou chondrocytes, issus des chondroblastes d’origine mésenchymateuse, sécrètent la matrice qui les entoure et seront enfermés dans leurs lacunes. Dans ces petites logettes ou chondroplastes, séparées par la matrice cartilagineuse, les chondrocytes les emplissent complètement à l’état vivant.'];

export const PARTS = {
  // ---------------- le tissu conjonctif lâche ----------------
  l_sf: { level: 'lache', n: 'Substance fondamentale', p: 43, d: [
    DEF,
    ['Un gel', 'La substance fondamentale occupe les espaces entre fibres et cellules et est responsable de leur cohésion. C’est un gel très hydraté, homogène, amorphe et peu colorable.'],
    ['Constituants', 'Elle est constituée d’eau, de petites molécules dissoutes (sels minéraux, sucres et polypeptides) et de macro-molécules représentées par des protéoglycans et des protéines fibreuses d’adhésion (fibronectine, laminine…).'],
    ['Tissu lâche', 'Le tissu conjonctif lâche est un TC où prédominent les cellules. Il s’agit essentiellement de cellules mobiles. Les cellules fibroblastiques sont minoritaires. Les fibres de collagène et les fibres élastiques sont peu nombreuses. La substance fondamentale est relativement peu abondante.'],
    ['Où', 'On le trouve en particulier sous les épithéliums où il forme le chorion, au niveau de l’hypoderme et dans les séreuses. C’est un tissu de remplissage ; il assure un rôle de soutien, de défense et surtout de multiples fonctions métaboliques : il constitue une réserve d’eau, sert de couche de glissement et joue un rôle de régénération.'],
  ] },
  l_fibroblaste: { level: 'lache', n: 'Fibroblaste', p: 37, d: [
    ['Principale cellule', 'Les fibroblastes sont les cellules différenciées principales et les plus abondantes du TC non spécialisé. Ils proviennent des cellules mésenchymateuses dont ils diffèrent par une taille plus grande.'],
    ['Synthèse', 'Ce sont les fibroblastes qui synthétisent les fibres, collagène et élastique, et la substance fondamentale de la matrice extra-cellulaire du TC.'],
    ['Dégradation', 'Les fibroblastes produisent aussi une puissante enzyme, la collagénase, qui catalyse la fragmentation des fibres collagènes, et une protéase qui scinde les protéines de la substance fondamentale. Ils endocytent les fragments de collagène, qui sont alors hydrolysés dans des phagosomes ou lysosomes secondaires.'],
  ] },
  l_fibrocyte: { level: 'lache', n: 'Fibrocyte', p: 37, d: [
    ['Au repos', 'Le fibrocyte est la cellule fibroblastique peu active ou au repos. Elle est petite, fusiforme et à noyau ovalaire dense. Son cytoplasme est peu abondant et faiblement basophile voire acidophile. L’appareil de Golgi est peu développé, le RER est peu abondant et la chromatine nucléaire est dense.'],
    ['Selon l’activité', 'Les caractères morphologiques de la cellule fibroblastique varient selon son degré d’activité : les cellules au repos appelées fibrocytes et les cellules en activité ou fibroblastes.'],
  ] },
  l_mesenchyme: { level: 'lache', n: 'Cellule mésenchymateuse', p: 36, d: [
    ['Peu différenciée', 'Les cellules mésenchymateuses sont des cellules très peu différenciées qui forment le mésenchyme embryonnaire. Elles sont capables de se différencier en plusieurs types cellulaires, en particulier en fibroblastes.'],
    ['MO', 'Elles sont petites, allongées ou étoilées et munies de très longs prolongements cytoplasmiques. Leur noyau est ovoïde, central et pâle. Leur cytoplasme est peu abondant.'],
    ['Chez l’adulte', 'Dans les organes adultes, certaines cellules mésenchymateuses persistent en conservant leurs potentialités embryonnaires. Elles sont peu nombreuses, groupées le long des capillaires, servant à la réparation et la régénération du TC. Certaines sont accolées aux cellules endothéliales et sont appelées péricytes.'],
  ] },
  l_mastocyte: { level: 'lache', n: 'Mastocyte', p: 38, d: [
    ['Granulations', 'Les mastocytes sont des cellules ovalaires ou arrondies possédant dans leur cytoplasme de nombreuses granulations basophiles. Le noyau est sphérique, de petite taille, central, et est souvent masqué par les granulations cytoplasmiques.'],
    ['Fonction', 'La principale fonction du mastocyte est le stockage des médiateurs chimiques de la réponse inflammatoire. La libération de ces médiateurs par dégranulation provoque une réaction allergique ou d’hypersensibilité immédiate, la plus dramatique étant le choc anaphylactique.'],
    ['Où', 'Les mastocytes se trouvent habituellement à proximité des petits vaisseaux sanguins. Ils sont particulièrement abondants dans le derme et les muqueuses des tractus respiratoire et digestif.'],
  ] },
  l_macrophage: { level: 'lache', n: 'Macrophage', p: 39, d: [
    ['Phagocytose', 'Le macrophage ou histiocyte est une assez grande cellule caractérisée par sa propriété de phagocytose. On retient surtout l’aspect festonné très irrégulier de la membrane plasmique pourvue de profondes invaginations et de pseudopodes, reflet de sa mobilité.'],
    ['Lysosomes', 'Le macrophage a un noyau central ou légèrement excentré et un cytoplasme riche en organites et en cytosquelette. Il renferme en outre un appareil vacuolaire développé, en particulier des lysosomes et des phagolysosomes.'],
    ['Origine', 'Le macrophage dérive d’un précurseur médullaire qui passe par le sang : le monocyte. Ce monocyte migre ensuite dans le TC où il se transforme en histiocyte qui, activé, devient macrophage. Les macrophages peuvent se diviser dans le TC.'],
  ] },
  l_lymphocyte: { level: 'lache', n: 'Lymphocyte', p: 38, d: [MOBILES] },
  l_plasmocyte: { level: 'lache', n: 'Plasmocyte', p: 38, d: [MOBILES] },
  l_polynucleaire: { level: 'lache', n: 'Polynucléaire', p: 38, d: [MOBILES] },
  l_collagene: { level: 'lache', n: 'Fibres de collagène', p: 40, dive: 'mec', variant: 'collagene', d: [
    ['Collagène', 'Le collagène est la protéine la plus abondante dans l’organisme humain, constituant le 1/4 du poids corporel.'],
    ['Résistantes', 'Les fibres de collagène, longs polymères de collagène, sont peu extensibles et très résistantes à l’étirement grâce à une richesse particulière en hydroxyproline. Cependant, elles ne résistent pas à la chaleur ni aux acides.'],
    ['Type I', 'Les fibres de collagène I sont assemblées en faisceaux de 0,5 à 20 microns de diamètre, plus ou moins ondulés, plus ou moins longues et diversement orientées dans l’espace.'],
  ] },
  l_elastique: { level: 'lache', n: 'Fibres élastiques', p: 42, dive: 'mec', variant: 'elastique', d: [
    ['Extensibles', 'Les fibres élastiques, dont le principal composant est l’élastine, doivent leur nom à leur propriété d’extensibilité. Elles peuvent se laisser distendre pour ensuite revenir spontanément à leur longueur initiale.'],
    ['Aspect', 'Les fibres élastiques se présentent sous forme de filaments de 0,2 à 1 micron de diamètre, ramifiés, ondulés et non striés. Elles s’organisent souvent en fins réseaux anastomotiques.'],
  ] },
  l_capillaire: { level: 'lache', n: 'Capillaire', p: 34, d: [
    ['Vascularisés', 'Il se développe à partir du mésenchyme ou mésoderme. Contrairement aux épithéliums, les TC sont vascularisés.'],
  ] },
  l_pericyte: { level: 'lache', n: 'Péricyte', p: 37, d: [
    ['Péricyte', 'Certaines cellules mésenchymateuses sont accolées aux cellules endothéliales et sont appelées péricytes.'],
  ] },

  // ---------------- la matrice extracellulaire ----------------
  m_fibre: { level: 'mec', n: 'Fibre de collagène', p: 41, only: ['collagene'], d: [
    ['Fibre', 'En MO, le diamètre des fibres varie entre 0,5 et 20 microns. Chaque fibre est constituée de petites unités : les fibrilles.'],
  ] },
  m_fibrille: { level: 'mec', n: 'Fibrille', p: 41, only: ['collagene'], d: [
    ['Fibrille', 'Chaque fibrille est composée de molécules appelées protofibrilles ou tropocollagène.'],
  ] },
  m_tropo: { level: 'mec', n: 'Tropocollagène', p: 41, only: ['collagene'], d: [
    ['Molécule', 'Chaque molécule est elle-même formée de 3 chaînes peptidiques appelées chaînes alpha.'],
  ] },
  m_alpha: { level: 'mec', n: 'Chaînes alpha', p: 41, only: ['collagene'], d: [
    ['Deux acides aminés', 'Les collagènes constituent une super-famille de plus de 20 protéines. Elles conservent des caractères communs comme la présence de 2 acides aminés particuliers : l’hydroxyproline et l’hydroxylysine. L’hydroxyproline forme des ponts favorisant la stabilité des fibrilles de collagène.'],
    ['Scorbut', 'Le déficit en vitamine C, cofacteur essentiel dans la formation de l’hydroxyproline, provoque le scorbut, maladie dégénérative du tissu conjonctif.'],
  ] },
  m_elastine: { level: 'mec', n: 'Élastine', p: 43, only: ['elastique'], d: [
    ['Élastine', 'L’élastine, protéine particulière, contenant des acides aminés hydrophobes, non polaires, non colorés, formant une masse amorphe.'],
  ] },
  m_microfibrilles: { level: 'mec', n: 'Microfibrilles', p: 43, only: ['elastique'], d: [
    ['Glycoprotéines', 'Les glycoprotéines microfibrillaires de 10 nm, riches en groupements hydrophiles et enveloppant l’élastine.'],
  ] },
  m_hyaluronique: { level: 'mec', n: 'Acide hyaluronique', p: 45, only: ['pg'], d: [
    ['L’axe', 'Les protéoglycans se fixent à intervalles réguliers, par l’intermédiaire de petites protéines, sur une longue molécule filamenteuse d’acide hyaluronique, qui est un GAG composé de plusieurs milliers d’unités disaccharidiques répétitives.'],
  ] },
  m_proteoglycan: { level: 'mec', n: 'Protéoglycan', p: 44, only: ['pg'], d: [
    ['Structure', 'Les protéoglycans sont des macro-molécules composées d’un axe protéique auquel se lient de façon covalente de très nombreux glycosaminoglycans (GAG), qui sont de longues chaînes polysaccharidiques linéaires.'],
  ] },
  m_gag: { level: 'mec', n: 'Glycosaminoglycans', p: 44, only: ['pg'], d: [
    ['Hydrophiles', 'Les GAG sont très hydrophiles, de sorte que les protéoglycans retiennent une quantité très importante d’eau dans leurs mailles et occupent un volume relativement considérable. Ceci est à l’origine de la turgescence et la consistance gélatineuse de la SF.'],
    ['Types', 'La composition du disaccharide de base permet de distinguer différents glycosaminoglycans dont la proportion varie selon les tissus, tels que chondroïtine-4-sulfate, dermatan-sulfate, héparan-sulfate.'],
  ] },
  m_fibronectine: { level: 'mec', n: 'Fibronectine', p: 45, only: ['fn'], d: [
    ['Adhésion', 'Les protéines d’adhésion sont représentées surtout par les fibronectines, qui jouent un rôle important dans les mécanismes d’adhésion cellule-cellule et cellule-MEC.'],
    ['Deux extrémités', 'Ce sont des glycoprotéines filamenteuses qui se lient par une de leurs extrémités aux fibres de collagène et aux protéoglycans et par l’autre extrémité à la membrane des cellules. Elles sont ainsi en rapport avec les microfilaments intracellulaires d’actine par l’intermédiaire des protéines membranaires.'],
  ] },
  m_membrane: { level: 'mec', n: 'Membrane cellulaire', p: 45, only: ['fn'], d: [
    ['Membrane', 'Et par l’autre extrémité à la membrane des cellules.'],
  ] },
  m_actine: { level: 'mec', n: 'Microfilaments d’actine', p: 45, only: ['fn'], d: [
    ['Actine', 'En rapport avec les microfilaments intracellulaires d’actine par l’intermédiaire des protéines membranaires.'],
  ] },
  m_fibrecoll: { level: 'mec', n: 'Fibre de collagène', p: 45, only: ['fn'], d: [
    ['Collagène', 'Ce sont des glycoprotéines filamenteuses qui se lient par une de leurs extrémités aux fibres de collagène et aux protéoglycans.'],
  ] },

  // ---------------- les variétés ----------------
  v_cellules: { level: 'varietes', n: 'Cellules', p: 45, d: [
    ['Classification', 'Les TC sont classés principalement en fonction du constituant qui prédomine et/ou de l’aspect structural caractéristique.'],
  ], v: {
    mesenchyme: [['Mésenchymateux', 'Ses cellules sont des cellules mésenchymateuses qui sont peu nombreuses, souvent en contact les unes avec les autres par leurs prolongements.']],
    muqueux: [['Muqueux', 'Une substance fondamentale très hydratée dans laquelle baignent de nombreuses cellules fibroblastiques.']],
    irregulier: [['Dense', 'Les cellules sont rares et s’insinuent dans les interstices entre les fibres.']],
    fasciculaire: [['Dense', 'Les cellules sont rares et s’insinuent dans les interstices entre les fibres.']],
    lamellaire: [['Lamellaire', 'Les fibroblastes adaptent leur forme aux espaces entre les plans.']],
    elastique: [['Dense', 'Les cellules sont rares et s’insinuent dans les interstices entre les fibres.']],
  } },
  v_sf: { level: 'varietes', n: 'Substance fondamentale', p: 46, only: ['mesenchyme', 'muqueux'], d: [], v: {
    mesenchyme: [['Mésenchymateux', 'Le tissu conjonctif mésenchymateux est un TC dont le constituant principal est la substance fondamentale. C’est le TC de l’embryon (mésenchyme ou mésoblaste) et il se différencie au cours du développement en d’autres variétés de tissus. Il est rare chez l’adulte mais peut se voir autour de quelques vaisseaux et quelques glandes.']],
    muqueux: [['Muqueux', 'Plus visqueux et gélatiniforme, ce TC comporte une substance fondamentale très hydratée, composée essentiellement d’acide hyaluronique, dans laquelle baignent de nombreuses cellules fibroblastiques ainsi que quelques faisceaux de collagène.'], ['Où', 'Il se voit chez le fœtus, en profondeur dans la peau fœtale et au niveau du cordon ombilical sous forme de gelée de Wharton. Chez l’adulte, il se trouve au niveau de la pulpe des dents de lait et dans le corps vitré de l’œil.']],
  } },
  v_faisceaux: { level: 'varietes', n: 'Faisceaux de collagène', p: 47, only: ['muqueux', 'irregulier', 'fasciculaire', 'lamellaire'], d: [
    ['Dense', 'Le tissu conjonctif dense est caractérisé par une prédominance très nette de fibres de collagène I aux dépens d’autres constituants, ce qui lui confère une résistance accrue et donc un rôle mécanique prépondérant. Il siège dans des régions de l’organisme soumises à des forces de traction plus ou moins intenses.'],
  ], v: {
    muqueux: [['Quelques faisceaux', 'Une substance fondamentale très hydratée dans laquelle baignent de nombreuses cellules fibroblastiques ainsi que quelques faisceaux de collagène.']],
    irregulier: [['Irrégulier', 'Dans le TCD irrégulier, les faisceaux des fibres de collagène sont épais et entremêlés sans organisation particulière, formant un feutrage serré. Ce TC résiste aux forces multidirectionnelles. On le rencontre dans le derme cutané, les capsules fibreuses et la partie externe des enveloppes nerveuses et musculaires (épinèvre et épimysium).']],
    fasciculaire: [['Fasciculaire', 'Le TC dense régulier fasciculaire ou unidirectionnel se trouve dans les tendons et les ligaments et est adapté à une traction qui s’exerce toujours dans la même direction. Les faisceaux collagènes sont parallèles et orientés suivant une même direction. Les faisceaux sont unis par du tissu conjonctif lâche.']],
    lamellaire: [['Lamellaire', 'Le TC dense régulier lamellaire ou bidirectionnel se trouve dans les aponévroses et la cornée. Les fibres collagènes forment des faisceaux de fibres parallèles entre elles mais qui sont disposées en plans superposés. L’orientation des fibres varie d’un plan à l’autre.'], ['Cornée', 'Dans la cornée, le TC n’est pas vascularisé et les faisceaux de deux plans parallèles sont perpendiculaires. Cette organisation géométrique est responsable de la transparence de la cornée.']],
  } },
  v_elastiques: { level: 'varietes', n: 'Fibres élastiques', p: 48, only: ['elastique'], d: [
    ['Élastique', 'Le tissu élastique est un tissu conjonctif dense où prédominent les fibres élastiques. L’abondance des fibres élastiques confère aux TC élastiques la couleur jaune typique.'],
    ['Où', 'On les trouve dans les ligaments jaunes de la colonne vertébrale, dans les cordes vocales et dans les artères de gros calibre, appelées alors artères élastiques.'],
  ] },
  v_lames: { level: 'varietes', n: 'Lames fenêtrées', p: 43, only: ['elastique'], d: [
    ['Fenêtrées', 'Les fibres élastiques peuvent aussi être fusionnées en lames épaisses fenêtrées, en particulier dans la paroi des vaisseaux.'],
  ] },

  // ---------------- réticulé et adipeux ----------------
  s_reticuline: { level: 'specialises', n: 'Fibres de réticuline', p: 49, only: ['reticule'], d: [
    ['Réticulé', 'Le TC réticulé est un TC spécialisé dont les principaux constituants sont les fibres de réticuline et les cellules dites réticulées, la substance fondamentale étant quasi inexistante. Il forme la charpente conjonctive de certains organes lymphoïdes (rate et ganglions lymphatiques) et hématopoïétiques (moelle osseuse).'],
    ['Réseau', 'Les fibres de réticuline (de type collagène III) sont organisées en un vaste réseau à larges mailles ouvertes qui emprisonnent les petites cellules sanguines et lymphocytaires.'],
  ] },
  s_reticulee: { level: 'specialises', n: 'Cellules réticulées', p: 49, only: ['reticule'], d: [
    ['Étoilées', 'Les cellules réticulées d’origine mésenchymateuse sont accrochées aux fibres. Elles sont étoilées, munies de longs prolongements cytoplasmiques qui se rejoignent pour former un réseau superposé à celui des fibres de réticuline.'],
  ] },
  s_libres: { level: 'specialises', n: 'Cellules sanguines et lymphocytaires', p: 49, only: ['reticule'], d: [
    ['Emprisonnées', 'Le réseau à larges mailles ouvertes emprisonne les petites cellules sanguines et lymphocytaires.'],
  ] },
  s_uni: { level: 'specialises', n: 'Adipocyte uniloculaire', p: 50, only: ['blanche'], d: [
    ['Graisse blanche', 'À l’œil nu, le tissu adipeux blanc paraît homogène et nacré. Il est constitué de cellules adipeuses groupées en lobules, richement innervés et vascularisés, séparés par des travées de TC dense irrégulier.'],
    ['Une vacuole', 'Les adipocytes de la graisse blanche sont des cellules rondes ou ovalaires dont le cytoplasme est caractérisé par la présence d’une unique vacuole lipidique, d’où le nom de graisse uniloculaire.'],
  ] },
  s_vacuole: { level: 'specialises', n: 'Vacuole lipidique', p: 50, only: ['blanche'], d: [
    ['Réserve', 'Les adipocytes de la graisse blanche sont spécialisés dans la mise en réserve des lipides provenant essentiellement de l’apport alimentaire.'],
  ] },
  s_multi: { level: 'specialises', n: 'Adipocyte multiloculaire', p: 51, only: ['brune'], d: [
    ['Graisse brune', 'La graisse brune est surtout abondante chez l’embryon et diminue au cours de la croissance. Chez l’adulte, elle est réduite entre les omoplates et dans certaines zones du thorax, au niveau des aisselles, du cou, du médiastin et de la peau du dos.'],
    ['Multiloculaire', 'Les adipocytes de la graisse brune sont arrondis, à noyau central et à cytoplasme comportant de nombreuses petites vacuoles lipidiques disséminées (graisse multiloculaire). Leur couleur brun-orangé est due aux cytochromes C, abondants dans leurs mitochondries.'],
  ] },
  s_mito: { level: 'specialises', n: 'Mitochondries', p: 51, only: ['brune'], d: [
    ['Chaleur', 'Les adipocytes de la graisse brune jouent un rôle important dans la thermorégulation et en particulier l’adaptation au froid chez le nourrisson, grâce à de très nombreuses mitochondries capables d’une oxydation rapide des acides gras. L’énergie libérée par les oxydations n’est pas récupérée sous forme chimique mais est dégagée sous forme de chaleur.'],
  ] },
  s_capillaire: { level: 'specialises', n: 'Capillaires', p: 50, only: ['blanche', 'brune'], d: [
    ['Entre les adipocytes', 'Entre les adipocytes cheminent des fibres de réticuline et se trouvent des capillaires.'],
  ] },
  s_travee: { level: 'specialises', n: 'Travée conjonctive', p: 50, only: ['blanche'], d: [
    ['Lobules', 'Les lobules sont séparés par des travées de TC dense irrégulier.'],
  ] },

  // ---------------- le cartilage ----------------
  c_chondrocyte: { level: 'cartilage', n: 'Chondrocyte', p: 53, d: [CHONDRO], v: {
    fibreux: [['Fibreux', 'Ses cellules ressemblent aux chondrocytes et sont souvent alignées en rangées parallèles.']],
    elastique: [['Élastique', 'En MO, ses cellules sont identiques à celles du cartilage hyalin.']],
  } },
  c_chondroplaste: { level: 'cartilage', n: 'Chondroplaste', p: 52, d: [
    ['Lacune', 'Il est formé de cellules isolées, appelées chondrocytes, qui sont logées dans des lacunes, appelées chondroplastes, séparées par des travées composées de substance fondamentale amorphe et d’un fin réseau collagène.'],
  ] },
  c_matrice: { level: 'cartilage', n: 'Matrice cartilagineuse', p: 52, d: [
    ['Cartilage', 'Le tissu cartilagineux est caractérisé par la consistance solide et élastique de sa matrice extracellulaire sans qu’elle soit calcifiée.'],
  ], v: {
    hyalin: [['Hyalin', 'Le cartilage hyalin est le plus commun. À l’état frais, il est vitreux et sa matrice est translucide. En MO, la MEC cartilagineuse est homogène parce que la substance fondamentale et les fines fibres de collagène de type II ont approximativement le même indice de réfraction. La matrice est basophile, P.A.S. positive et métachromatique.'],
      ['Compression', 'Les principaux GAG sont la chondroïtine-sulfate et le kératan-sulfate, très hydrophiles, ce qui explique la haute teneur en eau et donc l’élasticité du cartilage. Les agrégats de protéoglycans donnent à la matrice la consistance d’un gel visqueux capable d’absorber les forces de compression.'],
      ['Où', 'Les os longs et os courts du squelette fœtal (avant l’ossification), les cartilages articulaires, nasaux, trachéaux, bronchiques, costaux, ainsi que certains cartilages laryngés.']],
    elastique: [['Élastique', 'Le cartilage élastique diffère macroscopiquement du cartilage hyalin par son opacité et par sa teinte naturelle jaune. Il contient de très nombreuses fibres élastiques, organisées en lames, et quelques fibres de collagène.'], ['Où', 'Il existe dans le pavillon de l’oreille, dans la trompe d’Eustache, dans l’épiglotte et dans les ailes du nez.']],
    fibreux: [['Fibrocartilage', 'Le cartilage fibreux ou fibrocartilage est un tissu intermédiaire entre le cartilage hyalin et le tissu conjonctif dense. Sa matrice contient une composante fibrillaire faite d’épais faisceaux de fibres collagènes de type I, plus ou moins réguliers, et donc bien visibles en microscopie optique.'], ['Où', 'On le trouve dans les disques intervertébraux, dans la symphyse pubienne, aux points d’attache de certains tendons sur les os, notamment l’insertion du tendon d’Achille, et au niveau des ménisques des genoux.']],
  } },
  c_fibres: { level: 'cartilage', n: 'Fibres', p: 55, only: ['elastique', 'fibreux'], d: [], v: {
    elastique: [['Fibres élastiques', 'Sa matrice comporte un mélange de fibres collagènes et de fibres élastiques.']],
    fibreux: [['Collagène I', 'D’épais faisceaux de fibres collagènes de type I.']],
  } },
  c_perichondre: { level: 'cartilage', n: 'Périchondre', p: 56, only: ['hyalin', 'elastique'], d: [
    ['Enveloppe', 'Les pièces cartilagineuses sont enveloppées, sauf au niveau des surfaces articulaires et pour certaines pièces fibro-cartilagineuses, par une membrane cellulo-fibreuse très vascularisée qui leur est étroitement accolée, appelée le périchondre.'],
    ['Fibreux', 'Contrairement aux cartilages hyalin et élastique, le fibrocartilage n’est pas enveloppé de périchondre.'],
  ] },
  c_capillaire: { level: 'cartilage', n: 'Capillaires du périchondre', p: 56, only: ['hyalin', 'elastique'], d: [
    ['Avasculaire', 'Le tissu cartilagineux est avasculaire. Tous les échanges métaboliques se font par diffusion à travers la MEC, à partir des capillaires de la couche interne du périchondre. Toutefois le cartilage articulaire se nourrit essentiellement à partir du liquide synovial et, pour une part, grâce à des échanges avec l’os sous-chondral.'],
  ] },
  c_isogenique: { level: 'cartilage', n: 'Groupes isogéniques', p: 58, only: ['hyalin'], d: [
    ['Axiaux', 'Lorsque la direction du plan de division reste la même d’une mitose à l’autre, il se forme des files de cellules ou groupes isogéniques axiaux (croissance en longueur).'],
    ['Coronaires', 'Lorsque le plan de division varie, les cellules se disposent en couronnes et constituent des groupes isogéniques coronaires (croissance en épaisseur).'],
  ] },
};

export const MECHANISMS = [
  { id: 'fibroblaste', level: 'lache', title: 'Le fibroblaste au travail', steps: [
    { p: 37, part: 'l_fibrocyte', show: 'repos', t: 'Les caractères morphologiques de la cellule fibroblastique varient selon son degré d’activité. On distingue ainsi les cellules au repos appelées fibrocytes et les cellules en activité ou fibroblastes.' },
    { p: 37, part: 'l_fibroblaste', show: 'synthese', t: 'Ce sont les fibroblastes qui synthétisent les fibres, collagène et élastique, et la substance fondamentale de la matrice extra-cellulaire du TC.' },
    { p: 37, part: 'l_fibroblaste', show: 'collagenase', t: 'Les fibroblastes produisent aussi une puissante enzyme, la collagénase, qui catalyse la fragmentation des fibres collagènes, et une protéase qui scinde les protéines de la substance fondamentale.' },
    { p: 37, part: 'l_fibroblaste', show: 'endocytose', t: 'Les fibroblastes endocytent les fragments de collagène qui sont alors hydrolysés dans des phagosomes ou lysosomes secondaires.' },
  ] },
  { id: 'macrophage', level: 'lache', title: 'Du monocyte au macrophage', steps: [
    { p: 39, part: 'l_capillaire', show: 'monocyte', t: 'Le macrophage dérive d’un précurseur médullaire qui passe par le sang : le monocyte.' },
    { p: 39, part: 'l_capillaire', show: 'migre', t: 'Ce monocyte migre ensuite dans le TC où il se transforme en histiocyte qui, activé, devient macrophage.' },
    { p: 39, part: 'l_macrophage', show: 'phago', t: 'Le macrophage ou histiocyte est une assez grande cellule caractérisée par sa propriété de phagocytose. L’aspect festonné très irrégulier de la membrane plasmique, pourvue de profondes invaginations et de pseudopodes, est le reflet de sa mobilité.' },
    { p: 39, part: 'l_macrophage', show: 'phago', t: 'Il renferme un appareil vacuolaire développé, en particulier des lysosomes et des phagolysosomes. Les macrophages peuvent se diviser dans le TC.' },
  ] },
  { id: 'mastocyte', level: 'lache', title: 'La dégranulation du mastocyte', steps: [
    { p: 38, part: 'l_mastocyte', show: 'stock', t: 'La principale fonction du mastocyte est le stockage des médiateurs chimiques de la réponse inflammatoire.' },
    { p: 39, part: 'l_capillaire', show: 'stock', t: 'Les mastocytes se trouvent habituellement à proximité des petits vaisseaux sanguins.' },
    { p: 38, part: 'l_mastocyte', show: 'degranule', t: 'La libération de ces médiateurs par dégranulation provoque une réaction allergique ou d’hypersensibilité immédiate, la plus dramatique étant le choc anaphylactique.' },
    { p: 39, part: 'l_mastocyte', show: 'degranule', t: 'Les granulations du mastocyte contiennent aussi de l’histamine, des protéases neutres et le facteur chimiotactique des polynucléaires éosinophiles.' },
  ] },
  { id: 'collagene', level: 'mec', variant: 'collagene', title: 'De la fibre à la chaîne alpha', steps: [
    { p: 41, part: 'm_fibre', show: 'fibre', t: 'En MO, le diamètre des fibres varie entre 0,5 et 20 microns. Chaque fibre est constituée de petites unités : les fibrilles.' },
    { p: 41, part: 'm_fibrille', show: 'fibrille', t: 'Chaque fibrille est composée de molécules appelées protofibrilles ou tropocollagène.' },
    { p: 41, part: 'm_tropo', show: 'tropo', t: 'Chaque molécule est elle-même formée de 3 chaînes peptidiques appelées chaînes alpha.' },
    { p: 41, part: 'm_alpha', show: 'ponts', t: 'L’hydroxyproline forme des ponts favorisant la stabilité des fibrilles de collagène. Le déficit en vitamine C, cofacteur essentiel dans la formation de l’hydroxyproline, provoque le scorbut.' },
  ] },
  { id: 'elasticite', level: 'mec', variant: 'elastique', title: 'S’étirer et revenir', slider: { name: 'etire', from: 'Au repos', to: 'Étirée' }, steps: [
    { p: 42, part: 'm_elastine', show: 'repos', t: 'Les fibres élastiques, dont le principal composant est l’élastine, doivent leur nom à leur propriété d’extensibilité.' },
    { p: 42, part: 'm_elastine', show: 'etire', t: 'Elles peuvent se laisser distendre pour ensuite revenir spontanément à leur longueur initiale.' },
    { p: 42, part: 'm_microfibrilles', show: 'repos', t: 'Ces fibres sont peu résistantes aux tractions et dégénèrent au cours du vieillissement sans qu’elles soient régénérées (rides).' },
  ] },
  { id: 'eau', level: 'mec', variant: 'pg', title: 'Les protéoglycans et l’eau', steps: [
    { p: 44, part: 'm_proteoglycan', show: 'calme', t: 'Les protéoglycans sont des macro-molécules composées d’un axe protéique auquel se lient de façon covalente de très nombreux glycosaminoglycans (GAG).' },
    { p: 44, part: 'm_gag', show: 'eau', t: 'Les GAG sont très hydrophiles de sorte que les protéoglycans retiennent une quantité très importante d’eau dans leurs mailles et occupent un volume relativement considérable. Ceci est à l’origine de la turgescence et la consistance gélatineuse de la SF.' },
    { p: 45, part: 'm_hyaluronique', show: 'eau', t: 'Les protéoglycans se présentent sous forme d’agrégats : ils se fixent à intervalles réguliers, par l’intermédiaire de petites protéines, sur une longue molécule filamenteuse d’acide hyaluronique.' },
  ] },
  { id: 'lipides', level: 'specialises', variant: 'blanche', title: 'Stocker ou brûler les lipides', steps: [
    { p: 50, part: 's_vacuole', variant: 'blanche', show: 'stocke', t: 'Les lipides sont incorporés dans les adipocytes sous forme d’acides gras et sont estérifiés à l’intérieur de la cellule avec du glycérol endogène, puis stockés sous forme de triglycérides.' },
    { p: 50, part: 's_vacuole', variant: 'blanche', show: 'mobilise', t: 'Ces triglycérides sont mobilisés selon les besoins sous l’effet de stimulations nerveuses et hormonales.' },
    { p: 51, part: 's_mito', variant: 'brune', show: 'chaleur', t: 'Les adipocytes de la graisse brune jouent un rôle important dans la thermorégulation, grâce à de très nombreuses mitochondries capables d’une oxydation rapide des acides gras.' },
    { p: 51, part: 's_mito', variant: 'brune', show: 'chaleur', t: 'L’énergie libérée par les oxydations n’est pas récupérée sous forme chimique mais est dégagée sous forme de chaleur.' },
  ] },
  { id: 'croissance', level: 'cartilage', variant: 'hyalin', title: 'La croissance du cartilage', steps: [
    { p: 56, part: 'c_perichondre', show: 'apposition', t: 'La croissance du cartilage se fait selon deux modes : par apposition périchondrale en périphérie, et par accroissement interstitiel dans la masse même du cartilage.' },
    { p: 57, part: 'c_perichondre', show: 'apposition', t: 'Les cellules se multiplient, se différencient en chondroblastes, élaborent la matrice cartilagineuse et apposent une nouvelle couche de TC sous le périchondre, assurant ainsi une croissance en épaisseur.' },
    { p: 57, part: 'c_chondrocyte', show: 'division', t: 'La croissance interstitielle est responsable du développement en longueur et en épaisseur du cartilage. En effet, un chondrocyte peut se diviser dans sa logette et les deux cellules filles s’isolent en produisant la matrice cartilagineuse.' },
    { p: 58, part: 'c_isogenique', show: 'axial', t: 'Lorsque la direction du plan de division reste la même d’une mitose à l’autre, il se forme des files de cellules ou groupes isogéniques axiaux (croissance en longueur).' },
    { p: 58, part: 'c_isogenique', show: 'coronaire', t: 'Lorsque le plan de division varie, les cellules se disposent en couronnes et constituent des groupes isogéniques coronaires (croissance en épaisseur).' },
  ] },
  { id: 'diffusion', level: 'cartilage', variant: 'hyalin', title: 'Un tissu sans vaisseaux', steps: [
    { p: 55, part: 'c_matrice', show: 'calme', t: 'Le cartilage hyalin n’est ni vascularisé, ni innervé.' },
    { p: 55, part: 'c_capillaire', show: 'diffusion', t: 'Dès lors, la viabilité des chondrocytes dépend d’une diffusion de l’oxygène et des nutriments à partir des capillaires du périchondre et à travers la matrice cartilagineuse.' },
  ] },
];

export const INTRO = [
  'Le tissu conjonctif (TC) est un tissu formé par des cellules indépendantes non jointives dispersées dans une matrice extra-cellulaire (MEC) qui se compose de fibres (collagène et élastiques) et d’une substance fondamentale. Contrairement aux épithéliums, les TC sont vascularisés.',
  'On distingue deux catégories de TC : les TC spécialisés, différenciés, à fonctions spécialisées, et les TC communs non spécialisés, ayant un rôle mécanique de soutien, dont la répartition est ubiquitaire dans l’organisme.',
];
