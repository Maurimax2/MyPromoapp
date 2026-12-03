// Les glandes annexes du tube digestif, PCEM2 — every word is Pr Nozha
// Chakroun's, from her course «Glandes annexes du tube digestif» (Histologie
// spéciale, Faculté de médecine de Nouakchott). Sentences are copied, not
// rewritten; only spelling slips are mended («Küpffer» → «Kupffer»,
// «Gianuzzi» → «Giannuzzi»). `p` is the page of the course.

export const SOURCE = 'Pr N. Chakroun — Glandes annexes du tube digestif, PCEM2';

export const LEVELS = [
  { id: 'organes', title: 'Les glandes annexes', zoom: '×1' },
  { id: 'salive', title: 'Les acini salivaires', zoom: '×400' },
  { id: 'lobule', title: 'Le lobule hépatique', zoom: '×100' },
  { id: 'travee', title: "L'hépatocyte et le sinusoïde", zoom: '×5000' },
  { id: 'pancreas', title: 'Le pancréas', zoom: '×400' },
];

export const PARTS = {
  // ---------------- les organes ----------------
  o_parotide: { level: 'organes', n: 'Glande parotide', dive: 'salive', p: 5, d: [
    ['Séreuse pure', 'Les glandes parotides humaines sont des glandes séreuses pures ; elles produisent une salive aqueuse riche en enzymes ; leur sécrétion débouche dans la cavité buccale par le canal de Sténon, un par glande.'],
  ] },
  o_sousmax: { level: 'organes', n: 'Glande sous-maxillaire', dive: 'salive', p: 5, d: [
    ['Mixte', 'Les glandes sous-maxillaires sont des glandes salivaires mixtes à prédominance séreuse. Le canal collecteur est le canal de Wharton.'],
  ] },
  o_sublinguale: { level: 'organes', n: 'Glande sublinguale', dive: 'salive', p: 5, d: [
    ['Mixte', 'Les glandes sublinguales sont des glandes mixtes à prédominance muqueuse, excrétant une salive plus épaisse et lubrifiante drainée par les canaux de Rivinus et Walther.'],
  ] },
  o_foie: { level: 'organes', n: 'Foie', dive: 'lobule', p: 6, d: [
    ['Organe', 'Le foie est l’organe le plus volumineux du corps humain ; il pèse environ 2 kilos dont 800 grammes de sang ; coiffé par le diaphragme, il se situe dans la loge sous-phrénique de la cavité abdominale.'],
    ['Glande', 'Le foie est considéré comme une glande digestive car il sécrète par voie exocrine la bile, acheminée par les canaux biliaires vers le duodénum, et comme glande endocrine puisqu’il déverse dans le sang un nombre considérable de substances issues de l’activité métabolique de ses cellules. Il a de plus un rôle important dans la détoxification.'],
    ['Capsule de Glisson', 'Le foie est entouré d’une capsule fibreuse, la capsule de Glisson ; ses cloisons délimitent les lobes hépatiques et s’invaginent, sur sa face inférieure, pour former le hile hépatique.'],
  ] },
  o_vesicule: { level: 'organes', n: 'Vésicule biliaire', p: 12, d: [
    ['Paroi', 'La paroi de la vésicule biliaire est constituée d’une muqueuse, d’une musculeuse et d’une séreuse ou adventice. La muqueuse comporte un épithélium de revêtement cylindrique simple reposant sur un chorion.'],
    ['Replis', 'La muqueuse dessine de nombreux replis. Les cellules épithéliales sont pourvues de microvillosités. À proximité du canal cystique, l’épithélium s’invagine dans le chorion sous-jacent pour former des glandes tubulo-acineuses à sécrétion muqueuse. La couche musculeuse, plus épaisse, est formée de fibres musculaires lisses circulaires.'],
  ] },
  o_voies: { level: 'organes', n: 'Voies biliaires extrahépatiques', p: 12, d: [
    ['Voies', 'Les voies biliaires extrahépatiques sont formées de la voie biliaire principale hépatocholédoque et de la voie biliaire accessoire (canal cystique et vésicule biliaire). La bile arrive dans le duodénum par le canal cholédoque au niveau de l’ampoule de Vater cernée par un sphincter lisse, le sphincter d’Oddi.'],
    ['Paroi', 'Le canal hépatique, cystique et cholédoque comportent une muqueuse dont l’épithélium de revêtement est cylindrique simple. Le chorion est mince et entouré par une couche de muscle lisse.'],
  ] },
  o_pancreas: { level: 'organes', n: 'Pancréas', dive: 'pancreas', p: 13, d: [
    ['Régions', 'Le pancréas est un organe encapsulé composé de quatre régions : la tête, le col, le corps et la queue ; la tête occupe la concavité du duodénum ; la queue se situe dans l’hypochondre gauche et se termine près du hile de la rate.'],
    ['Double fonction', 'Le pancréas a une double fonction : exocrine par la sécrétion d’enzymes digestives et endocrine par la sécrétion d’hormones, essentiellement l’insuline et le glucagon.'],
  ] },
  o_wirsung: { level: 'organes', n: 'Canal de Wirsung', p: 14, d: [
    ['Canal collecteur', 'Les canaux excréteurs interlobulaires se réunissent dans le canal collecteur de Wirsung qui rejoint la partie distale du canal cholédoque ou se jette directement dans l’ampoule de Vater.'],
  ] },
  o_duodenum: { level: 'organes', n: 'Duodénum et ampoule de Vater', p: 12, d: [
    ['Ampoule de Vater', 'La bile arrive dans le duodénum par le canal cholédoque au niveau de l’ampoule de Vater cernée par un sphincter lisse, le sphincter d’Oddi.'],
  ] },

  // ---------------- les acini salivaires ----------------
  s_sereux: { level: 'salive', n: 'Acinus séreux', p: 4, d: [
    ['Structure', 'Élément arrondi dont la paroi est constituée de cellules pyramidales, triangulaires en coupe, avec un noyau rond ou ovale, un pôle basal basophile car riche en ergastoplasme et un pôle apical rempli de grains de sécrétion acidophiles.'],
    ['Grains de zymogène', 'Ces grains sont formés d’une proenzyme inactive se transformant, lors de l’excrétion, en amylase salivaire active. L’acinus séreux sécrète aussi le lysozyme, enzyme bactéricide, et une protéine appelée « composant sécrétoire » qui se lie à l’IgA.'],
  ] },
  s_muqueux: { level: 'salive', n: 'Acinus muqueux', p: 4, d: [
    ['Structure', 'L’acinus muqueux est plus allongé, à lumière plus large, et formé de cellules claires au noyau aplati au pôle basal ; il sécrète du mucus, la mucine salivaire.'],
  ] },
  s_mixte: { level: 'salive', n: 'Acinus mixte et croissant de Giannuzzi', p: 4, d: [
    ['Séro-muqueux', 'L’acinus mixte ou séro-muqueux est un acinus muqueux sur lequel se « greffent » des éléments séreux, soit sous forme de cellules isolées, soit sous forme de croissants, les croissants séreux de Giannuzzi.'],
  ] },
  s_myo: { level: 'salive', n: 'Cellules myo-épithéliales', p: 5, d: [
    ['Contraction', 'Les acinus, quels qu’ils soient, contiennent, entre les cellules glandulaires et la membrane basale, des cellules myo-épithéliales dont la contraction pousse le produit de sécrétion vers la lumière de l’acinus.'],
  ] },
  s_intercalaire: { level: 'salive', n: 'Canal intercalaire', p: 5, d: [
    ['Canal intercalaire', 'Les acini s’ouvrent dans un fin canal, le canal intercalaire, qui se poursuit par un canal de plus grand diamètre, le canal strié. Ces deux portions canalaires ont des fonctions excréto-sécrétrices.'],
  ] },
  s_strie: { level: 'salive', n: 'Canal strié', p: 5, d: [
    ['Canal strié', 'Canal de plus grand diamètre, bordé par un épithélium cylindrique ; il a des fonctions excréto-sécrétrices. Les canaux striés se réunissent dans les espaces conjonctifs interlobulaires et font place à des canaux excréteurs purs.'],
  ] },
  s_cloison: { level: 'salive', n: 'Cloison interlobulaire', p: 3, d: [
    ['Lobules', 'Les glandes salivaires principales sont des organes cernés par une capsule conjonctive fibreuse ; de cette capsule partent des cloisons conjonctives qui délimitent des lobules ; les cloisons interlobulaires contiennent des canaux excréteurs, des vaisseaux et des nerfs.'],
  ] },

  // ---------------- le lobule hépatique ----------------
  l_centrale: { level: 'lobule', n: 'Veine centrolobulaire', p: 6, d: [
    ['Centre du lobule', 'Le centre du lobule hépatique est occupé par une veine centrolobulaire.'],
    ['Drainage', 'La vascularisation efférente est représentée par la confluence des veines centrolobulaires en veines sus-hépatiques qui se jettent dans la veine cave inférieure.'],
  ] },
  l_travees: { level: 'lobule', n: 'Travées de Remak', dive: 'travee', p: 8, d: [
    ['Travées', 'Les travées de Remak sont des travées cellulaires formées par les hépatocytes, les cellules glandulaires du foie. Ce sont des lames unicellulaires anastomosées formant un véritable labyrinthe autour de la veine centrolobulaire.'],
    ['Hépatocytes', 'Les hépatocytes sont des cellules polygonales de grande taille au noyau central, rond, volumineux et au cytoplasme éosinophile granuleux ; certains hépatocytes sont binucléés.'],
  ] },
  l_sinusoides: { level: 'lobule', n: 'Capillaires sinusoïdes', dive: 'travee', p: 9, d: [
    ['Paroi discontinue', 'Le capillaire sinusoïde a une paroi discontinue formée de cellules endothéliales et de cellules de Kupffer.'],
  ] },
  l_porte: { level: 'lobule', n: 'Espace porte (de Kiernan)', p: 7, d: [
    ['Espace porte', 'L’espace porte est formé de tissu conjonctif fibreux à l’intérieur duquel on trouve des vaisseaux sanguins (branches de la veine porte et de l’artère hépatique), des vaisseaux lymphatiques et un canal biliaire.'],
    ['Triade portale', 'Le terme de triade portale est employé fréquemment pour désigner l’ensemble des trois éléments : branche de la veine porte, branche de l’artère hépatique et canal biliaire.'],
    ['Lobule', 'Le lobule hépatique, de forme hexagonale en coupe, mesure 0,7 mm dans sa plus grande largeur et 2 mm de long ; dans l’espèce humaine, les structures conjonctives sont limitées à des zones situées aux angles de l’hexagone (3 à 6 par hexagone) : les espaces de Kiernan ou espaces portes.'],
  ] },
  l_vp: { level: 'lobule', n: 'Branche de la veine porte', p: 10, d: [
    ['Sang du tube digestif', 'La veine porte hépatique véhicule le sang du tube digestif et de la rate au foie ; le sang du tractus digestif contient les métabolites de la digestion : acides aminés, monosaccharides et lipides simples, ainsi que les vitamines et les acides biliaires ; le sang provenant de la rate est riche en métabolites de l’hémoglobine.'],
  ] },
  l_ah: { level: 'lobule', n: 'Branche de l’artère hépatique', p: 11, d: [
    ['Oxygène', 'L’artère hépatique fournit l’oxygène nécessaire aux multiples activités hépatiques.'],
  ] },
  l_cb: { level: 'lobule', n: 'Canal biliaire', p: 12, d: [
    ['Voies intrahépatiques', 'La bile est drainée par les voies biliaires intrahépatiques (canalicules biliaires, passages de Hering, canaux biliaires périlobulaires, canaux des espaces portes) qui se réunissent à la sortie du foie en deux canaux biliaires confluant dans le canal hépatique.'],
  ] },

  // ---------------- l'hépatocyte et le sinusoïde ----------------
  t_hepatocyte: { level: 'travee', n: 'Hépatocyte', p: 8, d: [
    ['Cellule', 'L’hépatocyte est une cellule volumineuse, possédant un ou deux noyaux, un nucléole volumineux. Il est en contact étroit avec le sang des sinusoïdes. Il est caractérisé par l’abondance des mitochondries, de l’ergastoplasme, du réticulum endoplasmique, des lysosomes.'],
    ['Deux pôles', 'On considère que les hépatocytes ont deux pôles fonctionnels : le pôle biliaire, au niveau duquel est excrétée la bile, et le pôle vasculaire, au niveau de l’espace de Disse, siège du transport bilatéral des substances entre les hépatocytes et le sang ; les deux pôles sont pourvus de nombreuses microvillosités augmentant la surface d’échanges.'],
  ] },
  t_canalicule: { level: 'travee', n: 'Canalicule biliaire', p: 9, d: [
    ['Pôle biliaire', 'Le canalicule biliaire définit le pôle biliaire de l’hépatocyte ; il a une lumière étroite festonnée par les nombreuses microvillosités des membranes hépatocytaires constituant sa paroi grâce à des complexes de jonction interhépatocytaires.'],
  ] },
  t_sinusoide: { level: 'travee', n: 'Capillaire sinusoïde', p: 9, d: [
    ['Paroi discontinue', 'Le capillaire sinusoïde a une paroi discontinue formée de cellules endothéliales et de cellules de Kupffer. Les capillaires sinusoïdes sont séparés du pôle vasculaire des hépatocytes par un espace fonctionnel appelé espace de Disse.'],
  ] },
  t_kupffer: { level: 'travee', n: 'Cellule de Kupffer', p: 9, d: [
    ['Macrophage bordant', 'Cellules réticulaires bordantes ou macrophages bordants. Cette cellule a un rôle de phagocytose des bactéries, virus ; de plus, elle assure la destruction des hématies usées ou anormales et récupère l’hémoglobine.'],
  ] },
  t_disse: { level: 'travee', n: 'Espace de Disse', p: 9, d: [
    ['Échanges', 'L’espace périsinusoïdal, appelé plus couramment espace de Disse, est le lieu privilégié des échanges entre les hépatocytes et le sang du capillaire ; à son niveau la membrane plasmique de l’hépatocyte est pourvue de nombreuses microvillosités ; l’espace de Disse contient des fibres de réticuline et des cellules de Ito.'],
  ] },
  t_ito: { level: 'travee', n: 'Cellule de Ito', p: 9, d: [
    ['Stockage des lipides', 'La cellule de Ito est une cellule étoilée, d’origine fibroblastique, différenciée dans le stockage des lipides.'],
  ] },

  // ---------------- le pancréas ----------------
  p_acinus: { level: 'pancreas', n: 'Acinus pancréatique', p: 13, d: [
    ['Cellules acineuses', 'Les acinus ont une structure très comparable à celle des acinus séreux des glandes salivaires ; les cellules acineuses sont pyramidales, triangulaires en coupe ; leur noyau est arrondi en position sub-basale ; leur pôle basal est basophile (richesse en ergastoplasme) et leur pôle apical est rempli de grains de zymogène acidophiles.'],
  ] },
  p_centro: { level: 'pancreas', n: 'Cellules centro-acineuses', p: 13, d: [
    ['Centro-acineuses', 'La lumière des acinus contient des cellules centro-acineuses au noyau arrondi et clair. Les canaux intercalaires se prolongent à l’intérieur des acini : ce sont les cellules de leur paroi qui constituent les cellules centro-acineuses.'],
  ] },
  p_intercalaire: { level: 'pancreas', n: 'Canal intercalaire', p: 14, d: [
    ['Intralobulaire', 'Les canaux excrétosécréteurs intralobulaires sont des canaux intercalaires ; ils ont une lumière étroite et une paroi formée d’un épithélium unistratifié pavimenteux puis cubique.'],
  ] },
  p_interlob: { level: 'pancreas', n: 'Canal excréteur interlobulaire', p: 14, d: [
    ['Interlobulaire', 'Les canaux excréteurs interlobulaires, plus volumineux, sont les confluents des canaux intercalaires ; ils ont une lumière large et une paroi formée d’un épithélium prismatique simple avec quelques cellules caliciformes ; ils se réunissent dans le canal collecteur de Wirsung.'],
  ] },
  p_ilot: { level: 'pancreas', n: 'Îlot de Langerhans', p: 15, d: [
    ['Îlot', 'Ce sont de petits amas endocrines plus ou moins arrondis ; ils représentent seulement 1/100e de la masse pancréatique ; ils sont situés au sein du parenchyme exocrine, sans séparation nette avec ce dernier ; ils sont parcourus par de nombreux capillaires sanguins et richement innervés.'],
  ] },
  p_b: { level: 'pancreas', n: 'Cellules B (à insuline)', p: 15, d: [
    ['70 %', 'Les cellules à insuline sont les plus nombreuses (70 % environ des cellules endocrines) ; elles correspondent aux cellules bêta ou cellules B.'],
    ['Insuline', 'L’insuline est une hormone hypoglycémiante ; elle stimule la captation de glucose par les hépatocytes mais aussi par les cellules musculaires striées et par les adipocytes ; la régulation de la sécrétion est triple : métabolique (glycémie), nerveuse et hormonale.'],
  ] },
  p_a: { level: 'pancreas', n: 'Cellules A (à glucagon)', p: 16, d: [
    ['20 %', 'Les cellules à glucagon (20 % environ des cellules insulaires) sont les cellules alpha ou cellules A ; plus volumineuses et souvent situées en périphérie des îlots, elles sécrètent le glucagon, hormone hyperglycémiante, en agissant essentiellement sur les hépatocytes (glycogénolyse).'],
  ] },
  p_d: { level: 'pancreas', n: 'Cellules D (à somatostatine)', p: 16, d: [
    ['5 à 10 %', 'Les cellules à somatostatine sont les cellules delta ou cellules D ; ce sont des petites cellules très pâles, voire incolores en technique courante ; dispersées entre les cellules à glucagon, elles exercent sur ces dernières une action inhibitrice selon le mode paracrine.'],
  ] },
  p_capillaires: { level: 'pancreas', n: 'Capillaires de l’îlot', p: 15, d: [
    ['Capillaires', 'Les îlots sont parcourus par de nombreux capillaires sanguins et richement innervés.'],
  ] },
};

