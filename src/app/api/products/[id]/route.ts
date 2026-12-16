import { NextRequest, NextResponse } from 'next/server';
import {
  deleteProductServer,
  getServerStore,
  updateProductServer,
} from '@/lib/serverStore';

export async function PATCH(
  req: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const { id } = context.params;
    const body = await req.json();

    if (body?.toggleStock) {
      const existing = getServerStore().products.find((p) => p.id === id);
      if (!existing) {
        return NextResponse.json({ ok: false }, { status: 404 });
      }
      const updated = updateProductServer(id, { inStock: !existing.inStock });
      return NextResponse.json({ ok: true, product: updated });
    }

    const updated = updateProductServer(id, body);
    if (!updated) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }

    return NextResponse.json({ ok: true, product: updated });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Erreur lors de la mise à jour du produit.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const { id } = context.params;
    const deleted = deleteProductServer(id);
    if (!deleted) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Erreur lors de la suppression du produit.' },
      { status: 500 }
    );
  }
}
