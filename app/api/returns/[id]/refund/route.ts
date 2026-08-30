import { NextRequest, NextResponse } from 'next/server';
import { processRefund } from '@/lib/agents/refund';
import { db } from '@/lib/db';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const returnRequestId = params.id;
    const body = await req.json().catch(() => ({}));

    const result = await processRefund({
      returnRequestId,
      confirmedByHuman: Boolean(body.confirmedByHuman),
      overrideAmount: body.overrideAmount,
      deductShippingFee: body.deductShippingFee,
      shippingFeeAmount: body.shippingFeeAmount,
      merchantNotes: body.merchantNotes,
    });

    const updated = await db.returnRequests.get(returnRequestId);

    return NextResponse.json({
      success: result.success,
      refundResult: result,
      returnRequest: updated,
    });
  } catch (error: any) {
    console.error('[Refund API Error]:', error);
    return NextResponse.json({ error: error.message || 'Refund processing failed' }, { status: 500 });
  }
}
