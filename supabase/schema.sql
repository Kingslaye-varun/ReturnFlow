-- ==============================================================================
-- ReturnFlow Core Database Schema for Supabase / PostgreSQL
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. SELLERS TABLE
CREATE TABLE IF NOT EXISTS sellers (
    id TEXT PRIMARY KEY,
    business_name TEXT NOT NULL,
    shopify_store_url TEXT,
    woocommerce_store_url TEXT,
    shiprocket_api_key TEXT,
    payment_gateway TEXT DEFAULT 'razorpay' CHECK (payment_gateway IN ('razorpay', 'cashfree')),
    policy_doc_url TEXT,
    plan_tier TEXT DEFAULT 'pilot' CHECK (plan_tier IN ('pilot', 'standard', 'enterprise')),
    policy_rules JSONB DEFAULT '{
        "return_window_days": 7,
        "allowed_conditions": ["unopened", "tags_attached", "defective"],
        "non_returnable_categories": ["innerwear", "swimwear", "customized", "sale_items"],
        "require_photo_for_damage": true,
        "customer_pays_shipping_if_preference": true,
        "auto_refund_on_delivery": false
    }'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. RETURN REQUESTS TABLE
CREATE TABLE IF NOT EXISTS return_requests (
    id TEXT PRIMARY KEY,
    seller_id TEXT NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    order_id TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    reason TEXT NOT NULL,
    condition TEXT NOT NULL,
    photos TEXT[] DEFAULT ARRAY[]::TEXT[],
    status TEXT NOT NULL DEFAULT 'intake_complete' CHECK (
        status IN (
            'intake_complete',
            'eligibility_checking',
            'approved',
            'rejected',
            'needs_review',
            'pickup_scheduled',
            'picked_up',
            'in_transit',
            'received_at_warehouse',
            'refund_pending_approval',
            'refund_processed',
            'closed'
        )
    ),
    eligibility_reason TEXT,
    confidence_score NUMERIC(3,2) DEFAULT 1.0,
    awb_number TEXT,
    courier_name TEXT,
    tracking_status TEXT,
    refund_amount NUMERIC(10,2) DEFAULT 0,
    refund_txn_id TEXT,
    refund_status TEXT DEFAULT 'pending' CHECK (refund_status IN ('pending', 'approved', 'processed', 'rejected', 'failed')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. POLICY DOCUMENTS TABLE (Raw and parsed documents)
CREATE TABLE IF NOT EXISTS policy_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    seller_id TEXT NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    document_name TEXT NOT NULL,
    raw_text TEXT NOT NULL,
    parsed_rules JSONB NOT NULL DEFAULT '{}'::jsonb,
    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. ESCALATIONS QUEUE TABLE (Human checkpoint for ambiguous cases)
CREATE TABLE IF NOT EXISTS escalations (
    id TEXT PRIMARY KEY,
    return_request_id TEXT NOT NULL REFERENCES return_requests(id) ON DELETE CASCADE,
    seller_id TEXT NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'resolved', 'dismissed')),
    assigned_to TEXT,
    resolution_notes TEXT,
    override_decision TEXT CHECK (override_decision IN ('approved', 'rejected', 'more_info_needed')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    resolved_at TIMESTAMPTZ
);

-- 5. AUDIT LOG TABLE (Compliance & trust trail for every agent action)
CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    return_request_id TEXT NOT NULL REFERENCES return_requests(id) ON DELETE CASCADE,
    seller_id TEXT NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    agent_name TEXT NOT NULL CHECK (
        agent_name IN ('Intake Agent', 'Eligibility Agent', 'Logistics Agent', 'Refund Agent', 'Escalation Agent', 'Human Merchant')
    ),
    action TEXT NOT NULL,
    input_summary TEXT,
    output_summary TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- 6. POLICY EDGE CASES (Learned Moat dataset)
CREATE TABLE IF NOT EXISTS policy_edge_cases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    seller_id TEXT NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    case_title TEXT NOT NULL,
    scenario_description TEXT NOT NULL,
    resolution TEXT NOT NULL,
    learned_rule TEXT NOT NULL,
    source_escalation_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for lightning fast queries
CREATE INDEX IF NOT EXISTS idx_return_requests_seller ON return_requests(seller_id);
CREATE INDEX IF NOT EXISTS idx_return_requests_status ON return_requests(status);
CREATE INDEX IF NOT EXISTS idx_escalations_seller_status ON escalations(seller_id, status);
CREATE INDEX IF NOT EXISTS idx_audit_log_request ON audit_log(return_request_id);
CREATE INDEX IF NOT EXISTS idx_policy_edge_cases_seller ON policy_edge_cases(seller_id);
