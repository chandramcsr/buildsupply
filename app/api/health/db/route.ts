import { NextResponse } from 'next/server';
export const runtime = 'nodejs'; export const dynamic = 'force-dynamic';
export async function GET() {
  const api = process.env.BUILDSUPPLY_API_URL;
  if (!api) return NextResponse.json({status:'error',database:'unknown',message:'BUILDSUPPLY_API_URL is not configured.'},{status:503});
  try { const r=await fetch(`${api.replace(/\/$/,'')}/actuator/health`,{cache:'no-store'}); const data=await r.json(); return NextResponse.json({status:r.ok?'ok':'error',backend:data.status??'unknown',database:'Neon PostgreSQL'} ,{status:r.ok?200:503}); }
  catch { return NextResponse.json({status:'error',database:'unavailable'},{status:503}); }
}
