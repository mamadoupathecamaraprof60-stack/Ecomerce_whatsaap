-- Schéma SQL Supabase pour Ecowatshap
-- Exécuter dans l'éditeur SQL de votre projet Supabase

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS public.shops (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Mode & Vêtements',
  city TEXT NOT NULL DEFAULT 'Conakry',
  email TEXT DEFAULT '',
  logo_url TEXT DEFAULT '',
  banner_url TEXT DEFAULT '',
  whatsapp_number TEXT NOT NULL,
  country_code TEXT NOT NULL DEFAULT '+224',
  currency TEXT NOT NULL DEFAULT 'GNF' CHECK (currency IN ('GNF', 'FCFA', 'EUR', 'USD')),
  payment_methods TEXT[] NOT NULL DEFAULT ARRAY['Espèces', 'Orange Money'],
  is_verified BOOLEAN NOT NULL DEFAULT TRUE,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  category TEXT NOT NULL DEFAULT 'Général',
  image_url TEXT NOT NULL,
  in_stock BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index pour des requêtes rapides sur l'annuaire et la vitrine publique
CREATE INDEX IF NOT EXISTS idx_shops_slug ON public.shops(slug);
CREATE INDEX IF NOT EXISTS idx_shops_owner_id ON public.shops(owner_id);
CREATE INDEX IF NOT EXISTS idx_products_shop_id ON public.products(shop_id);

-- Row Level Security (RLS)
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Lecture publique des boutiques et produits pour les vitrines (/boutique/[slug]) et l'annuaire (/boutiques)
CREATE POLICY "Lecture publique des boutiques" ON public.shops
  FOR SELECT USING (true);

CREATE POLICY "Lecture publique des produits" ON public.products
  FOR SELECT USING (true);

-- Modification réservée au vendeur propriétaire (avec WITH CHECK pour INSERT/UPDATE)
CREATE POLICY "Le vendeur gère sa boutique" ON public.shops
  FOR ALL
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Le vendeur gère ses produits" ON public.products
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.shops s
      WHERE s.id = products.shop_id AND s.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.shops s
      WHERE s.id = products.shop_id AND s.owner_id = auth.uid()
    )
  );

-- Trigger automatique pour créer la boutique dès l'inscription Supabase Auth
-- (fonctionne même si la confirmation par email est activée)
CREATE OR REPLACE FUNCTION public.handle_new_user_shop()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_shop_name TEXT;
  v_base_slug TEXT;
  v_slug TEXT;
  v_country_code TEXT;
  v_city TEXT;
  v_category TEXT;
  v_phone TEXT;
  v_currency TEXT;
  v_payments TEXT[];
BEGIN
  v_shop_name := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'shop_name'), ''), 'Ma Boutique');
  v_base_slug := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'slug'), ''), 'boutique');
  v_slug := v_base_slug || '-' || SUBSTRING(NEW.id::TEXT, 1, 6);
  v_country_code := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'country_code'), ''), '+224');
  v_city := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'city'), ''), 'Conakry');
  v_category := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'category'), ''), 'Mode & Vêtements');
  v_phone := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'whatsapp_phone'), ''), '00000000');

  IF v_country_code = '+224' THEN
    v_currency := 'GNF';
    v_payments := ARRAY['Espèces', 'Orange Money', 'MTN MoMo'];
  ELSIF v_country_code = '+33' THEN
    v_currency := 'EUR';
    v_payments := ARRAY['Espèces'];
  ELSE
    v_currency := 'FCFA';
    v_payments := ARRAY['Espèces', 'Orange Money', 'Wave'];
  END IF;

  INSERT INTO public.shops (
    owner_id, slug, name, description, category, city, email,
    whatsapp_number, country_code, currency, payment_methods, is_verified, is_public
  ) VALUES (
    NEW.id,
    v_slug,
    v_shop_name,
    'Bienvenue chez ' || v_shop_name || ' à ' || v_city || ' ! Commandez facilement nos articles via WhatsApp.',
    v_category,
    v_city,
    COALESCE(NEW.email, ''),
    v_phone,
    v_country_code,
    v_currency,
    v_payments,
    TRUE,
    TRUE
  )
  ON CONFLICT (owner_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_shop ON auth.users;
CREATE TRIGGER on_auth_user_created_shop
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_shop();
