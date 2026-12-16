'use client';

import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import MobilePreviewMockup from '@/components/MobilePreviewMockup';
import StoreCard from '@/components/StoreCard';
import { useStore } from '@/context/StoreContext';

export default function HomePage() {
  const { publicShops, getShopProducts } = useStore();
  const featuredShops = publicShops.slice(0, 3);

  return (
    <>
      <Navbar />

      <main className="flex-grow-1">
        {/* Hero Section */}
        <section className="py-5 bg-white border-bottom">
          <div className="container py-lg-4">
            <div className="row align-items-center g-5">
              <div className="col-lg-7 text-center text-lg-start">
                <span className="badge bg-eco-soft text-eco-secondary border border-success-subtle rounded-pill px-3 py-2 mb-3 fw-semibold">
                  <i className="bi bi-stars me-1" />
                  Plateforme e-commerce WhatsApp #1 en Afrique &amp; Europe
                </span>

                <h1 className="display-5 fw-bold lh-sm mb-3 text-dark">
                  Vendez vos produits en ligne et recevez vos commandes directement sur{' '}
                  <span className="text-eco-secondary">WhatsApp</span>, sans créer de site web
                </h1>

                <p className="lead text-muted mb-4">
                  Transformez votre catalogue en une vitrine mobile ultra-rapide en moins de 2 minutes.
                  Vos clients commandent sans inscription et vous recevez un récapitulatif clair sur votre WhatsApp.
                </p>

                <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center justify-content-lg-start">
                  <Link
                    href="/register"
                    className="btn btn-primary btn-lg rounded-pill px-4 py-3 shadow-sm d-inline-flex align-items-center justify-content-center gap-2"
                  >
                    <i className="bi bi-whatsapp fs-5" />
                    Créer ma boutique
                  </Link>
                  <Link
                    href="/boutiques"
                    className="btn btn-outline-secondary btn-lg rounded-pill px-4 py-3 d-inline-flex align-items-center justify-content-center gap-2"
                  >
                    <i className="bi bi-grid-fill" />
                    Voir les boutiques
                  </Link>
                </div>

                <div className="d-flex flex-wrap gap-4 justify-content-center justify-content-lg-start mt-4 pt-2 text-muted small">
                  <span>
                    <i className="bi bi-check-circle-fill text-eco-primary me-1" />
                    0 % de commission sur vos ventes
                  </span>
                  <span>
                    <i className="bi bi-check-circle-fill text-eco-primary me-1" />
                    Compatible GNF, FCFA, EUR, USD
                  </span>
                  <span>
                    <i className="bi bi-check-circle-fill text-eco-primary me-1" />
                    Prêt en 2 minutes sur mobile
                  </span>
                </div>
              </div>

              <div className="col-lg-5">
                <div className="card border-0 bg-eco-soft rounded-4 p-4 shadow-sm">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div
                      className="rounded-circle bg-eco-primary text-white d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: 48, height: 48 }}
                    >
                      <i className="bi bi-chat-left-text-fill fs-5" />
                    </div>
                    <div>
                      <div className="fw-bold text-dark">Exemple de commande reçue</div>
                      <div className="small text-muted">Directement dans votre chat WhatsApp</div>
                    </div>
                  </div>
                  <div className="bg-white rounded-3 p-3 border shadow-sm small font-monospace">
                    <div className="fw-bold text-eco-secondary mb-1">
                      🛍️ NOUVELLE COMMANDE - CHEZ AÏCHA
                    </div>
                    <div>1. Sac à main Cuir x1 — 350 000 GNF</div>
                    <div>2. Parfum Oud 100ml x1 — 280 000 GNF</div>
                    <hr className="my-2" />
                    <div className="fw-bold">💰 TOTAL : 630 000 GNF</div>
                    <div>👤 Client : Mariama Bah</div>
                    <div>📍 Livraison : Kipé, Conakry</div>
                    <div>💳 Paiement : Orange Money</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section Comment ça marche */}
        <section id="comment-ca-marche" className="py-5">
          <div className="container py-lg-3">
            <div className="text-center mb-5">
              <span className="text-eco-secondary fw-bold text-uppercase small">
                Simple &amp; Rapide
              </span>
              <h2 className="fw-bold mt-1">Comment ça marche ?</h2>
              <p className="text-muted mx-auto" style={{ maxWidth: 560 }}>
                Pas besoin de compétences techniques ni d&apos;hébergement coûteux. Lancez vos ventes en 3 étapes.
              </p>
            </div>

            <div className="row g-4">
              <div className="col-md-4">
                <div className="card h-100 eco-card bg-white p-4 text-center">
                  <div
                    className="rounded-circle bg-eco-soft text-eco-secondary d-inline-flex align-items-center justify-content-center mx-auto mb-3 fw-bold fs-4"
                    style={{ width: 64, height: 64 }}
                  >
                    1
                  </div>
                  <h5 className="fw-bold mb-2">Créez votre profil</h5>
                  <p className="text-muted small mb-0">
                    Inscrivez le nom de votre boutique, votre catégorie, votre ville et votre numéro WhatsApp professionnel en 30 secondes.
                  </p>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card h-100 eco-card bg-white p-4 text-center">
                  <div
                    className="rounded-circle bg-eco-soft text-eco-secondary d-inline-flex align-items-center justify-content-center mx-auto mb-3 fw-bold fs-4"
                    style={{ width: 64, height: 64 }}
                  >
                    2
                  </div>
                  <h5 className="fw-bold mb-2">Ajoutez vos articles</h5>
                  <p className="text-muted small mb-0">
                    Publiez vos photos, prix, catégories et gérez votre stock en un clic depuis votre tableau de bord mobile.
                  </p>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card h-100 eco-card bg-white p-4 text-center">
                  <div
                    className="rounded-circle bg-eco-soft text-eco-secondary d-inline-flex align-items-center justify-content-center mx-auto mb-3 fw-bold fs-4"
                    style={{ width: 64, height: 64 }}
                  >
                    3
                  </div>
                  <h5 className="fw-bold mb-2">Partagez &amp; encaissez sur WhatsApp</h5>
                  <p className="text-muted small mb-0">
                    Publiez votre lien unique <code>ecowatshap.com/boutique/vous</code> sur votre statut WhatsApp ou apparaissez dans l&apos;annuaire Ecowatshap !
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section Boutiques à la une */}
        <section className="py-5 bg-white border-top">
          <div className="container py-lg-3">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
              <div>
                <span className="text-eco-secondary fw-bold text-uppercase small">
                  Annuaire Ecowatshap
                </span>
                <h2 className="fw-bold mt-1 mb-1">Boutiques à la une</h2>
                <p className="text-muted mb-0">
                  Découvrez des vendeurs actifs qui encaissent leurs commandes directement sur WhatsApp.
                </p>
              </div>
              <Link
                href="/boutiques"
                className="btn btn-outline-primary rounded-pill px-4 align-self-start align-self-md-end"
              >
                Voir toutes les boutiques
                <i className="bi bi-arrow-right ms-2" />
              </Link>
            </div>

            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-4">
              {featuredShops.map((shop) => {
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
          </div>
        </section>

        {/* Aperçu Mobile Interactif */}
        <section id="apercu-mobile" className="py-5 border-top">
          <div className="container py-lg-3">
            <div className="row align-items-center g-5">
              <div className="col-lg-6 order-2 order-lg-1">
                <MobilePreviewMockup />
              </div>

              <div className="col-lg-6 order-1 order-lg-2 text-center text-lg-start">
                <span className="badge bg-eco-soft text-eco-secondary rounded-pill px-3 py-2 mb-3 fw-semibold">
                  <i className="bi bi-phone-fill me-1" />
                  Expérience Mobile-First
                </span>
                <h2 className="fw-bold mb-3">
                  Une vitrine pensée pour vos clients sur smartphone
                </h2>
                <p className="text-muted mb-4">
                  Testez la maquette interactive ci-contre : vos acheteurs filtrent vos catégories, ajoutent leurs articles au panier et valident sans créer de compte.
                </p>

                <ul className="list-unstyled d-grid gap-3 text-start mb-4">
                  <li className="d-flex align-items-start gap-3">
                    <i className="bi bi-lightning-charge-fill text-eco-primary fs-5" />
                    <div>
                      <strong>Chargement ultra-léger</strong>
                      <div className="text-muted small">
                        Optimisé pour la 3G/4G afin que chaque visiteur passe commande sans attendre.
                      </div>
                    </div>
                  </li>
                  <li className="d-flex align-items-start gap-3">
                    <i className="bi bi-wallet2 text-eco-secondary fs-5" />
                    <div>
                      <strong>Paiements locaux intégrés</strong>
                      <div className="text-muted small">
                        Affichez vos moyens acceptés : Espèces, Orange Money, MTN MoMo ou Wave.
                      </div>
                    </div>
                  </li>
                  <li className="d-flex align-items-start gap-3">
                    <i className="bi bi-share-fill text-eco-primary fs-5" />
                    <div>
                      <strong>Lien unique prêt pour vos statuts</strong>
                      <div className="text-muted small">
                        Un clic depuis votre dashboard pour partager votre catalogue sur votre statut WhatsApp.
                      </div>
                    </div>
                  </li>
                </ul>

                <Link
                  href="/register"
                  className="btn btn-primary btn-lg rounded-pill px-4"
                >
                  Lancer ma boutique maintenant
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-dark text-white-50 py-4 mt-auto">
        <div className="container d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small">
          <div className="d-flex align-items-center gap-2 text-white fw-semibold">
            <i className="bi bi-whatsapp text-eco-primary" />
            Ecowatshap SaaS
          </div>
          <div className="d-flex gap-3">
            <Link href="/boutiques" className="text-white-50 text-decoration-none">
              Explorer les boutiques
            </Link>
            <Link href="/register" className="text-white-50 text-decoration-none">
              Créer ma boutique
            </Link>
          </div>
          <div>© {new Date().getFullYear()} Ecowatshap — Tous droits réservés.</div>
        </div>
      </footer>
    </>
  );
}
