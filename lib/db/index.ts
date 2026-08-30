import { createClient } from '@supabase/supabase-js';
import { Seller, ReturnRequest, Escalation, AuditLogEntry, PolicyEdgeCase, PolicyRules } from '@/types';
import { mockSellers, mockReturnRequests, mockEscalations, mockAuditLogs, mockEdgeCases } from './mockData';

// Supabase client instance (if configured)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseUrl.includes('your-project') &&
  !supabaseAnonKey.includes('your-supabase')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

// In-memory persistent state for local development / testing / offline mode
class InMemoryStore {
  sellers: Map<string, Seller> = new Map();
  returnRequests: Map<string, ReturnRequest> = new Map();
  escalations: Map<string, Escalation> = new Map();
  auditLogs: AuditLogEntry[] = [];
  edgeCases: PolicyEdgeCase[] = [];

  constructor() {
    this.seed();
  }

  seed() {
    mockSellers.forEach((s) => this.sellers.set(s.id, { ...s }));
    mockReturnRequests.forEach((r) => this.returnRequests.set(r.id, { ...r }));
    mockEscalations.forEach((e) => this.escalations.set(e.id, { ...e }));
    this.auditLogs = [...mockAuditLogs];
    this.edgeCases = [...mockEdgeCases];
  }

  reset() {
    this.sellers.clear();
    this.returnRequests.clear();
    this.escalations.clear();
    this.auditLogs = [];
    this.edgeCases = [];
    this.seed();
  }
}

// Global persistent instance for local server lifecycle
const globalStore: InMemoryStore = (global as any).__RETURNFLOW_STORE__ || new InMemoryStore();
if (process.env.NODE_ENV !== 'production') {
  (global as any).__RETURNFLOW_STORE__ = globalStore;
}

export const db = {
  sellers: {
    get: async (id: string): Promise<Seller | null> => {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.from('sellers').select('*').eq('id', id).single();
        return data as Seller | null;
      }
      return globalStore.sellers.get(id) || null;
    },
    list: async (): Promise<Seller[]> => {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.from('sellers').select('*').order('created_at', { ascending: false });
        return (data || []) as Seller[];
      }
      return Array.from(globalStore.sellers.values());
    },
    save: async (seller: Seller): Promise<Seller> => {
      if (isSupabaseConfigured && supabase) {
        await supabase.from('sellers').upsert(seller);
      }
      globalStore.sellers.set(seller.id, seller);
      return seller;
    },
  },

  returnRequests: {
    get: async (id: string): Promise<ReturnRequest | null> => {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.from('return_requests').select('*').eq('id', id).single();
        return data as ReturnRequest | null;
      }
      return globalStore.returnRequests.get(id) || null;
    },
    list: async (sellerId?: string): Promise<ReturnRequest[]> => {
      if (isSupabaseConfigured && supabase) {
        let query = supabase.from('return_requests').select('*').order('created_at', { ascending: false });
        if (sellerId) query = query.eq('seller_id', sellerId);
        const { data } = await query;
        return (data || []) as ReturnRequest[];
      }
      const list: ReturnRequest[] = Array.from(globalStore.returnRequests.values());
      if (sellerId) {
        return list.filter((r) => r.seller_id === sellerId);
      }
      return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    },
    save: async (request: ReturnRequest): Promise<ReturnRequest> => {
      request.updated_at = new Date().toISOString();
      if (isSupabaseConfigured && supabase) {
        await supabase.from('return_requests').upsert(request);
      }
      globalStore.returnRequests.set(request.id, request);
      return request;
    },
    updateStatus: async (
      id: string,
      status: ReturnRequest['status'],
      updates: Partial<ReturnRequest> = {}
    ): Promise<ReturnRequest | null> => {
      const existing = await db.returnRequests.get(id);
      if (!existing) return null;
      const updated: ReturnRequest = {
        ...existing,
        ...updates,
        status,
        updated_at: new Date().toISOString(),
      };
      return await db.returnRequests.save(updated);
    },
  },

  escalations: {
    get: async (id: string): Promise<Escalation | null> => {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.from('escalations').select('*').eq('id', id).single();
        return data as Escalation | null;
      }
      return globalStore.escalations.get(id) || null;
    },
    list: async (sellerId?: string): Promise<Escalation[]> => {
      if (isSupabaseConfigured && supabase) {
        let query = supabase.from('escalations').select('*').order('created_at', { ascending: false });
        if (sellerId) query = query.eq('seller_id', sellerId);
        const { data } = await query;
        return (data || []) as Escalation[];
      }
      const list: Escalation[] = Array.from(globalStore.escalations.values());
      if (sellerId) return list.filter((e) => e.seller_id === sellerId);
      return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    },
    save: async (escalation: Escalation): Promise<Escalation> => {
      if (isSupabaseConfigured && supabase) {
        await supabase.from('escalations').upsert(escalation);
      }
      globalStore.escalations.set(escalation.id, escalation);
      return escalation;
    },
  },

  auditLog: {
    log: async (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): Promise<AuditLogEntry> => {
      const newEntry: AuditLogEntry = {
        ...entry,
        id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        timestamp: new Date().toISOString(),
      };
      if (isSupabaseConfigured && supabase) {
        await supabase.from('audit_log').insert(newEntry);
      }
      globalStore.auditLogs.unshift(newEntry);
      return newEntry;
    },
    list: async (returnRequestId?: string, sellerId?: string): Promise<AuditLogEntry[]> => {
      if (isSupabaseConfigured && supabase) {
        let query = supabase.from('audit_log').select('*').order('timestamp', { ascending: false });
        if (returnRequestId) query = query.eq('return_request_id', returnRequestId);
        if (sellerId) query = query.eq('seller_id', sellerId);
        const { data } = await query;
        return (data || []) as AuditLogEntry[];
      }
      let list = [...globalStore.auditLogs];
      if (returnRequestId) list = list.filter((a) => a.return_request_id === returnRequestId);
      if (sellerId) list = list.filter((a) => a.seller_id === sellerId);
      return list;
    },
  },

  edgeCases: {
    list: async (sellerId?: string): Promise<PolicyEdgeCase[]> => {
      if (isSupabaseConfigured && supabase) {
        let query = supabase.from('policy_edge_cases').select('*').order('created_at', { ascending: false });
        if (sellerId) query = query.eq('seller_id', sellerId);
        const { data } = await query;
        return (data || []) as PolicyEdgeCase[];
      }
      let list = [...globalStore.edgeCases];
      if (sellerId) list = list.filter((e) => e.seller_id === sellerId);
      return list;
    },
    save: async (edgeCase: Omit<PolicyEdgeCase, 'id' | 'created_at'>): Promise<PolicyEdgeCase> => {
      const newCase: PolicyEdgeCase = {
        ...edgeCase,
        id: `edge_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        created_at: new Date().toISOString(),
      };
      if (isSupabaseConfigured && supabase) {
        await supabase.from('policy_edge_cases').insert(newCase);
      }
      globalStore.edgeCases.unshift(newCase);
      return newCase;
    },
  },

  resetStore: () => {
    globalStore.reset();
  }
};
