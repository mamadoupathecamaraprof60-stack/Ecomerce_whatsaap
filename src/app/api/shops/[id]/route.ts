import { NextRequest, NextResponse } from 'next/server';
import { updateShopServer } from '@/lib/serverStore';

export async function PATCH(
  req: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const { id } = context.params;
    const updates = await req.json();
    const updated = updateShopServer(id, updates);

    if (!updated) {
      return NextResponse.json(
        { ok: false, error: 'Boutique introuvable.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, shop: updated });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Impossible de mettre à jour la boutique.' },
      { status: 500 }
    );
  }
}
