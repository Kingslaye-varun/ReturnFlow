import { NextRequest, NextResponse } from 'next/server';
import { bookReversePickup, advancePickupStatus } from '@/lib/agents/logistics';
import { db } from '@/lib/db';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const returnRequestId = params.id;
    const body = await req.json().catch(() => ({}));

    if (body.advanceStage) {
      const updated = await advancePickupStatus(returnRequestId, body.advanceStage);
      return NextResponse.json({ success: true, returnRequest: updated });
    }

    const booking = await bookReversePickup(returnRequestId, {
      courierPreference: body.courierPreference,
      pickupAddress: body.pickupAddress,
    });

    const updated = await db.returnRequests.get(returnRequestId);

    return NextResponse.json({
      success: true,
      booking,
      returnRequest: updated,
    });
  } catch (error: any) {
    console.error('[Pickup API Error]:', error);
    return NextResponse.json({ error: error.message || 'Pickup booking failed' }, { status: 500 });
  }
}
