import { NextRequest, NextResponse } from 'next/server';
import { parseWooCommerceWebhookOrder, processIntake } from '@/lib/agents/intake';
import { evaluateEligibility } from '@/lib/agents/eligibility';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sellerId = req.nextUrl.searchParams.get('seller_id') || 'seller_bombay_threads';

    // Step 1: Intake Agent converts WooCommerce payload
    const intakePayload = parseWooCommerceWebhookOrder(body, sellerId);
    const returnRequest = await processIntake(intakePayload);

    // Step 2: Eligibility Agent runs automated policy reasoning
    const eligibilityResult = await evaluateEligibility(returnRequest);

    return NextResponse.json({
      success: true,
      message: 'WooCommerce webhook ingested and evaluated successfully.',
      returnRequest: {
        id: returnRequest.id,
        order_id: returnRequest.order_id,
        status: returnRequest.status,
      },
      eligibility: eligibilityResult,
    });
  } catch (error: any) {
    console.error('[WooCommerce Webhook Error]:', error);
    return NextResponse.json({ error: error.message || 'Webhook processing failed' }, { status: 500 });
  }
}
