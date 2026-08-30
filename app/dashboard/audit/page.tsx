'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { FileText, Shield, Clock } from 'lucide-react';
import { AuditLogEntry } from '@/types';

function AuditTrailContent() {
  const searchParams = useSearchParams();
  const returnRequestIdFilter = searchParams?.get('return_request_id') || undefined;

  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLogs() {
      setLoading(true);
      try {
        let url = '/api/audit?seller_id=seller_bombay_threads';
        if (returnRequestIdFilter) {
          url += `&return_request_id=${returnRequestIdFilter}`;
        }
        const res = await fetch(url);
        const data = await res.json();
        setLogs(data.auditLogs || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchLogs();
  }, [returnRequestIdFilter]);

  const filteredLogs = logs.filter((l) => {
    if (selectedAgent === 'all') return true;
    return l.agent_name.toLowerCase().includes(selectedAgent.toLowerCase());
  });

  const getAgentBadge = (agent: string) => {
    switch (agent) {
      case 'Intake Agent':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 'Eligibility Agent':
        return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40';
      case 'Logistics Agent':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
      case 'Refund Agent':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 'Escalation Agent':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'Human Merchant':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider">
            <Shield className="w-4 h-4" />
            Compliance &amp; Trust Layer
          </div>
          <h1 className="text-2xl font-display font-bold text-white tracking-tight mt-1">
            Agent Audit Trail
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Immutable, granular logs of every single automated decision, confidence score, and state transition.
          </p>
        </div>

        {returnRequestIdFilter && (
          <div className="bg-blue-950/60 border border-blue-800/80 px-3 py-1.5 rounded-xl text-xs text-blue-300 flex items-center gap-2">
            <span>Filtered for Return: <strong>{returnRequestIdFilter}</strong></span>
            <a href="/dashboard/audit" className="text-slate-400 hover:text-white underline text-[10px]">Clear filter</a>
          </div>
        )}
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {[
          { id: 'all', label: 'All Agents' },
          { id: 'Intake', label: 'Intake Agent' },
          { id: 'Eligibility', label: 'Eligibility Agent' },
          { id: 'Logistics', label: 'Logistics Agent' },
          { id: 'Refund', label: 'Refund Agent' },
          { id: 'Escalation', label: 'Escalation Agent' },
        ].map((btn) => (
          <button
            key={btn.id}
            onClick={() => setSelectedAgent(btn.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              selectedAgent === btn.id
                ? 'bg-blue-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Audit Logs Stream */}
      <div className="space-y-3">
        {filteredLogs.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-sm">
            No audit logs found.
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4 sm:p-5 text-xs space-y-3 hover:border-slate-700 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                <div className="flex items-center gap-2.5">
                  <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] border ${getAgentBadge(log.agent_name)}`}>
                    {log.agent_name}
                  </span>
                  <span className="font-mono text-white font-bold text-xs">{log.action}</span>
                  <span className="text-[11px] text-slate-400 font-mono">[{log.return_request_id}]</span>
                </div>

                <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                  <Clock className="w-3.5 h-3.5" />
                  {new Date(log.timestamp).toLocaleString('en-IN', {
                    dateStyle: 'short',
                    timeStyle: 'medium',
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/60">
                  <div className="text-slate-400 uppercase font-semibold text-[10px] mb-1">Input / Trigger Context</div>
                  <p className="text-slate-200">{log.input_summary}</p>
                </div>

                <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/60">
                  <div className="text-slate-400 uppercase font-semibold text-[10px] mb-1">Agent Action &amp; Reasoning</div>
                  <p className="text-slate-200">{log.output_summary}</p>
                </div>
              </div>

              {log.metadata && Object.keys(log.metadata).length > 0 && (
                <div className="text-[11px] font-mono text-slate-400 bg-slate-950/40 px-3 py-1.5 rounded-lg">
                  Metadata: {JSON.stringify(log.metadata)}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function AuditTrailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-slate-400 text-xs">Loading audit trail...</div>}>
      <AuditTrailContent />
    </Suspense>
  );
}
