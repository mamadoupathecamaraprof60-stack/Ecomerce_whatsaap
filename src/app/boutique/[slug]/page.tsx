'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Toast, ToastContainer } from 'react-bootstrap';
import Navbar from '@/components/Navbar';
import ProductCard from '@/components/ProductCard';
import CartOffcanvas from '@/components/CartOffcanvas';
import { useCart } from '@/context/CartContext';
import { useStore } from '@/context/StoreContext';
import { FALLBACK_PRODUCT_IMAGE, formatPrice } from '@/utils/format';
import { buildWhatsAppDirectChatUrl } from '@/utils/whatsapp';

export default function PublicBoutiquePage() {
  const params = useParams<{ slug: string }>();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug || '';

  const { isHydrated, getShopBySlug, getShopProducts } = useStore();
  const {
    getCartItems,
    getCartCount,
    getCartTotal,
    getProductQuantity,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [cartOpen, setCartOpen] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);

  const shop = getShopBySlug(slug);
  const shopProducts = useMemo(
    () => (shop ? getShopProducts(shop.id) : []),
    [shop, getShopProducts]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(shopProducts.map((p) => p.category)));
    return ['Tous', ...unique];
  }, [shopProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return shopProducts.filter((product) => {
      const matchesCat =
        selectedCategory === 'Tous' || product.category === selectedCategory;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [shopProducts, selectedCategory, searchQuery]);

  const handleShareShop = async () => {
    if (!shop) return;
    const url =
      typeof window !== 'undefined'
        ? window.location.href
        : `https://ecowatshap.com/boutique/${shop.slug}`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: shop.name,
          text: `Découvrez la boutique ${shop.name} sur Ecowatshap !`,
          url,
        });
        return;
      } catch {
        // Fallback vers copie presse-papiers si l'utilisateur annule
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setShareToast('Lien de la boutique copié ! Partagez-le à vos proches.');
    } catch {
      setShareToast(`Partagez ce lien : ecowatshap.com/boutique/${shop.slug}`);
    }
  };

  if (!isHydrated) {
    return (
      <>
        <Navbar />
        <div className="container py-5 text-center">
          <div className="spinner-border text-eco-primary" role="status">
            <span className="visually-hidden">Chargement de la boutique...</span>
          </div>
        </div>
      </>
    );
  }

  if (!shop) {
    return (
      <>
        <Navbar />
        <main className="flex-grow-1 d-flex align-items-center py-5">
          <div className="container text-center">
            <div className="card border-0 shadow-sm rounded-4 p-5 mx-auto bg-white" style={{ maxWidth: 500 }}>
              <i className="bi bi-shop-window fs-1 text-muted mb-3" />
              <h1 className="h4 fw-bold mb-2">Boutique introuvable</h1>
              <p className="text-muted small mb-4">
                La boutique <code>/boutique/{slug}</code> n&apos;existe pas ou a été déplacée.
              </p>
              <div className="d-flex justify-content-center gap-2">
                <Link href="/boutiques" className="btn btn-primary rounded-pill px-4">
                  Explorer les boutiques
                </Link>
                <Link href="/" className="btn btn-outline-secondary rounded-pill px-4">
                  Accueil
                </Link>
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  const cartItems = getCartItems(shop.slug);
  const cartCount = getCartCount(shop.slug);
  const cartTotal = getCartTotal(shop.slug);

  return (
    <>
      <Navbar />

      <main className="flex-grow-1 pb-5 mb-5">
        {/* En-tête Boutique */}
        <section className="bg-white border-bottom shadow-sm">
          <div
            className="shop-banner"
            style={
              shop.bannerUrl
                ? {
                    backgroundImage: `linear-gradient(180deg, rgba(7,94,84,0.25) 0%, rgba(7,94,84,0.55) 100%), url(${shop.bannerUrl})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }
                : undefined
            }
          />

          <div className="container pb-4">
            <div
              className="d-flex flex-column flex-lg-row align-items-lg-end justify-content-between gap-3"
              style={{ marginTop: -48 }}
            >
              <div className="d-flex flex-column flex-sm-row align-items-sm-end gap-3">
                <img
                  src={shop.logoUrl || FALLBACK_PRODUCT_IMAGE}
                  alt={shop.name}
                  className="rounded-circle border border-4 border-white shadow bg-white object-fit-cover flex-shrink-0"
                  style={{ width: 96, height: 96 }}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  }}
                />
                <div className="pt-2">
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <h1 className="h3 fw-bold mb-0">{shop.name}</h1>
                    {shop.isVerified && (
                      <span className="badge bg-eco-soft text-eco-secondary border border-success-subtle rounded-pill">
                        <i className="bi bi-patch-check-fill me-1 text-eco-primary" />
                        Vendeur vérifié
                      </span>
                    )}
                  </div>
                  <div className="d-flex flex-wrap align-items-center gap-3 text-muted small mt-1">
                    <span>
                      <i className="bi bi-tag-fill text-eco-secondary me-1" />
                      {shop.category}
                    </span>
                    <span>
                      <i className="bi bi-geo-alt-fill text-eco-secondary me-1" />
                      {shop.city}
                    </span>
                  </div>
                  <p className="text-muted small mb-2 mt-1" style={{ maxWidth: 640 }}>
                    {shop.description}
                  </p>
                  <div className="d-flex flex-wrap gap-2">
                    {shop.paymentMethods.map((pm) => (
                      <span
                        key={pm}
                        className="badge bg-light text-dark border fw-normal"
                      >
                        <i className="bi bi-credit-card-2-front me-1 text-eco-secondary" />
                        {pm}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="d-flex flex-wrap gap-2 flex-shrink-0">
                <a
                  href={buildWhatsAppDirectChatUrl(
                    shop.countryCode,
                    shop.whatsappPhone,
                    shop.name
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-primary rounded-pill px-3 d-inline-flex align-items-center gap-2"
                >
                  <i className="bi bi-whatsapp" />
                  Discuter sur WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleShareShop}
                  className="btn btn-outline-secondary rounded-pill px-3 d-inline-flex align-items-center gap-2"
                >
                  <i className="bi bi-share" />
                  Partager cette boutique
                </button>
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="btn btn-primary rounded-pill px-3 d-none d-md-inline-flex align-items-center gap-2"
                >
                  <i className="bi bi-bag" />
                  Panier ({cartCount})
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Barre de recherche & Filtres catégories */}
        <section className="container pt-4 pb-3">
          <div className="row g-3 align-items-center">
            <div className="col-md-5">
              <div className="input-group shadow-sm rounded-pill overflow-hidden bg-white border">
                <span className="input-group-text bg-white border-0 ps-3">
                  <i className="bi bi-search text-muted" />
                </span>
                <input
                  type="search"
                  className="form-control border-0 shadow-none"
                  placeholder="Rechercher un article..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-7">
              <div className="category-scroll">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`btn btn-sm rounded-pill px-3 flex-shrink-0 ${
                      selectedCategory === cat
                        ? 'btn-secondary'
                        : 'btn-white bg-white border text-dark'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Grille Catalogue Produits */}
        <section className="container py-2">
          {filteredProducts.length === 0 ? (
            <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
              <i className="bi bi-search fs-1 text-muted mb-2" />
              <h5 className="fw-bold mb-1">Aucun article trouvé</h5>
              <p className="text-muted small mb-3">
                Essayez un autre mot-clé ou réinitialisez le filtre de catégorie.
              </p>
              <div>
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-pill px-4"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('Tous');
                  }}
                >
                  Voir tout le catalogue
                </button>
              </div>
            </div>
          ) : (
            <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3">
              {filteredProducts.map((product) => (
                <div className="col" key={product.id}>
                  <ProductCard
                    product={product}
                    currency={shop.currency}
                    quantityInCart={getProductQuantity(shop.slug, product.id)}
                    onAdd={(p) => addToCart(shop.slug, p)}
                    onUpdateQuantity={(productId, delta) =>
                      updateQuantity(shop.slug, productId, delta)
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Bouton flottant Panier en bas de l'écran */}
      {cartCount > 0 && (
        <div className="floating-cart-bar">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="btn floating-cart-btn w-100 py-3 px-4 d-flex align-items-center justify-content-between"
          >
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-white text-eco-secondary rounded-pill fs-6 px-2">
                {cartCount}
              </span>
              <span className="fw-semibold">
                article{cartCount > 1 ? 's' : ''} dans le panier
              </span>
            </div>
            <div className="d-flex align-items-center gap-2 fw-bold">
              <span>{formatPrice(cartTotal, shop.currency)}</span>
              <i className="bi bi-arrow-right-circle-fill fs-5" />
            </div>
          </button>
        </div>
      )}

      {/* Tiroir Latéral Panier & Commande WhatsApp */}
      <CartOffcanvas
        show={cartOpen}
        onHide={() => setCartOpen(false)}
        shop={shop}
        items={cartItems}
        totalAmount={cartTotal}
        onUpdateQuantity={(productId, delta) =>
          updateQuantity(shop.slug, productId, delta)
        }
        onRemoveItem={(productId) => removeFromCart(shop.slug, productId)}
        onClearCart={() => clearCart(shop.slug)}
      />

      {/* Toast partage boutique */}
      <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 1080 }}>
        <Toast
          bg="dark"
          show={Boolean(shareToast)}
          onClose={() => setShareToast(null)}
          delay={3000}
          autohide
        >
          <Toast.Body className="text-white d-flex align-items-center gap-2">
            <i className="bi bi-check-circle-fill text-eco-primary" />
            <span>{shareToast}</span>
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </>
  );
}
