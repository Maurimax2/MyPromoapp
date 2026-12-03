// Les glandes endocrines, PCEM2 — every word is Pr Nozha Chakroun's, from her
// course «Les glandes endocrines» (Histologie, Faculté de médecine de
// Nouakchott). Sentences are copied, not rewritten; only spelling slips are
// mended. `p` is the page of the course. The endocrine pancreas is in
// L'appareil digestif's companion, Les glandes annexes.

export const SOURCE = 'Pr N. Chakroun — Les glandes endocrines, PCEM2';

export const LEVELS = [
  { id: 'axe', title: "L'axe hypothalamo-hypophysaire", zoom: '×5' },
  { id: 'antehypo', title: 'Le lobe antérieur', zoom: '×400' },
  { id: 'thyroide', title: 'La thyroïde', zoom: '×400', variants: [
    { id: 'repos', title: 'Au repos' },
    { id: 'active', title: 'En hyperactivité' },
  ] },
  { id: 'para', title: 'Les parathyroïdes et le calcium', zoom: '×400' },
  { id: 'surrenale', title: 'La surrénale', zoom: '×40' },
];

export const PARTS = {
  // ---------------- l'axe ----------------
  h_hypothalamus: { level: 'axe', n: 'Hypothalamus endocrine', p: 12, d: [
    ['Neurones sécréteurs', 'L’hypothalamus endocrine correspond à l’ensemble des amas de neurones sécréteurs d’hormones, lesquelles sont libérées par les extrémités axonales dans les espaces périvasculaires de l’hypophyse.'],
    ['Deux systèmes', 'Le système magnocellulaire, composé de grandes cellules en relation avec la neurohypophyse ; le système parvocellulaire, composé de cellules plus petites, en relation avec l’adénohypophyse.'],
  ] },
  h_eminence: { level: 'axe', n: 'Éminence médiane', p: 9, d: [
    ['Anses capillaires', 'L’éminence médiane est caractérisée par l’existence de nombreuses anses capillaires périphériques et parallèles au contact desquelles se terminent les axones transportant les facteurs hypophysiotropes d’origine hypothalamique.'],
  ] },
  h_tige: { level: 'axe', n: 'Tige pituitaire', p: 10, d: [
    ['Passage des axones', 'La tige pituitaire est le lieu de passage des axones à ocytocine et des axones à vasopressine d’origine hypothalamique, qui se terminent au niveau du lobe postérieur.'],
  ] },
  h_posterieur: { level: 'axe', n: 'Lobe postérieur (neurohypophyse)', p: 10, d: [
    ['Matériel fibrillaire', 'Composé d’un matériel fibrillaire de nature nerveuse, avec un riche réseau capillaire de type fenêtré associé aux axones de cellules neurosécrétrices dont les péricaryons siègent au niveau des noyaux hypothalamiques magnocellulaires.'],
    ['Corps de Hering', 'Les corps de Hering résultent de l’accumulation des produits de sécrétion dans les terminaisons dilatées des axones hypothalamiques. La vasopressine et l’ocytocine y sont contenues dans des grains d’environ 150 nm.'],
    ['Pituicytes', 'Les terminaisons axonales sont incomplètement enveloppées par les expansions de cellules gliales spécialisées, les pituicytes, qui contiennent la protéine gliale fibrillaire acide.'],
  ] },
  h_anterieur: { level: 'axe', n: 'Lobe antérieur (adénohypophyse)', dive: 'antehypo', p: 5, d: [
    ['70 %', 'Le lobe antérieur est la partie la plus développée de l’hypophyse (70 %). Il est entouré d’une fine capsule conjonctive ; son parenchyme est formé d’épais cordons cellulaires anastomosés, richement vascularisé avec des capillaires de type fenêtré.'],
    ['Fer à cheval', 'L’antéhypophyse, ayant la forme d’un fer à cheval, entoure la posthypophyse. Elle est formée par le lobe antérieur, le lobe intermédiaire et le lobe tubéral.'],
  ] },
  h_intermediaire: { level: 'axe', n: 'Lobe intermédiaire', p: 9, d: [
    ['Poche de Rathke', 'Chez l’homme, il comporte des formations kystiques, vestiges de la poche de Rathke. Il est peu vascularisé mais richement innervé. Ses cellules basophiles sécrètent la POMC, scindée en hormone mélanostimulante (MSH) et en un peptide (le CLIP).'],
  ] },
  h_tuberal: { level: 'axe', n: 'Lobe tubéral', p: 9, d: [
    ['Soutien des vaisseaux', 'Chez l’homme, le lobe tubéral est essentiellement constitué d’un tissu de soutien des vaisseaux sanguins irriguant le lobe antérieur. Les cellules gonadotropes y sont constamment retrouvées par immunohistochimie.'],
  ] },
  h_porte: { level: 'axe', n: 'Système porte hypophysaire', p: 12, d: [
    ['Plexus primaire', 'Les artères hypophysaires supérieures se ramifient en un réseau capillaire très dense dans l’éminence médiane et la partie supérieure de la tige pituitaire : le plexus primaire du système porte long.'],
    ['Veines portales', 'Le plexus primaire du système porte long est drainé par les veines portales longues qui atteignent l’antéhypophyse ; les capillaires qui en proviennent forment le plexus antéhypophysaire secondaire, drainé par des veines efférentes qui se jettent dans les sinus de la dure-mère.'],
  ] },
  h_selle: { level: 'axe', n: 'Selle turcique', p: 4, d: [
    ['Loge', 'L’hypophyse, appendue à la base du cerveau au niveau de la selle turcique, petite fossette creusée dans le corps du sphénoïde, est une petite glande ovoïde de 1,2 à 1,4 cm.'],
  ] },

  // ---------------- le lobe antérieur ----------------
  a_somato: { level: 'antehypo', n: 'Cellules somatotropes (GH)', p: 7, d: [
    ['50 %', 'Les plus nombreuses de l’adénohypophyse. Elles siègent dans les régions latérales et toujours à la périphérie des cordons ; ovoïdes ou polygonales, acidophiles.'],
    ['GH', 'L’hormone de croissance est anabolisante, hyperglycémiante et lipotrope. Elle est stimulée par un facteur hypothalamique, le GRF, et inhibée par la somatostatine.'],
  ] },
  a_mammo: { level: 'antehypo', n: 'Cellules mammotropes (prolactine)', p: 7, d: [
    ['Acidophiles', 'Peu nombreuses en dehors de la grossesse et de l’allaitement ; à partir du 4e mois de la grossesse elles deviennent de plus en plus nombreuses et après l’accouchement, elles deviennent actives.'],
    ['Prolactine', 'La prolactine stimule le développement de la glande mammaire pendant la grossesse, entretient la sécrétion lactée pendant l’allaitement et intervient dans le cycle menstruel. Sa sécrétion est contrôlée par des facteurs hypothalamiques, stimulateur PRF et inhibiteur PIF.'],
  ] },
  a_thyreo: { level: 'antehypo', n: 'Cellules thyréotropes (TSH)', p: 8, d: [
    ['Basophiles', 'Les moins abondantes, basophiles, PAS positives et colorables à l’aldéhyde fuchsine. De grande taille, souvent de forme irrégulière, elles restent en contact avec la lame basale grâce à de longues expansions cytoplasmiques.'],
    ['TSH', 'La TSH stimule la synthèse des hormones thyroïdiennes T3 et T4. Elle est elle-même stimulée par la TRH hypothalamique et inhibée par un feed-back thyroïdien.'],
  ] },
  a_cortico: { level: 'antehypo', n: 'Cellules corticotropes (ACTH)', p: 8, d: [
    ['POMC', 'Elles synthétisent au niveau du RER un précurseur, la POMC, qui se transforme dans les grains en différentes hormones : l’hormone corticotrope ACTH, la bêta-lipoprotéine et le glycopeptide N-terminal. Nombreuses (20 %), elles prédominent dans la région médiane.'],
    ['ACTH', 'L’ACTH contrôle les zones fasciculée et réticulée de la corticosurrénale. La CRH hypothalamique stimule sa sécrétion et les glucocorticoïdes surrénaliens l’inhibent.'],
  ] },
  a_gonado: { level: 'antehypo', n: 'Cellules gonadotropes (FSH, LH)', p: 9, d: [
    ['10 %', 'Peu nombreuses, dispersées dans tout le lobe antérieur ; arrondies et basophiles. La sécrétion de LH est contrôlée par la LH-RH, celle de FSH par la FSH-RH.'],
    ['Action', 'Chez l’homme, la FSH stimule la spermatogenèse ; la LH stimule la synthèse de la testostérone. Chez la femme, la FSH stimule la croissance du follicule ovarien tandis que la LH contrôle l’ovulation et la lutéinisation.'],
  ] },
  a_chromo: { level: 'antehypo', n: 'Cellules chromophobes', p: 6, d: [
    ['Chromophobes', 'Les cellules chromophobes ne sont pas imprégnées par les colorants : ce sont des cellules indifférenciées ou dégranulées.'],
  ] },
  a_stellaires: { level: 'antehypo', n: 'Cellules folliculo-stellaires', p: 9, d: [
    ['1 à 6 %', 'Les cellules folliculo-stellaires représentent 1 à 6 % des cellules de l’adénohypophyse et sont disséminées entre les cordons ou au centre de ces derniers.'],
  ] },
  a_capillaires: { level: 'antehypo', n: 'Capillaires fenêtrés', p: 5, d: [
    ['Fenêtrés', 'Le tissu conjonctif parenchymateux est très peu abondant mais richement vascularisé avec des capillaires de type fenêtré (à pores) pourvus d’une lame basale continue.'],
  ] },

  // ---------------- la thyroïde ----------------
  y_thyreocytes: { level: 'thyroide', n: 'Thyréocytes (cellules folliculaires)', p: 15, d: [
    ['Épithélium', 'Chaque follicule possède une assise unique de cellules cubiques, pavimenteuses ou cylindriques selon l’état fonctionnel de la glande. Les cellules folliculaires sont polarisées, attachées par des systèmes de jonction près du pôle apical.'],
    ['Organites', 'Le RER, bien développé, est surtout basal ; l’appareil de Golgi est apical. Les vésicules d’exocytose sont sous la membrane apicale équipée de microvillosités qui plongent dans le colloïde. Ils produisent les hormones thyroïdiennes T3 et T4.'],
  ], v: {
    repos: [['Au repos', 'Les follicules sont de grande taille, la colloïde est dense et éosinophile, l’épithélium est bas ; les cellules comportent peu d’organites et de rares microvillosités.']],
    active: [['En hyperactivité', 'Les follicules sont de petite taille, la colloïde est basophile, l’épithélium est haut ; les organites sont nombreux ainsi que les vacuoles cytoplasmiques et les microvillosités.']],
  } },
  y_colloide: { level: 'thyroide', n: 'Colloïde', p: 16, d: [
    ['Colloïde', 'La colloïde est une substance gélatineuse d’aspect histologique variable : dense, homogène ou granuleuse, éosinophile ou basophile. Elle est toujours PAS positive. Les contours de la cavité colloïdienne sont parfois festonnés par la présence de vacuoles de résorption.'],
  ] },
  y_cellulesC: { level: 'thyroide', n: 'Cellules C (parafolliculaires)', p: 16, d: [
    ['Calcitonine', 'Volumineuses, à cytoplasme plus clair que celui des cellules folliculaires ; leurs grains de sécrétion sont petits. Elles sont enchâssées dans l’épithélium folliculaire, mais ne viennent jamais en contact avec le colloïde. Elles produisent la calcitonine, hormone hypocalcémiante.'],
    ['Origine', 'Des cellules originaires des crêtes neurales ayant colonisé les corps ultimobranchiaux migrent et s’incorporent à l’ébauche thyroïdienne pour constituer les cellules C.'],
  ] },
  y_capillaires: { level: 'thyroide', n: 'Capillaires', p: 15, d: [
    ['Autour de chaque vésicule', 'Des capillaires sanguins et lymphatiques entourent chaque vésicule.'],
  ] },

  // ---------------- les parathyroïdes ----------------
  p_principales: { level: 'para', n: 'Cellules principales', p: 19, d: [
    ['Cordons', 'Les cellules endocrines sont organisées en cordons. La cellule principale est petite, son cytoplasme est clair ; elle sécrète la parathormone.'],
    ['Cycle', 'Au repos, son cytoplasme est clair et contient de larges plages de glycogène ; en phase sécrétoire il est plus foncé, le glycogène ayant disparu, puis le réticulum et l’appareil de Golgi se développent.'],
  ] },
  p_oxyphiles: { level: 'para', n: 'Cellules oxyphiles', p: 19, d: [
    ['Dès la puberté', 'Plus volumineuses, à noyau petit, dense et central, parfois en voie de pycnose, et à cytoplasme acidophile et granulaire. Leur rôle n’est pas connu.'],
  ] },
  p_adipocytes: { level: 'para', n: 'Adipocytes', p: 19, d: [
    ['Involution', 'Entre les cordons se trouvent des vaisseaux et quelques adipocytes. Chez l’adulte, la glande subit une involution adipeuse.'],
  ] },
  p_os: { level: 'para', n: 'Os : ostéoclastes et ostéoblastes', p: 20, d: [
    ['Réserve de calcium', 'Le squelette représente une réserve énorme de calcium, essentiellement sous forme de phosphates. Selon les besoins, les os incorporent du calcium sous l’effet de la calcitonine qui stimule les ostéoblastes et donc l’ostéogenèse ; le squelette en libère sous l’effet de la parathormone qui stimule l’activité des ostéoclastes et augmente leur nombre.'],
  ] },
  p_sang: { level: 'para', n: 'Capillaire', p: 20, d: [
    ['Calcémie', 'La parathormone, peptide de 84 acides aminés, a une action hypercalcémiante. L’absorption du calcium au niveau du tube digestif augmente sous son influence, dont l’activité dépend en partie de la vitamine D.'],
  ] },

  // ---------------- la surrénale ----------------
  s_capsule: { level: 'surrenale', n: 'Capsule et artères capsulaires', p: 21, d: [
    ['Vascularisation', 'La vascularisation artérielle de la corticosurrénale est assurée par des artères capsulaires qui forment un réseau sous-capsulaire. De ce réseau naissent des anses courtes et longues. La grande majorité du sang ayant traversé le cortex se rend dans la médullaire.'],
  ] },
  s_glomerulee: { level: 'surrenale', n: 'Zone glomérulée', p: 21, d: [
    ['Arceaux', 'C’est la plus externe ; elle est faite d’arceaux prenant la disposition des capillaires ; le cytoplasme des cellules est légèrement chromophile.'],
    ['Aldostérone', 'Elle sécrète les minéralocorticoïdes, le plus important étant l’aldostérone. Cette zone est indépendante de l’hypophyse et est sous le contrôle du système rénine-angiotensine et du rapport sodium-potassium.'],
  ] },
  s_fasciculee: { level: 'surrenale', n: 'Zone fasciculée', p: 22, d: [
    ['Spongiocytes', 'Formée par des cellules organisées en cordons parallèles ; les cellules sont très grandes, leur noyau est volumineux et leur cytoplasme présente des vacuoles volumineuses donnant l’aspect d’un cytoplasme spongieux, d’où le nom de spongiocytes.'],
    ['Cortisol', 'Elle sécrète les glucocorticoïdes (le plus important est le cortisol), d’action hyperglycémiante et anti-inflammatoire. Cette zone est dépendante de l’hypophyse, sous le contrôle de l’ACTH.'],
  ] },
  s_reticulee: { level: 'surrenale', n: 'Zone réticulée', p: 22, d: [
    ['Cordons anastomosés', 'Formée par des cordons cellulaires anastomosés à disposition anarchique, à petites cellules ; le cytoplasme se colore intensément et est pauvre en vacuoles.'],
    ['Androgènes', 'Elle sécrète les androgènes, essentiellement la DHEA et la DHEA-S, la delta-4-androstènedione et la testostérone. Elle est également sous le contrôle de l’ACTH.'],
  ] },
  s_medulla: { level: 'surrenale', n: 'Médullosurrénale', p: 22, d: [
    ['Cellules phéochromes', 'Des cordons cellulaires enchevêtrés séparés par des capillaires ; les cellules, polygonales, sont chargées de grains colorés en jaune brun par le bichromate de potassium.'],
    ['Adrénaline, noradrénaline', 'En microscopie électronique : cellules à adrénaline, à grains denses ; cellules à noradrénaline, à grains en cocarde.'],
  ] },
  s_veine: { level: 'surrenale', n: 'Veine centrale', p: 21, d: [
    ['Sinus veineux', 'Le réseau cortical artériel est en continuité avec un large réseau de sinus veineux de la médullaire, drainé par une large veine centrale qui sort de l’organe.'],
  ] },
};

