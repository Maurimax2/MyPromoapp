// Sang et hématopoïèse, PCEM1 — every word is the polycopié's: «Les tissus
// fondamentaux du corps», chapter «Sang et hématopoïèse» (Histologie
// générale, Faculté de médecine de Nouakchott). Sentences are copied, not
// rewritten; only spelling slips are mended («dépolyomérisant»,
// «Mégacacaryocytaire»). `p` is the page of the PDF.

export const SOURCE = 'Les tissus fondamentaux du corps — Sang et hématopoïèse, PCEM1';

export const LEVELS = [
  { id: 'vaisseau', title: 'Le sang', zoom: '×1000' },
  { id: 'hematie', title: "L'hématie", zoom: '×10 000', variants: [
    { id: 'hematie', title: 'Hématie' },
    { id: 'reticulocyte', title: 'Réticulocyte' },
  ] },
  { id: 'plaquette', title: 'La plaquette', zoom: '×20 000', variants: [
    { id: 'repos', title: 'Au repos' },
    { id: 'activee', title: 'Activée' },
  ] },
  { id: 'leucocytes', title: 'Les leucocytes', zoom: '×1000', variants: [
    { id: 'neutrophile', title: 'Neutrophile' },
    { id: 'eosinophile', title: 'Éosinophile' },
    { id: 'basophile', title: 'Basophile' },
    { id: 'lymphocyte', title: 'Lymphocyte' },
    { id: 'monocyte', title: 'Monocyte' },
  ] },
  { id: 'hematopoiese', title: "L'hématopoïèse", zoom: '' },
  { id: 'erythro', title: 'La lignée érythrocytaire', zoom: '×1000' },
  { id: 'megacaryocyte', title: 'Le mégacaryocyte', zoom: '×1000' },
];

const LEUCO = ['Leucocytes', 'Les leucocytes (ou globules blancs) sont des cellules nucléées spécialisées dans la défense de l’organisme contre les agressions de l’extérieur (bactériologiques, chimiques, immunologiques…). Il s’agit en fait d’un groupe hétérogène de cellules aux caractéristiques, fonctions et durées de vie très différentes.'];
const GRANULO = ['Granulocytes', 'Les granulocytes possèdent un noyau unique qui présente plusieurs lobes de formes diverses. Le cytoplasme des granulocytes contient différents types de granulations, caractéristiques de chaque granulocyte. Selon les affinités tinctoriales en MO de leurs granulations, les granulocytes sont répartis en trois catégories : neutrophiles, éosinophiles et basophiles.'];

