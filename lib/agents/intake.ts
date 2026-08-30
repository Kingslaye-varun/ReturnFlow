import { db } from '@/lib/db';
import { ReturnRequest, ReturnItem } from '@/types';
import { logAgentAction } from '@/lib/services/audit';

export interface IntakePayload {
  seller_id: string;
  order_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  items: ReturnItem[];
  reason: string;
  condition: string;
  photos?: string[];
  order_delivered_at?: string;
  customer_return_history_count?: number;
  source?: 'portal' | 'shopify_webhook' | 'woocommerce_webhook' | 'whatsapp';
}

export async function processIntake(payload: IntakePayload): Promise<ReturnRequest> {
  const returnRequestId = `ret_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  
  const totalAmount = payload.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const newReturnRequest: ReturnRequest = {
    id: returnRequestId,
    seller_id: payload.seller_id,
    order_id: payload.order_id,
    customer_name: payload.customer_name,
    customer_phone: payload.customer_phone,
    customer_email: payload.customer_email || '',
    items: payload.items,
    reason: payload.reason,
    condition: payload.condition || 'tags_attached',
    photos: payload.photos || [],
    status: 'intake_complete',
    refund_amount: totalAmount,
    refund_status: 'pending',
    order_delivered_at: payload.order_delivered_at || new Date(Date.now() - 2 * 86400000).toISOString(),
    customer_return_history_count: payload.customer_return_history_count || 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  // Save to DB
  await db.returnRequests.save(newReturnRequest);

  // Log to Audit Trail
  await logAgentAction({
    returnRequestId: newReturnRequest.id,
    sellerId: newReturnRequest.seller_id,
    agentName: 'Intake Agent',
    action: 'INTAKE_REQUEST_RECORDED',
    inputSummary: `Source: ${payload.source || 'portal'}. Order ${payload.order_id} with ${payload.items.length} item(s) totaling ₹${totalAmount}. Reason: "${payload.reason}"`,
    outputSummary: `Structured return request ${newReturnRequest.id} created with initial status intake_complete.`,
    metadata: {
      source: payload.source || 'portal',
      itemCount: payload.items.length,
      photosCount: payload.photos?.length || 0,
      delivered_at: newReturnRequest.order_delivered_at,
    },
  });

  return newReturnRequest;
}

export function parseShopifyWebhookOrder(shopifyPayload: any, sellerId: string): IntakePayload {
  const lineItems: ReturnItem[] = (shopifyPayload.line_items || []).map((li: any) => ({
    sku: li.sku || `SKU-${li.id}`,
    name: li.title || 'Shopify Product',
    quantity: li.quantity || 1,
    price: parseFloat(li.price) || 0,
    category: li.product_type || 'apparel',
    is_final_sale: Boolean(li.tags && li.tags.includes('final_sale')),
  }));

  return {
    seller_id: sellerId,
    order_id: shopifyPayload.name || `#${shopifyPayload.order_number || shopifyPayload.id}`,
    customer_name: shopifyPayload.customer?.first_name 
      ? `${shopifyPayload.customer.first_name} ${shopifyPayload.customer.last_name || ''}`.trim()
      : (shopifyPayload.shipping_address?.name || 'Shopify Customer'),
    customer_phone: shopifyPayload.customer?.phone || shopifyPayload.shipping_address?.phone || '+919999999999',
    customer_email: shopifyPayload.email || shopifyPayload.customer?.email || '',
    items: lineItems,
    reason: shopifyPayload.note || 'Return requested via Shopify',
    condition: 'tags_attached',
    photos: [],
    order_delivered_at: shopifyPayload.fulfillments?.[0]?.updated_at || new Date().toISOString(),
    source: 'shopify_webhook',
  };
}

export function parseWooCommerceWebhookOrder(wooPayload: any, sellerId: string): IntakePayload {
  const lineItems: ReturnItem[] = (wooPayload.line_items || []).map((li: any) => ({
    sku: li.sku || `SKU-${li.id}`,
    name: li.name || 'WooCommerce Product',
    quantity: li.quantity || 1,
    price: parseFloat(li.total) || 0,
    category: li.meta_data?.find((m: any) => m.key === 'category')?.value || 'general',
  }));

  return {
    seller_id: sellerId,
    order_id: `WOO-#${wooPayload.id || wooPayload.order_key}`,
    customer_name: `${wooPayload.billing?.first_name || ''} ${wooPayload.billing?.last_name || ''}`.trim() || 'WooCommerce Customer',
    customer_phone: wooPayload.billing?.phone || '+919999999999',
    customer_email: wooPayload.billing?.email || '',
    items: lineItems,
    reason: wooPayload.customer_note || 'Return requested via WooCommerce',
    condition: 'tags_attached',
    photos: [],
    order_delivered_at: wooPayload.date_completed || new Date().toISOString(),
    source: 'woocommerce_webhook',
  };
}
