import { db } from '@/lib/db';
import { ReturnRequest, Seller, EligibilityResult, PolicyEdgeCase } from '@/types';
import { logAgentAction } from '@/lib/services/audit';

export async function evaluateEligibility(
  returnRequest: ReturnRequest,
  customSeller?: Seller
): Promise<EligibilityResult> {
  const seller = customSeller || (await db.sellers.get(returnRequest.seller_id));
  
  const rules = seller?.policy_rules || {
    return_window_days: 7,
    allowed_conditions: ['unopened', 'tags_attached', 'defective'],
    non_returnable_categories: ['innerwear', 'swimwear', 'customized', 'final_sale'],
    require_photo_for_damage: true,
    customer_pays_shipping_if_preference: true,
    auto_refund_on_delivery: false,
    max_returns_per_month: 3,
  };

  // 1. Check learned edge case bank for this seller (The Moat Layer)
  const edgeCases = await db.edgeCases.list(returnRequest.seller_id);
  const reasonLower = returnRequest.reason.toLowerCase();
  const matchedEdgeCase = edgeCases.find((ec: PolicyEdgeCase) => {
    const title = ec.case_title.toLowerCase();
    const desc = ec.scenario_description.toLowerCase();
    const rule = ec.learned_rule.toLowerCase();
    return (
      (title.includes('transit') && (reasonLower.includes('transit') || reasonLower.includes('delay') || reasonLower.includes('courier'))) ||
      (desc.includes('polybag') && reasonLower.includes('polybag')) ||
      (desc.includes('packaging') && reasonLower.includes('packaging')) ||
      (rule.includes('delay') && reasonLower.includes('delay'))
    );
  });

  // 2. Calculate days since delivery
  const deliveredAt = returnRequest.order_delivered_at
    ? new Date(returnRequest.order_delivered_at)
    : new Date(returnRequest.created_at);
  const now = new Date();
  const diffDays = Math.max(0, Math.floor((now.getTime() - deliveredAt.getTime()) / (1000 * 60 * 60 * 24)));

  // 3. Category exclusion check
  const nonReturnableItem = returnRequest.items.find((item) => {
    if (item.is_final_sale) return true;
    if (!item.category) return false;
    const cat = item.category.toLowerCase();
    return rules.non_returnable_categories.some((nrc) => cat.includes(nrc.toLowerCase()));
  });

  if (nonReturnableItem) {
    const reason = `Non-returnable item: Category "${nonReturnableItem.category || 'final sale'}" for item "${nonReturnableItem.name}" is excluded under store return policy.`;
    await recordEvaluation(returnRequest, 'rejected', reason, 1.0, 'category_exclusion');
    return {
      decision: 'rejected',
      reason,
      confidence: 1.0,
      rule_triggered: 'category_exclusion',
      requires_human_review: false,
    };
  }

  // 4. Return window check
  if (diffDays > rules.return_window_days) {
    // If there's an edge case about transit delays or unboxing proof, route to review
    if (matchedEdgeCase || reasonLower.includes('late') || reasonLower.includes('delay') || reasonLower.includes('transit')) {
      const reason = `Return requested ${diffDays} days after delivery (Policy: ${rules.return_window_days} days). Customer cited delay/edge condition: "${matchedEdgeCase?.case_title || 'Delivery dispute'}". Flagged for human review.`;
      await recordEvaluation(returnRequest, 'needs_review', reason, 0.7, 'window_expired_with_dispute', true);
      return {
        decision: 'needs_review',
        reason,
        confidence: 0.7,
        rule_triggered: 'window_expired_with_dispute',
        requires_human_review: true,
        edge_case_matched: true,
      };
    }

    const reason = `Return window expired: Request initiated ${diffDays} days after delivery. Store policy strictly allows returns up to ${rules.return_window_days} days.`;
    await recordEvaluation(returnRequest, 'rejected', reason, 0.99, 'return_window_expired');
    return {
      decision: 'rejected',
      reason,
      confidence: 0.99,
      rule_triggered: 'return_window_expired',
      requires_human_review: false,
    };
  }

  // 5. Condition & Photo requirement for Defective / Damaged items
  const isDefectiveClaim =
    returnRequest.condition === 'defective' ||
    returnRequest.reason.toLowerCase().includes('damage') ||
    returnRequest.reason.toLowerCase().includes('broken') ||
    returnRequest.reason.toLowerCase().includes('defective') ||
    returnRequest.reason.toLowerCase().includes('torn');

  if (isDefectiveClaim && rules.require_photo_for_damage && (!returnRequest.photos || returnRequest.photos.length === 0)) {
    const reason = `Damaged/Defective claim without required photo proof. Store policy requires photographic verification for defective goods. Routing to Escalation Queue.`;
    await recordEvaluation(returnRequest, 'needs_review', reason, 0.65, 'missing_damage_photo', true);
    return {
      decision: 'needs_review',
      reason,
      confidence: 0.65,
      rule_triggered: 'missing_damage_photo',
      requires_human_review: true,
    };
  }

  // 6. High Return Frequency / Abuse Check
  const returnCount = returnRequest.customer_return_history_count || 0;
  const maxAllowed = rules.max_returns_per_month || 3;
  if (returnCount >= maxAllowed) {
    const reason = `Frequent return customer: Customer has initiated ${returnCount} returns in the last 30 days (Threshold: ${maxAllowed}). Flagged for human merchant sign-off.`;
    await recordEvaluation(returnRequest, 'needs_review', reason, 0.75, 'frequent_return_customer', true);
    return {
      decision: 'needs_review',
      reason,
      confidence: 0.75,
      rule_triggered: 'frequent_return_customer',
      requires_human_review: true,
    };
  }

  // 7. Standard Approved
  const conditionDetail = returnRequest.condition === 'unopened' ? 'unopened packaging' : 'original tags intact';
  const reason = `Return approved: Request submitted on day ${diffDays} (within ${rules.return_window_days}-day window), item condition marked as ${conditionDetail}, eligible category.`;
  
  await recordEvaluation(returnRequest, 'approved', reason, 0.98, 'policy_standard_approval');
  return {
    decision: 'approved',
    reason,
    confidence: 0.98,
    rule_triggered: 'policy_standard_approval',
    requires_human_review: false,
  };
}

