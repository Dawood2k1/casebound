/**
 * Module: src/cloud/supabaseClient.js
 *
 * Creates the optional Supabase client and restores an anonymous authenticated session.
 * Missing public configuration deliberately disables cloud features without affecting gameplay.
 */
import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, processLock } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const supabasePublishableKey =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

export const isCaseboundCloudConfigured = Boolean(
  supabaseUrl?.startsWith('https://') && supabasePublishableKey,
);

let client;
// A save and the verdict card may request an identity concurrently. Share only
// the in-flight operation, not a cached session that could later become stale.
const sessionRequests = new WeakMap();

// Bound each HTTP attempt, including authentication. Unlike a UI-only timeout,
// aborting fetch releases a stalled transport so a later outbox retry can run.
// Preserve a caller's cancellation signal as well as the request options.
export async function fetchWithCloudTimeout(input, options = {}) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  const callerSignal = options.signal;
  if (callerSignal?.aborted) cancel();
  else callerSignal?.addEventListener('abort', cancel);
  const deadline = setTimeout(cancel, 12000);
  try {
    return await fetch(input, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(deadline);
    callerSignal?.removeEventListener('abort', cancel);
  }
}

export function getCaseboundSupabaseClient() {
  if (!isCaseboundCloudConfigured) return null;
  if (client) return client;

  client = createClient(supabaseUrl, supabasePublishableKey, {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      lock: processLock,
    },
    global: {
      fetch: fetchWithCloudTimeout,
      headers: { 'x-client-info': 'casebound-mobile/1.0.0' },
    },
  });

  return client;
}

export async function ensureAnonymousCloudSession(clientOverride) {
  const activeClient = clientOverride ?? getCaseboundSupabaseClient();
  if (!activeClient) return null;
  if (sessionRequests.has(activeClient)) return sessionRequests.get(activeClient);

  const request = (async () => {
    const { data: sessionData, error: sessionError } =
      await activeClient.auth.getSession();
    if (sessionError) throw sessionError;
    if (sessionData.session?.user) return sessionData.session;

    const { data, error } = await activeClient.auth.signInAnonymously();
    if (error) throw error;
    if (!data.session?.user) {
      throw new Error('Anonymous cloud session was not created');
    }
    return data.session;
  })();
  sessionRequests.set(activeClient, request);
  try {
    return await request;
  } finally {
    sessionRequests.delete(activeClient);
  }
}

export async function getExistingCloudSession(clientOverride) {
  const activeClient = clientOverride ?? getCaseboundSupabaseClient();
  if (!activeClient) return null;
  const { data, error } = await activeClient.auth.getSession();
  if (error) throw error;
  return data.session ?? null;
}
