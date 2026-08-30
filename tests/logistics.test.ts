import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/lib/db';
import { processIntake } from '@/lib/agents/intake';
import { bookReversePickup, advancePickupStatus } from '@/lib/agents/logistics';

describe('Agent 3: Logistics Agent (Shiprocket & AWB)', () => {
  beforeEach(() => {
    db.resetStore();
  });

  it('books reverse pickup, generates AWB, and updates status to pickup_scheduled', async () => {
    const req = await processIntake({
      seller_id: 'seller_bombay_threads',
      order_id: 'ORD-LOG-01',
      customer_name: 'Harsh Vardhan',
      customer_phone: '+919876543210',
      items: [{
        sku: 'BT-POLO-01',
        name: 'Pique Knit Polo',
        quantity: 1,
        price: 1299,
        category: 'apparel',
      }],
      reason: 'Wrong size',
      condition: 'tags_attached',
    });

    const booking = await bookReversePickup(req.id);
    expect(booking.success).toBe(true);
    expect(booking.awbNumber).toMatch(/^SR-/);
    expect(booking.courierName).toContain('Shiprocket');

    const updated = await db.returnRequests.get(req.id);
    expect(updated?.status).toBe('pickup_scheduled');
    expect(updated?.awb_number).toBe(booking.awbNumber);

    // Verify audit log
    const logs = await db.auditLog.list(req.id);
    const logisticsLog = logs.find((l) => l.agent_name === 'Logistics Agent');
    expect(logisticsLog).toBeDefined();
    expect(logisticsLog?.action).toBe('REVERSE_PICKUP_BOOKED');
  });

  it('advances pickup lifecycle to received_at_warehouse upon courier scan', async () => {
    const req = await processIntake({
      seller_id: 'seller_bombay_threads',
      order_id: 'ORD-LOG-02',
      customer_name: 'Tanvi Shah',
      customer_phone: '+919876543211',
      items: [{
        sku: 'BT-SKU-02',
        name: 'Cotton Shirt',
        quantity: 1,
        price: 1499,
      }],
      reason: 'Fit',
      condition: 'tags_attached',
    });

    await bookReversePickup(req.id);
    const updated = await advancePickupStatus(req.id, 'received_at_warehouse');

    expect(updated?.status).toBe('received_at_warehouse');
    expect(updated?.tracking_status).toContain('Delivered to seller warehouse');
  });
});
