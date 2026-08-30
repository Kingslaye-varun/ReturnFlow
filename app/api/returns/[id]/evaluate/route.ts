import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { evaluateEligibility } from '@/lib/agents/eligibility';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const returnRequestId = params.id;
    const request = await db.returnRequests.get(returnRequestId);
    if (!request) {
      return NextResponse.json({ error: 'Return request not found' }, { status: 404 });
    }

    const result = await evaluateEligibility(request);
    const updated = await db.returnRequests.get(returnRequestId);

    return NextResponse.json({
      success: true,
      eligibility: result,
      returnRequest: updated,
    });
  } catch (error: any) {
    console.error('[Eligibility Evaluation API Error]:', error);
    return NextResponse.json({ error: error.message || 'Evaluation failed' }, { status: 500 });
  }
}
