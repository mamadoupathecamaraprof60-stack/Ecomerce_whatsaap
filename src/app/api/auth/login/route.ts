import { NextRequest, NextResponse } from 'next/server';
import { loginVendorServer } from '@/lib/serverStore';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body || {};

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, error: 'Email et mot de passe requis.' },
        { status: 400 }
      );
    }

    const result = loginVendorServer(String(email), String(password));
    if (!result.ok) {
      return NextResponse.json(result, { status: 401 });
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Erreur serveur lors de la connexion.' },
      { status: 500 }
    );
  }
}
