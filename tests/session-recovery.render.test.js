/**
 * QA1: exercise the real React session lifecycle with deterministic I/O faults.
 * No cloud API is contacted. Deferred operations expose ordering bugs that an
 * always-immediate mock, or a pure JSON helper test, cannot detect.
 */
import { cloud, deferred, resetBoundaries, storage } from './helpers/nativeBoundaries';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-native';
import { getCaseRegistration } from '../src/courtroom/cases/caseRegistry';
import { chooseTransition, createCourtroomProgress } from '../src/courtroom/engine';
import { canRestoreCaseProgress, useCaseSession } from '../src/courtroom/useCaseSession';

const registration = getCaseRegistration('first-objection');
const definition = registration.definition;
const key = registration.storageKey;
const savedProgress = () => chooseTransition(definition,
  createCourtroomProgress(definition, 1, '2026-08-20T12:00:00.000Z'), 'open-archive');
const mount = (options = {}) => renderHook(() => useCaseSession({
  caseDefinition: definition, storageKey: key, ...options,
}));

beforeEach(() => { resetBoundaries(); jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

it('restores local progress before cloud and does not overwrite it with fresh state', async () => {
  const saved = savedProgress();
  storage.set(key, JSON.stringify(saved));
  cloud.configured = true;
  const { result } = await mount();
  expect(result.current.hydrated).toBe(true);
  expect(result.current.progress).toEqual(saved);
  expect(cloud.restoreProgress).not.toHaveBeenCalled();
  expect(JSON.parse(storage.get(key))).toEqual(saved);
});

it('does not save a new game while a local restore is still pending', async () => {
  const read = deferred();
  AsyncStorage.getItem.mockReturnValueOnce(read.promise);
  const { result } = await mount();
  expect(result.current.hydrated).toBe(false);
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  await act(async () => read.resolve(JSON.stringify(savedProgress())));
  expect(result.current.progress.currentNodeId).toBe('archive-scene');
});

it('fills missing optional fields in a pre-reasoning save without losing evidence or decisions', async () => {
  const old = savedProgress();
  delete old.createdConclusionIds;
  delete old.createdObservationIds;
  delete old.completedEvidenceInteractionIds;
  delete old.reasoningClaimStateById;
  delete old.reasoningReconstructionPlacementBySlotId;
  delete old.reasoningReconstructionEvidenceItemIdsByEventCardId;
  delete old.revealedCounselHintLevelIds;
  delete old.counselAssistancePenalty;
  storage.set(key, JSON.stringify(old));
  const { result } = await mount();
  const restored = result.current.progress;
  expect(restored.decisionHistory).toEqual(old.decisionHistory);
  expect(restored.evidenceStateById).toEqual(old.evidenceStateById);
  expect(restored.currentNodeId).toBe(old.currentNodeId);
  expect(restored.reasoningReconstructionPlacementBySlotId).toEqual({});
  expect(restored.reasoningReconstructionEvidenceItemIdsByEventCardId).toEqual({});
  expect(restored.createdConclusionIds).toEqual([]);
  expect(restored.revealedCounselHintLevelIds).toEqual([]);
  expect(restored.counselAssistancePenalty).toBe(0);
});

it.each([
  ['unregistered case', { caseId: 'not-this-case' }],
  ['removed node', { currentNodeId: 'retired-experiment' }],
  ['unknown scenario', { scenarioPackageId: 'foreign-package' }],
  ['invalid evidence container', { evidenceStateById: [] }],
  ['invalid evidence entry', { evidenceStateById: { 'access-log': 'broken' } }],
  ['missing engine list', { visitedNodeIds: null }],
  ['invalid flags', { flags: 'broken' }],
  ['invalid score', { credibility: 'sixty' }],
  ['invalid nested proof list', { reasoningReconstructionEvidenceItemIdsByEventCardId: { 'event-clerk-take-drive': null } }],
])('rejects %s and restores a playable fresh case', async (_, overrides) => {
  const invalid = { ...savedProgress(), ...overrides };
  expect(Boolean(canRestoreCaseProgress(definition, invalid))).toBe(false);
  storage.set(key, JSON.stringify(invalid));
  const { result } = await mount();
  expect(result.current.hydrated).toBe(true);
  expect(result.current.progress.currentNodeId).toBe('briefing');
  expect(result.current.progress.decisionHistory).toEqual([]);
});

it('recovers from malformed JSON without blocking offline play', async () => {
  storage.set(key, '{ unfinished');
  const { result } = await mount();
  expect(result.current.hydrated).toBe(true);
  expect(result.current.progress.currentNodeId).toBe('briefing');
});

it('tries a valid cloud backup when the local JSON is damaged', async () => {
  cloud.configured = true;
  storage.set(key, '{ unfinished');
  const saved = savedProgress();
  cloud.restoreProgress.mockResolvedValue(saved);
  const { result } = await mount();
  expect(result.current.progress).toEqual(saved);
  expect(cloud.restoreProgress).toHaveBeenCalledWith({ caseId: definition.id, saveKey: key });
});

it('stops waiting for cloud and ignores a late restore once local play has begun', async () => {
  cloud.configured = true;
  const response = deferred();
  cloud.restoreProgress.mockReturnValue(response.promise);
  const { result } = await mount();
  expect(result.current.hydrated).toBe(false);
  await act(async () => jest.advanceTimersByTimeAsync(1401));
  expect(result.current.hydrated).toBe(true);
  await act(async () => result.current.setProgress((progress) =>
    chooseTransition(definition, progress, 'open-archive')));
  const local = result.current.progress;
  await act(async () => response.resolve(savedProgress()));
  expect(result.current.progress).toEqual(local);
  expect(JSON.parse(storage.get(key))).toEqual(local);
});

it('does not resurrect or persist a restore after its screen was unmounted', async () => {
  const response = deferred();
  AsyncStorage.getItem.mockReturnValue(response.promise);
  const screen = await mount();
  await screen.unmount();
  await act(async () => response.resolve(JSON.stringify(savedProgress())));
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
});

it('keeps gameplay available when device reads and writes both fail', async () => {
  AsyncStorage.getItem.mockRejectedValue(new Error('device read unavailable'));
  AsyncStorage.setItem.mockRejectedValue(new Error('device full'));
  const { result } = await mount();
  expect(result.current.hydrated).toBe(true);
  await act(async () => result.current.setProgress((progress) =>
    chooseTransition(definition, progress, 'open-archive')));
  expect(result.current.progress.currentNodeId).toBe('archive-scene');
  expect(cloud.queueProgress).not.toHaveBeenCalled();
});

it('serializes slow saves so an older completion cannot roll back a later transition', async () => {
  const writes = [];
  AsyncStorage.setItem.mockImplementation((saveKey, value) => {
    const pending = deferred();
    writes.push({ value, pending });
    return pending.promise.then(() => storage.set(saveKey, value));
  });
  const { result } = await mount({ requestedSeed: 0 });
  await act(async () => result.current.setProgress((progress) =>
    chooseTransition(definition, progress, 'open-archive')));
  // The native boundary must see one outstanding write, not two races.
  expect(writes).toHaveLength(1);
  await act(async () => writes[0].pending.resolve());
  expect(writes).toHaveLength(2);
  await act(async () => writes[1].pending.resolve());
  expect(JSON.parse(storage.get(key))).toEqual(result.current.progress);
  expect(cloud.queueProgress.mock.calls.map(([entry]) => entry.progress.currentNodeId))
    .toEqual(['briefing', 'archive-scene']);
});

it('continues saving after an earlier write fails and a cloud queue rejects', async () => {
  AsyncStorage.setItem.mockRejectedValueOnce(new Error('temporary write failure'));
  cloud.queueProgress.mockRejectedValue(new Error('cloud queue unavailable'));
  const { result } = await mount({ requestedSeed: 0 });
  await act(async () => result.current.setProgress((progress) =>
    chooseTransition(definition, progress, 'open-archive')));
  expect(JSON.parse(storage.get(key)).currentNodeId).toBe('archive-scene');
  expect(result.current.progress.currentNodeId).toBe('archive-scene');
});

it('reopening during a pending save waits for the latest transition rather than restoring an older one', async () => {
  const write = deferred();
  const old = savedProgress();
  storage.set(key, JSON.stringify(old));
  const screen = await mount();
  AsyncStorage.setItem.mockImplementationOnce((saveKey, value) =>
    write.promise.then(() => storage.set(saveKey, value)),
  );
  await act(async () => screen.result.current.restart(0));
  const latest = screen.result.current.progress;
  await screen.unmount();
  const reopened = await mount();
  await act(async () => write.resolve());
  expect(reopened.result.current.progress).toEqual(latest);
  expect(JSON.parse(storage.get(key))).toEqual(latest);
});

it('does not let a stalled cloud enqueue block the next local save', async () => {
  const enqueue = deferred();
  cloud.queueProgress.mockReturnValue(enqueue.promise);
  const { result } = await mount({ requestedSeed: 0 });
  await act(async () => result.current.setProgress((progress) =>
    chooseTransition(definition, progress, 'open-archive')));
  expect(JSON.parse(storage.get(key)).currentNodeId).toBe('archive-scene');
  await act(async () => enqueue.resolve());
});

it('keeps the other case playable and separately saved while this case has a pending write', async () => {
  const firstWrite = deferred();
  AsyncStorage.setItem.mockImplementationOnce((saveKey, value) =>
    firstWrite.promise.then(() => storage.set(saveKey, value)),
  );
  await mount({ requestedSeed: 0 });
  const other = getCaseRegistration('last-encore');
  const second = await mount({
    caseDefinition: other.definition, storageKey: other.storageKey, requestedSeed: 2,
  });
  expect(second.result.current.progress.scenarioPackageId).toBe('counterweight-fraud');
  expect(JSON.parse(storage.get(other.storageKey)).caseId).toBe('last-encore');
  await act(async () => firstWrite.resolve());
  expect(JSON.parse(storage.get(key)).caseId).toBe('first-objection');
  expect(JSON.parse(storage.get(other.storageKey)).seed).toBe(2);
});

it('replay resets decisions and hints while preserving the selected seed', async () => {
  storage.set(key, JSON.stringify(savedProgress()));
  const { result } = await mount();
  await act(async () => result.current.restart(1));
  expect(result.current.progress.scenarioPackageId).toBe('clerk-coverup');
  expect(result.current.progress.currentNodeId).toBe('briefing');
  expect(result.current.progress.decisionHistory).toEqual([]);
  expect(result.current.progress.revealedCounselHintLevelIds).toEqual([]);
  await act(async () => result.current.restart(0));
  expect(result.current.progress.scenarioPackageId).toBe('guard-coverup');
});
