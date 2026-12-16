import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { MOCK_PRODUCTS, MOCK_SHOPS, MOCK_VENDORS } from '@/data/mockData';
import { Currency, PaymentMethod, Product, Shop, VendorAccount } from '@/types';
import { FALLBACK_PRODUCT_IMAGE, slugify } from '@/utils/format';

interface ServerStoreData {
  shops: Shop[];
  products: Product[];
  vendors: VendorAccount[];
}

const DATA_FILE = path.join(process.cwd(), '.data', 'ecowatshap-db.json');

declare global {
  // eslint-disable-next-line no-var
  var __ecowatshapStore: ServerStoreData | undefined;
}

function createInitialData(): ServerStoreData {
  return {
    shops: MOCK_SHOPS.map((s) => ({ ...s })),
    products: MOCK_PRODUCTS.map((p) => ({ ...p })),
    vendors: MOCK_VENDORS.map((v) => ({ ...v })),
  };
}

function loadFromDisk(): ServerStoreData | null {
  try {
    if (!fs.existsSync(DATA_FILE)) return null;
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as ServerStoreData;
    if (parsed?.shops && parsed?.products && parsed?.vendors) {
      return parsed;
    }
  } catch {
    // Ignore read errors
  }
  return null;
}

function saveToDisk(data: ServerStoreData): void {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch {
    // Sur Vercel / système de fichiers en lecture seule, on conserve en mémoire globalThis
  }
}

export function getServerStore(): ServerStoreData {
  if (!globalThis.__ecowatshapStore) {
    globalThis.__ecowatshapStore = loadFromDisk() ?? createInitialData();
  }
  return globalThis.__ecowatshapStore;
}

function persistStore(data: ServerStoreData): void {
  globalThis.__ecowatshapStore = data;
  saveToDisk(data);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 32).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(password: string, stored: string): boolean {
  if (!stored.startsWith('scrypt$')) {
    return password === stored;
  }
  const parts = stored.split('$');
  if (parts.length !== 3) return false;
  const [, salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 32);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function registerVendorServer(payload: {
  shopName: string;
  category: string;
  city: string;
  email: string;
  password: string;
  countryCode: string;
  whatsappPhone: string;
}):
  | { ok: true; vendor: Omit<VendorAccount, 'password'>; shop: Shop }
  | { ok: false; error: string } {
  const store = getServerStore();
  const normalizedEmail = payload.email.trim().toLowerCase();

  if (store.vendors.some((v) => v.email.toLowerCase() === normalizedEmail)) {
    return { ok: false, error: 'Un compte vendeur existe déjà avec cet email.' };
  }

  const baseSlug = slugify(payload.shopName) || 'ma-boutique';
  let uniqueSlug = baseSlug;
  let suffix = 2;
  while (store.shops.some((s) => s.slug === uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const shopId = `shop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const vendorId = `vendor-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const defaultCurrency: Currency =
    payload.countryCode === '+224'
      ? 'GNF'
      : payload.countryCode === '+33'
      ? 'EUR'
      : 'FCFA';

  const defaultPayments: PaymentMethod[] =
    payload.countryCode === '+224'
      ? ['Espèces', 'Orange Money', 'MTN MoMo']
      : ['Espèces', 'Orange Money', 'Wave'];

  const newShop: Shop = {
    id: shopId,
    slug: uniqueSlug,
    name: payload.shopName.trim(),
    description: `Bienvenue chez ${payload.shopName.trim()} à ${payload.city.trim()} ! Commandez facilement nos articles et recevez-les rapidement via WhatsApp.`,
    category: payload.category || 'Mode & Vêtements',
    city: payload.city.trim() || 'Conakry',
    logoUrl: FALLBACK_PRODUCT_IMAGE,
    bannerUrl: '',
    countryCode: payload.countryCode,
    whatsappPhone: payload.whatsappPhone.trim(),
    currency: defaultCurrency,
    paymentMethods: defaultPayments,
    isVerified: true,
    isPublic: true,
    email: normalizedEmail,
  };

  const newVendor: VendorAccount = {
    id: vendorId,
    email: normalizedEmail,
    password: hashPassword(payload.password),
    shopId,
  };

  persistStore({
    ...store,
    shops: [newShop, ...store.shops],
    vendors: [newVendor, ...store.vendors],
  });

  return {
    ok: true,
    vendor: { id: newVendor.id, email: newVendor.email, shopId: newVendor.shopId },
    shop: newShop,
  };
}

export function loginVendorServer(
  email: string,
  password: string
):
  | { ok: true; vendor: Omit<VendorAccount, 'password'>; shop: Shop }
  | { ok: false; error: string } {
  const store = getServerStore();
  const normalizedEmail = email.trim().toLowerCase();

  const vendor = store.vendors.find(
    (v) => v.email.toLowerCase() === normalizedEmail
  );

  if (!vendor || !verifyPassword(password, vendor.password)) {
    return { ok: false, error: 'Email ou mot de passe incorrect.' };
  }

  const shop = store.shops.find((s) => s.id === vendor.shopId);
  if (!shop) {
    return { ok: false, error: 'Boutique associée introuvable.' };
  }

  return {
    ok: true,
    vendor: { id: vendor.id, email: vendor.email, shopId: vendor.shopId },
    shop,
  };
}

export function updateShopServer(
  shopId: string,
  updates: Partial<Shop>
): Shop | null {
  const store = getServerStore();
  let updatedShop: Shop | null = null;

  const shops = store.shops.map((s) => {
    if (s.id === shopId) {
      updatedShop = { ...s, ...updates, id: s.id };
      return updatedShop;
    }
    return s;
  });

  if (!updatedShop) return null;
  persistStore({ ...store, shops });
  return updatedShop;
}

export function addProductServer(
  shopId: string,
  data: {
    name: string;
    price: number;
    category: string;
    description: string;
    imageUrl: string;
    inStock: boolean;
  }
): Product {
  const store = getServerStore();
  const newProduct: Product = {
    id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    shopId,
    name: data.name.trim(),
    price: Number(data.price) || 0,
    category: data.category.trim() || 'Général',
    description: data.description.trim(),
    imageUrl: data.imageUrl.trim() || FALLBACK_PRODUCT_IMAGE,
    inStock: data.inStock,
    createdAt: new Date().toISOString(),
  };

  persistStore({
    ...store,
    products: [newProduct, ...store.products],
  });

  return newProduct;
}

export function updateProductServer(
  productId: string,
  updates: Partial<Product>
): Product | null {
  const store = getServerStore();
  let updatedProduct: Product | null = null;

  const products = store.products.map((p) => {
    if (p.id === productId) {
      updatedProduct = { ...p, ...updates, id: p.id };
      return updatedProduct;
    }
    return p;
  });

  if (!updatedProduct) return null;
  persistStore({ ...store, products });
  return updatedProduct;
}

export function deleteProductServer(productId: string): boolean {
  const store = getServerStore();
  const nextProducts = store.products.filter((p) => p.id !== productId);
  if (nextProducts.length === store.products.length) return false;
  persistStore({ ...store, products: nextProducts });
  return true;
}