export const MECHANISMS = [
  { id: 'salive', level: 'salive', slider: { name: 'nerf', from: 'Parasympathique', to: 'Orthosympathique' }, title: 'La sécrétion de salive', steps: [
    { p: 3, part: 's_sereux', show: 'amylase', t: 'La salive est une sécrétion aqueuse contenant du mucus, des ions minéraux et des enzymes. Elle a un rôle digestif, l’humidification et la lubrification des aliments ainsi que l’hydrolyse partielle de l’amidon par l’amylase ; elle a aussi un rôle antibactérien grâce au lysozyme.' },
    { p: 4, part: 's_muqueux', show: 'mucine', t: 'L’acinus muqueux sécrète du mucus, la mucine salivaire.' },
    { p: 5, part: 's_myo', show: 'myo', t: 'La contraction des cellules myo-épithéliales pousse le produit de sécrétion vers la lumière de l’acinus.' },
    { p: 5, part: 's_strie', show: 'canaux', t: 'Les acini s’ouvrent dans un fin canal, le canal intercalaire, qui se poursuit par le canal strié ; ces deux portions canalaires ont des fonctions excréto-sécrétrices.' },
    { p: 5, part: 's_sereux', show: 'nerfs', t: 'La sécrétion des glandes salivaires est sous contrôle nerveux neurovégétatif : les fibres parasympathiques provoquent une salive aqueuse riche en enzymes et en ions, alors que les fibres orthosympathiques donnent une salive épaisse riche en mucine.' },
  ] },
  { id: 'circulation', level: 'lobule', title: 'Le sang et la bile dans le lobule', steps: [
    { p: 10, part: 'l_vp', show: 'porte', t: 'La vascularisation afférente est double ; la veine porte hépatique véhicule le sang du tube digestif et de la rate au foie ; l’artère hépatique fournit l’oxygène nécessaire aux multiples activités hépatiques.' },
    { p: 9, part: 'l_sinusoides', show: 'sinusoides', t: 'Les hépatocytes sont en contact étroit avec le sang des sinusoïdes.' },
    { p: 11, part: 'l_centrale', show: 'centrale', t: 'La vascularisation efférente est représentée par la confluence des veines centrolobulaires en veines sus-hépatiques qui se jettent dans la veine cave inférieure.' },
    { p: 12, part: 'l_cb', show: 'bile', t: 'La bile est drainée par les voies biliaires intrahépatiques — canalicules biliaires, passages de Hering, canaux biliaires périlobulaires, canaux des espaces portes — qui se réunissent à la sortie du foie dans le canal hépatique.' },
  ] },
  { id: 'metabolisme', level: 'travee', title: 'Le foie, carrefour métabolique', steps: [
    { p: 10, part: 't_disse', show: 'echanges', t: 'Par sa position privilégiée sur la circulation sanguine, le foie est un carrefour métabolique vital. L’espace de Disse est le siège du transport bilatéral des substances entre les hépatocytes et le sang.' },
    { p: 11, part: 't_hepatocyte', show: 'glycogene', t: 'La fonction glycogénique du foie assure le maintien d’une glycémie normale ; le glucose sanguin est stocké dans l’hépatocyte sous forme de glycogène (glycogénogenèse) et, inversement, le glycogène peut être catabolisé (glycogénolyse) en glucose libéré dans le sang ; ces mécanismes sont régulés par l’insuline et le glucagon.' },
    { p: 11, part: 't_hepatocyte', show: 'proteines', t: 'Les acides aminés puisés dans les capillaires permettent à l’hépatocyte d’assurer la synthèse de nombreuses protéines (albumine, facteurs de coagulation : fibrinogène, prothrombine) ; la désamination des acides aminés entraîne la formation d’urée transportée par voie sanguine jusqu’aux reins.' },
    { p: 12, part: 't_kupffer', show: 'kupffer', t: 'L’hépatocyte assure la conjugaison des pigments biliaires (essentiellement la bilirubine) produits par les cellules de Kupffer et les macrophages bordants de la rate, déchets de l’hémoglobine évacués par la bile.' },
    { p: 12, part: 't_canalicule', show: 'bile', t: 'La bile est un liquide légèrement alcalin, composé essentiellement d’eau, d’acides biliaires, de pigments biliaires et de cholestérol ; elle est excrétée au pôle biliaire de l’hépatocyte.' },
  ] },
  { id: 'suc', level: 'pancreas', title: 'Le suc pancréatique', steps: [
    { p: 14, part: 'p_acinus', show: 'zymogene', t: 'Les pro-enzymes et enzymes pancréatiques sont sécrétées par les acinus ; les lipases et l’amylase sont libérées sous leur forme active ; les enzymes protéolytiques sont sécrétées sous forme inactive (pour empêcher l’autodigestion des tissus), le trypsinogène et le chymotrypsinogène.' },
    { p: 15, part: 'p_acinus', show: 'cck', t: 'La gastrine et la cholécystokinine provoquent l’extrusion des grains de zymogène par les acinus.' },
    { p: 15, part: 'p_intercalaire', show: 'secretine', t: 'L’acidité du chyme gastrique induit la sécrétion de la sécrétine duodénale qui provoque la libération d’eau et de bicarbonates par les canaux excrétosécréteurs, ce qui a pour effet de neutraliser l’acidité du chyme et de permettre ainsi l’action des enzymes pancréatiques.' },
    { p: 15, part: 'p_interlob', show: 'enterokinase', t: 'Sous l’action de l’entérokinase, enzyme sécrétée par le « plateau strié » des entérocytes, le trypsinogène et le chymotrypsinogène sont respectivement transformés en trypsine et chymotrypsine actives.' },
  ] },
  { id: 'glycemie', level: 'pancreas', slider: { name: 'glycemie', from: 'Hypoglycémie', to: 'Hyperglycémie', start: 0.5 }, title: 'La glycémie et l’îlot', steps: [
    { p: 15, part: 'p_b', show: 'insuline', t: 'L’insuline est une hormone hypoglycémiante ; elle stimule la captation de glucose par les hépatocytes mais aussi par les cellules musculaires striées et par les adipocytes.' },
    { p: 16, part: 'p_a', show: 'glucagon', t: 'Les cellules A sécrètent le glucagon, hormone hyperglycémiante, en agissant essentiellement sur les hépatocytes (glycogénolyse).' },
    { p: 16, part: 'p_d', show: 'somatostatine', t: 'Les cellules D, dispersées entre les cellules à glucagon, exercent sur ces dernières une action inhibitrice selon le mode paracrine.' },
  ] },
];

export const INTRO = [
  'Les glandes annexes au tube digestif comportent les glandes salivaires, le pancréas, le foie et la vésicule biliaire.',
  'Les glandes salivaires ont pour fonction d’humidifier et de lubrifier la cavité buccale et son contenu, d’amorcer la digestion des sucres. Le pancréas a une double fonction : exocrine et endocrine. Le foie joue un rôle majeur dans le métabolisme glucidique, lipidique et protéique ; il fabrique la bile qui sera stockée et concentrée dans la vésicule biliaire puis libérée dans le tube digestif pour la digestion des graisses.',
];
