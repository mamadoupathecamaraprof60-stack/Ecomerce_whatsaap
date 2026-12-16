export type Currency = 'GNF' | 'FCFA' | 'EUR' | 'USD';

export type PaymentMethod =
  | 'Espèces'
  | 'Orange Money'
  | 'MTN MoMo'
  | 'Wave';

export interface Product {
  id: string;
  shopId: string;
  name: string;
  price: number;
  category: string;
  description: string;
  imageUrl: string;
  inStock: boolean;
  createdAt: string;
}

export interface Shop {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  city: string;
  logoUrl: string;
  bannerUrl?: string;
  countryCode: string;
  whatsappPhone: string; // Numéro local ou complet sans '+'
  currency: Currency;
  paymentMethods: PaymentMethod[];
  isVerified: boolean;
  isPublic: boolean;
  email: string;
}

export interface VendorAccount {
  id: string;
  email: string;
  password: string; // Stocké en clair uniquement dans les mocks démo côté client
  shopId: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CustomerOrderInfo {
  fullName: string;
  address: string;
  paymentMethod: PaymentMethod | string;
  note?: string;
}

export interface CountryDialCode {
  code: string;
  country: string;
  flag: string;
  placeholder: string;
}
