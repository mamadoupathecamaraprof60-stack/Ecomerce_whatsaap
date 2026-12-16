'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { useStore } from '@/context/StoreContext';

export default function LoginPage() {
  const router = useRouter();
  const { login, loginDemo } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validated, setValidated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidated(true);
    setError(null);

    if (!email.trim() || !password.trim()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login(email, password);
      if (!res.ok) {
        setError(res.error || 'Identifiants invalides.');
        return;
      }

      router.push('/dashboard');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = () => {
    loginDemo();
    router.push('/dashboard');
  };

  return (
    <>
      <Navbar />
      <main className="flex-grow-1 d-flex align-items-center py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-7 col-lg-5">
              <div className="card border-0 shadow-sm rounded-4 p-4 p-sm-5 bg-white">
                <div className="text-center mb-4">
                  <div
                    className="rounded-circle bg-eco-soft text-eco-secondary d-inline-flex align-items-center justify-content-center mb-3"
                    style={{ width: 56, height: 56 }}
                  >
                    <i className="bi bi-person-check-fill fs-3" />
                  </div>
                  <h1 className="h3 fw-bold mb-1">Connexion Vendeur</h1>
                  <p className="text-muted small mb-0">
                    Accédez à votre tableau de bord Ecowatshap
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
                    <label htmlFor="loginEmail" className="form-label small fw-semibold">
                      Adresse email
                    </label>
                    <input
                      id="loginEmail"
                      type="email"
                      className="form-control form-control-lg"
                      placeholder="vendeur@ecowatshap.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                    <div className="invalid-feedback">
                      Veuillez saisir un email valide.
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="loginPassword" className="form-label small fw-semibold">
                      Mot de passe
                    </label>
                    <div className="input-group">
                      <input
                        id="loginPassword"
                        type={showPassword ? 'text' : 'password'}
                        className="form-control form-control-lg"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label="Afficher ou masquer le mot de passe"
                      >
                        <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                      </button>
                      <div className="invalid-feedback">
                        Le mot de passe est requis.
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn btn-primary btn-lg w-100 rounded-pill mt-2 mb-3"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" />
                        Connexion en cours...
                      </>
                    ) : (
                      'Se connecter'
                    )}
                  </button>
                </form>

                <div className="position-relative text-center my-3">
                  <hr />
                  <span className="position-absolute top-50 start-50 translate-middle bg-white px-2 text-muted small">
                    ou test immédiat
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleDemoLogin}
                  className="btn btn-outline-secondary w-100 rounded-pill mb-3"
                >
                  <i className="bi bi-lightning-fill text-warning me-1" />
                  Accéder à la boutique démo (Chez Aïcha)
                </button>

                <p className="text-center text-muted small mb-0">
                  Pas encore de boutique ?{' '}
                  <Link href="/register" className="fw-semibold text-eco-secondary">
                    Créer mon compte gratuitement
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
