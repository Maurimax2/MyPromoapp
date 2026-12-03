// L'appareil digestif, PCEM2 — every word is Dr Nozha Chakroun's, from her
// course «Histologie fonctionnelle du tube digestif». Sentences are copied,
// not rewritten; only spelling slips are mended («Luberkühn» → «Lieberkühn»,
// «serreuse» → «séreuse»). `p` is the page of the course.
//
// The wall (`paroi`) is one scene shown as four segments — œsophage, estomac,
// intestin grêle, côlon — because the course teaches it that way: the same
// five tunics, and what each segment changes. A part's `v` holds what the
// course says of it in one segment.

export const SOURCE = 'Dr N. Chakroun — Histologie fonctionnelle du tube digestif, PCEM2';

export const LEVELS = [
  { id: 'tube', title: 'Le tube digestif', zoom: '×1' },
  { id: 'paroi', title: 'La paroi', zoom: '×10', variants: [
    { id: 'oesophage', title: 'Œsophage' },
    { id: 'estomac', title: 'Estomac' },
    { id: 'grele', title: 'Intestin grêle' },
    { id: 'colon', title: 'Côlon' },
  ] },
  { id: 'fundique', title: 'La glande fundique', zoom: '×400' },
  { id: 'villosite', title: 'La villosité intestinale', zoom: '×400' },
];

