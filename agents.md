# Agents — ReturnFlow Agent Architecture

Do not build a single LLM call that "handles returns." Build a small pipeline of agents with distinct responsibilities and a clear human-escalation policy. This is what makes it agentic rather than a wrapper, and it's what a technical reviewer will actually probe.

## Agent 1 — Intake Agent
- **Trigger:** Shopify/WooCommerce webhook on a return request, or a customer-facing form/WhatsApp message.
- **Job:** Extract order ID, product(s), return reason, photos if provided. Normalize into a structured return record.
- **Output:** A `return_request` row in the database, status = `intake_complete`.

## Agent 2 — Eligibility Agent
- **Job:** Check the request against the *seller's own* return policy — not a hardcoded if/else, but RAG over the seller's uploaded policy document (return window, category exclusions, condition-of-item rules). This is the core differentiator: every seller's rules differ, and this agent has to reason over them, not just pattern-match.
- **Output:** `approved`, `rejected`, or `needs_review`, with a stated reason logged for audit.

## Agent 3 — Logistics Agent
- **Job:** On approval, calls the Shiprocket API to book reverse pickup, generates the AWB, and polls/receives webhook updates on pickup status.
- **Output:** Updates `return_request.status` to `pickup_scheduled` → `picked_up` → `received_at_warehouse`.

## Agent 4 — Refund Agent
- **Job:** Once pickup/receipt is confirmed, triggers the refund via Razorpay/Cashfree against the original payment, logs the transaction ID and amount.
- **Output:** `status = refund_processed`. Sends a WhatsApp confirmation to the customer.

## Agent 5 — Escalation Agent (the safety net)
- **Job:** Anything ambiguous — damaged-item disputes, repeat-return customers, policy edge cases the Eligibility Agent isn't confident about — gets bundled with full context and routed to a human review queue in the dashboard. Never silently auto-resolves an ambiguous case.
- **Why this matters:** Sellers will not adopt a tool that can wrongly refund money with no human checkpoint. This agent is a trust feature, not an afterthought — keep automatic refund-triggering behind a human-confirm step in the MVP even if it makes the demo less impressive. Judges and paying customers both trust a system that shows restraint at the financially risky step.

## State Flow (for LangGraph state machine)

```
intake_complete
   → eligibility_check
       → approved → pickup_scheduled → picked_up → received_at_warehouse → refund_processed → closed
       → rejected → closed (customer notified with reason)
       → needs_review → [HUMAN CHECKPOINT] → approved/rejected (above paths continue)
```

## Database Schema (Supabase/Postgres)

- `sellers` — id, business_name, shopify_store_url, shiprocket_api_key (encrypted), payment_gateway, policy_doc_url, plan_tier, created_at
- `return_requests` — id, seller_id, order_id, customer_name, customer_phone, product(s), reason, photos[], status, eligibility_reason, awb_number, refund_amount, refund_txn_id, created_at, updated_at
- `policy_documents` — id, seller_id, raw_text, embedding_vector (if using pgvector for RAG), uploaded_at
- `escalations` — id, return_request_id, reason, assigned_to, resolved_at, resolution_notes
- `audit_log` — id, return_request_id, agent_name, action, input_summary, output_summary, timestamp (this is the trust/compliance layer — every agent decision gets logged)

## API Integration Notes

- **Shopify Admin API** — webhook on `orders/fulfilled` or a custom return-request app block; REST or GraphQL Admin API to pull order details.
- **WooCommerce REST API** — similar webhook pattern via WooCommerce webhooks for order status changes.
- **Shiprocket API** — REST/JSON, public documentation with a Postman collection at their developer portal; supports reverse pickup booking, AWB generation, and tracking/NDR reporting. Use this rather than integrating Delhivery directly, since Delhivery issues API credentials per-seller individually rather than offering an open self-serve API for third-party platforms.
- **Razorpay/Cashfree** — both expose a refunds endpoint that takes the original `payment_id` and an amount; use whichever gateway a given seller already has configured, since you won't be asking sellers to switch payment providers.
- **WhatsApp Business API** — for status updates ("your return is picked up," "refund processed"); free tier / Cloud API has usage limits worth checking before scaling past pilot customers.
