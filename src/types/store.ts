export type PageView = 'home' | 'shop' | 'story' | 'feedback' | 'portal';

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

export type OrderStatus =
  | 'Confirmed — Preparing Parcel'
  | 'Quality Check Complete'
  | 'Dispatched with Courier';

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
  status: OrderStatus;
  items: CartItem[];
  subtotal: number;
  discount: number;
  promoCode: string | null;
  shippingFee: number;
  giftWrap: boolean;
  total: number;
  paymentMethod: PaymentMethod;
  customer: OrderCustomer;
  handledBy?: string;
  isStaffOrder?: boolean;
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

export type EmployeeRole = 'Admin' | 'Staff';

export interface EmployeeProfile {
  id: string;
  staffCode: string;
  name: string;
  email: string;
  department: string;
  title: string;
  role: EmployeeRole;
  pin: string;
  avatarUrl?: string;
  monthlyAllowanceRm: number;
}

export interface StaffAnnouncement {
  id: string;
  title: string;
  body: string;
  authorName: string;
  authorRole: string;
  createdAt: string;
  category: 'Operations' | 'Campaign' | 'Policy';
}

export interface StaffRequest {
  id: string;
  staffCode: string;
  staffName: string;
  type: 'Sample Pull' | 'Leave / Shift Swap' | 'Restock Flag';
  subject: string;
  details: string;
  status: 'Pending' | 'Approved' | 'Declined';
  createdAt: string;
}
