export type CategorySlug =
  | 'Toutes'
  | 'Maison'
  | 'Décoration'
  | 'Cuisine'
  | 'Confort'
  | 'Accessoires'
  | 'Nouveautés';

export type DeliveryZone = 'Dakar' | 'Thiès' | 'Autres régions';

export type ProfileCity = 'Dakar' | 'Thiès' | 'Saint-Louis' | 'Saly / Mbour' | 'Autre région';

export type PaymentMethod = 'cod' | 'wave_config' | 'orange_money_config';

export type OrderStatus =
  | 'En attente'
  | 'Confirmée'
  | 'En préparation'
  | 'En cours de livraison'
  | 'Livrée'
  | 'Annulée';

export interface ProductGalleryImage {
  src: string;
  alt: string;
  caption: string;
  focalClass?: string;
}

export interface Product {
  id: string;
  name: string;
  category: Exclude<CategorySlug, 'Toutes' | 'Nouveautés'>;
  priceFcfa: number;
  originalPriceFcfa?: number;
  shortDescription: string;
  fullDescription: string;
  dimensions: string;
  materials: string;
  variants: string[];
  image: string;
  gallery: ProductGalleryImage[];
  isBestSeller?: boolean;
  isNew?: boolean;
  isPromo?: boolean;
  inStock: boolean;
}

export interface CartItem {
  product: Product;
  variant: string;
  quantity: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  city: ProfileCity;
  address: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderRecord {
  id: string;
  orderRef: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  zone: DeliveryZone;
  address: string;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  itemsPreview: string;
  itemCount: number;
  subtotalFcfa: number;
  deliveryFeeFcfa: number;
  totalFcfa: number;
  createdAt?: { seconds: number; nanoseconds: number } | Date | null;
  updatedAt?: { seconds: number; nanoseconds: number } | Date | null;
}

export interface CustomerReview {
  id: string;
  author: string;
  city: string;
  productPurchased: string;
  rating: number;
  comment: string;
  dateLabel: string;
}

export const SCHEMA_CONSTRAINTS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  ORDER_REF_PATTERN: /^MT-[0-9]{4,8}$/,
  EMAIL_PATTERN: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
  DISPLAY_NAME_MAX: 100,
  PHONE_MAX: 30,
  ADDRESS_MAX: 240,
  ITEMS_PREVIEW_MAX: 600,
  EMAIL_MAX: 150,
} as const;

export const STORE_CONFIG = {
  brandName: 'Maison Teranga',
  domain: 'hometeranga.com',
  siteUrl: 'https://hometeranga.com',
  cityLabel: 'Dakar, Sénégal',
  whatsappDigits: '221764026994',
  whatsappDisplay: '+221 76 402 69 94',
  contactEmail: 'bonjour@hometeranga.com',
  showroomAddress: 'Rue MZ-42, Mermoz · Dakar',
  freeDakarDeliveryThreshold: 35000,
} as const;

export const DELIVERY_ZONES: Record<
  DeliveryZone,
  { feeFcfa: number; delayLabel: string; details: string }
> = {
  Dakar: {
    feeFcfa: 2000,
    delayLabel: 'Livraison en 24h ouvrées',
    details: 'Plateau, Almadies, Mermoz, Sacré-Cœur, Ngor, Parcelles, Pikine & Rufisque.',
  },
  Thiès: {
    feeFcfa: 3000,
    delayLabel: 'Livraison sous 48h',
    details: 'Centre-ville de Thiès, Somone, Saly et Mbour par coursier partenaire.',
  },
  'Autres régions': {
    feeFcfa: 4500,
    delayLabel: 'Expédition 48h à 72h',
    details: 'Saint-Louis, Kaolack, Ziguinchor, Touba, Diourbel et Louga avec suivi.',
  },
};

export function formatFcfa(amount: number): string {
  return `${amount.toLocaleString('fr-FR').replace(/\u202f/g, ' ')} FCFA`;
}

export function computeDeliveryFee(zone: DeliveryZone, subtotalFcfa: number): number {
  if (zone === 'Dakar' && subtotalFcfa >= STORE_CONFIG.freeDakarDeliveryThreshold) {
    return 0;
  }
  return DELIVERY_ZONES[zone].feeFcfa;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${STORE_CONFIG.whatsappDigits}?text=${encodeURIComponent(message)}`;
}
