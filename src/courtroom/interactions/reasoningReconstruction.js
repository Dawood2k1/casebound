/**
 * Module: src/courtroom/interactions/reasoningReconstruction.js
 *
 * Derives seeded reconstruction cards, proof links, summaries and outcome rules.
 * Seeded ordering is deterministic so replaying a case code reproduces the same final challenge.
 */
function appliesToScenario(definition, progress) {
  const scenarioPackageIds = definition.scenarioPackageIds ?? [];
  return (
    scenarioPackageIds.length === 0 ||
    scenarioPackageIds.includes(progress.scenarioPackageId)
  );
}

function hashText(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function exactSet(left, right) {
  return (
    left.length === right.length &&
    left.every((value) => right.includes(value))
  );
}

export function getReasoningReconstruction(
  caseDefinition,
  progress,
  nodeId,
) {
  const reconstruction = caseDefinition.reasoning?.reconstruction;
  if (!reconstruction?.rendererId) return null;
  if (!reconstruction.nodeIds?.includes(nodeId)) return null;
  return reconstruction;
}

export function getReasoningReconstructionPresentation(
  caseDefinition,
  progress,
  nodeId,
) {
  const reconstruction = getReasoningReconstruction(
    caseDefinition,
    progress,
    nodeId,
  );
  if (!reconstruction) return null;

  return {
    ...reconstruction.presentation,
    rendererId: reconstruction.rendererId,
    simulation: reconstruction.simulation ?? null,
    scenarioPackageId: progress.scenarioPackageId,
  };
}

export function getActiveReconstructionEventCards(
  caseDefinition,
  progress,
) {
  return caseDefinition.reasoning.reconstruction.eventCards.filter(
    (eventCard) => appliesToScenario(eventCard, progress),
  );
}

export function getActiveReconstructionEvidenceLinks(
  caseDefinition,
  progress,
) {
  const activeEventIds = new Set(
    getActiveReconstructionEventCards(caseDefinition, progress).map(
      (eventCard) => eventCard.id,
    ),
  );

  return caseDefinition.reasoning.reconstruction.evidenceLinks.filter(
    (link) =>
      activeEventIds.has(link.eventCardId) &&
      appliesToScenario(link, progress),
  );
}

export function getOrderedReconstructionEventCards(
  caseDefinition,
  progress,
) {
  const slots = caseDefinition.reasoning.reconstruction.slots;
  const cards = [...getActiveReconstructionEventCards(
    caseDefinition,
    progress,
  )].sort(
    (left, right) =>
      hashText(`${progress.seed}:${left.id}`) -
        hashText(`${progress.seed}:${right.id}`) ||
      left.id.localeCompare(right.id),
  );

  const accidentallySolved = cards.every(
    (card, index) => card.correctSlotId === slots[index]?.id,
  );
  if (accidentallySolved && cards.length > 1) {
    return [...cards.slice(1), cards[0]];
  }
  return cards;
}

export function getReasoningReconstructionItems(
  caseDefinition,
  progress,
) {
  const evidenceById = new Map(
    caseDefinition.evidence.map((evidence) => [evidence.id, evidence]),
  );
  const observations = caseDefinition.reasoning.observations
    .filter(
      (observation) =>
        progress.createdObservationIds.includes(observation.id) &&
        appliesToScenario(observation, progress),
    )
    .map((observation) => ({
      ...observation,
      kind: 'observation',
      sourceLabels: observation.sourceEvidenceIds.flatMap((evidenceId) => {
        const evidence = evidenceById.get(evidenceId);
        return evidence ? [evidence.title] : [];
      }),
    }));
  const conclusions = caseDefinition.reasoning.conclusions
    .filter(
      (conclusion) =>
        progress.createdConclusionIds.includes(conclusion.id) &&
        appliesToScenario(conclusion, progress),
    )
    .map((conclusion) => ({
      ...conclusion,
      kind: 'conclusion',
      sourceLabels: [],
    }));

  return [...conclusions, ...observations];
}

export function getCorrectReconstructionEventCardIds(
  caseDefinition,
  progress,
) {
  const placementBySlotId =
    progress.reasoningReconstructionPlacementBySlotId ?? {};
  return getActiveReconstructionEventCards(caseDefinition, progress)
    .filter(
      (eventCard) =>
        placementBySlotId[eventCard.correctSlotId] === eventCard.id,
    )
    .map((eventCard) => eventCard.id);
}

export function getSatisfiedReconstructionEvidenceLinkIds(
  caseDefinition,
  progress,
) {
  const correctEventIds = new Set(
    getCorrectReconstructionEventCardIds(caseDefinition, progress),
  );
  const attachedByEventId =
    progress.reasoningReconstructionEvidenceItemIdsByEventCardId ?? {};

  return getActiveReconstructionEvidenceLinks(caseDefinition, progress)
    .filter(
      (link) =>
        correctEventIds.has(link.eventCardId) &&
        exactSet(
          attachedByEventId[link.eventCardId] ?? [],
          link.itemIds,
        ),
    )
    .map((link) => link.id);
}

export function getReasoningReconstructionSummary(
  caseDefinition,
  progress,
) {
  const eventCards = getActiveReconstructionEventCards(
    caseDefinition,
    progress,
  );
  const evidenceLinks = getActiveReconstructionEvidenceLinks(
    caseDefinition,
    progress,
  );
  const correctEventCardIds = getCorrectReconstructionEventCardIds(
    caseDefinition,
    progress,
  );
  const satisfiedEvidenceLinkIds =
    getSatisfiedReconstructionEvidenceLinkIds(caseDefinition, progress);
  const attachedCount = Object.values(
    progress.reasoningReconstructionEvidenceItemIdsByEventCardId ?? {},
  ).filter((itemIds) => itemIds.length > 0).length;

  return {
    eventCards,
    evidenceLinks,
    correctEventCardIds,
    satisfiedEvidenceLinkIds,
    eventTotal: eventCards.length,
    evidenceLinkTotal: evidenceLinks.length,
    correctEventCount: correctEventCardIds.length,
    satisfiedEvidenceLinkCount: satisfiedEvidenceLinkIds.length,
    attachedCount,
    sequenceComplete:
      eventCards.length > 0 &&
      correctEventCardIds.length === eventCards.length,
  };
}

export function getReasoningReconstructionOutcomeRule(
  caseDefinition,
  progress,
) {
  const reconstruction = caseDefinition.reasoning.reconstruction;
  const correctEventIds = new Set(
    getCorrectReconstructionEventCardIds(caseDefinition, progress),
  );
  const satisfiedLinkIds = new Set(
    getSatisfiedReconstructionEvidenceLinkIds(caseDefinition, progress),
  );

  return [...reconstruction.outcomeRules]
    .filter(
      (rule) =>
        appliesToScenario(rule, progress) &&
        (rule.requiredEventCardIds ?? []).every((eventCardId) =>
          correctEventIds.has(eventCardId),
        ) &&
        (rule.requiredEvidenceLinkIds ?? []).every((linkId) =>
          satisfiedLinkIds.has(linkId),
        ),
    )
    .sort(
      (left, right) =>
        (right.requiredEventCardIds?.length ?? 0) +
          (right.requiredEvidenceLinkIds?.length ?? 0) -
        ((left.requiredEventCardIds?.length ?? 0) +
          (left.requiredEvidenceLinkIds?.length ?? 0)),
    )[0] ?? null;
}
