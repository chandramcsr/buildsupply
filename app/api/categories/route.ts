import { NextResponse } from 'next/server';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(){
 const api=process.env.BUILDSUPPLY_API_URL;
 if(!api)return NextResponse.json({error:'Catalog API is not configured.'},{status:503});
 try{const response=await fetch(`${api.replace(/\/$/,'')}/api/v1/categories`,{cache:'no-store'});return NextResponse.json(await response.json().catch(()=>({})),{status:response.status,headers:{'Cache-Control':'no-store'}});}
 catch{return NextResponse.json({error:'Categories are temporarily unavailable.'},{status:503});}
}
