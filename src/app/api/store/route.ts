import { NextResponse } from 'next/server';
import { getServerStore } from '@/lib/serverStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const store = getServerStore();
  return NextResponse.json({
    shops: store.shops,
    products: store.products,
  });
}
