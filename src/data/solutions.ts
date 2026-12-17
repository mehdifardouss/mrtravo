/**
 * Pages « Solutions ». Les textes décrivent la catégorie de produit de façon générale :
 * ils ne contiennent ni prix, ni délai, ni garantie, ni certification, ni dimension garantie.
 * Les caractéristiques exactes sont confirmées lors de l'étude du projet.
 */
export type Solution = {
  slug: string; title: string; h1: string; description: string; short: string;
  material: 'aluminium' | 'bois' | 'mixte'; family: 'pergola' | 'veranda' | 'vitrage' | 'menuiserie' | 'stores' | 'amenagement';
  product: string; intro: string[]; points: string[]; choices: string[]; related: string[]; demo?: string;
};

export const solutions: Solution[] = [
  {
    slug: 'pergolas-bioclimatiques', title: 'Pergolas bioclimatiques en aluminium', material: 'aluminium', family: 'pergola',
    h1: 'Pergolas bioclimatiques en aluminium sur mesure',
    description: 'Pergola bioclimatique en aluminium à lames orientables : ombre, lumière et ventilation réglables. Découvrez le principe, les options et personnalisez la vôtre en 3D.',
    short: 'Un toit à lames orientables pour régler l’ombre, la lumière et la ventilation.',
    product: 'pergola-bioclimatique-aluminium', demo: 'pergola',
    intro: [
      'Une pergola bioclimatique remplace le toit fixe par des lames orientables. En les inclinant, on laisse entrer la lumière, on crée de l’ombre ou on ventile la terrasse ; en les refermant, on obtient un toit continu.',
      'L’aluminium est un matériau courant pour ces structures : il se fabrique en profilés fins, accepte de nombreuses teintes et ne demande pas de traitement du bois. Le showroom 3D de ce site permet de manipuler les lames, l’éclairage et les stores latéraux.',
    ],
    points: ['Lames orientables pour moduler lumière et ombre', 'Structure en profilés d’aluminium thermolaqué', 'Éclairage LED intégrable à la structure', 'Fermetures latérales : stores, rideaux motorisés ou panneaux vitrés'],
    choices: ['Dimensions et implantation (adossée ou autoportée)', 'Teinte et finition de la structure', 'Motorisation et commande des lames', 'Éclairage, stores et fermetures latérales'],
    related: ['stores-rideaux-motorises', 'fermetures-laterales-vitrees', 'pergolas-bois'],
  },
  {
    slug: 'pergolas-bois', title: 'Pergolas en bois', material: 'bois', family: 'pergola',
    h1: 'Pergolas en bois sur mesure',
    description: 'Pergola en bois sur mesure : structure chaleureuse pour terrasse et jardin. Comprendre les choix de finition et d’entretien, puis demander un devis.',
    short: 'Une structure chaleureuse qui s’intègre au jardin et aux façades.',
    product: 'pergola-bois',
    intro: [
      'La pergola en bois apporte une ambiance naturelle à une terrasse ou à un jardin. Ses poutres et chevrons dessinent une ombre légère, et la structure peut accueillir des plantes grimpantes ou un habillage de toiture.',
      'Le choix de l’essence, de la finition et du traitement détermine l’aspect dans le temps et l’entretien à prévoir. Ces points sont à définir avec le projet.',
    ],
    points: ['Aspect naturel et grain du bois visible', 'Structure légère à poutres et chevrons', 'Possibilité d’ajouter une couverture ou des éléments de protection', 'Intégration avec l’éclairage et le mobilier d’extérieur'],
    choices: ['Essence et finition du bois', 'Dimensions, hauteur et implantation', 'Type de couverture éventuelle', 'Entretien et traitement de surface'],
    related: ['pergolas-bioclimatiques', 'menuiserie-bois', 'amenagement-exterieur'],
  },
  {
    slug: 'verandas-aluminium', title: 'Vérandas en aluminium', material: 'aluminium', family: 'veranda',
    h1: 'Vérandas en aluminium sur mesure',
    description: 'Véranda en aluminium : grandes surfaces vitrées, profilés fins et baies coulissantes. Découvrez les options et testez les ouvertures dans le showroom 3D.',
    short: 'De grandes surfaces vitrées dans une ossature fine en aluminium.',
    product: 'veranda-aluminium', demo: 'alu',
    intro: [
      'Une véranda prolonge l’habitation avec un espace très lumineux. L’ossature en aluminium permet des profilés fins, de grandes surfaces vitrées et des ouvertures coulissantes ou pliantes.',
      'Dans le showroom 3D, la véranda aluminium permet d’ouvrir les panneaux coulissants, de changer la teinte du cadre et de comparer un vitrage clair et teinté.',
    ],
    points: ['Ossature aluminium aux profilés fins', 'Grandes parois vitrées et toiture vitrée', 'Ouvrants coulissants ou pliants', 'Teintes de cadre variées'],
    choices: ['Forme, dimensions et raccord à la maison', 'Teinte du cadre', 'Type de vitrage et de toiture', 'Système d’ouverture'],
    related: ['verandas-bois', 'vitrage-panoramique-coulissant', 'menuiserie-aluminium'],
  },
  {
    slug: 'verandas-bois', title: 'Vérandas en bois', material: 'bois', family: 'veranda',
    h1: 'Vérandas en bois sur mesure',
    description: 'Véranda en bois : structure naturelle, panneaux vitrés panoramiques et finitions au choix. Explorez-la en 3D et comparez les finitions du bois.',
    short: 'Une structure en bois associée à de larges panneaux vitrés.',
    product: 'veranda-bois', demo: 'wood',
    intro: [
      'La véranda en bois associe la chaleur d’une structure naturelle à de grandes surfaces vitrées. Les assemblages visibles et le grain du bois donnent un caractère architectural marqué.',
      'Le showroom 3D présente une véranda bois dont on peut ouvrir les panneaux et comparer plusieurs finitions : chêne clair, naturel ou noyer.',
    ],
    points: ['Structure en bois apparente', 'Panneaux vitrés panoramiques', 'Plusieurs finitions possibles', 'Ambiance naturelle'],
    choices: ['Essence et finition', 'Dimensions et implantation', 'Vitrage et toiture', 'Ouvertures coulissantes'],
    related: ['verandas-aluminium', 'menuiserie-bois', 'pergolas-bois'],
  },
  {
    slug: 'vitrage-panoramique-coulissant', title: 'Vitrage panoramique coulissant', material: 'mixte', family: 'vitrage',
    h1: 'Vitrage panoramique coulissant',
    description: 'Baies vitrées panoramiques coulissantes : larges ouvertures sur la terrasse, cadres aluminium ou bois. Testez l’ouverture dans le showroom 3D.',
    short: 'De larges baies qui ouvrent la maison sur la terrasse et le jardin.',
    product: 'vitrage-panoramique-coulissant', demo: 'main',
    intro: [
      'Une baie coulissante panoramique relie l’intérieur à l’extérieur. Plusieurs vantaux glissent sur des rails pour dégager une large ouverture, et le vitrage laisse entrer la lumière quand elle est fermée.',
      'Le showroom 3D montre une baie à quatre vantaux sur deux rails. L’ouverture centrale se dégage en glissant les vantaux, et le cadre existe en aluminium de plusieurs teintes ou en bois.',
    ],
    points: ['Vantaux coulissants sur rails', 'Grande ouverture libre', 'Cadre aluminium ou bois', 'Vitrage clair ou teinté'],
    choices: ['Nombre de vantaux et type d’ouverture', 'Matériau et teinte du cadre', 'Type de vitrage', 'Seuil et intégration à la maçonnerie'],
    related: ['verandas-aluminium', 'menuiserie-aluminium', 'fermetures-laterales-vitrees'],
  },
  {
    slug: 'fermetures-laterales-vitrees', title: 'Fermetures latérales vitrées', material: 'mixte', family: 'vitrage',
    h1: 'Fermetures latérales vitrées pour pergolas et terrasses',
    description: 'Fermetures latérales vitrées pour pergola ou terrasse : protéger du vent et des regards tout en gardant la vue. Comprendre les options.',
    short: 'Des parois vitrées pour protéger la terrasse sans perdre la vue.',
    product: 'fermetures-laterales-vitrees',
    intro: [
      'Les fermetures latérales vitrées transforment une terrasse ou une pergola en espace plus abrité. Elles limitent le vent et les regards tout en gardant la vue et la lumière.',
      'Elles peuvent être fixes ou coulissantes, et se combinent avec des stores ou des rideaux pour moduler l’intimité.',
    ],
    points: ['Protection contre le vent', 'Vue et lumière conservées', 'Panneaux fixes ou coulissants', 'Compatible avec stores et rideaux'],
    choices: ['Côtés à fermer', 'Panneaux fixes ou coulissants', 'Type de vitrage', 'Combinaison avec des stores'],
    related: ['pergolas-bioclimatiques', 'stores-rideaux-motorises', 'vitrage-panoramique-coulissant'],
  },
  {
    slug: 'stores-rideaux-motorises', title: 'Stores et rideaux latéraux motorisés', material: 'mixte', family: 'stores',
    h1: 'Stores et rideaux latéraux motorisés',
    description: 'Stores et rideaux latéraux motorisés pour pergola : intimité, protection solaire et ambiance. Manipulez-les en 3D dans le showroom.',
    short: 'Une intimité réglable : le store se déploie ou se range à la demande.',
    product: 'stores-rideaux-motorises', demo: 'pergola',
    intro: [
      'Les stores et rideaux latéraux se déploient le long des côtés d’une pergola pour créer un espace plus intime, filtrer le soleil bas ou couper la vue depuis l’extérieur.',
      'Dans le showroom 3D, le store gauche et le store droit se commandent séparément : ils se déploient en plis, puis se rassemblent côté mur à l’ouverture.',
    ],
    points: ['Commande indépendante de chaque côté', 'Intimité et protection solaire', 'Toile au choix', 'Motorisation pour une manœuvre simple'],
    choices: ['Côtés à équiper', 'Type et teinte de toile', 'Motorisation et commande', 'Fixation à la structure'],
    related: ['pergolas-bioclimatiques', 'fermetures-laterales-vitrees', 'amenagement-exterieur'],
  },
  {
    slug: 'menuiserie-aluminium', title: 'Menuiserie aluminium', material: 'aluminium', family: 'menuiserie',
    h1: 'Menuiserie aluminium sur mesure',
    description: 'Menuiserie aluminium sur mesure : fenêtres, portes et châssis aux profilés fins. Comprendre les choix de teinte, de vitrage et d’ouverture.',
    short: 'Fenêtres, portes et châssis aux profilés fins.',
    product: 'menuiserie-aluminium',
    intro: [
      'La menuiserie aluminium regroupe fenêtres, portes et châssis réalisés avec des profilés fins et résistants. Elle convient aux grandes ouvertures et aux architectures contemporaines.',
      'La teinte, le type de vitrage et le mode d’ouverture se choisissent selon le bâtiment et l’usage.',
    ],
    points: ['Profilés fins', 'Larges surfaces vitrées possibles', 'Nombreuses teintes', 'Ouvertures battantes, coulissantes ou fixes'],
    choices: ['Dimensions et type d’ouverture', 'Teinte', 'Vitrage', 'Quincaillerie et finitions'],
    related: ['menuiserie-bois', 'vitrage-panoramique-coulissant', 'verandas-aluminium'],
  },
  {
    slug: 'menuiserie-bois', title: 'Menuiserie bois', material: 'bois', family: 'menuiserie',
    h1: 'Menuiserie bois sur mesure',
    description: 'Menuiserie bois sur mesure : portes, fenêtres et ouvrages d’extérieur. Comprendre les finitions et les choix pour votre projet.',
    short: 'Portes, fenêtres et ouvrages en bois façonnés sur mesure.',
    product: 'menuiserie-bois',
    intro: [
      'La menuiserie bois permet de réaliser portes, fenêtres et ouvrages sur mesure, avec la chaleur et la variété d’aspect propres au matériau.',
      'L’essence, la finition et le traitement se définissent selon l’exposition et l’entretien souhaité.',
    ],
    points: ['Ouvrages sur mesure', 'Aspect naturel', 'Finitions variées', 'Assortiment avec pergolas et vérandas en bois'],
    choices: ['Essence et finition', 'Dimensions et dessin', 'Vitrage éventuel', 'Entretien'],
    related: ['menuiserie-aluminium', 'verandas-bois', 'pergolas-bois'],
  },
  {
    slug: 'amenagement-exterieur', title: 'Aménagement extérieur personnalisé', material: 'mixte', family: 'amenagement',
    h1: 'Aménagement extérieur personnalisé',
    description: 'Aménagement extérieur personnalisé : terrasse, pergola, véranda et fermetures pensés ensemble pour un espace de vie extérieur cohérent.',
    short: 'Terrasse, pergola, véranda et fermetures pensés comme un ensemble.',
    product: 'amenagement-exterieur',
    intro: [
      'Un espace extérieur réussi associe plusieurs éléments : structure d’ombrage, fermetures, vitrage, éclairage et mobilier. Les concevoir ensemble garantit une cohérence de style et de proportions.',
      'Chaque projet part des contraintes du lieu : orientation, surface, accès et usages.',
    ],
    points: ['Vision d’ensemble du projet', 'Cohérence des matériaux et des teintes', 'Pergola, véranda et vitrage associés', 'Éclairage et ambiance'],
    choices: ['Usages souhaités (repas, détente, réception)', 'Matériaux dominants', 'Éléments à associer', 'Éclairage et ambiance'],
    related: ['pergolas-bioclimatiques', 'verandas-aluminium', 'pergolas-bois'],
  },
];
export const bySlug = (s: string) => solutions.find((x) => x.slug === s)!;
