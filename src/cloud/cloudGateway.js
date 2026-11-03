/**
 * Module: src/cloud/cloudGateway.js
 *
 * Translates Casebound cloud operations into the small Supabase query surface used by the provider.
 * Database errors are thrown so the local outbox can retain and retry the affected item.
 */
import { normalizeVerdictStatistics } from './cloudModel';

export function createCloudGateway(client) {
  return {
    async restoreProgress({ userId, caseId, saveKey }) {
      const { data, error } = await client
        .from('casebound_progress')
        .select('snapshot, client_updated_at')
        .eq('user_id', userId)
        .eq('case_id', caseId)
        .eq('save_key', saveKey)
        .maybeSingle();
      if (error) throw error;
      return data?.snapshot ?? null;
    },

    async syncProgress({ userId, item }) {
      const { error } = await client.from('casebound_progress').upsert(
        {
          user_id: userId,
          case_id: item.caseId,
          save_key: item.saveKey,
          snapshot: item.snapshot,
          client_updated_at: item.clientUpdatedAt,
        },
        { onConflict: 'user_id,case_id,save_key' },
      );
      if (error) throw error;
    },

    async submitVerdict({ userId, event }) {
      const { error } = await client.from('casebound_verdict_events').insert({
        event_id: event.eventId,
        user_id: userId,
        case_id: event.caseId,
        outcome_category: event.outcomeCategory,
        completed_at: event.completedAt,
      });
      if (error && error.code !== '23505') throw error;
    },

    async getVerdictStatistics(caseId) {
      const { data, error } = await client.rpc(
        'casebound_verdict_statistics',
        { requested_case_id: caseId },
      );
      if (error) throw error;
      return normalizeVerdictStatistics(data, caseId);
    },
  };
}

