import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  if (id) {
    const seller = await db.sellers.get(id);
    return NextResponse.json({ seller });
  }
  const sellers = await db.sellers.list();
  return NextResponse.json({ sellers });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const saved = await db.sellers.save(body);
    return NextResponse.json({ success: true, seller: saved });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update seller' }, { status: 500 });
  }
}
