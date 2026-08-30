export type ReturnStatus =
  | 'intake_complete'
  | 'eligibility_checking'
  | 'approved'
  | 'rejected'
  | 'needs_review'
  | 'pickup_scheduled'
  | 'picked_up'
  | 'in_transit'
  | 'received_at_warehouse'
  | 'refund_pending_approval'
  | 'refund_processed'
  | 'closed';

export type RefundStatus = 'pending' | 'approved' | 'processed' | 'rejected' | 'failed';

export type AgentName =
  | 'Intake Agent'
  | 'Eligibility Agent'
  | 'Logistics Agent'
  | 'Refund Agent'
  | 'Escalation Agent'
  | 'Human Merchant';

export interface ReturnItem {
  sku: string;
  name: string;
  quantity: number;
  price: number;
  category?: string;
  is_final_sale?: boolean;
}

export interface PolicyRules {
  return_window_days: number;
  allowed_conditions: string[];
  non_returnable_categories: string[];
  require_photo_for_damage: boolean;
  customer_pays_shipping_if_preference: boolean;
  auto_refund_on_delivery: boolean;
  max_returns_per_month?: number;
}

export interface Seller {
  id: string;
  business_name: string;
  shopify_store_url?: string;
  woocommerce_store_url?: string;
  shiprocket_api_key?: string;
  payment_gateway: 'razorpay' | 'cashfree';
  policy_doc_url?: string;
  plan_tier: 'pilot' | 'standard' | 'enterprise';
  policy_rules: PolicyRules;
  created_at: string;
  updated_at: string;
}

export interface ReturnRequest {
  id: string;
  seller_id: string;
  order_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  items: ReturnItem[];
  reason: string;
  condition: string;
  photos: string[];
  status: ReturnStatus;
  eligibility_reason?: string;
  confidence_score?: number;
  awb_number?: string;
  courier_name?: string;
  tracking_status?: string;
  refund_amount: number;
  refund_txn_id?: string;
  refund_status: RefundStatus;
  order_delivered_at?: string;
  customer_return_history_count?: number;
  created_at: string;
  updated_at: string;
}

export interface PolicyDocument {
  id: string;
  seller_id: string;
  document_name: string;
  raw_text: string;
  parsed_rules: Partial<PolicyRules>;
  uploaded_at: string;
}

export interface Escalation {
  id: string;
  return_request_id: string;
  seller_id: string;
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  assigned_to?: string;
  resolution_notes?: string;
  override_decision?: 'approved' | 'rejected' | 'more_info_needed';
  created_at: string;
  resolved_at?: string;
}

export interface AuditLogEntry {
  id: string;
  return_request_id: string;
  seller_id: string;
  agent_name: AgentName;
  action: string;
  input_summary: string;
  output_summary: string;
  metadata?: Record<string, any>;
  timestamp: string;
}

export interface PolicyEdgeCase {
  id: string;
  seller_id: string;
  case_title: string;
  scenario_description: string;
  resolution: string;
  learned_rule: string;
  source_escalation_id?: string;
  created_at: string;
}

export interface EligibilityResult {
  decision: 'approved' | 'rejected' | 'needs_review';
  reason: string;
  confidence: number;
  rule_triggered?: string;
  requires_human_review: boolean;
  edge_case_matched?: boolean;
}
