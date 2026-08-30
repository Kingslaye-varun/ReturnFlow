'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, RotateCcw, ShieldCheck, Sparkles, LayoutDashboard, FileText, AlertTriangle, Database, Settings } from 'lucide-react';

export function MarketingNavbar() {
  return (
    <header className="sticky top-0 z-50 w-full bg-portal-blue text-white shadow-md border-b border-blue-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-portal-yellow flex items-center justify-center text-portal-dark font-black text-xl shadow-lg transition-transform group-hover:scale-105">
            RF
          </div>
          <span className="font-display font-black text-2xl tracking-tight text-white flex items-center gap-1.5">
            ReturnFlow
            <span className="text-xs uppercase px-2 py-0.5 rounded-full bg-portal-yellow text-portal-dark font-bold tracking-wider">
              AI Agent
            </span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
          <Link href="/#how-it-works" className="hover:text-portal-yellow transition-colors">How It Works</Link>
          <Link href="/#why-policy-matters" className="hover:text-portal-yellow transition-colors">Policy Moat</Link>
          <Link href="/#pricing" className="hover:text-portal-yellow transition-colors">Pricing</Link>
          <Link href="/portal" className="text-cream-200 hover:text-white transition-colors">Customer Portal</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/portal"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/20"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Try Return Portal
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-portal-yellow hover:bg-yellow-400 text-portal-dark text-xs font-black uppercase tracking-wider shadow-md hover:shadow-lg transition-all"
          >
            Seller Admin
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

export function DashboardNav() {
  const pathname = usePathname();

  const links = [
    { href: '/dashboard', label: 'Returns Queue', icon: LayoutDashboard },
    { href: '/dashboard/escalations', label: 'Escalations Queue', icon: AlertTriangle, badge: 'Needs Human' },
    { href: '/dashboard/audit', label: 'Audit Trail', icon: FileText },
    { href: '/dashboard/moat', label: 'Edge-Case Moat', icon: Database },
    { href: '/dashboard/settings', label: 'Policy & Integrations', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col justify-between shrink-0 min-h-screen">
      <div>
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow">
              RF
            </div>
            <div>
              <div className="font-display font-bold text-white text-base tracking-tight leading-none">
                ReturnFlow
              </div>
              <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider font-semibold">
                Merchant Ops
              </div>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="p-4 space-y-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm font-semibold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{link.label}</span>
                </div>
                {link.badge && !isActive && (
                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Seller Switcher & Status Footer */}
      <div className="p-4 border-t border-slate-800 space-y-3">
        <div className="bg-slate-800/60 rounded-lg p-3 border border-slate-700/50">
          <div className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Active Store
          </div>
          <div className="font-semibold text-white text-sm mt-0.5">Bombay Threads Co.</div>
          <div className="text-[11px] text-slate-400 font-mono mt-0.5">Shopify • Shiprocket • Razorpay</div>
        </div>

        <Link
          href="/portal"
          target="_blank"
          className="flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Open Customer Portal ↗
        </Link>
      </div>
    </aside>
  );
}
