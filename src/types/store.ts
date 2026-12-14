export type PageView = 'home' | 'shop' | 'story' | 'feedback';

export type ProductCategory =
  | 'Bunga Series'
  | 'Shimmer & Stripes'
  | 'Sequin Pop'
  | 'Classics';

export type FabricType =
  | 'Floral Sheer Chiffon'
  | 'Lurex Stripe Chiffon'
  | 'Sequin Shimmer Shawl'
  | 'Glitter Crinkle Shawl';

export interface ProductShade {
  id: string;
  name: string;
  hex: string;
  stock: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  collection: string;
  category: ProductCategory;
  fabric: FabricType;
  price: number;
  compareAtPrice?: number;
  dimensions: string;
  sizeOptions: string[];
  opacityRating: number;
  breathabilityRating: number;
  weightGsm: string;
  description: string;
  careInstructions: string;
  featuredTag?: string;
  imageUrl: string;
  shades: ProductShade[];
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  fabric: FabricType;
  price: number;
  shade: ProductShade;
  size: string;
  quantity: number;
  imageUrl: string;
}

export type ShippingRegion = 'peninsular' | 'east';

export type PaymentMethod = 'fpx' | 'card' | 'cod';

export interface OrderCustomer {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postcode: string;
  region: ShippingRegion;
  giftNote?: string;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  status: 'Confirmed — Preparing Parcel' | 'Quality Check Complete';
  items: CartItem[];
  subtotal: number;
  discount: number;
  promoCode: string | null;
  shippingFee: number;
  giftWrap: boolean;
  total: number;
  paymentMethod: PaymentMethod;
  customer: OrderCustomer;
}

export interface FabricProfile {
  id: string;
  name: FabricType;
  tagline: string;
  gsm: string;
  opacity: string;
  drapeNote: string;
  awningBehavior: string;
  care: string;
  bestFor: string;
  accentHex: string;
}

export interface CustomerReview {
  id: string;
  name: string;
  location: string;
  productPurchased: string;
  rating: number;
  quote: string;
}
