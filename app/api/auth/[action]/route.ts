import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
export const runtime = 'nodejs';
export async function POST(request: NextRequest, context: { params: Promise<{action:string}> }) {
  const {action}=await context.params;
  if(action!=='login' && action!=='register') return NextResponse.json({error:'Unsupported action'},{status:404});
  const api=process.env.BUILDSUPPLY_API_URL;
  if(!api) return NextResponse.json({error:'Authentication service is not configured.'},{status:503});
  try {
    const body=await request.json();
    const response=await fetch(`${api.replace(/\/$/,'')}/api/v1/auth/${action}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'});
    const data=await response.json().catch(()=>({}));
    if(!response.ok) return NextResponse.json({error:data.detail??data.message??data.error??'Authentication failed.'},{status:response.status});
    const jar=await cookies();
    jar.set('bs_access_token',data.accessToken,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:12*60*60});
    return NextResponse.json({email:data.email,fullName:data.fullName,role:data.role});
  } catch { return NextResponse.json({error:'Authentication service is temporarily unavailable.'},{status:503}); }
}
