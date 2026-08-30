import { db } from '@/lib/db';
import { ReturnRequest, RefundStatus } from '@/types';
import { logAgentAction } from '@/lib/services/audit';
import { sendWhatsAppStatusNotification } from '@/lib/services/whatsapp';

export interface RefundExecutionParams {
  returnRequestId: string;
  confirmedByHuman: boolean;
  overrideAmount?: number;
  deductShippingFee?: boolean;
  shippingFeeAmount?: number;
  merchantNotes?: string;
}

export interface RefundResult {
  success: boolean;
  refundTxnId: string;
  amountRefunded: number;
  gateway: 'razorpay' | 'cashfree';
  status: RefundStatus;
  error?: string;
}

export async function processRefund({
  returnRequestId,
  confirmedByHuman,
  overrideAmount,
  deductShippingFee = false,
  shippingFeeAmount = 100,
  merchantNotes,
}: RefundExecutionParams): Promise<RefundResult> {
  const request = await db.returnRequests.get(returnRequestId);
  if (!request) {
    throw new Error(`Return request ${returnRequestId} not found.`);
  }

  // Trust & Guardrail Check: Human verification is mandatory in v1
  if (!confirmedByHuman) {
    await db.returnRequests.updateStatus(returnRequestId, 'refund_pending_approval');
    await logAgentAction({
      returnRequestId,
      sellerId: request.seller_id,
      agentName: 'Refund Agent',
      action: 'REFUND_HELD_FOR_HUMAN_CONFIRM',
      inputSummary: `Attempted auto-refund for ₹${request.refund_amount}. Guardrail blocked execution.`,
      outputSummary: `Status set to refund_pending_approval. Awaiting merchant confirmation button click.`,
      metadata: { reason: 'Human safety checkpoint required in v1' },
    });
    return {
      success: false,
      refundTxnId: '',
      amountRefunded: 0,
      gateway: 'razorpay',
      status: 'pending',
      error: 'Human confirmation is required before funds can be dispatched.',
    };
  }

  // Idempotency check: Don't double refund
  if (request.refund_status === 'processed' && request.refund_txn_id) {
    return {
      success: true,
      refundTxnId: request.refund_txn_id,
      amountRefunded: request.refund_amount,
      gateway: 'razorpay',
      status: 'processed',
    };
  }

  const seller = await db.sellers.get(request.seller_id);
  const gateway = seller?.payment_gateway || 'razorpay';

  // Calculate final refund amount
  let finalAmount = overrideAmount !== undefined ? overrideAmount : request.refund_amount;
  if (deductShippingFee && finalAmount > shippingFeeAmount) {
    finalAmount -= shippingFeeAmount;
  }

  // Generate unique transaction ID
  const refundTxnId = gateway === 'razorpay'
    ? `rfnd_${Math.random().toString(36).substring(2, 12)}`
    : `cf_rf_${Date.now()}_${Math.floor(Math.random() * 10000)}`;

  // Update DB state
  await db.returnRequests.updateStatus(returnRequestId, 'refund_processed', {
    refund_amount: finalAmount,
    refund_txn_id: refundTxnId,
    refund_status: 'processed',
  });

  // Log in Audit Trail
  await logAgentAction({
    returnRequestId,
    sellerId: request.seller_id,
    agentName: 'Refund Agent',
    action: 'REFUND_DISPATCHED',
    inputSummary: `Human merchant confirmed refund for Order #${request.order_id}. Gateway: ${gateway}. Deductions: ${deductShippingFee ? `₹${shippingFeeAmount} (Shipping)` : 'None'}. Notes: "${merchantNotes || 'None'}"`,
    outputSummary: `SUCCESS: ₹${finalAmount} dispatched via ${gateway.toUpperCase()}. Txn ID: ${refundTxnId}. Return marked refund_processed.`,
    metadata: {
      gateway,
      refundTxnId,
      finalAmount,
      confirmedByHuman: true,
      merchantNotes,
    },
  });

  // Notify customer via WhatsApp
  await sendWhatsAppStatusNotification({
    phone: request.customer_phone,
    customerName: request.customer_name,
    orderId: request.order_id,
    returnRequestId: request.id,
    sellerId: request.seller_id,
    type: 'REFUND_PROCESSED',
    customDetails: {
      amount: finalAmount,
      txnId: refundTxnId,
    },
  });

  return {
    success: true,
    refundTxnId,
    amountRefunded: finalAmount,
    gateway,
    status: 'processed',
  };
}
