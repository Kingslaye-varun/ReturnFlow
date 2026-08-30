import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/lib/db';
import { processIntake } from '@/lib/agents/intake';
import { processRefund } from '@/lib/agents/refund';

describe('Agent 4: Refund Agent (Razorpay & Safety Checkpoint)', () => {
  beforeEach(() => {
    db.resetStore();
  });

  it('Guardrail Test: Blocks auto-refund execution when confirmedByHuman is false', async () => {
    const req = await processIntake({
      seller_id: 'seller_bombay_threads',
      order_id: 'ORD-REF-01',
      customer_name: 'Test Customer',
      customer_phone: '+919988776655',
      items: [{ sku: 'SKU-1', name: 'Item', quantity: 1, price: 2000 }],
      reason: 'Standard return',
      condition: 'tags_attached',
    });

    const result = await processRefund({
      returnRequestId: req.id,
      confirmedByHuman: false, // Attempt auto-refund without human click
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain('Human confirmation is required');

    const updated = await db.returnRequests.get(req.id);
    expect(updated?.status).toBe('refund_pending_approval');
  });

  it('Processes Razorpay refund when human confirms with audit trail', async () => {
    const req = await processIntake({
      seller_id: 'seller_bombay_threads',
      order_id: 'ORD-REF-02',
      customer_name: 'Karan Mehra',
      customer_phone: '+919988776644',
      items: [{ sku: 'SKU-2', name: 'Item 2', quantity: 1, price: 1500 }],
      reason: 'Size issue',
      condition: 'tags_attached',
    });

    const result = await processRefund({
      returnRequestId: req.id,
      confirmedByHuman: true,
      merchantNotes: 'QC passed in warehouse',
    });

    expect(result.success).toBe(true);
    expect(result.status).toBe('processed');
    expect(result.refundTxnId).toMatch(/^rfnd_/);
    expect(result.amountRefunded).toBe(1500);

    const updated = await db.returnRequests.get(req.id);
    expect(updated?.status).toBe('refund_processed');
    expect(updated?.refund_txn_id).toBe(result.refundTxnId);
  });

  it('Correctly calculates and deducts reverse shipping fee when option is selected', async () => {
    const req = await processIntake({
      seller_id: 'seller_bombay_threads',
      order_id: 'ORD-REF-03',
      customer_name: 'Neha Gupta',
      customer_phone: '+919988776633',
      items: [{ sku: 'SKU-3', name: 'Item 3', quantity: 1, price: 1200 }],
      reason: 'Customer preference',
      condition: 'tags_attached',
    });

    const result = await processRefund({
      returnRequestId: req.id,
      confirmedByHuman: true,
      deductShippingFee: true,
      shippingFeeAmount: 100,
    });

    expect(result.success).toBe(true);
    expect(result.amountRefunded).toBe(1100); // 1200 - 100

    const updated = await db.returnRequests.get(req.id);
    expect(updated?.refund_amount).toBe(1100);
  });

  it('Enforces idempotency to prevent duplicate refund executions', async () => {
    const req = await processIntake({
      seller_id: 'seller_bombay_threads',
      order_id: 'ORD-REF-04',
      customer_name: 'Deepak Joshi',
      customer_phone: '+919988776622',
      items: [{ sku: 'SKU-4', name: 'Item 4', quantity: 1, price: 1000 }],
      reason: 'Return',
      condition: 'tags_attached',
    });

    // First call
    const first = await processRefund({
      returnRequestId: req.id,
      confirmedByHuman: true,
    });

    // Duplicate second call
    const second = await processRefund({
      returnRequestId: req.id,
      confirmedByHuman: true,
    });

    expect(second.success).toBe(true);
    expect(second.refundTxnId).toBe(first.refundTxnId); // Same transaction ID returned without double refund
  });
});
