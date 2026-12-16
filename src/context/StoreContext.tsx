'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { MOCK_PRODUCTS, MOCK_SHOPS, MOCK_VENDORS } from '@/data/mockData';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { Currency, PaymentMethod, Product, Shop, VendorAccount } from '@/types';
import { FALLBACK_PRODUCT_IMAGE, slugify } from '@/utils/format';

const STORE_STORAGE_KEY = 'ecowatshap_store_v2';
const SESSION_STORAGE_KEY = 'ecowatshap_session_v2';

type ActiveVendorSession = Omit<VendorAccount, 'password'>;

interface StoreState {
  shops: Shop[];
  products: Product[];
}

interface RegisterPayload {
  shopName: string;
  category: string;
  city: string;
  email: string;
  password: string;
  countryCode: string;
  whatsappPhone: string;
}

export interface ProductInput {
  name: string;
  price: number;
  category: string;
  description: string;
  imageUrl: string;
  inStock: boolean;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface StoreContextValue {
  isHydrated: boolean;
  syncMode: 'supabase' | 'server-api';
  shops: Shop[];
  publicShops: Shop[];
  products: Product[];
  currentVendor: ActiveVendorSession | null;
  currentShop: Shop | null;
  login: (email: string, password: string) => Promise<AuthResult>;
  loginDemo: () => void;
  register: (payload: RegisterPayload) => Promise<AuthResult>;
  logout: () => Promise<void>;
  refreshStore: () => Promise<void>;
  getShopBySlug: (slug: string) => Shop | undefined;
  getShopProducts: (shopId: string) => Product[];
  updateShop: (
    shopId: string,
    updates: Partial<
      Pick<
        Shop,
        | 'name'
        | 'description'
        | 'category'
        | 'city'
        | 'logoUrl'
        | 'bannerUrl'
        | 'currency'
        | 'paymentMethods'
        | 'countryCode'
        | 'whatsappPhone'
        | 'isPublic'
      >
    >
  ) => Promise<void>;
  addProduct: (shopId: string, data: ProductInput) => Promise<Product>;
  updateProduct: (productId: string, data: ProductInput) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  toggleProductStock: (productId: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const DEFAULT_STORE_STATE: StoreState = {
  shops: MOCK_SHOPS,
  products: MOCK_PRODUCTS,
};

function mapSupabaseShop(row: Record<string, unknown>): Shop {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name || 'Ma Boutique'),
    description: String(row.description || ''),
    category: String(row.category || 'Mode & Vêtements'),
    city: String(row.city || 'Conakry'),
    logoUrl: String(row.logo_url || '') || FALLBACK_PRODUCT_IMAGE,
    bannerUrl: row.banner_url ? String(row.banner_url) : '',
    countryCode: String(row.country_code || '+224'),
    whatsappPhone: String(row.whatsapp_number || ''),
    currency: (row.currency as Currency) || 'GNF',
    paymentMethods: Array.isArray(row.payment_methods)
      ? (row.payment_methods as PaymentMethod[])
      : ['Espèces', 'Orange Money'],
    isVerified: Boolean(row.is_verified ?? true),
    isPublic: Boolean(row.is_public ?? true),
    email: String(row.email || ''),
  };
}

function mapSupabaseProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    shopId: String(row.shop_id),
    name: String(row.name || ''),
    price: Number(row.price) || 0,
    category: String(row.category || 'Général'),
    description: String(row.description || ''),
    imageUrl: String(row.image_url || '') || FALLBACK_PRODUCT_IMAGE,
    inStock: Boolean(row.in_stock ?? true),
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

function mergeWithMocks(remoteShops: Shop[], remoteProducts: Product[]): StoreState {
  const shopIds = new Set(remoteShops.map((s) => s.id));
  const prodIds = new Set(remoteProducts.map((p) => p.id));
  return {
    shops: [
      ...remoteShops,
      ...MOCK_SHOPS.filter((s) => !shopIds.has(s.id)),
    ],
    products: [
      ...remoteProducts,
      ...MOCK_PRODUCTS.filter((p) => !prodIds.has(p.id)),
    ],
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(DEFAULT_STORE_STATE);
  const [currentVendor, setCurrentVendor] = useState<ActiveVendorSession | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  const syncMode: 'supabase' | 'server-api' = isSupabaseConfigured
    ? 'supabase'
    : 'server-api';

  const refreshStore = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        const [{ data: shopsRows }, { data: productsRows }] = await Promise.all([
          supabase.from('shops').select('*').order('created_at', { ascending: false }),
          supabase.from('products').select('*').order('created_at', { ascending: false }),
        ]);

        const mappedShops = (shopsRows || []).map((r) =>
          mapSupabaseShop(r as Record<string, unknown>)
        );
        const mappedProducts = (productsRows || []).map((r) =>
          mapSupabaseProduct(r as Record<string, unknown>)
        );

        setState(mergeWithMocks(mappedShops, mappedProducts));
        return;
      } catch {
        // Fallback silencieux si Supabase indisponible
      }
    }

