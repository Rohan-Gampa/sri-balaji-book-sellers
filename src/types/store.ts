export type CategoryId = 'Books' | 'Stationery' | 'Sports' | 'Gifts';

export type PageRoute =
  | 'home'
  | 'catalog'
  | 'product'
  | 'offers'
  | 'about'
  | 'contact'
  | 'admin';

export interface CategoryDefinition {
  id: CategoryId;
  title: string;
  tagline: string;
  description: string;
  image: string;
  subcategories: string[];
}

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  subcategory: string;
  /** Numeric INR price, or null when displayed as "Price on request" */
  price: number | null;
  shortDescription: string;
  fullDescription: string;
  inStock: boolean;
  featured: boolean;
  newArrival: boolean;
  image: string;
  /** Optional extra image URLs for product detail gallery */
  gallery?: string[];
  brand?: string;
  sku?: string;
  createdAt: string;
}

export interface Offer {
  id: string;
  title: string;
  discountLabel: string;
  category: CategoryId | 'All Store';
  description: string;
  validUntil: string;
  active: boolean;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  message: string;
  productName?: string;
  createdAt: string;
  status: 'new' | 'resolved';
}

export interface StoreInfo {
  shopName: string;
  tagline: string;
  ownerName: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  cityState: string;
  openingHours: string;
  yearsInBusiness: string;
  mapLat: number;
  mapLng: number;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  welcomeTitle: string;
  welcomeMessage: string;
  aboutStory: string;
}
