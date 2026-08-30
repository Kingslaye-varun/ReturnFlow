import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { parseShopifyWebhookOrder, processIntake } from '@/lib/agents/intake';
import { evaluateEligibility } from '@/lib/agents/eligibility';

function verifyShopifyHmac(rawBody: string, hmacHeader: string | null, secret: string): boolean {
  if (!hmacHeader) return false;

  const computedHmac = crypto
    .createHmac('sha256', secret)
    .update(rawBody, 'utf8')
    .digest('base64');

  // timingSafeEqual requires equal-length buffers, so bail out early if lengths differ
  const a = Buffer.from(computedHmac);
  const b = Buffer.from(hmacHeader);
  if (a.length !== b.length) return false;

  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  try {
    // Read the RAW body first — parsing to JSON before verifying can change
    // whitespace/formatting and break the signature comparison.
    const rawBody = await req.text();

    const hmacHeader = req.headers.get('x-shopify-hmac-sha256');
    const webhookSecret = process.env.SHOPIFY_WEBHOOK_SECRET;
    const sellerId = req.nextUrl.searchParams.get('seller_id') || 'seller_bombay_threads';

    if (!webhookSecret || webhookSecret.includes('your_')) {
      // No real secret configured yet (e.g. local dev before you've set one).
      // Fine to allow through in dev, but this must never ship to production.
      console.warn('[Shopify Webhook] No webhook secret configured — skipping verification. DEV ONLY.');
    } else if (!verifyShopifyHmac(rawBody, hmacHeader, webhookSecret)) {
      return NextResponse.json({ error: 'Invalid HMAC signature' }, { status: 401 });
    }

    const body = JSON.parse(rawBody);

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