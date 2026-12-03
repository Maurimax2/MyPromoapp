// Le système lymphoïde, PCEM2 — every word is Pr Nozha Chakroun's, from her
// course «Le système lymphoïde» (Histologie spéciale, Faculté de médecine de
// Nouakchott). Sentences are copied, not rewritten; only spelling slips are
// mended. `p` is the page of the course.

export const SOURCE = 'Pr N. Chakroun — Le système lymphoïde, PCEM2';

export const LEVELS = [
  { id: 'organes', title: 'Les organes lymphoïdes', zoom: '×1' },
  { id: 'follicule', title: 'Le follicule lymphoïde', zoom: '×400' },
  { id: 'thymus', title: 'Le lobule thymique', zoom: '×100' },
  { id: 'ganglion', title: 'Le ganglion lymphatique', zoom: '×20' },
  { id: 'rate', title: 'La rate', zoom: '×40' },
];

export const PARTS = {
  // ---------------- les organes ----------------
  o_moelle: { level: 'organes', n: 'Moelle osseuse', p: 7, d: [
    ['Organe central', 'Elle est située dans la cavité des os longs et dans les alvéoles de l’os spongieux. Elle représente 2 à 4 kg chez l’adulte. Les cellules souches sont logées dans les espaces entre les fibres conjonctivo-réticulaires (collagène de type III) formant un microenvironnement favorable à leur différenciation.'],
    ['T et B', 'La moelle osseuse donne, à partir de cellules souches lymphoïdes, des précurseurs des lymphocytes T qui vont subir un processus de maturation et de sélection au niveau du thymus, et des précurseurs des lymphocytes B qui vont rejoindre les zones B-dépendantes des organes lymphoïdes périphériques.'],
    ['Moelle jaune', 'Dans les territoires ne produisant pas de moelle hématopoïétique on trouve des adipocytes qui forment la moelle jaune ; elle héberge encore des cellules souches capables de refaire de la moelle hématogène si le besoin s’en fait sentir.'],
  ] },
  o_thymus: { level: 'organes', n: 'Thymus', dive: 'thymus', p: 7, d: [
    ['Thymus', 'Le thymus est constitué de 2 lobes accolés à la partie supérieure du médiastin antérieur. C’est le premier organe lymphoïde à se développer et il fonctionne dès le 6e mois de la vie fœtale. Il pèse 20 g à la naissance pour atteindre 40 g à la puberté.'],
    ['Involution', 'Il va involuer à l’âge adulte pour être remplacé par du tissu adipeux. Néanmoins, il ne disparaît pas totalement, il reste toujours des « grains thymiques ».'],
    ['Embryologie', 'Il se développe à la 4e semaine à partir de la 3e poche entoblastique de l’appareil branchial. Jusqu’à la fin du 2e mois il est formé par des cellules épithéliales d’origine entoblastique ; après, des cellules lymphoïdes le colonisent.'],
  ] },
  o_ganglions: { level: 'organes', n: 'Ganglions lymphatiques', dive: 'ganglion', p: 12, d: [
    ['Ganglions', 'Les ganglions lymphatiques sont des organes lymphoïdes réniformes disposés sur la circulation lymphatique. Ils sont au nombre de 500 à 1 000 dans l’organisme, une masse de 500 à 800 g ; leur taille est de l’ordre de quelques millimètres.'],
    ['Adénopathie', 'Certains de ces ganglions sont accessibles à la palpation s’ils augmentent de taille (adénopathie au niveau du cou, des aisselles, de l’aine).'],
  ] },
  o_lymphatiques: { level: 'organes', n: 'Vaisseaux lymphatiques', p: 6, d: [
    ['Échanges', 'Le sang et la lymphe permettent les échanges entre ces différents lieux et les tissus, ainsi que le déplacement des cellules immunitaires dans l’organisme.'],
  ] },
  o_rate: { level: 'organes', n: 'Rate', dive: 'rate', p: 16, d: [
    ['Rate', 'C’est le plus volumineux organe lymphoïde de l’organisme, situé sur le trajet de la circulation sanguine. À partir du 2e mois elle participe avec le foie à l’hématopoïèse ; cette caractéristique peut réapparaître à l’âge adulte dans un cadre pathologique.'],
    ['Fragilité', 'La finesse de la capsule et la charpente conjonctive très ténue sont responsables de la fragilité de la rate et de la facilité de rupture traumatique ; celle-ci étant très vascularisée, on aura une hémorragie interne importante.'],
  ] },
  o_malt: { level: 'organes', n: 'MALT : amygdales, plaques de Peyer', dive: 'follicule', p: 19, d: [
    ['MALT', 'Formations lymphoïdes associées aux muqueuses (Mucosa Associated Lymphoid Tissue). Elles colonisent les muqueuses à partir du 3e mois de développement formant des follicules (lymphocytes B) ou des tissus diffus. Dans le tube digestif on parle de GALT : amygdales, plaques de Peyer de l’intestin grêle, appendice iléo-cæcal, follicules du côlon.'],
    ['Immunoglobulines', 'Les amygdales produisent de l’immunoglobuline G (IgG) ; les autres produisent de l’immunoglobuline A (IgA). Les cellules M de l’épithélium intestinal des plaques de Peyer incorporent des antigènes endoluminaux qu’elles transfèrent aux cellules dendritiques.'],
  ] },

  // ---------------- le follicule ----------------
  f_centre: { level: 'follicule', n: 'Centre germinatif', p: 5, d: [
    ['Centre clair', 'Les follicules secondaires ont une périphérie sombre et une zone centrale claire appelée centre germinatif, riche en lymphocytes plus volumineux, activés.'],
    ['Composition', 'Le centre germinatif est composé de lymphocytes B engagés dans la différenciation en plasmocytes (au stade d’immunoblastes et de plasmoblastes appelés centroblastes) et de cellules dendritiques.'],
  ] },
  f_manteau: { level: 'follicule', n: 'Manteau (couronne)', p: 5, d: [
    ['Croissant', 'Zone colorée très sombre composée de lymphocytes B de petite taille très serrés ; elle forme un capuchon autour du centre clair qu’on appelle croissant ou manteau, développé du côté externe du nodule et entouré d’une couche de cellules dendritiques folliculaires.'],
  ] },
  f_cdf: { level: 'follicule', n: 'Cellules dendritiques folliculaires', p: 5, d: [
    ['Zones B', 'Les cellules dendritiques folliculaires sont présentes dans les zones B.'],
    ['CPAg', 'Les cellules présentatrices d’antigènes incorporent dans leur membrane les peptides provenant des antigènes et expriment ces peptides en association avec les molécules du CMH (CMH I → CD8 ; CMH II → CD4).'],
  ] },
  f_zoneT: { level: 'follicule', n: 'Zone T interfolliculaire', p: 5, d: [
    ['Lymphocytes T', 'Autour des follicules, le tissu lymphoïde est composé essentiellement de lymphocytes T.'],
    ['Lymphocytes T', 'Auxiliaires ou CD4, qui favorisent la réponse humorale en stimulant les B ; cytotoxiques (CD8), qui tuent les cellules tumorales ou infectées ; suppresseurs (CD8), qui inhibent la réponse humorale ; cellules NK.'],
  ] },
  f_trame: { level: 'follicule', n: 'Trame réticulée', p: 6, d: [
    ['Charpente', 'Le tissu lymphoïde possède une trame conjonctive dont les fibroblastes élaborent une charpente réticulée. Dans les organes lymphoïdes périphériques, la trame est faite de tissu conjonctif réticulé qui sert de charpente pour les cellules immunitaires.'],
  ] },

  // ---------------- le thymus ----------------
  t_capsule: { level: 'thymus', n: 'Capsule et cloisons', p: 8, d: [
    ['Lobulation incomplète', 'Le thymus est entouré d’une fine capsule périphérique constituée de tissu conjonctif lâche. À partir de cette capsule, des travées conjonctives s’enfoncent à l’intérieur du thymus, permettant une lobulation incomplète de chacun des lobes.'],
  ] },
  t_cortex: { level: 'thymus', n: 'Cortex', p: 8, d: [
    ['Cortex', 'Une zone périphérique corticale dense, très riche en cellules lymphocytaires.'],
    ['Thymocytes', 'Prolifération des lymphocytes et formation de clones de lymphocytes T dans la partie externe du cortex : grandes cellules blastiques en division accolées aux cellules réticulo-épithéliales nourricières.'],
  ] },
  t_medulla: { level: 'thymus', n: 'Médullaire', p: 8, d: [
    ['Médullaire', 'Une zone centrale médullaire plus claire, pauvre en cellules lymphocytaires. La médullaire n’est pas cloisonnée et laisse communiquer les lobes entre eux.'],
  ] },
  t_epitheliocytes: { level: 'thymus', n: 'Cellules réticulo-épithéliales', p: 9, d: [
    ['Stroma épithélial', 'Le thymus constitue une exception parmi les organes lymphoïdes puisque son stroma est épithélial, formé par les épithéliocytes : cellules étoilées avec de nombreux prolongements reliés par des desmosomes, qui entourent les thymocytes en cours de maturation. Les mailles sont larges dans le cortex et plus étroites dans la médullaire.'],
    ['Facteurs', 'La thymuline permet aux lymphocytes immatures d’exprimer leur récepteur de surface ; le facteur humoral thymique agit sur la prolifération des lymphocytes T CD8 ; la thymopoïétine favorise la différenciation des lymphocytes T.'],
  ] },
  t_hassall: { level: 'thymus', n: 'Corpuscules de Hassall', p: 9, d: [
    ['Bulbe d’oignon', 'Profondément dans la médullaire, les épithéliocytes s’organisent en corpuscules de Hassall : cellules épithéliales aplaties entassées en amas concentriques, où l’on assiste à une disparition du noyau et à l’apparition de granulations de kératohyaline et de tonofilaments. Leur nombre augmente avec l’âge.'],
  ] },
  t_macrophages: { level: 'thymus', n: 'Macrophages', p: 11, d: [
    ['Sentinelles', 'Appelés macrophages sentinelles, ils sont situés dans le cortex sous-capsulaire et assurent la phagocytose des lymphocytes morts par apoptose.'],
  ] },
  t_veinules: { level: 'thymus', n: 'Veinules post-capillaires', p: 12, d: [
    ['Homing', 'C’est au niveau des veinules post-capillaires de la jonction cortico-médullaire qu’on a le homing des lymphocytes immatures. Ces veinules comportent des cellules endothéliales cubiques non jointives qui possèdent des récepteurs spécifiques qui attirent les thymocytes.'],
    ['Pas de lymphatiques', 'À noter l’absence de toute circulation lymphatique dans le thymus.'],
  ] },
  t_barriere: { level: 'thymus', n: 'Barrière hémato-thymique', p: 12, d: [
    ['Capillaires du cortex', 'Le cortex est vascularisé uniquement par des capillaires de type continu avec membrane basale épaisse et gaine de cellules réticulaires, formant la barrière hémato-thymique qui empêche les antigènes du sang d’atteindre les lymphocytes T en cours de maturation.'],
    ['Composition', 'Cette barrière est formée par les cellules réticulo-épithéliales, la basale sur laquelle elles reposent, la gaine conjonctive qui entoure les capillaires, la basale des capillaires et l’endothélium.'],
  ] },

  // ---------------- le ganglion ----------------
  g_capsule: { level: 'ganglion', n: 'Capsule', p: 13, d: [
    ['Haricot', 'Ils ont une forme de haricot avec une capsule conjonctive en périphérie qui émet des cloisons incomplètes à direction radiaire.'],
  ] },
  g_afferents: { level: 'ganglion', n: 'Lymphatiques afférents', p: 14, d: [
    ['Bord convexe', 'Les lymphatiques afférents qui abordent le bord convexe de la capsule sont munis de valvules et ne permettent l’écoulement de la lymphe que dans le sens afférent, dans le ganglion.'],
  ] },
  g_sinus: { level: 'ganglion', n: 'Sinus lymphatiques', p: 14, d: [
    ['Sinus', 'La lymphe circule au départ dans le sinus périphérique ou marginal situé sous la capsule, puis elle est distribuée dans des sinus radiaires qui cheminent le long des cloisons conjonctives radiaires ; dans la médullaire, les sinus forment un réseau de sinus médullaires.'],
    ['Paroi', 'La paroi des sinus est bordée par des cellules réticulées non jointives à capacité phagocytaire. Le courant lymphatique est considérablement ralenti par le réseau de fibres réticulées qui grillagent les voies lymphatiques.'],
  ] },
  g_cortex: { level: 'ganglion', n: 'Zone corticale externe (follicules)', dive: 'follicule', p: 14, d: [
    ['Follicules', 'Les lymphocytes sont organisés en follicules entourés par un tissu interfolliculaire en nappe. Les follicules sont primaires ou le plus souvent secondaires à centre clair (lymphocytes B, quelques lymphocytes T auxiliaires, des cellules dendritiques folliculaires).'],
  ] },
  g_paracortex: { level: 'ganglion', n: 'Zone paracorticale', p: 14, d: [
    ['Zone T', 'Située entre le cortex et la médullaire, elle est constituée d’un tapis de lymphocytes T et de cellules présentatrices d’antigènes.'],
    ['Veinules', 'Elle est riche en veinules post-capillaires qui présentent un endothélium haut permettant le homing des lymphocytes. Ces veinules convergent vers la veine du hile.'],
  ] },
  g_medulla: { level: 'ganglion', n: 'Médullaire (cordons)', p: 15, d: [
    ['Cordons', 'Elle est formée de cordons médullaires irréguliers séparés par le réseau des sinus médullaires. Les cordons sont constitués essentiellement par des lymphocytes B, des plasmocytes et des macrophages.'],
  ] },
  g_hile: { level: 'ganglion', n: 'Hile et lymphatique efférent', p: 13, d: [
    ['Hile', 'Un bord concave ou hile, marqué par le départ d’un ou 2 lymphatiques efférents et la présence de vaisseaux sanguins artériels et veineux. Dans la région du hile, le réseau des sinus médullaires conflue en un seul vaisseau lymphatique valvulé qui va quitter le ganglion vers un autre.'],
  ] },

  // ---------------- la rate ----------------
  r_capsule: { level: 'rate', n: 'Capsule et travées', p: 16, d: [
    ['Charpente', 'La rate est entourée par une capsule conjonctive fine, fibro-élastique, épaissie au niveau du hile. À partir de cette capsule partent des travées très courtes qui sont le support de la vascularisation. Cette charpente est complétée par un important réseau de tissu réticulé.'],
  ] },
  r_trabeculaire: { level: 'rate', n: 'Artère trabéculaire', p: 17, d: [
    ['Artères', 'Les branches de l’artère splénique donnent des artères trabéculaires qui circulent dans les travées conjonctives. Il en naît de petites artères, les artères centrales, qui pénètrent dans le parenchyme splénique.'],
  ] },
  r_manchon: { level: 'rate', n: 'Manchon périartériel (PALS)', p: 18, d: [
    ['Zone T', 'Les artères pulpaires s’entourent d’un manchon de tissu lymphoïde : le manchon péri-artériel (petits lymphocytes T et cellules présentatrices d’antigène).'],
  ] },
  r_malpighi: { level: 'rate', n: 'Corpuscule de Malpighi', p: 18, d: [
    ['Follicule', 'Le manchon, par endroits, se transforme en follicules lymphoïdes primaires ou secondaires, organisés autour d’un vaisseau : le corpuscule de Malpighi (couronne interne de lymphocytes B, couronne externe de lymphocytes T).'],
    ['Pulpe blanche', 'Les manchons périartériolaires, T-dépendants, et les corpuscules de Malpighi, B-dépendants, constituent la pulpe blanche de la rate.'],
  ] },
  r_penicillees: { level: 'rate', n: 'Artérioles pénicillées', p: 18, d: [
    ['Bouquet', 'L’extrémité de l’artère pulpaire donne une espèce de bouquet d’artères : les artérioles pénicillées.'],
  ] },
  r_billroth: { level: 'rate', n: 'Cordons de Billroth', p: 18, d: [
    ['Cordons', 'Ce sont des cordons cellulaires organisés sur une charpente de tissu réticulé. Les mailles sont occupées par des cellules lymphoïdes (lymphocytes B, plasmocytes), des macrophages et des éléments figurés du sang (GR, plaquettes, polynucléaires).'],
  ] },
  r_sinus: { level: 'rate', n: 'Sinus veineux (capillaires sinusoïdes)', p: 19, d: [
    ['Sinusoïdes', 'Ce sont des capillaires dont le diamètre est large et les cellules endothéliales non jointives, doublées de cellules bordantes macrophagiques à fonction phagocytaire. Ils confluent et forment les veinules pulpaires, puis trabéculaires, pour rejoindre enfin la veine splénique.'],
  ] },
  r_marginale: { level: 'rate', n: 'Zone marginale', p: 19, d: [
    ['Entre les deux pulpes', 'La zone marginale reçoit une grande partie du sang pénétrant la rate par la majorité des branches collatérales des artères centrales. Elle présente une zone majeure pour les différenciations cellulaires et la concentration des antigènes (macrophages, lymphocytes B, plasmocytes et cellules sanguines).'],
  ] },
};

