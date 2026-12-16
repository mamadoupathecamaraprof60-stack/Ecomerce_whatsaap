# Ecowatshap — SaaS E-commerce WhatsApp pathe9987654321..

Application web SaaS mobile-first construite avec **Next.js 14 (App Router)**, **TypeScript** et **Bootstrap 5**.

## Démarrage rapide

```bash
npm install
npm run dev
```

Ouvrez ensuite [http://localhost:3000](http://localhost:3000).

## Comptes de démonstration

- **Email** : `aicha@ecowatshap.com` / **Mot de passe** : `password123` (ou bouton **Connexion Démo** sur `/login`)
- **Annuaire public des boutiques** : `/boutiques`
- **Vitrines publiques démo** : `/boutique/chez-aicha`, `/boutique/dakar-tech-store`, `/boutique/abidjan-saveurs-bio`, `/boutique/kaloum-glow-cosmetiques`

## Connexion multi-téléphones (Production Vercel + Supabase)

1. Créez un projet gratuit sur [Supabase](https://supabase.com) et exécutez le script `supabase/schema.sql` dans **SQL Editor**.
2. Dans **Authentication → Providers → Email**, désactivez *Confirm email* si vous souhaitez que le vendeur puisse se connecter immédiatement depuis un autre téléphone sans attendre la validation d'email.
3. Ajoutez vos variables d'environnement dans `.env.local` (en local) et dans **Vercel → Settings → Environment Variables** :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

*(Sans Supabase configuré, l'application synchronise automatiquement les comptes et boutiques sur le serveur Next.js local via `/api/*` + `.data/ecowatshap-db.json` pour les tests multi-appareils sur le même réseau.)*