export const PARTS = {
  // ---------------- le sang ----------------
  v_plasma: { level: 'vaisseau', n: 'Plasma', p: 63, d: [
    ['Tissu fluide', 'Le sang est un tissu fluide circulant dans les vaisseaux. Il est formé de deux parties : le plasma et les éléments figurés en suspension.'],
    ['Une matrice liquide', 'Le sang est un tissu mésenchymateux dont la matrice, le plasma, est liquide.'],
    ['Plasma', 'Le plasma correspond à la portion du sang qui ne contient pas les cellules sanguines. Il peut être obtenu, après recueil du sang dans un tube contenant un anticoagulant, par sédimentation ou plus rapidement par centrifugation.'],
  ] },
  v_hematies: { level: 'vaisseau', n: 'Hématies', p: 64, dive: 'hematie', d: [
    ['Les plus nombreuses', 'Ce sont les cellules les plus nombreuses du sang. Leur durée de vie est de 120 jours.'],
    ['NFS', 'GR : 5 000 000 ± 500 000 par microlitre chez l’homme, 4 500 000 ± 500 000 par microlitre chez la femme.'],
  ] },
  v_plaquettes: { level: 'vaisseau', n: 'Plaquettes', p: 67, dive: 'plaquette', d: [
    ['Plaquettes', 'Les plaquettes sanguines sont de petits éléments cellulaires anucléés qui interviennent dans la coagulation sanguine ou hémostase. Leur diamètre est compris entre 2 et 4 µm. Leur durée de vie est d’environ une semaine.'],
    ['NFS', 'Plaquettes : 150 000 à 450 000 par microlitre.'],
  ] },
  v_leucocytes: { level: 'vaisseau', n: 'Leucocytes', p: 69, dive: 'leucocytes', d: [
    LEUCO,
    ['Un passage', 'Pour la plupart des cellules, le passage dans le sang n’est qu’une étape intermédiaire entre le lieu de leur production (la moelle osseuse) et le lieu de leur fonction (tissus).'],
    ['NFS', 'GB : 7 000 ± 3 000 par microlitre chez l’adulte.'],
  ] },
  v_endothelium: { level: 'vaisseau', n: 'Paroi du vaisseau', p: 63, d: [
    ['Intégrité', 'Il participe au maintien de l’intégrité des vaisseaux par certains de ses constituants qui interviennent dans l’hémostase et assure le transport des nombreuses substances qui sont l’objet d’échanges entre l’organisme et le milieu extérieur. Il joue également un rôle important dans la défense de l’organisme.'],
  ] },
  v_collagene: { level: 'vaisseau', n: 'Collagène sous-endothélial', p: 68, d: [
    ['Effraction', 'Les plaquettes adhèrent au collagène quand il y a effraction de l’endothélium.'],
  ] },

  // ---------------- l'hématie ----------------
  h_globule: { level: 'hematie', n: 'Globule rouge', p: 64, only: ['hematie'], d: [
    ['Anucléée', 'Il s’agit d’une cellule anucléée de 5 à 7 µ de diamètre. Le cytoplasme présente une affinité acidophile, gris rosé à centre décoloré, sans granulations. Son épaisseur est de 1,8 µm. Son volume moyen est de 90 µm³.'],
    ['Biconcave', 'En ME à balayage, les GR présentent une forme biconcave, aplatie au centre, ayant un aspect de disque. En ME à transmission, les GR ont une texture finement granulaire et sont dépourvus d’organites cytoplasmiques (mitochondries, ribosomes, REG absents).'],
    ['Groupes sanguins', 'La membrane plasmique de l’hématie porte des antigènes qui déterminent les groupes sanguins (A, B, O, Rhésus, etc.).'],
  ] },
  h_spectrine: { level: 'hematie', n: 'Réseau de spectrine', p: 65, only: ['hematie'], d: [
    ['Cytosquelette', 'Leur cytosquelette est formé de deux chaînes polypeptidiques de spectrine reliées entre elles par de l’actine F, l’ensemble formant un réseau ancré à la membrane plasmique par des protéines associées.'],
    ['Déformable', 'Ce cytosquelette assure le maintien de la forme aplatie de la cellule et permet sa déformabilité, notamment pour circuler dans les petits capillaires dont le diamètre ne dépasse pas 3 microns.'],
  ] },
  h_ancrage: { level: 'hematie', n: 'Ankyrine et protéine 3', p: 65, only: ['hematie'], d: [
    ['Ancrage', 'Le réseau est ancré à la membrane plasmique par l’ankyrine, elle-même accrochée à une protéine transmembranaire : la protéine 3 (protéine la plus abondante : 25 % de l’ensemble des protéines de membrane).'],
  ] },
  h_glycophorine: { level: 'hematie', n: 'Glycophorines', p: 66, only: ['hematie'], d: [
    ['Antigènes', 'Les glycophorines — qui portent les antigènes des groupes sanguins — peuvent être liées à la protéine 4.1 (ou bande 4.1), elle-même fixée aux filaments d’actine.'],
  ] },
  h_hemoglobine: { level: 'hematie', n: 'Hémoglobine', p: 67, only: ['hematie'], d: [
    ['Pigment', 'Le rôle principal des globules rouges est de maintenir à l’état fonctionnel le pigment respiratoire qu’est l’hémoglobine. Ce pigment est formé de globine, protéine associée à quatre groupements hème. Chaque hème associe un noyau porphyrique à un atome de fer ferreux.'],
    ['Trois fonctions', 'L’hémoglobine, constituant majeur du globule rouge (environ 1/3 de son poids), assure 3 fonctions principales : 1) transporter l’oxygène des poumons aux tissus ; 2) permettre le transfert d’une partie du CO2 des tissus aux poumons ; 3) tamponner les ions H+ libérés par les tissus.'],
    ['Valeurs', 'La concentration normale de l’hémoglobine dans le sang est de 13 à 18 g/100 ml chez l’homme et de 12 à 16 g/100 ml chez la femme.'],
  ] },
  h_reticulocyte: { level: 'hematie', n: 'Réticulocyte', p: 66, only: ['reticulocyte'], d: [
    ['Jeune globule', 'Le frottis sanguin contient environ 1 % de globules rouges de plus grande taille. Ce sont des globules rouges jeunes qui, sortant de la moelle osseuse, viennent de passer dans la circulation sanguine. Ils ont conservé encore quelques organites et quelques ribosomes marqués par le bleu de crésyl brillant.'],
  ] },
  h_ribosomes: { level: 'hematie', n: 'Ribosomes et mitochondries', p: 66, only: ['reticulocyte'], d: [
    ['En ME', 'En microscopie électronique, on reconnaît les ribosomes dispersés dans le cytoplasme et les mitochondries, rassemblées au centre de la cellule.'],
  ] },

  // ---------------- la plaquette ----------------
  p_plaquette: { level: 'plaquette', n: 'Plaquette', p: 67, d: [
    ['Forme', 'Les plaquettes ont la forme de disques biconvexes ronds ou ovales. Lorsqu’elles sont activées, elles émettent de très nombreux pseudopodes.'],
    ['Contenu', 'La plaquette sanguine possède un cytosquelette, des grains, du glycogène, des mitochondries, un système tubulaire dense et un système canaliculaire ouvert.'],
    ['Glycolemme', 'Le feuillet externe de la membrane plasmique contient un épais glycolemme riche en molécules d’adhésion qui sont exprimées quand la plaquette est activée.'],
  ] },
  p_microtubules: { level: 'plaquette', n: 'Anneau de microtubules', p: 67, d: [
    ['Cytosquelette', 'La partie la plus importante du cytosquelette est un anneau périphérique de microtubules.'],
    ['Agrégation', 'Le faisceau de microtubules, en se dépolymérisant en filaments, participe à l’agrégation des plaquettes.'],
  ] },
  p_alpha: { level: 'plaquette', n: 'Grains alpha', p: 67, d: [
    ['Hémostase', 'Les grains les plus nombreux sont appelés grains alpha ; ils renferment les activateurs de l’hémostase. Leur contenu est opaque aux électrons et comprend fréquemment une structure plus dense, le nucléoïde.'],
    ['En MO', 'En microscopie optique, tous ces grains ont l’aspect de granulations azurophiles.'],
  ] },
  p_denses: { level: 'plaquette', n: 'Corps denses', p: 68, d: [
    ['Rares', 'D’autres, beaucoup plus rares et appelés corps denses, contiennent du calcium, de l’ADP et de la sérotonine.'],
  ] },
  p_tubulaire: { level: 'plaquette', n: 'Système tubulaire dense', p: 68, d: [
    ['Tubules', 'Le système tubulaire dense est formé de tubules courts et aplatis, dont le contenu est dense aux électrons. Il dérive du réticulum endoplasmique de la cellule qui a donné naissance aux plaquettes.'],
  ] },
  p_canaliculaire: { level: 'plaquette', n: 'Système canaliculaire ouvert', p: 68, d: [
    ['Ouvert', 'Le système canaliculaire ouvert est composé de grandes vacuoles et de saccules organisés en réseau. On l’appelle ainsi parce qu’il communique avec le milieu extérieur. Ce système est une réserve membranaire et permet des échanges rapides entre le contenu plaquettaire et le milieu environnant.'],
  ] },
  p_mito: { level: 'plaquette', n: 'Mitochondries et glycogène', p: 67, d: [
    ['Contenu', 'La plaquette sanguine possède un cytosquelette, des grains, du glycogène, des mitochondries.'],
  ] },
  p_pseudopodes: { level: 'plaquette', n: 'Pseudopodes', p: 67, only: ['activee'], d: [
    ['Activée', 'Lorsqu’elles sont activées, elles émettent de très nombreux pseudopodes.'],
  ] },

  // ---------------- les leucocytes ----------------
  l_cellule: { level: 'leucocytes', n: 'Cytoplasme', p: 69, d: [LEUCO], v: {
    neutrophile: [['Neutrophile', 'Leur diamètre est de 12 µm. Le cytoplasme présente une affinité acidophile claire ; il est chargé de granulations très nombreuses, fines, irrégulières, dispersées et neutrophiles.'], ['Durée de vie', 'La durée de vie des granulocytes neutrophiles est de l’ordre de 24 heures.']],
    eosinophile: [['Éosinophile', 'Les granulocytes éosinophiles ont un diamètre de 9 à 12 µm. Leur cytoplasme contient peu de grains azurophiles mais est caractérisé essentiellement par la présence de granulations volumineuses, colorées par l’éosine en rouge orangé.'], ['Dans les tissus', 'Après une demi-vie de quelques heures dans la circulation sanguine, les éosinophiles passent dans les tissus où ils résident quelques jours.']],
    basophile: [['Basophile', 'Les granulocytes basophiles ont un diamètre de 5 à 7 µm. Dans le cytoplasme, des granulations volumineuses, basophiles (bleu-noir après coloration au MGG) masquent le noyau.']],
    lymphocyte: [['Lymphocyte', 'Ce sont des cellules de petite taille (7 µm de diamètre). Il existe une mince couronne cytoplasmique périnucléaire à affinité basophile claire, sans granulations.']],
    monocyte: [['Monocyte', 'Une fois formés dans la moelle osseuse, les monocytes passent dans le sang. Ce sont les plus grands des leucocytes normaux (12 à 20 µm). Leur cytoplasme est caractérisé par des expansions cytoplasmiques et par la présence de quelques grains azurophiles (en MO, MGG) correspondant à des lysosomes primaires (en ME).'], ['Vers les tissus', 'Les monocytes représentent 2 à 10 % de l’ensemble des globules blancs et ne séjournent que pendant 24 à 48 heures dans le sang avant de migrer vers les différents tissus où ils se transforment en macrophages.']],
  } },
  l_noyau: { level: 'leucocytes', n: 'Noyau', p: 72, d: [], v: {
    neutrophile: [['Plusieurs lobes', 'Leur noyau est formé de plusieurs lobes réunis par de fins étranglements. Le nombre de lobes dépend en partie de l’âge de la cellule. Le noyau du jeune polynucléaire neutrophile possède deux lobes ; le noyau du polynucléaire âgé peut en avoir quatre.'], GRANULO],
    eosinophile: [['Bilobé', 'Leur noyau, habituellement bilobé, présente des lobes moins nettement délimités que ceux du noyau du granulocyte neutrophile.'], GRANULO],
    basophile: [['Masqué', 'Des granulations volumineuses, basophiles, masquent le noyau.'], GRANULO],
    lymphocyte: [['Rond', 'Un noyau rond à chromatine dense occupant la quasi-totalité de la cellule (rapport nucléo-cytoplasmique élevé).']],
    monocyte: [['Réniforme', 'Leur noyau est volumineux, central ou périphérique, réniforme ou indenté.']],
  } },
  l_azurophiles: { level: 'leucocytes', n: 'Granulations azurophiles', p: 73, only: ['neutrophile'], d: [
    ['Lysosomes', 'Granulations azurophiles non spécifiques correspondant à des lysosomes qui contiennent de la myélopéroxydase et des molécules bactéricides indépendantes de l’oxygène (hydrolases acides, élastase, cathepsines, protéines cationiques dites « tueuses », lysozyme, défensines…).'],
  ] },
  l_specifiques: { level: 'leucocytes', n: 'Granulations spécifiques', p: 73, only: ['neutrophile'], d: [
    ['Spécifiques', 'Granulations spécifiques dépourvues d’enzymes lysosomiales et de peroxydases ; elles contiennent principalement du lysozyme, de la lactoferrine, du cytochrome b, de la collagénase, de la gélatinase, de la phosphatase alcaline.'],
  ] },
  l_eosino: { level: 'leucocytes', n: 'Granules éosinophiles', p: 74, only: ['eosinophile'], d: [
    ['Cristalloïde', 'En ME, ces granules sont délimités par une membrane. Dans un jeune granule, le contenu est uniformément opaque aux électrons. Dans un granule mûr, ce contenu est condensé dans un cristalloïde protéique en forme de disque ; en coupe transversale il ressemble à un bâtonnet.'],
    ['Parasites', 'La peroxydase des éosinophiles possède la capacité de détruire de nombreux microorganismes, en particulier des parasites, mais également des cellules tumorales. Les granulocytes éosinophiles sont les cellules effectrices principales de l’immunité anti-parasitaire, des réactions d’hypersensibilité retardée et de la résistance aux tumeurs.'],
  ] },
  l_baso: { level: 'leucocytes', n: 'Granulations basophiles', p: 75, only: ['basophile'], d: [
    ['Histamine', 'Ces granulations, comme celles des mastocytes, contiennent de l’histamine et de l’héparine.'],
    ['Allergie', 'Les granulocytes basophiles circulent dans le sang et passent dans les tissus en cas de réactions allergiques. Ils interviennent alors dans les réactions d’hypersensibilité immédiate, conjointement avec les mastocytes tissulaires, selon des mécanismes analogues.'],
  ] },
  l_lysosomes: { level: 'leucocytes', n: 'Grains azurophiles', p: 69, only: ['monocyte'], d: [
    ['Lysosomes primaires', 'Quelques grains azurophiles (en MO, MGG) correspondant à des lysosomes primaires (en ME).'],
  ] },
  l_types: { level: 'leucocytes', n: 'B, T et NK', p: 71, only: ['lymphocyte'], d: [
    ['Populations', 'Tous les lymphocytes sont semblables sur le plan morphologique, mais il existe plusieurs groupes mis en évidence par des marqueurs antigéniques membranaires : les lymphocytes B et les lymphocytes T, et un troisième groupe apparenté aux lymphocytes T, les cellules NK (Natural Killer). La population lymphocytaire sanguine comprend 8 à 12 % de lymphocytes B, 70 à 80 % de lymphocytes T et 5 à 15 % de cellules NK.'],
    ['B', 'Les lymphocytes B effectuent leur différenciation dans la moelle osseuse. Ils sont responsables de l’immunité humorale et peuvent fabriquer les anticorps après présentation de l’antigène. La fabrication des anticorps se fait au niveau des organes lymphoïdes secondaires où les lymphocytes se transforment en plasmocytes.'],
    ['T', 'Les lymphocytes T acquièrent leur différenciation au niveau du thymus et expriment le récepteur CD3. Les CD4 ou T helpers reconnaissent l’antigène en association avec les molécules HLA de classe II ; les CD8 ou T suppresseurs ou cytotoxiques, avec les molécules HLA de type I.'],
  ] },

  // ---------------- l'hématopoïèse ----------------
  e_souche: { level: 'hematopoiese', n: 'Cellule souche totipotente', p: 77, d: [
    ['Une seule cellule', 'Toutes les cellules sanguines sont produites à partir d’une même cellule indifférenciée dite cellule souche totipotente ou cellule souche primitive.'],
    ['Deux propriétés', 'Les cellules souches ont deux propriétés essentielles : la capacité d’auto-renouvellement et la capacité de différenciation.'],
    ['Reconnaître', 'Elles ne sont pas identifiables morphologiquement (elles ressemblent à de petits lymphocytes), possèdent certains marqueurs immunologiques (CD 34+) et conservent leurs propriétés après congélation à -196° puis décongélation.'],
  ] },
  e_lymphoide: { level: 'hematopoiese', n: 'Cellule souche lymphoïde', p: 78, d: [
    ['Lymphoïde', 'La première différenciation d’une cellule souche totipotente après sa mise en cycle se fait vers la lignée lymphoïde ou vers la lignée myéloïde. La cellule souche lymphoïde possède la potentialité de différenciation vers les deux types de lymphocytes (T et B).'],
  ] },
  e_gemm: { level: 'hematopoiese', n: 'CFU-GEMM', p: 78, d: [
    ['Myéloïde', 'La cellule souche myéloïde est appelée CFU-GEMM : Colony Forming Unit, suivi des lettres des lignées dont elle garde le potentiel de différenciation (Granuleuse, Érythrocytaire, Monocytaire et Mégacaryocytaire).'],
  ] },
  e_progeniteurs: { level: 'hematopoiese', n: 'Progéniteurs', p: 78, d: [
    ['CFU', 'CFU-GM (granulo-monocytaire), CFU-G (polynucléaires neutrophiles), CFU-M (monocytes), CFU-MK (plaquettes), CFU-E (éosinophiles), CFU-B (basophiles), BFU-E (hématies).'],
    ['Engagés', 'Les progéniteurs perdent progressivement leur capacité d’autorenouvellement au fur et à mesure de leur avancement dans la différenciation. Ils restent peu nombreux et non identifiables morphologiquement.'],
  ] },
  e_precurseurs: { level: 'hematopoiese', n: 'Précurseurs', p: 79, d: [
    ['Identifiables', 'Les précurseurs hématopoïétiques sont les premières cellules morphologiquement identifiables de chaque lignée. Ce ne sont plus des cellules souches car elles ont perdu toute capacité d’autorenouvellement. Le compartiment des précurseurs a pour buts la multiplication et la maturation cellulaire.'],
    ['Les plus immatures', 'Myéloblastes (→ polynucléaires), proérythroblastes (→ hématies), mégacaryoblastes (→ plaquettes), lymphoblastes (→ lymphocytes) et monoblastes (→ monocytes).'],
  ] },
  e_matures: { level: 'hematopoiese', n: 'Cellules matures', p: 77, d: [
    ['Dans le sang', 'La maturation terminale aboutit aux cellules matures fonctionnelles qui passent dans le sang.'],
    ['Maturation', 'Les modifications communes liées à la maturation sont : la diminution de la taille cellulaire, la diminution du rapport nucléo-cytoplasmique, la disparition des nucléoles, la condensation de la chromatine.'],
  ] },
  e_moelle: { level: 'hematopoiese', n: 'Moelle osseuse', p: 76, d: [
    ['Sièges', 'Après la naissance, l’hématopoïèse normale est localisée exclusivement dans la moelle osseuse. Jusqu’à l’âge de 5 ans, tous les os ont une activité hématopoïétique. Ensuite cette activité va progressivement se limiter aux cavités de l’os spongieux des os courts et des os plats, et à celles des épiphyses et des métaphyses des os longs.'],
    ['Avant la naissance', 'L’hématopoïèse s’effectue au niveau du tissu conjonctif embryonnaire jusqu’au 2e mois, est hépatique et splénique du 2e au 6e mois, et devient médullaire à partir du 4e mois.'],
  ] },

  // ---------------- la lignée érythrocytaire ----------------
  r_pro: { level: 'erythro', n: 'Proérythroblaste', p: 80, d: [
    ['Volumineux', 'La cellule unipotente morphologiquement identifiable dans la lignée érythrocytaire est le proérythroblaste. C’est une volumineuse cellule. Le noyau est rond et central ; sa chromatine est bien dessinée. Le cytoplasme, riche en ribosomes, est très basophile.'],
  ] },
  r_baso: { level: 'erythro', n: 'Érythroblaste basophile', p: 81, d: [
    ['Basophile', 'Le proérythroblaste se divise pour produire des érythroblastes basophiles. Ils sont plus petits que le proérythroblaste. La chromatine commence à se condenser, le cytoplasme est basophile.'],
  ] },
  r_poly: { level: 'erythro', n: 'Érythroblaste polychromatophile', p: 81, d: [
    ['Hémoglobine', 'L’érythroblaste basophile se divise et, dans son cytoplasme, apparaissent les premières traces d’un pigment, l’hémoglobine. Il devient alors un érythroblaste polychromatophile.'],
    ['Plus petit', 'Au fur et à mesure de ses divisions, sa chromatine se condense ; la basophilie du cytoplasme diminue car la cellule ne synthétise plus de ribosomes et la quantité d’hémoglobine augmente progressivement.'],
  ] },
  r_acido: { level: 'erythro', n: 'Érythroblaste acidophile', p: 81, d: [
    ['Acidophile', 'Lorsque l’hémoglobine remplit tout le cytoplasme, l’érythroblaste polychromatophile devient acidophile. Son noyau est d’abord central et sa chromatine est condensée en quelques blocs. Le noyau devient pycnotique et excentrique.'],
  ] },
  r_reti: { level: 'erythro', n: 'Réticulocyte', p: 81, d: [
    ['Expulsion', 'À la fin de cette évolution, le noyau est expulsé, enveloppé d’un fin film de cytoplasme. La portion anucléée est alors un jeune globule rouge ou réticulocyte. Il sera libéré dans la circulation sanguine.'],
  ] },
  r_gr: { level: 'erythro', n: 'Hématie', p: 64, d: [
    ['Anucléée', 'Une cellule anucléée de 5 à 7 µ de diamètre, à centre décoloré.'],
  ] },

  // ---------------- le mégacaryocyte ----------------
  k_mk: { level: 'megacaryocyte', n: 'Mégacaryocyte', p: 81, d: [
    ['Très grande cellule', 'Le précurseur immédiat des plaquettes sanguines est une très grande cellule, le mégacaryocyte.'],
    ['Cytoplasme', 'Le cytoplasme du mégacaryocyte est caractéristique. Il est rempli de granules et possède un système membranaire très développé. Les grains sont ceux décrits dans les plaquettes sanguines ; les plus nombreux sont les grains alpha qui possèdent un nucléoïde ; les corps denses sont rares.'],
  ] },
  k_noyau: { level: 'megacaryocyte', n: 'Noyau polylobé', p: 81, d: [
    ['Endomitoses', 'Son noyau polyploïde est le résultat d’une suite d’endomitoses ; il est composé de nombreux lobes reliés entre eux et disposés en couronne. Il provient d’une cellule souche beaucoup plus petite et diploïde où la synthèse et la duplication d’ADN n’ont pas été suivies de caryocinèse ni de cytocinèse, ce qui explique la polyploïdie et le volume très important de la cellule.'],
  ] },
  k_demarcation: { level: 'megacaryocyte', n: 'Système de démarcation', p: 82, d: [
    ['Champs plaquettaires', 'Les nombreux saccules membranaires seront à l’origine d’un véritable système de démarcation. Lorsque le système de démarcation s’organise, le mégacaryocyte est dit thrombocytogène. Les tubules s’alignent et délimitent des « champs plaquettaires » dont le centre est occupé par les granules.'],
  ] },
  k_sinusoide: { level: 'megacaryocyte', n: 'Sinusoïde veineux', p: 82, d: [
    ['Pseudopodes', 'Pour former les plaquettes sanguines, les mégacaryocytes émettent des pseudopodes qui s’insinuent dans les interstices des sinusoïdes veineux.'],
  ] },
};

