// What each relief of a tooth is (lib/anatomy/teeth.js), for the single-tooth
// atlas. Keyed by the relief's name: «Crête marginale mésiale» is the same
// thing on a premolar and on a molar, so it is written once.
//
// Written here, in French, in the course's own terms (Pr Ghorbel, Pr Agtouzi):
// standard descriptive dental anatomy, not copied from a book. Where the
// model places a point by rule rather than by a line it can see — the collet,
// which the scan does not show — the description says so.

export const RELIEF_NOTES = {
  // ------------------------------------------------------------ every tooth
  'Zone de contact mésiale': {
    what: `Le point où la dent touche sa voisine du côté de la ligne médiane.
      Sur les incisives il est près du bord libre ; il descend vers le tiers
      moyen à mesure qu'on va vers les molaires.`,
    note: `Le contact protège la papille gingivale : sous lui s'ouvre
      l'embrasure cervicale, que la gencive remplit.`,
  },
  'Zone de contact distale': {
    what: `Le point où la dent touche sa voisine du côté opposé à la ligne
      médiane. Il est toujours un peu plus cervical que le contact mésial de
      la même dent.`,
    note: `Entre deux contacts s'ouvrent les embrasures : occlusale (ou
      incisive) au-dessus, cervicale au-dessous, vestibulaire et linguale de
      chaque côté.`,
  },
  'Maximum de bombé vestibulaire': {
    what: `Le point le plus saillant de la face vestibulaire, vu de profil.
      Sur toutes les dents il est au tiers cervical.`,
    note: `Il écarte le bol alimentaire de la gencive marginale : trop
      marqué sur une couronne prothétique, il laisse la plaque s'accumuler
      dessous ; trop plat, l'aliment frappe la gencive.`,
  },
  'Maximum de bombé palatin': {
    what: `Le point le plus saillant de la face palatine, vu de profil. Au
      tiers cervical sur les dents antérieures (le cingulum), au tiers moyen
      sur les prémolaires et les molaires.`,
  },
  'Maximum de bombé lingual': {
    what: `Le point le plus saillant de la face linguale, vu de profil. Au
      tiers cervical sur les dents antérieures (le cingulum), au tiers moyen
      sur les prémolaires et les molaires.`,
  },
  'Collet (ligne cervicale) vestibulaire': {
    what: `La jonction amélo-cémentaire sur la face vestibulaire : là où
      l'émail de la couronne s'arrête et où commence le cément de la racine.
      Sa courbure est convexe vers l'apex.`,
    note: `Placée ici d'après la hauteur de couronne des tables du cours :
      le scanner ne distingue pas l'émail du cément.`,
  },
  'Collet (ligne cervicale) palatin': {
    what: `La jonction amélo-cémentaire sur la face palatine, convexe vers
      l'apex comme sur la face vestibulaire. Sur les faces proximales elle
      remonte vers le bord libre ou la face occlusale — d'autant plus que la
      dent est antérieure.`,
    note: `Placée d'après la hauteur de couronne des tables du cours : le
      scanner ne distingue pas l'émail du cément.`,
  },
  'Collet (ligne cervicale) lingual': {
    what: `La jonction amélo-cémentaire sur la face linguale, convexe vers
      l'apex. Sur les faces proximales elle remonte vers le bord libre ou la
      face occlusale — d'autant plus que la dent est antérieure.`,
    note: `Placée d'après la hauteur de couronne des tables du cours : le
      scanner ne distingue pas l'émail du cément.`,
  },

  // ------------------------------------------------------------ incisives
  'Bord libre (incisif)': {
    what: `Le bord tranchant de la couronne, qui coupe les aliments. À
      l'éruption il porte trois mamelons, trace des trois lobes
      vestibulaires ; ils s'usent dans les années qui suivent.`,
    note: `Sur l'incisive centrale maxillaire il est rectiligne ; sur la
      latérale, plus arrondi. Une incisive mandibulaire a un bord presque
      perpendiculaire à l'axe vestibulo-lingual.`,
  },
  'Angle mésio-incisif': {
    what: `L'angle que fait le bord libre avec la face mésiale. Sur les
      incisives il est le plus aigu des deux — presque droit sur la centrale
      maxillaire.`,
    note: `C'est l'un des critères pour reconnaître le côté d'une incisive
      isolée : l'angle mésial est plus vif, l'angle distal plus arrondi.`,
  },
  'Angle disto-incisif': {
    what: `L'angle que fait le bord libre avec la face distale. Toujours
      plus arrondi et plus ouvert que l'angle mésial, surtout sur
      l'incisive latérale maxillaire.`,
  },
  Cingulum: {
    what: `Le renflement du tiers cervical de la face palatine (ou linguale)
      des dents antérieures. C'est le lobe lingual, le quatrième lobe de
      développement d'une incisive ou d'une canine.`,
    note: `Plus marqué sur les dents maxillaires que sur les mandibulaires ;
      très saillant sur la canine maxillaire.`,
  },
  'Fosse palatine': {
    what: `La dépression de la face palatine, entre le cingulum en bas et
      les deux crêtes marginales sur les côtés : la forme « en pelle » de
      l'incisive maxillaire.`,
    note: `Profonde sur l'incisive latérale, où elle se termine souvent en
      un puits (foramen cæcum).`,
  },
  'Fosse linguale': {
    what: `La dépression de la face linguale, entre le cingulum et les deux
      crêtes marginales. Sur une incisive mandibulaire elle est peu
      profonde et les crêtes marginales à peine visibles.`,
  },
  'Crête marginale palatine mésiale': {
    what: `Le relief d'émail qui borde la face palatine du côté mésial, du
      cingulum à l'angle mésio-incisif.`,
  },
  'Crête marginale palatine distale': {
    what: `Le relief d'émail qui borde la face palatine du côté distal, du
      cingulum à l'angle disto-incisif.`,
  },
  'Crête marginale linguale mésiale': {
    what: `Le relief d'émail qui borde la face linguale du côté mésial, du
      cingulum à l'angle mésio-incisif. Discret sur les incisives
      mandibulaires.`,
  },
  'Crête marginale linguale distale': {
    what: `Le relief d'émail qui borde la face linguale du côté distal, du
      cingulum à l'angle disto-incisif.`,
  },
  'Foramen cæcum (puits palatin)': {
    what: `Un petit puits au fond de la fosse palatine, juste au-dessus du
      cingulum, là où les deux crêtes marginales se rejoignent. Fréquent
      sur l'incisive latérale maxillaire.`,
    note: `Un piège à plaque et une porte d'entrée de la carie : il est
      souvent scellé préventivement. Un sillon palato-gingival peut en
      partir et descendre sur la racine.`,
  },
  Apex: {
    what: `L'extrémité de la racine, où s'ouvre le foramen apical par lequel
      le paquet vasculo-nerveux entre dans la pulpe.`,
    note: `Le foramen apical est rarement au sommet exact : le plus souvent
      à un demi-millimètre ou un millimètre à côté.`,
  },

  // ------------------------------------------------------------ canines
  'Pointe cuspidienne': {
    what: `Le sommet de la cuspide unique de la canine. Sur la canine
      maxillaire il est légèrement mésial par rapport à l'axe de la dent.`,
    note: `C'est elle qui guide la mandibule dans les mouvements latéraux
      (la fonction canine) et sépare les dents antérieures des
      postérieures.`,
  },
  'Versant cuspidien mésial': {
    what: `La pente qui descend de la pointe vers la face mésiale. Le plus
      court des deux versants, et le moins incliné.`,
    note: `Mésial court, distal long : c'est ce qui donne le côté d'une
      canine isolée.`,
  },
  'Versant cuspidien distal': {
    what: `La pente qui descend de la pointe vers la face distale. Plus long
      que le versant mésial, et plus incliné.`,
  },
  'Arête vestibulaire': {
    what: `La crête verticale qui parcourt la face vestibulaire, de la
      pointe de la cuspide vers le collet. Elle est la trace du lobe
      vestibulaire central.`,
    note: `Très nette sur la canine maxillaire et sur la cuspide
      vestibulaire de la première prémolaire maxillaire.`,
  },
  'Arête palatine': {
    what: `La crête verticale de la face palatine de la canine, de la
      pointe au cingulum. Elle sépare deux fossettes palatines, mésiale et
      distale.`,
  },
  'Arête linguale': {
    what: `La crête verticale de la face linguale de la canine, de la
      pointe au cingulum. Moins marquée que sur la canine maxillaire.`,
  },
  'Fossette palatine mésiale': {
    what: `Le creux de la face palatine de la canine entre l'arête palatine
      et la crête marginale mésiale.`,
  },
  'Fossette palatine distale': {
    what: `Le creux de la face palatine de la canine entre l'arête palatine
      et la crête marginale distale.`,
  },
  'Fossette linguale mésiale': {
    what: `Le creux de la face linguale de la canine entre l'arête linguale
      et la crête marginale mésiale.`,
  },
  'Fossette linguale distale': {
    what: `Le creux de la face linguale de la canine entre l'arête linguale
      et la crête marginale distale.`,
  },

  // ------------------------------------------------------------ cuspides
  'Pointe de la cuspide vestibulaire': {
    what: `Le sommet de la cuspide vestibulaire. Chaque cuspide a quatre
      versants : deux qui descendent vers les faces mésiale et distale
      (les arêtes), un vestibulaire et un occlusal (l'arête occlusale).`,
    note: `Sur une prémolaire maxillaire, la cuspide vestibulaire est la
      plus haute ; sur la première prémolaire mandibulaire elle domine
      largement une cuspide linguale réduite.`,
  },
  'Pointe de la cuspide palatine': {
    what: `Le sommet de la cuspide palatine. Plus basse que la vestibulaire
      sur la première prémolaire maxillaire (environ 1 mm), presque à la
      même hauteur sur la deuxième.`,
    note: `Elle est légèrement mésiale par rapport au centre de la couronne
      sur la première prémolaire.`,
  },
  'Pointe de la cuspide linguale': {
    what: `Le sommet de la cuspide linguale. Sur la première prémolaire
      mandibulaire elle est petite, très basse, presque non fonctionnelle.`,
  },
  'Pointe de la cuspide mésio-vestibulaire': {
    what: `Le sommet de la cuspide mésio-vestibulaire, à l'angle mésial de
      la face vestibulaire.`,
    note: `Sur une molaire mandibulaire c'est la plus large des cuspides
      vestibulaires. Sur une première molaire maxillaire, en occlusion
      normale (classe I d'Angle), elle se place dans le sillon vestibulaire
      de la première molaire mandibulaire.`,
  },
  'Pointe de la cuspide disto-vestibulaire': {
    what: `Le sommet de la cuspide disto-vestibulaire, à l'angle distal de
      la face vestibulaire.`,
  },
  'Pointe de la cuspide mésio-palatine': {
    what: `Le sommet de la cuspide mésio-palatine : la plus grande et la
      plus haute des cuspides d'une molaire maxillaire.`,
    note: `C'est la principale cuspide d'appui de la molaire maxillaire :
      elle s'emboîte dans la fosse centrale de la molaire mandibulaire.`,
  },
  'Pointe de la cuspide disto-palatine': {
    what: `Le sommet de la cuspide disto-palatine : la plus petite des
      quatre, et la première à se réduire ou à disparaître sur les deuxième
      et troisième molaires.`,
  },
  'Pointe de la cuspide mésio-linguale': {
    what: `Le sommet de la cuspide mésio-linguale : sur une molaire
      mandibulaire, la plus haute des cuspides.`,
  },
  'Pointe de la cuspide disto-linguale': {
    what: `Le sommet de la cuspide disto-linguale, du côté distal de la face
      linguale.`,
  },
  'Pointe de la cuspide distale': {
    what: `Le sommet de la cinquième cuspide de la première molaire
      mandibulaire, la plus petite, à l'angle disto-vestibulaire de la
      couronne.`,
    note: `Trois cuspides vestibulaires et deux linguales : c'est ce qui
      distingue la première molaire mandibulaire de la deuxième, qui n'en a
      que quatre.`,
  },

  // ------------------------------------------------------------ table occlusale
  'Crête marginale mésiale': {
    what: `Le bourrelet d'émail qui ferme la table occlusale du côté mésial,
      d'une cuspide à l'autre.`,
    note: `Avec la crête marginale de la dent voisine, elle forme la paroi
      de l'embrasure occlusale : un contact mal placé y laisse s'enfoncer
      les fibres alimentaires.`,
  },
  'Crête marginale distale': {
    what: `Le bourrelet d'émail qui ferme la table occlusale du côté distal.
      Le plus souvent un peu plus bas que la crête marginale mésiale.`,
  },
  'Fossette marginale mésiale': {
    what: `Le creux de la table occlusale juste en dedans de la crête
      marginale mésiale, à l'extrémité mésiale du sillon central.`,
  },
  'Fossette marginale distale': {
    what: `Le creux de la table occlusale juste en dedans de la crête
      marginale distale, à l'extrémité distale du sillon central.`,
  },
  'Sillon de coalescence (intercuspidien)': {
    what: `Le sillon principal de la table occlusale d'une prémolaire
      maxillaire, orienté mésio-distalement entre la cuspide vestibulaire
      et la cuspide palatine. Il marque l'endroit où les lobes de
      développement se sont soudés.`,
    note: `Long et net sur la première prémolaire ; court et entouré de
      sillons secondaires sur la deuxième.`,
  },
  'Sillon d’échappement des aliments': {
    what: `Le sillon qui franchit la crête marginale mésiale de la première
      prémolaire maxillaire et descend sur la face mésiale.`,
    note: `Caractéristique de cette dent : la deuxième prémolaire n'en a
      pas.`,
  },
  'Dépression mésiale (concavité de la couronne)': {
    what: `La concavité de la face mésiale de la première prémolaire
      maxillaire, près du collet, qui se prolonge sur le tronc radiculaire
      jusqu'à la bifurcation.`,
    note: `Elle compte en clinique : une matrice ou une couronne qui ne la
      respecte pas laisse un espace où s'accumule la plaque.`,
  },
  'Arête transverse': {
    what: `La crête continue qui relie la cuspide vestibulaire à la cuspide
      linguale de la première prémolaire mandibulaire et coupe la table
      occlusale en deux fossettes, mésiale et distale.`,
  },
  'Sillon mésio-lingual (d’échappement des aliments)': {
    what: `Le sillon qui sépare la cuspide linguale de la crête marginale
      mésiale de la première prémolaire mandibulaire et descend sur la face
      linguale.`,
  },
  'Fosse centrale': {
    what: `Le creux le plus profond de la table occlusale, où se rejoignent
      les sillons principaux. Il reçoit la cuspide d'appui de la dent
      antagoniste.`,
  },
  'Fossette mésiale': {
    what: `Le creux triangulaire de la table occlusale près de la crête
      marginale mésiale, à l'extrémité mésiale du sillon central.`,
  },
  'Fossette distale': {
    what: `Le creux triangulaire de la table occlusale près de la crête
      marginale distale, à l'extrémité distale du sillon central.`,
  },
  'Fosse distale': {
    what: `Sur une molaire maxillaire, le creux situé en arrière de la crête
      oblique, entre la cuspide disto-vestibulaire et la cuspide
      disto-palatine.`,
  },
  'Crête oblique': {
    what: `La crête d'émail qui traverse la table occlusale d'une molaire
      maxillaire en diagonale, de la cuspide mésio-palatine à la cuspide
      disto-vestibulaire. Elle sépare la fosse centrale de la fosse
      distale.`,
    note: `Propre aux molaires maxillaires : c'est le premier signe pour
      reconnaître une molaire du haut sur une table occlusale.`,
  },
  'Sillon vestibulaire': {
    what: `Le sillon qui sépare les deux cuspides vestibulaires et descend
      sur la face vestibulaire, où il se termine souvent par une
      fossette.`,
    note: `Sur une molaire mandibulaire, en classe I d'Angle, il reçoit la
      cuspide mésio-vestibulaire de la première molaire maxillaire.`,
  },
  'Sillon disto-palatin': {
    what: `Le sillon qui sépare la cuspide disto-palatine du reste de la
      couronne d'une molaire maxillaire et descend sur la face palatine.`,
  },
  'Sillon lingual': {
    what: `Le sillon qui sépare les cuspides linguales et descend sur la
      face linguale.`,
  },
  'Sillon mésio-vestibulaire': {
    what: `Le sillon qui sépare la cuspide mésio-vestibulaire de la cuspide
      disto-vestibulaire de la première molaire mandibulaire et descend sur
      la face vestibulaire.`,
  },
  'Sillon disto-vestibulaire': {
    what: `Le sillon qui sépare la cuspide disto-vestibulaire de la cuspide
      distale de la première molaire mandibulaire.`,
  },
  'Tubercule de Carabelli': {
    what: `Une cuspide supplémentaire, inconstante, sur la face palatine de
      la cuspide mésio-palatine de la première molaire maxillaire, au tiers
      moyen.`,
    note: `Présente sous une forme ou une autre chez une grande partie des
      sujets — d'un simple sillon à une vraie cuspide. Sans fonction en
      occlusion. Le modèle est un spécimen qui la porte.`,
  },

  // ------------------------------------------------------------ racines
  'Tronc radiculaire (furcation)': {
    what: `La partie de la racine encore commune, entre le collet et
      l'endroit où elle se divise (la furcation) en racine vestibulaire et
      racine palatine.`,
    note: `Un tronc long protège la furcation de la maladie parodontale ;
      une fois atteinte, elle se nettoie mal.`,
  },
  'Tronc radiculaire (furcation vestibulaire)': {
    what: `La partie de la racine encore commune, entre le collet et la
      furcation, ici sur la face vestibulaire, où les racines se
      séparent.`,
    note: `Plus le tronc est court, plus la furcation est exposée tôt dans
      une maladie parodontale. L'entrée de la furcation est souvent plus
      étroite qu'une curette.`,
  },
  'Apex vestibulaire': {
    what: `L'extrémité de la racine vestibulaire.`,
  },
  'Apex palatin': {
    what: `L'extrémité de la racine palatine : la plus longue des racines
      d'une molaire maxillaire, inclinée vers le palais.`,
    note: `Les apex des prémolaires et molaires maxillaires sont proches du
      plancher du sinus maxillaire, parfois à travers une lame osseuse très
      fine.`,
  },
  'Apex mésio-vestibulaire': {
    what: `L'extrémité de la racine mésio-vestibulaire, large et aplatie,
      qui porte souvent deux canaux (le second, MV2, difficile à trouver).`,
  },
  'Apex disto-vestibulaire': {
    what: `L'extrémité de la racine disto-vestibulaire, la plus courte et la
      plus fine des trois racines d'une molaire maxillaire.`,
  },
  'Apex mésial': {
    what: `L'extrémité de la racine mésiale : large dans le sens
      vestibulo-lingual, aplatie, souvent incurvée vers distal. Elle porte
      le plus souvent deux canaux.`,
  },
  'Apex distal': {
    what: `L'extrémité de la racine distale, plus droite et moins large que
      la mésiale. Un canal, parfois deux.`,
  },
};
