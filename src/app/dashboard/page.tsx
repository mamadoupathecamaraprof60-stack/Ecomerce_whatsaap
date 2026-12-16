'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Offcanvas, Toast, ToastContainer } from 'react-bootstrap';
import Navbar from '@/components/Navbar';
import ProductModal from '@/components/ProductModal';
import {
  COUNTRY_CODES,
  CURRENCIES,
  PAYMENT_OPTIONS,
  SHOP_CATEGORIES,
} from '@/data/mockData';
import { ProductInput, useStore } from '@/context/StoreContext';
import { Currency, PaymentMethod, Product } from '@/types';
import { FALLBACK_PRODUCT_IMAGE, formatPrice } from '@/utils/format';
import { buildWhatsAppStatusShareUrl } from '@/utils/whatsapp';

type DashboardTab = 'overview' | 'products' | 'settings';

export default function DashboardPage() {
  const {
    isHydrated,
    syncMode,
    currentShop,
    loginDemo,
    getShopProducts,
    updateShop,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductStock,
  } = useStore();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Modale Produit
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Toast Bootstrap
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // État formulaire paramètres boutique
  const [shopName, setShopName] = useState('');
  const [shopCategory, setShopCategory] = useState(SHOP_CATEGORIES[0]);
  const [shopCity, setShopCity] = useState('');
  const [shopDescription, setShopDescription] = useState('');
  const [shopLogoUrl, setShopLogoUrl] = useState('');
  const [shopBannerUrl, setShopBannerUrl] = useState('');
  const [shopCountryCode, setShopCountryCode] = useState('+224');
  const [shopWhatsappPhone, setShopWhatsappPhone] = useState('');
  const [shopCurrency, setShopCurrency] = useState<Currency>('GNF');
  const [shopPayments, setShopPayments] = useState<PaymentMethod[]>([]);

  useEffect(() => {
    if (!currentShop) return;
    setShopName(currentShop.name);
    setShopCategory(currentShop.category || SHOP_CATEGORIES[0]);
    setShopCity(currentShop.city || '');
    setShopDescription(currentShop.description);
    setShopLogoUrl(currentShop.logoUrl);
    setShopBannerUrl(currentShop.bannerUrl || '');
    setShopCountryCode(currentShop.countryCode);
    setShopWhatsappPhone(currentShop.whatsappPhone);
    setShopCurrency(currentShop.currency);
    setShopPayments(currentShop.paymentMethods);
  }, [currentShop]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  if (!isHydrated) {
    return (
      <>
        <Navbar />
        <div className="container py-5 text-center">
          <div className="spinner-border text-eco-primary" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
        </div>
      </>
    );
  }

  if (!currentShop) {
    return (
      <>
        <Navbar />
        <main className="flex-grow-1 d-flex align-items-center py-5">
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-md-6">
                <div className="card border-0 shadow-sm rounded-4 p-4 p-sm-5 text-center bg-white">
                  <div
                    className="rounded-circle bg-eco-soft text-eco-secondary d-inline-flex align-items-center justify-content-center mx-auto mb-3"
                    style={{ width: 64, height: 64 }}
                  >
                    <i className="bi bi-lock-fill fs-3" />
                  </div>
                  <h2 className="h4 fw-bold mb-2">Espace Vendeur</h2>
                  <p className="text-muted small mb-4">
                    Connectez-vous à votre boutique ou testez immédiatement le tableau de bord avec la boutique démo.
                  </p>
                  <div className="d-flex flex-column gap-2">
                    <button
                      type="button"
                      onClick={loginDemo}
                      className="btn btn-primary rounded-pill py-2"
                    >
                      <i className="bi bi-lightning-fill me-1" />
                      Ouvrir la démo (Chez Aïcha)
                    </button>
                    <Link
                      href="/login"
                      className="btn btn-outline-secondary rounded-pill py-2"
                    >
                      Se connecter avec mes identifiants
                    </Link>
                    <Link
                      href="/register"
                      className="btn btn-link text-eco-secondary text-decoration-none small"
                    >
                      Créer une nouvelle boutique
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  const shopProducts = getShopProducts(currentShop.id);
  const inStockCount = shopProducts.filter((p) => p.inStock).length;
  const publicDisplayUrl = `ecowatshap.com/boutique/${currentShop.slug}`;
  const fullPublicUrl = `https://${publicDisplayUrl}`;

  const handleCopyLink = async () => {
    const localPreviewUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/boutique/${currentShop.slug}`
        : fullPublicUrl;
    try {
      await navigator.clipboard.writeText(localPreviewUrl);
      showToast('Lien de votre boutique copié dans le presse-papiers !');
    } catch {
      showToast(`Lien prêt : ${publicDisplayUrl}`);
    }
  };

  const handleToggleDirectoryVisibility = async () => {
    const nextPublic = !currentShop.isPublic;
    await updateShop(currentShop.id, { isPublic: nextPublic });
    showToast(
      nextPublic
        ? 'Votre boutique est maintenant visible dans l’annuaire /boutiques !'
        : 'Votre boutique est masquée de l’annuaire public (accessible uniquement via son lien direct).'
    );
  };

  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setShowProductModal(true);
  };

  const handleOpenEditProduct = (product: Product) => {
    setEditingProduct(product);
    setShowProductModal(true);
  };

  const handleSaveProduct = async (data: ProductInput) => {
    if (editingProduct) {
      await updateProduct(editingProduct.id, data);
      showToast(`Produit "${data.name}" mis à jour.`);
    } else {
      await addProduct(currentShop.id, data);
      showToast(`Produit "${data.name}" ajouté au catalogue !`);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    await deleteProduct(product.id);
    showToast(`Produit "${product.name}" supprimé.`);
  };

  const handleTogglePaymentMethod = (method: PaymentMethod) => {
    setShopPayments((prev) =>
      prev.includes(method) ? prev.filter((m) => m !== method) : [...prev, method]
    );
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setter(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim()) return;

    await updateShop(currentShop.id, {
      name: shopName.trim(),
      category: shopCategory,
      city: shopCity.trim() || 'Non précisée',
      description: shopDescription.trim(),
      logoUrl: shopLogoUrl.trim() || FALLBACK_PRODUCT_IMAGE,
      bannerUrl: shopBannerUrl.trim(),
      countryCode: shopCountryCode,
      whatsappPhone: shopWhatsappPhone.replace(/\D/g, '') || currentShop.whatsappPhone,
      currency: shopCurrency,
      paymentMethods: shopPayments.length > 0 ? shopPayments : ['Espèces'],
    });
    showToast('Paramètres de la boutique enregistrés avec succès !');
  };

  const navItems: { id: DashboardTab; label: string; icon: string }[] = [
    { id: 'overview', label: 'Partage & Visibilité', icon: 'bi-link-45deg' },
    { id: 'products', label: `Produits (${shopProducts.length})`, icon: 'bi-box-seam' },
    { id: 'settings', label: 'Paramètres boutique', icon: 'bi-gear' },
  ];

  return (
    <>
      <Navbar />

      <div className="container-fluid flex-grow-1">
        <div className="row">
          {/* Sidebar Desktop */}
          <aside className="col-lg-3 col-xl-2 d-none d-lg-block dashboard-sidebar p-3">
            <div className="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom">
              <img
                src={currentShop.logoUrl || FALLBACK_PRODUCT_IMAGE}
                alt={currentShop.name}
                className="rounded-circle object-fit-cover border"
                style={{ width: 42, height: 42 }}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                }}
              />
              <div className="min-w-0">
                <div className="fw-bold small text-truncate">{currentShop.name}</div>
                <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                  {currentShop.city} • {currentShop.currency}
                </div>
              </div>
            </div>

            <div className="nav flex-column nav-pills gap-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`nav-link text-start d-flex align-items-center gap-2 ${
                    activeTab === item.id ? 'active' : ''
                  }`}
                >
                  <i className={`bi ${item.icon}`} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            <hr />
            <div className="d-grid gap-2">
              <Link
                href={`/boutique/${currentShop.slug}`}
                className="btn btn-outline-primary btn-sm rounded-pill"
              >
                <i className="bi bi-box-arrow-up-right me-1" />
                Ouvrir ma vitrine
              </Link>
              <Link
                href="/boutiques"
                className="btn btn-light btn-sm border rounded-pill"
              >
                <i className="bi bi-grid me-1" />
                Annuaire public
              </Link>
            </div>
          </aside>

          {/* Contenu Principal */}
          <main className="col-lg-9 col-xl-10 p-3 p-md-4">
            {/* Barre mobile Offcanvas + nav-tabs */}
            <div className="d-flex d-lg-none justify-content-between align-items-center mb-3">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setMobileNavOpen(true)}
              >
                <i className="bi bi-list me-1" />
                Menu Boutique
              </button>
              <Link
                href={`/boutique/${currentShop.slug}`}
                className="btn btn-primary btn-sm rounded-pill"
              >
                <i className="bi bi-eye me-1" />
                Voir vitrine
              </Link>
            </div>

            <ul className="nav nav-tabs mb-4">
              {navItems.map((item) => (
                <li className="nav-item" key={item.id}>
                  <button
                    type="button"
                    className={`nav-link ${activeTab === item.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(item.id)}
                  >
                    <i className={`bi ${item.icon} me-1`} />
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>

            {/* Onglet 1 : Partage & Visibilité */}
            {activeTab === 'overview' && (
              <div className="d-grid gap-4">
                <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
                  <div className="card-body p-4">
                    <div className="row align-items-center g-3">
                      <div className="col-md-8">
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                          <span className="badge bg-eco-soft text-eco-secondary rounded-pill px-3 py-1">
                            <i className="bi bi-broadcast me-1" />
                            Votre boutique est en ligne
                          </span>
                          <span className="badge bg-light text-muted border rounded-pill px-3 py-1">
                            <i className="bi bi-cloud-check me-1 text-eco-secondary" />
                            {syncMode === 'supabase'
                              ? 'Synchronisation Cloud Supabase active'
                              : 'Synchronisation Serveur API active'}
                          </span>
                        </div>
                        <h2 className="h4 fw-bold mb-1">
                          Partagez votre lien unique Ecowatshap
                        </h2>
                        <p className="text-muted small mb-3">
                          Copiez ce lien dans votre bio Instagram, TikTok ou directement sur votre statut WhatsApp pour recevoir vos commandes.
                        </p>

                        <div className="input-group">
                          <span className="input-group-text bg-light">
                            <i className="bi bi-link-45deg text-eco-secondary" />
                          </span>
                          <input
                            type="text"
                            readOnly
                            className="form-control bg-light fw-semibold text-eco-secondary"
                            value={publicDisplayUrl}
                            aria-label="Lien de votre boutique"
                          />
                          <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={handleCopyLink}
                          >
                            <i className="bi bi-clipboard me-1" />
                            Copier le lien
                          </button>
                        </div>
                      </div>

                      <div className="col-md-4 d-flex flex-column gap-2">
                        <a
                          href={buildWhatsAppStatusShareUrl(
                            currentShop.name,
                            fullPublicUrl
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary rounded-pill py-2 d-flex align-items-center justify-content-center gap-2"
                        >
                          <i className="bi bi-whatsapp" />
                          Partager sur mon statut WhatsApp
                        </a>
                        <Link
                          href={`/boutique/${currentShop.slug}`}
                          className="btn btn-outline-secondary rounded-pill py-2 d-flex align-items-center justify-content-center gap-2"
                        >
                          <i className="bi bi-shop" />
                          Prévisualiser la vitrine
                        </Link>
                      </div>
                    </div>

                    <hr className="my-4" />

                    {/* Interrupteur Visibilité dans l'annuaire public */}
                    <div className="form-check form-switch p-3 bg-light rounded-3 d-flex align-items-center justify-content-between gap-3">
                      <div>
                        <label
                          className="form-check-label fw-semibold mb-0 d-block"
                          htmlFor="directoryVisibilitySwitch"
                        >
                          Afficher ma boutique dans l&apos;annuaire public Ecowatshap
                        </label>
                        <span className="small text-muted">
                          {currentShop.isPublic ? (
                            <>
                              Visible sur{' '}
                              <Link href="/boutiques" className="text-eco-secondary fw-semibold">
                                /boutiques
                              </Link>{' '}
                              pour tous les visiteurs.
                            </>
                          ) : (
                            'Masquée de l’annuaire public (accessible uniquement via votre lien direct).'
                          )}
                        </span>
                      </div>
                      <input
                        className="form-check-input ms-0 fs-4 flex-shrink-0"
                        type="checkbox"
                        role="switch"
                        id="directoryVisibilitySwitch"
                        checked={currentShop.isPublic}
                        onChange={handleToggleDirectoryVisibility}
                      />
                    </div>
                  </div>
                </div>

                {/* KPI rapides */}
                <div className="row g-3">
                  <div className="col-6 col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
                      <div className="text-muted small">Articles publiés</div>
                      <div className="fs-3 fw-bold text-dark">{shopProducts.length}</div>
                    </div>
                  </div>
                  <div className="col-6 col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
                      <div className="text-muted small">En stock</div>
                      <div className="fs-3 fw-bold text-eco-secondary">{inStockCount}</div>
                    </div>
                  </div>
                  <div className="col-12 col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
                      <div className="text-muted small">Numéro WhatsApp actif</div>
                      <div className="fs-5 fw-bold text-dark mt-1">
                        {currentShop.countryCode} {currentShop.whatsappPhone}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Onglet 2 : Gestion des Produits (CRUD) */}
            {activeTab === 'products' && (
              <div className="card border-0 shadow-sm rounded-4 bg-white">
                <div className="card-header bg-white border-bottom py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <div>
                    <h2 className="h5 fw-bold mb-0">Catalogue Produits</h2>
                    <span className="text-muted small">
                      Gérez vos articles, prix et disponibilités en temps réel
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary rounded-pill px-3"
                    onClick={handleOpenAddProduct}
                  >
                    <i className="bi bi-plus-lg me-1" />
                    Ajouter un produit
                  </button>
                </div>

                <div className="card-body p-0">
                  {shopProducts.length === 0 ? (
                    <div className="text-center p-5">
                      <i className="bi bi-box2 fs-1 text-muted d-block mb-2" />
                      <h6 className="fw-bold">Aucun produit pour le moment</h6>
                      <p className="text-muted small mb-3">
                        Ajoutez votre premier article pour commencer à vendre sur WhatsApp.
                      </p>
                      <button
                        type="button"
                        className="btn btn-primary rounded-pill px-4"
                        onClick={handleOpenAddProduct}
                      >
                        + Ajouter mon premier produit
                      </button>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                          <tr>
                            <th>Produit</th>
                            <th className="d-none d-md-table-cell">Catégorie</th>
                            <th>Prix</th>
                            <th>Statut</th>
                            <th className="text-end">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {shopProducts.map((product) => (
                            <tr key={product.id}>
                              <td>
                                <div className="d-flex align-items-center gap-3">
                                  <img
                                    src={product.imageUrl || FALLBACK_PRODUCT_IMAGE}
                                    alt={product.name}
                                    className="rounded-3 object-fit-cover flex-shrink-0 border"
                                    style={{ width: 48, height: 48 }}
                                    onError={(e) => {
                                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                                    }}
                                  />
                                  <div>
                                    <div className="fw-semibold">{product.name}</div>
                                    <div className="text-muted small d-md-none">
                                      {product.category}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="d-none d-md-table-cell text-muted small">
                                {product.category}
                              </td>
                              <td className="fw-bold text-eco-secondary">
                                {formatPrice(product.price, currentShop.currency)}
                              </td>
                              <td>
                                <button
                                  type="button"
                                  onClick={() => toggleProductStock(product.id)}
                                  className={`badge border-0 rounded-pill px-3 py-2 ${
                                    product.inStock
                                      ? 'bg-success-subtle text-success'
                                      : 'bg-danger-subtle text-danger'
                                  }`}
                                  title="Cliquer pour changer le statut"
                                >
                                  {product.inStock ? 'En stock' : 'Rupture'}
                                </button>
                              </td>
                              <td className="text-end">
                                <div className="btn-group btn-group-sm">
                                  <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() => handleOpenEditProduct(product)}
                                    title="Modifier"
                                  >
                                    <i className="bi bi-pencil" />
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-outline-danger"
                                    onClick={() => handleDeleteProduct(product)}
                                    title="Supprimer"
                                  >
                                    <i className="bi bi-trash" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Onglet 3 : Paramètres de la boutique */}
            {activeTab === 'settings' && (
              <div className="card border-0 shadow-sm rounded-4 bg-white">
                <div className="card-header bg-white border-bottom py-3">
                  <h2 className="h5 fw-bold mb-0">Paramètres de la boutique</h2>
                </div>
                <div className="card-body p-4">
                  <form onSubmit={handleSaveSettings}>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label htmlFor="setShopName" className="form-label small fw-semibold">
                          Nom de la boutique
                        </label>
                        <input
                          id="setShopName"
                          type="text"
                          className="form-control"
                          value={shopName}
                          onChange={(e) => setShopName(e.target.value)}
                          required
                        />
                      </div>

                      <div className="col-md-3">
                        <label htmlFor="setShopCategory" className="form-label small fw-semibold">
                          Catégorie
                        </label>
                        <select
                          id="setShopCategory"
                          className="form-select"
                          value={shopCategory}
                          onChange={(e) => setShopCategory(e.target.value)}
                        >
                          {SHOP_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-md-3">
                        <label htmlFor="setShopCity" className="form-label small fw-semibold">
                          Ville
                        </label>
                        <input
                          id="setShopCity"
                          type="text"
                          className="form-control"
                          placeholder="Conakry, Dakar..."
                          value={shopCity}
                          onChange={(e) => setShopCity(e.target.value)}
                          required
                        />
                      </div>

                      <div className="col-12">
                        <label htmlFor="setShopDesc" className="form-label small fw-semibold">
                          Biographie / Description
                        </label>
                        <textarea
                          id="setShopDesc"
                          className="form-control"
                          rows={3}
                          value={shopDescription}
                          onChange={(e) => setShopDescription(e.target.value)}
                        />
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="setLogoUrl" className="form-label small fw-semibold">
                          Logo / Photo de profil (URL ou import)
                        </label>
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={shopLogoUrl || FALLBACK_PRODUCT_IMAGE}
                            alt="Logo"
                            className="rounded-circle border object-fit-cover flex-shrink-0"
                            style={{ width: 44, height: 44 }}
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                            }}
                          />
                          <input
                            id="setLogoUrl"
                            type="url"
                            className="form-control"
                            placeholder="https://..."
                            value={shopLogoUrl.startsWith('data:') ? '' : shopLogoUrl}
                            onChange={(e) => setShopLogoUrl(e.target.value)}
                          />
                          <label className="btn btn-outline-secondary btn-sm flex-shrink-0 mb-0">
                            <i className="bi bi-upload" />
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(e) => handleFileUpload(e, setShopLogoUrl)}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="setBannerUrl" className="form-label small fw-semibold">
                          Bannière boutique (URL ou import)
                        </label>
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="rounded border flex-shrink-0 shop-banner"
                            style={{
                              width: 64,
                              height: 44,
                              minHeight: 44,
                              backgroundImage: shopBannerUrl
                                ? `url(${shopBannerUrl})`
                                : undefined,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                            }}
                          />
                          <input
                            id="setBannerUrl"
                            type="url"
                            className="form-control"
                            placeholder="https://... (optionnel)"
                            value={shopBannerUrl.startsWith('data:') ? '' : shopBannerUrl}
                            onChange={(e) => setShopBannerUrl(e.target.value)}
                          />
                          <label className="btn btn-outline-secondary btn-sm flex-shrink-0 mb-0">
                            <i className="bi bi-upload" />
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(e) => handleFileUpload(e, setShopBannerUrl)}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="setCurrency" className="form-label small fw-semibold">
                          Devise par défaut
                        </label>
                        <select
                          id="setCurrency"
                          className="form-select"
                          value={shopCurrency}
                          onChange={(e) => setShopCurrency(e.target.value as Currency)}
                        >
                          {CURRENCIES.map((cur) => (
                            <option key={cur.value} value={cur.value}>
                              {cur.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">
                          Numéro WhatsApp vendeur
                        </label>
                        <div className="input-group">
                          <select
                            className="form-select flex-grow-0"
                            style={{ maxWidth: 145 }}
                            value={shopCountryCode}
                            onChange={(e) => setShopCountryCode(e.target.value)}
                          >
                            {COUNTRY_CODES.map((c) => (
                              <option key={c.code} value={c.code}>
                                {c.flag} {c.code}
                              </option>
                            ))}
                          </select>
                          <input
                            type="tel"
                            className="form-control"
                            value={shopWhatsappPhone}
                            onChange={(e) => setShopWhatsappPhone(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="col-12">
                        <label className="form-label small fw-semibold d-block">
                          Options de paiement acceptées à la livraison
                        </label>
                        <div className="d-flex flex-wrap gap-3">
                          {PAYMENT_OPTIONS.map((option) => (
                            <div className="form-check" key={option}>
                              <input
                                className="form-check-input"
                                type="checkbox"
                                id={`pay-${option}`}
                                checked={shopPayments.includes(option)}
                                onChange={() => handleTogglePaymentMethod(option)}
                              />
                              <label
                                className="form-check-label small fw-medium"
                                htmlFor={`pay-${option}`}
                              >
                                {option}
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 d-flex justify-content-end">
                      <button type="submit" className="btn btn-primary rounded-pill px-4">
                        <i className="bi bi-check2-circle me-1" />
                        Enregistrer les paramètres
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Offcanvas Navigation Mobile */}
      <Offcanvas show={mobileNavOpen} onHide={() => setMobileNavOpen(false)} placement="start">
        <Offcanvas.Header closeButton>
          <Offcanvas.Title className="fw-bold">{currentShop.name}</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <div className="nav flex-column nav-pills gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`nav-link text-start d-flex align-items-center gap-2 ${
                  activeTab === item.id ? 'active' : ''
                }`}
              >
                <i className={`bi ${item.icon}`} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </Offcanvas.Body>
      </Offcanvas>

      {/* Modale Ajout / Édition Produit */}
      <ProductModal
        show={showProductModal}
        onHide={() => setShowProductModal(false)}
        currency={currentShop.currency}
        editingProduct={editingProduct}
        onSave={handleSaveProduct}
      />

      {/* Toast Bootstrap de confirmation */}
      <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 1080 }}>
        <Toast
          bg="dark"
          show={Boolean(toastMessage)}
          onClose={() => setToastMessage(null)}
          delay={3200}
          autohide
        >
          <Toast.Body className="text-white d-flex align-items-center gap-2">
            <i className="bi bi-check-circle-fill text-eco-primary" />
            <span>{toastMessage}</span>
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </>
  );
}
