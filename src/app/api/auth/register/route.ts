import { NextRequest, NextResponse } from 'next/server';
import { registerVendorServer } from '@/lib/serverStore';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { shopName, category, city, email, password, countryCode, whatsappPhone } =
      body || {};

    if (!shopName || !email || !password || !whatsappPhone) {
      return NextResponse.json(
        { ok: false, error: 'Tous les champs obligatoires doivent être remplis.' },
        { status: 400 }
      );
    }

    const result = registerVendorServer({
      shopName: String(shopName),
      category: String(category || 'Mode & Vêtements'),
      city: String(city || 'Conakry'),
      email: String(email),
      password: String(password),
      countryCode: String(countryCode || '+224'),
      whatsappPhone: String(whatsappPhone),
    });

    if (!result.ok) {
      return NextResponse.json(result, { status: 409 });
    }

    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Erreur lors de la création du compte.' },
      { status: 500 }
    );
  }
}
