// Le système respiratoire, PCEM2 — every word is Pr Nozha Chakroun's, from
// her course «Le système respiratoire» (Histologie spéciale, Faculté de
// médecine de Nouakchott). Sentences are copied, not rewritten; only spelling
// slips are mended («Reissessen» stays as the course writes it). `p` is the
// page of the course.

export const SOURCE = 'Pr N. Chakroun — Le système respiratoire, PCEM2';

export const LEVELS = [
  { id: 'arbre', title: "L'arbre respiratoire", zoom: '×1' },
  { id: 'paroi', title: 'La paroi', zoom: '×20', variants: [
    { id: 'trachee', title: 'Trachée' },
    { id: 'bronche', title: 'Bronche' },
    { id: 'bronchiole', title: 'Bronchiole' },
  ] },
  { id: 'epithelium', title: "L'épithélium respiratoire", zoom: '×1000' },
  { id: 'acinus', title: "L'acinus pulmonaire", zoom: '×100' },
  { id: 'septum', title: 'Le septum interalvéolaire', zoom: '×5000' },
];

export const PARTS = {
  // ---------------- l'arbre ----------------
  a_nez: { level: 'arbre', n: 'Fosses nasales', p: 3, d: [
    ['Fosses nasales', 'Au nombre de deux, séparées par la cloison nasale et situées au niveau de la face, elles commencent au niveau de l’orifice narinaire, se poursuivent par le vestibule puis par les fosses nasales proprement dites, pour se terminer au niveau des choanes.'],
    ['Cornets', 'Les cornets sont des lames osseuses provenant des parois latérales des fosses nasales et recouverts de muqueuse. Les cornets sont un dispositif anatomique d’augmentation de surface particulièrement efficace. Au niveau des fosses nasales coexistent 3 types de muqueuses : respiratoire, olfactive et vestibulaire.'],
    ['Muqueuse vestibulaire', 'L’épithélium vestibulaire est un épithélium pavimenteux stratifié, non kératinisé, ou épithélium épidermoïde. Le chorion contient des follicules pileux, à l’origine des vibrisses, qui constituent « une grille protectrice » contre les grosses particules.'],
    ['Lacs sanguins', 'Des plexus vasculaires artériel et veineux : cette structure est caractéristique de la muqueuse des fosses nasales et des sinus. Les vaisseaux dilatés constituent de véritables lacs sanguins, véritables radiateurs thermiques.'],
    ['Muqueuse olfactive', 'La muqueuse olfactive est composée d’un épithélium neuro-sensoriel responsable de l’olfaction. Cette muqueuse est restreinte au toit des fosses nasales. La cellule olfactive est un neurone bipolaire ; son dendrite se termine par la vésicule olfactive, coiffée d’une touffe de cils olfactifs non mobiles ; ses axones forment les filets du nerf olfactif. Le chorion présente les glandes de Bowman, à sécrétion séreuse.'],
  ] },
  a_pharynx: { level: 'arbre', n: 'Pharynx', p: 6, d: [
    ['Carrefour aéro-digestif', 'Le pharynx est le carrefour aéro-digestif. Il est constitué d’une armature recouverte de muqueuse.'],
    ['Trois parties', 'Le rhinopharynx n’est en contact qu’avec un seul fluide, l’air : la muqueuse sera de type respiratoire. L’oropharynx est en contact avec de l’air et le bol alimentaire : l’épithélium respiratoire est remplacé par un épithélium de type épidermoïde. Le laryngopharynx fait partie intégrante du tube digestif : sa muqueuse sera le prolongement de la muqueuse œsophagienne.'],
    ['Amygdales', 'Les éléments du MALT sont surdéveloppés au niveau du pharynx, formant des quasi-organes lymphoïdes secondaires, les amygdales, disposées en cercle entourant l’oropharynx : l’anneau amygdalien de Waldeyer.'],
  ] },
  a_larynx: { level: 'arbre', n: 'Larynx', p: 7, d: [
    ['Deux fonctions', 'Le larynx est un organe qui participe à la fois à l’axe aérien et à la phonation. Son armature est fibro-musculo-cartilagineuse.'],
    ['Cartilages', '3 cartilages hyalins — le thyroïde, le cricoïde, seul anneau complet de l’axe aérien, et les aryténoïdes — et 1 cartilage élastique : l’épiglotte, dont le limbe forme un couvercle obstruant l’orifice aérien au cours de la déglutition, évitant les accidents de fausse route.'],
    ['Cordes vocales', 'Les plis vestibulaires (fausses cordes vocales) sont tapissés par la muqueuse respiratoire. Les plis vocaux font saillie dans la colonne d’air et sont soumis à des contraintes particulières au cours de la phonation : l’épithélium est de type épidermoïde. Leur chorion est occupé par le ligament vocal et le muscle vocal ; il ne dispose pas de glandes, de MALT et de lymphatiques.'],
  ] },
  a_trachee: { level: 'arbre', n: 'Trachée', dive: 'paroi', variant: 'trachee', p: 8, d: [
    ['Trachée', 'C’est un tube flexible de 11 cm de long et 2 cm de large, formé de 16 à 20 anneaux cartilagineux incomplets. Elle se termine en donnant naissance aux deux bronches souches.'],
    ['Paroi', 'Sa paroi est constituée d’une muqueuse respiratoire, d’une tunique moyenne fibro-myo-cartilagineuse et d’une adventice.'],
  ] },
  a_souches: { level: 'arbre', n: 'Bronches souches', dive: 'paroi', variant: 'bronche', p: 11, d: [
    ['Bronches souches', 'Elles ont une structure identique à celle de la trachée, leur dimension est moindre et l’armature cartilagineuse comprend des anneaux entiers.'],
  ] },
  a_bronches: { level: 'arbre', n: 'Arbre bronchique', dive: 'paroi', variant: 'bronche', p: 12, d: [
    ['Divisions', 'Les poumons reçoivent par le hile les bronches souches qui donnent les bronches lobaires puis les bronches segmentaires et sous-segmentaires, qui se divisent en bronchioles de moins de 1 mm de diamètre. Ces bronchioles donnent après des divisions successives les bronchioles terminales (diamètre < 0,5 mm).'],
    ['Portion respiratoire', 'Chaque bronchiole terminale se divise en bronchioles respiratoires qui représentent le premier segment de la portion respiratoire du poumon. Chaque bronchiole respiratoire s’ouvre dans un acinus pulmonaire composé des canaux et des sacs alvéolaires.'],
  ] },
  a_poumons: { level: 'arbre', n: 'Poumons', dive: 'acinus', p: 11, d: [
    ['Lobes', 'À droite, il existe 3 lobes : le lobe supérieur (3 segments), le lobe moyen (2 segments) et le lobe inférieur (5 segments). Le poumon gauche comporte 2 lobes : le lobe supérieur (5 segments) et le lobe inférieur (5 segments).'],
    ['Lobules et acini', 'Les segments sont subdivisés en lobules séparés par de fines cloisons conjonctives élastiques ou septas lobulaires. Chaque lobule, en forme de pyramide, mesure 2 à 2,5 cm de grand axe. Les lobules sont formés par les acini qui représentent les unités morphofonctionnelles des poumons.'],
  ] },
  a_plevre: { level: 'arbre', n: 'Plèvre', p: 19, d: [
    ['Séreuse', 'La plèvre est une séreuse. Comme toutes les séreuses, elle est constituée de 2 feuillets séparés par un espace virtuel, dans lequel se trouve un liquide. Le liquide pleural a pour but de favoriser le glissement entre les deux feuillets.'],
    ['Structure', 'La séreuse pleurale est constituée par le mésothélium qui repose sur une lame basale qui le sépare du conjonctif sous-mésothélial de type lâche.'],
  ] },

  // ---------------- la paroi ----------------
  p_epithelium: { level: 'paroi', n: 'Épithélium', dive: 'epithelium', p: 9, d: [
    ['Changement', 'Au cours des divisions successives des bronches et des bronchioles, l’épithélium se transforme progressivement en épithélium cylindrique simple puis cubique simple, dépourvu de cellules caliciformes et de cellules ciliées.'],
  ], v: {
    trachee: [['Respiratoire', 'L’épithélium de la muqueuse est de type respiratoire, pseudostratifié et cilié avec des cellules caliciformes, de rares cellules basales et des cellules ciliées.']],
    bronche: [['Respiratoire', 'La muqueuse comporte un épithélium de type respiratoire, dont les cellules caliciformes et ciliées se raréfient progressivement.']],
    bronchiole: [['Cylindrique puis cubique', 'L’épithélium est cylindrique simple puis devient cubique renfermant initialement des cellules ciliées qui laissent progressivement place aux cellules de Clara.'],
      ['Cellules de Clara', 'Les cellules de Clara sont pyramidales avec un pôle saillant garni de microvillosités irrégulières. Ces cellules produisent des lipides et des protéines.']],
  } },
  p_chorion: { level: 'paroi', n: 'Chorion', p: 10, d: [
    ['Chorion', 'Le chorion s’amincit et perd progressivement les glandes exocrines.'],
  ], v: {
    trachee: [['Chorion', 'Le chorion de la muqueuse est très riche en tissu élastique ; il renferme des vaisseaux sanguins et lymphatiques et des lymphocytes diffus ou associés en follicules ; ils sécrètent des IgA qui se fixent à la surface de l’épithélium.']],
    bronche: [['Chorion', 'Le chorion est riche en fibres élastiques et renferme des vaisseaux sanguins et lymphatiques ainsi que des cellules lymphoïdes isolées ou organisées en petits follicules. Il s’amincit graduellement pour être réduit dans les petites bronches à une simple lame élastique.']],
    bronchiole: [['Lumière festonnée', 'La lumière est festonnée formant des replis liés à la présence de fibres élastiques dans le chorion.']],
  } },
  p_glandes: { level: 'paroi', only: ['trachee', 'bronche'], n: 'Glandes séro-muqueuses', p: 10, d: [
    ['Glandes', 'Des glandes tubuloacineuses, séromuqueuses localisées dans la partie postérieure de la trachée en avant du muscle trachéal ainsi que dans les espaces intercartilagineux.'],
    ['Mucus', 'Le mucus forme un revêtement continu tapissant toutes les voies de conduction. Il provient essentiellement des glandes du chorion. Il joue un rôle très important dans le piégeage des particules et l’humidification de l’air inspiré.'],
  ] },
  p_cartilage: { level: 'paroi', only: ['trachee', 'bronche'], n: 'Cartilage', p: 11, d: [
    ['Rôle', 'Le cartilage assure la béance des conduits, ce qui est indispensable à ce niveau de l’arbre bronchique. L’armature cartilagineuse se fragmente progressivement jusqu’à sa disparition totale dans les bronchioles.'],
  ], v: {
    trachee: [['Fer à cheval', 'La tunique moyenne comporte des anneaux cartilagineux incomplets en forme de fer à cheval ouverts à l’arrière. Les espaces compris entre les anneaux sont occupés par un tissu conjonctif dense.']],
    bronche: [['Îlots', 'La sous-muqueuse comporte des amas de cartilages hyalins qui sont fragmentés en îlots cartilagineux reliés entre eux par le tissu conjonctif fibreux et les fibres musculaires lisses. Cette disposition autorise une souplesse tridimensionnelle compatible avec les mouvements du poumon lors des cycles respiratoires, tout en préservant la béance des voies aériennes.']],
  } },
  p_muscle: { level: 'paroi', n: 'Muscle lisse', p: 11, d: [
    ['Broncho-constricteur', 'Les fibres musculaires lisses constituent un muscle broncho-constricteur, responsable du tonus broncho-constricteur.'],
  ], v: {
    trachee: [['Muscle trachéal', 'Les extrémités dorsales des anneaux sont réunies par des faisceaux de muscle lisse.']],
    bronche: [['Muscle de Reissessen', 'La musculeuse est formée de fibres musculaires lisses qui forment une couche circonférentielle spiralée, le muscle de Reissessen.']],
    bronchiole: [['Fibres annulaires', 'La paroi des bronchioles est mince et formée d’une muqueuse délimitée par quelques fibres musculaires annulaires et par une couche péribronchiolaire, fibroélastique mince. L’armature est caractérisée par l’absence, par définition, d’éléments cartilagineux.']],
  } },
  p_adventice: { level: 'paroi', n: 'Adventice', p: 11, d: [
    ['Mésenchyme axial', 'Le mésenchyme axial, tissu conjonctif soutenant l’arbre bronchique dans lequel circulent vaisseaux et nerfs, constitue l’adventice.'],
  ], v: {
    trachee: [['Adventice trachéale', 'Elle est constituée d’un tissu conjonctivo-adipeux lâche contenant des vaisseaux et des nerfs.']],
    bronche: [['Gaine péribronchique', 'La gaine conjonctive péribronchique externe est une mince couche de tissu conjonctif dense contenant des vaisseaux sanguins et lymphatiques et des filets nerveux non myélinisés.']],
    bronchiole: [['Couche péribronchiolaire', 'Une couche péribronchiolaire, fibroélastique mince.']],
  } },
  p_artere: { level: 'paroi', n: 'Artère bronchique', p: 18, d: [
    ['Circulation nutritive', 'Les artères bronchiques naissent de l’aorte ou des artères intercostales, donc de la grande circulation. Elles conduisent du sang oxygéné et nutritif (10 % du sang pénétrant dans les poumons), à haute pression (120/80 mm de mercure). Elles sont de type musculaire et suivent les ramifications des bronches.'],
  ] },

  // ---------------- l'épithélium ----------------
  e_ciliees: { level: 'epithelium', n: 'Cellules ciliées', p: 9, d: [
    ['Cellules ciliées', 'Cylindriques, sont majoritaires. Leur noyau est situé dans la partie basale alors que l’appareil de Golgi, les mitochondries et les lysosomes occupent la zone supranucléaire.'],
    ['Cils', 'Dans la partie apicale de la cellule sont alignés les corpuscules basaux qui se prolongent par les cils vibratiles ; ceux-ci battent dans la lumière en direction du larynx.'],
  ] },
  e_caliciformes: { level: 'epithelium', n: 'Cellules caliciformes', p: 9, d: [
    ['Mucigène', 'Les cellules caliciformes sont dispersées dans l’épithélium. Elles élaborent du mucigène riche en glycoprotéines ; ce mucigène participe avec les sécrétions glandulaires du chorion à la formation du mucus.'],
  ] },
  e_basales: { level: 'epithelium', n: 'Cellules basales', p: 9, d: [
    ['Cellules basales', 'Elles sont de forme ovalaire ou pyramidale et situées entre les pôles basaux des cellules ciliées ; elles renferment peu d’organites. Elles représentent un tiers des cellules épithéliales.'],
  ] },
  e_brosse: { level: 'epithelium', n: 'Cellules à brosse', p: 10, d: [
    ['Cellules à brosse', 'Ce sont des cellules prismatiques dont le pôle apical riche en courtes microvillosités atteint la lumière. Ces cellules ne sont identifiables qu’en microscopie électronique.'],
  ] },
  e_chromaffines: { level: 'epithelium', n: 'Cellules chromaffines', p: 10, d: [
    ['Endocrines', 'Peu nombreuses. Elles contiennent des granulations sécrétoires regroupées au pôle basal en regard des vaisseaux sanguins du chorion et contenant des hormones polypeptidiques et des neuromédiateurs.'],
    ['Corps neuroépithéliaux', 'Certaines cellules se groupent pour former des corps neuroépithéliaux qui sont des chémorécepteurs sensibles aux variations de teneur en O₂ et en CO₂ de l’air.'],
  ] },
  e_mucus: { level: 'epithelium', n: 'Mucus', p: 10, d: [
    ['Tapis', 'Le mucus forme un revêtement continu tapissant toutes les voies de conduction. Il provient essentiellement des glandes du chorion. Il joue un rôle très important dans le piégeage des particules et l’humidification de l’air inspiré.'],
  ] },
  e_chorion: { level: 'epithelium', n: 'Chorion et glande', p: 10, d: [
    ['Chorion', 'Le chorion est très riche en tissu élastique ; il renferme des vaisseaux sanguins et lymphatiques, des lymphocytes qui sécrètent des IgA, et des glandes tubuloacineuses séromuqueuses.'],
  ] },

  // ---------------- l'acinus ----------------
  c_bronchiole: { level: 'acinus', n: 'Bronchiole respiratoire', p: 15, d: [
    ['Bronchiole respiratoire', 'Elles font suite aux bronchioles terminales. Chez l’homme, il existe 3 générations de bronchioles respiratoires. Elles comportent quelques alvéoles qui s’ouvrent dans leur lumière.'],
    ['Paroi', 'La paroi comporte un épithélium cubique simple dépourvu de cellules ciliées et reposant sur un chorion contenant quelques cellules musculaires lisses.'],
  ] },
  c_canal: { level: 'acinus', n: 'Canal alvéolaire', p: 15, d: [
    ['Canaux alvéolaires', 'Chaque bronchiole respiratoire se subdivise en une dizaine de canaux alvéolaires dont la paroi est formée par la juxtaposition d’alvéoles séparés par des petites saillies, les bourrelets d’insertion alvéolaire.'],
  ] },
  c_bourrelets: { level: 'acinus', n: 'Bourrelets d’insertion', p: 15, d: [
    ['Bourrelets', 'Ces bourrelets comportent un axe conjonctivo-musculaire contenant des fibres de collagène et élastiques et de rares cellules musculaires lisses. Ils sont recouverts d’un épithélium pavimenteux ou cubique bas.'],
  ] },
  c_alveoles: { level: 'acinus', n: 'Sacs alvéolaires et alvéoles', dive: 'septum', p: 15, d: [
    ['Sacs alvéolaires', 'Après deux ou trois bifurcations, le canal alvéolaire final s’ouvre dans des sacs alvéolaires. Chaque sac alvéolaire comporte des alvéoles juxtaposés dépourvus de bourrelets alvéolaires, leur nombre est estimé chez l’homme à 150 millions par poumon. La surface alvéolaire est évaluée à 100 m².'],
    ['Au microscope optique', 'Les alvéoles apparaissent comme des petites cavités arrondies ou polyédriques, de 100 à 300 µm de diamètre.'],
  ] },
  c_capillaires: { level: 'acinus', n: 'Réseau capillaire alvéolaire', dive: 'septum', p: 18, d: [
    ['Hématose', 'Les branches terminales de l’artère pulmonaire s’achèvent dans les sacs alvéolaires où se forment de vastes réseaux capillaires, siège principal de l’hématose.'],
  ] },
  c_art_pulm: { level: 'acinus', n: 'Artère pulmonaire', p: 18, d: [
    ['Circulation fonctionnelle', 'Les artères pulmonaires apportent aux poumons plus de 90 % de leur irrigation sous forme de sang de type veineux, peu oxygéné, perfusé sous basse pression (25/5 mm de mercure).'],
    ['Centrolobulaires', 'Les artères pulmonaires suivent étroitement l’arbre bronchique et ses ramifications ; les artères sont toujours centrolobulaires au contact de l’arbre bronchique.'],
  ] },
  c_vein_pulm: { level: 'acinus', n: 'Veine pulmonaire', p: 18, d: [
    ['Périlobulaires', 'Les réseaux capillaires alvéolaires se prolongent par des veinules et des veines qui confluent vers les veines pulmonaires. La particularité topographique des veines pulmonaires est de cheminer dans les cloisons conjonctives périlobulaires, à distance des artères.'],
  ] },
  c_art_bronch: { level: 'acinus', n: 'Artère bronchique', p: 18, d: [
    ['Circulation nutritive', 'Les artères bronchiques se terminent au niveau des bronchioles respiratoires. À leur extrémité distale, elles forment des réseaux capillaires communiquant avec ceux qui sont issus des artères pulmonaires.'],
  ] },

  // ---------------- le septum ----------------
  s_pneumo1: { level: 'septum', n: 'Pneumocytes I', p: 16, d: [
    ['Aplatis', 'Le septum interalvéolaire est tapissé de part et d’autre d’un épithélium pavimenteux formé de deux types de cellules épithéliales, les pneumocytes I aplatis et les pneumocytes II, de forme pyramidale.'],
    ['En ME', 'Le pneumocyte I a une structure similaire à la cellule endothéliale. Le cytoplasme comporte de nombreuses vésicules d’endocytose.'],
  ] },
  s_pneumo2: { level: 'septum', n: 'Pneumocytes II', p: 16, d: [
    ['En ME', 'Le pneumocyte II est recouvert en partie par les extrémités des pneumocytes I. La membrane plasmique apicale possède des microvillosités courtes. Le cytoplasme est riche en organites et contient des grains de sécrétion de structure lamellaire.'],
    ['Surfactant', 'Ils contiennent des phospholipides et des protéines entrant dans la composition du surfactant.'],
  ] },
  s_surfactant: { level: 'septum', n: 'Surfactant', p: 16, d: [
    ['Film lipidique', 'La cavité alvéolaire est tapissée par le surfactant qui forme un film lipidique dont le rôle est la diminution de la tension superficielle. Par ses propriétés tensioactives il facilite la réexpansion des alvéoles au cours de l’inspiration.'],
    ['Structure', 'Le surfactant forme à la surface de l’épithélium alvéolaire une couche épaisse lipoprotéique comportant des structures lamellaires élaborées par les pneumocytes II. La couche superficielle est formée de phospholipides disposés en une couche monomoléculaire.'],
  ] },
  s_capillaire: { level: 'septum', n: 'Capillaire', p: 17, d: [
    ['Endothélium continu', 'Les vaisseaux sanguins contenus dans l’espace septal sont des capillaires et des veinules. La paroi des capillaires est formée d’un endothélium continu reposant sur une membrane basale continue.'],
  ] },
  s_barriere: { level: 'septum', n: 'Barrière air-sang', p: 17, d: [
    ['3 µm', 'Cette paroi forme avec l’épithélium alvéolaire la barrière air-sang qui a une épaisseur de 3 µm et qui est formée par : les prolongements des pneumocytes I, une membrane basale épaisse résultant de la fusion des membranes des épithéliums alvéolaire et endothélial, les prolongements cellulaires des cellules endothéliales.'],
  ] },
  s_espace: { level: 'septum', n: 'Espace septal', p: 15, d: [
    ['Conjonctif', 'L’épithélium repose sur une membrane basale continue qui le sépare de l’espace septal occupé par un tissu conjonctif riche en fibres conjonctives collagène et élastiques et en cellules conjonctives et des cellules de défense. L’espace septal renferme également un réseau capillaire très développé.'],
    ['Pas de lymphatiques', 'Il n’existe pas de vaisseaux lymphatiques dans l’espace septal alvéolaire.'],
  ] },
  s_macrophage: { level: 'septum', n: 'Cellule à poussières', p: 16, d: [
    ['Macrophage', 'La cavité alvéolaire contient des cellules mobiles, les cellules à poussières qui sont des macrophages originaires des monocytes sanguins.'],
  ] },
};

