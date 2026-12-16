import { CartItem, Currency, CustomerOrderInfo } from '@/types';
import { formatPrice } from './format';

/**
 * Nettoie un indicatif pays + numéro WhatsApp pour obtenir uniquement les chiffres
 * attendus par l'API wa.me (ex: "+224" + "622 11 22 33" -> "224622112233").
 */
export function normalizeWhatsAppNumber(countryCode: string, phone: string): string {
  const cleanCode = countryCode.replace(/\D/g, '');
  let cleanPhone = phone.replace(/\D/g, '');

  // Évite un double indicatif si l'utilisateur l'a déjà saisi dans le numéro
  if (cleanCode && cleanPhone.startsWith(cleanCode)) {
    cleanPhone = cleanPhone.slice(cleanCode.length);
  }

  // Supprime un éventuel zéro initial (ex: 06... en France ou +225)
  if (cleanCode === '33' && cleanPhone.startsWith('0')) {
    cleanPhone = cleanPhone.slice(1);
  }

  return `${cleanCode}${cleanPhone}`;
}

/**
 * Génère le message texte structuré (avec emojis et sauts de ligne)
 * pour une commande client envoyée sur le WhatsApp du vendeur.
 */
export function formatWhatsAppOrderMessage(params: {
  shopName: string;
  currency: Currency;
  items: CartItem[];
  totalAmount: number;
  customer: CustomerOrderInfo;
}): string {
  const { shopName, currency, items, totalAmount, customer } = params;

  const lines: string[] = [
    `🛍️ *NOUVELLE COMMANDE - ${shopName.toUpperCase()}*`,
    `━━━━━━━━━━━━━━━━━━━━`,
    ``,
    `📦 *Détails des articles :*`,
  ];

  items.forEach((item, index) => {
    const lineTotal = item.product.price * item.quantity;
    lines.push(
      `${index + 1}. *${item.product.name}* x${item.quantity} — ${formatPrice(lineTotal, currency)}`
    );
  });

  lines.push(
    ``,
    `💰 *TOTAL À PAYER : ${formatPrice(totalAmount, currency)}*`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `👤 *Client :* ${customer.fullName.trim()}`,
    `📍 *Livraison :* ${customer.address.trim()}`,
    `💳 *Paiement souhaité :* ${customer.paymentMethod}`
  );

  if (customer.note && customer.note.trim().length > 0) {
    lines.push(`📝 *Note :* ${customer.note.trim()}`);
  }

  lines.push(``, `⚡ _Commande générée via Ecowatshap_`);

  return lines.join('\n');
}

/**
 * Construit l'URL officielle wa.me encodée avec encodeURIComponent().
 */
export function buildWhatsAppOrderUrl(params: {
  countryCode: string;
  whatsappPhone: string;
  shopName: string;
  currency: Currency;
  items: CartItem[];
  totalAmount: number;
  customer: CustomerOrderInfo;
}): string {
  const normalizedPhone = normalizeWhatsAppNumber(
    params.countryCode,
    params.whatsappPhone
  );
  const message = formatWhatsAppOrderMessage({
    shopName: params.shopName,
    currency: params.currency,
    items: params.items,
    totalAmount: params.totalAmount,
    customer: params.customer,
  });

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Lien direct pour discuter avec le vendeur depuis sa vitrine.
 */
export function buildWhatsAppDirectChatUrl(
  countryCode: string,
  whatsappPhone: string,
  shopName: string
): string {
  const normalizedPhone = normalizeWhatsAppNumber(countryCode, whatsappPhone);
  const greeting = `Bonjour *${shopName}* 👋, je visite votre boutique sur Ecowatshap et j'aimerais avoir des informations.`;
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(greeting)}`;
}

/**
 * Lien pré-rempli pour partager la boutique sur le Statut WhatsApp du vendeur.
 */
export function buildWhatsAppStatusShareUrl(shopName: string, shopUrl: string): string {
  const statusText = `🔥 Découvrez ma boutique en ligne *${shopName}* !\nCommandez vos articles en 2 clics et recevez votre livraison rapidement 👇\n${shopUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(statusText)}`;
}
