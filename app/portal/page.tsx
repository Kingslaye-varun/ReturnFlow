'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, AlertTriangle, XCircle, RotateCcw, Package, Camera, ShieldCheck, ArrowRight } from 'lucide-react';

export default function CustomerReturnPortal() {
  const [step, setStep] = useState<'form' | 'result'>('form');
  const [orderId, setOrderId] = useState('ORD-99104');
  const [customerName, setCustomerName] = useState('Aarav Sharma');
  const [customerPhone, setCustomerPhone] = useState('+91 98765 43210');
  const [customerEmail, setCustomerEmail] = useState('aarav.sharma@example.com');
  const [productName, setProductName] = useState('Oversized Supima Cotton Tee (Olive, L)');
  const [productCategory, setProductCategory] = useState('apparel');
  const [productPrice, setProductPrice] = useState(1499);
  const [reason, setReason] = useState('Size is slightly too loose, want to return');
  const [condition, setCondition] = useState('tags_attached');
  const [daysAgo, setDaysAgo] = useState(2);
  const [hasPhoto, setHasPhoto] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/returns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seller_id: 'seller_bombay_threads',
          order_id: orderId,
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail,
          items: [
            {
              sku: 'BT-SKU-01',
              name: productName,
              quantity: 1,
              price: Number(productPrice),
              category: productCategory,
            },
          ],
          reason,
          condition,
          photos: hasPhoto ? ['https://images.unsplash.com/photo-example-return'] : [],
          order_delivered_at: new Date(Date.now() - daysAgo * 86400000).toISOString(),
        }),
      });

      const data = await res.json();
      setResult(data);
      setStep('result');
    } catch (err) {
      console.error(err);
      alert('Failed to submit return request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-portal-cream text-slate-900 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-portal-blue text-white py-4 px-6 border-b border-blue-900">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-white hover:text-portal-yellow transition-colors text-xs font-bold">
            <ArrowLeft className="w-4 h-4" />
            Back to ReturnFlow Home
          </Link>
          <div className="flex items-center gap-2 text-xs font-medium bg-white/10 px-3 py-1 rounded-full border border-white/20">
            <ShieldCheck className="w-3.5 h-3.5 text-portal-yellow" />
            Store: <strong>Bombay Threads Co.</strong>
          </div>
        </div>
      </header>

      {/* Main Portal Container */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 sm:py-12">
        <div className="bg-white rounded-3xl shadow-xl border-4 border-portal-blue overflow-hidden">
          {/* Card Title Banner */}
          <div className="bg-portal-blue text-white p-6 sm:p-8">
            <div className="inline-block px-3 py-1 rounded-full bg-portal-yellow text-portal-dark font-black text-xs uppercase tracking-wider mb-2">
              Instant AI Returns
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-black tracking-tight">
              Customer Return & Exchange Center
            </h1>
            <p className="text-blue-100 text-sm mt-1">
              Requests are verified instantly according to Bombay Threads Co.&apos;s 7-day policy.
            </p>
          </div>

          {step === 'form' ? (
            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
              {/* Order & Contact Details */}
              <div className="space-y-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <Package className="w-4 h-4 text-blue-600" />
                  1. Order & Customer Info
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Shopify Order ID</label>
                    <input
                      type="text"
                      required
                      value={orderId}
                      onChange={(e) => setOrderId(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-slate-200 focus:border-blue-600 rounded-xl p-3 text-sm font-medium focus:outline-none transition-colors"
                      placeholder="e.g. ORD-98421"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-slate-200 focus:border-blue-600 rounded-xl p-3 text-sm font-medium focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp / Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-slate-200 focus:border-blue-600 rounded-xl p-3 text-sm font-medium focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-slate-200 focus:border-blue-600 rounded-xl p-3 text-sm font-medium focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Item Details */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-blue-600" />
                  2. Item & Condition
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Item to Return</label>
                    <input
                      type="text"
                      required
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-slate-200 focus:border-blue-600 rounded-xl p-3 text-sm font-medium focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                    <select
                      value={productCategory}
                      onChange={(e) => setProductCategory(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-slate-200 focus:border-blue-600 rounded-xl p-3 text-sm font-medium focus:outline-none"
                    >
                      <option value="apparel">Apparel / Clothing (Returnable)</option>
                      <option value="outerwear">Jackets & Outerwear (Returnable)</option>
                      <option value="innerwear">Innerwear / Boxers (Hygiene Non-Returnable)</option>
                      <option value="swimwear">Swimwear (Hygiene Non-Returnable)</option>
                      <option value="final_sale">Clearance / Final Sale Item</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Days Since Delivery</label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={daysAgo}
                      onChange={(e) => setDaysAgo(parseInt(e.target.value) || 0)}
                      className="w-full bg-slate-50 border-2 border-slate-200 focus:border-blue-600 rounded-xl p-3 text-sm font-medium focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Item Condition</label>
                    <select
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-slate-200 focus:border-blue-600 rounded-xl p-3 text-sm font-medium focus:outline-none"
                    >
                      <option value="tags_attached">Brand tags attached & unwashed</option>
                      <option value="unopened">Unopened original sealed packaging</option>
                      <option value="defective">Defective / Damaged on arrival</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Item Price (₹)</label>
                    <input
                      type="number"
                      value={productPrice}
                      onChange={(e) => setProductPrice(Number(e.target.value) || 0)}
                      className="w-full bg-slate-50 border-2 border-slate-200 focus:border-blue-600 rounded-xl p-3 text-sm font-medium focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Reason for Return</label>
                  <textarea
                    required
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Please describe why you are returning this item..."
                    className="w-full bg-slate-50 border-2 border-slate-200 focus:border-blue-600 rounded-xl p-3 text-sm font-medium focus:outline-none transition-colors"
                  />
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Camera className="w-5 h-5 text-blue-600" />
                    <div>
                      <div className="text-xs font-bold text-slate-800">Attach Damage / Unboxing Photo</div>
                      <div className="text-[11px] text-slate-500">Required if reporting damaged or defective items</div>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasPhoto}
                      onChange={(e) => setHasPhoto(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 px-6 rounded-2xl bg-portal-yellow hover:bg-yellow-400 text-portal-dark font-display font-black text-base uppercase tracking-wider shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 border-2 border-portal-dark"
              >
                {loading ? (
                  <span className="inline-block animate-spin w-5 h-5 border-3 border-portal-dark border-t-transparent rounded-full" />
                ) : (
                  <>
                    Submit Return for Instant Verification
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Result Screen */
            <div className="p-6 sm:p-10 space-y-6 text-center">
              {result?.eligibility?.decision === 'approved' && (
                <div className="space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h2 className="text-2xl font-display font-black text-emerald-700">
                    Return Request Approved!
                  </h2>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    {result?.eligibility?.reason}
                  </p>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 max-w-md mx-auto text-left text-xs space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Return ID:</span>
                      <span className="font-mono font-bold text-slate-800">{result?.returnRequest?.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Estimated Refund:</span>
                      <span className="font-bold text-emerald-700">₹{result?.returnRequest?.refund_amount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Pickup Status:</span>
                      <span className="font-bold text-blue-600">Reverse Pickup Queued (Shiprocket)</span>
                    </div>
                  </div>
                </div>
              )}

              {result?.eligibility?.decision === 'rejected' && (
                <div className="space-y-4">
                  <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
                    <XCircle className="w-10 h-10" />
                  </div>
                  <h2 className="text-2xl font-display font-black text-rose-700">
                    Return Cannot Be Accepted
                  </h2>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    {result?.eligibility?.reason}
                  </p>
                  <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 max-w-md mx-auto text-left text-xs space-y-1 text-slate-700">
                    <p>If you believe there was a mistake, please reach out to <strong>support@bombaythreads.com</strong>.</p>
                  </div>
                </div>
              )}

              {result?.eligibility?.decision === 'needs_review' && (
                <div className="space-y-4">
                  <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto">
                    <AlertTriangle className="w-10 h-10" />
                  </div>
                  <h2 className="text-2xl font-display font-black text-amber-700">
                    Routed for Merchant Review
                  </h2>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    {result?.eligibility?.reason}
                  </p>
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 max-w-md mx-auto text-left text-xs space-y-1 text-slate-700">
                    <p className="font-semibold text-amber-900">Safety Checkpoint Triggered</p>
                    <p>A human merchant admin will review your case within 2-4 business hours and update you via WhatsApp.</p>
                  </div>
                </div>
              )}

              <div className="pt-6 flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => {
                    setStep('form');
                    setResult(null);
                  }}
                  className="px-6 py-3 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold"
                >
                  Submit Another Request
                </button>
                <Link
                  href="/dashboard"
                  className="px-6 py-3 rounded-xl bg-portal-blue hover:bg-blue-800 text-white text-xs font-bold"
                >
                  View Merchant Dashboard →
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