export const MECHANISMS = [
  { id: 'organes', level: 'organes', title: 'Organes centraux et périphériques', steps: [
    { p: 6, part: 'o_moelle', show: 'moelle', t: 'Les organes lymphoïdes centraux (primaires), qui produisent les lymphocytes — la moelle osseuse et le thymus — assurent la multiplication et la différenciation des cellules souches indépendamment de tout contact antigénique.' },
    { p: 7, part: 'o_thymus', show: 'thymus', t: 'Des précurseurs des lymphocytes T vont subir un processus de maturation et de sélection au niveau du thymus avant de rejoindre les zones T-dépendantes des organes lymphoïdes secondaires. Ils seront responsables de l’immunité cellulaire.' },
    { p: 7, part: 'o_ganglions', show: 'b', t: 'Des précurseurs des lymphocytes B vont rejoindre les zones B-dépendantes des organes lymphoïdes périphériques. Les lymphocytes B, en se différenciant en plasmocytes, sont responsables de l’immunité humorale.' },
    { p: 6, part: 'o_lymphatiques', show: 'recirculation', t: 'Les organes lymphoïdes périphériques (secondaires) — le MALT, les ganglions lymphatiques, la rate — sont le lieu des réactions immunitaires. Le sang et la lymphe permettent les échanges entre ces différents lieux et les tissus.' },
  ] },
  { id: 'follicule', level: 'follicule', title: 'Du follicule primaire au plasmocyte', steps: [
    { p: 5, part: 'f_manteau', show: 'primaire', t: 'Dans les follicules primaires la densité cellulaire est homogène, formée de petits lymphocytes étroitement tassés ne présentant pas de signes de prolifération.' },
    { p: 5, part: 'f_cdf', show: 'antigene', t: 'Les cellules présentatrices d’antigènes incorporent dans leur membrane les peptides provenant des antigènes et expriment ces peptides en association avec les molécules du CMH.' },
    { p: 5, part: 'f_centre', show: 'secondaire', t: 'Les follicules secondaires ont une périphérie sombre et une zone centrale claire appelée centre germinatif, riche en lymphocytes plus volumineux, activés.' },
    { p: 4, part: 'f_centre', show: 'plasmocytes', t: 'Les lymphocytes B sont responsables de la réponse humorale : ils sécrètent les anticorps, après différenciation en plasmocytes.' },
  ] },
  { id: 'selection', level: 'thymus', title: 'La maturation des thymocytes', steps: [
    { p: 10, part: 't_veinules', show: 'entree', t: 'Les lymphoblastes et prolymphocytes provenant de la moelle osseuse arrivent du sang grâce à un peptide chimiotactique (thymotaxine) sécrété par les cellules réticulo-épithéliales sous-corticales.' },
    { p: 10, part: 't_cortex', show: 'proliferation', t: 'Prolifération des lymphocytes et formation de clones de lymphocytes T dans la partie externe du cortex : grandes cellules blastiques en division accolées aux cellules réticulo-épithéliales nourricières.' },
    { p: 10, part: 't_epitheliocytes', show: 'migration', t: 'Maturation et différenciation des thymocytes au fur et à mesure qu’ils migrent vers la profondeur, avec apparition des récepteurs CD4 et CD8 et des récepteurs servant à reconnaître les antigènes (TCR).' },
    { p: 11, part: 't_macrophages', show: 'selection', t: 'À la jonction cortico-médullaire, sélection des lymphocytes immunocompétents ; élimination des lymphocytes T qui pourraient reconnaître les molécules du soi. Les 98 % des lymphocytes meurent par apoptose, phagocytés par les macrophages.' },
    { p: 11, part: 't_medulla', show: 'sortie', t: '2 % des lymphocytes passent dans la médullaire et quittent le thymus vers la circulation générale pour coloniser ensuite les organes lymphoïdes périphériques.' },
    { p: 12, part: 't_barriere', show: 'barriere', t: 'La barrière hémato-thymique empêche les antigènes du sang d’atteindre les lymphocytes T en cours de maturation.' },
  ] },
  { id: 'lymphe', level: 'ganglion', title: 'Le ganglion, filtre de la lymphe', steps: [
    { p: 14, part: 'g_afferents', show: 'afferents', t: 'Les lymphatiques afférents, munis de valvules, abordent le bord convexe ; la lymphe circule dans le sinus marginal, puis dans les sinus radiaires, puis dans les sinus médullaires, et quitte le ganglion par le lymphatique efférent du hile.' },
    { p: 15, part: 'g_sinus', show: 'filtration', t: 'Le ganglion joue le rôle de filtre immunologique de la lymphe. La filtration mécanique est assurée par les fibres grillagées qui traversent la lumière des sinus ; ces fibres sont le support de macrophages qui jouent le rôle de filtre biologique en captant les antigènes apportés par la lymphe.' },
    { p: 15, part: 'g_paracortex', show: 'homing', t: 'À sa sortie du ganglion, la lymphe s’enrichit en lymphocytes (20 à 75 fois), dont 98 % sont des lymphocytes recirculants arrivés par voie sanguine par les veinules post-capillaires.' },
    { p: 16, part: 'g_paracortex', show: 'cellulaire', t: 'Si la réponse immunitaire est de type cellulaire, on a une augmentation de la taille de la zone paracorticale.' },
    { p: 16, part: 'g_cortex', show: 'humorale', t: 'Dans la réponse de type humoral il y a prolifération des follicules de la corticale. Les plasmocytes activés dans les cordons médullaires sécrètent des anticorps dans la lymphe qui finissent par atteindre la circulation sanguine.' },
  ] },
  { id: 'circulation', level: 'rate', title: 'Le sang dans la rate', steps: [
    { p: 17, part: 'r_trabeculaire', show: 'arteres', t: 'Le parenchyme splénique est organisé autour des vaisseaux sanguins. Les branches de l’artère splénique donnent des artères trabéculaires, puis des artères centrales qui pénètrent dans le parenchyme.' },
    { p: 19, part: 'r_marginale', show: 'marginale', t: 'Entre les deux pulpes, la zone marginale reçoit une grande partie du sang pénétrant la rate par la majorité des branches collatérales des artères centrales.' },
    { p: 18, part: 'r_sinus', show: 'ferme', t: 'Certaines branches pénicillées sont suivies de capillaires sinusoïdes, très dilatables, qui confluent et forment les veinules pulpaires, puis trabéculaires, pour rejoindre enfin la veine splénique : c’est le circuit fermé.' },
    { p: 18, part: 'r_billroth', show: 'ouvert', t: 'Mais la plupart (entre 60 et 70 %) des autres branches pénicillées s’arrêtent brutalement : c’est un circuit ouvert. Le sang se déverse dans les cordons de Billroth.' },
    { p: 19, part: 'r_sinus', show: 'macrophages', t: 'Les cellules endothéliales des sinus sont doublées de cellules bordantes macrophagiques à fonction phagocytaire. La lumière des capillaires sinusoïdes de la rate contient, en plus des cellules sanguines, des macrophages et des plasmocytes.' },
  ] },
];

export const INTRO = [
  'Le tissu lymphoïde assure le stockage, la différenciation et la prolifération des lymphocytes. Il peut être diffus, situé dans le chorion des muqueuses, ou former des follicules. Il est composé de lymphocytes T et B situés dans des zones propres et de cellules qui permettent la réponse immunitaire.',
  'Le système immunitaire repose sur les organes lymphoïdes centraux (moelle osseuse, thymus), qui produisent les lymphocytes, et périphériques (MALT, ganglions lymphatiques, rate), qui sont le lieu des réactions immunitaires.',
];
