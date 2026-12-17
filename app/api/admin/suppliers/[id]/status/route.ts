import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export const runtime = 'nodejs';

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Invalid supplier ID.' }, { status: 400 });
  const api = process.env.BUILDSUPPLY_API_URL;
  const token = (await cookies()).get('bs_access_token')?.value;
  if (!api) return NextResponse.json({ error: 'Admin API is not configured.' }, { status: 503 });
  if (!token) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  try {
    const response = await fetch(`${api.replace(/\/$/, '')}/api/v1/admin/suppliers/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(await request.json()), cache: 'no-store' });
    return NextResponse.json(await response.json().catch(() => ({})), { status: response.status });
  } catch {
    return NextResponse.json({ error: 'Admin service is temporarily unavailable.' }, { status: 503 });
  }
}
