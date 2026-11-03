/**
 * Module: src/courtroom/interactions/counselAssistance.js
 *
 * Resolves progressive, case-authored hints without knowing any story IDs.
 * Hint use is additive: it records assistance and rank cost but never mutates evidence, claims or outcomes.
 */
function isHintForScenario(hint, scenarioPackageId) {
  const scenarioPackageIds = hint.scenarioPackageIds ?? [];
  return (
    scenarioPackageIds.length === 0 ||
    scenarioPackageIds.includes(scenarioPackageId)
  );
}

function isHintForNode(hint, nodeId) {
  const nodeIds = hint.nodeIds ?? [];
  return nodeIds.length === 0 || nodeIds.includes(nodeId);
}

function isHintTargetComplete(hint, progress) {
  switch (hint.targetType) {
    case 'observation':
      return (progress.createdObservationIds ?? []).includes(hint.targetId);
    case 'conclusion':
      return (progress.createdConclusionIds ?? []).includes(hint.targetId);
    case 'claim':
      return (progress.completedReasoningClaimIds ?? []).includes(hint.targetId);
    case 'reconstruction':
      return progress.submittedReasoningReconstructionId === hint.targetId;
    default:
      return false;
  }
}

export function getRevealedCounselHintLevels(hint, progress) {
  const revealedIds = new Set(progress.revealedCounselHintLevelIds ?? []);
  return hint.levels.filter((level) => revealedIds.has(level.id));
}

export function getCounselAssistancePenalty(definition, progress) {
  return (definition.reasoning?.hints ?? []).reduce((total, hint) => {
    const revealedLevels = getRevealedCounselHintLevels(hint, progress);
    const highestPenalty = revealedLevels.reduce(
      (maximum, level) => Math.max(maximum, level.rankPenalty),
      0,
    );
    return total + highestPenalty;
  }, 0);
}

export function getAvailableCounselHints(definition, progress, nodeId) {
  return (definition.reasoning?.hints ?? []).filter(
    (hint) =>
      isHintForScenario(hint, progress.scenarioPackageId) &&
      isHintForNode(hint, nodeId) &&
      !isHintTargetComplete(hint, progress),
  );
}

export function getNextCounselHintLevel(hint, progress) {
  const revealedIds = new Set(progress.revealedCounselHintLevelIds ?? []);
  return hint.levels.find((level) => !revealedIds.has(level.id)) ?? null;
}

export function revealNextCounselHint(
  definition,
  progress,
  nodeId,
  hintId,
  createdAt = new Date().toISOString(),
) {
  const hint = getAvailableCounselHints(definition, progress, nodeId).find(
    (candidate) => candidate.id === hintId,
  );
  if (!hint) {
    return { progress, hint: null, level: null, complete: true };
  }

  const level = getNextCounselHintLevel(hint, progress);
  if (!level) {
    return { progress, hint, level: null, complete: true };
  }

  const revealedCounselHintLevelIds = [
    ...(progress.revealedCounselHintLevelIds ?? []),
    level.id,
  ];
  const updated = {
    ...progress,
    revealedCounselHintLevelIds,
    decisionHistory: [
      ...progress.decisionHistory,
      {
        id: `${progress.decisionHistory.length + 1}:${progress.currentNodeId}:counsel:${level.id}`,
        nodeId: progress.currentNodeId,
        actionId: `reveal-counsel-hint:${hint.id}:${level.id}`,
        createdAt,
      },
    ],
  };
  const nextProgress = {
    ...updated,
    counselAssistancePenalty: getCounselAssistancePenalty(
      definition,
      updated,
    ),
  };

  return {
    progress: nextProgress,
    hint,
    level,
    complete: getNextCounselHintLevel(hint, nextProgress) === null,
  };
}
