import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/lib/db';
import { processIntake } from '@/lib/agents/intake';
import { evaluateEligibility } from '@/lib/agents/eligibility';
import { resolveEscalation } from '@/lib/agents/escalation';

describe('Agent 5: Escalation Agent & Moat Edge Case Extraction', () => {
  beforeEach(() => {
    db.resetStore();
  });

  it('Resolves escalation with merchant override approval and extracts edge-case to moat', async () => {
    // 1. Create return request with damage claim but no photo (triggers escalation)
    const req = await processIntake({
      seller_id: 'seller_bombay_threads',
      order_id: 'ORD-ESC-01',
      customer_name: 'Varun Grover',
      customer_phone: '+919876500000',
      items: [{ sku: 'SKU-5', name: 'Premium Blazer', quantity: 1, price: 5499 }],
      reason: 'Defective stitch on lapel',
      condition: 'defective',
      photos: [],
    });

    const evalResult = await evaluateEligibility(req);
    expect(evalResult.decision).toBe('needs_review');

    const escalations = await db.escalations.list('seller_bombay_threads');
    const esc = escalations.find((e) => e.return_request_id === req.id);
    expect(esc).toBeDefined();

    // 2. Human merchant reviews and overrides to approved
    const resolution = await resolveEscalation({
      escalationId: esc!.id,
      decision: 'approved',
      resolutionNotes: 'Approved since customer is high LTV regular buyer. Courtesy replacement authorized.',
      merchantName: 'Lead Operations Merchant',
      saveAsEdgeCaseRule: true,
      learnedRuleTitle: 'High LTV Minor Stitch Defect Courtesy',
      learnedRuleDescription: 'Customer has >₹20k annual spend with minor lapel defect without photo.',
    });

    expect(resolution.escalation.status).toBe('resolved');
    expect(resolution.escalation.override_decision).toBe('approved');
    expect(resolution.returnRequest?.status).toBe('approved');

    // 3. Verify Moat Edge-Case was created and indexed
    expect(resolution.edgeCaseCreated).toBeDefined();
    expect(resolution.edgeCaseCreated?.case_title).toBe('High LTV Minor Stitch Defect Courtesy');

    const edgeCases = await db.edgeCases.list('seller_bombay_threads');
    const matchingMoat = edgeCases.find((e) => e.case_title === 'High LTV Minor Stitch Defect Courtesy');
    expect(matchingMoat).toBeDefined();

    // 4. Verify Audit Trail entry
    const logs = await db.auditLog.list(req.id);
    const learnedLog = logs.find((l) => l.action === 'EDGE_CASE_MOAT_LEARNED');
    expect(learnedLog).toBeDefined();
  });
});
