import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const sellerId = req.nextUrl.searchParams.get('seller_id') || undefined;
  const list = await db.edgeCases.list(sellerId);
  return NextResponse.json({ edgeCases: list });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const newCase = await db.edgeCases.save({
      seller_id: body.seller_id || 'seller_bombay_threads',
      case_title: body.case_title,
      scenario_description: body.scenario_description,
      resolution: body.resolution,
      learned_rule: body.learned_rule,
    });
    return NextResponse.json({ success: true, edgeCase: newCase });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to save edge case' }, { status: 500 });
  }
}