export const MECHANISMS = [
  { id: 'air', level: 'arbre', title: 'Conduction et échange', steps: [
    { p: 3, part: 'a_nez', show: 'conduction', t: 'La fonction principale de l’appareil respiratoire est d’assurer les échanges des gaz respiratoires entre l’air et le sang. Par définition, ceci correspond à l’HÉMATOSE.' },
    { p: 3, part: 'a_trachee', show: 'conduction', t: 'L’appareil respiratoire est structuré en deux grands types d’éléments : une zone de CONDUCTION destinée à conduire les deux fluides (air et sang) et une zone d’ÉCHANGE, représentée par les alvéoles pulmonaires.' },
    { p: 3, part: 'a_bronches', show: 'arbre', t: 'Les voies aériennes intrapulmonaires se divisent dans les poumons en bronches lobaires puis en bronches segmentaires. Celles-ci se divisent ensuite en bronches de plus en plus petites se terminant par des bronchioles terminales.' },
    { p: 3, part: 'a_poumons', show: 'echange', t: 'La partie respiratoire contient des bronchioles respiratoires qui se divisent en canaux et sacs alvéolaires composés de très nombreux alvéoles, lieu des échanges gazeux entre l’air et le sang.' },
    { p: 3, part: 'a_poumons', show: 'echange', t: 'L’appareil respiratoire adulte traite en moyenne 12 000 litres d’air (12 m³) et 6 000 litres de sang par jour.' },
  ] },
  { id: 'paroi', level: 'paroi', variant: 'trachee', title: 'De la trachée à la bronchiole', steps: [
    { p: 11, part: 'p_cartilage', show: 'trachee', variant: 'trachee', t: 'La tunique moyenne de la trachée comporte des anneaux cartilagineux incomplets en forme de fer à cheval ouverts à l’arrière. Les extrémités dorsales sont réunies par des faisceaux de muscle lisse.' },
    { p: 13, part: 'p_cartilage', show: 'bronche', variant: 'bronche', t: 'Au cours des divisions successives des bronches et des bronchioles, l’armature cartilagineuse se fragmente progressivement jusqu’à sa disparition totale dans les bronchioles.' },
    { p: 13, part: 'p_glandes', show: 'bronche', variant: 'bronche', t: 'Le chorion s’amincit et perd progressivement les glandes exocrines.' },
    { p: 13, part: 'p_epithelium', show: 'bronchiole', variant: 'bronchiole', t: 'L’épithélium se transforme progressivement en épithélium cylindrique simple puis cubique simple, dépourvu de cellules caliciformes et de cellules ciliées.' },
  ] },
  { id: 'escalator', level: 'epithelium', title: "L'escalator muco-ciliaire", steps: [
    { p: 10, part: 'e_mucus', show: 'mucus', t: 'L’escalator muco-ciliaire est le système de clairance des conduits aériens. Il a pour but d’éviter l’empoussiérage des alvéoles pulmonaires dont l’épithélium est particulièrement fragile.' },
    { p: 10, part: 'e_caliciformes', show: 'secretion', t: 'Cet escalator est composé d’un tapis, le mucus, d’un moteur, les cils, et nécessite un couplage efficace de ces deux composants pour fonctionner correctement.' },
    { p: 10, part: 'e_mucus', show: 'piegeage', t: 'Le mucus joue un rôle très important dans le piégeage des particules et l’humidification de l’air inspiré.' },
    { p: 9, part: 'e_ciliees', show: 'battement', t: 'Les cils vibratiles battent dans la lumière en direction du larynx. Les mouvements ciliaires participent à l’épuration pulmonaire en ramenant vers le haut tout ce qui est retenu dans le mucus, à la manière d’un tapis roulant.' },
  ] },
  { id: 'circulation', level: 'acinus', title: 'Les deux circulations', steps: [
    { p: 18, part: 'c_art_pulm', show: 'pulmonaire', t: 'Les artères pulmonaires apportent aux poumons plus de 90 % de leur irrigation sous forme de sang de type veineux, peu oxygéné, perfusé sous basse pression (25/5 mm de mercure).' },
    { p: 18, part: 'c_capillaires', show: 'hematose', t: 'Les branches terminales de l’artère pulmonaire s’achèvent dans les sacs alvéolaires où se forment de vastes réseaux capillaires, siège principal de l’hématose.' },
    { p: 18, part: 'c_vein_pulm', show: 'veines', t: 'Les réseaux capillaires alvéolaires se prolongent par des veinules et des veines qui confluent vers les veines pulmonaires, cheminant dans les cloisons conjonctives périlobulaires, à distance des artères.' },
    { p: 18, part: 'c_art_bronch', show: 'bronchique', t: 'Les artères bronchiques conduisent du sang oxygéné et nutritif (10 % du sang pénétrant dans les poumons), à haute pression (120/80 mm de mercure). Elles se terminent au niveau des bronchioles respiratoires.' },
  ] },
  { id: 'barriere', level: 'septum', title: 'La barrière air-sang', steps: [
    { p: 17, part: 's_pneumo1', show: 'pneumo1', t: 'La barrière air-sang a une épaisseur de 3 µm et est formée par les prolongements des pneumocytes I,' },
    { p: 17, part: 's_barriere', show: 'mb', t: 'une membrane basale épaisse résultant de la fusion des membranes des épithéliums alvéolaire et endothélial,' },
    { p: 17, part: 's_capillaire', show: 'endo', t: 'les prolongements cellulaires des cellules endothéliales.' },
    { p: 3, part: 's_barriere', show: 'echanges', t: 'Les alvéoles sont le lieu des échanges gazeux entre l’air et le sang.' },
  ] },
  { id: 'surfactant', level: 'septum', title: 'Le surfactant', steps: [
    { p: 16, part: 's_pneumo2', show: 'grains', t: 'Le cytoplasme du pneumocyte II est riche en organites et contient des grains de sécrétion de structure lamellaire. Ils contiennent des phospholipides et des protéines entrant dans la composition du surfactant.' },
    { p: 16, part: 's_surfactant', show: 'film', t: 'Le surfactant forme à la surface de l’épithélium alvéolaire une couche épaisse lipoprotéique comportant des structures lamellaires élaborées par les pneumocytes II. La couche superficielle est formée de phospholipides disposés en une couche monomoléculaire.' },
    { p: 16, part: 's_surfactant', show: 'tension', t: 'Il forme un film lipidique dont le rôle est la diminution de la tension superficielle. Par ses propriétés tensioactives il facilite la réexpansion des alvéoles au cours de l’inspiration.' },
    { p: 16, part: 's_macrophage', show: 'macrophage', t: 'La cavité alvéolaire contient des cellules mobiles, les cellules à poussières qui sont des macrophages originaires des monocytes sanguins.' },
  ] },
];

export const INTRO = [
  'La fonction principale de l’appareil respiratoire est d’assurer les échanges des gaz respiratoires entre l’air et le sang. Par définition, ceci correspond à l’HÉMATOSE.',
  'Les voies aériennes extrapulmonaires sont divisées en deux régions : les voies aériennes supérieures, composées des fosses nasales, du pharynx et du larynx, et les voies aériennes profondes, composées de la trachée et des deux bronches souches qui pénètrent dans les poumons au niveau du hile.',
];