async function recordEvaluation(
  request: ReturnRequest,
  decision: 'approved' | 'rejected' | 'needs_review',
  reason: string,
  confidence: number,
  ruleTriggered: string,
  needsEscalation = false
) {
  // Update return request status in DB
  const newStatus = decision === 'needs_review' ? 'needs_review' : decision;
  await db.returnRequests.updateStatus(request.id, newStatus, {
    eligibility_reason: reason,
    confidence_score: confidence,
  });

  // Log in Audit Trail
  await logAgentAction({
    returnRequestId: request.id,
    sellerId: request.seller_id,
    agentName: 'Eligibility Agent',
    action: `EVALUATE_${decision.toUpperCase()}`,
    inputSummary: `Evaluated Order ${request.order_id} against seller policy rules. Reason: "${request.reason}". Condition: "${request.condition}".`,
    outputSummary: `DECISION: [${decision.toUpperCase()}] Confidence: ${(confidence * 100).toFixed(0)}%. ${reason}`,
    metadata: {
      decision,
      confidence,
      ruleTriggered,
      needsEscalation,
    },
  });

  // If needs review, create escalation entry automatically
  if (needsEscalation || decision === 'needs_review') {
    const escalationId = `esc_${request.id.replace('ret_', '')}`;
    await db.escalations.save({
      id: escalationId,
      return_request_id: request.id,
      seller_id: request.seller_id,
      reason,
      status: 'pending',
      assigned_to: 'Merchant Admin',
      created_at: new Date().toISOString(),
    });

    await logAgentAction({
      returnRequestId: request.id,
      sellerId: request.seller_id,
      agentName: 'Escalation Agent',
      action: 'ROUTED_TO_ESCALATION_QUEUE',
      inputSummary: `Eligibility agent flagged request ${request.id} for human review.`,
      outputSummary: `Escalation ticket ${escalationId} created in merchant dashboard.`,
      metadata: { escalationId, ruleTriggered },
    });
  }
}
