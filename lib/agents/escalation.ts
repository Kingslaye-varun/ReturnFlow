import { db } from '@/lib/db';
import { Escalation, ReturnRequest, PolicyEdgeCase } from '@/types';
import { logAgentAction } from '@/lib/services/audit';
import { sendWhatsAppStatusNotification } from '@/lib/services/whatsapp';

export interface ResolveEscalationParams {
  escalationId: string;
  decision: 'approved' | 'rejected' | 'more_info_needed';
  resolutionNotes: string;
  merchantName: string;
  saveAsEdgeCaseRule?: boolean;
  learnedRuleTitle?: string;
  learnedRuleDescription?: string;
}

export async function resolveEscalation({
  escalationId,
  decision,
  resolutionNotes,
  merchantName,
  saveAsEdgeCaseRule = true,
  learnedRuleTitle,
  learnedRuleDescription,
}: ResolveEscalationParams): Promise<{
  escalation: Escalation;
  returnRequest: ReturnRequest | null;
  edgeCaseCreated?: PolicyEdgeCase;
}> {
  const escalation = await db.escalations.get(escalationId);
  if (!escalation) {
    throw new Error(`Escalation ${escalationId} not found.`);
  }

  const returnRequest = await db.returnRequests.get(escalation.return_request_id);
  if (!returnRequest) {
    throw new Error(`Return request ${escalation.return_request_id} not found.`);
  }

  // 1. Update Escalation record
  const resolvedEscalation: Escalation = {
    ...escalation,
    status: 'resolved',
    assigned_to: merchantName,
    override_decision: decision,
    resolution_notes: resolutionNotes,
    resolved_at: new Date().toISOString(),
  };
  await db.escalations.save(resolvedEscalation);

  // 2. Update Return Request status based on decision
  let updatedRequest: ReturnRequest | null = null;
  if (decision === 'approved') {
    updatedRequest = await db.returnRequests.updateStatus(returnRequest.id, 'approved', {
      eligibility_reason: `[Merchant Override Approved by ${merchantName}]: ${resolutionNotes}`,
      confidence_score: 1.0,
    });
  } else if (decision === 'rejected') {
    updatedRequest = await db.returnRequests.updateStatus(returnRequest.id, 'rejected', {
      eligibility_reason: `[Merchant Override Rejected by ${merchantName}]: ${resolutionNotes}`,
      confidence_score: 1.0,
    });
  }

  // 3. Log to Audit Trail
  await logAgentAction({
    returnRequestId: returnRequest.id,
    sellerId: returnRequest.seller_id,
    agentName: 'Escalation Agent',
    action: `ESCALATION_RESOLVED_${decision.toUpperCase()}`,
    inputSummary: `Merchant "${merchantName}" reviewed escalation ${escalationId}. Reason was: "${escalation.reason}"`,
    outputSummary: `DECISION: ${decision.toUpperCase()}. Resolution notes: "${resolutionNotes}"`,
    metadata: {
      escalationId,
      merchantName,
      decision,
      notes: resolutionNotes,
    },
  });

  // 4. Save to Moat / Policy Edge Cases Bank
  let edgeCaseCreated: PolicyEdgeCase | undefined;
  if (saveAsEdgeCaseRule && (learnedRuleTitle || resolutionNotes)) {
    edgeCaseCreated = await db.edgeCases.save({
      seller_id: returnRequest.seller_id,
      case_title: learnedRuleTitle || `Override on Order #${returnRequest.order_id}`,
      scenario_description: learnedRuleDescription || escalation.reason,
      resolution: decision === 'approved' ? 'Approved by Merchant' : 'Rejected by Merchant',
      learned_rule: resolutionNotes,
      source_escalation_id: escalationId,
    });

    await logAgentAction({
      returnRequestId: returnRequest.id,
      sellerId: returnRequest.seller_id,
      agentName: 'Escalation Agent',
      action: 'EDGE_CASE_MOAT_LEARNED',
      inputSummary: `Learned new policy precedent: "${edgeCaseCreated.case_title}"`,
      outputSummary: `Rule indexed into seller's private intelligence moat: "${edgeCaseCreated.learned_rule}"`,
      metadata: { edgeCaseId: edgeCaseCreated.id },
    });
  }

  // 5. Notify customer if needed
  if (decision === 'approved') {
    await sendWhatsAppStatusNotification({
      phone: returnRequest.customer_phone,
      customerName: returnRequest.customer_name,
      orderId: returnRequest.order_id,
      returnRequestId: returnRequest.id,
      sellerId: returnRequest.seller_id,
      type: 'APPROVED',
      customDetails: { reason: resolutionNotes },
    });
  } else if (decision === 'rejected') {
    await sendWhatsAppStatusNotification({
      phone: returnRequest.customer_phone,
      customerName: returnRequest.customer_name,
      orderId: returnRequest.order_id,
      returnRequestId: returnRequest.id,
      sellerId: returnRequest.seller_id,
      type: 'REJECTED',
      customDetails: { reason: resolutionNotes },
    });
  }

  return {
    escalation: resolvedEscalation,
    returnRequest: updatedRequest,
    edgeCaseCreated,
  };
}
