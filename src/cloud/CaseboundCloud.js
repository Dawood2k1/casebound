/**
 * Module: src/cloud/CaseboundCloud.js
 *
 * Provides local-first progress backup and anonymous verdict synchronisation.
 * Cloud failures must stay non-blocking: queued work remains on-device until a later retry succeeds.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, Platform } from 'react-native';

import { createCloudGateway } from './cloudGateway';
import {
  getCloudPendingCount,
  getProgressCloudKey,
  getVerdictFingerprint,
  parseCloudOutbox,
  queueProgressSnapshot,
  queueVerdictEvent,
  removeProgressSnapshot,
  removeVerdictEvent,
} from './cloudModel';
import {
  ensureAnonymousCloudSession,
  getExistingCloudSession,
  getCaseboundSupabaseClient,
  isCaseboundCloudConfigured,
} from './supabaseClient';

const CLOUD_OUTBOX_KEY = '@casebound/cloud/outbox/v1';
const CLOUD_STATUS_KEY = '@casebound/cloud/status/v1';
const FLUSH_DELAY_MS = 900;

const CloudContext = createContext({
  configured: false,
  status: 'local-only',
  pendingCount: 0,
  lastSyncedAt: null,
  queueProgress: async () => {},
  restoreProgress: async () => null,
  recordVerdict: async () => false,
  getVerdictStatistics: async () => null,
  retry: async () => false,
});

function createStoredStatus(lastSyncedAt) {
  return JSON.stringify({ lastSyncedAt });
}

function parseStoredStatus(raw) {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    return typeof value.lastSyncedAt === 'string'
      ? value.lastSyncedAt
      : null;
  } catch {
    return null;
  }
}

export function CaseboundCloudProvider({ children }) {
  const configured = isCaseboundCloudConfigured;
  const [status, setStatus] = useState(
    configured ? 'connecting' : 'local-only',
  );
  const [pendingCount, setPendingCount] = useState(0);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const lastSyncedAtRef = useRef(null);
  const mountedRef = useRef(true);
  const flushPromiseRef = useRef(null);
  const flushTimerRef = useRef(null);
  const mutationRef = useRef(Promise.resolve());
  const client = useMemo(
    () => (configured ? getCaseboundSupabaseClient() : null),
    [configured],
  );
  const gateway = useMemo(
    () => (client ? createCloudGateway(client) : null),
    [client],
  );

  // Serialising outbox mutations prevents a rapid sequence of clue updates from
  // reading the same stale AsyncStorage snapshot and overwriting one another.
  const writeOutbox = useCallback((mutator) => {
    const operation = mutationRef.current
      .catch(() => undefined)
      .then(async () => {
        const current = parseCloudOutbox(
          await AsyncStorage.getItem(CLOUD_OUTBOX_KEY),
        );
        const next = mutator(current);
        await AsyncStorage.setItem(CLOUD_OUTBOX_KEY, JSON.stringify(next));
        if (mountedRef.current) {
          const count = getCloudPendingCount(next);
          setPendingCount(count);
          if (count > 0) setStatus('queued');
        }
        return next;
      });
    mutationRef.current = operation;
    return operation;
  }, []);

  // Serialize device writes, not network requests. A slow upload must not stop
  // a newer snapshot reaching the durable outbox. Acknowledgements merge into
  // the current queue rather than overwriting it with the earlier upload batch.
  const flush = useCallback(async function flushOutbox() {
    if (!configured || !client || !gateway) return false;
    if (flushPromiseRef.current) return flushPromiseRef.current;

    const operation = mutationRef.current
      .catch(() => undefined)
      .then(async () => {
        if (mountedRef.current) setStatus('syncing');

        try {
          const outbox = parseCloudOutbox(
            await AsyncStorage.getItem(CLOUD_OUTBOX_KEY),
          );
          if (getCloudPendingCount(outbox) === 0) {
            if (mountedRef.current) {
              setPendingCount(0);
              setStatus(lastSyncedAtRef.current ? 'synced' : 'ready');
            }
            return true;
          }

          const session = await ensureAnonymousCloudSession(client);
          if (!session?.user?.id) {
            throw new Error('Cloud session unavailable');
          }
          const userId = session.user.id;

          for (const item of Object.values(outbox.progressByKey)) {
            await gateway.syncProgress({ userId, item });
            await writeOutbox((current) => {
              const key = getProgressCloudKey(item.caseId, item.saveKey);
              // Timestamps alone can collide when two actions share a millisecond.
              // Remove only the exact payload that this request acknowledged.
              if (JSON.stringify(current.progressByKey[key]) !== JSON.stringify(item)) {
                return current;
              }
              return removeProgressSnapshot(current, item.caseId, item.saveKey);
            });
          }

          for (const event of outbox.verdictEvents) {
            await gateway.submitVerdict({ userId, event });
            await writeOutbox((current) => removeVerdictEvent(current, event.eventId));
          }

          const syncedAt = new Date().toISOString();
          await AsyncStorage.setItem(
            CLOUD_STATUS_KEY,
            createStoredStatus(syncedAt),
          );
          lastSyncedAtRef.current = syncedAt;
          await mutationRef.current.catch(() => undefined);
          const remaining = getCloudPendingCount(parseCloudOutbox(
            await AsyncStorage.getItem(CLOUD_OUTBOX_KEY),
          ));
          if (mountedRef.current) {
            setPendingCount(remaining);
            setLastSyncedAt(syncedAt);
            setStatus(remaining > 0 ? 'queued' : 'synced');
            // A debounce may have fired while this batch was busy. Arrange a
            // second batch for progress created during that upload, without a
            // continuous retry loop when the service is offline.
            if (remaining > 0) {
              if (flushTimerRef.current) clearTimeout(flushTimerRef.current);
              flushTimerRef.current = setTimeout(flushOutbox, FLUSH_DELAY_MS);
            }
          }
          return true;
        } catch {
          if (mountedRef.current) setStatus('queued');
          return false;
        }
      });

    flushPromiseRef.current = operation.finally(() => {
      flushPromiseRef.current = null;
    });
    return flushPromiseRef.current;
  }, [client, configured, gateway, writeOutbox]);

  // Debouncing batches the many state changes produced during active play into a
  // quieter background sync without delaying local persistence.
  const scheduleFlush = useCallback(() => {
    if (!configured) return;
    if (flushTimerRef.current) clearTimeout(flushTimerRef.current);
    flushTimerRef.current = setTimeout(() => {
      flush();
    }, FLUSH_DELAY_MS);
  }, [configured, flush]);

  const queueProgress = useCallback(
    async ({ caseId, saveKey, progress }) => {
      if (!configured) return false;
      await writeOutbox((outbox) =>
        queueProgressSnapshot(outbox, {
          caseId,
          saveKey,
          snapshot: progress,
          clientUpdatedAt: new Date().toISOString(),
        }),
      );
      scheduleFlush();
      return true;
    },
    [configured, scheduleFlush, writeOutbox],
  );

  const restoreProgress = useCallback(
    async ({ caseId, saveKey }) => {
      if (!configured || !client || !gateway) return null;
      try {
        const session = await getExistingCloudSession(client);
        if (!session?.user?.id) return null;
        return await gateway.restoreProgress({
          userId: session.user.id,
          caseId,
          saveKey,
        });
      } catch {
        return null;
      }
    },
    [client, configured, gateway],
  );

  const recordVerdict = useCallback(
    async ({ caseId, seed, outcomeId, outcomeCategory, completedAt }) => {
      if (!configured) return false;
      const fingerprint = getVerdictFingerprint({
        caseId,
        seed,
        outcomeId,
        completedAt,
      });
      const event = {
        eventId: Crypto.randomUUID(),
        caseId,
        outcomeCategory,
        completedAt,
      };
      let queued = false;

      await writeOutbox((outbox) => {
        const result = queueVerdictEvent(outbox, fingerprint, event);
        queued = result.queued;
        return result.outbox;
      });
      await flush();
      return queued;
    },
    [configured, flush, writeOutbox],
  );

  const getVerdictStatistics = useCallback(
    async (caseId) => {
      if (!configured || !client || !gateway) return null;
      try {
        await ensureAnonymousCloudSession(client);
        return await gateway.getVerdictStatistics(caseId);
      } catch {
        return null;
      }
    },
    [client, configured, gateway],
  );

  // Restore the previous sync status, establish an anonymous session and retry
  // whenever the app returns to the foreground. None of this gates gameplay.
  useEffect(() => {
    mountedRef.current = true;
    if (!configured) return () => {
      mountedRef.current = false;
    };

    Promise.all([
      AsyncStorage.getItem(CLOUD_OUTBOX_KEY),
      AsyncStorage.getItem(CLOUD_STATUS_KEY),
    ])
      .then(([outboxRaw, statusRaw]) => {
        if (!mountedRef.current) return;
        const count = getCloudPendingCount(parseCloudOutbox(outboxRaw));
        setPendingCount(count);
        lastSyncedAtRef.current = parseStoredStatus(statusRaw);
        setLastSyncedAt(lastSyncedAtRef.current);
        setStatus(count > 0 ? 'queued' : 'connecting');
        flush();
      })
      .catch(() => {
        if (mountedRef.current) setStatus('queued');
      });

    if (Platform.OS !== 'web' && AppState.currentState === 'active') {
      client?.auth.startAutoRefresh();
    }

    const appStateSubscription = AppState.addEventListener(
      'change',
      (nextState) => {
        if (Platform.OS !== 'web') {
          if (nextState === 'active') client?.auth.startAutoRefresh();
          else client?.auth.stopAutoRefresh();
        }
        if (nextState === 'active') flush();
      },
    );

    return () => {
      mountedRef.current = false;
      appStateSubscription.remove();
      if (flushTimerRef.current) clearTimeout(flushTimerRef.current);
      if (Platform.OS !== 'web') client?.auth.stopAutoRefresh();
    };
  }, [client, configured, flush]);

  const value = useMemo(
    () => ({
      configured,
      status,
      pendingCount,
      lastSyncedAt,
      queueProgress,
      restoreProgress,
      recordVerdict,
      getVerdictStatistics,
      retry: flush,
    }),
    [
      configured,
      flush,
      getVerdictStatistics,
      lastSyncedAt,
      pendingCount,
      queueProgress,
      recordVerdict,
      restoreProgress,
      status,
    ],
  );

  return (
    <CloudContext.Provider value={value}>{children}</CloudContext.Provider>
  );
}

export function useCaseboundCloud() {
  return useContext(CloudContext);
}
