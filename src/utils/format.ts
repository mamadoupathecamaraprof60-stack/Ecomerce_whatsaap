import { Currency } from '@/types';

/**
 * Formate un montant selon la devise configurée par la boutique.
 */
export function formatPrice(amount: number, currency: Currency): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;

  switch (currency) {
    case 'GNF':
      return `${new Intl.NumberFormat('fr-FR', {
        maximumFractionDigits: 0,
      }).format(safeAmount)} GNF`;
    case 'FCFA':
      return `${new Intl.NumberFormat('fr-FR', {
        maximumFractionDigits: 0,
      }).format(safeAmount)} FCFA`;
    case 'EUR':
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR',
      }).format(safeAmount);
    case 'USD':
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(safeAmount);
    default:
      return `${safeAmount} ${currency}`;
  }
}

/**
 * Transforme un nom de boutique en slug URL propre (ex: "Chez Aïcha!" -> "chez-aicha").
 */
export function slugify(text: string): string {
  return text
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

/**
 * Image SVG de repli légère si une image externe échoue au chargement.
 */
export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='400' height='400' fill='%23E9FBF0'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%23128C7E' font-family='sans-serif' font-size='22' font-weight='bold'>Ecowatshap</text></svg>";
