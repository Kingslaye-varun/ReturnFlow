'use client';

import React, { useState, useEffect } from 'react';
import { Database, Sparkles, Plus, BookOpen, ShieldCheck, Check } from 'lucide-react';
import { PolicyEdgeCase } from '@/types';

export default function PolicyMoatPage() {
  const [edgeCases, setEdgeCases] = useState<PolicyEdgeCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [scenario, setScenario] = useState('');
  const [resolution, setResolution] = useState('');
  const [learnedRule, setLearnedRule] = useState('');

  const fetchCases = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/edge-cases?seller_id=seller_bombay_threads');
      const data = await res.json();
      setEdgeCases(data.edgeCases || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  const handleAddCase = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/edge-cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seller_id: 'seller_bombay_threads',
          case_title: title,
          scenario_description: scenario,
          resolution,
          learned_rule: learnedRule,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowAddModal(false);
        setTitle('');
        setScenario('');
        setResolution('');
        setLearnedRule('');
        await fetchCases();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
            <Database className="w-4 h-4" />
            Competitive Moat &amp; Policy Intelligence
          </div>
          <h1 className="text-2xl font-display font-bold text-white tracking-tight mt-1">
            Learned Policy Edge-Case Memory
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            This private dataset accumulates every subtle brand exception, customer courtesy override, and delivery dispute precedent. This proprietary data is your moat.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all shadow-md"
        >
          <Plus className="w-4 h-4" />
          Add Custom Precedent
        </button>
      </div>

      {/* Edge Cases Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {edgeCases.map((ec) => (
          <div
            key={ec.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 hover:border-cyan-500/40 transition-colors"
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white">{ec.case_title}</h3>
                <span className="text-[10px] text-slate-500 font-mono">ID: {ec.id}</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 text-[10px] font-bold uppercase">
                Active Precedent
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">Trigger Scenario</span>
                <p className="text-slate-300">{ec.scenario_description}</p>
              </div>

              <div className="bg-cyan-950/20 p-3 rounded-xl border border-cyan-800/30">
                <span className="text-cyan-400 text-[10px] uppercase font-bold block mb-1">Learned Agent Rule</span>
                <p className="text-cyan-200 font-medium">{ec.learned_rule}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Custom Precedent Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-cyan-500/80 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-cyan-400">
                <Database className="w-5 h-5" />
                <h3 className="font-display font-bold text-white text-lg">Teach New Policy Precedent</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddCase} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Precedent Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Minor outer plastic unboxing on ₹3000+ items"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Scenario Description</label>
                <textarea
                  rows={2}
                  required
                  placeholder="When customer claims..."
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Learned Rule for Eligibility Agent</label>
                <textarea
                  rows={2}
                  required
                  placeholder="The agent should..."
                  value={learnedRule}
                  onChange={(e) => setLearnedRule(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-all shadow-lg flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  Save to Intelligence Moat
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
