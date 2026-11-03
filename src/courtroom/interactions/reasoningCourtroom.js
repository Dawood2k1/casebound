/**
 * Module: src/courtroom/interactions/reasoningCourtroom.js
 *
 * Derives active claims, available proof and witness pressure for cross-examination.
 * Logical relationships are inferred from case-authored argument rules rather than clue IDs in the UI.
 */
function appliesToScenario(item, scenarioPackageId) {
  return (
    !Array.isArray(item.scenarioPackageIds) ||
    item.scenarioPackageIds.length === 0 ||
    item.scenarioPackageIds.includes(scenarioPackageId)
  );
}

function sameItemIds(left, right) {
  return (
    left.length === right.length &&
    left.every((itemId) => right.includes(itemId))
  );
}

export function getReasoningCourtroomPresentation(definition, nodeId) {
  const courtroom = definition.reasoning?.courtroom;
  return courtroom?.nodeIds?.includes(nodeId) ? courtroom : null;
}

export function getReasoningCourtroomPressureProfile(
  definition,
  progress,
  nodeId,
) {
  return (
    definition.reasoning?.courtroom?.pressureProfiles?.find(
      (profile) =>
        profile.nodeId === nodeId &&
        appliesToScenario(profile, progress.scenarioPackageId),
    ) ?? null
  );
}

export function getReasoningCourtroomRound(
  definition,
  progress,
  nodeId,
) {
  return (
    definition.reasoning?.courtroom?.rounds?.find(
      (round) =>
        round.nodeId === nodeId &&
        appliesToScenario(round, progress.scenarioPackageId),
    ) ?? null
  );
}

export function getReasoningCourtroomRule(
  definition,
  progress,
  nodeId,
) {
  const round = getReasoningCourtroomRound(
    definition,
    progress,
    nodeId,
  );

  return (
    round?.rules?.find((rule) =>
      appliesToScenario(rule, progress.scenarioPackageId),
    ) ?? null
  );
}

export function getReasoningClaimForStatement(
  definition,
  progress,
  statementId,
) {
  return (
    definition.reasoning?.claims?.find(
      (claim) =>
        claim.statementId === statementId &&
        appliesToScenario(claim, progress.scenarioPackageId),
    ) ?? null
  );
}

export function getReasoningClaimState(progress, claimId) {
  return progress.reasoningClaimStateById?.[claimId] ?? 'calm';
}

export function getReasoningClaimText(claim, claimState) {
  return claim?.textByState?.[claimState] ?? null;
}

export function inferReasoningRelationship(
  definition,
  progress,
  claim,
  itemIds,
) {
  const directArgument = (claim?.acceptedArguments ?? []).find(
    (argument) =>
      appliesToScenario(argument, progress.scenarioPackageId) &&
      sameItemIds(argument.itemIds, itemIds),
  );
  if (directArgument) return directArgument.relationship;

  const anotherClaimArgument = (definition.reasoning?.claims ?? [])
    .flatMap((candidate) => candidate.acceptedArguments ?? [])
    .find(
      (argument) =>
        appliesToScenario(argument, progress.scenarioPackageId) &&
        sameItemIds(argument.itemIds, itemIds),
    );

  return anotherClaimArgument?.relationship ?? 'directChallenge';
}

export function getRequiredReasoningClaimIds(
  definition,
  progress,
  nodeId,
) {
  return (
    getReasoningCourtroomRule(definition, progress, nodeId)
      ?.requiredClaimIds ?? []
  );
}

export function getReasoningClaimProgress(
  definition,
  progress,
  nodeId,
) {
  const requiredIds = getRequiredReasoningClaimIds(
    definition,
    progress,
    nodeId,
  );
  const completedIds = new Set(
    progress.completedReasoningClaimIds ?? [],
  );

  return {
    completeCount: requiredIds.filter((claimId) =>
      completedIds.has(claimId),
    ).length,
    totalCount: requiredIds.length,
  };
}

export function getReasoningWitnessPressureState(
  definition,
  progress,
  nodeId,
) {
  const requiredIds = getRequiredReasoningClaimIds(
    definition,
    progress,
    nodeId,
  );
  const states = requiredIds.map((claimId) =>
    getReasoningClaimState(progress, claimId),
  );

  if (states.includes('cornered')) return 'cornered';
  if (states.includes('pressed')) return 'pressed';
  return 'calm';
}

export function getReasoningCourtroomItems(definition, progress) {
  const observations = new Map(
    (definition.reasoning?.observations ?? []).map((item) => [
      item.id,
      item,
    ]),
  );
  const conclusions = new Map(
    (definition.reasoning?.conclusions ?? [])
      .filter((item) =>
        appliesToScenario(item, progress.scenarioPackageId),
      )
      .map((item) => [item.id, item]),
  );

  return [
    ...(progress.createdConclusionIds ?? []).flatMap((itemId) => {
      const item = conclusions.get(itemId);
      return item ? [{ ...item, kind: 'conclusion' }] : [];
    }),
    ...(progress.createdObservationIds ?? []).flatMap((itemId) => {
      const item = observations.get(itemId);
      return item ? [{ ...item, kind: 'observation' }] : [];
    }),
  ];
}

export function getReasoningCourtroomSelectionLimit(
  definition,
  progress,
  claim,
) {
  const activeArguments = (claim?.acceptedArguments ?? []).filter(
    (argument) =>
      appliesToScenario(argument, progress.scenarioPackageId),
  );

  return Math.max(
    1,
    ...activeArguments.map((argument) => argument.itemIds.length),
  );
}
