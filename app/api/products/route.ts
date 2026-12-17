import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const api = process.env.BUILDSUPPLY_API_URL;
  if (!api) return NextResponse.json({ error: 'Product API is not configured.' }, { status: 503 });
  try {
    const response = await fetch(`${api.replace(/\/$/, '')}/api/v1/products`, { next: { revalidate: 60 } });
    if (!response.ok) throw new Error(`Backend returned ${response.status}`);
    const products = await response.json();
    return NextResponse.json({ products }, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } });
  } catch (error) {
    console.error('Product API request failed:', error);
    return NextResponse.json({ error: 'Product catalog is temporarily unavailable.' }, { status: 503 });
  }
}
