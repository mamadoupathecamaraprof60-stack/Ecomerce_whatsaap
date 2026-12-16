'use client';

import React, { useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { PRODUCT_CATEGORIES } from '@/data/mockData';
import { ProductInput } from '@/context/StoreContext';
import { Currency, Product } from '@/types';
import { FALLBACK_PRODUCT_IMAGE } from '@/utils/format';

interface ProductModalProps {
  show: boolean;
  onHide: () => void;
  currency: Currency;
  editingProduct: Product | null;
  onSave: (data: ProductInput) => void;
}

export default function ProductModal({
  show,
  onHide,
  currency,
  editingProduct,
  onSave,
}: ProductModalProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState(PRODUCT_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [inStock, setInStock] = useState(true);
  const [validated, setValidated] = useState(false);

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setPrice(String(editingProduct.price));
      setCategory(editingProduct.category || PRODUCT_CATEGORIES[0]);
      setDescription(editingProduct.description || '');
      setImageUrl(editingProduct.imageUrl || '');
      setInStock(editingProduct.inStock);
    } else {
      setName('');
      setPrice('');
      setCategory(PRODUCT_CATEGORIES[0]);
      setDescription('');
      setImageUrl('');
      setInStock(true);
    }
    setValidated(false);
  }, [editingProduct, show]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidated(true);

    const numericPrice = Number(price);
    if (!name.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
      return;
    }

    onSave({
      name,
      price: numericPrice,
      category,
      description,
      imageUrl: imageUrl.trim() || FALLBACK_PRODUCT_IMAGE,
      inStock,
    });
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton className="bg-light">
        <Modal.Title className="fw-bold fs-5">
          <i className="bi bi-box-seam text-eco-secondary me-2" />
          {editingProduct ? 'Modifier le produit' : 'Ajouter un nouveau produit'}
        </Modal.Title>
      </Modal.Header>

      <form
        noValidate
        className={validated ? 'was-validated' : ''}
        onSubmit={handleSubmit}
      >
        <Modal.Body>
          <div className="mb-3">
            <label htmlFor="prodName" className="form-label small fw-semibold">
              Nom du produit <span className="text-danger">*</span>
            </label>
            <input
              id="prodName"
              type="text"
              className="form-control"
              placeholder="Ex: Sac à main Cuir"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <div className="invalid-feedback">Le nom du produit est requis.</div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-sm-6">
              <label htmlFor="prodPrice" className="form-label small fw-semibold">
                Prix ({currency}) <span className="text-danger">*</span>
              </label>
              <div className="input-group">
                <input
                  id="prodPrice"
                  type="number"
                  min={1}
                  step="any"
                  className="form-control"
                  placeholder="Ex: 250000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
                <span className="input-group-text">{currency}</span>
                <div className="invalid-feedback">Saisissez un prix valide.</div>
              </div>
            </div>

            <div className="col-sm-6">
              <label htmlFor="prodCategory" className="form-label small fw-semibold">
                Catégorie
              </label>
              <select
                id="prodCategory"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="prodDescription" className="form-label small fw-semibold">
              Description courte
            </label>
            <textarea
              id="prodDescription"
              className="form-control"
              rows={2}
              placeholder="Taille, matière, couleur ou délai de livraison..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="prodImageUrl" className="form-label small fw-semibold">
              Image du produit (URL ou fichier local)
            </label>
            <input
              id="prodImageUrl"
              type="url"
              className="form-control mb-2"
              placeholder="https://exemple.com/photo.jpg"
              value={imageUrl.startsWith('data:') ? '' : imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            <div className="d-flex align-items-center gap-3">
              <label className="btn btn-outline-secondary btn-sm mb-0">
                <i className="bi bi-upload me-1" />
                Importer une photo
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleImageUpload}
                />
              </label>
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt="Aperçu"
                  className="rounded border object-fit-cover"
                  style={{ width: 48, height: 48 }}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  }}
                />
              )}
            </div>
          </div>

          <div className="form-check form-switch mt-3 p-3 bg-light rounded-3 d-flex align-items-center justify-content-between">
            <label className="form-check-label fw-semibold mb-0" htmlFor="prodInStock">
              Disponibilité en stock
              <span className="d-block small text-muted fw-normal">
                {inStock ? 'Visible et commandable' : 'Affiché comme Rupture'}
              </span>
            </label>
            <input
              className="form-check-input ms-0 fs-5"
              type="checkbox"
              role="switch"
              id="prodInStock"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
            />
          </div>
        </Modal.Body>

        <Modal.Footer className="bg-light">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onHide}
          >
            Annuler
          </button>
          <button type="submit" className="btn btn-primary px-4">
            <i className="bi bi-check-lg me-1" />
            {editingProduct ? 'Enregistrer' : 'Ajouter le produit'}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
