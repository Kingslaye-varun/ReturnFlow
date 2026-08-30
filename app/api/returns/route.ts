import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { processIntake } from '@/lib/agents/intake';
import { evaluateEligibility } from '@/lib/agents/eligibility';

export async function GET(req: NextRequest) {
  const sellerId = req.nextUrl.searchParams.get('seller_id') || undefined;
  const list = await db.returnRequests.list(sellerId);
  return NextResponse.json({ returnRequests: list });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // 1. Ingest request via Intake Agent
    const returnRequest = await processIntake({
      seller_id: body.seller_id || 'seller_bombay_threads',
      order_id: body.order_id,
      customer_name: body.customer_name,
      customer_phone: body.customer_phone,
      customer_email: body.customer_email,
      items: body.items,
      reason: body.reason,
      condition: body.condition || 'tags_attached',
      photos: body.photos || [],
      order_delivered_at: body.order_delivered_at,
      source: 'portal',
    });

    // 2. Evaluate eligibility automatically
    const eligibilityResult = await evaluateEligibility(returnRequest);

    // Refresh current record
    const finalRecord = await db.returnRequests.get(returnRequest.id);

    return NextResponse.json({
      success: true,
      returnRequest: finalRecord,
      eligibility: eligibilityResult,
    });
  } catch (error: any) {
    console.error('[Create Return Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to create return' }, { status: 500 });
  }
}
