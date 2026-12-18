import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function auth() {
  const api = process.env.BUILDSUPPLY_API_URL;
  const token = (await cookies()).get('bs_access_token')?.value;
  if (!api) return { error: NextResponse.json({ error: 'Supplier API is not configured.' }, { status: 503 }) };
  if (!token) return { error: NextResponse.json({ error: 'Please sign in.' }, { status: 401 }) };
  return { api: api.replace(/\/$/, ''), token };
}

export async function GET() {
  const session = await auth();
  if ('error' in session) return session.error;
  try {
    const response = await fetch(`${session.api}/api/v1/suppliers/offers`, { headers: { Authorization: `Bearer ${session.token}` }, cache: 'no-store' });
    return NextResponse.json(await response.json().catch(() => ({})), { status: response.status, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Supplier offers are temporarily unavailable.' }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if ('error' in session) return session.error;
  try {
    const response = await fetch(`${session.api}/api/v1/suppliers/offers`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.token}` }, body: JSON.stringify(await request.json()), cache: 'no-store' });
    return NextResponse.json(await response.json().catch(() => ({})), { status: response.status });
  } catch {
    return NextResponse.json({ error: 'Supplier offers are temporarily unavailable.' }, { status: 503 });
  }
}
