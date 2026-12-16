'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import StoreCard from '@/components/StoreCard';
import { SHOP_CATEGORIES } from '@/data/mockData';
import { useStore } from '@/context/StoreContext';

export default function BoutiquesDirectoryPage() {
  const { isHydrated, publicShops, getShopProducts } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Toutes');
  const [selectedCity, setSelectedCity] = useState('Toutes');

  const availableCities = useMemo(() => {
    const cities = Array.from(
      new Set(
        publicShops
          .map((s) => s.city?.trim())
          .filter((c): c is string => Boolean(c))
      )
    );
    return ['Toutes', ...cities];
  }, [publicShops]);

  const categories = useMemo(() => {
    const dynamicCats = publicShops
      .map((s) => s.category)
      .filter((c) => Boolean(c) && !SHOP_CATEGORIES.includes(c));
    return ['Toutes', ...SHOP_CATEGORIES, ...Array.from(new Set(dynamicCats))];
  }, [publicShops]);

  const filteredShops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publicShops.filter((shop) => {
      const matchesCat =
        selectedCategory === 'Toutes' || shop.category === selectedCategory;
      const matchesCity =
        selectedCity === 'Toutes' ||
        shop.city.toLowerCase() === selectedCity.toLowerCase();
      const matchesSearch =
        !q ||
        shop.name.toLowerCase().includes(q) ||
        shop.description.toLowerCase().includes(q) ||
        shop.category.toLowerCase().includes(q) ||
        shop.city.toLowerCase().includes(q);
      return matchesCat && matchesCity && matchesSearch;
    });
  }, [publicShops, selectedCategory, selectedCity, searchQuery]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Toutes');
    setSelectedCity('Toutes');
  };

  return (
    <>
      <Navbar />

      <main className="flex-grow-1 pb-5">
        {/* En-tête Annuaire */}
        <section className="bg-white border-bottom py-4 py-lg-5">
          <div className="container">
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <span className="badge bg-eco-soft text-eco-secondary rounded-pill px-3 py-2 mb-2 fw-semibold">
                  <i className="bi bi-compass-fill me-1" />
                  Annuaire Public Ecowatshap
                </span>
                <h1 className="h2 fw-bold mb-2">
                  Explorez les boutiques locales &amp; commandez sur WhatsApp
                </h1>
                <p className="text-muted mb-0">
                  Découvrez les vendeurs vérifiés près de chez vous, parcourez leurs catalogues et passez commande en un clic.
                </p>
              </div>
              <div className="col-lg-4 text-lg-end">
                <Link
                  href="/register"
                  className="btn btn-primary rounded-pill px-4 py-2 shadow-sm"
                >
                  <i className="bi bi-plus-circle me-2" />
                  Inscrire ma boutique
                </Link>
              </div>
            </div>

            {/* Barre de recherche & filtres */}
            <div className="row g-3 mt-3 pt-2">
              <div className="col-md-5">
                <div className="input-group shadow-sm rounded-pill overflow-hidden bg-light border">
                  <span className="input-group-text bg-light border-0 ps-3">
                    <i className="bi bi-search text-muted" />
                  </span>
                  <input
                    type="search"
                    className="form-control bg-light border-0 shadow-none"
                    placeholder="Rechercher une boutique, un produit, un mot-clé..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="col-6 col-md-4">
                <select
                  className="form-select rounded-pill shadow-sm"
                  aria-label="Filtrer par catégorie"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'Toutes' ? 'Toutes les catégories' : cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-6 col-md-3">
                <select
                  className="form-select rounded-pill shadow-sm"
                  aria-label="Filtrer par ville"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                >
                  {availableCities.map((city) => (
                    <option key={city} value={city}>
                      {city === 'Toutes' ? 'Toutes les villes' : city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Pilules rapides catégories */}
            <div className="category-scroll mt-3">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`btn btn-sm rounded-pill px-3 flex-shrink-0 ${
                    selectedCategory === cat
                      ? 'btn-secondary'
                      : 'btn-light border text-dark'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Grille des boutiques */}
        <section className="container py-4">
          {!isHydrated ? (
            <div className="text-center py-5">
              <div className="spinner-border text-eco-primary" role="status">
                <span className="visually-hidden">Chargement...</span>
              </div>
            </div>
          ) : (
            <>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="text-muted small fw-medium">
                  {filteredShops.length} boutique{filteredShops.length > 1 ? 's' : ''} trouvée{filteredShops.length > 1 ? 's' : ''}
                </span>
                {(searchQuery || selectedCategory !== 'Toutes' || selectedCity !== 'Toutes') && (
                  <button
                    type="button"
                    className="btn btn-link btn-sm text-eco-secondary text-decoration-none p-0"
                    onClick={resetFilters}
                  >
                    <i className="bi bi-arrow-counterclockwise me-1" />
                    Réinitialiser les filtres
                  </button>
                )}
              </div>

              {filteredShops.length === 0 ? (
                <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
                  <i className="bi bi-shop fs-1 text-muted mb-2" />
                  <h5 className="fw-bold mb-1">Aucune boutique ne correspond à votre recherche</h5>
                  <p className="text-muted small mb-3">
                    Essayez une autre catégorie, une autre ville ou lancez votre propre boutique dès maintenant.
                  </p>
                  <div className="d-flex justify-content-center gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-secondary rounded-pill px-4"
                      onClick={resetFilters}
                    >
                      Tout afficher
                    </button>
                    <Link href="/register" className="btn btn-primary rounded-pill px-4">
                      Créer ma boutique
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-4">
                  {filteredShops.map((shop) => {
                    const availableProducts = getShopProducts(shop.id).filter(
                      (p) => p.inStock
                    ).length;
                    return (
                      <div className="col" key={shop.id}>
                        <StoreCard shop={shop} productCount={availableProducts} />
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </>
  );
}
