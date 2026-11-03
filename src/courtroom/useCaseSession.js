/**
 * Module: src/courtroom/useCaseSession.js
 *
 * Owns save restoration, local persistence, replay and optional cloud hand-off for one registered case.
 * Local progress is authoritative and remains playable when storage or networking fails.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useCaseboundCloud } from '../cloud/CaseboundCloud';
import { createCourtroomProgress } from './engine';

const CLOUD_RESTORE_TIMEOUT_MS = 1400;

// A save can finish after its screen closes. Share only the pending write per
// storage key, so reopening waits for it instead of restoring an older snapshot.
// Settled entries are removed; different cases never wait on one another.
const pendingLocalSaves = new Map();

function saveProgressInOrder(storageKey, progress) {
  const previous = pendingLocalSaves.get(storageKey) ?? Promise.resolve();
  const saved = previous.catch(() => {}).then(() =>
    AsyncStorage.setItem(storageKey, JSON.stringify(progress)),
  );
  pendingLocalSaves.set(storageKey, saved);
  const release = () => {
    if (pendingLocalSaves.get(storageKey) === saved) {
      pendingLocalSaves.delete(storageKey);
    }
  };
  saved.then(release, release);
  return saved;
}

// A paused or unreachable free-tier backend must not leave the launch screen
// waiting indefinitely; after this deadline the player starts locally.
export async function restoreCloudProgressWithTimeout(
  restore,
  request,
  timeoutMs = CLOUD_RESTORE_TIMEOUT_MS,
) {
  let timer;
  try {
    return await Promise.race([
      restore(request),
      new Promise((resolve) => {
        timer = setTimeout(() => resolve(null), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function createCaseSeed() {
  return Math.floor(Date.now() % 0xffffffff);
}

export function createCaseCode(seed) {
  const raw = Math.abs(seed).toString(36).toUpperCase().padStart(6, '0');
  return `${raw.slice(0, 3)}-${raw.slice(3, 6)}`;
}

export function canRestoreCaseProgress(caseDefinition, value) {
  const isRecord = (entry) =>
    entry !== null && typeof entry === 'object' && !Array.isArray(entry);
  const isStringList = (entry) =>
    Array.isArray(entry) && entry.every((id) => typeof id === 'string');
  const engineLists = [
    'visitedNodeIds', 'completedPuzzleIds', 'pressedStatementIds',
    'exposedContradictionIds', 'completedArgumentLinkIds',
  ];

  // Truthiness alone accepts arrays/strings in place of state maps. Reject
  // unusable core state before any phase reads it; optional older fields are
  // still repaired below. This is corruption recovery, not save anti-cheat.
  return Boolean(
    isRecord(value) &&
    value.caseId === caseDefinition.id &&
    Number.isInteger(value.seed) &&
    caseDefinition.scenarioPackages.some(
      (scenario) => scenario.id === value.scenarioPackageId,
    ) &&
    typeof value.currentNodeId === 'string' &&
    caseDefinition.nodes.some((node) => node.id === value.currentNodeId) &&
    isRecord(value.evidenceStateById) &&
    caseDefinition.evidence.every(({ id }) => {
      const evidence = value.evidenceStateById[id];
      return isRecord(evidence) &&
        ['discovered', 'examined', 'admitted', 'rejected'].every(
          (field) => typeof evidence[field] === 'boolean',
        );
    }) &&
    engineLists.every((field) => isStringList(value[field])) &&
    isRecord(value.flags) &&
    Number.isFinite(value.credibility) &&
    Number.isFinite(value.investigationActions) &&
    (!isRecord(value.reasoningReconstructionEvidenceItemIdsByEventCardId) ||
      Object.values(value.reasoningReconstructionEvidenceItemIdsByEventCardId)
        .every(isStringList)) &&
    Array.isArray(value.decisionHistory)
  );
}

// Older saves may predate individual reasoning modules. Normalisation fills only
// missing fields and preserves every valid decision already made by the player.
export function normalizeRestoredCaseProgress(caseDefinition, value) {
  if (!caseDefinition.reasoning) return value;

  const activeModules = new Set(
    caseDefinition.reasoning.activeModules ?? [
      'evidence',
      'board',
      'courtroom',
      'reconstruction',
    ],
  );

  return {
    ...value,
    revealedCounselHintLevelIds: Array.isArray(
      value.revealedCounselHintLevelIds,
    )
      ? value.revealedCounselHintLevelIds
      : [],
    counselAssistancePenalty: Number.isFinite(
      value.counselAssistancePenalty,
    )
      ? Math.max(0, value.counselAssistancePenalty)
      : 0,
    ...(activeModules.has('evidence')
      ? {
          completedEvidenceInteractionIds: Array.isArray(
            value.completedEvidenceInteractionIds,
          )
            ? value.completedEvidenceInteractionIds
            : [],
          createdObservationIds: Array.isArray(value.createdObservationIds)
            ? value.createdObservationIds
            : [],
        }
      : {}),
    ...(activeModules.has('board')
      ? {
          createdConclusionIds: Array.isArray(value.createdConclusionIds)
            ? value.createdConclusionIds
            : [],
        }
      : {}),
    ...(activeModules.has('courtroom')
      ? {
          reasoningClaimStateById:
            value.reasoningClaimStateById &&
            typeof value.reasoningClaimStateById === 'object' &&
            !Array.isArray(value.reasoningClaimStateById)
              ? value.reasoningClaimStateById
              : Object.fromEntries(
                  (caseDefinition.reasoning.claims ?? []).map((claim) => [
                    claim.id,
                    'calm',
                  ]),
                ),
          completedReasoningClaimIds: Array.isArray(
            value.completedReasoningClaimIds,
          )
            ? value.completedReasoningClaimIds
            : [],
          acceptedReasoningArgumentIds: Array.isArray(
            value.acceptedReasoningArgumentIds,
          )
            ? value.acceptedReasoningArgumentIds
            : [],
          rejectedReasoningArgumentKeys: Array.isArray(
            value.rejectedReasoningArgumentKeys,
          )
            ? value.rejectedReasoningArgumentKeys
            : [],
        }
      : {}),
    ...(activeModules.has('reconstruction')
      ? {
          reasoningReconstructionPlacementBySlotId:
            value.reasoningReconstructionPlacementBySlotId &&
            typeof value.reasoningReconstructionPlacementBySlotId ===
              'object' &&
            !Array.isArray(value.reasoningReconstructionPlacementBySlotId)
              ? value.reasoningReconstructionPlacementBySlotId
              : {},
          reasoningReconstructionEvidenceItemIdsByEventCardId:
            value.reasoningReconstructionEvidenceItemIdsByEventCardId &&
            typeof value.reasoningReconstructionEvidenceItemIdsByEventCardId ===
              'object' &&
            !Array.isArray(
              value.reasoningReconstructionEvidenceItemIdsByEventCardId,
            )
              ? value.reasoningReconstructionEvidenceItemIdsByEventCardId
              : {},
          reasoningReconstructionSequenceComplete:
            value.reasoningReconstructionSequenceComplete === true,
          completedReasoningReconstructionEventCardIds: Array.isArray(
            value.completedReasoningReconstructionEventCardIds,
          )
            ? value.completedReasoningReconstructionEventCardIds
            : [],
          completedReasoningReconstructionEvidenceLinkIds: Array.isArray(
            value.completedReasoningReconstructionEvidenceLinkIds,
          )
            ? value.completedReasoningReconstructionEvidenceLinkIds
            : [],
          submittedReasoningReconstructionId:
            typeof value.submittedReasoningReconstructionId === 'string'
              ? value.submittedReasoningReconstructionId
              : null,
        }
      : {}),
  };
}

export function useCaseSession({
  caseDefinition,
  storageKey,
  requestedSeed,
}) {
  const {
    configured: cloudConfigured,
    queueProgress,
    restoreProgress,
  } = useCaseboundCloud();
  const initialSeed = useRef(
    Number.isInteger(requestedSeed) ? requestedSeed : createCaseSeed(),
  );
  const [progress, setProgress] = useState(() =>
    createCourtroomProgress(caseDefinition, initialSeed.current),
  );
  const [hydrated, setHydrated] = useState(Number.isInteger(requestedSeed));

  // Restore local progress first because it is immediate and authoritative. Cloud
  // restore is a fallback used only when this device has no compatible save.
  useEffect(() => {
    if (Number.isInteger(requestedSeed)) return undefined;
    let mounted = true;

    (async () => {
      try {
        let parsed = null;
        try {
          await pendingLocalSaves.get(storageKey)?.catch(() => {});
          if (!mounted) return;
          const saved = await AsyncStorage.getItem(storageKey);
          parsed = saved ? JSON.parse(saved) : null;
        } catch {
          // A damaged/unreadable local file must not skip a usable cloud backup.
        }
        if (canRestoreCaseProgress(caseDefinition, parsed)) {
          if (mounted) {
            setProgress(
              normalizeRestoredCaseProgress(caseDefinition, parsed),
            );
          }
          return;
        }

        if (cloudConfigured) {
          const restored = await restoreCloudProgressWithTimeout(
            restoreProgress,
            { caseId: caseDefinition.id, saveKey: storageKey },
          );
          if (canRestoreCaseProgress(caseDefinition, restored) && mounted) {
            const normalized = normalizeRestoredCaseProgress(
              caseDefinition,
              restored,
            );
            setProgress(normalized);
            // The hydrated persistence effect writes this same snapshot once.
          }
        }
      } catch {
        // Local or cloud restore must never block a new playable case.
      } finally {
        if (mounted) setHydrated(true);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [
    caseDefinition,
    cloudConfigured,
    restoreProgress,
    requestedSeed,
    storageKey,
  ]);

  // Persist every hydrated transition locally, then enqueue the same snapshot for
  // opportunistic cloud backup. Failure of either path never mutates game state.
  useEffect(() => {
    if (!hydrated) return;
    // Keep native writes in transition order. Cloud hand-off is deliberately
    // outside this queue so a slow network cannot block the next local save.
    const saved = saveProgressInOrder(storageKey, progress);
    saved
      .then(() =>
        queueProgress({
          caseId: caseDefinition.id,
          saveKey: storageKey,
          progress,
        }),
      )
      .catch(() => {
        // The case stays playable in memory if device storage is unavailable.
      });
  }, [
    caseDefinition.id,
    hydrated,
    progress,
    queueProgress,
    storageKey,
  ]);

  const restart = useCallback((seed) => {
    setProgress(createCourtroomProgress(caseDefinition, seed));
    setHydrated(true);
  }, [caseDefinition]);

  return {
    hydrated,
    progress,
    setProgress,
    restart,
  };
}
