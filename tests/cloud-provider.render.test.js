/**
 * QA2: exercise the real cloud provider, outbox and gateway together. Only the
 * device store, UUID source and Supabase transport are controlled. These tests
 * create no real identities or database rows and do not prove deployed RLS.
 */
import React from 'react';
import { act, render } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Text } from 'react-native';
import { CaseboundCloudProvider, useCaseboundCloud } from '../src/cloud/CaseboundCloud';
import { getCaseboundSupabaseClient } from '../src/cloud/supabaseClient';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: { getItem: jest.fn(), setItem: jest.fn() },
}));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'qa2-event-1' }));
jest.mock('../src/cloud/supabaseClient', () => ({
  isCaseboundCloudConfigured: true,
  getCaseboundSupabaseClient: jest.fn(),
  ensureAnonymousCloudSession: (client) => client.session(),
  getExistingCloudSession: (client) => client.existingSession(),
}));

const OUTBOX = '@casebound/cloud/outbox/v1';
const STATUS = '@casebound/cloud/status/v1';
const stored = new Map();
let cloud;
let transport;
let appStateChange;
let subscriptionRemove;

function deferred() {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return { promise, resolve };
}

function Probe() {
  cloud = useCaseboundCloud();
  return <Text>{cloud.status}:{cloud.pendingCount}</Text>;
}

const progress = (step) => ({
  caseId: 'first-objection', saveKey: 'qa2-save',
  progress: { caseId: 'first-objection', seed: 1, currentNodeId: step },
});
const verdict = {
  caseId: 'first-objection', seed: 1, outcomeId: 'clerk-acquittal',
  outcomeCategory: 'acquittal', completedAt: '2026-08-28T10:00:00.000Z',
};
const outbox = () => JSON.parse(stored.get(OUTBOX));
const pendingProgress = () => Object.values(outbox().progressByKey);
async function mount() {
  return render(<CaseboundCloudProvider><Probe /></CaseboundCloudProvider>);
}

beforeEach(() => {
  jest.useFakeTimers();
  stored.clear();
  AsyncStorage.getItem.mockReset().mockImplementation(async (key) => stored.get(key) ?? null);
  AsyncStorage.setItem.mockReset().mockImplementation(async (key, value) => { stored.set(key, value); });
  subscriptionRemove = jest.fn();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((name, handler) => {
    appStateChange = handler;
    return { remove: subscriptionRemove };
  });
  transport = {
    session: jest.fn().mockResolvedValue({ user: { id: 'owner-a' } }),
    existingSession: jest.fn().mockResolvedValue({ user: { id: 'owner-a' } }),
    auth: { startAutoRefresh: jest.fn(), stopAutoRefresh: jest.fn() },
    upsert: jest.fn().mockResolvedValue({ error: null }),
    insert: jest.fn().mockResolvedValue({ error: null }),
    maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
    rpc: jest.fn().mockResolvedValue({ data: [{ total: 2, acquittal: 1, mistrial: 1, conviction: 0 }], error: null }),
    select: jest.fn(), eq: jest.fn(), from: jest.fn(),
  };
  transport.from.mockReturnValue(transport);
  transport.select.mockReturnValue(transport);
  transport.eq.mockReturnValue(transport);
  getCaseboundSupabaseClient.mockReturnValue(transport);
});