export const PARTS = {
  // ---------------- le tube ----------------
  t_oesophage: { level: 'tube', n: 'Œsophage', dive: 'paroi', variant: 'oesophage', p: 9, d: [
    ['Cinq tuniques', 'La paroi de l’œsophage est constituée de 5 tuniques, avec une muqueuse, une musculaire muqueuse, une sous-muqueuse, une musculeuse et une adventice.'],
  ] },
  t_cardia: { level: 'tube', n: 'Cardia', p: 15, d: [
    ['Transition', "Le cardia est la zone de transition entre l'œsophage et l'estomac. Le passage de l'épithélium épidermoïde œsophagien à l'épithélium prismatique simple de l'estomac se fait brutalement au niveau du cardia."],
    ['Glandes cardiales', "Il se caractérise aussi par la présence dans le chorion de glandes cardiales tubuleuses ramifiées à sécrétion muqueuse qui lubrifie le bol alimentaire et protège la muqueuse contre l'acidité du suc gastrique."],
  ] },
  t_estomac: { level: 'tube', n: 'Estomac', dive: 'fundique', p: 11, d: [
    ['Parties', "Les différentes parties anatomiques de l'estomac sont le cardia, le fundus, le corps, l'antre pylorique et le pylore."],
    ['Fonction', 'Les aliments y sont malaxés par les mouvements de l’estomac et mélangés au suc gastrique. Ils y subissent une dégradation mécanique et enzymatique. On va donc y trouver une musculature développée, avec présence d’une troisième couche de fibres musculaires lisses obliques, et des glandes pour sécréter des enzymes.'],
  ] },
  t_pylore: { level: 'tube', n: 'Pylore', p: 16, d: [
    ['Muqueuse pylorique', 'Plus fine que la muqueuse fundique, elle présente des cryptes étroites et profondes. Les glandes sont tubuleuses, contournées. Les cellules constitutives sont essentiellement des cellules à mucus, mais on y trouve aussi en grand nombre des cellules neuroendocrines sécrétrices de gastrine.'],
    ['Cellules G et D', 'Principalement des cellules « G » ; elles sécrètent de la gastrine qui stimule la sécrétion d’HCl et de pepsine par les glandes fundiques ; des cellules « D » : elles sécrètent de la somatostatine qui agit directement sur les cellules bordantes pour inhiber la sécrétion d’HCl.'],
  ] },
  t_duodenum: { level: 'tube', n: 'Duodénum', dive: 'villosite', p: 17, d: [
    ['Limites', "En histologie, le duodénum s'étend du pylore à l'ampoule de Vater (milieu de la deuxième portion du duodénum des anatomistes)."],
    ['Glandes de Brunner', 'Au niveau du duodénum, la sous-muqueuse est occupée par les glandes de Brunner, glandes muqueuses tubuleuses ramifiées. Elles sécrètent un mucus alcalin neutralisant l’acidité du chyme stomacal. Il n’existe pas de valvules conniventes dans le duodénum.'],
    ['Particularités', 'Villosités courtes en forme de feuille. Au niveau du duodénum la séreuse est remplacée par une adventice.'],
  ] },
  t_grele: { level: 'tube', n: 'Jéjuno-iléon', dive: 'paroi', variant: 'grele', p: 17, d: [
    ['Rôle', "L'intestin grêle joue un rôle prépondérant dans la dégradation enzymatique des aliments et dans l'absorption des produits de la digestion. On va donc trouver une sécrétion enzymatique et une surface d'absorption considérablement augmentée."],
    ['Jéjuno-iléon', 'Le jéjuno-iléon va de l’ampoule de Vater au caecum. Au niveau du jéjuno-iléon, la sous-muqueuse constitue l’axe des valvules conniventes.'],
    ['Plaques de Peyer', 'À partir de la deuxième moitié de l’iléon, on observe des amas lymphoïdes importants : ils forment des « plaques de Peyer ».'],
  ] },
  t_colon: { level: 'tube', n: 'Côlon', dive: 'paroi', variant: 'colon', p: 22, d: [
    ['Fonctions', 'Le gros intestin assure la réabsorption d’eau et de sels solubles par des entérocytes dépourvus d’activités enzymatiques digestives ; il permet la fermentation et la digestion de certains composés par la flore microbienne ; il permet la progression et l’évacuation du bol fécal grâce à une importante sécrétion de mucus sécrété par les cellules caliciformes.'],
    ['Pas d’amplification', 'Le gros intestin se distingue de l’intestin grêle par la disparition des dispositifs d’amplification de surface : absence de valvules conniventes, absence de villosités : la muqueuse est lisse, elle se limite à la couche des glandes de Lieberkühn.'],
  ] },
  t_appendice: { level: 'tube', n: 'Appendice', p: 26, d: [
    ['Organe lymphoïde', "C'est un diverticule du caecum, transformé en un véritable organe lymphoïde : il mesure 6 ou 7 cm de long."],
    ['Muqueuse', "De type colique, les glandes sont irrégulières. On y trouve quelques rares cellules de Paneth. Les cellules APUD sont nombreuses (70 % des tumeurs carcinoïdes siègent sur l'appendice)."],
    ['Musculaire muqueuse', 'Elle est discontinue et interrompue par les formations lymphoïdes. Les follicules très volumineux font saillie dans la sous-muqueuse.'],
  ] },
  t_anal: { level: 'tube', n: 'Canal anal', p: 24, d: [
    ['Limites', 'En haut : la ligne ano-rectale, marquée par le passage brutal de l’épithélium intestinal à l’épithélium épidermoïde ; en bas : la ligne ano-cutanée, apparition des follicules pileux, glandes sudoripares, sébacées.'],
    ['Zone ano-rectale', 'L’épithélium est de type épidermoïde non kératinisé. Le chorion papillaire contient de nombreuses veines disposées en plexus, « les veines hémorroïdaires », plus quelques formations lymphoïdes.'],
    ['Zone ano-cutanée', 'L’épithélium est pavimenteux, stratifié, kératinisé mais dépourvu de follicules pileux.'],
    ['Musculeuse', 'Une couche circulaire interne qui s’épaissit pour former le sphincter lisse. La couche longitudinale est doublée par le muscle releveur de l’anus. Dans la zone ano-cutanée, on trouve le sphincter strié.'],
  ] },

  // ---------------- la paroi ----------------
  muqueuse: { level: 'paroi', n: 'Muqueuse', p: 6, d: [
    ['Muqueuse', 'La muqueuse comporte un épithélium de revêtement sur une lame basale, et un tissu conjonctif sous-jacent, le chorion. Le chorion contient du tissu lymphoïde diffus et des follicules lymphoïdes. Il peut renfermer dans certaines localisations des glandes.'],
  ], v: {
    oesophage: [['Épithélium', "L'épithélium pavimenteux, stratifié non kératinisé, très résistant, de type épidermoïde. Il forme des replis qui s'effacent au passage du bol alimentaire. Le renouvellement de l'épithélium se fait à partir des cellules de l'assise germinative."],
      ['Chorion', 'Le chorion papillaire, formé de tissu conjonctif lâche, dans lequel on rencontre des vaisseaux, des nerfs et des cellules de la défense.']],
    estomac: [['Épithélium', "L'épithélium est prismatique simple, il s'invagine pour former des cryptes au fond desquelles s'ouvrent les glandes. Ces cellules élaborent un mucus visqueux, neutre, qui forme une couche épaisse, adhérente à la surface des cellules et qui protège la muqueuse contre l'acidité du suc gastrique."],
      ['Chorion', 'Le chorion comporte un tissu conjonctif riche en fibres de réticuline et en cellules lymphoïdes. Il est occupé par des glandes en tube, des vaisseaux lymphatiques, des nerfs.']],
    grele: [['Deux couches', 'On y distingue deux couches : la couche des villosités (évagination de la muqueuse) et la couche des glandes (invagination en doigt de gant).']],
    colon: [['Muqueuse colique', 'Elle est constituée par un épithélium de type intestinal avec de nombreuses cellules caliciformes, qui sont d’autant plus nombreuses que l’on se rapproche du rectum. Les glandes de Lieberkühn y sont plus longues que dans l’intestin grêle.'],
      ['Chorion', 'Le chorion est riche en tissu lymphoïde. Cette couche lymphoïde forme quelquefois des follicules clos pouvant déborder dans la sous-muqueuse. Ces follicules ne sont jamais regroupés en plaques de Peyer.']],
  } },
  glandes: { level: 'paroi', n: 'Glandes', p: 13, d: [
    ['Glandes', 'Le chorion peut renfermer dans certaines localisations des glandes. Il est riche en vaisseaux ayant un rôle nutritif pour ces glandes.'],
  ], v: {
    oesophage: [['Glandes œsophagiennes', 'Dans le tiers inférieur, on trouve quelques glandes œsophagiennes proprement dites, de nature muqueuse, les canaux excréteurs débouchant à la surface de l’épithélium. Les sécrétions des glandes œsophagiennes interviennent dans la lubrification du bol alimentaire.']],
    estomac: [['Glandes fundiques', 'La muqueuse fundique se caractérise par des cryptes assez larges, peu profondes (1/4 de la muqueuse), dans lesquelles abouchent 2 ou 3 glandes tubuleuses droites, nommées glandes fundiques, présentes dans le chorion.']],
    grele: [['Glandes de Lieberkühn', 'Ce sont des glandes tubuleuses simples qui s’ouvrent à la base des villosités.']],
    colon: [['Glandes de Lieberkühn', 'Elles comportent 4 types cellulaires : des cellules caliciformes, les plus nombreuses (aspect caractéristique en « marguerite » en coupe transversale), des entérocytes, des cellules indifférenciées, quelques rares cellules APUD (SED). Il n’y a pas de cellules de Paneth.']],
  } },
  mm: { level: 'paroi', n: 'Musculaire-muqueuse', p: 7, d: [
    ['Musculaire-muqueuse', 'La musculaire-muqueuse est constituée d’une mince couche de tissu musculaire lisse comprenant 2 couches : une longitudinale externe et une circulaire interne.'],
  ], v: {
    oesophage: [['Dans l’œsophage', 'Quelquefois absente dans la partie supérieure, elle est formée de fibres musculaires lisses, surtout longitudinales. Elle est très développée à l’extrémité inférieure de l’œsophage.']],
    estomac: [['Relèvements', 'La musculaire-muqueuse fait la limite avec la sous-muqueuse. De fines expansions musculaires se détachent pour monter perpendiculairement vers le chorion, formant des « relèvements » de la musculaire-muqueuse.']],
    grele: [['Muscle de Brücke', 'Deux couches de fibres musculaires lisses : circulaire interne et longitudinale externe. Elles donnent des émergences vers le sommet des villosités et forment le muscle de Brücke qui joue un rôle dans l’absorption.']],
  } },
  sousmuqueuse: { level: 'paroi', n: 'Sous-muqueuse', p: 7, d: [
    ['Sous-muqueuse', 'La sous-muqueuse est constituée de tissu conjonctif et contient le plexus nerveux de Meissner (ou « plexus sous-muqueux de Meissner ») ainsi que des vaisseaux sanguins et lymphatiques pour la muqueuse.'],
  ], v: {
    oesophage: [['Dans l’œsophage', 'Elle est formée de tissu conjonctif plus ou moins dense contenant de nombreux éléments vasculaires, lymphatiques et nerveux (plexus de Meissner).']],
    estomac: [['Dans l’estomac', 'Tissu conjonctif lâche avec présence d’adipocytes, de plexus vasculaires et lymphatiques et du plexus nerveux de Meissner qui innervent les cellules musculaires lisses de la musculaire muqueuse et les glandes.']],
    grele: [['Valvules conniventes', 'Au niveau du jéjuno-iléon, la sous-muqueuse constitue l’axe des valvules conniventes. Elle est dépourvue de glandes de Brunner.']],
    colon: [['Dans le côlon', 'Tissu conjonctif lâche, présence de nombreux nodules lymphoïdes.']],
  } },
  meissner: { level: 'paroi', n: 'Plexus de Meissner', p: 7, d: [
    ['Plexus sous-muqueux', 'La sous-muqueuse contient le plexus nerveux de Meissner (ou « plexus sous-muqueux de Meissner »).'],
  ] },
  m_oblique: { level: 'paroi', only: ['estomac'], n: 'Couche oblique interne', p: 16, d: [
    ['Troisième couche', 'La musculeuse est épaisse, contient le plexus nerveux d’Auerbach, et est renforcée par une troisième couche interne oblique. Elle comporte donc : une couche interne épaisse oblique, une couche moyenne circulaire, une couche externe longitudinale.'],
  ] },
  m_circ: { level: 'paroi', n: 'Musculeuse — couche circulaire', p: 7, d: [
    ['Musculeuse', 'La musculeuse a une disposition générale en 2 couches de fibres musculaires lisses : circulaire interne et longitudinale externe.'],
  ], v: {
    oesophage: [['Strié puis lisse', 'Dans le tiers supérieur, le muscle est strié et en continuité avec les muscles du pharynx. Les fibres musculaires striées sont progressivement remplacées par des fibres musculaires lisses qui forment la totalité de la musculeuse dans la moitié inférieure de l’œsophage.'],
      ['Rôle', 'La musculeuse intervient dans la progression du bol alimentaire.']],
    grele: [['Épaisse', 'La couche circulaire interne est épaisse.']],
    colon: [['Haustrations', 'Elle est formée par une couche circulaire interne épaisse avec de nombreux renforcements circulaires (aspect particulier de la surface : sorte de bosselures = « les haustrations »).']],
  } },
  auerbach: { level: 'paroi', n: 'Plexus d’Auerbach', p: 7, d: [
    ['Entre les deux couches', 'Entre ces deux couches, se situe le plexus nerveux d’Auerbach.'],
  ] },
  m_long: { level: 'paroi', n: 'Musculeuse — couche longitudinale', p: 7, d: [
    ['Musculeuse', 'La musculeuse a une disposition générale en 2 couches de fibres musculaires lisses : circulaire interne et longitudinale externe.'],
  ], v: {
    colon: [['Taenia coli', 'La couche longitudinale est réduite ; elle présente 3 renforcements : les bandelettes cæco-coliques, formant le Taenia coli (cette couche longitudinale est continue au niveau du rectum).']],
  } },
  externe: { level: 'paroi', n: 'Séreuse ou adventice', p: 8, d: [
    ['Séreuse', 'La tunique externe comporte un tissu conjonctif tapissé sur son versant externe par un épithélium simple (mésothélium), constituant ainsi le feuillet viscéral de la séreuse péritonéale.'],
    ['Adventice', 'Aux extrémités du tube digestif, la tunique externe est constituée par du tissu conjonctif lâche qui la rend solidaire des organes voisins.'],
  ], v: {
    oesophage: [['Adventice', 'Formée de tissu conjonctif plus ou moins lâche, non délimité, qui rend l’œsophage solidaire des organes environnants, avec de nombreux adipocytes, des vaisseaux sanguins et lymphatiques.']],
    estomac: [['Séreuse', 'La tunique conjonctive externe répond au feuillet viscéral de la séreuse péritonéale. C’est donc une séreuse, avec présence d’adipocytes.']],
    grele: [['Séreuse', 'Correspond au feuillet viscéral du péritoine. Au niveau du duodénum la séreuse est remplacée par une adventice.']],
  } },
  valvules: { level: 'paroi', only: ['grele'], n: 'Valvules conniventes', p: 17, d: [
    ['De l’ordre du cm', 'Les valvules conniventes, de l’ordre du cm, sous forme de replis circulaires ou semi-circulaires de la sous-muqueuse. Elles disparaissent dans la moitié distale de l’iléon.'],
  ] },
  villosites: { level: 'paroi', only: ['grele'], n: 'Villosités intestinales', dive: 'villosite', p: 19, d: [
    ['De l’ordre du mm', 'Les villosités intestinales correspondent à des soulèvements du chorion de l’ordre du mm.'],
    ['Villosités', 'Ce sont des évaginations de la muqueuse en forme de doigts de 1 mm de hauteur.'],
  ] },
  replis: { level: 'paroi', only: ['oesophage'], n: 'Replis', p: 9, d: [
    ['Replis', 'L’épithélium forme des replis qui s’effacent au passage du bol alimentaire.'],
  ] },
  cryptes: { level: 'paroi', only: ['estomac'], n: 'Cryptes et glandes fundiques', dive: 'fundique', p: 13, d: [
    ['Cryptes', 'La muqueuse présente une série de petits soulèvements ou lobules, criblés de petits orifices correspondant à l’ouverture des cryptes, encore appelés « infundibulum ».'],
    ['Glandes', 'Les glandes muqueuses vont faire la différence entre les trois régions de l’estomac : glandes fundiques, cardiales et pyloriques.'],
  ] },

  // ---------------- la glande fundique ----------------
  f_surface: { level: 'fundique', n: 'Épithélium de surface', p: 12, d: [
    ['Pôle muqueux fermé', 'C’est un feuillet glandulaire formé par des cellules à « pôle muqueux fermé » : cellules cylindriques hautes avec une membrane apicale bien visible contenant une grosse vésicule de sécrétion de type muqueuse.'],
    ['Protection', 'Ces cellules élaborent un mucus visqueux, neutre, qui forme une couche épaisse, adhérente à la surface des cellules et qui protège la muqueuse contre l’acidité du suc gastrique.'],
  ] },
  f_crypte: { level: 'fundique', n: 'Crypte', p: 13, d: [
    ['Crypte', 'Des cryptes assez larges, peu profondes (1/4 de la muqueuse), dans lesquelles abouchent 2 ou 3 glandes tubuleuses droites, nommées glandes fundiques.'],
  ] },
  f_collet: { level: 'fundique', n: 'Cellules du collet', p: 13, d: [
    ['Cellules mucoïdes', 'Les cellules du collet (ou cellules mucoïdes) sont prédominantes au niveau du sommet des glandes. Ce sont des cellules mucoïdes à pôles fermés. Elles sont aplaties, de petite taille. Le mucus est plus fluide et peut descendre au fond des glandes.'],
    ['Renouvellement', 'Elles sont souvent en mitose et permettent le renouvellement de l’épithélium de surface et des cellules glandulaires.'],
  ] },
  f_bordantes: { level: 'fundique', n: 'Cellules bordantes (pariétales)', p: 13, d: [
    ['Structure', 'Elles sont très volumineuses et font saillie à la surface des tubes glandulaires. Ces cellules ont de nombreux canalicules intracytoplasmiques, et leur cytoplasme est bourré de granulations éosinophiles et de très nombreuses mitochondries.'],
    ['Sécrétion', 'Elles élaborent l’acide chlorhydrique et le facteur intrinsèque qui est une glycoprotéine indispensable à l’absorption intestinale de la vitamine B12. Elles sont aussi responsables de la conversion du pepsinogène en pepsine dans le suc gastrique.'],
  ] },
  f_principales: { level: 'fundique', n: 'Cellules principales', p: 14, d: [
    ['Cellules principales', 'Ce sont les plus nombreuses, petites, basophiles. Elles produisent et libèrent au niveau apical le pepsinogène.'],
  ] },
  f_endocrines: { level: 'fundique', n: 'Cellules endocrines', p: 15, d: [
    ['Polarité inversée', 'Peu nombreuses, petites et rondes, elles se situent au voisinage de la membrane basale épithéliale. Elles sont à polarité inversée : les granulations sécrétoires s’accumulent au pôle basal.'],
    ['Types', 'Les cellules entérochromaffines like (ECL) sécrétant l’histamine, la sérotonine et la dopamine ; les cellules « D », sécrétant la somatostatine ; les cellules « G » qui sécrètent la gastrine, qui stimule la production d’HCl par les cellules bordantes ; les cellules « A », qui sécrètent du glucagon (hyperglycémiant).'],
  ] },
  f_chorion: { level: 'fundique', n: 'Chorion et capillaires', p: 13, d: [
    ['Vascularisation', 'La vascularisation de la muqueuse est très dense entre les glandes fundiques.'],
    ['Chorion', 'Le chorion comporte un tissu conjonctif riche en fibres de réticuline et en cellules lymphoïdes.'],
  ] },
  f_mm: { level: 'fundique', n: 'Musculaire-muqueuse', p: 12, d: [
    ['Relèvements', 'Formée de fibres musculaires lisses circulaires. De fines expansions musculaires se détachent pour monter perpendiculairement vers le chorion, formant des « relèvements » de la musculaire-muqueuse.'],
  ] },

  // ---------------- la villosité ----------------
  v_enterocytes: { level: 'villosite', n: 'Entérocytes', p: 19, d: [
    ['Plateau strié', 'Ce sont les cellules absorbantes dotées de microvillosités apicales régulières constituant le plateau strié. L’axe des microvillosités est occupé par des microfilaments d’actine ancrés sur un réseau de microfilaments.'],
    ['Cohésion', 'La cohésion cellulaire est assurée par des interdigitations, des desmosomes et au pôle apical par des complexes de jonction assurant l’obstruction de l’espace intercellulaire. Le noyau ovoïde et les organites classiques se situent dans le tiers basal.'],
  ] },
  v_caliciformes: { level: 'villosite', n: 'Cellules caliciformes', p: 19, d: [
    ['Cellules à mucus', 'Cellules à mucus, dites à pôle muqueux ouvert, elles sont moins nombreuses que les entérocytes.'],
  ] },
  v_m: { level: 'villosite', n: 'Cellules M', p: 19, d: [
    ['Présentatrices d’antigènes', 'Il s’agit de cellules présentatrices d’antigènes, captant les antigènes dans la lumière du tube digestif et les transmettant aux cellules immunocompétentes : les macrophages et les lymphocytes.'],
    ['Structure', 'Elles ont un noyau basal et de nombreuses vésicules qui renferment les antigènes captés dans la lumière intestinale.'],
  ] },
  v_chylifere: { level: 'villosite', n: 'Chylifère central', p: 19, d: [
    ['Lymphatique', 'Dans le grand axe de la villosité, on observe un vaisseau lymphatique, le chylifère central, qui se draine dans le plexus lymphatique sous-muqueux, après avoir traversé la musculaire muqueuse.'],
  ] },
  v_chorion: { level: 'villosite', n: 'Chorion de la villosité', p: 19, d: [
    ['Axe de la villosité', 'C’est un tissu conjonctif lâche renfermant des capillaires sanguins, des veinules, des fibres nerveuses (venant du plexus de Meissner).'],
    ['Cellules', 'Ce chorion renferme aussi des macrophages, des polynucléaires, des plasmocytes et de nombreux lymphocytes en plus des fibroblastes et fibrocytes.'],
  ] },
  v_brucke: { level: 'villosite', n: 'Muscle de Brücke', p: 19, d: [
    ['Muscle de Brücke', 'Des fibres musculaires lisses disposées longitudinalement selon le grand axe de la villosité, issues de la musculaire muqueuse, constituent le muscle de Brücke. Ce muscle est responsable de la contraction rythmique de la villosité favorisant le drainage lymphatique.'],
  ] },
  v_lieberkuhn: { level: 'villosite', n: 'Glande de Lieberkühn', p: 20, d: [
    ['Glande', 'Ce sont des glandes tubuleuses simples qui s’ouvrent à la base des villosités. L’épithélium des glandes est constitué de cinq types cellulaires disposés en couche unique et reposant sur une lame basale entourée de chorion.'],
  ] },
  v_paneth: { level: 'villosite', n: 'Cellules de Paneth', p: 20, d: [
    ['Cellules de Paneth', 'Situées au fond des cryptes. Cellules sécrétrices exocrines. Cellules séreuses basophiles, avec de grosses granulations apicales éosinophiles. Action antimicrobienne avec sécrétion de peptidases, lysozyme, et de plusieurs peptides de la famille des défensines.'],
  ] },
  v_indiff: { level: 'villosite', n: 'Cellules indifférenciées', p: 20, d: [
    ['Renouvellement', 'À la jonction villosité–épithélium glandulaire. Interviennent dans le renouvellement de l’épithélium.'],
  ] },
  v_sed: { level: 'villosite', n: 'Cellules du SED', p: 20, d: [
    ['Système endocrinien diffus', 'Les cellules endocrines sont dispersées tout le long du tube digestif mais aussi dans les glandes annexes et les canaux excréteurs. En fait, les cellules endocrines du tube digestif appartiennent au « système neuro-endocrinien diffus » (SED).'],
    ['Hormones', 'La cholécystokinine (CCK) active la sécrétion pancréatique et la contraction vésiculaire ; le « gastric inhibitory peptide » inhibe la sécrétion d’HCl par les cellules bordantes, mais stimule la sécrétion d’insuline pancréatique ; la sécrétine freine la sécrétion d’HCl par les cellules bordantes et active la sécrétion des bicarbonates pancréatiques.'],
  ] },
};

