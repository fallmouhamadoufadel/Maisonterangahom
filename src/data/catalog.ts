import { CategorySlug, CustomerReview, Product } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_salon_teranga_1797193243227.jpg';

const IMG_DECO = '/src/assets/images/product_decoration_ceramique_1797193242803.jpg';
const IMG_CUISINE = '/src/assets/images/product_cuisine_table_1797193243453.jpg';
const IMG_CONFORT = '/src/assets/images/product_confort_linge_1797193243270.jpg';
const IMG_MAISON = '/src/assets/images/product_maison_rangement_1797193243976.jpg';
const IMG_ACCESSOIRES = '/src/assets/images/product_accessoires_bougie_1797193244188.jpg';

export interface CategoryTile {
  slug: Exclude<CategorySlug, 'Toutes'>;
  title: string;
  subtitle: string;
  image: string;
}

export const CATEGORY_TILES: CategoryTile[] = [
  {
    slug: 'Maison',
    title: 'Maison & Organisation',
    subtitle: 'Paniers tressés, rangements d’entrée et ordre serein',
    image: IMG_MAISON,
  },
  {
    slug: 'Décoration',
    title: 'Décoration',
    subtitle: 'Vases en grès mat, bougeoirs en travertin et pièces sculpturales',
    image: IMG_DECO,
  },
  {
    slug: 'Cuisine',
    title: 'Cuisine & Table',
    subtitle: 'Vaisselle émaillée, plateaux de bois et linge de table',
    image: IMG_CUISINE,
  },
  {
    slug: 'Confort',
    title: 'Confort & Textile',
    subtitle: 'Plaids gaufrés et housses de coussins en lin lavé',
    image: IMG_CONFORT,
  },
  {
    slug: 'Accessoires',
    title: 'Accessoires',
    subtitle: 'Bougies ambrées, diffuseurs boisés et vide-poches en laiton',
    image: IMG_ACCESSOIRES,
  },
  {
    slug: 'Nouveautés',
    title: 'Nouveautés',
    subtitle: 'Les dernières arrivées de la collection saisonnière',
    image: HERO_IMAGE,
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'vase-almadies-gres',
    name: 'Trio de vases Almadies en grès mat',
    category: 'Décoration',
    priceFcfa: 18500,
    originalPriceFcfa: 22000,
    shortDescription: 'Trois silhouettes minimalistes en céramique mate aux tons sable, écru et vert forêt.',
    fullDescription:
      'Façonnés avec une finition veloutée résistante à l’humidité, ces trois vases s’adaptent aussi bien aux branches d’eucalyptus séchées qu’aux fleurs fraîches. Une signature apaisante pour une console d’entrée ou une table basse.',
    dimensions: 'Hauteurs : 14 cm, 19 cm et 23 cm',
    materials: 'Grès céramique cuit à haute température',
    variants: ['Sable & Vert Forêt', 'Écru Pur'],
    image: IMG_DECO,
    gallery: [
      {
        src: IMG_DECO,
        alt: 'Trio de vases Almadies en grès mat sur socle en travertin',
        caption: 'Vue d’ensemble sur travertin naturel',
        focalClass: 'object-center',
      },
      {
        src: IMG_DECO,
        alt: 'Détail du vase vert forêt en céramique mate',
        caption: 'Finition mate satinée vert forêt',
        focalClass: 'object-center scale-125',
      },
      {
        src: HERO_IMAGE,
        alt: 'Mise en situation dans un salon contemporain à Dakar',
        caption: 'Inspiration salon lumineux',
        focalClass: 'object-bottom',
      },
    ],
    isBestSeller: true,
    isPromo: true,
    inStock: true,
  },
  {
    id: 'panier-mermoz-jonc',
    name: 'Duo de paniers Mermoz en jonc tressé',
    category: 'Maison',
    priceFcfa: 21000,
    originalPriceFcfa: 24500,
    shortDescription: 'Paniers structurés en fibres naturelles avec poignées en cuir pleine fleur.',
    fullDescription:
      'Idéals pour organiser les plaids au salon, le linge dans la chambre ou les magazines au bureau. Le tressage dense conserve une tenue impeccable dans le temps et réchauffe instantanément l’espace.',
    dimensions: 'Grand : 40 × 30 × 28 cm · Moyen : 32 × 24 × 22 cm',
    materials: 'Jonc de mer naturel et cuir tannage végétal',
    variants: ['Naturel & Cuir Camel', 'Naturel & Cuir Noir'],
    image: IMG_MAISON,
    gallery: [
      {
        src: IMG_MAISON,
        alt: 'Duo de paniers Mermoz en jonc tressé avec poignées cuir',
        caption: 'Format duo grand et moyen',
        focalClass: 'object-left',
      },
      {
        src: IMG_MAISON,
        alt: 'Détail des poignées rivetées en cuir',
        caption: 'Coutures et rivets laiton brossé',
        focalClass: 'object-left scale-125',
      },
      {
        src: HERO_IMAGE,
        alt: 'Intégration des paniers dans un intérieur chaleureux',
        caption: 'Harmonie dans la pièce de vie',
        focalClass: 'object-right',
      },
    ],
    isBestSeller: true,
    isPromo: true,
    inStock: true,
  },
  {
    id: 'service-plateau-goree',
    name: 'Assiette creuse & bol Gorée en grès moucheté',
    category: 'Cuisine',
    priceFcfa: 14500,
    shortDescription: 'Ensemble 3 pièces en céramique artisanale pour une table raffinée au quotidien.',
    fullDescription:
      'Émaillé à la main dans un ton beige moucheté intemporel, cet ensemble résiste au micro-ondes et au lave-vaisselle. Parfait pour recevoir avec élégance sans effort.',
    dimensions: 'Assiette plate 27 cm · Assiette dessert 21 cm · Bol 15 cm',
    materials: 'Grès émaillé sans plomb',
    variants: ['Beige Moucheté', 'Blanc Craie'],
    image: IMG_CUISINE,
    gallery: [
      {
        src: IMG_CUISINE,
        alt: 'Service de table Gorée en grès moucheté',
        caption: 'Composition complète 3 pièces',
        focalClass: 'object-left',
      },
      {
        src: IMG_CUISINE,
        alt: 'Détail de l’émail moucheté artisanal',
        caption: 'Texture émaillée mouchetée',
        focalClass: 'object-left scale-125',
      },
    ],
    isBestSeller: true,
    isNew: true,
    inStock: true,
  },
  {
    id: 'plaid-saly-gaufre',
    name: 'Plaid Saly en coton gaufré biologique',
    category: 'Confort',
    priceFcfa: 16500,
    shortDescription: 'Couverture légère et respirante au tissage nid d’abeille, adaptée au climat sénégalais.',
    fullDescription:
      'Pensé pour les soirées climatisées ou la sieste en terrasse, son coton peigné offre une douceur immédiate tout en laissant circuler l’air. Ne bouloche pas au lavage.',
    dimensions: '150 × 210 cm',
    materials: '100 % coton biologique certifié (340 g/m²)',
    variants: ['Vert Forêt', 'Beige Sable', 'Ivoire Doux'],
    image: IMG_CONFORT,
    gallery: [
      {
        src: IMG_CONFORT,
        alt: 'Plaid Saly en coton gaufré vert forêt et sable',
        caption: 'Tissage gaufré épais et respirant',
        focalClass: 'object-left',
      },
      {
        src: IMG_CONFORT,
        alt: 'Détail de la texture nid d’abeille du plaid',
        caption: 'Finitions ourlées et fibres naturelles',
        focalClass: 'object-left scale-125',
      },
    ],
    isBestSeller: true,
    inStock: true,
  },
  {
    id: 'bougie-ambre-cedre',
    name: 'Bougie parfumée Ambre & Bois de Santal',
    category: 'Accessoires',
    priceFcfa: 9500,
    shortDescription: 'Verre ambré côtelé, couvercle en noyer et cire végétale pour 45h de diffusion douce.',
    fullDescription:
      'Coulée à base de cire de soja sans paraffine, cette bougie diffuse des notes boisées, chaudes et apaisantes sans fumée noire. Le verre côtelé devient un élégant photophore une fois consumé.',
    dimensions: '240 g · Hauteur 10,5 cm',
    materials: 'Cire végétale de soja, mèche coton, verre cannelé et bois',
    variants: ['Ambre & Santal', 'Cèdre & Bergamote'],
    image: IMG_ACCESSOIRES,
    gallery: [
      {
        src: IMG_ACCESSOIRES,
        alt: 'Bougie parfumée en verre ambré côtelé avec couvercle en bois',
        caption: 'Verre ambré côtelé et capot en noyer',
        focalClass: 'object-left',
      },
      {
        src: IMG_ACCESSOIRES,
        alt: 'Ambiance bougie allumée sur pierre travertin',
        caption: 'Lumière douce et chaleureuse',
        focalClass: 'object-left scale-125',
      },
    ],
    isNew: true,
    inStock: true,
  },
  {
    id: 'housses-coussins-lin',
    name: 'Lot de 2 housses de coussin Fann en lin lavé',
    category: 'Confort',
    priceFcfa: 12500,
    originalPriceFcfa: 15000,
    shortDescription: 'Fermeture par boutons en bois naturel et toucher souple pour canapé ou chambre.',
    fullDescription:
      'Le lin lavé régule naturellement la chaleur et apporte un tombé élégant sans nécessiter de repassage strict. Boutonnage discret en bois massif au dos.',
    dimensions: '45 × 45 cm (lot de 2 housses)',
    materials: 'Lin européen lavé aux enzymes',
    variants: ['Vert Forêt & Écru', 'Sable & Lin Naturel'],
    image: IMG_CONFORT,
    gallery: [
      {
        src: IMG_CONFORT,
        alt: 'Housses de coussin Fann en lin lavé avec boutons en bois',
        caption: 'Détail du boutonnage en bois naturel',
        focalClass: 'object-right',
      },
      {
        src: HERO_IMAGE,
        alt: 'Coussins disposés sur un canapé en lin beige',
        caption: 'Rendu sur canapé de salon',
        focalClass: 'object-left',
      },
    ],
    isNew: true,
    isPromo: true,
    inStock: true,
  },
  {
    id: 'plateau-ovale-teak',
    name: 'Plateau de service ovale Casamance en bois massif',
    category: 'Cuisine',
    priceFcfa: 15500,
    shortDescription: 'Sculpté dans une pièce de bois dur huilé pour servir thé, apéritifs ou fruits.',
    fullDescription:
      'Chaque plateau révèle un veinage unique protégé par une huile alimentaire naturelle. Ses rebords arrondis offrent une prise en main confortable et stable.',
    dimensions: '38 × 21 × 2,5 cm',
    materials: 'Bois massif traité à l’huile alimentaire',
    variants: ['Noyer Foncé', 'Chêne Doré'],
    image: IMG_CUISINE,
    gallery: [
      {
        src: IMG_CUISINE,
        alt: 'Plateau ovale en bois massif sur table en travertin',
        caption: 'Veinage naturel et rebord sculpté',
        focalClass: 'object-right',
      },
      {
        src: IMG_CUISINE,
        alt: 'Présentation avec carafe et linge de table en lin',
        caption: 'Idéal pour le service du café ou bissap',
        focalClass: 'object-center',
      },
    ],
    isNew: true,
    inStock: true,
  },
  {
    id: 'vide-poche-entree-noyer',
    name: 'Organisateur d’entrée Plateau en noyer',
    category: 'Maison',
    priceFcfa: 11500,
    shortDescription: 'Vide-poches rectangulaire à assemblage queue d’aronde pour clés, lunettes et montres.',
    fullDescription:
      'Fini les clés égarées à la hâte : ce plateau architectural trouve sa place sur une console d’entrée ou un bureau de direction. Patins en feutre antidérapants inclus.',
    dimensions: '28 × 16 × 3,5 cm',
    materials: 'Noyer massif verni mat et feutre de protection',
    variants: ['Noyer Naturel'],
    image: IMG_MAISON,
    gallery: [
      {
        src: IMG_MAISON,
        alt: 'Organisateur d’entrée en bois de noyer avec clés et accessoires',
        caption: 'Assemblage menuisier de précision',
        focalClass: 'object-right',
      },
    ],
    inStock: true,
  },
  {
    id: 'bougeoir-travertin-brut',
    name: 'Bougeoir cylindrique en pierre de travertin',
    category: 'Décoration',
    priceFcfa: 7500,
    shortDescription: 'Bloc de pierre poreuse naturelle apportant une touche minérale authentique.',
    fullDescription:
      'Taillé dans du travertin véritable aux aspérités uniques, ce bougeoir lourd et stable accueille les chandelles standards et s’associe à nos vases en grès.',
    dimensions: 'Diamètre 8,5 cm · Hauteur 9 cm',
    materials: 'Pierre naturelle de travertin non rebouchée',
    variants: ['Beige Minéral'],
    image: IMG_DECO,
    gallery: [
      {
        src: IMG_DECO,
        alt: 'Bougeoir en travertin brut avec chandelle ivoire',
        caption: 'Texture minérale brute du travertin',
        focalClass: 'object-right',
      },
    ],
    inStock: true,
  },
  {
    id: 'diffuseur-bois-bergamote',
    name: 'Diffuseur à bâtonnets Cèdre & Bergamote (100 ml)',
    category: 'Accessoires',
    priceFcfa: 13500,
    originalPriceFcfa: 16000,
    shortDescription: 'Flacon en chêne tourné et 6 tiges en rotin noir pour parfumer votre salon 8 semaines.',
    fullDescription:
      'Sans alcool agressif, sa base végétale libère une fraîcheur élégante de bergamote et de bois de cèdre dès l’entrée de la maison.',
    dimensions: '100 ml · Hauteur avec tiges 22 cm',
    materials: 'Verre habillé de chêne massif et tiges de rotin',
    variants: ['Cèdre & Bergamote', 'Fleur d’Oranger Douce'],
    image: IMG_ACCESSOIRES,
    gallery: [
      {
        src: IMG_ACCESSOIRES,
        alt: 'Diffuseur de parfum en bois clair avec bâtonnets noirs',
        caption: 'Design épuré en chêne tourné',
        focalClass: 'object-center',
      },
    ],
    isPromo: true,
    inStock: true,
  },
  {
    id: 'lot-serviettes-lin-anneaux',
    name: 'Coffret 4 serviettes en lin & anneaux bois',
    category: 'Cuisine',
    priceFcfa: 9000,
    shortDescription: 'Serviettes de table en lin lavé accompagnées de quatre ronds en bois tourné.',
    fullDescription:
      'Un détail simple qui transforme immédiatement un dîner en famille ou entre amis. Tissu souple qui s’adoucit au fil des lavages.',
    dimensions: 'Serviettes 42 × 42 cm · Lot de 4',
    materials: 'Lin naturel lavé et bois d’acacia',
    variants: ['Lin Naturel', 'Lin Écru'],
    image: IMG_CUISINE,
    gallery: [
      {
        src: IMG_CUISINE,
        alt: 'Serviettes de table en lin pliées avec anneau en bois',
        caption: 'Présentation prête à dresser',
        focalClass: 'object-bottom',
      },
    ],
    inStock: true,
  },
  {
    id: 'coupelle-laiton-brosse',
    name: 'Coupelle vide-poche en laiton brossé',
    category: 'Accessoires',
    priceFcfa: 6500,
    shortDescription: 'Format compact idéal sur table de chevet ou bureau pour bijoux, bagues et montre.',
    fullDescription:
      'Légèrement incurvée avec un fini doré mat anti-traces, cette coupelle ajoute une note lumineuse discrète sur une coiffeuse ou une console.',
    dimensions: '21 × 11 cm',
    materials: 'Acier inoxydable finition laiton brossé',
    variants: ['Laiton Brossé'],
    image: IMG_ACCESSOIRES,
    gallery: [
      {
        src: IMG_ACCESSOIRES,
        alt: 'Coupelle ovale en laiton brossé avec bijoux et clé',
        caption: 'Finition dorée satinée non brillante',
        focalClass: 'object-right',
      },
    ],
    inStock: true,
  },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    author: 'Aminata Diallo Ndiaye',
    city: 'Almadies · Dakar',
    productPurchased: 'Trio de vases Almadies en grès mat',
    rating: 5,
    comment:
      'J’hésitais à commander de la céramique en ligne, mais l’emballage était irréprochable et le livreur m’a appelée avant de passer le lendemain matin. Les finitions sont dignes des boutiques européennes.',
    dateLabel: 'Il y a 5 jours',
  },
  {
    id: 'rev-2',
    author: 'Moussa Sarr',
    city: 'Mermoz · Dakar',
    productPurchased: 'Duo de paniers Mermoz & Organisateur en noyer',
    rating: 5,
    comment:
      'Commande passée via le panier avec paiement à la livraison. Tout est arrivé conforme aux photos, le tressage est très rigide et donne immédiatement du cachet à mon salon.',
    dateLabel: 'Il y a 2 semaines',
  },
  {
    id: 'rev-3',
    author: 'Khady Gueye Fall',
    city: 'Plateau · Thiès',
    productPurchased: 'Plaid Saly en coton gaufré & Housses Fann',
    rating: 5,
    comment:
      'Livraison reçue à Thiès en 48h exactement comme annoncé. Le coton gaufré est léger, très agréable sous la climatisation et le suivi WhatsApp avec l’équipe est rassurant.',
    dateLabel: 'Il y a 3 semaines',
  },
];
