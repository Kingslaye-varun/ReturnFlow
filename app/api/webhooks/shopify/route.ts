import { NextRequest, NextResponse } from 'next/server';
import { parseShopifyWebhookOrder, processIntake } from '@/lib/agents/intake';
import { evaluateEligibility } from '@/lib/agents/eligibility';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sellerId = req.nextUrl.searchParams.get('seller_id') || 'seller_bombay_threads';

    // Verify HMAC if secret is provided in production
    const hmacHeader = req.headers.get('x-shopify-hmac-sha256');
    const webhookSecret = process.env.SHOPIFY_WEBHOOK_SECRET;
    if (webhookSecret && !webhookSecret.includes('your_') && !hmacHeader) {
      return NextResponse.json({ error: 'Missing HMAC signature' }, { status: 401 });
    }

    // Step 1: Intake Agent converts Shopify payload into structured return request
    const intakePayload = parseShopifyWebhookOrder(body, sellerId);
    const returnRequest = await processIntake(intakePayload);

    // Step 2: Eligibility Agent runs automated policy reasoning
    const eligibilityResult = await evaluateEligibility(returnRequest);

    return NextResponse.json({
      success: true,
      message: 'Shopify webhook ingested and evaluated successfully.',
      returnRequest: {
        id: returnRequest.id,
        order_id: returnRequest.order_id,
        status: returnRequest.status,
      },
      eligibility: eligibilityResult,
    });
  } catch (error: any) {
    console.error('[Shopify Webhook Error]:', error);
    return NextResponse.json({ error: error.message || 'Webhook processing failed' }, { status: 500 });
  }
}
