/**
 * Module: src/courtroom/interactions/reasoningBoard.js
 *
 * Derives board items, validates player connections and reports completion.
 * Scenario filtering occurs before selection so evidence cannot leak between seeded packages.
 */
function appliesToScenario(item, scenarioPackageId) {
  return (
    !Array.isArray(item.scenarioPackageIds) ||
    item.scenarioPackageIds.includes(scenarioPackageId)
  );
}

export function getActiveReasoningConclusions(
  definition,
  scenarioPackageId,
) {
  return (definition.reasoning?.conclusions ?? []).filter((conclusion) =>
    appliesToScenario(conclusion, scenarioPackageId),
  );
}

export function getReasoningBoardPresentation(definition, nodeId) {
  const board = definition.reasoning?.board;
  return board?.nodeIds?.includes(nodeId) ? board : null;
}

export function getReasoningCourtEntryRule(
  definition,
  scenarioPackageId,
) {
  const courtEntry = definition.reasoning?.courtEntry;
  if (!courtEntry) return null;

  const rules = Array.isArray(courtEntry.rules)
    ? courtEntry.rules
    : [
        {
          id: 'default',
          scenarioPackageIds: [],
          minimumConclusionIds: courtEntry.minimumConclusionIds,
        },
      ];

  return (
    rules.find(
      (rule) =>
        !Array.isArray(rule.scenarioPackageIds) ||
        rule.scenarioPackageIds.length === 0 ||
        rule.scenarioPackageIds.includes(scenarioPackageId),
    ) ?? null
  );
}

export function getReasoningBoardItems(definition, progress) {
  const observationById = new Map(
    (definition.reasoning?.observations ?? []).map((observation) => [
      observation.id,
      observation,
    ]),
  );
  const conclusionById = new Map(
    getActiveReasoningConclusions(
      definition,
      progress.scenarioPackageId,
    ).map((conclusion) => [conclusion.id, conclusion]),
  );

  return [
    ...(progress.createdConclusionIds ?? []).flatMap((conclusionId) => {
      const conclusion = conclusionById.get(conclusionId);
      return conclusion
        ? [
            {
              ...conclusion,
              kind: 'conclusion',
            },
          ]
        : [];
    }),
    ...(progress.createdObservationIds ?? []).flatMap((observationId) => {
      const observation = observationById.get(observationId);
      return observation
        ? [
            {
              ...observation,
              kind: 'observation',
            },
          ]
        : [];
    }),
  ];
}

export function getRequiredReasoningConclusionIds(definition, progress) {
  return (
    getReasoningCourtEntryRule(
      definition,
      progress.scenarioPackageId,
    )?.minimumConclusionIds ?? []
  );
}

export function isReasoningBoardComplete(definition, progress) {
  const createdIds = new Set(progress.createdConclusionIds ?? []);
  return getRequiredReasoningConclusionIds(definition, progress).every(
    (conclusionId) => createdIds.has(conclusionId),
  );
}

export function getReasoningBoardSelectionLimit(definition, progress) {
  const createdIds = new Set(progress.createdConclusionIds ?? []);
  const pending = getActiveReasoningConclusions(
    definition,
    progress.scenarioPackageId,
  ).filter((conclusion) => !createdIds.has(conclusion.id));

  return Math.max(
    2,
    ...pending.map((conclusion) => conclusion.inputItemIds.length),
  );
}
