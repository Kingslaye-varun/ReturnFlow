import { db } from '@/lib/db';
import { AgentName } from '@/types';

export interface LogAgentActionParams {
  returnRequestId: string;
  sellerId: string;
  agentName: AgentName;
  action: string;
  inputSummary: string;
  outputSummary: string;
  metadata?: Record<string, any>;
}

export async function logAgentAction({
  returnRequestId,
  sellerId,
  agentName,
  action,
  inputSummary,
  outputSummary,
  metadata = {},
}: LogAgentActionParams) {
  try {
    const entry = await db.auditLog.log({
      return_request_id: returnRequestId,
      seller_id: sellerId,
      agent_name: agentName,
      action,
      input_summary: inputSummary,
      output_summary: outputSummary,
      metadata,
    });
    return entry;
  } catch (error) {
    console.error(`[AuditLog Error] Failed to log action for ${agentName}:`, error);
    return null;
  }
}
