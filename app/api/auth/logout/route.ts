import { NextResponse } from 'next/server'; import { cookies } from 'next/headers';
export async function POST(){const jar=await cookies();jar.delete('bs_access_token');return NextResponse.json({success:true});}
