import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const api = process.env.BUILDSUPPLY_API_URL;
  const token = (await cookies()).get('bs_access_token')?.value;
  if (!api) return NextResponse.json({ error: 'Admin API is not configured.' }, { status: 503 });
  if (!token) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  try {
    const response = await fetch(`${api.replace(/\/$/, '')}/api/v1/admin/suppliers`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    return NextResponse.json(await response.json().catch(() => ({})), { status: response.status, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Admin service is temporarily unavailable.' }, { status: 503 });
  }
}
