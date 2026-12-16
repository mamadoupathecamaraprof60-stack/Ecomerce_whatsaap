import { NextRequest, NextResponse } from 'next/server';
import { addProductServer } from '@/lib/serverStore';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { shopId, data } = body || {};

    if (!shopId || !data?.name) {
      return NextResponse.json(
        { ok: false, error: 'Données produit invalides.' },
        { status: 400 }
      );
    }

    const product = addProductServer(String(shopId), data);
    return NextResponse.json({ ok: true, product }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Erreur lors de la création du produit.' },
      { status: 500 }
    );
  }
}
