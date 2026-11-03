/**
 * Module: src/courtroom/engine.js
 *
 * Implements the deterministic, case-agnostic courtroom state machine.
 * Every mutation returns new progress and enforces availability before applying player actions.
 */
// All scenario selection flows through this deterministic generator. Reusing a
// seed therefore recreates the same culprit package instead of a merely similar case.
function createRng(seed) {
    let state = seed >>> 0;
    return () => {
        state += 0x6d2b79f5;
        let value = state;
        value = Math.imul(value ^ (value >>> 15), value | 1);
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
}
function uniqueAppend(values, value) {
    return values.includes(value) ? values : [...values, value];
}
function uniqueAppendMany(values, additions) {
    return (additions ?? []).reduce((current, value) => uniqueAppend(current, value), values);
}
function createDecision(progress, actionId, createdAt) {
    return {
        id: `${progress.decisionHistory.length + 1}:${progress.currentNodeId}:${actionId}`,
        nodeId: progress.currentNodeId,
        actionId,
        createdAt,
    };
}
function recordDecision(progress, actionId, createdAt) {
    return {
        ...progress,
        decisionHistory: [
            ...progress.decisionHistory,
            createDecision(progress, actionId, createdAt),
        ],
    };
}
// Weighted package selection is kept in the engine so cases describe possible
// variants without implementing their own randomisation rules.
export function selectScenarioPackage(definition, seed) {
    const weightedPackages = definition.scenarioPackages.filter((scenario) => scenario.weight > 0);
    const totalWeight = weightedPackages.reduce((total, scenario) => total + scenario.weight, 0);
    if (weightedPackages.length === 0 || totalWeight <= 0) {
        throw new Error(`${definition.id} has no selectable scenario package`);
    }
    const target = createRng(seed)() * totalWeight;
    let cursor = 0;
    for (const scenario of weightedPackages) {
        cursor += scenario.weight;
        if (target < cursor)
            return scenario;
    }
    return weightedPackages[weightedPackages.length - 1];
}
// A fresh progress object contains the shared state plus only the optional
// reasoning-module fields enabled by this case definition.
export function createCourtroomProgress(definition, seed, startedAt = new Date().toISOString()) {
    const scenario = selectScenarioPackage(definition, seed);
    const flags = Object.fromEntries(scenario.requiredTruthFlags.map((flag) => [flag, true]));
    const reasoningModules = new Set(definition.reasoning?.activeModules ?? [
        'evidence',
        'board',
        'courtroom',
        'reconstruction',
    ]);
    const reasoningProgress = definition.reasoning
        ? {
            ...(reasoningModules.has('evidence')
                ? {
            completedEvidenceInteractionIds: [],
            createdObservationIds: [],
                }
                : {}),
            ...(reasoningModules.has('board')
                ? {
            createdConclusionIds: [],
                }
                : {}),
            ...(reasoningModules.has('courtroom')
                ? {
            reasoningClaimStateById: Object.fromEntries((definition.reasoning.claims ?? []).map((claim) => [claim.id, 'calm'])),
            completedReasoningClaimIds: [],
            acceptedReasoningArgumentIds: [],
            rejectedReasoningArgumentKeys: [],
                }
                : {}),
            ...(reasoningModules.has('reconstruction')
                ? {
            reasoningReconstructionPlacementBySlotId: {},
            reasoningReconstructionEvidenceItemIdsByEventCardId: {},
            reasoningReconstructionSequenceComplete: false,
            completedReasoningReconstructionEventCardIds: [],
            completedReasoningReconstructionEvidenceLinkIds: [],
            submittedReasoningReconstructionId: null,
                }
                : {}),
            // Counsel assistance is optional case data, so its progress remains
            // independent of every reasoning module and never unlocks content.
            revealedCounselHintLevelIds: [],
            counselAssistancePenalty: 0,
        }
        : {};
    return {
        caseId: definition.id,
        seed,
        scenarioPackageId: scenario.id,
        currentNodeId: definition.startNodeId,
        visitedNodeIds: [definition.startNodeId],
        evidenceStateById: Object.fromEntries(definition.evidence.map((evidence) => [
            evidence.id,
            {
                discovered: false,
                examined: false,
                admitted: false,
                rejected: false,
            },
        ])),
        completedPuzzleIds: [],
        pressedStatementIds: [],
        exposedContradictionIds: [],
        completedArgumentLinkIds: [],
        credibility: 60,
        investigationActions: 1,
        flags,
        decisionHistory: [],
        startedAt,
        ...reasoningProgress,
    };
}
// Conditions and effects form the small declarative language used by case data.
// Adding a branch to a case should normally require data, not screen-specific code.
export function evaluateCondition(condition, progress) {
    switch (condition.type) {
        case 'flagEquals':
            return progress.flags[condition.key] === condition.value;
        case 'scenarioPackageIs':
            return progress.scenarioPackageId === condition.scenarioPackageId;
        case 'evidenceDiscovered':
            return Boolean(progress.evidenceStateById[condition.evidenceId]?.discovered);
        case 'evidenceExamined':
            return Boolean(progress.evidenceStateById[condition.evidenceId]?.examined);
        case 'evidenceAdmitted':
            return Boolean(progress.evidenceStateById[condition.evidenceId]?.admitted);
        case 'credibilityAtLeast':
            return progress.credibility >= condition.value;
        case 'actionsAtLeast':
            return progress.investigationActions >= condition.value;
        case 'contradictionExposed':
            return progress.exposedContradictionIds.includes(condition.contradictionId);
        case 'argumentLinksAtLeast':
            return progress.completedArgumentLinkIds.length >= condition.value;
    }
}
export function conditionsMet(conditions, progress) {
    return (conditions ?? []).every((condition) => evaluateCondition(condition, progress));
}
export function applyEffect(progress, effect, sourceNodeId = progress.currentNodeId) {
    switch (effect.type) {
        case 'setFlag':
            return {
                ...progress,
                flags: { ...progress.flags, [effect.key]: effect.value },
            };
        case 'discoverEvidence': {
            const existing = progress.evidenceStateById[effect.evidenceId];
            if (!existing)
                return progress;
            return {
                ...progress,
                evidenceStateById: {
                    ...progress.evidenceStateById,
                    [effect.evidenceId]: {
                        ...existing,
                        discovered: true,
                        sourceNodeId: existing.sourceNodeId ?? sourceNodeId,
                    },
                },
            };
        }
        case 'examineEvidence': {
            const existing = progress.evidenceStateById[effect.evidenceId];
            if (!existing)
                return progress;
            return {
                ...progress,
                evidenceStateById: {
                    ...progress.evidenceStateById,
                    [effect.evidenceId]: {
                        ...existing,
                        discovered: true,
                        examined: true,
                        sourceNodeId: existing.sourceNodeId ?? sourceNodeId,
                    },
                },
            };
        }
        case 'admitEvidence': {
            const existing = progress.evidenceStateById[effect.evidenceId];
            if (!existing)
                return progress;
            return {
                ...progress,
                evidenceStateById: {
                    ...progress.evidenceStateById,
                    [effect.evidenceId]: {
                        ...existing,
                        discovered: true,
                        admitted: true,
                        rejected: false,
                        sourceNodeId: existing.sourceNodeId ?? sourceNodeId,
                    },
                },
            };
        }
        case 'rejectEvidence': {
            const existing = progress.evidenceStateById[effect.evidenceId];
            if (!existing)
                return progress;
            return {
                ...progress,
                evidenceStateById: {
                    ...progress.evidenceStateById,
                    [effect.evidenceId]: {
                        ...existing,
                        admitted: false,
                        rejected: true,
                    },
                },
            };
        }
        case 'changeCredibility':
            return {
                ...progress,
                credibility: Math.max(0, Math.min(100, progress.credibility + effect.amount)),
            };
        case 'changeActions':
            return {
                ...progress,
                investigationActions: Math.max(0, progress.investigationActions + effect.amount),
            };
        case 'exposeContradiction':
            return {
                ...progress,
                exposedContradictionIds: uniqueAppend(progress.exposedContradictionIds, effect.contradictionId),
            };
    }
}
export function applyEffects(progress, effects, sourceNodeId = progress.currentNodeId) {
    return (effects ?? []).reduce((current, effect) => applyEffect(current, effect, sourceNodeId), progress);
}
// Navigation always resolves through registered node IDs; screens never import a
// particular case or choose its next scene themselves.
export function getCurrentCourtroomNode(definition, progress) {
    return definition.nodes.find((node) => node.id === progress.currentNodeId);
}
function enterNode(definition, progress, nodeId) {
    const node = definition.nodes.find((candidate) => candidate.id === nodeId);
    if (!node)
        throw new Error(`Unknown courtroom node: ${nodeId}`);
    if (!conditionsMet(node.availableWhen, progress)) {
        throw new Error(`Courtroom node is not currently available: ${nodeId}`);
    }
    const entered = {
        ...progress,
        currentNodeId: nodeId,
        visitedNodeIds: uniqueAppend(progress.visitedNodeIds, nodeId),
    };
    return applyEffects(entered, node.enterEffects, nodeId);
}
export function getAvailableTransitions(definition, progress) {
    const node = getCurrentCourtroomNode(definition, progress);
    return (node?.transitions ?? []).filter((transition) => conditionsMet(transition.availableWhen, progress));
}
export function chooseTransition(definition, progress, transitionId, createdAt = new Date().toISOString()) {
    const transition = getAvailableTransitions(definition, progress).find((candidate) => candidate.id === transitionId);
    if (!transition) {
        throw new Error(`Transition is not currently available: ${transitionId}`);
    }
    const changed = applyEffects(progress, transition.effects);
    const moved = enterNode(definition, changed, transition.nextNodeId);
    return recordDecision(moved, transition.id, createdAt);
}
export function interactWithSceneObject(progress, node, objectId, createdAt = new Date().toISOString()) {
    const object = node.objects.find((candidate) => candidate.id === objectId);
    if (!object || !conditionsMet(object.availableWhen, progress)) {
        throw new Error(`Scene object is not currently available: ${objectId}`);
    }
    return recordDecision(applyEffects(progress, object.effects, node.id), `scene:${object.id}`, createdAt);
}
export function completeReasoningEvidenceInteraction(definition, progress, node, objectId, evidenceId, createdAt = new Date().toISOString()) {
    const object = node.objects.find((candidate) => candidate.id === objectId);
    if (!object || !conditionsMet(object.availableWhen, progress)) {
        throw new Error(`Scene object is not currently available: ${objectId}`);
    }
    const evidenceItem = definition.reasoning?.evidenceItems.find((candidate) => candidate.evidenceId === evidenceId &&
        (!Array.isArray(candidate.scenarioPackageIds) ||
            candidate.scenarioPackageIds.includes(progress.scenarioPackageId)));
    if (!evidenceItem) {
        throw new Error(`Reasoning evidence interaction is not available: ${evidenceId}`);
    }
    if (!object.effects.some((effect) => effect.evidenceId === evidenceId)) {
        throw new Error(`Reasoning evidence does not match scene object: ${evidenceId}`);
    }
    const completedIds = progress.completedEvidenceInteractionIds ?? [];
    if (completedIds.includes(evidenceItem.interactionId))
        return progress;
    const changed = applyEffects(progress, [
        ...object.effects,
        ...(evidenceItem.completionEffects ?? []),
    ], node.id);
    const completed = {
        ...changed,
        completedEvidenceInteractionIds: uniqueAppend(completedIds, evidenceItem.interactionId),
        createdObservationIds: uniqueAppendMany(progress.createdObservationIds ?? [], evidenceItem.producesObservationIds),
    };
    return recordDecision(completed, `reasoning-evidence:${evidenceItem.interactionId}:complete`, createdAt);
}
// Evidence-board recipes are set comparisons: the order in which a player taps
// the ingredients must not affect whether the conclusion is valid.
function sameReasoningItemIds(left, right) {
    if (left.length !== right.length)
        return false;
    const rightIds = new Set(right);
    return left.every((itemId) => rightIds.has(itemId));
}
function reasoningConclusionApplies(conclusion, scenarioPackageId) {
    return !Array.isArray(conclusion.scenarioPackageIds) ||
        conclusion.scenarioPackageIds.includes(scenarioPackageId);
}
function getReasoningCourtEntryRule(definition, progress) {
    const courtEntry = definition.reasoning?.courtEntry;
    if (!courtEntry)
        return null;
    const rules = Array.isArray(courtEntry.rules)
        ? courtEntry.rules
        : [
            {
                id: 'default',
                scenarioPackageIds: [],
                minimumConclusionIds: courtEntry.minimumConclusionIds,
            },
        ];
    return rules.find((rule) => !Array.isArray(rule.scenarioPackageIds) ||
        rule.scenarioPackageIds.length === 0 ||
        rule.scenarioPackageIds.includes(progress.scenarioPackageId)) ?? null;
}
export function reasoningCourtEntryMet(definition, progress) {
    const rule = getReasoningCourtEntryRule(definition, progress);
    if (!rule)
        return true;
    const createdIds = new Set(progress.createdConclusionIds ?? []);
    return rule.minimumConclusionIds.every((conclusionId) => createdIds.has(conclusionId));
}
export function connectReasoningItems(definition, progress, node, inputItemIds, createdAt = new Date().toISOString()) {
    const board = definition.reasoning?.board;
    if (!board || !board.nodeIds.includes(node.id)) {
        throw new Error(`Reasoning board is not active at node: ${node.id}`);
    }
    const selectedIds = Array.from(new Set(inputItemIds ?? []));
    if (selectedIds.length < 2 || selectedIds.length !== (inputItemIds ?? []).length) {
        throw new Error('Reasoning connection requires at least two unique items');
    }
    const availableIds = new Set([
        ...(progress.createdObservationIds ?? []),
        ...(progress.createdConclusionIds ?? []),
    ]);
    if (selectedIds.some((itemId) => !availableIds.has(itemId))) {
        throw new Error('Reasoning connection contains an unavailable item');
    }
    const conclusion = definition.reasoning.conclusions.find((candidate) => reasoningConclusionApplies(candidate, progress.scenarioPackageId) &&
        sameReasoningItemIds(candidate.inputItemIds, selectedIds));
    if (!conclusion) {
        return { accepted: false, progress };
    }
    if ((progress.createdConclusionIds ?? []).includes(conclusion.id)) {
        return {
            accepted: true,
            alreadyCreated: true,
            conclusionId: conclusion.id,
            progress,
        };
    }
    const completed = {
        ...progress,
        createdConclusionIds: uniqueAppend(progress.createdConclusionIds ?? [], conclusion.id),
    };
    return {
        accepted: true,
        alreadyCreated: false,
        conclusionId: conclusion.id,
        progress: recordDecision(completed, `reasoning-conclusion:${conclusion.id}:complete`, createdAt),
    };
}
export function completeEvidencePuzzle(progress, node, createdAt = new Date().toISOString()) {
    const changed = applyEffects(progress, node.successEffects, node.id);
    const completed = {
        ...changed,
        completedPuzzleIds: uniqueAppend(changed.completedPuzzleIds, node.puzzleId),
    };
    return recordDecision(completed, `puzzle:${node.puzzleId}:complete`, createdAt);
}
// Testimony can evolve as claims are pressed or challenged. This selector returns
// the currently visible wording while preserving the underlying claim identity.
export function getActiveStatements(definition, node, progress) {
    const scenario = definition.scenarioPackages.find((candidate) => candidate.id === progress.scenarioPackageId);
    const configuredStatementIds = node.statementIds.length > 0
        ? node.statementIds
        : scenario?.testimonyStatementIds ?? [];
    const allowedIds = new Set(configuredStatementIds);
    return definition.statements.filter((statement) => allowedIds.has(statement.id) &&
        conditionsMet(statement.availableWhen, progress));
}
export function pressStatement(progress, statement, createdAt = new Date().toISOString()) {
    const changed = applyEffects(progress, statement.pressEffects);
    const pressed = {
        ...changed,
        pressedStatementIds: uniqueAppend(changed.pressedStatementIds, statement.id),
    };
    return recordDecision(pressed, `press:${statement.id}`, createdAt);
}

function reasoningScenarioApplies(item, scenarioPackageId) {
    return !Array.isArray(item.scenarioPackageIds) ||
        item.scenarioPackageIds.length === 0 ||
        item.scenarioPackageIds.includes(scenarioPackageId);
}
function getReasoningCourtroomRound(definition, progress, nodeId) {
    const courtroom = definition.reasoning?.courtroom;
    if (!courtroom || !courtroom.nodeIds.includes(nodeId))
        return null;
    return courtroom.rounds.find((round) => round.nodeId === nodeId &&
        reasoningScenarioApplies(round, progress.scenarioPackageId)) ?? null;
}
function getReasoningCourtroomRule(definition, progress, nodeId) {
    const round = getReasoningCourtroomRound(definition, progress, nodeId);
    return round?.rules.find((rule) => reasoningScenarioApplies(rule, progress.scenarioPackageId)) ?? null;
}
function getReasoningClaimForStatement(definition, progress, statementId) {
    return definition.reasoning?.claims.find((claim) => claim.statementId === statementId &&
        reasoningScenarioApplies(claim, progress.scenarioPackageId)) ?? null;
}
function activeReasoningArguments(claim, scenarioPackageId) {
    return (claim?.acceptedArguments ?? []).filter((argument) => reasoningScenarioApplies(argument, scenarioPackageId));
}
function reasoningItemsAvailable(progress, itemIds) {
    const availableIds = new Set([
        ...(progress.createdObservationIds ?? []),
        ...(progress.createdConclusionIds ?? []),
    ]);
    return itemIds.every((itemId) => availableIds.has(itemId));
}
function reasoningRoundComplete(definition, progress, nodeId) {
    const rule = getReasoningCourtroomRule(definition, progress, nodeId);
    if (!rule)
        return false;
    const completedIds = new Set(progress.completedReasoningClaimIds ?? []);
    return rule.requiredClaimIds.every((claimId) => completedIds.has(claimId));
}
export function pressReasoningClaim(definition, progress, node, statementId, createdAt = new Date().toISOString()) {
    const round = getReasoningCourtroomRound(definition, progress, node.id);
    const statement = getActiveStatements(definition, node, progress).find((candidate) => candidate.id === statementId);
    const claim = getReasoningClaimForStatement(definition, progress, statementId);
    if (!round || !statement || !claim) {
        throw new Error(`Reasoning claim is not active for statement: ${statementId}`);
    }
    const currentState = progress.reasoningClaimStateById?.[claim.id] ?? 'calm';
    if (currentState !== 'calm') {
        return {
            alreadyPressed: true,
            claimId: claim.id,
            claimState: currentState,
            progress,
        };
    }
    const changed = applyEffects(progress, statement.pressEffects);
    const pressed = {
        ...changed,
        pressedStatementIds: uniqueAppend(changed.pressedStatementIds, statement.id),
        reasoningClaimStateById: {
            ...(progress.reasoningClaimStateById ?? {}),
            [claim.id]: 'pressed',
        },
    };
    return {
        alreadyPressed: false,
        claimId: claim.id,
        claimState: 'pressed',
        progress: recordDecision(pressed, `reasoning-press:${claim.id}`, createdAt),
    };
}
export function challengeReasoningClaim(definition, progress, node, statementId, itemIds, relationship, createdAt = new Date().toISOString()) {
    const round = getReasoningCourtroomRound(definition, progress, node.id);
    const rule = getReasoningCourtroomRule(definition, progress, node.id);
    const claim = getReasoningClaimForStatement(definition, progress, statementId);
    if (!round || !rule || !claim || !rule.requiredClaimIds.includes(claim.id)) {
        throw new Error(`Reasoning claim is not challengeable: ${statementId}`);
    }
    const claimState = progress.reasoningClaimStateById?.[claim.id] ?? 'calm';
    if (claimState === 'calm') {
        return { accepted: false, reason: 'pressRequired', confidenceChange: 0, progress };
    }
    const selectedIds = Array.from(new Set(itemIds ?? []));
    if (selectedIds.length === 0 || selectedIds.length !== (itemIds ?? []).length) {
        throw new Error('Reasoning argument requires one or more unique items');
    }
    if (!reasoningItemsAvailable(progress, selectedIds)) {
        throw new Error('Reasoning argument contains an unavailable item');
    }
    if ((progress.completedReasoningClaimIds ?? []).includes(claim.id)) {
        return {
            accepted: true,
            alreadyCompleted: true,
            claimId: claim.id,
            claimState,
            confidenceChange: 0,
            progress,
        };
    }
    const argumentsForClaim = activeReasoningArguments(claim, progress.scenarioPackageId);
    const acceptedArgument = argumentsForClaim.find((argument) => sameReasoningItemIds(argument.itemIds, selectedIds) &&
        argument.relationship === relationship);
    if (acceptedArgument) {
        const response = definition.reasoning.responses.find((candidate) => candidate.id === acceptedArgument.responseId);
        const confidenceChange = definition.reasoning.confidence[acceptedArgument.strength];
        const completedClaimIds = response.nextClaimState === 'cornered'
            ? uniqueAppend(progress.completedReasoningClaimIds ?? [], claim.id)
            : progress.completedReasoningClaimIds ?? [];
        let changed = applyEffect(progress, {
            type: 'changeCredibility',
            amount: confidenceChange,
        });
        changed = {
            ...changed,
            reasoningClaimStateById: {
                ...(progress.reasoningClaimStateById ?? {}),
                [claim.id]: response.nextClaimState,
            },
            completedReasoningClaimIds: completedClaimIds,
            acceptedReasoningArgumentIds: uniqueAppend(progress.acceptedReasoningArgumentIds ?? [], acceptedArgument.id),
        };
        const roundComplete = reasoningRoundComplete(definition, changed, node.id);
        if (roundComplete) {
            changed = enterNode(definition, applyEffects(changed, rule.successEffects, node.id), rule.successNextNodeId);
        }
        return {
            accepted: true,
            alreadyCompleted: false,
            argumentId: acceptedArgument.id,
            claimId: claim.id,
            claimState: response.nextClaimState,
            confidenceChange,
            responseId: response.id,
            responseText: response.text,
            strength: acceptedArgument.strength,
            roundComplete,
            progress: recordDecision(changed, `reasoning-argument:${acceptedArgument.id}:${acceptedArgument.strength}`, createdAt),
        };
    }
    const matchingItemsForClaim = argumentsForClaim.some((argument) => sameReasoningItemIds(argument.itemIds, selectedIds));
    const matchingAnotherClaim = rule.requiredClaimIds.some((claimId) => definition.reasoning.claims.some((candidate) => candidate.id === claimId &&
        candidate.id !== claim.id &&
        activeReasoningArguments(candidate, progress.scenarioPackageId).some((argument) => sameReasoningItemIds(argument.itemIds, selectedIds))));
    const reason = matchingItemsForClaim
        ? 'wrongRelationship'
        : matchingAnotherClaim
            ? 'wrongClaim'
            : 'irrelevant';
    const rejectionKey = `${claim.id}:${[...selectedIds].sort().join('+')}:${relationship}`;
    const repeated = (progress.rejectedReasoningArgumentKeys ?? []).includes(rejectionKey);
    const confidenceKey = reason === 'irrelevant'
        ? repeated
            ? 'repeatedReckless'
            : 'irrelevant'
        : 'misplaced';
    const confidenceChange = definition.reasoning.confidence[confidenceKey];
    const changed = {
        ...applyEffect(progress, {
            type: 'changeCredibility',
            amount: confidenceChange,
        }),
        rejectedReasoningArgumentKeys: uniqueAppend(progress.rejectedReasoningArgumentKeys ?? [], rejectionKey),
    };
    return {
        accepted: false,
        reason,
        confidenceChange,
        repeated,
        progress: recordDecision(changed, `reasoning-argument:${rejectionKey}:rejected`, createdAt),
    };
}
export function presentEvidence(definition, progress, node, statementId, evidenceId, createdAt = new Date().toISOString()) {
    const scenario = definition.scenarioPackages.find((candidate) => candidate.id === progress.scenarioPackageId);
    const configuredRuleIds = node.contradictionRuleIds.length > 0
        ? node.contradictionRuleIds
        : scenario?.contradictionRuleIds ?? [];
    const activeRuleIds = new Set(configuredRuleIds);
    const rule = definition.contradictionRules.find((candidate) => activeRuleIds.has(candidate.id) &&
        candidate.statementId === statementId &&
        candidate.acceptedEvidenceIds.includes(evidenceId) &&
        conditionsMet(candidate.availableWhen, progress) &&
        conditionsMet(candidate.requires, progress));
    if (!rule) {
        const failed = recordDecision(applyEffects(progress, node.failedPresentationEffects), `present:${evidenceId}:to:${statementId}:rejected`, createdAt);
        return { accepted: false, progress: failed };
    }
    const changed = applyEffects(progress, rule.successEffects);
    const moved = enterNode(definition, changed, rule.successNextNodeId);
    return {
        accepted: true,
        contradictionId: rule.id,
        progress: recordDecision(moved, `present:${evidenceId}:to:${statementId}:accepted`, createdAt),
    };
}
export function chooseResourceDecision(definition, progress, node, decisionId, createdAt = new Date().toISOString()) {
    const reasoningBoardNode = definition.reasoning?.board?.nodeIds.includes(node.id);
    if (reasoningBoardNode && !reasoningCourtEntryMet(definition, progress)) {
        throw new Error('Required reasoning conclusions have not been created');
    }
    const decision = node.decisions.find((candidate) => candidate.id === decisionId &&
        conditionsMet(candidate.availableWhen, progress));
    if (!decision) {
        throw new Error(`Resource decision is not available: ${decisionId}`);
    }
    const changed = applyEffects(progress, decision.effects, node.id);
    const moved = enterNode(definition, changed, decision.nextNodeId);
    return recordDecision(moved, `decision:${decision.id}`, createdAt);
}

// Reconstruction definitions may be shared or restricted to the seeded package;
// filtering here prevents evidence from one solution leaking into another.
function reconstructionAppliesToScenario(item, progress) {
    const scenarioPackageIds = item.scenarioPackageIds ?? [];
    return scenarioPackageIds.length === 0 ||
        scenarioPackageIds.includes(progress.scenarioPackageId);
}

function getReasoningReconstructionForNode(definition, progress, node) {
    const reconstruction = definition.reasoning?.reconstruction;
    if (!reconstruction?.rendererId ||
        !reconstruction.nodeIds?.includes(node.id)) {
        throw new Error(`Reasoning reconstruction is not active at node: ${node.id}`);
    }
    if (node.type !== 'argument') {
        throw new Error(`Reasoning reconstruction requires an argument node: ${node.id}`);
    }
    return reconstruction;
}

function getActiveReconstructionEventCards(definition, progress) {
    return definition.reasoning.reconstruction.eventCards.filter((eventCard) => reconstructionAppliesToScenario(eventCard, progress));
}

function getActiveReconstructionEvidenceLinks(definition, progress) {
    const eventIds = new Set(getActiveReconstructionEventCards(definition, progress).map((eventCard) => eventCard.id));
    return definition.reasoning.reconstruction.evidenceLinks.filter((link) => eventIds.has(link.eventCardId) &&
        reconstructionAppliesToScenario(link, progress));
}

function exactValueSet(left, right) {
    return left.length === right.length &&
        left.every((value) => right.includes(value));
}

function getCorrectReconstructionEventIds(definition, progress) {
    const placements = progress.reasoningReconstructionPlacementBySlotId ?? {};
    return getActiveReconstructionEventCards(definition, progress)
        .filter((eventCard) => placements[eventCard.correctSlotId] === eventCard.id)
        .map((eventCard) => eventCard.id);
}

function getSatisfiedReconstructionLinkIds(definition, progress) {
    const correctEventIds = new Set(getCorrectReconstructionEventIds(definition, progress));
    const attachedByEventId = progress.reasoningReconstructionEvidenceItemIdsByEventCardId ?? {};
    return getActiveReconstructionEvidenceLinks(definition, progress)
        .filter((link) => correctEventIds.has(link.eventCardId) &&
        exactValueSet(attachedByEventId[link.eventCardId] ?? [], link.itemIds))
        .map((link) => link.id);
}

function getEarnedReasoningItemIds(definition, progress) {
    const activeObservationIds = definition.reasoning.observations
        .filter((observation) => reconstructionAppliesToScenario(observation, progress))
        .map((observation) => observation.id);
    const activeConclusionIds = definition.reasoning.conclusions
        .filter((conclusion) => reconstructionAppliesToScenario(conclusion, progress))
        .map((conclusion) => conclusion.id);
    return new Set([
        ...progress.createdObservationIds.filter((itemId) => activeObservationIds.includes(itemId)),
        ...progress.createdConclusionIds.filter((itemId) => activeConclusionIds.includes(itemId)),
    ]);
}

function selectReasoningReconstructionOutcomeRule(definition, progress) {
    const reconstruction = definition.reasoning.reconstruction;
    const correctEventIds = new Set(getCorrectReconstructionEventIds(definition, progress));
    const satisfiedLinkIds = new Set(getSatisfiedReconstructionLinkIds(definition, progress));
    return [...reconstruction.outcomeRules]
        .filter((rule) => reconstructionAppliesToScenario(rule, progress) &&
        (rule.requiredEventCardIds ?? []).every((eventCardId) => correctEventIds.has(eventCardId)) &&
        (rule.requiredEvidenceLinkIds ?? []).every((linkId) => satisfiedLinkIds.has(linkId)))
        .sort((left, right) => ((right.requiredEventCardIds?.length ?? 0) +
        (right.requiredEvidenceLinkIds?.length ?? 0)) -
        ((left.requiredEventCardIds?.length ?? 0) +
            (left.requiredEvidenceLinkIds?.length ?? 0)))[0] ?? null;
}

export function placeReasoningReconstructionEvent(definition, progress, node, eventCardId, slotId, createdAt = new Date().toISOString()) {
    const reconstruction = getReasoningReconstructionForNode(definition, progress, node);
    if (progress.submittedReasoningReconstructionId) {
        throw new Error('A submitted reconstruction cannot be changed');
    }
    const eventCard = getActiveReconstructionEventCards(definition, progress)
        .find((candidate) => candidate.id === eventCardId);
    if (!eventCard) {
        throw new Error(`Reconstruction event is not active: ${eventCardId}`);
    }
    if (!reconstruction.slots.some((slot) => slot.id === slotId)) {
        throw new Error(`Unknown reconstruction slot: ${slotId}`);
    }
    const placements = Object.fromEntries(Object.entries(progress.reasoningReconstructionPlacementBySlotId ?? {})
        .filter(([, placedEventId]) => placedEventId !== eventCardId));
    placements[slotId] = eventCardId;
    if (progress.reasoningReconstructionPlacementBySlotId?.[slotId] === eventCardId) {
        return progress;
    }
    return recordDecision({
        ...progress,
        reasoningReconstructionPlacementBySlotId: placements,
        reasoningReconstructionSequenceComplete: false,
        completedReasoningReconstructionEventCardIds: [],
        completedReasoningReconstructionEvidenceLinkIds: [],
    }, `reconstruction-place:${eventCardId}:in:${slotId}`, createdAt);
}

export function confirmReasoningReconstructionSequence(definition, progress, node, createdAt = new Date().toISOString()) {
    const reconstruction = getReasoningReconstructionForNode(definition, progress, node);
    const activeEventCards = getActiveReconstructionEventCards(definition, progress);
    const placementCount = Object.values(progress.reasoningReconstructionPlacementBySlotId ?? {}).length;
    if (placementCount !== reconstruction.slots.length) {
        throw new Error('Every reconstruction slot must contain an event');
    }
    const correctEventCardIds = getCorrectReconstructionEventIds(definition, progress);
    const complete = activeEventCards.length > 0 &&
        correctEventCardIds.length === activeEventCards.length;
    if (!complete) {
        return {
            complete: false,
            correctCount: correctEventCardIds.length,
            totalCount: activeEventCards.length,
            progress,
        };
    }
    const changed = {
        ...progress,
        reasoningReconstructionSequenceComplete: true,
        completedReasoningReconstructionEventCardIds: correctEventCardIds,
    };
    return {
        complete: true,
        correctCount: correctEventCardIds.length,
        totalCount: activeEventCards.length,
        progress: recordDecision(changed, `reconstruction-sequence:${reconstruction.id}:confirmed`, createdAt),
    };
}

export function toggleReasoningReconstructionEvidence(definition, progress, node, eventCardId, itemId, createdAt = new Date().toISOString()) {
    getReasoningReconstructionForNode(definition, progress, node);
    if (!progress.reasoningReconstructionSequenceComplete) {
        throw new Error('The reconstruction sequence must be confirmed first');
    }
    if (progress.submittedReasoningReconstructionId) {
        throw new Error('A submitted reconstruction cannot be changed');
    }
    const eventCard = getActiveReconstructionEventCards(definition, progress)
        .find((candidate) => candidate.id === eventCardId);
    if (!eventCard) {
        throw new Error(`Reconstruction event is not active: ${eventCardId}`);
    }
    if (!getEarnedReasoningItemIds(definition, progress).has(itemId)) {
        throw new Error(`Reconstruction proof was not earned: ${itemId}`);
    }
    const activeLinksForEvent = getActiveReconstructionEvidenceLinks(definition, progress)
        .filter((link) => link.eventCardId === eventCardId);
    const selectionLimit = Math.max(1, ...activeLinksForEvent.map((link) => link.itemIds.length));
    const attachedByEventId = {
        ...(progress.reasoningReconstructionEvidenceItemIdsByEventCardId ?? {}),
    };
    const current = attachedByEventId[eventCardId] ?? [];
    if (current.includes(itemId)) {
        attachedByEventId[eventCardId] = current.filter((candidate) => candidate !== itemId);
    }
    else if (selectionLimit === 1) {
        attachedByEventId[eventCardId] = [itemId];
    }
    else if (current.length < selectionLimit) {
        attachedByEventId[eventCardId] = [...current, itemId];
    }
    else {
        throw new Error(`Reconstruction proof limit reached for event: ${eventCardId}`);
    }
    return recordDecision({
        ...progress,
        reasoningReconstructionEvidenceItemIdsByEventCardId: attachedByEventId,
        completedReasoningReconstructionEvidenceLinkIds: [],
    }, `reconstruction-proof:${eventCardId}:${itemId}`, createdAt);
}

// Final reconstruction is evaluated as a complete theory: sequence first, then
// the evidence links supporting each critical event.
export function submitReasoningReconstruction(definition, progress, node, createdAt = new Date().toISOString()) {
    const reconstruction = getReasoningReconstructionForNode(definition, progress, node);
    if (!progress.reasoningReconstructionSequenceComplete) {
        throw new Error('The reconstruction sequence is not complete');
    }
    if (progress.submittedReasoningReconstructionId === reconstruction.id) {
        return {
            alreadySubmitted: true,
            outcomeId: progress.outcomeId,
            progress,
        };
    }
    const attachedCount = Object.values(progress.reasoningReconstructionEvidenceItemIdsByEventCardId ?? {})
        .filter((itemIds) => itemIds.length > 0).length;
    if (attachedCount === 0) {
        throw new Error('At least one reconstruction event needs attached proof');
    }
    const correctEventCardIds = getCorrectReconstructionEventIds(definition, progress);
    const satisfiedEvidenceLinkIds = getSatisfiedReconstructionLinkIds(definition, progress);
    const outcomeRule = selectReasoningReconstructionOutcomeRule(definition, progress);
    if (!outcomeRule) {
        throw new Error('No reasoning reconstruction outcome is available');
    }
    const changed = {
        ...progress,
        completedReasoningReconstructionEventCardIds: correctEventCardIds,
        completedReasoningReconstructionEvidenceLinkIds: satisfiedEvidenceLinkIds,
        submittedReasoningReconstructionId: reconstruction.id,
        outcomeId: outcomeRule.outcomeId,
    };
    return {
        alreadySubmitted: false,
        outcomeId: outcomeRule.outcomeId,
        outcomeRuleId: outcomeRule.id,
        correctEventCardIds,
        satisfiedEvidenceLinkIds,
        progress: recordDecision(changed, `reconstruction-submit:${reconstruction.id}:${outcomeRule.id}`, createdAt),
    };
}

export function completeArgumentLink(progress, node, linkId, createdAt = new Date().toISOString()) {
    const link = node.validLinks.find((candidate) => candidate.id === linkId &&
        conditionsMet(candidate.availableWhen, progress) &&
        candidate.evidenceIds.every((evidenceId) => progress.evidenceStateById[evidenceId]?.discovered === true));
    if (!link)
        throw new Error(`Argument link is not supported: ${linkId}`);
    const completed = {
        ...progress,
        completedArgumentLinkIds: uniqueAppend(progress.completedArgumentLinkIds, link.id),
    };
    return recordDecision(completed, `argument-link:${link.id}`, createdAt);
}
// Outcomes remain data-driven and are checked in declared priority order, allowing
// strong acquittals, partial victories and failures to share the same engine.
export function resolveOutcome(definition, progress) {
    return [...definition.outcomes]
        .sort((left, right) => right.rank - left.rank)
        .find((outcome) => conditionsMet(outcome.conditions, progress));
}
export function finalizeVerdict(definition, progress, completedAt = new Date().toISOString()) {
    const node = getCurrentCourtroomNode(definition, progress);
    if (node?.type !== 'verdict') {
        throw new Error('A verdict can only be finalised from a verdict node');
    }
    const selectedOutcome = progress.outcomeId
        ? definition.outcomes.find((outcome) => outcome.id === progress.outcomeId)
        : null;
    const outcome = selectedOutcome ?? resolveOutcome(definition, progress);
    if (!outcome)
        throw new Error(`${definition.id} has no resolvable outcome`);
    return { ...progress, completedAt, outcomeId: outcome.id };
}
export function findTransition(transitions, transitionId) {
    return (transitions ?? []).find((transition) => transition.id === transitionId);
}
export function findSceneObject(node, objectId) {
    return node.objects.find((object) => object.id === objectId);
}
