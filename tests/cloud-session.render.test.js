/**
 * QA2 auth-boundary tests. Supabase is a test double; no anonymous users are
 * created remotely. Concurrency matters because saves and totals can start at once.
 */
import { ensureAnonymousCloudSession, fetchWithCloudTimeout, getExistingCloudSession } from '../src/cloud/supabaseClient';

jest.mock('@react-native-async-storage/async-storage', () => ({}));
jest.mock('@supabase/supabase-js', () => ({ createClient: jest.fn(), processLock: jest.fn() }));

const session = { user: { id: 'qa2-owner' } };
function clientWith(existing = null) {
  return { auth: {
    getSession: jest.fn().mockResolvedValue({ data: { session: existing }, error: null }),
    signInAnonymously: jest.fn().mockResolvedValue({ data: { session }, error: null }),
  } };
}

it('reuses the existing owner without another anonymous sign-in', async () => {
  const client = clientWith(session);
  expect(await ensureAnonymousCloudSession(client)).toBe(session);
  expect(client.auth.signInAnonymously).not.toHaveBeenCalled();
});

it('restore checks do not register a replacement user', async () => {
  const client = clientWith();
  expect(await getExistingCloudSession(client)).toBeNull();
  expect(client.auth.signInAnonymously).not.toHaveBeenCalled();
});

it('shares one sign-in between simultaneous progress and statistics requests', async () => {
  const client = clientWith();
  const sessions = await Promise.all([
    ensureAnonymousCloudSession(client), ensureAnonymousCloudSession(client),
  ]);
  expect(sessions).toEqual([session, session]);
  expect(client.auth.signInAnonymously).toHaveBeenCalledTimes(1);
});

it('allows retry after auth failure and does not cache another client identity', async () => {
  const client = clientWith();
  client.auth.signInAnonymously.mockResolvedValueOnce({ data: {}, error: new Error('offline') });
  await expect(ensureAnonymousCloudSession(client)).rejects.toThrow('offline');
  expect(await ensureAnonymousCloudSession(client)).toBe(session);
  const second = clientWith({ user: { id: 'other-owner' } });
  expect((await ensureAnonymousCloudSession(second)).user.id).toBe('other-owner');
});

it('propagates invalid-session and session-store errors without inventing an identity', async () => {
  const client = clientWith();
  client.auth.getSession.mockResolvedValueOnce({ data: {}, error: new Error('store failed') });
  await expect(ensureAnonymousCloudSession(client)).rejects.toThrow('store failed');
  expect(client.auth.signInAnonymously).not.toHaveBeenCalled();
  client.auth.signInAnonymously.mockResolvedValueOnce({ data: { session: null }, error: null });
  await expect(ensureAnonymousCloudSession(client)).rejects.toThrow('session was not created');
});

describe('bounded Supabase transport', () => {
  beforeEach(() => { jest.useFakeTimers(); });
  afterEach(() => { jest.restoreAllMocks(); jest.clearAllTimers(); jest.useRealTimers(); });

  // Mimic native fetch cancellation without sending a request anywhere.
  function stalledFetch() {
    return jest.spyOn(global, 'fetch').mockImplementation((input, { signal }) => new Promise((resolve, reject) => {
      const abort = () => reject(new Error('aborted'));
      if (signal.aborted) abort();
      else signal.addEventListener('abort', abort, { once: true });
    }));
  }

  it('aborts a stalled HTTP attempt and permits the next attempt to succeed', async () => {
    const transport = stalledFetch();
    const request = fetchWithCloudTimeout('https://qa.invalid');
    const rejection = expect(request).rejects.toThrow('aborted');
    await jest.advanceTimersByTimeAsync(12000);
    await rejection;
    transport.mockResolvedValueOnce({ ok: true });
    await expect(fetchWithCloudTimeout('https://qa.invalid')).resolves.toEqual({ ok: true });
    expect(jest.getTimerCount()).toBe(0);
  });

  it.each([true, false])('honours caller cancellation (already aborted: %s)', async (alreadyAborted) => {
    stalledFetch();
    const caller = new AbortController();
    if (alreadyAborted) caller.abort();
    const request = fetchWithCloudTimeout('https://qa.invalid', { signal: caller.signal });
    const rejection = expect(request).rejects.toThrow('aborted');
    if (!alreadyAborted) caller.abort();
    await rejection;
    expect(jest.getTimerCount()).toBe(0);
  });

  it('preserves the request body and removes timers after success', async () => {
    const transport = jest.spyOn(global, 'fetch').mockResolvedValue({ ok: true });
    await fetchWithCloudTimeout('https://qa.invalid', { method: 'POST', body: 'test-only', headers: { 'x-test': 'qa2' } });
    expect(transport).toHaveBeenCalledWith('https://qa.invalid', expect.objectContaining({ method: 'POST', body: 'test-only', headers: { 'x-test': 'qa2' } }));
    expect(jest.getTimerCount()).toBe(0);
  });
});
