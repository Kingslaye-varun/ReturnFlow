'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Sparkles,
  Database,
  ArrowRight,
  ShieldAlert,
  HelpCircle,
  MessageSquare,
} from 'lucide-react';
import { Escalation, ReturnRequest } from '@/types';

export default function EscalationsPage() {
  const [escalations, setEscalations] = useState<Escalation[]>([]);
  const [returnsMap, setReturnsMap] = useState<Record<string, ReturnRequest>>({});
  const [loading, setLoading] = useState(true);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  // Resolution Form State
  const [activeEscalation, setActiveEscalation] = useState<Escalation | null>(null);
  const [decision, setDecision] = useState<'approved' | 'rejected'>('approved');
  const [notes, setNotes] = useState('');
  const [learnRule, setLearnRule] = useState(true);
  const [ruleTitle, setRuleTitle] = useState('');
  const [ruleDesc, setRuleDesc] = useState('');

  const fetchEscalations = async () => {
    setLoading(true);
    try {
      const [escRes, retRes] = await Promise.all([
        fetch('/api/escalations?seller_id=seller_bombay_threads'),
        fetch('/api/returns?seller_id=seller_bombay_threads'),
      ]);
      const escData = await escRes.json();
      const retData = await retRes.json();

      setEscalations(escData.escalations || []);
      const map: Record<string, ReturnRequest> = {};
      (retData.returnRequests || []).forEach((r: ReturnRequest) => {
        map[r.id] = r;
      });
      setReturnsMap(map);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEscalations();
  }, []);

  const openResolutionModal = (esc: Escalation) => {
    setActiveEscalation(esc);
    setNotes(esc.reason.includes('window') ? 'Approved as one-time customer courtesy exception' : 'Approved based on merchant discretion');
    setRuleTitle(esc.reason.slice(0, 45));
    setRuleDesc(esc.reason);
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEscalation) return;

    setResolvingId(activeEscalation.id);
    try {
      const res = await fetch('/api/escalations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          escalationId: activeEscalation.id,
          decision,
          resolutionNotes: notes,
          merchantName: 'Merchant Admin',
          saveAsEdgeCaseRule: learnRule,
          learnedRuleTitle: ruleTitle,
          learnedRuleDescription: ruleDesc,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setActiveEscalation(null);
        await fetchEscalations();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
          <ShieldAlert className="w-4 h-4" />
          Agent 5 — Escalation Safety Net
        </div>
        <h1 className="text-2xl font-display font-bold text-white tracking-tight mt-1">
          Escalations &amp; Edge-Case Review Queue
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Ambiguous cases (damaged claims without photos, return window disputes, high-frequency returns) are never auto-resolved by AI. Every human resolution teaches the system for future cases.
        </p>
      </div>

      {/* Escalations List */}
      <div className="space-y-4">
        {escalations.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500">
            <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
            <p className="text-sm font-semibold text-slate-300">Escalation Queue Clear</p>
            <p className="text-xs text-slate-500 mt-1">All ambiguous return requests have been resolved.</p>
          </div>
        ) : (
          escalations.map((esc) => {
            const req = returnsMap[esc.return_request_id];
            const isResolved = esc.status === 'resolved';

            return (
              <div
                key={esc.id}
                className={`bg-slate-900 border rounded-2xl p-6 transition-all ${
                  isResolved ? 'border-slate-800 opacity-60' : 'border-amber-500/50 shadow-lg shadow-amber-950/20'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-white">
                      {req ? req.order_id : esc.return_request_id}
                    </span>
                    {req && <span className="text-xs text-slate-400">• {req.customer_name} ({req.customer_phone})</span>}
                  </div>

                  <span
                    className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full border ${
                      isResolved
                        ? 'bg-slate-800 text-slate-400 border-slate-700'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse'
                    }`}
                  >
                    {esc.status}
                  </span>
                </div>

                {/* Escalation details */}
                <div className="py-3 space-y-2 text-xs">
                  <div className="bg-amber-950/30 border border-amber-900/50 p-3 rounded-xl text-amber-200">
                    <span className="font-bold text-amber-300 uppercase text-[10px] block mb-0.5">Escalation Trigger:</span>
                    {esc.reason}
                  </div>

                  {req && (
                    <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 text-slate-300 flex justify-between items-center">
                      <div>
                        Customer Reason: <em>&quot;{req.reason}&quot;</em> (Condition: {req.condition})
                      </div>
                      <div className="font-bold text-white">
                        ₹{req.refund_amount}
                      </div>
                    </div>
                  )}

                  {isResolved && esc.resolution_notes && (
                    <div className="bg-emerald-950/20 border border-emerald-800/30 p-3 rounded-xl text-emerald-300">
                      <span className="font-bold text-emerald-400 uppercase text-[10px] block mb-0.5">
                        Merchant Override [{esc.override_decision}]:
                      </span>
                      {esc.resolution_notes}
                    </div>
                  )}
                </div>

                {/* Action */}
                {!isResolved && (
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => openResolutionModal(esc)}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider shadow-md transition-all flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Resolve with Policy Override
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Resolution & Edge Case Learning Modal */}
      {activeEscalation && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-amber-500/80 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-400">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-display font-bold text-white text-lg">Resolve Escalation Ticket</h3>
              </div>
              <button
                onClick={() => setActiveEscalation(null)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleResolveSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Select Human Decision</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDecision('approved')}
                    className={`py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all ${
                      decision === 'approved'
                        ? 'bg-emerald-600 text-white border-emerald-400 shadow-md'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve Exception
                  </button>

                  <button
                    type="button"
                    onClick={() => setDecision('rejected')}
                    className={`py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all ${
                      decision === 'rejected'
                        ? 'bg-rose-600 text-white border-rose-400 shadow-md'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    <XCircle className="w-4 h-4" />
                    Reject Return
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Resolution Rationale / Note</label>
                <textarea
                  rows={2}
                  required
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500 font-sans"
                />
              </div>

              {/* Edge Case Moat Learning Box */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-cyan-400">
                    <Database className="w-4 h-4" />
                    <span className="font-bold">Add to Seller&apos;s Learned Moat</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={learnRule}
                    onChange={(e) => setLearnRule(e.target.checked)}
                    className="w-4 h-4 rounded text-cyan-500 bg-slate-900 border-slate-700"
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  Saves this exception into your brand&apos;s private edge-case intelligence memory so ReturnFlow remembers the precedent.
                </p>

                {learnRule && (
                  <div className="space-y-2 pt-1">
                    <input
                      type="text"
                      placeholder="Precedent Rule Title"
                      value={ruleTitle}
                      onChange={(e) => setRuleTitle(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-xs"
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveEscalation(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resolvingId === activeEscalation.id}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-1.5"
                >
                  {resolvingId === activeEscalation.id ? (
                    <span className="animate-spin w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full" />
                  ) : (
                    <>
                      Confirm Resolution &amp; Learn
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
