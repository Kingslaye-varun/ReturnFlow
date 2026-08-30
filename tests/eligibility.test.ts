import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/lib/db';
import { processIntake } from '@/lib/agents/intake';
import { evaluateEligibility } from '@/lib/agents/eligibility';

describe('Agent 2: Eligibility Agent & Policy Reasoning Layer', () => {
  beforeEach(() => {
    db.resetStore();
  });

  it('Edge Case 1: Standard return within 7-day window with tags attached -> Auto-Approved', async () => {
    const req = await processIntake({
      seller_id: 'seller_bombay_threads',
      order_id: 'ORD-VALID-01',
      customer_name: 'Aditya Verma',
      customer_phone: '+919988776655',
      items: [{
        sku: 'BT-TEE-01',
        name: 'Basic Crewneck Tee',
        quantity: 1,
        price: 999,
        category: 'apparel',
      }],
      reason: 'Color looks different in person',
      condition: 'tags_attached',
      order_delivered_at: new Date(Date.now() - 2 * 86400000).toISOString(), // 2 days ago (<= 7)
    });

    const result = await evaluateEligibility(req);
    expect(result.decision).toBe('approved');
    expect(result.requires_human_review).toBe(false);
    expect(result.confidence).toBeGreaterThan(0.9);

    const updated = await db.returnRequests.get(req.id);
    expect(updated?.status).toBe('approved');
  });

  it('Edge Case 2: Return requested outside 7-day window (e.g. 15 days) -> Auto-Rejected with reason', async () => {
    const req = await processIntake({
      seller_id: 'seller_bombay_threads',
      order_id: 'ORD-LATE-02',
      customer_name: 'Sneha Kapoor',
      customer_phone: '+919988776644',
      items: [{
        sku: 'BT-JEANS-01',
        name: 'Straight Fit Raw Denim',
        quantity: 1,
        price: 2999,
        category: 'apparel',
      }],
      reason: 'Did not like fit',
      condition: 'tags_attached',
      order_delivered_at: new Date(Date.now() - 15 * 86400000).toISOString(), // 15 days ago (> 7)
    });

    const result = await evaluateEligibility(req);
    expect(result.decision).toBe('rejected');
    expect(result.rule_triggered).toBe('return_window_expired');
    expect(result.reason).toContain('Return window expired');

    const updated = await db.returnRequests.get(req.id);
    expect(updated?.status).toBe('rejected');
  });

  it('Edge Case 3: Non-returnable hygiene category (innerwear/swimwear) -> Auto-Rejected', async () => {
    const req = await processIntake({
      seller_id: 'seller_bombay_threads',
      order_id: 'ORD-HYGIENE-03',
      customer_name: 'Vikram Seth',
      customer_phone: '+919988776633',
      items: [{
        sku: 'BT-BOXER-01',
        name: 'Modal Trunks 2-Pack',
        quantity: 1,
        price: 1199,
        category: 'innerwear',
      }],
      reason: 'Fit was snug',
      condition: 'unopened',
      order_delivered_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    });

    const result = await evaluateEligibility(req);
    expect(result.decision).toBe('rejected');
    expect(result.rule_triggered).toBe('category_exclusion');
    expect(result.reason).toContain('innerwear');

    const updated = await db.returnRequests.get(req.id);
    expect(updated?.status).toBe('rejected');
  });

  it('Edge Case 4: Final Sale item -> Auto-Rejected', async () => {
    const req = await processIntake({
      seller_id: 'seller_bombay_threads',
      order_id: 'ORD-SALE-04',
      customer_name: 'Kavita Rao',
      customer_phone: '+919988776622',
      items: [{
        sku: 'BT-CLR-01',
        name: 'Clearance Printed Shirt',
        quantity: 1,
        price: 799,
        category: 'apparel',
        is_final_sale: true,
      }],
      reason: 'Want another color',
      condition: 'tags_attached',
      order_delivered_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    });

    const result = await evaluateEligibility(req);
    expect(result.decision).toBe('rejected');
    expect(result.rule_triggered).toBe('category_exclusion');
  });

  it('Edge Case 5: Damaged item claimed without photo proof -> Flagged to Escalation Queue', async () => {
    const req = await processIntake({
      seller_id: 'seller_bombay_threads',
      order_id: 'ORD-DMG-05',
      customer_name: 'Manish Pandey',
      customer_phone: '+919988776611',
      items: [{
        sku: 'BT-SHIRT-01',
        name: 'Linen Button Down',
        quantity: 1,
        price: 1899,
        category: 'apparel',
      }],
      reason: 'Tear in left sleeve upon arrival',
      condition: 'defective',
      photos: [], // NO PHOTOS PROVIDED
      order_delivered_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    });

    const result = await evaluateEligibility(req);
    expect(result.decision).toBe('needs_review');
    expect(result.requires_human_review).toBe(true);
    expect(result.rule_triggered).toBe('missing_damage_photo');

    // Verify escalation record was created
    const escalations = await db.escalations.list('seller_bombay_threads');
    const matchingEsc = escalations.find((e) => e.return_request_id === req.id);
    expect(matchingEsc).toBeDefined();
    expect(matchingEsc?.status).toBe('pending');
  });

  it('Edge Case 6: Frequent return customer (fraud/abuse limit exceeded) -> Flagged to Escalation Queue', async () => {
    const req = await processIntake({
      seller_id: 'seller_bombay_threads',
      order_id: 'ORD-REPEAT-06',
      customer_name: 'Frequent Returner',
      customer_phone: '+919988776600',
      items: [{
        sku: 'BT-TSHIRT-01',
        name: 'Standard Tee',
        quantity: 1,
        price: 899,
        category: 'apparel',
      }],
      reason: 'Wrong size again',
      condition: 'tags_attached',
      customer_return_history_count: 4, // Exceeds max 3
      order_delivered_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    });

    const result = await evaluateEligibility(req);
    expect(result.decision).toBe('needs_review');
    expect(result.requires_human_review).toBe(true);
    expect(result.rule_triggered).toBe('frequent_return_customer');
  });

  it('Edge Case 7: Matching learned precedent in seller moat (transit delay dispute) -> Routes to review with edge-case tag', async () => {
    const req = await processIntake({
      seller_id: 'seller_bombay_threads',
      order_id: 'ORD-TRANSIT-07',
      customer_name: 'Pooja Hegde',
      customer_phone: '+919988776699',
      items: [{
        sku: 'BT-COAT-01',
        name: 'Wool Overcoat',
        quantity: 1,
        price: 4999,
        category: 'outerwear',
      }],
      reason: 'There was a major transit delay and courier NDR issue before delivery',
      condition: 'tags_attached',
      order_delivered_at: new Date(Date.now() - 10 * 86400000).toISOString(), // 10 days (over 7, but citing transit delay)
    });

    const result = await evaluateEligibility(req);
    expect(result.decision).toBe('needs_review');
    expect(result.edge_case_matched).toBe(true);
  });
});
