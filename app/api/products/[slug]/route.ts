import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_request: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (!slug || slug.length > 220) return NextResponse.json({ error: 'Invalid product identifier.' }, { status: 400 });
  const api = process.env.BUILDSUPPLY_API_URL;
  if (!api) return NextResponse.json({ error: 'Product API is not configured.' }, { status: 503 });
  try {
    const response = await fetch(`${api.replace(/\/$/, '')}/api/v1/products/${encodeURIComponent(slug)}`, { cache: 'no-store' });
    const product = await response.json().catch(() => ({}));
    return NextResponse.json(product, { status: response.status, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Product details are temporarily unavailable.' }, { status: 503 });
  }
}