// A mechanism plays in the scene of its level (and, for the wall, in one of
// its segments: `variant`), one sentence of the course per step.
export const MECHANISMS = [
  { id: 'bol', level: 'tube', title: 'Le trajet du bol alimentaire', steps: [
    { p: 5, part: 't_oesophage', show: 'oesophage', t: "D'un point de vue fonctionnel, l'appareil digestif a une double fonction : il assure la réduction des aliments en molécules simples qui pourront alors être absorbées ; il permet aussi le transport et l'évacuation des déchets de la digestion." },
    { p: 10, part: 't_oesophage', show: 'oesophage', t: 'Les sécrétions des glandes œsophagiennes interviennent dans la lubrification du bol alimentaire. La musculeuse intervient dans la progression du bol alimentaire.' },
    { p: 11, part: 't_estomac', show: 'estomac', t: 'Les aliments y sont malaxés par les mouvements de l’estomac et mélangés au suc gastrique. Ils y subissent une dégradation mécanique et enzymatique.' },
    { p: 21, part: 't_duodenum', show: 'duodenum', t: 'Les glandes de Brunner sécrètent un mucus alcalin neutralisant l’acidité du chyme stomacal.' },
    { p: 17, part: 't_grele', show: 'grele', t: "L'intestin grêle joue un rôle prépondérant dans la dégradation enzymatique des aliments et dans l'absorption des produits de la digestion." },
    { p: 22, part: 't_colon', show: 'colon', t: 'Le gros intestin assure la réabsorption d’eau et de sels solubles, la fermentation et la digestion de certains composés par la flore microbienne, et la progression et l’évacuation du bol fécal grâce à une importante sécrétion de mucus.' },
  ] },
  { id: 'tuniques', level: 'paroi', variant: 'grele', title: 'Les cinq tuniques', steps: [
    { p: 6, part: 'muqueuse', show: 'muqueuse', t: 'Sur le plan histologique, le tube digestif est constitué de 5 tuniques concentriques, plus ou moins bien individualisées selon les segments considérés, qui sont à partir de la lumière : la muqueuse, la musculaire muqueuse, la sous-muqueuse, la musculeuse, et une tunique conjonctive externe.' },
    { p: 7, part: 'mm', show: 'mm', t: 'La musculaire-muqueuse est constituée d’une mince couche de tissu musculaire lisse comprenant 2 couches : une longitudinale externe et une circulaire interne.' },
    { p: 7, part: 'sousmuqueuse', show: 'sousmuqueuse', t: 'La sous-muqueuse est constituée de tissu conjonctif et contient le plexus nerveux de Meissner ainsi que des vaisseaux sanguins et lymphatiques pour la muqueuse.' },
    { p: 7, part: 'm_circ', show: 'musculeuse', t: 'La musculeuse a une disposition générale en 2 couches de fibres musculaires lisses : circulaire interne et longitudinale externe. Entre ces deux couches, se situe le plexus nerveux d’Auerbach.' },
    { p: 8, part: 'externe', show: 'externe', t: 'La tunique externe est soit une adventice, soit une séreuse.' },
  ] },
  { id: 'surface', level: 'paroi', variant: 'grele', title: 'L’amplification de la surface', steps: [
    { p: 17, part: 'muqueuse', show: 'surface', t: "L'intestin grêle se caractérise par l'apparition de dispositifs permettant l'augmentation de la surface d'échange entre la lumière intestinale et la surface de l'épithélium de revêtement. Cette surface est estimée à 200 m²." },
    { p: 17, part: 'muqueuse', show: 'anses', t: 'Les anses intestinales, de 6 à 7 m de long.' },
    { p: 17, part: 'valvules', show: 'valvules', t: 'Les valvules conniventes, de l’ordre du cm, sous forme de replis circulaires ou semi-circulaires de la sous-muqueuse. Elles disparaissent dans la moitié distale de l’iléon.' },
    { p: 17, part: 'villosites', show: 'villosites', t: 'Les villosités intestinales correspondant à des soulèvements du chorion de l’ordre du mm.' },
    { p: 17, part: 'villosites', show: 'microvillosites', t: 'Les microvillosités au pôle apical des entérocytes, de l’ordre du micron (le plateau strié).' },
  ] },
  { id: 'gastrique', level: 'fundique', title: 'La sécrétion gastrique', steps: [
    { p: 12, part: 'f_surface', show: 'mucus', t: 'Ces cellules élaborent un mucus visqueux, neutre, qui forme une couche épaisse, adhérente à la surface des cellules et qui protège la muqueuse contre l’acidité du suc gastrique.' },
    { p: 14, part: 'f_principales', show: 'pepsinogene', t: 'Les cellules principales produisent et libèrent au niveau apical le pepsinogène.' },
    { p: 13, part: 'f_bordantes', show: 'hcl', t: 'Les cellules bordantes élaborent l’acide chlorhydrique et le facteur intrinsèque qui est une glycoprotéine indispensable à l’absorption intestinale de la vitamine B12.' },
    { p: 13, part: 'f_bordantes', show: 'pepsine', t: 'Elles sont aussi responsables de la conversion du pepsinogène en pepsine dans le suc gastrique.' },
    { p: 15, part: 'f_endocrines', show: 'gastrine', t: 'Les cellules « G » sécrètent la gastrine, qui stimule la production d’HCl par les cellules bordantes.' },
    { p: 16, part: 'f_bordantes', show: 'somatostatine', t: 'Des cellules « D » sécrètent de la somatostatine qui agit directement sur les cellules bordantes pour inhiber la sécrétion d’HCl.' },
    { p: 13, part: 'f_collet', show: 'renouvellement', t: 'Les cellules du collet sont souvent en mitose et permettent le renouvellement de l’épithélium de surface et des cellules glandulaires.' },
  ] },
  { id: 'absorption', level: 'villosite', title: 'L’absorption et le drainage lymphatique', steps: [
    { p: 19, part: 'v_enterocytes', show: 'absorption', t: 'Les entérocytes : ce sont les cellules absorbantes dotées de microvillosités apicales régulières constituant le plateau strié.' },
    { p: 19, part: 'v_chorion', show: 'capillaires', t: 'Le chorion des villosités constitue l’axe de la villosité. C’est un tissu conjonctif lâche renfermant des capillaires sanguins, des veinules, des fibres nerveuses.' },
    { p: 19, part: 'v_chylifere', show: 'chylifere', t: 'Dans le grand axe de la villosité, on observe un vaisseau lymphatique, le chylifère central, qui se draine dans le plexus lymphatique sous-muqueux, après avoir traversé la musculaire muqueuse.' },
    { p: 19, part: 'v_brucke', show: 'brucke', t: 'Le muscle de Brücke est responsable de la contraction rythmique de la villosité favorisant le drainage lymphatique.' },
    { p: 19, part: 'v_m', show: 'antigenes', t: 'Les cellules « M » captent les antigènes dans la lumière du tube digestif et les transmettent aux cellules immunocompétentes : les macrophages et les lymphocytes. Le tube digestif est en contact permanent avec des antigènes apportés par l’alimentation.' },
  ] },
  { id: 'crypte', level: 'villosite', title: 'La crypte : défense, renouvellement, hormones', steps: [
    { p: 20, part: 'v_paneth', show: 'paneth', t: 'Les cellules de Paneth, situées au fond des cryptes : action antimicrobienne avec sécrétion de peptidases, lysozyme, et de plusieurs peptides de la famille des défensines.' },
    { p: 20, part: 'v_indiff', show: 'renouvellement', t: 'Les cellules indifférenciées, à la jonction villosité–épithélium glandulaire, interviennent dans le renouvellement de l’épithélium.' },
    { p: 20, part: 'v_sed', show: 'cck', t: 'La cholécystokinine (CCK) active la sécrétion pancréatique et la contraction vésiculaire.' },
    { p: 20, part: 'v_sed', show: 'gip', t: 'Le « gastric inhibitory peptide » inhibe la sécrétion d’HCl par les cellules bordantes, mais stimule la sécrétion d’insuline pancréatique.' },
    { p: 20, part: 'v_sed', show: 'secretine', t: 'La sécrétine freine la sécrétion d’HCl par les cellules bordantes et active la sécrétion des bicarbonates pancréatiques.' },
  ] },
];

export const INTRO = [
  'Le tube digestif est constitué d’un tube auquel sont annexées des glandes. Il commence par la cavité buccale et se termine par l’anus.',
  'Il comprend plusieurs segments : l’œsophage, l’estomac, l’intestin grêle avec le duodénum et le jéjuno-iléon, le gros intestin avec le caecum, l’appendice iléo-caecal, le côlon (ascendant, transverse, descendant, sigmoïde), le rectum et le canal anal.',
];
