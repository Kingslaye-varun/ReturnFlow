'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Package,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Truck,
  CreditCard,
  Eye,
  RefreshCw,
  Sparkles,
  ArrowRight,
  Filter,
  Check,
  ShieldAlert,
} from 'lucide-react';
import { ReturnRequest } from '@/types';

export default function DashboardReturnsPage() {
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Refund Confirmation Modal state
  const [refundModalRequest, setRefundModalRequest] = useState<ReturnRequest | null>(null);
  const [deductShipping, setDeductShipping] = useState(false);
  const [refundNotes, setRefundNotes] = useState('');

  const fetchReturns = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/returns?seller_id=seller_bombay_threads');
      const data = await res.json();
      setReturns(data.returnRequests || []);
    } catch (err) {
      console.error('Error fetching returns:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, []);

  const handleBookPickup = async (requestId: string) => {
    setActionLoading(`pickup_${requestId}`);
    try {
      const res = await fetch(`/api/returns/${requestId}/pickup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.success) {
        await fetchReturns();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleAdvancePickup = async (requestId: string, stage: string) => {
    setActionLoading(`advance_${requestId}`);
    try {
      const res = await fetch(`/api/returns/${requestId}/pickup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ advanceStage: stage }),
      });
      const data = await res.json();
      if (data.success) {
        await fetchReturns();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleConfirmRefund = async () => {
    if (!refundModalRequest) return;
    setActionLoading(`refund_${refundModalRequest.id}`);
    try {
      const res = await fetch(`/api/returns/${refundModalRequest.id}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          confirmedByHuman: true,
          deductShippingFee: deductShipping,
          shippingFeeAmount: 100,
          merchantNotes: refundNotes || 'Confirmed by Merchant Admin',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setRefundModalRequest(null);
        await fetchReturns();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredReturns = returns.filter((r) => {
    if (filter === 'all') return true;
    if (filter === 'needs_review') return r.status === 'needs_review';
    if (filter === 'approved') return r.status === 'approved';
    if (filter === 'pickup') return ['pickup_scheduled', 'picked_up', 'in_transit', 'received_at_warehouse'].includes(r.status);
    if (filter === 'refund_processed') return r.status === 'refund_processed';
    if (filter === 'rejected') return r.status === 'rejected';
    return true;
  });

  const totalCount = returns.length;
  const approvedCount = returns.filter((r) => r.status === 'approved' || r.status === 'pickup_scheduled' || r.status === 'refund_processed').length;
  const autoResolvedPercent = totalCount > 0 ? Math.round(((totalCount - returns.filter(r => r.status === 'needs_review').length) / totalCount) * 100) : 100;
  const reviewCount = returns.filter((r) => r.status === 'needs_review').length;
  const totalRefundAmount = returns.filter(r => r.status === 'refund_processed').reduce((acc, r) => acc + (r.refund_amount || 0), 0);

  return (
    <div className="space-y-8">
      {/* Header & Metrics */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white tracking-tight">Returns Management</h1>
          <p className="text-xs text-slate-400 mt-1">Autonomous policy verification, reverse logistics, and human-guarded refunds.</p>
        </div>

        <button
          onClick={fetchReturns}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Pipeline
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="text-xs text-slate-400 uppercase font-semibold">Total Requests</div>
          <div className="text-2xl font-display font-bold text-white mt-1">{totalCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">From Shopify Webhook & Portal</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="text-xs text-slate-400 uppercase font-semibold">Auto-Resolved Rate</div>
          <div className="text-2xl font-display font-bold text-emerald-400 mt-1">{autoResolvedPercent}%</div>
          <div className="text-[11px] text-slate-400 mt-1">Policy Agent autonomous decisions</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="text-xs text-amber-400 uppercase font-semibold flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Needs Human Review
          </div>
          <div className="text-2xl font-display font-bold text-amber-300 mt-1">{reviewCount}</div>
          <Link href="/dashboard/escalations" className="text-[11px] text-amber-400 hover:underline mt-1 block">
            View Escalations Queue →
          </Link>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="text-xs text-purple-400 uppercase font-semibold">Processed Refunds</div>
          <div className="text-2xl font-display font-bold text-purple-300 mt-1">₹{totalRefundAmount.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-slate-400 mt-1">Via Razorpay & Cashfree</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        {[
          { id: 'all', label: 'All Requests' },
          { id: 'needs_review', label: 'Needs Human Review', count: reviewCount },
          { id: 'approved', label: 'Approved' },
          { id: 'pickup', label: 'In Logistics (Shiprocket)' },
          { id: 'refund_processed', label: 'Refunded' },
          { id: 'rejected', label: 'Rejected' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              filter === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 font-bold text-[10px]">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Return Requests List */}
      <div className="space-y-4">
        {filteredReturns.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500">
            <Package className="w-10 h-10 mx-auto text-slate-600 mb-2" />
            <p className="text-sm">No return requests found matching this filter.</p>
          </div>
        ) : (
          filteredReturns.map((req) => (
            <div
              key={req.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 transition-all hover:border-slate-700 space-y-4"
            >
              {/* Header line */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-white">{req.order_id}</span>
                  <span className="text-xs text-slate-400">• {req.customer_name} ({req.customer_phone})</span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Status Badge */}
                  <span
                    className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full border ${
                      req.status === 'approved'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : req.status === 'rejected'
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : req.status === 'needs_review'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse'
                        : req.status === 'pickup_scheduled' || req.status === 'picked_up' || req.status === 'in_transit'
                        ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                        : req.status === 'received_at_warehouse'
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                        : req.status === 'refund_processed'
                        ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {req.status.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              {/* Body: Items & Reason */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
                {/* Items */}
                <div className="space-y-1 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                  <div className="text-slate-400 font-semibold uppercase text-[10px]">Returned Items</div>
                  {req.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-slate-200">
                      <span>{item.name} (Qty: {item.quantity})</span>
                      <span className="font-semibold text-white">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                  <div className="pt-1 text-[11px] text-slate-400">
                    Condition: <strong className="text-slate-300">{req.condition}</strong>
                  </div>
                </div>

                {/* Reason & Agent Rationale */}
                <div className="lg:col-span-2 space-y-1 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                  <div className="text-slate-400 font-semibold uppercase text-[10px]">Customer Reason & Agent Rationale</div>
                  <p className="text-slate-300 italic">&quot;{req.reason}&quot;</p>
                  {req.eligibility_reason && (
                    <div className="text-slate-400 pt-1 text-[11px]">
                      <strong className="text-blue-400">Eligibility Evaluation:</strong> {req.eligibility_reason}
                    </div>
                  )}
                  {req.awb_number && (
                    <div className="text-blue-300 pt-1 text-[11px] font-mono">
                      Logistics: {req.courier_name} | AWB: {req.awb_number} ({req.tracking_status})
                    </div>
                  )}
                  {req.refund_txn_id && (
                    <div className="text-purple-300 pt-1 text-[11px] font-mono">
                      Refund Dispatched: ₹{req.refund_amount} | Txn: {req.refund_txn_id}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons for Merchant Control */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Link
                  href={`/dashboard/audit?return_request_id=${req.id}`}
                  className="text-xs text-slate-400 hover:text-blue-400 flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View Agent Audit Trail
                </Link>

                <div className="flex items-center gap-2">
                  {/* Escalation Route Button */}
                  {req.status === 'needs_review' && (
                    <Link
                      href="/dashboard/escalations"
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors flex items-center gap-1.5"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Resolve Escalation
                    </Link>
                  )}

                  {/* Shiprocket Booking Trigger */}
                  {req.status === 'approved' && !req.awb_number && (
                    <button
                      onClick={() => handleBookPickup(req.id)}
                      disabled={actionLoading === `pickup_${req.id}`}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      Book Shiprocket Pickup
                    </button>
                  )}

                  {/* Advance to warehouse received */}
                  {(req.status === 'pickup_scheduled' || req.status === 'picked_up' || req.status === 'in_transit') && (
                    <button
                      onClick={() => handleAdvancePickup(req.id, 'received_at_warehouse')}
                      disabled={actionLoading === `advance_${req.id}`}
                      className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5"
                    >
                      <Package className="w-3.5 h-3.5" />
                      Simulate Warehouse Receipt
                    </button>
                  )}

                  {/* Human-in-loop Refund Button */}
                  {req.status === 'received_at_warehouse' && req.refund_status !== 'processed' && (
                    <button
                      onClick={() => setRefundModalRequest(req)}
                      className="px-3.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-md"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      Confirm &amp; Dispatch Refund
                    </button>
                  )}

                  {req.status === 'refund_processed' && (
                    <span className="text-xs text-purple-400 font-semibold flex items-center gap-1 bg-purple-500/10 px-2.5 py-1 rounded-md border border-purple-500/20">
                      <Check className="w-3.5 h-3.5" /> Refund Completed
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Human Refund Confirmation Safety Gate Modal */}
      {refundModalRequest && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-purple-500/80 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-purple-400">
                <CreditCard className="w-5 h-5" />
                <h3 className="font-display font-bold text-white text-lg">Confirm Refund Dispatch</h3>
              </div>
              <button
                onClick={() => setRefundModalRequest(null)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="bg-purple-950/40 border border-purple-800/40 rounded-xl p-3.5 text-xs text-purple-200 space-y-1">
              <div className="font-bold text-purple-300">Human Safety Gate (Trust Feature)</div>
              <p>Refunds in ReturnFlow require a human checkpoint before real capital is transferred via Razorpay.</p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Order ID:</span>
                <span className="font-bold text-white">{refundModalRequest.order_id}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Customer:</span>
                <span className="font-bold text-white">{refundModalRequest.customer_name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Item Total:</span>
                <span className="font-bold text-white">₹{refundModalRequest.refund_amount}</span>
              </div>

              {/* Shipping fee deduction option */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-200">Deduct Return Shipping Fee</div>
                  <div className="text-[11px] text-slate-400">Deduct ₹100 for customer preference return</div>
                </div>
                <input
                  type="checkbox"
                  checked={deductShipping}
                  onChange={(e) => setDeductShipping(e.target.checked)}
                  className="w-4 h-4 rounded text-purple-600 bg-slate-900 border-slate-700"
                />
              </div>

              <div className="flex justify-between py-2 text-sm font-bold">
                <span className="text-slate-300">Net Refund Payable:</span>
                <span className="text-purple-400 font-mono text-base">
                  ₹{deductShipping ? Math.max(0, refundModalRequest.refund_amount - 100) : refundModalRequest.refund_amount}
                </span>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Merchant Audit Note</label>
                <input
                  type="text"
                  placeholder="e.g. Items verified in warehouse QC"
                  value={refundNotes}
                  onChange={(e) => setRefundNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setRefundModalRequest(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRefund}
                disabled={actionLoading === `refund_${refundModalRequest.id}`}
                className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-lg flex items-center justify-center gap-1.5"
              >
                {actionLoading === `refund_${refundModalRequest.id}` ? (
                  <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Authorize Razorpay Refund
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
