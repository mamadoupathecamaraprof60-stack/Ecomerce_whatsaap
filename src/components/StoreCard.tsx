'use client';

import React from 'react';
import Link from 'next/link';
import { Shop } from '@/types';
import { FALLBACK_PRODUCT_IMAGE } from '@/utils/format';
import { buildWhatsAppDirectChatUrl } from '@/utils/whatsapp';

interface StoreCardProps {
  shop: Shop;
  productCount: number;
}

export default function StoreCard({ shop, productCount }: StoreCardProps) {
  return (
    <div className="card h-100 eco-card bg-white overflow-hidden">
      {/* Bannière de la boutique */}
      <div
        className="position-relative shop-banner"
        style={{
          minHeight: 105,
          height: 105,
          backgroundImage: shop.bannerUrl
            ? `linear-gradient(180deg, rgba(7,94,84,0.22) 0%, rgba(7,94,84,0.55) 100%), url(${shop.bannerUrl})`
            : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <span className="badge bg-white text-dark bg-opacity-75 position-absolute top-0 end-0 m-2 small shadow-sm">
          {shop.category}
        </span>
      </div>

      <div className="card-body d-flex flex-column pt-0 px-3 pb-3">
        {/* Avatar chevauchant la bannière */}
        <div
          className="d-flex justify-content-between align-items-end mb-2"
          style={{ marginTop: -32, position: 'relative', zIndex: 2 }}
        >
          <img
            src={shop.logoUrl || FALLBACK_PRODUCT_IMAGE}
            alt={shop.name}
            className="rounded-circle border border-3 border-white shadow-sm bg-white object-fit-cover"
            style={{ width: 64, height: 64 }}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
            }}
          />
          {shop.isVerified && (
            <span className="badge bg-eco-soft text-eco-secondary border border-success-subtle rounded-pill small">
              <i className="bi bi-patch-check-fill text-eco-primary me-1" />
              Vendeur vérifié
            </span>
          )}
        </div>

        {/* Nom & Méta */}
        <h5 className="card-title fw-bold mb-1 text-truncate" title={shop.name}>
          {shop.name}
        </h5>

        <div className="d-flex flex-wrap align-items-center gap-3 text-muted small mb-2">
          <span>
            <i className="bi bi-geo-alt-fill text-eco-secondary me-1" />
            {shop.city || 'Non précisée'}
          </span>
          <span>
            <i className="bi bi-box-seam me-1 text-eco-secondary" />
            {productCount} article{productCount > 1 ? 's' : ''}
          </span>
        </div>

        {/* Biographie courte (2 lignes max) */}
        <p
          className="card-text text-muted small mb-3"
          style={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            minHeight: '2.6em',
          }}
        >
          {shop.description || 'Découvrez nos articles et commandez directement sur WhatsApp.'}
        </p>

        {/* Actions */}
        <div className="mt-auto d-flex gap-2">
          <Link
            href={`/boutique/${shop.slug}`}
            className="btn btn-primary btn-sm flex-grow-1 rounded-pill py-2 d-flex align-items-center justify-content-center gap-1"
          >
            <span>Visiter la boutique</span>
            <i className="bi bi-arrow-right-short fs-5 lh-1" />
          </Link>
          <a
            href={buildWhatsAppDirectChatUrl(
              shop.countryCode,
              shop.whatsappPhone,
              shop.name
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline-primary btn-sm rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 38, height: 38 }}
            title={`Contacter ${shop.name} sur WhatsApp`}
            aria-label={`Contacter ${shop.name} sur WhatsApp`}
          >
            <i className="bi bi-whatsapp fs-6" />
          </a>
        </div>
      </div>
    </div>
  );
}
