# ReturnFlow (AI Returns & Refund Agent for Indian D2C E-commerce)

> **Autonomous returns management sitting between Shopify/WooCommerce, Shiprocket, and Razorpay/Cashfree with a defensible policy-reasoning layer and human-in-the-loop safety net.**

---

## 🚀 Overview

Indian D2C brands doing ₹5L–₹50L/month in revenue typically run on **Shopify/WooCommerce + Shiprocket**, with 1–3 support personnel manually handling returns across disconnected dashboards.

ReturnFlow automates the entire return lifecycle:
1. **Intake Agent**: Ingests return requests from Shopify/WooCommerce webhooks or the customer self-service portal.
2. **Eligibility Agent**: Reasons over the seller's return policy rules (return window, item condition, excluded hygiene categories, damage photo requirements, fraud abuse limits, and learned edge-case precedents).
3. **Logistics Agent**: Automatically books reverse pickups via Shiprocket and generates AWBs.
4. **Refund Agent**: Dispatches instant refunds via Razorpay/Cashfree, protected behind a human-in-the-loop confirmation gate in v1.
5. **Escalation Agent**: Flags ambiguous disputes to a merchant queue and continuously indexes resolutions into a proprietary **Learned Policy Moat**.

---

## 🏛 Multi-Agent Architecture

```
[Shopify Webhook / Customer Portal]
         │
         ▼
[Agent 1: Intake Agent] ──────► Store structured record (status: intake_complete)
         │
         ▼
[Agent 2: Eligibility Agent] ───► Policy Reasoning Engine + Moat Lookup
         ├──► Approved ───► [Agent 3: Logistics Agent] ──► Shiprocket AWB
         ├──► Rejected ───► Customer WhatsApp Notification (Reason stated)
         └──► Needs Review ──► [Agent 5: Escalation Agent Queue]
                                      │
                                      ▼ [Human Merchant Resolves & Learns Rule]
                                      └──► [Learned Policy Moat Bank]
         │
         ▼ (Warehouse QC Verified)
[Agent 4: Refund Agent] ───────► Human Confirmation Gate ──► Razorpay / Cashfree Txn
```

---

## 🛠 Tech Stack

- **Framework**: Next.js 14 (App Router, Server Actions & API Routes)
- **Language**: TypeScript
- **Styling**: Tailwind CSS & Framer Motion
- **Database**: Dual-mode adapter (Supabase Postgres in production + in-memory store for offline dev/tests)
- **Testing**: Vitest test runner (100% passing unit & edge-case test suite)
- **Logistics**: Shiprocket Reverse Pickup API
- **Payments**: Razorpay & Cashfree Refund APIs
- **Messaging**: WhatsApp Business Cloud API

---

## ⚡ Quickstart

### 1. Install dependencies
```bash
npm install
```

### 2. Environment configuration
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

### 3. Run unit & edge-case test suite
```bash
npm run test
```

### 4. Start local development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) for the marketing landing page & sandbox, or [http://localhost:3000/dashboard](http://localhost:3000/dashboard) for the Seller Operations Dashboard.

---

## 🧪 Test Suite & Edge Cases Covered

- **Intake Normalization**: Shopify `orders/fulfilled` webhooks, WooCommerce payloads, and direct customer self-service submissions.
- **Edge Case 1**: In-window return with tags attached -> Auto-approved.
- **Edge Case 2**: Out-of-window return (e.g. 15 days vs 7 days) -> Auto-rejected with policy reason.
- **Edge Case 3**: Non-returnable hygiene category (e.g. innerwear, swimwear) -> Auto-rejected.
- **Edge Case 4**: Final sale items -> Auto-rejected.
- **Edge Case 5**: Damaged item reported without photo -> Flagged to Escalation Queue.
- **Edge Case 6**: High return frequency customer (>3 returns/mo) -> Flagged for human review.
- **Edge Case 7**: Learned policy moat precedent matching (e.g. transit delay disputes).
- **Logistics**: Shiprocket reverse pickup booking, AWB generation, and pickup lifecycle tracking.
- **Refund Safety Gate**: Execution held until human merchant confirms; reverse shipping fee deduction; idempotency check against duplicate refunds.
- **Escalation Moat**: 1-click human resolution with automatic indexing into the seller's learned intelligence bank.
