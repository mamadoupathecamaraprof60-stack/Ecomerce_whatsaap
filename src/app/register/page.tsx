'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { COUNTRY_CODES, SHOP_CATEGORIES } from '@/data/mockData';
import { useStore } from '@/context/StoreContext';
import { slugify } from '@/utils/format';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useStore();

  const [shopName, setShopName] = useState('');
  const [category, setCategory] = useState(SHOP_CATEGORIES[0]);
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [countryCode, setCountryCode] = useState('+224');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [validated, setValidated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedCountry = useMemo(
    () => COUNTRY_CODES.find((c) => c.code === countryCode) || COUNTRY_CODES[0],
    [countryCode]
  );

  const slugPreview = slugify(shopName) || 'ma-boutique';

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidated(true);
    setError(null);

    const digitsOnly = whatsappPhone.replace(/\D/g, '');
    if (
      !shopName.trim() ||
      !city.trim() ||
      !email.trim() ||
      password.length < 6 ||
      digitsOnly.length < 6
    ) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await register({
        shopName,
        category,
        city,
        email,
        password,
        countryCode,
        whatsappPhone: digitsOnly,
      });

      if (!res.ok) {
        setError(res.error || 'Impossible de créer le compte.');
        return;
      }

      router.push('/dashboard');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="flex-grow-1 d-flex align-items-center py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6">
              <div className="card border-0 shadow-sm rounded-4 p-4 p-sm-5 bg-white">
                <div className="text-center mb-4">
                  <div
                    className="rounded-circle bg-eco-soft text-eco-secondary d-inline-flex align-items-center justify-content-center mb-3"
                    style={{ width: 56, height: 56 }}
                  >
                    <i className="bi bi-shop-window fs-3" />
                  </div>
                  <h1 className="h3 fw-bold mb-1">Créer ma boutique Ecowatshap</h1>
                  <p className="text-muted small mb-0">
                    Publiez votre vitrine et apparaissez automatiquement dans l&apos;annuaire public
                  </p>
                </div>

                {error && (
                  <div className="alert alert-danger small py-2" role="alert">
                    <i className="bi bi-exclamation-triangle-fill me-2" />
                    {error}
                  </div>
                )}

                <form
                  noValidate
                  className={validated ? 'was-validated' : ''}
                  onSubmit={handleSubmit}
                >
                  <div className="mb-3">
                    <label htmlFor="shopName" className="form-label small fw-semibold">
                      Nom de la boutique <span className="text-danger">*</span>
                    </label>
                    <input
                      id="shopName"
                      type="text"
                      className="form-control form-control-lg"
                      placeholder="Ex: Boutique Kaloum"
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      required
                    />
                    <div className="form-text text-eco-secondary">
                      Lien généré : <code>ecowatshap.com/boutique/{slugPreview}</code>
                    </div>
                    <div className="invalid-feedback">
                      Veuillez indiquer le nom de votre boutique.
                    </div>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-sm-6">
                      <label htmlFor="shopCategory" className="form-label small fw-semibold">
                        Catégorie <span className="text-danger">*</span>
                      </label>
                      <select
                        id="shopCategory"
                        className="form-select"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        required
                      >
                        {SHOP_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-sm-6">
                      <label htmlFor="shopCity" className="form-label small fw-semibold">
                        Ville <span className="text-danger">*</span>
                      </label>
                      <input
                        id="shopCity"
                        type="text"
                        className="form-control"
                        placeholder="Ex: Conakry, Dakar, Abidjan"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        required
                      />
                      <div className="invalid-feedback">
                        Veuillez indiquer votre ville.
                      </div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="registerEmail" className="form-label small fw-semibold">
                      Email professionnel <span className="text-danger">*</span>
                    </label>
                    <input
                      id="registerEmail"
                      type="email"
                      className="form-control"
                      placeholder="contact@maboutique.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                    <div className="invalid-feedback">
                      Veuillez saisir une adresse email valide.
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="registerPassword" className="form-label small fw-semibold">
                      Mot de passe (6 caractères min.) <span className="text-danger">*</span>
                    </label>
                    <input
                      id="registerPassword"
                      type="password"
                      minLength={6}
                      className="form-control"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <div className="invalid-feedback">
                      Le mot de passe doit contenir au moins 6 caractères.
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="whatsappPhone" className="form-label small fw-semibold">
                      Numéro WhatsApp de réception des commandes <span className="text-danger">*</span>
                    </label>
                    <div className="input-group">
                      <select
                        className="form-select flex-grow-0"
                        style={{ maxWidth: 165 }}
                        aria-label="Indicatif pays"
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                      >
                        {COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.flag} {c.code} ({c.country})
                          </option>
                        ))}
                      </select>
                      <input
                        id="whatsappPhone"
                        type="tel"
                        className="form-control"
                        placeholder={selectedCountry.placeholder}
                        value={whatsappPhone}
                        onChange={(e) => setWhatsappPhone(e.target.value)}
                        pattern=".*[0-9].*"
                        minLength={6}
                        required
                      />
                      <div className="invalid-feedback">
                        Saisissez un numéro WhatsApp valide (sans l&apos;indicatif).
                      </div>
                    </div>
                  </div>

                  <div className="alert alert-light border small text-muted py-2 mb-4">
                    <i className="bi bi-globe2 text-eco-secondary me-1" />
                    Votre boutique sera immédiatement visible dans l&apos;annuaire{' '}
                    <strong>/boutiques</strong> (modifiable à tout moment dans votre tableau de bord).
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn btn-primary btn-lg w-100 rounded-pill mb-3"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" />
                        Création de votre boutique...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-whatsapp me-2" />
                        Créer ma boutique maintenant
                      </>
                    )}
                  </button>
                </form>

                <p className="text-center text-muted small mb-0">
                  Vous avez déjà un compte ?{' '}
                  <Link href="/login" className="fw-semibold text-eco-secondary">
                    Se connecter
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
