'use client';

import React, { useEffect, useState } from 'react';
import { Offcanvas } from 'react-bootstrap';
import { CartItem, Shop } from '@/types';
import { FALLBACK_PRODUCT_IMAGE, formatPrice } from '@/utils/format';
import { buildWhatsAppOrderUrl } from '@/utils/whatsapp';

interface CartOffcanvasProps {
  show: boolean;
  onHide: () => void;
  shop: Shop;
  items: CartItem[];
  totalAmount: number;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export default function CartOffcanvas({
  show,
  onHide,
  shop,
  items,
  totalAmount,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartOffcanvasProps) {
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<string>(
    shop.paymentMethods[0] || 'Espèces'
  );
  const [note, setNote] = useState('');
  const [validated, setValidated] = useState(false);
  const [lastOrderUrl, setLastOrderUrl] = useState<string | null>(null);

  useEffect(() => {
    if (
      shop.paymentMethods.length > 0 &&
      !shop.paymentMethods.some((m) => m === paymentMethod)
    ) {
      setPaymentMethod(shop.paymentMethods[0]);
    }
  }, [shop.paymentMethods, paymentMethod]);

  const handleCheckout = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidated(true);

    if (!fullName.trim() || !address.trim() || items.length === 0) {
      return;
    }

    const whatsappUrl = buildWhatsAppOrderUrl({
      countryCode: shop.countryCode,
      whatsappPhone: shop.whatsappPhone,
      shopName: shop.name,
      currency: shop.currency,
      items,
      totalAmount,
      customer: {
        fullName,
        address,
        paymentMethod,
        note,
      },
    });

    setLastOrderUrl(whatsappUrl);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <Offcanvas
      show={show}
      onHide={onHide}
      placement="end"
      scroll={false}
      backdrop={true}
      style={{ maxWidth: '440px', width: '100%' }}
    >
      <Offcanvas.Header closeButton className="border-bottom bg-light">
        <Offcanvas.Title className="d-flex align-items-center gap-2 fw-bold">
          <i className="bi bi-bag-check-fill text-eco-secondary" />
          Votre Panier
          {items.length > 0 && (
            <span className="badge rounded-pill bg-eco-primary">
              {items.reduce((acc, i) => acc + i.quantity, 0)}
            </span>
          )}
        </Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body className="d-flex flex-column p-0">
        {items.length === 0 ? (
          <div className="flex-grow-1 d-flex flex-column align-items-center justify-content-center text-center p-4">
            <div
              className="rounded-circle bg-eco-soft text-eco-secondary d-flex align-items-center justify-content-center mb-3"
              style={{ width: 72, height: 72 }}
            >
              <i className="bi bi-cart-x fs-2" />
            </div>
            <h6 className="fw-bold mb-1">Votre panier est vide</h6>
            <p className="text-muted small mb-3">
              Ajoutez des articles de {shop.name} pour passer commande en quelques secondes sur WhatsApp.
            </p>
            <button
              type="button"
              className="btn btn-outline-secondary rounded-pill px-4"
              onClick={onHide}
            >
              Découvrir les articles
            </button>
          </div>
        ) : (
          <div className="flex-grow-1 overflow-auto p-3">
            {/* Liste des articles */}
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-uppercase text-muted fw-semibold small">
                Articles sélectionnés
              </span>
              <button
                type="button"
                className="btn btn-link btn-sm text-danger text-decoration-none p-0"
                onClick={onClearCart}
              >
                <i className="bi bi-trash3 me-1" />
                Vider
              </button>
            </div>

            <div className="list-group mb-4 shadow-sm">
              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="list-group-item d-flex align-items-center gap-3 p-2"
                >
                  <img
                    src={item.product.imageUrl || FALLBACK_PRODUCT_IMAGE}
                    alt={item.product.name}
                    className="rounded-3 object-fit-cover flex-shrink-0"
                    style={{ width: 56, height: 56 }}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                  />
                  <div className="flex-grow-1 min-w-0">
                    <div className="fw-semibold small text-truncate">
                      {item.product.name}
                    </div>
                    <div className="text-eco-secondary fw-bold small">
                      {formatPrice(item.product.price * item.quantity, shop.currency)}
                    </div>
                    <div className="d-flex align-items-center gap-2 mt-1">
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm py-0 px-2"
                        onClick={() => onUpdateQuantity(item.product.id, -1)}
                        aria-label="Diminuer la quantité"
                      >
                        -
                      </button>
                      <span className="small fw-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm py-0 px-2"
                        onClick={() => onUpdateQuantity(item.product.id, 1)}
                        aria-label="Augmenter la quantité"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm text-muted border-0"
                    onClick={() => onRemoveItem(item.product.id)}
                    aria-label="Supprimer l'article"
                  >
                    <i className="bi bi-x-lg" />
                  </button>
                </div>
              ))}
            </div>

            {/* Récapitulatif Total */}
            <div className="card border-0 bg-eco-soft mb-4">
              <div className="card-body d-flex justify-content-between align-items-center py-2 px-3">
                <span className="fw-semibold text-dark">Total commande</span>
                <span className="fs-5 fw-bold text-eco-secondary">
                  {formatPrice(totalAmount, shop.currency)}
                </span>
              </div>
            </div>

            {/* Formulaire client ultra-rapide */}
            <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <i className="bi bi-lightning-charge-fill text-warning" />
              Commande rapide sans inscription
            </h6>

            <form
              id="whatsapp-checkout-form"
              noValidate
              className={validated ? 'was-validated' : ''}
              onSubmit={handleCheckout}
            >
              <div className="mb-3">
                <label htmlFor="customerName" className="form-label small fw-semibold">
                  Nom complet <span className="text-danger">*</span>
                </label>
                <input
                  id="customerName"
                  type="text"
                  className="form-control"
                  placeholder="Ex: Mamadou Diallo"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <div className="invalid-feedback">
                  Veuillez saisir votre nom complet.
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="customerAddress" className="form-label small fw-semibold">
                  Quartier / Adresse de livraison <span className="text-danger">*</span>
                </label>
                <input
                  id="customerAddress"
                  type="text"
                  className="form-control"
                  placeholder="Ex: Kipé, Rue des Princes, Conakry"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
                <div className="invalid-feedback">
                  Indiquez votre quartier ou adresse de livraison.
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="paymentMethod" className="form-label small fw-semibold">
                  Mode de paiement souhaité
                </label>
                <select
                  id="paymentMethod"
                  className="form-select"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  {(shop.paymentMethods.length > 0
                    ? shop.paymentMethods
                    : ['Espèces', 'Mobile Money']
                  ).map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label htmlFor="customerNote" className="form-label small fw-semibold">
                  Note pour le vendeur (optionnel)
                </label>
                <textarea
                  id="customerNote"
                  className="form-control"
                  rows={2}
                  placeholder="Ex: Pointure 41, livrer après 16h..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              {lastOrderUrl && (
                <div className="alert alert-success small py-2 mb-3">
                  <i className="bi bi-check-circle-fill me-1" />
                  Message prêt ! Si WhatsApp ne s&apos;est pas ouvert automatiquement,{' '}
                  <a
                    href={lastOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fw-bold alert-link"
                  >
                    cliquez ici pour envoyer la commande
                  </a>
                  .
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary w-100 py-2 rounded-pill d-flex align-items-center justify-content-center gap-2 shadow-sm"
              >
                <i className="bi bi-whatsapp fs-5" />
                <span>Commander sur WhatsApp</span>
              </button>
            </form>
          </div>
        )}
      </Offcanvas.Body>
    </Offcanvas>
  );
}
