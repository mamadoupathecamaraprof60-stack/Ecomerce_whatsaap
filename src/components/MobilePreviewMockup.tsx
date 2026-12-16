'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatPrice, FALLBACK_PRODUCT_IMAGE } from '@/utils/format';

const DEMO_PREVIEW_ITEMS = [
  {
    id: 'm1',
    name: 'Sac Cuir Élégance',
    category: 'Mode',
    price: 350000,
    image:
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'm2',
    name: 'Parfum Oud 100ml',
    category: 'Beauté',
    price: 280000,
    image:
      'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'm3',
    name: 'Robe Wax Chic',
    category: 'Mode',
    price: 420000,
    image:
      'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'm4',
    name: 'Sneakers Blanc',
    category: 'Chaussures',
    price: 390000,
    image:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80',
  },
];

export default function MobilePreviewMockup() {
  const [selectedCat, setSelectedCat] = useState('Tous');
  const [miniCart, setMiniCart] = useState<Record<string, number>>({ m1: 1 });

  const filtered =
    selectedCat === 'Tous'
      ? DEMO_PREVIEW_ITEMS
      : DEMO_PREVIEW_ITEMS.filter((i) => i.category === selectedCat);

  const totalCount = Object.values(miniCart).reduce((a, b) => a + b, 0);
  const totalAmount = DEMO_PREVIEW_ITEMS.reduce(
    (sum, item) => sum + (miniCart[item.id] || 0) * item.price,
    0
  );

  const handleAdd = (id: string) => {
    setMiniCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  return (
    <div className="phone-mockup">
      <div className="phone-notch" />

      {/* En-tête miniature de la boutique */}
      <div className="bg-eco-secondary text-white p-3">
        <div className="d-flex align-items-center gap-2">
          <div
            className="rounded-circle bg-white text-eco-secondary fw-bold d-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 38, height: 38 }}
          >
            CA
          </div>
          <div className="min-w-0">
            <div className="fw-bold small d-flex align-items-center gap-1">
              Chez Aïcha Mode
              <i className="bi bi-patch-check-fill text-info" />
            </div>
            <div style={{ fontSize: '0.7rem', opacity: 0.9 }}>
              ecowatshap.com/boutique/chez-aicha
            </div>
          </div>
        </div>
      </div>

      {/* Corps interactif */}
      <div className="p-2 bg-light">
        <div className="d-flex gap-1 mb-2 overflow-auto">
          {['Tous', 'Mode', 'Beauté', 'Chaussures'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`btn btn-sm rounded-pill py-0 px-2 ${
                selectedCat === cat ? 'btn-secondary' : 'btn-white border bg-white'
              }`}
              style={{ fontSize: '0.72rem' }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="row row-cols-2 g-2 mb-2">
          {filtered.map((item) => (
            <div key={item.id} className="col">
              <div className="card border-0 shadow-sm h-100 rounded-3 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-100 object-fit-cover"
                  style={{ height: 82 }}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  }}
                />
                <div className="p-2">
                  <div
                    className="fw-semibold text-truncate"
                    style={{ fontSize: '0.75rem' }}
                  >
                    {item.name}
                  </div>
                  <div
                    className="text-eco-secondary fw-bold mb-1"
                    style={{ fontSize: '0.72rem' }}
                  >
                    {formatPrice(item.price, 'GNF')}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAdd(item.id)}
                    className="btn btn-primary btn-sm w-100 py-0 rounded-pill"
                    style={{ fontSize: '0.7rem' }}
                  >
                    + Ajouter {miniCart[item.id] ? `(${miniCart[item.id]})` : ''}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Barre panier flottante simulée */}
        <Link
          href="/boutique/chez-aicha"
          className="btn btn-primary w-100 rounded-pill py-2 d-flex align-items-center justify-content-between px-3 text-decoration-none shadow-sm"
          style={{ fontSize: '0.78rem' }}
        >
          <span>
            <i className="bi bi-whatsapp me-1" />
            {totalCount} article{totalCount > 1 ? 's' : ''}
          </span>
          <span className="fw-bold">{formatPrice(totalAmount, 'GNF')} →</span>
        </Link>
      </div>
    </div>
  );
}