afterEach(() => {
  jest.clearAllTimers();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('starts without creating an anonymous account until cloud work is needed', async () => {
  const view = await mount();
  expect(view.getByText('ready:0')).toBeTruthy();
  expect(transport.session).not.toHaveBeenCalled();
  await view.unmount();
  expect(subscriptionRemove).toHaveBeenCalled();
});

it('coalesces rapid snapshots and sends only the latest to its authenticated owner', async () => {
  await mount();
  await act(async () => {
    await Promise.all([cloud.queueProgress(progress('scene')), cloud.queueProgress(progress('board'))]);
  });
  expect(pendingProgress()).toHaveLength(1);
  expect(transport.upsert).not.toHaveBeenCalled();
  await act(async () => { await jest.advanceTimersByTimeAsync(900); });
  expect(transport.upsert).toHaveBeenCalledTimes(1);
  expect(transport.upsert.mock.calls[0][0]).toMatchObject({
    user_id: 'owner-a', snapshot: { currentNodeId: 'board' },
  });
  expect(cloud.pendingCount).toBe(0);
  expect(cloud.status).toBe('synced');
});

it.each(['network', 'authorization'])('retains an unsent snapshot after %s failure and retries on foreground', async (failure) => {
  await mount();
  transport.upsert.mockResolvedValueOnce({ error: { code: failure === 'authorization' ? '42501' : 'OFFLINE' } });
  await act(async () => { await cloud.queueProgress(progress('court')); await cloud.retry(); });
  expect(cloud.status).toBe('queued');
  expect(pendingProgress()).toHaveLength(1);
  await act(async () => { appStateChange('active'); });
  expect(cloud.status).toBe('synced');
  expect(pendingProgress()).toHaveLength(0);
});

it('does not create a new identity just to restore a missing save', async () => {
  await mount();
  transport.existingSession.mockResolvedValueOnce(null);
  let result;
  await act(async () => { result = await cloud.restoreProgress(progress('scene')); });
  expect(result).toBeNull();
  expect(transport.session).not.toHaveBeenCalled();
  expect(transport.select).not.toHaveBeenCalled();
});

it('restores only the requested owner, case and save key and tolerates a rejected read', async () => {
  await mount();
  transport.maybeSingle.mockResolvedValueOnce({ data: { snapshot: { currentNodeId: 'court' } }, error: null });
  let result;
  await act(async () => { result = await cloud.restoreProgress(progress('scene')); });
  expect(result.currentNodeId).toBe('court');
  expect(transport.eq.mock.calls).toEqual([
    ['user_id', 'owner-a'], ['case_id', 'first-objection'], ['save_key', 'qa2-save'],
  ]);
  transport.maybeSingle.mockRejectedValueOnce(new Error('offline'));
  await act(async () => { result = await cloud.restoreProgress(progress('scene')); });
  expect(result).toBeNull();
});

it('keeps one verdict receipt through offline retry, duplicate response and remount', async () => {
  let view = await mount();
  transport.insert.mockRejectedValueOnce(new Error('offline'));
  await act(async () => { await cloud.recordVerdict(verdict); });
  expect(outbox().verdictEvents).toHaveLength(1);
  await view.unmount();
  transport.insert.mockResolvedValueOnce({ error: { code: '23505' } });
  view = await mount();
  expect(outbox().verdictEvents).toHaveLength(0);
  await act(async () => { await cloud.recordVerdict(verdict); });
  expect(transport.insert).toHaveBeenCalledTimes(2);
  // No seed, theory, clue history or name is sent to the aggregate event table.
  expect(Object.keys(transport.insert.mock.calls[0][0]).sort()).toEqual([
    'case_id', 'completed_at', 'event_id', 'outcome_category', 'user_id',
  ]);
  await view.unmount();
});

it('uses only the aggregate RPC for community totals and tolerates failure', async () => {
  await mount();
  let result;
  await act(async () => { result = await cloud.getVerdictStatistics('last-encore'); });
  expect(result.percentages).toEqual({ acquittal: 50, mistrial: 50, conviction: 0 });
  expect(transport.rpc).toHaveBeenCalledWith('casebound_verdict_statistics', { requested_case_id: 'last-encore' });
  expect(transport.from).not.toHaveBeenCalled();
  transport.rpc.mockRejectedValueOnce(new Error('paused'));
  await act(async () => { result = await cloud.getVerdictStatistics('last-encore'); });
  expect(result).toBeNull();
});

it('recovers from corrupt outbox JSON and a failed local queue write', async () => {
  stored.set(OUTBOX, '{bad-json');
  stored.set(STATUS, 'null');
  await mount();
  AsyncStorage.setItem.mockRejectedValueOnce(new Error('disk unavailable'));
  await act(async () => { await expect(cloud.queueProgress(progress('scene'))).rejects.toThrow('disk unavailable'); });
  await act(async () => { await cloud.queueProgress(progress('board')); });
  expect(pendingProgress()[0].snapshot.currentNodeId).toBe('board');
});

it('persists a new snapshot while an earlier upload is still stalled', async () => {
  await mount();
  const upload = deferred();
  transport.upsert.mockReturnValueOnce(upload.promise);
  await act(async () => { await cloud.queueProgress(progress('scene')); });
  let flush;
  await act(async () => { flush = cloud.retry(); });
  let newWriteCompleted = false;
  await act(async () => {
    cloud.queueProgress(progress('board')).then(() => { newWriteCompleted = true; });
  });
  const savedDuringUpload = pendingProgress()[0].snapshot.currentNodeId;
  const completedDuringUpload = newWriteCompleted;
  // Release the controlled request even on a failing assertion: no leaked tasks.
  await act(async () => { upload.resolve({ error: null }); await flush; });
  expect(completedDuringUpload).toBe(true);
  expect(savedDuringUpload).toBe('board');
  expect(pendingProgress()[0].snapshot.currentNodeId).toBe('board');
  await act(async () => { await jest.advanceTimersByTimeAsync(900); });
  expect(transport.upsert.mock.calls.at(-1)[0].snapshot.currentNodeId).toBe('board');
  expect(cloud.pendingCount).toBe(0);
});

it('does not requeue acknowledged items when a later upload fails', async () => {
  await mount();
  await act(async () => {
    await cloud.queueProgress(progress('court'));
    await cloud.queueProgress({ ...progress('theatre'), caseId: 'last-encore', saveKey: 'qa2-theatre' });
  });
  transport.upsert.mockResolvedValueOnce({ error: null }).mockRejectedValueOnce(new Error('offline'));
  await act(async () => { await cloud.retry(); });
  expect(pendingProgress()).toHaveLength(1);
  expect(pendingProgress()[0].caseId).toBe('last-encore');
});