    try {
      const res = await fetch('/api/store', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as StoreState;
        if (data?.shops && data?.products) {
          setState({
            shops: data.shops.map((s) => ({
              ...s,
              category: s.category || 'Mode & Vêtements',
              city: s.city || 'Conakry',
              isPublic: s.isPublic ?? true,
            })),
            products: data.products,
          });
          return;
        }
      }
    } catch {
      // Fallback localStorage si hors ligne
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      // 1. Chargement rapide localStorage pour éviter le flash vide
      try {
        const savedStore = window.localStorage.getItem(STORE_STORAGE_KEY);
        if (savedStore) {
          const parsed = JSON.parse(savedStore) as StoreState;
          if (parsed?.shops && parsed?.products && active) {
            setState(parsed);
          }
        }
        const savedSession = window.localStorage.getItem(SESSION_STORAGE_KEY);
        if (savedSession && active) {
          const parsedSession = JSON.parse(savedSession) as ActiveVendorSession;
          if (parsedSession?.id && parsedSession?.shopId) {
            setCurrentVendor(parsedSession);
          }
        }
      } catch {
        // Ignore
      }

      // 2. Synchronisation distante (Supabase ou API serveur Next.js)
      await refreshStore();

      // 3. Restauration session Supabase Auth si configuré
      if (isSupabaseConfigured && supabase) {
        try {
          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (session?.user && active) {
            const { data: shopRow } = await supabase
              .from('shops')
              .select('*')
              .eq('owner_id', session.user.id)
              .maybeSingle();

            if (shopRow) {
              const mappedShop = mapSupabaseShop(shopRow as Record<string, unknown>);
              setCurrentVendor({
                id: session.user.id,
                email: session.user.email || '',
                shopId: mappedShop.id,
              });
            }
          }
        } catch {
          // Ignore
        }
      }

      if (active) {
        setIsHydrated(true);
      }
    }

    init();

