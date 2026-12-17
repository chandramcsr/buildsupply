import { NextRequest, NextResponse } from 'next/server';
export const runtime = 'nodejs';
function clean(value: unknown, max: number): string { return typeof value === 'string' ? value.trim().slice(0, max) : ''; }
export async function POST(request: NextRequest) {
  const api = process.env.BUILDSUPPLY_API_URL;
  if (!api) return NextResponse.json({ error: 'Contact service is not configured.' }, { status: 503 });
  try {
    const body = await request.json();
    const payload = { name: clean(body.name,160), email: clean(body.email,320).toLowerCase(), phone: clean(body.phone,20), subject: clean(body.subject,180), message: clean(body.message,5000) };
    if (!payload.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email) || payload.message.length < 10) return NextResponse.json({ error: 'Enter a valid name, email and message (at least 10 characters).' }, { status: 400 });
    const response = await fetch(`${api.replace(/\/$/, '')}/api/v1/contact`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload), cache:'no-store' });
    const result = await response.json().catch(()=>({}));
    return NextResponse.json(result, { status: response.status });
  } catch (error) { console.error('Contact submission failed:', error); return NextResponse.json({ error:'We could not save your inquiry. Please try again later.' }, { status:503 }); }
}
