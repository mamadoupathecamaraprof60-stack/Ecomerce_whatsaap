'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { currentShop, logout } = useStore();

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    router.push('/');
  };

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom sticky-top shadow-sm">
      <div className="container">
        <Link
          href="/"
          className="navbar-brand d-flex align-items-center gap-2 fw-bold text-dark"
          onClick={() => setMenuOpen(false)}
        >
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-3 bg-eco-primary text-white"
            style={{ width: 36, height: 36 }}
          >
            <i className="bi bi-whatsapp fs-5" />
          </span>
          <span className="fs-4 tracking-tight">
            Eco<span className="text-eco-secondary">watshap</span>
          </span>
        </Link>

        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          aria-controls="mainNavbar"
          aria-expanded={menuOpen}
          aria-label="Basculer la navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div
          className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`}
          id="mainNavbar"
        >
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4 gap-lg-2">
            <li className="nav-item">
              <Link
                href="/boutiques"
                className={`nav-link fw-semibold ${
                  pathname === '/boutiques' ? 'text-eco-secondary' : ''
                }`}
                onClick={() => setMenuOpen(false)}
              >
                <i className="bi bi-grid-fill me-1 text-eco-primary" />
                Explorer les boutiques
              </Link>
            </li>
            <li className="nav-item">
              <Link
                href="/#comment-ca-marche"
                className="nav-link fw-medium"
                onClick={() => setMenuOpen(false)}
              >
                Comment ça marche
              </Link>
            </li>
            <li className="nav-item">
              <Link
                href="/#apercu-mobile"
                className="nav-link fw-medium"
                onClick={() => setMenuOpen(false)}
              >
                Aperçu mobile
              </Link>
            </li>
          </ul>

          <div className="d-flex flex-column flex-lg-row gap-2 align-items-lg-center">
            {currentShop ? (
              <>
                <Link
                  href={`/boutique/${currentShop.slug}`}
                  className="btn btn-outline-secondary btn-sm px-3"
                  onClick={() => setMenuOpen(false)}
                >
                  <i className="bi bi-eye me-1" />
                  Voir ma vitrine
                </Link>
                <Link
                  href="/dashboard"
                  className="btn btn-primary btn-sm px-3"
                  onClick={() => setMenuOpen(false)}
                >
                  <i className="bi bi-speedometer2 me-1" />
                  Tableau de bord
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-light btn-sm text-danger border"
                >
                  <i className="bi bi-box-arrow-right me-1" />
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="btn btn-outline-secondary px-3"
                  onClick={() => setMenuOpen(false)}
                >
                  Connexion
                </Link>
                <Link
                  href="/register"
                  className="btn btn-primary px-3"
                  onClick={() => setMenuOpen(false)}
                >
                  <i className="bi bi-shop-window me-1" />
                  Créer ma boutique
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