    return () => {
      active = false;
    };
  }, [refreshStore]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      if (currentVendor) {
        window.localStorage.setItem(
          SESSION_STORAGE_KEY,
          JSON.stringify(currentVendor)
        );
      } else {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore
    }
  }, [currentVendor, isHydrated]);

  const currentShop = currentVendor
    ? state.shops.find((s) => s.id === currentVendor.shopId) ?? null
    : null;

  const publicShops = state.shops.filter((s) => s.isPublic);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const normalizedEmail = email.trim().toLowerCase();

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (!error && data.user) {
          const { data: shopRow } = await supabase
            .from('shops')
            .select('*')
            .eq('owner_id', data.user.id)
            .maybeSingle();

          if (!shopRow) {
            return {
              ok: false,
              error: 'Aucune boutique trouvée pour ce compte Supabase.',
            };
          }

          const mappedShop = mapSupabaseShop(shopRow as Record<string, unknown>);
          setState((prev) => ({
            ...prev,
            shops: [
              mappedShop,
              ...prev.shops.filter((s) => s.id !== mappedShop.id),
            ],
          }));
          setCurrentVendor({
            id: data.user.id,
            email: data.user.email || normalizedEmail,
            shopId: mappedShop.id,
          });
          await refreshStore();
          return { ok: true };
        }

        // Permet quand même de tester les comptes démo mockés si non inscrits dans Supabase
        const demoVendor = MOCK_VENDORS.find(
          (v) =>
            v.email.toLowerCase() === normalizedEmail && v.password === password
        );
        if (demoVendor) {
          setCurrentVendor({
            id: demoVendor.id,
            email: demoVendor.email,
            shopId: demoVendor.shopId,
          });
          return { ok: true };
        }

        return {
          ok: false,
          error:
            error?.message === 'Email not confirmed'
              ? 'Veuillez confirmer votre email avant de vous connecter.'
              : 'Email ou mot de passe incorrect.',
        };
      }

      // Mode Serveur API Next.js (partagé entre plusieurs téléphones)
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: normalizedEmail, password }),
        });

        const data = await res.json();
        if (!res.ok || !data?.ok) {
          return {
            ok: false,
            error: data?.error || 'Email ou mot de passe incorrect.',
          };
        }

        const loggedShop = data.shop as Shop;
        setState((prev) => ({
          ...prev,
          shops: [
            loggedShop,
            ...prev.shops.filter((s) => s.id !== loggedShop.id),
          ],
        }));
        setCurrentVendor(data.vendor as ActiveVendorSession);
        await refreshStore();
        return { ok: true };
      } catch {
        // Fallback local si erreur réseau
        const demoVendor = MOCK_VENDORS.find(
          (v) =>
            v.email.toLowerCase() === normalizedEmail && v.password === password
        );
        if (demoVendor) {
          setCurrentVendor({
            id: demoVendor.id,
            email: demoVendor.email,
            shopId: demoVendor.shopId,
          });
          return { ok: true };
        }
        return {
          ok: false,
          error: 'Impossible de joindre le serveur de connexion.',
        };
      }
    },
    [refreshStore]
  );

  const loginDemo = useCallback(() => {
    const demo = MOCK_VENDORS[0];
    setCurrentVendor({
      id: demo.id,
      email: demo.email,
      shopId: demo.shopId,
    });
  }, []);

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthResult> => {
      const normalizedEmail = payload.email.trim().toLowerCase();
      const baseSlug = slugify(payload.shopName) || 'ma-boutique';

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password: payload.password,
          options: {
            data: {
              shop_name: payload.shopName.trim(),
              slug: baseSlug,
              category: payload.category || 'Mode & Vêtements',
              city: payload.city.trim() || 'Conakry',
              country_code: payload.countryCode,
              whatsapp_phone: payload.whatsappPhone.trim(),
            },
          },
        });

        if (error) {
          return {
            ok: false,
            error: error.message.includes('already registered')
              ? 'Un compte vendeur existe déjà avec cet email.'
              : error.message,
          };
        }

        if (!data.session || !data.user) {
          return {
            ok: false,
            error:
              'Compte créé ! Confirmez votre email depuis votre boîte de réception puis connectez-vous (ou désactivez "Confirm email" dans Supabase Auth).',
          };
        }

        // Récupère la boutique créée par le trigger SQL (ou la crée si le trigger n'est pas installé)
        let { data: shopRow } = await supabase
          .from('shops')
          .select('*')
          .eq('owner_id', data.user.id)
          .maybeSingle();

        if (!shopRow) {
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

          const uniqueSlug = `${baseSlug}-${data.user.id.slice(0, 6)}`;
          const { data: insertedShop, error: insertError } = await supabase
            .from('shops')
            .insert({
              owner_id: data.user.id,
              slug: uniqueSlug,
              name: payload.shopName.trim(),
              description: `Bienvenue chez ${payload.shopName.trim()} à ${payload.city.trim()} ! Commandez facilement nos articles via WhatsApp.`,
              category: payload.category || 'Mode & Vêtements',
              city: payload.city.trim() || 'Conakry',
              email: normalizedEmail,
              logo_url: FALLBACK_PRODUCT_IMAGE,
              banner_url: '',
              country_code: payload.countryCode,
              whatsapp_number: payload.whatsappPhone.trim(),
              currency: defaultCurrency,
              payment_methods: defaultPayments,
              is_verified: true,
              is_public: true,
            })
            .select('*')
            .single();

          if (insertError) {
            return { ok: false, error: insertError.message };
          }
          shopRow = insertedShop;
        }

        const mappedShop = mapSupabaseShop(shopRow as Record<string, unknown>);
        setState((prev) => ({
          ...prev,
          shops: [mappedShop, ...prev.shops.filter((s) => s.id !== mappedShop.id)],
        }));
        setCurrentVendor({
          id: data.user.id,
          email: data.user.email || normalizedEmail,
          shopId: mappedShop.id,
        });
        return { ok: true };
      }

      // Mode Serveur API Next.js
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...payload,
            email: normalizedEmail,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data?.ok) {
          return {
            ok: false,
            error: data?.error || 'Impossible de créer le compte.',
          };
        }

        const createdShop = data.shop as Shop;
        setState((prev) => ({
          ...prev,
          shops: [createdShop, ...prev.shops.filter((s) => s.id !== createdShop.id)],
        }));
        setCurrentVendor(data.vendor as ActiveVendorSession);
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: 'Erreur réseau lors de la création de votre boutique.',
        };
      }
    },
    []
  );

  const logout = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setCurrentVendor(null);
  }, []);

  const getShopBySlug = useCallback(
    (slug: string) => state.shops.find((s) => s.slug === slug),
    [state.shops]
  );

  const getShopProducts = useCallback(
    (shopId: string) => state.products.filter((p) => p.shopId === shopId),
    [state.products]
  );

  const updateShop = useCallback(
    async (
      shopId: string,
      updates: Partial<
        Pick<
          Shop,
          | 'name'
          | 'description'
          | 'category'
          | 'city'
          | 'logoUrl'
          | 'bannerUrl'
          | 'currency'
          | 'paymentMethods'
          | 'countryCode'
          | 'whatsappPhone'
          | 'isPublic'
        >
      >
    ) => {
      setState((prev) => ({
        ...prev,
        shops: prev.shops.map((shop) =>
          shop.id === shopId ? { ...shop, ...updates } : shop
        ),
      }));

      if (isSupabaseConfigured && supabase && !shopId.startsWith('shop-')) {
        await supabase
          .from('shops')
          .update({
            ...(updates.name !== undefined && { name: updates.name }),
            ...(updates.description !== undefined && { description: updates.description }),
            ...(updates.category !== undefined && { category: updates.category }),
            ...(updates.city !== undefined && { city: updates.city }),
            ...(updates.logoUrl !== undefined && { logo_url: updates.logoUrl }),
            ...(updates.bannerUrl !== undefined && { banner_url: updates.bannerUrl }),
            ...(updates.currency !== undefined && { currency: updates.currency }),
            ...(updates.paymentMethods !== undefined && {
              payment_methods: updates.paymentMethods,
            }),
            ...(updates.countryCode !== undefined && { country_code: updates.countryCode }),
            ...(updates.whatsappPhone !== undefined && {
              whatsapp_number: updates.whatsappPhone,
            }),
            ...(updates.isPublic !== undefined && { is_public: updates.isPublic }),
          })
          .eq('id', shopId);
        return;
      }

      await fetch(`/api/shops/${shopId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      }).catch(() => {});
    },
    []
  );

  const addProduct = useCallback(
    async (shopId: string, data: ProductInput): Promise<Product> => {
      if (isSupabaseConfigured && supabase && !shopId.startsWith('shop-')) {
        const { data: inserted } = await supabase
          .from('products')
          .insert({
            shop_id: shopId,
            name: data.name.trim(),
            price: Number(data.price) || 0,
            category: data.category.trim() || 'Général',
            description: data.description.trim(),
            image_url: data.imageUrl.trim() || FALLBACK_PRODUCT_IMAGE,
            in_stock: data.inStock,
          })
          .select('*')
          .single();

        if (inserted) {
          const mapped = mapSupabaseProduct(inserted as Record<string, unknown>);
          setState((prev) => ({
            ...prev,
            products: [mapped, ...prev.products],
          }));
          return mapped;
        }
      }

      try {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ shopId, data }),
        });
        if (res.ok) {
          const json = await res.json();
          if (json?.product) {
            const created = json.product as Product;
            setState((prev) => ({
              ...prev,
              products: [created, ...prev.products],
            }));
            return created;
          }
        }
      } catch {
        // Fallback optimiste local
      }

      const fallbackProduct: Product = {
        id: `prod-${Date.now()}`,
        shopId,
        name: data.name.trim(),
        price: Number(data.price) || 0,
        category: data.category.trim() || 'Général',
        description: data.description.trim(),
        imageUrl: data.imageUrl.trim() || FALLBACK_PRODUCT_IMAGE,
        inStock: data.inStock,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        products: [fallbackProduct, ...prev.products],
      }));
      return fallbackProduct;
    },
    []
  );

  const updateProduct = useCallback(
    async (productId: string, data: ProductInput) => {
      const normalized = {
        name: data.name.trim(),
        price: Number(data.price) || 0,
        category: data.category.trim() || 'Général',
        description: data.description.trim(),
        imageUrl: data.imageUrl.trim() || FALLBACK_PRODUCT_IMAGE,
        inStock: data.inStock,
      };

      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, ...normalized } : p
        ),
      }));

      if (isSupabaseConfigured && supabase && !productId.startsWith('prod-')) {
        await supabase
          .from('products')
          .update({
            name: normalized.name,
            price: normalized.price,
            category: normalized.category,
            description: normalized.description,
            image_url: normalized.imageUrl,
            in_stock: normalized.inStock,
          })
          .eq('id', productId);
        return;
      }

      await fetch(`/api/products/${productId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(normalized),
      }).catch(() => {});
    },
    []
  );

  const deleteProduct = useCallback(async (productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));

    if (isSupabaseConfigured && supabase && !productId.startsWith('prod-')) {
      await supabase.from('products').delete().eq('id', productId);
      return;
    }

    await fetch(`/api/products/${productId}`, { method: 'DELETE' }).catch(
      () => {}
    );
  }, []);

  const toggleProductStock = useCallback(
    async (productId: string) => {
      const target = state.products.find((p) => p.id === productId);
      const nextStock = target ? !target.inStock : true;

      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, inStock: !p.inStock } : p
        ),
      }));

      if (isSupabaseConfigured && supabase && !productId.startsWith('prod-')) {
        await supabase
          .from('products')
          .update({ in_stock: nextStock })
          .eq('id', productId);
        return;
      }

      await fetch(`/api/products/${productId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toggleStock: true }),
      }).catch(() => {});
    },
    [state.products]
  );

  return (
    <StoreContext.Provider
      value={{
        isHydrated,
        syncMode,
        shops: state.shops,
        publicShops,
        products: state.products,
        currentVendor,
        currentShop,
        login,
        loginDemo,
        register,
        logout,
        refreshStore,
        getShopBySlug,
        getShopProducts,
        updateShop,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleProductStock,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore doit être utilisé à l’intérieur de StoreProvider');
  }
  return ctx;
}
