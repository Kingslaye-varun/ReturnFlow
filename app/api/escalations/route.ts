import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { resolveEscalation } from '@/lib/agents/escalation';

export async function GET(req: NextRequest) {
  const sellerId = req.nextUrl.searchParams.get('seller_id') || undefined;
  const list = await db.escalations.list(sellerId);
  return NextResponse.json({ escalations: list });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      escalationId,
      decision,
      resolutionNotes,
      merchantName,
      saveAsEdgeCaseRule,
      learnedRuleTitle,
      learnedRuleDescription,
    } = body;

    if (!escalationId || !decision || !resolutionNotes) {
      return NextResponse.json({ error: 'Missing required resolution fields' }, { status: 400 });
    }

    const result = await resolveEscalation({
      escalationId,
      decision,
      resolutionNotes,
      merchantName: merchantName || 'Merchant Admin',
      saveAsEdgeCaseRule: saveAsEdgeCaseRule !== false,
      learnedRuleTitle,
      learnedRuleDescription,
    });

    return NextResponse.json({
      success: true,
      message: `Escalation ${decision} successfully.`,
      escalation: result.escalation,
      returnRequest: result.returnRequest,
      edgeCase: result.edgeCaseCreated,
    });
  } catch (error: any) {
    console.error('[Resolve Escalation Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to resolve escalation' }, { status: 500 });
  }
}
