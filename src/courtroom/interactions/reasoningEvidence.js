/**
 * Module: src/courtroom/interactions/reasoningEvidence.js
 *
 * Resolves evidence interactions and the observations they produce.
 * Scenario applicability is checked centrally before any finding reaches the board.
 */
export function getReasoningEvidenceItem(
  definition,
  evidenceId,
  scenarioPackageId,
) {
  return (
    definition.reasoning?.evidenceItems?.find(
      (item) =>
        item.evidenceId === evidenceId &&
        (!Array.isArray(item.scenarioPackageIds) ||
          item.scenarioPackageIds.includes(scenarioPackageId)),
    ) ?? null
  );
}

export function getProducedObservations(definition, evidenceItem) {
  if (!evidenceItem) return [];
  const producedIds = new Set(evidenceItem.producesObservationIds);
  return (definition.reasoning?.observations ?? []).filter((observation) =>
    producedIds.has(observation.id),
  );
}

export function getInterpretationOption(evidenceItem, optionId) {
  return (
    evidenceItem.interaction.options.find(
      (option) => option.id === optionId,
    ) ?? null
  );
}

export function isCorrectInterpretation(evidenceItem, optionId) {
  return evidenceItem.interaction.successOptionId === optionId;
}

export function getHighlightLine(evidenceItem, lineId) {
  return (
    evidenceItem.interaction.lines.find((line) => line.id === lineId) ?? null
  );
}

export function isCorrectHighlight(evidenceItem, lineId) {
  return evidenceItem.interaction.successLineId === lineId;
}

export function isCorrectFactSelection(evidenceItem, selectedFactIds) {
  const requiredIds = evidenceItem.interaction.successFactIds;
  if (selectedFactIds.length !== requiredIds.length) return false;
  const selected = new Set(selectedFactIds);
  return requiredIds.every((factId) => selected.has(factId));
}

export function getReasoningFact(evidenceItem, factId) {
  return evidenceItem.facts.find((fact) => fact.id === factId) ?? null;
}

export function getReasoningTimelineFactIndex(evidenceItem, factId) {
  return evidenceItem.facts.findIndex((fact) => fact.id === factId);
}

export function isCorrectTimelineFact(evidenceItem, factId) {
  return evidenceItem.interaction.successFactId === factId;
}

export function normalizeRotation(rotation) {
  return ((rotation % 360) + 360) % 360;
}

export function stepReasoningRotation(evidenceItem, rotation, direction) {
  const step = evidenceItem.interaction.stepDegrees;
  return normalizeRotation(rotation + step * direction);
}

export function isReasoningRotationSolved(evidenceItem, rotation) {
  return (
    normalizeRotation(rotation) ===
    normalizeRotation(evidenceItem.interaction.targetRotation)
  );
}
