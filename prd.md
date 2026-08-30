# PRD — ReturnFlow (AI Returns & Refund Agent for Indian D2C E-commerce)

## 1. Summary

**One-liner:** An agentic system that sits between a Shopify/WooCommerce store and the seller's courier + payment partners, and autonomously handles a customer return end-to-end — verifies eligibility against the seller's own policy, books reverse pickup, processes the refund, and escalates to a human only when something doesn't fit the rules.

**Working name:** ReturnFlow (placeholder — rename freely)

## 2. Problem

Indian D2C brands doing ₹5L–₹50L/month in revenue run on Shopify/WooCommerce + Shiprocket, with 1–3 people manually handling returns across three disconnected dashboards (store admin, courier panel, payment gateway). Every return today touches customer support, a courier booking, and a manual refund step, done by hand. Returns management is a universal pain point in India's $80B+ e-commerce market with 500,000+ active D2C brands and small sellers.

## 3. Target Customer (ICP)

- D2C brand, ₹5L–₹50L/month revenue
- Shopify or WooCommerce storefront
- Already using Shiprocket for shipping
- Currently handling returns manually via WhatsApp/email/spreadsheet

**Not the customer:**
- Enterprise sellers (Amazon-scale) — they've already built or bought this
- Sellers with <50 orders/month — not enough return volume to feel the pain yet

## 4. Business Model

- B2B SaaS, monthly subscription
- ₹1,999–₹2,999/month per seller
- First milestone: 20 paying sellers → ₹40,000–60,000 MRR

## 5. Why Now / Why Defensible

The generic version ("AI wrapper around Shopify + Shiprocket") is replicable in a weekend. The real moat is the **policy-reasoning layer** — every seller's return rules differ (return window, category exclusions, condition-of-item rules, who pays return shipping), and the eligibility agent gets more accurate per seller over time as it accumulates edge cases. **That accumulated policy/edge-case data is the moat, not the integration plumbing.**

## 6. MVP Scope (Weeks 1–2)

Build in this order — do not build all 5 agents at once:

1. Shopify webhook → Intake Agent → stores structured return request.
2. Eligibility Agent with RAG over **one** seller's policy doc → outputs approved/rejected/needs_review to a dashboard.
3. Dashboard (Next.js + Supabase) showing return requests with status.
4. Manual button for the seller to trigger Shiprocket pickup + Razorpay/Cashfree refund — agent-suggested, human-confirmed. Automate fully only after a seller trusts the eligibility calls.

That's a demoable, sellable v1 in under two weeks.

## 7. Success Metrics (track from Day One)

- Return requests processed per seller per week
- % auto-resolved (approved/rejected) vs. escalated to human
- Average time from return request to refund completion
- Seller-reported hours saved per week
- MRR and seller churn

## 8. Go-to-Market

- Join 2–3 D2C founder/Shopify seller communities (WhatsApp/Discord); offer free setup to first 5 sellers for feedback + testimonial.
- Cold outreach to sellers running paid Instagram/Meta ads (paid ads → volume → more returns → more pain).
- Lead with a number in outreach messaging: hours saved per week, not feature lists.
