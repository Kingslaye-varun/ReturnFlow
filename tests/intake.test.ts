import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/lib/db';
import { processIntake, parseShopifyWebhookOrder, parseWooCommerceWebhookOrder } from '@/lib/agents/intake';

describe('Agent 1: Intake Agent & Webhook Normalization', () => {
  beforeEach(() => {
    db.resetStore();
  });

  it('normalizes and processes portal return request', async () => {
    const returnRequest = await processIntake({
      seller_id: 'seller_bombay_threads',
      order_id: 'ORD-TEST-1',
      customer_name: 'Test Customer',
      customer_phone: '+919876543210',
      customer_email: 'test@example.com',
      items: [
        {
          sku: 'SKU-001',
          name: 'Supima Cotton Tee',
          quantity: 2,
          price: 999,
          category: 'apparel',
        },
      ],
      reason: 'Size was too small',
      condition: 'tags_attached',
      source: 'portal',
    });

    expect(returnRequest.id).toBeDefined();
    expect(returnRequest.status).toBe('intake_complete');
    expect(returnRequest.refund_amount).toBe(1998);
    expect(returnRequest.order_id).toBe('ORD-TEST-1');

    const saved = await db.returnRequests.get(returnRequest.id);
    expect(saved).not.toBeNull();
    expect(saved?.customer_name).toBe('Test Customer');
  });

  it('correctly parses Shopify orders/fulfilled webhook payload', async () => {
    const shopifyPayload = {
      id: 8829102,
      name: '#1005',
      order_number: 1005,
      email: 'shopify_buyer@example.com',
      customer: {
        first_name: 'Rahul',
        last_name: 'Deshmukh',
        phone: '+919820011223',
      },
      line_items: [
        {
          id: 111,
          sku: 'BT-OVS-BLACK-M',
          title: 'Oversized Black Hoodie',
          price: '2499.00',
          quantity: 1,
          product_type: 'apparel',
          tags: 'winter_collection',
        },
      ],
      fulfillments: [
        {
          updated_at: new Date(Date.now() - 3 * 86400000).toISOString(),
        },
      ],
    };

    const intake = parseShopifyWebhookOrder(shopifyPayload, 'seller_bombay_threads');
    expect(intake.order_id).toBe('#1005');
    expect(intake.customer_name).toBe('Rahul Deshmukh');
    expect(intake.items[0].price).toBe(2499);
    expect(intake.source).toBe('shopify_webhook');

    const created = await processIntake(intake);
    expect(created.status).toBe('intake_complete');
    expect(created.refund_amount).toBe(2499);
  });

  it('correctly parses WooCommerce webhook payload', async () => {
    const wooPayload = {
      id: 404,
      billing: {
        first_name: 'Ananya',
        last_name: 'Roy',
        phone: '+919830099887',
        email: 'ananya@example.com',
      },
      line_items: [
        {
          id: 202,
          name: 'Handcrafted Scarf',
          total: '1299.00',
          quantity: 1,
          meta_data: [{ key: 'category', value: 'accessories' }],
        },
      ],
    };

    const intake = parseWooCommerceWebhookOrder(wooPayload, 'seller_bombay_threads');
    expect(intake.order_id).toBe('WOO-#404');
    expect(intake.customer_name).toBe('Ananya Roy');
    expect(intake.items[0].price).toBe(1299);
    expect(intake.source).toBe('woocommerce_webhook');
  });
});
