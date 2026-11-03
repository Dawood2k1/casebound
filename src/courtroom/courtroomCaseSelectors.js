/**
 * Module: src/courtroom/courtroomCaseSelectors.js
 *
 * Contains read-only selectors shared by the extracted courtroom phase modules.
 * Selectors derive presentation from the active case and never mutate progress.
 */
import { getActiveReconstructionEventCards } from './interactions/reasoningReconstruction';

export function getScenario(caseDefinition, progress) {
  return caseDefinition.scenarioPackages.find(
    (scenario) => scenario.id === progress.scenarioPackageId,
  );
}

export function getEvidence(caseDefinition, evidenceId) {
  return caseDefinition.evidence.find(
    (evidence) => evidence.id === evidenceId,
  );
}

export function getDiscoveredEvidence(caseDefinition, progress) {
  return caseDefinition.evidence.filter(
    (evidence) => progress.evidenceStateById[evidence.id]?.discovered,
  );
}

export function getInvestigationPresentation(caseDefinition, sceneNodeId) {
  return caseDefinition.investigationPresentation.find(
    (presentation) => presentation.sceneNodeId === sceneNodeId,
  );
}

export function getBriefingPresentation(caseDefinition, nodeId) {
  return caseDefinition.briefingPresentation.find(
    (presentation) => presentation.nodeId === nodeId,
  );
}

export function getPuzzlePresentation(caseDefinition, nodeId) {
  return caseDefinition.puzzlePresentation.find(
    (presentation) => presentation.nodeId === nodeId,
  );
}

export function getScenarioPresentation(caseDefinition, progress) {
  return caseDefinition.scenarioPresentation.find(
    (presentation) =>
      presentation.scenarioPackageId === progress.scenarioPackageId,
  );
}

export function getTestimonyPresentation(caseDefinition, progress, nodeId) {
  const scenarioPresentation = getScenarioPresentation(
    caseDefinition,
    progress,
  );
  const repeatedRound = scenarioPresentation.testimonyRounds?.find(
    (round) => round.nodeId === nodeId,
  );

  if (repeatedRound) return repeatedRound;

  if (scenarioPresentation.testimony?.nodeId === nodeId) {
    return {
      ...scenarioPresentation.testimony,
      challenge: scenarioPresentation.challenge,
    };
  }

  return null;
}

export function getReconstructionPresentation(
  caseDefinition,
  progress,
  nodeId,
) {
  const presentation = caseDefinition.reconstructionPresentation.find(
    (candidate) => candidate.nodeId === nodeId,
  );
  const scenarioPackage = presentation.scenarioPackages.find(
    (candidate) =>
      candidate.scenarioPackageId === progress.scenarioPackageId,
  );
  return { presentation, scenarioPackage };
}

export function getReconstructionStageTotal(caseDefinition, progress) {
  const reasoningReconstruction =
    caseDefinition.reasoning?.reconstruction;
  if (reasoningReconstruction?.rendererId) {
    return getActiveReconstructionEventCards(
      caseDefinition,
      progress,
    ).length;
  }

  for (const presentation of caseDefinition.reconstructionPresentation) {
    const scenarioPackage = presentation.scenarioPackages.find(
      (candidate) =>
        candidate.scenarioPackageId === progress.scenarioPackageId,
    );

    if (scenarioPackage) return scenarioPackage.stages.length;
  }

  return 0;
}

export function getCompletedReconstructionStepCount(
  caseDefinition,
  progress,
) {
  if (caseDefinition.reasoning?.reconstruction?.rendererId) {
    return (
      progress.completedReasoningReconstructionEventCardIds ?? []
    ).length;
  }
  return progress.completedArgumentLinkIds.length;
}
