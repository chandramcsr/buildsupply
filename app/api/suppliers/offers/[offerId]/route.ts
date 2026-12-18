import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ offerId: string }> };

async function forward(request: NextRequest, context: Context, method: 'PUT' | 'PATCH') {
  const api = process.env.BUILDSUPPLY_API_URL;
  const token = (await cookies()).get('bs_access_token')?.value;
  if (!api) return NextResponse.json({ error: 'Supplier API is not configured.' }, { status: 503 });
  if (!token) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });

  try {
    const { offerId } = await context.params;
    const response = await fetch(`${api.replace(/\/$/, '')}/api/v1/suppliers/offers/${encodeURIComponent(offerId)}${method === 'PATCH' ? '/status' : ''}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(await request.json()),
      cache: 'no-store'
    });
    return NextResponse.json(await response.json().catch(() => ({})), { status: response.status, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Supplier offer could not be updated.' }, { status: 503 });
  }
}

export async function PUT(request: NextRequest, context: Context) {
  return forward(request, context, 'PUT');
}

export async function PATCH(request: NextRequest, context: Context) {
  return forward(request, context, 'PATCH');
}