export const MECHANISMS = [
  { id: 'porte', level: 'axe', title: 'Le système porte et l’antéhypophyse', steps: [
    { p: 4, part: 'h_anterieur', show: 'controle', t: 'Une grande majorité des glandes endocrines sont sous contrôle antéhypophysaire : thyroïde, surrénales, ovaires et testicules. L’antéhypophyse est elle-même sous contrôle hypothalamique.' },
    { p: 12, part: 'h_hypothalamus', show: 'parvo', t: 'Le système parvocellulaire, composé de petites cellules, est en relation avec l’adénohypophyse ; les axones transportant les facteurs hypophysiotropes se terminent au contact des anses capillaires de l’éminence médiane.' },
    { p: 12, part: 'h_porte', show: 'portales', t: 'Le plexus primaire du système porte long est drainé par les veines portales longues qui atteignent l’antéhypophyse ; les capillaires qui en proviennent forment le plexus antéhypophysaire secondaire.' },
    { p: 13, part: 'h_anterieur', show: 'sortie', t: 'Le plexus secondaire antéhypophysaire est drainé à son tour par des veines efférentes qui se jettent dans les sinus de la dure-mère.' },
  ] },
  { id: 'neuro', level: 'axe', title: 'La neurosécrétion posthypophysaire', steps: [
    { p: 12, part: 'h_hypothalamus', show: 'magno', t: 'Le système magnocellulaire, composé de grandes cellules, est en relation avec la neurohypophyse.' },
    { p: 10, part: 'h_tige', show: 'axones', t: 'La tige pituitaire est le lieu de passage des axones à ocytocine et des axones à vasopressine d’origine hypothalamique, qui se terminent au niveau du lobe postérieur.' },
    { p: 10, part: 'h_posterieur', show: 'hering', t: 'Les corps de Hering résultent de l’accumulation des produits de sécrétion dans les terminaisons dilatées des axones hypothalamiques ; ces terminaisons sont associées à un riche réseau capillaire de type fenêtré.' },
  ] },
  { id: 'regulation', level: 'antehypo', title: 'Stimulation et rétrocontrôle', steps: [
    { p: 8, part: 'a_thyreo', show: 'tsh', t: 'La TSH stimule la synthèse des hormones thyroïdiennes T3 et T4. Elle est elle-même stimulée par la TRH hypothalamique et inhibée par un feed-back thyroïdien.' },
    { p: 8, part: 'a_cortico', show: 'acth', t: 'L’ACTH contrôle les zones fasciculée et réticulée de la corticosurrénale. La CRH hypothalamique stimule sa sécrétion et les glucocorticoïdes surrénaliens l’inhibent.' },
    { p: 7, part: 'a_somato', show: 'gh', t: 'L’hormone de croissance est stimulée par un facteur hypothalamique stimulateur, le GRF, et inhibée par la somatostatine.' },
  ] },
  { id: 'activite', level: 'thyroide', title: 'Le follicule au repos et en activité', steps: [
    { p: 17, part: 'y_thyreocytes', show: 'repos', variant: 'repos', t: 'Au repos : les follicules sont de grande taille, la colloïde est dense et éosinophile, l’épithélium est bas.' },
    { p: 17, part: 'y_thyreocytes', show: 'active', variant: 'active', t: 'En hyperactivité : les follicules sont de petite taille, la colloïde est basophile, l’épithélium est haut, les vacuoles et les microvillosités sont nombreuses.' },
    { p: 16, part: 'y_colloide', show: 'resorption', variant: 'active', t: 'Les contours de la cavité colloïdienne sont parfois festonnés ou irréguliers par la présence de vacuoles de résorption.' },
    { p: 16, part: 'y_cellulesC', show: 'calcitonine', variant: 'active', t: 'Les cellules C produisent la calcitonine, hormone hypocalcémiante ; elles ne viennent jamais en contact avec le colloïde.' },
  ] },
  { id: 'calcium', level: 'para', title: 'Parathormone et calcitonine', steps: [
    { p: 20, part: 'p_principales', show: 'pth', t: 'Les parathyroïdes sécrètent la parathormone, peptide de 84 acides aminés dont les 34 premiers possèdent une activité biologique comparable à la molécule entière. Son action est hypercalcémiante.' },
    { p: 20, part: 'p_os', show: 'osteoclastes', t: 'Le squelette libère du calcium sous l’effet de la parathormone qui stimule l’activité des ostéoclastes et augmente leur nombre.' },
    { p: 20, part: 'p_os', show: 'osteoblastes', t: 'Les os incorporent du calcium sous l’effet de la calcitonine qui stimule les ostéoblastes et donc l’ostéogenèse.' },
    { p: 20, part: 'p_sang', show: 'rein', t: 'Les deux hormones agissent sur les reins : la calcitonine augmente la perte urinaire en ions calcium et phosphates tandis que la parathormone favorise la réabsorption tubulaire du calcium ionisé.' },
  ] },
  { id: 'surrenale', level: 'surrenale', title: 'Les trois zones et la médullaire', steps: [
    { p: 21, part: 's_capsule', show: 'sang', t: 'Des artères capsulaires naît un réseau sous-capsulaire, puis des anses courtes et longues ; la grande majorité du sang ayant traversé le cortex se rend dans la médullaire, drainée par une large veine centrale.' },
    { p: 22, part: 's_glomerulee', show: 'aldo', t: 'La zone glomérulée sécrète l’aldostérone ; elle est sous le contrôle du système rénine-angiotensine et du rapport sodium-potassium.' },
    { p: 22, part: 's_fasciculee', show: 'cortisol', t: 'La zone fasciculée sécrète les glucocorticoïdes — le cortisol — sous le contrôle de l’ACTH ; leur action est hyperglycémiante et anti-inflammatoire.' },
    { p: 22, part: 's_reticulee', show: 'androgenes', t: 'La zone réticulée sécrète les androgènes, essentiellement la DHEA, également sous le contrôle de l’ACTH.' },
    { p: 23, part: 's_medulla', show: 'stress', t: 'L’adrénaline agit sur le rythme cardiaque (tachycardie) ; la noradrénaline a une action vasoconstrictrice. Ce qui déclenche ces sécrétions : l’hypotension artérielle, l’effort musculaire, le froid, la douleur, les émotions et l’hypoglycémie.' },
  ] },
];

export const INTRO = [
  'Le système endocrinien est constitué par des organes ou des ensembles de cellules spécialisées dans l’élaboration d’hormones actives sur des cellules cibles situées à distance. Les hormones sont libérées dans le milieu extracellulaire et véhiculées par le sang ; le réseau capillaire accompagnant les cellules endocrines est par conséquent très développé.',
  'Les glandes endocrines ont une architecture en cordons (adénohypophyse, parathyroïdes, cortico- et médullosurrénales, épiphyse) ou une architecture vésiculaire ou folliculaire (thyroïde).',
];
