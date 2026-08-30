# Memory — Persistent Context for ReturnFlow Build

This file is meant to be fed back into any coding agent (Antigravity, Claude, Manus, etc.) at the start of a session so decisions already made aren't re-litigated. Update it whenever a decision changes.

## Locked Tech Decisions (don't re-suggest alternatives without a stated reason)

| Layer | Decision | Why |
|---|---|---|
| Framework | Next.js (App Router) | Single framework for frontend + backend, no separate Node server |
| DB/Auth/Storage | Supabase (Postgres) | Auth + realtime + storage bundled free-tier |
| Styling | Tailwind CSS | Pairs natively with Next.js |
| UI animation | Motion Primitives | Pre-built animated components for status transitions |
| Color system | Realtime Colors | Live palette preview before locking Tailwind theme |
| Background assets | Haikei | Free SVG backgrounds, no signup |
| IDE | Google Antigravity (Gemini 3 Pro) | Benchmarked around Next.js + Supabase |
| Agent orchestration | LangGraph via Next.js API routes | Fallback to a custom state machine if LangGraph setup overhead is too high for v1 |
| LLM | Claude or GPT-4o-mini for reasoning steps | Cheap per-call; reserve a stronger model only for eligibility reasoning if accuracy issues appear |
| Payments | Razorpay or Cashfree | Use whichever the seller already has — never ask sellers to switch gateway |
| Shipping | Shiprocket API | Aggregates 17+ couriers via one API; Delhivery direct API rejected — per-seller credentialing is too slow to onboard against |
| Messaging | WhatsApp Business API | Status updates to customers |
| Hosting | Vercel + Supabase cloud | Near-zero cost pre-revenue |

## Explicitly Rejected (don't reintroduce without new evidence)

- Building all 5 agents at once — MVP builds Intake → Eligibility only, dashboard, manual-trigger logistics/refund.
- Fully automated refund-triggering in v1 — refund and pickup stay behind a human-confirm button until a seller has a trust track record.
- Pure free-text RAG over policy docs in v1 — start with a structured intake form for policy rules; add RAG once real policy variety exists.
- Integrating Delhivery's API directly — Shiprocket is the aggregation layer instead.
- Targeting enterprise (Amazon-scale) sellers or sellers under 50 orders/month.

## Standing Guardrails

- Every agent decision must be logged to `audit_log` — this is the trust/compliance layer, not optional.
- The Escalation Agent must never silently auto-resolve an ambiguous case.
- Moat = accumulated seller-specific policy edge cases, not integration plumbing — start logging these from day one, even in the pilot phase.

## Open Questions / TBD

- Final call on LangGraph vs. custom state machine — revisit after first attempt at wiring Agent 2→3 handoff.
- Which payment gateway pilot sellers actually use in practice (Razorpay vs. Cashfree split).
- WhatsApp Cloud API free-tier limits — confirm actual thresholds before pilot scaling past ~5 sellers.
- Rename "ReturnFlow" — current name is a placeholder.
