'use client';

import React from 'react';
import { Currency, Product } from '@/types';
import { FALLBACK_PRODUCT_IMAGE, formatPrice } from '@/utils/format';

interface ProductCardProps {
  product: Product;
  currency: Currency;
  quantityInCart: number;
  onAdd: (product: Product) => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
}

export default function ProductCard({
  product,
  currency,
  quantityInCart,
  onAdd,
  onUpdateQuantity,
}: ProductCardProps) {
  return (
    <div className="card h-100 eco-card bg-white overflow-hidden">
      <div className="product-img-wrapper">
        <img
          src={product.imageUrl || FALLBACK_PRODUCT_IMAGE}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            const img = e.currentTarget;
            if (img.src !== FALLBACK_PRODUCT_IMAGE) {
              img.src = FALLBACK_PRODUCT_IMAGE;
            }
          }}
        />
        {!product.inStock && (
          <span className="badge bg-danger position-absolute top-0 start-0 m-2 shadow-sm">
            Rupture
          </span>
        )}
        <span className="badge bg-white text-dark border position-absolute bottom-0 start-0 m-2 bg-opacity-75 small">
          {product.category}
        </span>
      </div>

      <div className="card-body d-flex flex-column p-2 p-sm-3">
        <h6 className="card-title fw-semibold mb-1 text-truncate" title={product.name}>
          {product.name}
        </h6>

        {product.description && (
          <p
            className="card-text text-muted small mb-2"
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              fontSize: '0.8rem',
              minHeight: '2.4em',
            }}
          >
            {product.description}
          </p>
        )}

        <div className="mt-auto pt-2">
          <div className="fw-bold text-eco-secondary fs-6 mb-2">
            {formatPrice(product.price, currency)}
          </div>

          {!product.inStock ? (
            <button
              type="button"
              className="btn btn-light btn-sm w-100 border text-muted"
              disabled
            >
              Indisponible
            </button>
          ) : quantityInCart > 0 ? (
            <div className="d-flex align-items-center justify-content-between bg-eco-soft rounded-pill p-1 border border-success-subtle">
              <button
                type="button"
                className="btn btn-sm btn-light rounded-circle d-inline-flex align-items-center justify-content-center shadow-sm"
                style={{ width: 28, height: 28 }}
                onClick={() => onUpdateQuantity(product.id, -1)}
                aria-label={`Retirer un ${product.name}`}
              >
                <i className="bi bi-dash" />
              </button>
              <span className="fw-bold text-eco-secondary small px-2">
                {quantityInCart}
              </span>
              <button
                type="button"
                className="btn btn-sm btn-primary rounded-circle d-inline-flex align-items-center justify-content-center shadow-sm"
                style={{ width: 28, height: 28 }}
                onClick={() => onUpdateQuantity(product.id, 1)}
                aria-label={`Ajouter un ${product.name}`}
              >
                <i className="bi bi-plus" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm w-100 rounded-pill"
              onClick={() => onAdd(product)}
            >
              <i className="bi bi-plus-lg me-1" />
              Ajouter
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
