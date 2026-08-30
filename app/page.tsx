'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MarketingNavbar } from '@/components/Navbar';
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  CheckCircle2,
  AlertCircle,
  Truck,
  RotateCcw,
  Sparkles,
  Database,
  Lock,
  MessageSquare,
  Bot,
  HelpCircle,
} from 'lucide-react';

export default function LandingPage() {
  const [sandboxReason, setSandboxReason] = useState('Size is too small, unwashed with tags on');
  const [sandboxDays, setSandboxDays] = useState(3);
  const [sandboxCategory, setSandboxCategory] = useState('apparel');
  const [sandboxPhoto, setSandboxPhoto] = useState(false);
  const [evalResult, setEvalResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const runLiveSimulation = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/returns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seller_id: 'seller_bombay_threads',
          order_id: `DEMO-${Math.floor(1000 + Math.random() * 9000)}`,
          customer_name: 'Simulated Shopper',
          customer_phone: '+919999988888',
          items: [{
            sku: 'DEMO-SKU-1',
            name: 'Supima Cotton Tee',
            quantity: 1,
            price: 1499,
            category: sandboxCategory,
            is_final_sale: sandboxCategory === 'final_sale',
          }],
          reason: sandboxReason,
          condition: sandboxReason.toLowerCase().includes('tag') ? 'tags_attached' : 'opened',
          photos: sandboxPhoto ? ['https://images.unsplash.com/photo-demo'] : [],
          order_delivered_at: new Date(Date.now() - sandboxDays * 86400000).toISOString(),
        }),
      });
      const data = await res.json();
      setEvalResult(data.eligibility);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-portal-yellow selection:text-portal-dark">
      <MarketingNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-portal-blue via-blue-900 to-slate-900 border-b border-blue-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-portal-yellow/20 border border-portal-yellow/40 text-portal-yellow text-xs font-black uppercase tracking-wider backdrop-blur-sm">
              <Sparkles className="w-4 h-4 text-portal-yellow" />
              AI Returns & Refund Agent for Indian D2C
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-display font-black text-white tracking-tight leading-[1.08]">
              Automate Returns without risking a single <span className="text-portal-yellow underline decoration-wavy decoration-yellow-400">rupee</span>.
            </h1>

            <p className="text-lg sm:text-xl text-blue-100/90 font-medium max-w-2xl mx-auto leading-relaxed">
              Sits between your <strong>Shopify store</strong>, <strong>Shiprocket</strong>, and <strong>Razorpay</strong>. Reasons over your custom policy rules, books pickups, and holds refunds for human confirmation.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-portal-yellow hover:bg-yellow-400 text-portal-dark font-display font-black text-base uppercase tracking-wider shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-0.5"
              >
                Launch Seller Dashboard
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/portal"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-base transition-all border border-white/20"
              >
                <RotateCcw className="w-5 h-5 text-portal-yellow" />
                Customer Return Portal
              </Link>
            </div>

            {/* Quick trust metrics */}
            <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto text-left">
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 backdrop-blur-sm">
                <div className="text-2xl font-black text-portal-yellow">78%</div>
                <div className="text-xs text-blue-200">Auto-Resolved Requests</div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 backdrop-blur-sm">
                <div className="text-2xl font-black text-emerald-400">100%</div>
                <div className="text-xs text-blue-200">Human-Gated Money</div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 backdrop-blur-sm">
                <div className="text-2xl font-black text-cyan-300">&lt; 30s</div>
                <div className="text-xs text-blue-200">Policy Reasoned Decision</div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 backdrop-blur-sm">
                <div className="text-2xl font-black text-purple-300">10h+</div>
                <div className="text-xs text-blue-200">Saved per Brand / Wk</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Policy Reasoning Sandbox */}
      <section className="py-16 bg-slate-900 border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-bold text-portal-yellow uppercase tracking-widest">Interactive Simulation</span>
            <h2 className="text-3xl font-display font-bold text-white mt-1">Test the Eligibility Reasoning Agent</h2>
            <p className="text-slate-400 text-sm mt-2 max-w-xl mx-auto">
              Change return conditions below to see how ReturnFlow reasons against Bombay Threads Co.&apos;s 7-day policy.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 sm:p-8 backdrop-blur-md shadow-2xl">
            {/* Input Controls */}
            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Bot className="w-5 h-5 text-blue-400" />
                Simulate Customer Return Input
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Return Reason / Narrative</label>
                <textarea
                  value={sandboxReason}
                  onChange={(e) => setSandboxReason(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-blue-500 font-sans"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Days Since Delivery</label>
                  <input
                    type="number"
                    value={sandboxDays}
                    onChange={(e) => setSandboxDays(parseInt(e.target.value) || 1)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    min={0}
                    max={60}
                  />
                  <span className="text-[11px] text-slate-400">Store policy: 7 days</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Product Category</label>
                  <select
                    value={sandboxCategory}
                    onChange={(e) => setSandboxCategory(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="apparel">Apparel (Standard)</option>
                    <option value="innerwear">Innerwear (Excluded)</option>
                    <option value="swimwear">Swimwear (Excluded)</option>
                    <option value="final_sale">Final Sale (Excluded)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <input
                  type="checkbox"
                  id="damagePhoto"
                  checked={sandboxPhoto}
                  onChange={(e) => setSandboxPhoto(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 bg-slate-900 border-slate-700"
                />
                <label htmlFor="damagePhoto" className="text-xs text-slate-300 font-medium">
                  Damage photo attached
                </label>
              </div>

              <button
                onClick={runLiveSimulation}
                disabled={loading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <span className="inline-block animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Evaluate Request Live
                  </>
                )}
              </button>
            </div>

            {/* Output Panel */}
            <div className="lg:col-span-6 bg-slate-900 rounded-xl p-5 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <span className="text-xs font-mono font-semibold text-slate-400">AGENT DECISION OUTPUT</span>
                  {evalResult && (
                    <span
                      className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full border ${
                        evalResult.decision === 'approved'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : evalResult.decision === 'rejected'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                          : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {evalResult.decision.replace('_', ' ')}
                    </span>
                  )}
                </div>

                {evalResult ? (
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs text-slate-400 uppercase font-semibold">Reasoning</div>
                      <p className="text-sm text-slate-200 mt-1 leading-relaxed bg-slate-800/60 p-3 rounded-lg border border-slate-700/60">
                        {evalResult.reason}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-slate-800/40 p-2.5 rounded-lg border border-slate-800">
                        <span className="text-slate-400 block">Confidence Score</span>
                        <span className="font-bold text-white text-sm">{(evalResult.confidence * 100).toFixed(0)}%</span>
                      </div>
                      <div className="bg-slate-800/40 p-2.5 rounded-lg border border-slate-800">
                        <span className="text-slate-400 block">Human Checkpoint</span>
                        <span className={`font-bold text-sm ${evalResult.requires_human_review ? 'text-amber-400' : 'text-emerald-400'}`}>
                          {evalResult.requires_human_review ? 'Mandatory Review' : 'Auto Approved'}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-10 text-slate-500 space-y-2">
                    <Sparkles className="w-8 h-8 mx-auto text-slate-600 animate-pulse" />
                    <p className="text-sm">Click &quot;Evaluate Request Live&quot; to test the multi-agent decision engine.</p>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Logged in Compliance Audit Trail</span>
                <Link href="/dashboard" className="text-blue-400 hover:underline">View in Merchant Admin →</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Multi-Agent Pipeline */}
      <section id="how-it-works" className="py-20 bg-slate-950 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold text-portal-yellow uppercase tracking-widest">Autonomous Pipeline</span>
            <h2 className="text-3xl sm:text-4xl font-display font-black text-white mt-1">
              5 Specialized Agents. Zero Black Boxes.
            </h2>
            <p className="text-slate-400 text-base mt-3">
              Not a single LLM wrapper. A coordinated multi-agent state machine with distinct boundaries and human safety checkpoints.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3 relative group hover:border-blue-500/50 transition-all">
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 font-bold flex items-center justify-center text-sm">
                1
              </div>
              <h3 className="font-bold text-white text-base">Intake Agent</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Ingests return triggers from Shopify, WooCommerce, or customer portal into structured records.
              </p>
              <div className="text-[10px] text-blue-400 font-mono">Status: intake_complete</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3 relative group hover:border-blue-500/50 transition-all">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 font-bold flex items-center justify-center text-sm">
                2
              </div>
              <h3 className="font-bold text-white text-base">Eligibility Agent</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Reasons over seller&apos;s return window, excluded categories, condition tags, and abuse thresholds.
              </p>
              <div className="text-[10px] text-indigo-400 font-mono">Outputs: approved / review</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3 relative group hover:border-blue-500/50 transition-all">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center text-sm">
                3
              </div>
              <h3 className="font-bold text-white text-base">Logistics Agent</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Books reverse pickup via Shiprocket API, generates AWB, and tracks pickup lifecycle milestones.
              </p>
              <div className="text-[10px] text-cyan-400 font-mono">Outputs: AWB & WhatsApp</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3 relative group hover:border-blue-500/50 transition-all">
              <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 font-bold flex items-center justify-center text-sm">
                4
              </div>
              <h3 className="font-bold text-white text-base">Refund Agent</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Processes refund via Razorpay / Cashfree. Protected behind a human confirmation gate in v1.
              </p>
              <div className="text-[10px] text-purple-400 font-mono">Status: refund_processed</div>
            </div>

            <div className="bg-slate-900 border border-amber-500/40 p-5 rounded-2xl space-y-3 relative group bg-gradient-to-b from-amber-500/10 to-slate-900">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 font-bold flex items-center justify-center text-sm">
                5
              </div>
              <h3 className="font-bold text-amber-300 text-base">Escalation Agent</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Catches damaged item disputes, out-of-window requests, and logs human overrides to the Moat.
              </p>
              <div className="text-[10px] text-amber-300 font-mono">The Safety Net & Moat</div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-slate-900 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold text-portal-yellow uppercase tracking-widest">Transparent ROI</span>
            <h2 className="text-3xl sm:text-4xl font-display font-black text-white mt-1">
              Built for Indian D2C Brands doing ₹5L–₹50L/mo
            </h2>
            <p className="text-slate-400 text-base mt-2">
              Start with our free pilot onboarding. Scale to standard when you save your first 20 hours.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-slate-800/80 border border-slate-700 p-8 rounded-3xl space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white">Free Pilot</h3>
                <p className="text-xs text-slate-400 mt-1">For first 5 D2C brands</p>
                <div className="text-3xl font-black text-white mt-4">₹0<span className="text-xs text-slate-400 font-normal"> / 30 days</span></div>
              </div>
              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Up to 100 returns/month</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Shopify + Shiprocket Integration</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Human confirmation safety gate</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Complete Audit Trail</li>
              </ul>
              <Link href="/dashboard" className="block text-center py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs">
                Start Pilot Free
              </Link>
            </div>

            <div className="bg-gradient-to-b from-blue-900/60 to-slate-900 border-2 border-blue-500 p-8 rounded-3xl space-y-6 relative shadow-2xl">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-portal-yellow text-portal-dark font-black text-[10px] uppercase tracking-wider">
                Most Popular
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Growth Plan</h3>
                <p className="text-xs text-blue-200 mt-1">For brands with 50-500 returns/mo</p>
                <div className="text-3xl font-black text-white mt-4">₹2,499<span className="text-xs text-slate-400 font-normal"> / month</span></div>
              </div>
              <ul className="space-y-3 text-xs text-slate-200">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Unlimited Returns Ingestion</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Razorpay + Cashfree Auto-Refunds</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Automated Shiprocket AWB Generation</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> WhatsApp Customer Status Alerts</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Learned Policy Edge-Case Moat</li>
              </ul>
              <Link href="/dashboard" className="block text-center py-3.5 rounded-xl bg-portal-yellow hover:bg-yellow-400 text-portal-dark font-black text-xs uppercase tracking-wider shadow-lg">
                Onboard Brand Now
              </Link>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 p-8 rounded-3xl space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white">Enterprise</h3>
                <p className="text-xs text-slate-400 mt-1">Multi-store & custom courier SLAs</p>
                <div className="text-3xl font-black text-white mt-4">Custom<span className="text-xs text-slate-400 font-normal"> pricing</span></div>
              </div>
              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Multi-store Shopify instances</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Custom ERP / Unicommerce sync</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Dedicated Account Manager</li>
              </ul>
              <Link href="/dashboard" className="block text-center py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs">
                Contact Founders
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-slate-950 text-slate-500 text-xs border-t border-slate-800 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 ReturnFlow. Built with Google Antigravity for Indian D2C E-commerce.</p>
        </div>
      </footer>
    </div>
  );
}
