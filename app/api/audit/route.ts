import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const returnRequestId = req.nextUrl.searchParams.get('return_request_id') || undefined;
  const sellerId = req.nextUrl.searchParams.get('seller_id') || undefined;
  const list = await db.auditLog.list(returnRequestId, sellerId);
  return NextResponse.json({ auditLogs: list });
}