export const MECHANISMS = [
  { id: 'hemostase', level: 'vaisseau', title: 'Les plaquettes et l’hémostase', steps: [
    { p: 68, part: 'v_plaquettes', show: 'calme', t: 'Elles jouent un rôle fondamental dans les phénomènes initiaux de coagulation.' },
    { p: 68, part: 'v_collagene', show: 'breche', t: 'Le feuillet externe de la membrane plasmique contient un épais glycolemme riche en molécules d’adhésion qui sont exprimées quand la plaquette est activée. Elles adhèrent ainsi au collagène quand il y a effraction de l’endothélium.' },
    { p: 68, part: 'v_plaquettes', show: 'agregation', t: 'L’actine et le système de microtubules provoquent une adhésion des plaquettes entre elles.' },
    { p: 69, part: 'v_plaquettes', show: 'thromboxane', t: 'La couronne d’actine périphérique permet, en se contractant, l’extrusion du contenu des granulations et provoque la synthèse de thromboxane. Le thromboxane libéré a une action vasoconstrictrice. Les substances excrétées provoquent l’adhérence des autres plaquettes.' },
  ] },
  { id: 'neutrophile', level: 'vaisseau', title: 'Le neutrophile contre la bactérie', steps: [
    { p: 73, part: 'v_leucocytes', show: 'chimio', t: 'Les neutrophiles agissent localement au niveau des tissus, pour détruire et éliminer les agents pathogènes ; ils sont particulièrement nombreux dans l’inflammation aiguë. Les granulocytes neutrophiles se rendent sur les lieux par chimiotactisme.' },
    { p: 73, part: 'v_leucocytes', show: 'phago', t: 'Ils assurent la phagocytose après reconnaissance et adhérence puis englobement de la cible.' },
    { p: 74, part: 'v_leucocytes', show: 'tue', t: 'La dégradation se fait grâce à des « protéines tueuses » et par les systèmes tueurs dépendants de l’oxygène, aboutissant à la production de substances puissamment bactéricides telles que H2O2, radicaux oxydants (OH, HOCl).' },
  ] },
  { id: 'oxygene', level: 'hematie', variant: 'hematie', title: 'Le globule rouge au travail', steps: [
    { p: 67, part: 'h_hemoglobine', show: 'o2', t: 'L’hémoglobine assure 3 fonctions principales : 1) transporter l’oxygène des poumons aux tissus ; 2) permettre le transfert d’une partie du CO2 des tissus aux poumons ; 3) tamponner les ions H+ libérés par les tissus.' },
    { p: 67, part: 'h_globule', show: 'o2', t: 'Le glucose est la principale source d’énergie pour le globule rouge (glycolyse anaérobie intra-érythrocytaire).' },
    { p: 66, part: 'h_spectrine', show: 'capillaire', t: 'Ce cytosquelette assure le maintien de la forme aplatie de la cellule et permet sa déformabilité, notamment pour circuler dans les petits capillaires dont le diamètre ne dépasse pas 3 microns.' },
  ] },
  { id: 'activation', level: 'plaquette', variant: 'repos', title: 'Une plaquette s’active', steps: [
    { p: 67, part: 'p_plaquette', variant: 'repos', show: 'repos', t: 'Les plaquettes ont la forme de disques biconvexes ronds ou ovales.' },
    { p: 67, part: 'p_pseudopodes', variant: 'activee', show: 'active', t: 'Lorsqu’elles sont activées, elles émettent de très nombreux pseudopodes.' },
    { p: 68, part: 'p_canaliculaire', variant: 'activee', show: 'extrusion', t: 'La couronne d’actine périphérique permet également, en se contractant, l’extrusion du contenu des granulations par le réseau canalaire.' },
  ] },
  { id: 'compartiments', level: 'hematopoiese', title: 'Les quatre compartiments', steps: [
    { p: 77, part: 'e_souche', show: 'souche', t: 'L’hématopoïèse comporte 4 compartiments : les cellules souches totipotentes, les progéniteurs, les précurseurs et les cellules matures.' },
    { p: 77, part: 'e_souche', show: 'auto', t: 'L’autorenouvellement est une multiplication sans différenciation permettant de maintenir intact un pool de cellules souches primitives et donc le potentiel de l’hématopoïèse.' },
    { p: 77, part: 'e_gemm', show: 'diff', t: 'La différenciation est la possibilité, sous l’influence de facteurs de croissance, de se diviser en s’engageant de façon irréversible vers plusieurs ou une lignée. La cellule perd alors sa totipotence pour devenir une cellule souche engagée.' },
    { p: 79, part: 'e_progeniteurs', show: 'prog', t: 'Les progéniteurs perdent progressivement leur capacité d’autorenouvellement au fur et à mesure de leur avancement dans la différenciation.' },
    { p: 79, part: 'e_precurseurs', show: 'prec', t: 'Les précurseurs hématopoïétiques sont les premières cellules morphologiquement identifiables de chaque lignée. Le compartiment des précurseurs a pour buts la multiplication et la maturation cellulaire.' },
    { p: 77, part: 'e_matures', show: 'mat', t: 'La maturation terminale aboutit aux cellules matures fonctionnelles qui passent dans le sang.' },
  ] },
  { id: 'erythropoiese', level: 'erythro', title: 'De la cellule au globule rouge', steps: [
    { p: 80, part: 'r_pro', show: 'pro', t: 'Le proérythroblaste est une volumineuse cellule. Le noyau est rond et central ; sa chromatine est bien dessinée. Le cytoplasme, riche en ribosomes, est très basophile.' },
    { p: 81, part: 'r_baso', show: 'baso', t: 'Le proérythroblaste se divise pour produire des érythroblastes basophiles. Ils sont plus petits que le proérythroblaste. La chromatine commence à se condenser, le cytoplasme est basophile.' },
    { p: 81, part: 'r_poly', show: 'poly', t: 'L’érythroblaste basophile se divise et, dans son cytoplasme, apparaissent les premières traces d’un pigment, l’hémoglobine. Il devient alors un érythroblaste polychromatophile.' },
    { p: 81, part: 'r_acido', show: 'acido', t: 'Lorsque l’hémoglobine remplit tout le cytoplasme, l’érythroblaste polychromatophile devient acidophile. Le noyau devient pycnotique et excentrique.' },
    { p: 81, part: 'r_reti', show: 'expulse', t: 'À la fin de cette évolution, le noyau est expulsé, enveloppé d’un fin film de cytoplasme. La portion anucléée est alors un jeune globule rouge ou réticulocyte. Il sera libéré dans la circulation sanguine.' },
    { p: 81, part: 'r_pro', show: 'epo', t: 'Une baisse de la concentration sanguine en oxygène ou une déperdition sanguine stimule la sécrétion de l’érythropoïétine par le rein. Celle-ci accélère la division et la transformation des érythroblastes.' },
  ] },
  { id: 'thrombocytopoiese', level: 'megacaryocyte', title: 'Le mégacaryocyte libère ses plaquettes', steps: [
    { p: 82, part: 'k_demarcation', show: 'demarc', t: 'Lorsque le système de démarcation s’organise, le mégacaryocyte est dit thrombocytogène, parce qu’il est sur le point de libérer ses plaquettes. Les tubules s’alignent et délimitent des « champs plaquettaires » dont le centre est occupé par les granules.' },
    { p: 82, part: 'k_sinusoide', show: 'pseudo', t: 'Pour former les plaquettes sanguines, les mégacaryocytes émettent des pseudopodes qui s’insinuent dans les interstices des sinusoïdes veineux.' },
    { p: 82, part: 'k_sinusoide', show: 'libere', t: 'Les membranes de démarcation fusionnent avec la membrane plasmique et fragmentent ainsi le cytoplasme. Ces fragments cytoplasmiques, libérés dans la lumière vasculaire, sont les plaquettes sanguines.' },
    { p: 82, part: 'k_mk', show: 'libere', t: 'Cette thrombocytopoïèse est stimulée lorsque le nombre des plaquettes diminue dans le sang.' },
  ] },
];

export const INTRO = [
  'Le sang est un tissu fluide circulant dans les vaisseaux. Il est formé de deux parties : le plasma et les éléments figurés en suspension.',
  'Les cellules du sang sont pour la plupart des cellules très différenciées, fonctionnelles. Les globules rouges et les plaquettes sont propres au sang et y exercent leur fonction. Les globules blancs utilisent le sang comme moyen de transport et exercent leur fonction dans d’autres tissus.',
];
