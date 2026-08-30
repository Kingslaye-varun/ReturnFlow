'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Shield, Truck, CreditCard, Save, CheckCircle2, RotateCcw } from 'lucide-react';
import { Seller } from '@/types';

export default function SettingsPage() {
  const [seller, setSeller] = useState<Seller | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Form states
  const [returnWindowDays, setReturnWindowDays] = useState(7);
  const [requireDamagePhoto, setRequireDamagePhoto] = useState(true);
  const [customerPaysShipping, setCustomerPaysShipping] = useState(true);
  const [maxReturnsPerMonth, setMaxReturnsPerMonth] = useState(3);
  const [paymentGateway, setPaymentGateway] = useState<'razorpay' | 'cashfree'>('razorpay');
  const [nonReturnableCategories, setNonReturnableCategories] = useState('innerwear, swimwear, customized, final_sale');

  useEffect(() => {
    async function loadSeller() {
      setLoading(true);
      try {
        const res = await fetch('/api/sellers?id=seller_bombay_threads');
        const data = await res.json();
        if (data.seller) {
          const s: Seller = data.seller;
          setSeller(s);
          setReturnWindowDays(s.policy_rules.return_window_days || 7);
          setRequireDamagePhoto(s.policy_rules.require_photo_for_damage ?? true);
          setCustomerPaysShipping(s.policy_rules.customer_pays_shipping_if_preference ?? true);
          setMaxReturnsPerMonth(s.policy_rules.max_returns_per_month || 3);
          setPaymentGateway(s.payment_gateway || 'razorpay');
          setNonReturnableCategories(s.policy_rules.non_returnable_categories?.join(', ') || '');
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadSeller();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seller) return;

    try {
      const updatedSeller: Seller = {
        ...seller,
        payment_gateway: paymentGateway,
        policy_rules: {
          ...seller.policy_rules,
          return_window_days: Number(returnWindowDays),
          require_photo_for_damage: requireDamagePhoto,
          customer_pays_shipping_if_preference: customerPaysShipping,
          max_returns_per_month: Number(maxReturnsPerMonth),
          non_returnable_categories: nonReturnableCategories.split(',').map((s) => s.trim().toLowerCase()),
        },
      };

      const res = await fetch('/api/sellers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedSeller),
      });

      const data = await res.json();
      if (data.success) {
        setSeller(updatedSeller);
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
          <Settings className="w-4 h-4" />
          Configuration
        </div>
        <h1 className="text-2xl font-display font-bold text-white tracking-tight mt-1">
          Store Policy &amp; Integration Settings
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure return reasoning parameters, shipping logistics carrier, and payment gateway connectors.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Policy Reasoning Rules */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
            <Shield className="w-4 h-4 text-blue-400" />
            Eligibility Policy Rules
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Return Window (Days)</label>
              <input
                type="number"
                min={1}
                max={90}
                value={returnWindowDays}
                onChange={(e) => setReturnWindowDays(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500 font-medium"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">Standard Indian D2C window is 7-10 days.</span>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Max Monthly Returns / Customer</label>
              <input
                type="number"
                min={1}
                max={20}
                value={maxReturnsPerMonth}
                onChange={(e) => setMaxReturnsPerMonth(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500 font-medium"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">Triggers Escalation Agent on repeat offenders.</span>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-semibold mb-1">
                Non-Returnable Categories (Comma-separated)
              </label>
              <input
                type="text"
                value={nonReturnableCategories}
                onChange={(e) => setNonReturnableCategories(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500 font-medium"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800/80 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-white">Require Photographic Proof for Damage Claims</div>
                <div className="text-[11px] text-slate-400">Routes to escalation queue if photo is missing</div>
              </div>
              <input
                type="checkbox"
                checked={requireDamagePhoto}
                onChange={(e) => setRequireDamagePhoto(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded bg-slate-900 border-slate-700"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800/80 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-white">Enable Reverse Shipping Fee Deductions</div>
                <div className="text-[11px] text-slate-400">Deduct ₹100 from refund if customer chose size preference return</div>
              </div>
              <input
                type="checkbox"
                checked={customerPaysShipping}
                onChange={(e) => setCustomerPaysShipping(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded bg-slate-900 border-slate-700"
              />
            </label>
          </div>
        </div>

        {/* Integration Credentials Section */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
            <Truck className="w-4 h-4 text-cyan-400" />
            Integrations &amp; Payment Gateway
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Primary Payment Gateway</label>
              <select
                value={paymentGateway}
                onChange={(e) => setPaymentGateway(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500 font-medium"
              >
                <option value="razorpay">Razorpay (Direct UPI / Card Refund)</option>
                <option value="cashfree">Cashfree Payments</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Logistics Aggregator</label>
              <input
                type="text"
                disabled
                value="Shiprocket (17+ Couriers: Delhivery, BlueDart, Shadowfax)"
                className="w-full bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-slate-400 font-medium cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex items-center justify-between pt-2">
          {savedSuccess ? (
            <div className="text-xs text-emerald-400 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Policy updated successfully!
            </div>
          ) : (
            <span />
          )}

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-lg flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Store Settings
          </button>
        </div>
      </form>
    </div>
  );
}
