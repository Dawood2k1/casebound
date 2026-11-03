/**
 * Module: src/courtroom/validation.js
 *
 * Validates complete case definitions and every cross-reference before play.
 * Strict validation prevents malformed scenario data from reaching the generic runtime.
 */
// Small shape helpers keep the hundreds of cross-reference checks below readable
// and ensure error messages point to the author-facing data path.
function duplicateIds(values) {
    const seen = new Set();
    const duplicates = new Set();
    for (const value of values) {
        if (seen.has(value))
            duplicates.add(value);
        seen.add(value);
    }
    return [...duplicates];
}
function isPercentage(value) {
    return typeof value === 'string' && /^\d+(?:\.\d+)?%$/.test(value);
}
function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
}
function getTestimonyPresentationRounds(presentation) {
    if (Array.isArray(presentation.testimonyRounds)) {
        return presentation.testimonyRounds;
    }
    if (presentation.testimony) {
        return [
            {
                ...presentation.testimony,
                challenge: presentation.challenge,
            },
        ];
    }
    return [];
}
const reasoningEvidenceRoles = new Set([
    'essential',
    'supporting',
    'optional',
    'redHerring',
]);
const reasoningEvidenceRenderers = new Set([
    'interpretRecord',
    'highlightPhrase',
    'documentTarget',
    'linkFacts',
    'scrubTimeline',
    'rotateMatch',
]);
const reasoningModules = new Set([
    'evidence',
    'board',
    'courtroom',
    'reconstruction',
]);
const reasoningBoardRenderers = new Set([
    'connectItems',
    'spatialConnections',
]);
const reasoningConnectionRenderers = new Set(['combineItems']);
const reasoningCourtroomRenderers = new Set([
    'buildArgument',
    'breakpointTrial',
]);
const reasoningReconstructionRenderers = new Set([
    'buildTimeline',
    'liveSimulation',
]);
const reasoningRelationships = new Set([
    'doesNotProve',
    'contradicts',
    'happenedLater',
    'sourceUnreliable',
]);
const reasoningArgumentStrengths = new Set(['strong', 'incomplete']);
const reasoningHypothesisEffects = new Set([
    'supports',
    'weakens',
    'excludes',
]);
const reasoningClaimStates = new Set(['calm', 'pressed', 'cornered']);
const reasoningHintTargetTypes = new Set([
    'observation',
    'conclusion',
    'claim',
    'reconstruction',
]);
/**
 * Validate the optional R1 reasoning contract without activating it.
 *
 * A released case that does not declare `reasoning` keeps the existing engine
 * and player behaviour. A case may activate modules incrementally; every
 * active relationship is still checked without teaching shared renderers
 * scenario-specific IDs.
 */
export function validateReasoningCase(definition) {
    const reasoning = definition.reasoning;
    if (reasoning === undefined)
        return [];
    const issues = [];
    const add = (path, message) => issues.push({ path, message });
    if (!reasoning || typeof reasoning !== 'object' || Array.isArray(reasoning)) {
        add('reasoning', 'Reasoning contract must be an object');
        return issues;
    }
    if (reasoning.schemaVersion !== 1) {
        add('reasoning.schemaVersion', 'Reasoning schema version must be 1');
    }
    const activeModuleValues = reasoning.activeModules ?? [
        'evidence',
        'board',
        'courtroom',
        'reconstruction',
    ];
    if (!Array.isArray(activeModuleValues) || activeModuleValues.length === 0) {
        add('reasoning.activeModules', 'Reasoning active modules must be a non-empty array');
    }
    for (const duplicate of duplicateIds(Array.isArray(activeModuleValues) ? activeModuleValues : [])) {
        add('reasoning.activeModules', `Duplicate reasoning module: ${duplicate}`);
    }
    for (const moduleId of Array.isArray(activeModuleValues) ? activeModuleValues : []) {
        if (!reasoningModules.has(moduleId)) {
            add('reasoning.activeModules', `Unknown reasoning module: ${moduleId}`);
        }
    }
    const activeModules = new Set(Array.isArray(activeModuleValues) ? activeModuleValues : []);
    if (!activeModules.has('evidence')) {
        add('reasoning.activeModules', 'Reasoning evidence must be the first active module');
    }
    const reasoningArray = (field, required = false) => {
        const value = reasoning[field];
        if (value === undefined && !required)
            return [];
        if (!Array.isArray(value)) {
            add(`reasoning.${field}`, 'Reasoning section must be an array');
            return [];
        }
        if (required && value.length === 0) {
            add(`reasoning.${field}`, 'Reasoning section must not be empty');
        }
        return value;
    };
    const evidenceItems = reasoningArray('evidenceItems', activeModules.has('evidence'));
    const observations = reasoningArray('observations', activeModules.has('evidence'));
    const conclusions = reasoningArray('conclusions', activeModules.has('board'));
    const hypotheses = reasoningArray('hypotheses', activeModules.has('board'));
    const responses = reasoningArray('responses', activeModules.has('courtroom'));
    const claims = reasoningArray('claims', activeModules.has('courtroom'));
    const hints = reasoningArray('hints');
    const evidenceIds = new Set((definition.evidence ?? []).map((item) => item.id));
    const statementIds = new Set((definition.statements ?? []).map((item) => item.id));
    const characterIds = new Set((definition.characters ?? []).map((item) => item.id));
    const scenarioIds = new Set((definition.scenarioPackages ?? []).map((item) => item.id));
    const outcomeIds = new Set((definition.outcomes ?? []).map((item) => item.id));
    const contradictionIds = new Set((definition.contradictionRules ?? []).map((item) => item.id));
    const nodeById = new Map((definition.nodes ?? []).map((item) => [item.id, item]));
    const observationIds = new Set(observations.map((item) => item.id));
    const conclusionIds = new Set(conclusions.map((item) => item.id));
    const responseIds = new Set(responses.map((item) => item.id));
    const claimIds = new Set(claims.map((item) => item.id));
    const reasoningItemIds = new Set([...observationIds, ...conclusionIds]);
    const board = reasoning.board;
    if (!board || typeof board !== 'object' || Array.isArray(board)) {
        if (activeModules.has('board')) {
            add('reasoning.board', 'Reasoning board must be an object');
        }
    }
    else {
        if (!reasoningBoardRenderers.has(board.rendererId)) {
            add('reasoning.board', `Unknown reasoning board renderer: ${board.rendererId}`);
        }
        if (!Array.isArray(board.nodeIds) || board.nodeIds.length === 0) {
            add('reasoning.board', 'Reasoning board requires at least one node');
        }
        for (const duplicate of duplicateIds(board.nodeIds ?? [])) {
            add('reasoning.board', `Duplicate reasoning board node: ${duplicate}`);
        }
        for (const nodeId of board.nodeIds ?? []) {
            if (nodeById.get(nodeId)?.type !== 'resourceDecision') {
                add('reasoning.board', `Reasoning board node must be a resource decision: ${nodeId}`);
            }
        }
        for (const field of [
            'eyebrow',
            'title',
            'instructionTitle',
            'instructionText',
            'progressLabel',
            'progressHint',
            'readyLabel',
            'selectionTitle',
            'emptySelectionText',
            'itemsTitle',
            'conclusionsTitle',
            'conclusionKicker',
            'connectLabel',
            'courtActionLabel',
            'incorrectTitle',
            'incorrectText',
            'alreadyConnectedText',
            'selectionLimitText',
            'completeTitle',
            'completeText',
        ]) {
            if (!isNonEmptyString(board[field])) {
                add('reasoning.board', `Reasoning board requires non-empty ${field}`);
            }
        }
        if (board.rendererId === 'spatialConnections' &&
            (!Number.isInteger(board.connectionSize) || board.connectionSize < 2)) {
            add('reasoning.board', 'Spatial reasoning board requires a connection size of at least two');
        }
        if (board.requiredSourceLocationCount !== undefined &&
            (!Number.isInteger(board.requiredSourceLocationCount) ||
                board.requiredSourceLocationCount < 2)) {
            add('reasoning.board', 'Cross-location reasoning requires at least two source locations');
        }
    }
    const courtroom = reasoning.courtroom;
    if (!courtroom || typeof courtroom !== 'object' || Array.isArray(courtroom)) {
        if (activeModules.has('courtroom')) {
            add('reasoning.courtroom', 'Reasoning courtroom must be an object');
        }
    }
    else {
        if (!reasoningCourtroomRenderers.has(courtroom.rendererId)) {
            add('reasoning.courtroom', `Unknown reasoning courtroom renderer: ${courtroom.rendererId}`);
        }
        if (!Array.isArray(courtroom.nodeIds) || courtroom.nodeIds.length === 0) {
            add('reasoning.courtroom', 'Reasoning courtroom requires at least one node');
        }
        for (const duplicate of duplicateIds(courtroom.nodeIds ?? [])) {
            add('reasoning.courtroom', `Duplicate reasoning courtroom node: ${duplicate}`);
        }
        for (const nodeId of courtroom.nodeIds ?? []) {
            if (nodeById.get(nodeId)?.type !== 'testimony') {
                add('reasoning.courtroom', `Reasoning courtroom node must be testimony: ${nodeId}`);
            }
        }
        for (const field of [
            'eyebrow',
            'instructionTitle',
            'instructionText',
            'contextTitle',
            'contextText',
            'pressTitle',
            'pressText',
            'completedTitle',
            'completedText',
            'progressLabel',
            'progressHint',
            'progressCompleteText',
            'builderLabel',
            'claimLabel',
            'proofLabel',
            'proofPlaceholder',
            'relationshipPlaceholder',
            'itemsLabel',
            'relationshipsLabel',
            'presentLabel',
            'selectionLimitText',
            'pressRequiredTitle',
            'pressRequiredText',
            'wrongRelationshipTitle',
            'wrongRelationshipText',
            'wrongClaimTitle',
            'wrongClaimText',
            'irrelevantTitle',
            'irrelevantText',
            'repeatedIrrelevantText',
            'incompleteTitle',
            'strongTitle',
            'continueLabel',
            'finishLabel',
        ]) {
            if (!isNonEmptyString(courtroom[field])) {
                add('reasoning.courtroom', `Reasoning courtroom requires non-empty ${field}`);
            }
        }
        if (!Array.isArray(courtroom.relationshipOptions) || courtroom.relationshipOptions.length === 0) {
            add('reasoning.courtroom', 'Reasoning courtroom requires relationship options');
        }
        for (const duplicate of duplicateIds((courtroom.relationshipOptions ?? []).map((option) => option.id))) {
            add('reasoning.courtroom', `Duplicate courtroom relationship: ${duplicate}`);
        }
        for (const option of courtroom.relationshipOptions ?? []) {
            if (!reasoningRelationships.has(option.id)) {
                add('reasoning.courtroom', `Unknown courtroom relationship: ${option.id}`);
            }
            if (!isNonEmptyString(option.label) || !isNonEmptyString(option.description)) {
                add('reasoning.courtroom', 'Every courtroom relationship requires a label and description');
            }
        }
        if (courtroom.pressureProfiles !== undefined &&
            !Array.isArray(courtroom.pressureProfiles)) {
            add('reasoning.courtroom', 'Courtroom pressure profiles must be an array');
        }
        for (const duplicate of duplicateIds((courtroom.pressureProfiles ?? []).map((profile) => profile.id))) {
            add('reasoning.courtroom', `Duplicate courtroom pressure profile: ${duplicate}`);
        }
        for (const profile of courtroom.pressureProfiles ?? []) {
            const profilePath = `reasoning.courtroom.pressureProfiles.${profile.id}`;
            if (!isNonEmptyString(profile.id)) {
                add(profilePath, 'Courtroom pressure profile requires an ID');
            }
            if (!courtroom.nodeIds?.includes(profile.nodeId)) {
                add(profilePath, `Pressure profile uses an unregistered node: ${profile.nodeId}`);
            }
            if (!characterIds.has(profile.witnessId)) {
                add(profilePath, `Unknown pressure-profile witness: ${profile.witnessId}`);
            }
            else if (!nodeById.get(profile.nodeId)?.witnessIds?.includes(profile.witnessId)) {
                add(profilePath, `Pressure-profile witness is not assigned to node: ${profile.witnessId}`);
            }
            for (const scenarioId of profile.scenarioPackageIds ?? []) {
                if (!scenarioIds.has(scenarioId)) {
                    add(profilePath, `Unknown pressure-profile scenario: ${scenarioId}`);
                }
            }
            for (const state of reasoningClaimStates) {
                if (!isNonEmptyString(profile.states?.[state]?.label) ||
                    !isNonEmptyString(profile.states?.[state]?.reaction)) {
                    add(profilePath, `Pressure profile requires ${state} label and reaction`);
                }
            }
            if (profile.reveal !== undefined) {
                if (!profile.reveal ||
                    typeof profile.reveal !== 'object' ||
                    Array.isArray(profile.reveal)) {
                    add(profilePath, 'Pressure-profile reveal must be an object');
                }
                else {
                    for (const field of ['kicker', 'title', 'text']) {
                        if (!isNonEmptyString(profile.reveal[field])) {
                            add(profilePath, `Pressure-profile reveal requires non-empty ${field}`);
                        }
                    }
                }
            }
        }
        if (!Array.isArray(courtroom.rounds) || courtroom.rounds.length === 0) {
            add('reasoning.courtroom', 'Reasoning courtroom requires at least one round');
        }
        const courtroomRuleIds = [];
        for (const round of courtroom.rounds ?? []) {
            const roundPath = `reasoning.courtroom.rounds.${round.nodeId}`;
            if (!courtroom.nodeIds?.includes(round.nodeId)) {
                add(roundPath, `Courtroom round uses an unregistered node: ${round.nodeId}`);
            }
            for (const scenarioId of round.scenarioPackageIds ?? []) {
                if (!scenarioIds.has(scenarioId)) {
                    add(roundPath, `Unknown courtroom round scenario: ${scenarioId}`);
                }
            }
            if (!Array.isArray(round.rules) || round.rules.length === 0) {
                add(roundPath, 'Courtroom round requires at least one rule');
            }
            for (const rule of round.rules ?? []) {
                const rulePath = `${roundPath}.rules.${rule.id}`;
                courtroomRuleIds.push(rule.id);
                if (!isNonEmptyString(rule.id)) {
                    add(rulePath, 'Courtroom rule requires an ID');
                }
                for (const scenarioId of rule.scenarioPackageIds ?? []) {
                    if (!scenarioIds.has(scenarioId)) {
                        add(rulePath, `Unknown courtroom rule scenario: ${scenarioId}`);
                    }
                }
                if (!Array.isArray(rule.requiredClaimIds) || rule.requiredClaimIds.length === 0) {
                    add(rulePath, 'Courtroom rule requires at least one claim');
                }
                for (const duplicate of duplicateIds(rule.requiredClaimIds ?? [])) {
                    add(rulePath, `Duplicate required courtroom claim: ${duplicate}`);
                }
                for (const claimId of rule.requiredClaimIds ?? []) {
                    if (!claimIds.has(claimId)) {
                        add(rulePath, `Unknown required courtroom claim: ${claimId}`);
                    }
                }
                if (!nodeById.has(rule.successNextNodeId)) {
                    add(rulePath, `Unknown courtroom success node: ${rule.successNextNodeId}`);
                }
                if (!Array.isArray(rule.successEffects)) {
                    add(rulePath, 'Courtroom success effects must be an array');
                }
                for (const effect of rule.successEffects ?? []) {
                    if (['admitEvidence', 'examineEvidence', 'discoverEvidence'].includes(effect.type)) {
                        if (!evidenceIds.has(effect.evidenceId)) {
                            add(rulePath, `Unknown courtroom success evidence: ${effect.evidenceId}`);
                        }
                    }
                    else if (effect.type === 'exposeContradiction') {
                        if (!contradictionIds.has(effect.contradictionId)) {
                            add(rulePath, `Unknown courtroom contradiction: ${effect.contradictionId}`);
                        }
                    }
                    else if (effect.type === 'setFlag') {
                        if (!isNonEmptyString(effect.key)) {
                            add(rulePath, 'Courtroom success flag requires a key');
                        }
                    }
                    else {
                        add(rulePath, `Unsupported courtroom success effect: ${effect.type}`);
                    }
                }
            }
        }
        for (const duplicate of duplicateIds(courtroomRuleIds)) {
            add('reasoning.courtroom', `Duplicate courtroom rule id: ${duplicate}`);
        }
    }
    for (const [path, ids] of [
        ['reasoning.evidenceItems', evidenceItems.map((item) => item.evidenceId)],
        ['reasoning.evidenceInteractions', evidenceItems.map((item) => item.interactionId)],
        ['reasoning.observations', observations.map((item) => item.id)],
        ['reasoning.conclusions', conclusions.map((item) => item.id)],
        ['reasoning.hypotheses', hypotheses.map((item) => item.id)],
        ['reasoning.responses', responses.map((item) => item.id)],
        ['reasoning.claims', claims.map((item) => item.id)],
        ['reasoning.hints', hints.map((item) => item.id)],
    ]) {
        for (const duplicate of duplicateIds(ids)) {
            add(path, `Duplicate reasoning id: ${duplicate}`);
        }
    }
    for (const duplicate of duplicateIds([
        ...observations.map((item) => item.id),
        ...conclusions.map((item) => item.id),
    ])) {
        add('reasoning.items', `Observation and conclusion IDs collide: ${duplicate}`);
    }
    const producedObservationIds = new Set();
    const observationProducerById = new Map();
    for (const entry of evidenceItems) {
        const path = `reasoning.evidenceItems.${entry.evidenceId}`;
        if (!evidenceIds.has(entry.evidenceId)) {
            add(path, `Unknown reasoning evidence: ${entry.evidenceId}`);
        }
        if (!reasoningEvidenceRoles.has(entry.role)) {
            add(path, `Unknown evidence role: ${entry.role}`);
        }
        if (!isNonEmptyString(entry.interactionId)) {
            add(path, 'Reasoning evidence requires an interaction ID');
        }
        if (!reasoningEvidenceRenderers.has(entry.interactionRendererId)) {
            add(path, `Unknown reasoning evidence renderer: ${entry.interactionRendererId}`);
        }
        for (const scenarioId of entry.scenarioPackageIds ?? []) {
            if (!scenarioIds.has(scenarioId)) {
                add(path, `Unknown reasoning evidence scenario: ${scenarioId}`);
            }
        }
        if (!Array.isArray(entry.facts) || entry.facts.length === 0) {
            add(path, 'Reasoning evidence requires at least one raw fact');
        }
        for (const duplicate of duplicateIds((entry.facts ?? []).map((fact) => fact.id))) {
            add(path, `Duplicate raw fact id: ${duplicate}`);
        }
        for (const fact of entry.facts ?? []) {
            if (!isNonEmptyString(fact.id) ||
                !isNonEmptyString(fact.label) ||
                !isNonEmptyString(fact.value)) {
                add(path, 'Every raw fact requires a non-empty ID, label and value');
            }
        }
        const interaction = entry.interaction;
        if (!interaction ||
            typeof interaction !== 'object' ||
            Array.isArray(interaction)) {
            add(path, 'Reasoning evidence requires interaction data');
        }
        else {
            for (const field of [
                'eyebrow',
                'title',
                'instruction',
                'prompt',
                'incorrectText',
            ]) {
                if (!isNonEmptyString(interaction[field])) {
                    add(path, `Reasoning interaction requires non-empty ${field}`);
                }
            }
            if (entry.interactionRendererId === 'interpretRecord') {
                if (!Array.isArray(interaction.options) ||
                    interaction.options.length < 2) {
                    add(path, 'Record interpretation requires at least two options');
                }
                for (const duplicate of duplicateIds((interaction.options ?? []).map((option) => option.id))) {
                    add(path, `Duplicate interpretation option: ${duplicate}`);
                }
                for (const option of interaction.options ?? []) {
                    if (!isNonEmptyString(option.id) ||
                        !isNonEmptyString(option.label)) {
                        add(path, 'Every interpretation option requires an ID and label');
                    }
                }
                if (!(interaction.options ?? []).some((option) => option.id === interaction.successOptionId)) {
                    add(path, `Unknown successful interpretation: ${interaction.successOptionId}`);
                }
            }
            if (['highlightPhrase', 'documentTarget'].includes(entry.interactionRendererId)) {
                if (!Array.isArray(interaction.lines) ||
                    interaction.lines.length < 2) {
                    add(path, 'Phrase highlighting requires at least two lines');
                }
                for (const duplicate of duplicateIds((interaction.lines ?? []).map((line) => line.id))) {
                    add(path, `Duplicate highlight line: ${duplicate}`);
                }
                for (const line of interaction.lines ?? []) {
                    if (!isNonEmptyString(line.id) ||
                        !isNonEmptyString(line.text)) {
                        add(path, 'Every highlight line requires an ID and text');
                    }
                }
                if (!(interaction.lines ?? []).some((line) => line.id === interaction.successLineId)) {
                    add(path, `Unknown successful highlight: ${interaction.successLineId}`);
                }
            }
            if (entry.interactionRendererId === 'linkFacts') {
                if (!Array.isArray(interaction.successFactIds) ||
                    interaction.successFactIds.length < 2) {
                    add(path, 'Fact connection requires at least two successful facts');
                }
                for (const duplicate of duplicateIds(interaction.successFactIds ?? [])) {
                    add(path, `Duplicate successful fact: ${duplicate}`);
                }
                const factIds = new Set((entry.facts ?? []).map((fact) => fact.id));
                for (const factId of interaction.successFactIds ?? []) {
                    if (!factIds.has(factId)) {
                        add(path, `Unknown successful fact: ${factId}`);
                    }
                }
            }
            if (entry.interactionRendererId === 'scrubTimeline') {
                const factIds = new Set((entry.facts ?? []).map((fact) => fact.id));
                if (!factIds.has(interaction.successFactId)) {
                    add(path, `Unknown successful timeline fact: ${interaction.successFactId}`);
                }
                if (interaction.startFactId !== undefined &&
                    !factIds.has(interaction.startFactId)) {
                    add(path, `Unknown starting timeline fact: ${interaction.startFactId}`);
                }
            }
            if (entry.interactionRendererId === 'rotateMatch') {
                for (const field of ['initialRotation', 'targetRotation', 'stepDegrees']) {
                    if (!Number.isFinite(interaction[field])) {
                        add(path, `Rotation interaction requires finite ${field}`);
                    }
                }
                if (Number.isFinite(interaction.stepDegrees) &&
                    interaction.stepDegrees <= 0) {
                    add(path, 'Rotation interaction step must be greater than zero');
                }
                for (const field of [
                    'canvasAccessibilityLabel',
                    'referenceLabel',
                    'symbol',
                    'tapLabel',
                    'leftLabel',
                    'rightLabel',
                    'checkLabel',
                ]) {
                    if (!isNonEmptyString(interaction[field])) {
                        add(path, `Rotation interaction requires non-empty ${field}`);
                    }
                }
            }
        }
        if (!Array.isArray(entry.completionEffects)) {
            add(path, 'Reasoning completion effects must be an array');
        }
        for (const effect of entry.completionEffects ?? []) {
            if (['discoverEvidence', 'examineEvidence'].includes(effect.type)) {
                if (!evidenceIds.has(effect.evidenceId)) {
                    add(path, `Unknown reasoning completion evidence: ${effect.evidenceId}`);
                }
            }
            else if (effect.type === 'setFlag') {
                if (!isNonEmptyString(effect.key)) {
                    add(path, 'Reasoning completion flag requires a key');
                }
            }
            else {
                add(path, `Unsupported reasoning completion effect: ${effect.type}`);
            }
        }
        if (!Array.isArray(entry.producesObservationIds) ||
            entry.producesObservationIds.length === 0) {
            add(path, 'Reasoning evidence must produce at least one observation');
        }
        for (const observationId of entry.producesObservationIds ?? []) {
            producedObservationIds.add(observationId);
            if (observationProducerById.has(observationId)) {
                add(path, `Observation has multiple evidence producers: ${observationId}`);
            }
            observationProducerById.set(observationId, entry.evidenceId);
            if (!observationIds.has(observationId)) {
                add(path, `Unknown produced observation: ${observationId}`);
            }
            const observation = observations.find((item) => item.id === observationId);
            if (observation &&
                !(observation.sourceEvidenceIds ?? []).includes(entry.evidenceId)) {
                add(path, `Produced observation does not reference its evidence: ${observationId}`);
            }
        }
    }
    if (!evidenceItems.some((entry) => entry.role === 'essential')) {
        add('reasoning.evidenceItems', 'At least one essential evidence role is required');
    }
    for (const observationId of observationIds) {
        if (!producedObservationIds.has(observationId)) {
            add('reasoning.observations', `Observation is not produced by evidence interaction: ${observationId}`);
        }
    }
    for (const observation of observations) {
        const path = `reasoning.observations.${observation.id}`;
        if (!isNonEmptyString(observation.id)) {
            add(path, 'Observation requires a non-empty ID');
        }
        if (!isNonEmptyString(observation.statement)) {
            add(path, 'Observation requires a non-empty statement');
        }
        if (!Array.isArray(observation.sourceEvidenceIds) ||
            observation.sourceEvidenceIds.length === 0) {
            add(path, 'Observation requires source evidence');
        }
        for (const evidenceId of observation.sourceEvidenceIds ?? []) {
            if (!evidenceIds.has(evidenceId)) {
                add(path, `Unknown observation evidence: ${evidenceId}`);
            }
        }
        if (observation.sourceLocationId !== undefined &&
            !isNonEmptyString(observation.sourceLocationId)) {
            add(path, 'Observation source location ID must be non-empty');
        }
        if (observation.sourceLocationLabel !== undefined &&
            !isNonEmptyString(observation.sourceLocationLabel)) {
            add(path, 'Observation source location label must be non-empty');
        }
    }
    const observationById = new Map(observations.map((item) => [item.id, item]));
    const conclusionById = new Map(conclusions.map((item) => [item.id, item]));
    for (const conclusion of conclusions) {
        const path = `reasoning.conclusions.${conclusion.id}`;
        if (!isNonEmptyString(conclusion.id)) {
            add(path, 'Conclusion requires a non-empty ID');
        }
        if (!isNonEmptyString(conclusion.statement)) {
            add(path, 'Conclusion requires a non-empty statement');
        }
        if (!isNonEmptyString(conclusion.connectionRendererId)) {
            add(path, 'Conclusion requires a connection renderer ID');
        }
        else if (!reasoningConnectionRenderers.has(conclusion.connectionRendererId)) {
            add(path, `Unknown conclusion connection renderer: ${conclusion.connectionRendererId}`);
        }
        for (const scenarioId of conclusion.scenarioPackageIds ?? []) {
            if (!scenarioIds.has(scenarioId)) {
                add(path, `Unknown conclusion scenario: ${scenarioId}`);
            }
        }
        if (!Array.isArray(conclusion.inputItemIds) ||
            conclusion.inputItemIds.length < 2) {
            add(path, 'Conclusion requires at least two input items');
        }
        for (const duplicate of duplicateIds(conclusion.inputItemIds ?? [])) {
            add(path, `Duplicate conclusion input: ${duplicate}`);
        }
        for (const itemId of conclusion.inputItemIds ?? []) {
            if (!reasoningItemIds.has(itemId)) {
                add(path, `Unknown conclusion input: ${itemId}`);
            }
            if (itemId === conclusion.id) {
                add(path, 'Conclusion cannot depend on itself');
            }
        }
        if (Number.isInteger(board?.requiredSourceLocationCount)) {
            const sourceLocationIds = new Set((conclusion.inputItemIds ?? [])
                .map((itemId) => observationById.get(itemId)?.sourceLocationId)
                .filter(Boolean));
            if (sourceLocationIds.size < board.requiredSourceLocationCount) {
                add(path, `Conclusion requires findings from ${board.requiredSourceLocationCount} source locations`);
            }
        }
    }
    const visitedConclusions = new Set();
    const activeConclusions = new Set();
    const visitConclusion = (conclusionId) => {
        if (visitedConclusions.has(conclusionId))
            return;
        if (activeConclusions.has(conclusionId)) {
            add(`reasoning.conclusions.${conclusionId}`, 'Conclusion dependency cycle detected');
            return;
        }
        activeConclusions.add(conclusionId);
        for (const itemId of conclusionById.get(conclusionId)?.inputItemIds ?? []) {
            if (conclusionById.has(itemId))
                visitConclusion(itemId);
        }
        activeConclusions.delete(conclusionId);
        visitedConclusions.add(conclusionId);
    };
    for (const conclusionId of conclusionIds)
        visitConclusion(conclusionId);
    for (const hypothesis of hypotheses) {
        const path = `reasoning.hypotheses.${hypothesis.id}`;
        if (!isNonEmptyString(hypothesis.label)) {
            add(path, 'Hypothesis requires a non-empty label');
        }
        if (!Array.isArray(hypothesis.rules) || hypothesis.rules.length === 0) {
            add(path, 'Hypothesis requires at least one support rule');
        }
        for (const rule of hypothesis.rules ?? []) {
            if (!reasoningItemIds.has(rule.itemId)) {
                add(path, `Unknown hypothesis item: ${rule.itemId}`);
            }
            if (!reasoningHypothesisEffects.has(rule.effect)) {
                add(path, `Unknown hypothesis effect: ${rule.effect}`);
            }
        }
    }
    for (const response of responses) {
        const path = `reasoning.responses.${response.id}`;
        if (!isNonEmptyString(response.text)) {
            add(path, 'Reasoning response requires non-empty text');
        }
        if (!reasoningClaimStates.has(response.nextClaimState)) {
            add(path, `Unknown next claim state: ${response.nextClaimState}`);
        }
    }
    const argumentIds = [];
    for (const claim of claims) {
        const path = `reasoning.claims.${claim.id}`;
        if (!statementIds.has(claim.statementId)) {
            add(path, `Unknown claim statement: ${claim.statementId}`);
        }
        for (const scenarioId of claim.scenarioPackageIds ?? []) {
            if (!scenarioIds.has(scenarioId)) {
                add(path, `Unknown claim scenario: ${scenarioId}`);
            }
        }
        for (const state of reasoningClaimStates) {
            if (!isNonEmptyString(claim.textByState?.[state])) {
                add(path, `Claim requires non-empty ${state} text`);
            }
        }
        if (courtroom?.rendererId === 'breakpointTrial') {
            const breakpoint = claim.breakpoint;
            const requiredTextFields = [
                'phaseLabel',
                'openingLine',
                'sceneAccessibilityLabel',
                'linkLabel',
                'impactTitle',
                'impactLine',
                'nextLabel',
                'backdropAssetId',
            ];
            if (!breakpoint || typeof breakpoint !== 'object') {
                add(path, 'Breakpoint courtroom claim requires breakpoint presentation data');
            }
            else {
                for (const field of requiredTextFields) {
                    if (!isNonEmptyString(breakpoint[field])) {
                        add(path, `Breakpoint claim requires non-empty ${field}`);
                    }
                }
                for (const nodeField of ['leftNode', 'rightNode']) {
                    const theoryNode = breakpoint[nodeField];
                    if (!isNonEmptyString(theoryNode?.icon) ||
                        !isNonEmptyString(theoryNode?.label)) {
                        add(path, `Breakpoint claim requires ${nodeField} icon and label`);
                    }
                }
                const exhibit = breakpoint.exhibit;
                if (!isNonEmptyString(exhibit?.title) ||
                    !isNonEmptyString(exhibit?.caption)) {
                    add(path, 'Breakpoint claim requires an exhibit title and caption');
                }
                for (const factField of ['left', 'right']) {
                    const fact = exhibit?.[factField];
                    if (!isNonEmptyString(fact?.label) ||
                        !isNonEmptyString(fact?.value)) {
                        add(path, `Breakpoint exhibit requires ${factField} label and value`);
                    }
                }
                if (!isNonEmptyString(exhibit?.target?.icon) ||
                    !isNonEmptyString(exhibit?.target?.label)) {
                    add(path, 'Breakpoint exhibit requires a target icon and label');
                }
            }
        }
        if (!Array.isArray(claim.acceptedArguments) ||
            claim.acceptedArguments.length === 0) {
            add(path, 'Claim requires at least one accepted argument');
        }
        for (const argument of claim.acceptedArguments ?? []) {
            const argumentPath = `${path}.arguments.${argument.id}`;
            argumentIds.push(argument.id);
            if (!Array.isArray(argument.itemIds) || argument.itemIds.length === 0) {
                add(argumentPath, 'Argument requires at least one reasoning item');
            }
            for (const itemId of argument.itemIds ?? []) {
                if (!reasoningItemIds.has(itemId)) {
                    add(argumentPath, `Unknown argument item: ${itemId}`);
                }
            }
            if (!Array.isArray(argument.evidenceIds)) {
                add(argumentPath, 'Argument evidence IDs must be an array');
            }
            for (const evidenceId of argument.evidenceIds ?? []) {
                if (!evidenceIds.has(evidenceId)) {
                    add(argumentPath, `Unknown argument evidence: ${evidenceId}`);
                }
            }
            if (!reasoningRelationships.has(argument.relationship)) {
                add(argumentPath, `Unknown reasoning relationship: ${argument.relationship}`);
            }
            if (!reasoningArgumentStrengths.has(argument.strength)) {
                add(argumentPath, `Unknown argument strength: ${argument.strength}`);
            }
            if (!responseIds.has(argument.responseId)) {
                add(argumentPath, `Unknown argument response: ${argument.responseId}`);
            }
            for (const scenarioId of argument.scenarioPackageIds ?? []) {
                if (!scenarioIds.has(scenarioId)) {
                    add(argumentPath, `Unknown argument scenario: ${scenarioId}`);
                }
            }
        }
    }
    for (const duplicate of duplicateIds(argumentIds)) {
        add('reasoning.claims', `Duplicate argument id: ${duplicate}`);
    }
    const confidence = reasoning.confidence;
    if (!confidence || typeof confidence !== 'object' || Array.isArray(confidence)) {
        if (activeModules.has('courtroom')) {
            add('reasoning.confidence', 'Reasoning confidence rules must be an object');
        }
    }
    else {
        for (const field of [
            'strong',
            'incomplete',
            'misplaced',
            'irrelevant',
            'repeatedReckless',
        ]) {
            if (!Number.isFinite(confidence[field])) {
                add('reasoning.confidence', `Confidence rule must be finite: ${field}`);
            }
        }
    }
    const reconstruction = reasoning.reconstruction;
    let reconstructionIds = new Set();
    if (!reconstruction ||
        typeof reconstruction !== 'object' ||
        Array.isArray(reconstruction)) {
        if (activeModules.has('reconstruction')) {
            add('reasoning.reconstruction', 'Reasoning reconstruction must be an object');
        }
    }
    else {
        if (!isNonEmptyString(reconstruction.id)) {
            add('reasoning.reconstruction', 'Reconstruction requires a non-empty ID');
        }
        if (!reasoningReconstructionRenderers.has(reconstruction.rendererId)) {
            add('reasoning.reconstruction', `Unknown reasoning reconstruction renderer: ${reconstruction.rendererId}`);
        }
        if (!Array.isArray(reconstruction.nodeIds) ||
            reconstruction.nodeIds.length === 0) {
            add('reasoning.reconstruction', 'Reasoning reconstruction requires at least one node');
        }
        for (const duplicate of duplicateIds(reconstruction.nodeIds ?? [])) {
            add('reasoning.reconstruction', `Duplicate reasoning reconstruction node: ${duplicate}`);
        }
        for (const nodeId of reconstruction.nodeIds ?? []) {
            if (nodeById.get(nodeId)?.type !== 'argument') {
                add('reasoning.reconstruction', `Reasoning reconstruction node must be an argument: ${nodeId}`);
            }
        }
        const reconstructionPresentation = reconstruction.presentation;
        if (!reconstructionPresentation ||
            typeof reconstructionPresentation !== 'object' ||
            Array.isArray(reconstructionPresentation)) {
            add('reasoning.reconstruction.presentation', 'Reasoning reconstruction presentation must be an object');
        }
        else {
            for (const field of [
                'eyebrow',
                'title',
                'explanationTitle',
                'explanation',
                'sequenceKicker',
                'sequenceTitle',
                'sequenceInstruction',
                'sequenceProgressLabel',
                'selectedEventLabel',
                'selectedEventHint',
                'eventCardsLabel',
                'checkSequenceLabel',
                'sequenceIncompleteTitle',
                'sequenceIncompleteText',
                'sequenceCompleteTitle',
                'sequenceCompleteText',
                'evidenceKicker',
                'evidenceTitle',
                'evidenceInstruction',
                'focusedEventLabel',
                'chooseEventTitle',
                'chooseEventText',
                'proofCardsLabel',
                'proofProgressLabel',
                'minimumProofText',
                'submitLabel',
                'submittedTitle',
                'submittedText',
                'submittedKicker',
                'submittedSummaryTitle',
                'submittedSummaryText',
                'verdictActionLabel',
            ]) {
                if (!isNonEmptyString(reconstructionPresentation[field])) {
                    add('reasoning.reconstruction.presentation', `Reasoning reconstruction requires non-empty ${field}`);
                }
            }
        }
        if (reconstruction.rendererId === 'liveSimulation') {
            const simulation = reconstruction.simulation;
            const simulationPath = 'reasoning.reconstruction.simulation';
            if (!simulation ||
                typeof simulation !== 'object' ||
                Array.isArray(simulation)) {
                add(simulationPath, 'Live simulation requires a presentation object');
            }
            else {
                for (const field of [
                    'sceneAccessibilityLabel',
                    'boardTitle',
                    'boardInstruction',
                    'piecesLabel',
                    'runLabel',
                    'runningLabel',
                    'readyLabel',
                    'successTitle',
                    'failureTitle',
                    'proofTitle',
                    'proofInstruction',
                    'proofReadoutLabel',
                    'chooseProofTargetText',
                    'proofPiecesLabel',
                    'runProofLabel',
                ]) {
                    if (!isNonEmptyString(simulation[field])) {
                        add(simulationPath, `Live simulation requires non-empty ${field}`);
                    }
                }
                const hasSingleScene = isNonEmptyString(simulation.sceneAssetId);
                const scenarioScenes = simulation.sceneAssetIdByScenario;
                const hasScenarioScenes = scenarioScenes &&
                    typeof scenarioScenes === 'object' &&
                    !Array.isArray(scenarioScenes) &&
                    Object.values(scenarioScenes).every(isNonEmptyString);
                if (!hasSingleScene && !hasScenarioScenes) {
                    add(simulationPath, 'Live simulation requires a scene asset or scenario scene map');
                }
                for (const scenarioId of Object.keys(scenarioScenes ?? {})) {
                    if (!scenarioIds.has(scenarioId)) {
                        add(simulationPath, `Unknown simulation scene scenario: ${scenarioId}`);
                    }
                }
            }
        }
        reconstructionIds = new Set([reconstruction.id]);
        const slots = Array.isArray(reconstruction.slots) ? reconstruction.slots : [];
        const eventCards = Array.isArray(reconstruction.eventCards)
            ? reconstruction.eventCards
            : [];
        const evidenceLinks = Array.isArray(reconstruction.evidenceLinks)
            ? reconstruction.evidenceLinks
            : [];
        const outcomeRules = Array.isArray(reconstruction.outcomeRules)
            ? reconstruction.outcomeRules
            : [];
        for (const [field, value] of [
            ['slots', reconstruction.slots],
            ['eventCards', reconstruction.eventCards],
            ['evidenceLinks', reconstruction.evidenceLinks],
            ['outcomeRules', reconstruction.outcomeRules],
        ]) {
            if (!Array.isArray(value) || value.length === 0) {
                add(`reasoning.reconstruction.${field}`, 'Reconstruction section must be a non-empty array');
            }
        }
        for (const [field, ids] of [
            ['slots', slots.map((item) => item.id)],
            ['eventCards', eventCards.map((item) => item.id)],
            ['evidenceLinks', evidenceLinks.map((item) => item.id)],
            ['outcomeRules', outcomeRules.map((item) => item.id)],
        ]) {
            for (const duplicate of duplicateIds(ids)) {
                add(`reasoning.reconstruction.${field}`, `Duplicate reconstruction id: ${duplicate}`);
            }
        }
        const slotIds = new Set(slots.map((item) => item.id));
        const eventCardIds = new Set(eventCards.map((item) => item.id));
        const evidenceLinkIds = new Set(evidenceLinks.map((item) => item.id));
        for (const slot of slots) {
            if (!isNonEmptyString(slot.label)) {
                add(`reasoning.reconstruction.slots.${slot.id}`, 'Reconstruction slot requires a label');
            }
        }
        for (const eventCard of eventCards) {
            const path = `reasoning.reconstruction.eventCards.${eventCard.id}`;
            if (!isNonEmptyString(eventCard.label)) {
                add(path, 'Event card requires a label');
            }
            if (!slotIds.has(eventCard.correctSlotId)) {
                add(path, `Unknown correct slot: ${eventCard.correctSlotId}`);
            }
            for (const scenarioId of eventCard.scenarioPackageIds ?? []) {
                if (!scenarioIds.has(scenarioId)) {
                    add(path, `Unknown event-card scenario: ${scenarioId}`);
                }
            }
        }
        for (const evidenceLink of evidenceLinks) {
            const path = `reasoning.reconstruction.evidenceLinks.${evidenceLink.id}`;
            if (!eventCardIds.has(evidenceLink.eventCardId)) {
                add(path, `Unknown evidence-link event card: ${evidenceLink.eventCardId}`);
            }
            if (!Array.isArray(evidenceLink.itemIds) ||
                evidenceLink.itemIds.length === 0) {
                add(path, 'Evidence link requires at least one reasoning item');
            }
            for (const itemId of evidenceLink.itemIds ?? []) {
                if (!reasoningItemIds.has(itemId)) {
                    add(path, `Unknown evidence-link item: ${itemId}`);
                }
            }
            for (const scenarioId of evidenceLink.scenarioPackageIds ?? []) {
                if (!scenarioIds.has(scenarioId)) {
                    add(path, `Unknown evidence-link scenario: ${scenarioId}`);
                }
            }
        }
        for (const outcomeRule of outcomeRules) {
            const path = `reasoning.reconstruction.outcomeRules.${outcomeRule.id}`;
            if (!outcomeIds.has(outcomeRule.outcomeId)) {
                add(path, `Unknown reasoning outcome: ${outcomeRule.outcomeId}`);
            }
            if (!Array.isArray(outcomeRule.requiredEventCardIds)) {
                add(path, 'Reasoning outcome requires an event-card array');
            }
            if (!Array.isArray(outcomeRule.requiredEvidenceLinkIds)) {
                add(path, 'Reasoning outcome requires an evidence-link array');
            }
            for (const eventCardId of outcomeRule.requiredEventCardIds ?? []) {
                if (!eventCardIds.has(eventCardId)) {
                    add(path, `Unknown required event card: ${eventCardId}`);
                }
            }
            for (const evidenceLinkId of outcomeRule.requiredEvidenceLinkIds ?? []) {
                if (!evidenceLinkIds.has(evidenceLinkId)) {
                    add(path, `Unknown required evidence link: ${evidenceLinkId}`);
                }
            }
            for (const scenarioId of outcomeRule.scenarioPackageIds ?? []) {
                if (!scenarioIds.has(scenarioId)) {
                    add(path, `Unknown reconstruction outcome scenario: ${scenarioId}`);
                }
            }
        }
        for (const scenario of definition.scenarioPackages ?? []) {
            const activeEventCards = eventCards.filter((eventCard) => {
                const packages = eventCard.scenarioPackageIds ?? [];
                return packages.length === 0 || packages.includes(scenario.id);
            });
            if (activeEventCards.length !== slots.length) {
                add('reasoning.reconstruction.eventCards', `Scenario must supply one event per slot: ${scenario.id}`);
            }
            for (const duplicate of duplicateIds(activeEventCards.map((eventCard) => eventCard.correctSlotId))) {
                add('reasoning.reconstruction.eventCards', `Scenario assigns more than one event to slot ${duplicate}: ${scenario.id}`);
            }
        }
    }
    const hintTargetIds = {
        observation: observationIds,
        conclusion: conclusionIds,
        claim: claimIds,
        reconstruction: reconstructionIds,
    };
    for (const hint of hints) {
        const path = `reasoning.hints.${hint.id}`;
        if (!isNonEmptyString(hint.title)) {
            add(path, 'Hint requires a non-empty player-facing title');
        }
        if (!Array.isArray(hint.nodeIds) || hint.nodeIds.length === 0) {
            add(path, 'Hint requires at least one playable node');
        }
        for (const duplicate of duplicateIds(hint.nodeIds ?? [])) {
            add(path, `Duplicate hint node: ${duplicate}`);
        }
        for (const nodeId of hint.nodeIds ?? []) {
            if (!nodeById.has(nodeId)) {
                add(path, `Unknown hint node: ${nodeId}`);
            }
        }
        for (const scenarioId of hint.scenarioPackageIds ?? []) {
            if (!scenarioIds.has(scenarioId)) {
                add(path, `Unknown hint scenario: ${scenarioId}`);
            }
        }
        if (!reasoningHintTargetTypes.has(hint.targetType)) {
            add(path, `Unknown hint target type: ${hint.targetType}`);
        }
        else if (!hintTargetIds[hint.targetType].has(hint.targetId)) {
            add(path, `Unknown hint target: ${hint.targetId}`);
        }
        if (!Array.isArray(hint.levels) || hint.levels.length === 0) {
            add(path, 'Hint requires at least one level');
            continue;
        }
        for (const duplicate of duplicateIds(hint.levels.map((level) => level.id))) {
            add(path, `Duplicate hint level: ${duplicate}`);
        }
        let previousPenalty = -1;
        for (const level of hint.levels) {
            if (!isNonEmptyString(level.text)) {
                add(path, `Hint level requires non-empty text: ${level.id}`);
            }
            if (!Number.isFinite(level.rankPenalty) || level.rankPenalty < 0) {
                add(path, `Hint level requires a non-negative rank penalty: ${level.id}`);
            }
            else if (level.rankPenalty < previousPenalty) {
                add(path, 'Hint penalties must not decrease');
            }
            previousPenalty = level.rankPenalty;
        }
    }
    const courtEntry = reasoning.courtEntry;
    if (!courtEntry || typeof courtEntry !== 'object' || Array.isArray(courtEntry)) {
        if (activeModules.has('board')) {
            add('reasoning.courtEntry', 'Reasoning court-entry rules must be an object');
        }
    }
    else {
        const rules = Array.isArray(courtEntry.rules)
            ? courtEntry.rules
            : [
                {
                    id: 'default',
                    scenarioPackageIds: [],
                    minimumConclusionIds: courtEntry.minimumConclusionIds,
                },
            ];
        if (rules.length === 0) {
            add('reasoning.courtEntry', 'Court entry requires at least one rule');
        }
        for (const duplicate of duplicateIds(rules.map((rule) => rule.id))) {
            add('reasoning.courtEntry', `Duplicate court-entry rule: ${duplicate}`);
        }
        for (const rule of rules) {
            const path = `reasoning.courtEntry.${rule.id}`;
            for (const scenarioId of rule.scenarioPackageIds ?? []) {
                if (!scenarioIds.has(scenarioId)) {
                    add(path, `Unknown court-entry scenario: ${scenarioId}`);
                }
            }
            if (!Array.isArray(rule.minimumConclusionIds) ||
                rule.minimumConclusionIds.length === 0) {
                add(path, 'Court entry requires at least one conclusion');
                continue;
            }
            for (const conclusionId of rule.minimumConclusionIds) {
                if (!conclusionIds.has(conclusionId)) {
                    add(path, `Unknown court-entry conclusion: ${conclusionId}`);
                }
            }
        }
    }
    return issues;
}
// The reachability pass treats each seeded scenario as its own graph. A valid node
// in one package cannot conceal a broken destination in another package.
function nodeAppliesToScenario(node, scenarioPackageId) {
    const scenarioConditions = (node.availableWhen ?? []).filter((condition) => condition.type === 'scenarioPackageIs');
    return scenarioConditions.length === 0 ||
        scenarioConditions.some((condition) => condition.scenarioPackageId === scenarioPackageId);
}
function collectEffects(node) {
    const effects = [...(node.enterEffects ?? [])];
    for (const transition of node.transitions ?? []) {
        effects.push(...(transition.effects ?? []));
    }
    if (node.type === 'visualScene') {
        for (const object of node.objects)
            effects.push(...object.effects);
    }
    if (node.type === 'evidencePuzzle')
        effects.push(...node.successEffects);
    if (node.type === 'testimony') {
        effects.push(...node.failedPresentationEffects);
    }
    if (node.type === 'resourceDecision') {
        for (const decision of node.decisions)
            effects.push(...decision.effects);
    }
    return effects;
}
function collectConditions(node) {
    const conditions = [...(node.availableWhen ?? [])];
    for (const transition of node.transitions ?? []) {
        conditions.push(...(transition.availableWhen ?? []));
    }
    if (node.type === 'visualScene') {
        for (const object of node.objects) {
            conditions.push(...(object.availableWhen ?? []));
        }
    }
    if (node.type === 'resourceDecision') {
        for (const decision of node.decisions) {
            conditions.push(...(decision.availableWhen ?? []));
        }
    }
    if (node.type === 'argument') {
        for (const link of node.validLinks) {
            conditions.push(...(link.availableWhen ?? []));
        }
    }
    return conditions;
}
function collectNodeDestinations(node, definition) {
    const destinations = (node.transitions ?? []).map((transition) => transition.nextNodeId);
    if (node.type === 'resourceDecision') {
        destinations.push(...node.decisions.map((decision) => decision.nextNodeId));
    }
    if (node.type === 'testimony') {
        const ruleIds = new Set(node.contradictionRuleIds);
        destinations.push(...definition.contradictionRules
            .filter((rule) => ruleIds.has(rule.id))
            .map((rule) => rule.successNextNodeId));
    }
    return destinations;
}
// Base validation covers identity, graph, asset and presentation integrity first;
// the optional reasoning contract is then validated against those same IDs.
export function validateCourtroomCase(definition) {
    const issues = [];
    const add = (path, message) => issues.push({ path, message });
    const characterIds = new Set(definition.characters.map((item) => item.id));
    const characterById = new Map(definition.characters.map((item) => [item.id, item]));
    const locationIds = new Set(definition.locations.map((item) => item.id));
    const evidenceIds = new Set(definition.evidence.map((item) => item.id));
    const scenarioIds = new Set(definition.scenarioPackages.map((item) => item.id));
    const statementIds = new Set(definition.statements.map((item) => item.id));
    const contradictionIds = new Set(definition.contradictionRules.map((item) => item.id));
    const nodeIds = new Set(definition.nodes.map((item) => item.id));
    const outcomeIds = new Set(definition.outcomes.map((item) => item.id));
    const sceneObjectIds = new Set(definition.nodes.flatMap((node) => node.type === 'visualScene'
        ? node.objects.map((object) => object.id)
        : []));
    const visualSceneById = new Map(definition.nodes
        .filter((node) => node.type === 'visualScene')
        .map((node) => [node.id, node]));
    const nodeById = new Map(definition.nodes.map((node) => [node.id, node]));
    const statementById = new Map(definition.statements.map((statement) => [statement.id, statement]));
    const validateEffect = (path, effect) => {
        switch (effect.type) {
            case 'discoverEvidence':
            case 'examineEvidence':
            case 'admitEvidence':
            case 'rejectEvidence':
                if (!evidenceIds.has(effect.evidenceId)) {
                    add(path, `Effect references unknown evidence: ${effect.evidenceId}`);
                }
                break;
            case 'exposeContradiction':
                if (!contradictionIds.has(effect.contradictionId)) {
                    add(path, `Effect references unknown contradiction: ${effect.contradictionId}`);
                }
                break;
        }
    };
    const validateCondition = (path, condition) => {
        switch (condition.type) {
            case 'evidenceDiscovered':
            case 'evidenceExamined':
            case 'evidenceAdmitted':
                if (!evidenceIds.has(condition.evidenceId)) {
                    add(path, `Condition references unknown evidence: ${condition.evidenceId}`);
                }
                break;
            case 'scenarioPackageIs':
                if (!scenarioIds.has(condition.scenarioPackageId)) {
                    add(path, `Condition references unknown scenario: ${condition.scenarioPackageId}`);
                }
                break;
            case 'contradictionExposed':
                if (!contradictionIds.has(condition.contradictionId)) {
                    add(path, `Condition references unknown contradiction: ${condition.contradictionId}`);
                }
                break;
        }
    };
    const validateHotspot = (path, hotspot) => {
        for (const field of ['left', 'top', 'width', 'height']) {
            if (!isPercentage(hotspot?.[field])) {
                add(path, `Invalid hotspot ${field}: ${hotspot?.[field]}`);
            }
        }
    };
    const idGroups = [
        ['characters', definition.characters.map((item) => item.id)],
        ['locations', definition.locations.map((item) => item.id)],
        ['evidence', definition.evidence.map((item) => item.id)],
        ['scenarioPackages', definition.scenarioPackages.map((item) => item.id)],
        ['statements', definition.statements.map((item) => item.id)],
        [
            'contradictionRules',
            definition.contradictionRules.map((item) => item.id),
        ],
        ['nodes', definition.nodes.map((item) => item.id)],
        ['outcomes', definition.outcomes.map((item) => item.id)],
    ];
    for (const [path, ids] of idGroups) {
        for (const duplicate of duplicateIds(ids)) {
            add(path, `Duplicate id: ${duplicate}`);
        }
    }
    if (!nodeIds.has(definition.startNodeId)) {
        add('startNodeId', `Unknown node: ${definition.startNodeId}`);
    }
    const briefingPresentation = definition.briefingPresentation ?? [];
    for (const duplicate of duplicateIds(briefingPresentation.map((presentation) => presentation.nodeId))) {
        add('briefingPresentation', `Duplicate briefing presentation: ${duplicate}`);
    }
    for (const presentation of briefingPresentation) {
        const path = `briefingPresentation.${presentation.nodeId}`;
        const node = nodeById.get(presentation.nodeId);
        if (!node) {
            add(path, `Unknown briefing node: ${presentation.nodeId}`);
        }
        else if (node.type !== 'narrative') {
            add(path, `Presentation node is not narrative: ${presentation.nodeId}`);
        }
        if (!Array.isArray(presentation.dialogue) || presentation.dialogue.length === 0) {
            add(path, 'Briefing requires at least one dialogue line');
        }
        if (!Array.isArray(presentation.storyBeats) || presentation.storyBeats.length === 0) {
            add(path, 'Briefing requires at least one story beat');
        }
    }
    for (const node of definition.nodes.filter((candidate) => candidate.type === 'narrative')) {
        if (!briefingPresentation.some((presentation) => presentation.nodeId === node.id)) {
            add(`nodes.${node.id}`, 'Narrative node has no briefing presentation');
        }
    }
    const investigationPresentation = definition.investigationPresentation ?? [];
    for (const duplicate of duplicateIds(investigationPresentation.map((presentation) => presentation.sceneNodeId))) {
        add('investigationPresentation', `Duplicate scene presentation: ${duplicate}`);
    }
    for (const presentation of investigationPresentation) {
        const path = `investigationPresentation.${presentation.sceneNodeId}`;
        const scene = visualSceneById.get(presentation.sceneNodeId);
        if (!scene) {
            add(path, nodeIds.has(presentation.sceneNodeId)
                ? `Presentation node is not a visual scene: ${presentation.sceneNodeId}`
                : `Unknown scene node: ${presentation.sceneNodeId}`);
        }
        for (const field of [
            'eyebrow',
            'title',
            'instructionTitle',
            'instructionText',
            'sceneAccessibilityLabel',
        ]) {
            if (!isNonEmptyString(presentation[field])) {
                add(path, `Scene presentation requires non-empty ${field}`);
            }
        }
        if (!Array.isArray(presentation.inspections)) {
            add(path, 'Scene presentation requires an inspections array');
            continue;
        }
        for (const duplicate of duplicateIds(presentation.inspections.map((inspection) => inspection.sceneObjectId))) {
            add(path, `Duplicate scene-object inspection: ${duplicate}`);
        }
        const inspectionObjectIds = new Set(presentation.inspections.map((inspection) => inspection.sceneObjectId));
        const sceneObjectById = new Map((scene?.objects ?? []).map((object) => [object.id, object]));
        for (const inspection of presentation.inspections) {
            const inspectionPath = `${path}.inspections.${inspection.sceneObjectId}`;
            const sceneObject = sceneObjectById.get(inspection.sceneObjectId);
            if (!sceneObject) {
                add(inspectionPath, `Unknown scene object: ${inspection.sceneObjectId}`);
            }
            if (!evidenceIds.has(inspection.evidenceId)) {
                add(inspectionPath, `Unknown inspection evidence: ${inspection.evidenceId}`);
            }
            if (inspection.revealAfterEvidenceId &&
                !evidenceIds.has(inspection.revealAfterEvidenceId)) {
                add(inspectionPath, `Unknown reveal evidence: ${inspection.revealAfterEvidenceId}`);
            }
            validateHotspot(inspectionPath, inspection.hotspot);
            if (sceneObject && evidenceIds.has(inspection.evidenceId)) {
                const linkedEvidenceIds = sceneObject.effects
                    .filter((effect) => ['discoverEvidence', 'examineEvidence'].includes(effect.type))
                    .map((effect) => effect.evidenceId);
                if (!linkedEvidenceIds.includes(inspection.evidenceId)) {
                    add(inspectionPath, `Inspection evidence is not linked by scene object: ${inspection.evidenceId}`);
                }
            }
        }
        for (const object of scene?.objects ?? []) {
            if (!inspectionObjectIds.has(object.id)) {
                add(path, `Missing inspection for scene object: ${object.id}`);
            }
        }
    }
    for (const scene of visualSceneById.values()) {
        if (!investigationPresentation.some((presentation) => presentation.sceneNodeId === scene.id)) {
            add(`nodes.${scene.id}`, 'Visual scene has no investigation presentation');
        }
    }
    const puzzlePresentation = definition.puzzlePresentation ?? [];
    for (const duplicate of duplicateIds(puzzlePresentation.map((presentation) => presentation.nodeId))) {
        add('puzzlePresentation', `Duplicate puzzle presentation: ${duplicate}`);
    }
    for (const presentation of puzzlePresentation) {
        const path = `puzzlePresentation.${presentation.nodeId}`;
        const node = nodeById.get(presentation.nodeId);
        if (!node) {
            add(path, `Unknown puzzle node: ${presentation.nodeId}`);
            continue;
        }
        if (node.type !== 'evidencePuzzle') {
            add(path, `Presentation node is not an evidence puzzle: ${presentation.nodeId}`);
            continue;
        }
        if (node.puzzleKind === 'scrubTimeline') {
            const frames = presentation.frames ?? [];
            if (frames.length === 0) {
                add(path, 'Timeline puzzle requires at least one frame');
            }
            const frameIds = new Set(frames.map((frame) => frame.id));
            for (const duplicate of duplicateIds(frames.map((frame) => frame.id))) {
                add(path, `Duplicate timeline frame: ${duplicate}`);
            }
            if (!frameIds.has(presentation.initialFrameId)) {
                add(path, `Unknown initial frame: ${presentation.initialFrameId}`);
            }
            if (!frameIds.has(presentation.successFrameId)) {
                add(path, `Unknown success frame: ${presentation.successFrameId}`);
            }
            for (const frame of frames) {
                if (!isPercentage(frame.figureLeft)) {
                    add(path, `Invalid frame position: ${frame.id}`);
                }
                if (!Number.isFinite(frame.crateTop)) {
                    add(path, `Invalid crate position: ${frame.id}`);
                }
            }
        }
        else if (node.puzzleKind === 'rotateMatch') {
            for (const field of ['initialRotation', 'targetRotation', 'stepDegrees']) {
                if (!Number.isFinite(presentation[field])) {
                    add(path, `Rotation puzzle requires finite ${field}`);
                }
            }
            if (presentation.stepDegrees <= 0) {
                add(path, 'Rotation step must be greater than zero');
            }
        }
        else if (node.puzzleKind === 'alignLayers') {
            if (node.fallbackMode !== 'stepControls') {
                add(path, 'Layer puzzle requires stepControls fallback mode');
            }
            for (const field of [
                'baseAssetId',
                'overlayAssetId',
                'baseLabel',
                'overlayLabel',
                'canvasAccessibilityLabel',
                'dragLabel',
                'targetLabel',
                'controlHint',
                'alignedLabel',
                'unmatchedLabel',
            ]) {
                if (!isNonEmptyString(presentation[field])) {
                    add(path, `Layer puzzle requires non-empty ${field}`);
                }
            }
            for (const direction of ['up', 'down', 'left', 'right']) {
                if (!isNonEmptyString(presentation.controlLabels?.[direction])) {
                    add(path, `Layer puzzle requires ${direction} control label`);
                }
            }
            for (const field of ['minX', 'maxX', 'minY', 'maxY']) {
                if (!Number.isFinite(presentation.bounds?.[field])) {
                    add(path, `Layer puzzle requires finite bounds.${field}`);
                }
            }
            for (const [pointName, point] of [
                ['initialOffset', presentation.initialOffset],
                ['targetOffset', presentation.targetOffset],
            ]) {
                for (const axis of ['x', 'y']) {
                    if (!Number.isFinite(point?.[axis])) {
                        add(path, `Layer puzzle requires finite ${pointName}.${axis}`);
                    }
                }
            }
            const bounds = presentation.bounds ?? {};
            if (Number.isFinite(bounds.minX) &&
                Number.isFinite(bounds.maxX) &&
                bounds.minX > bounds.maxX) {
                add(path, 'Layer puzzle horizontal bounds are reversed');
            }
            if (Number.isFinite(bounds.minY) &&
                Number.isFinite(bounds.maxY) &&
                bounds.minY > bounds.maxY) {
                add(path, 'Layer puzzle vertical bounds are reversed');
            }
            for (const [pointName, point] of [
                ['initialOffset', presentation.initialOffset],
                ['targetOffset', presentation.targetOffset],
            ]) {
                if (Number.isFinite(point?.x) &&
                    Number.isFinite(bounds.minX) &&
                    Number.isFinite(bounds.maxX) &&
                    (point.x < bounds.minX || point.x > bounds.maxX)) {
                    add(path, `Layer puzzle ${pointName}.x is outside bounds`);
                }
                if (Number.isFinite(point?.y) &&
                    Number.isFinite(bounds.minY) &&
                    Number.isFinite(bounds.maxY) &&
                    (point.y < bounds.minY || point.y > bounds.maxY)) {
                    add(path, `Layer puzzle ${pointName}.y is outside bounds`);
                }
            }
            if (!Number.isFinite(presentation.stepSize) || presentation.stepSize <= 0) {
                add(path, 'Layer puzzle step size must be greater than zero');
            }
            if (!Number.isFinite(presentation.snapTolerance) ||
                presentation.snapTolerance < 0) {
                add(path, 'Layer puzzle snap tolerance must be non-negative');
            }
            if (Number.isFinite(presentation.stepSize) &&
                presentation.stepSize > 0 &&
                Number.isFinite(presentation.snapTolerance) &&
                presentation.snapTolerance >= 0 &&
                Number.isFinite(presentation.initialOffset?.x) &&
                Number.isFinite(presentation.initialOffset?.y) &&
                Number.isFinite(presentation.targetOffset?.x) &&
                Number.isFinite(presentation.targetOffset?.y)) {
                const horizontalDelta = presentation.targetOffset.x -
                    presentation.initialOffset.x;
                const verticalDelta = presentation.targetOffset.y -
                    presentation.initialOffset.y;
                const horizontalResidual = Math.abs(horizontalDelta -
                    Math.round(horizontalDelta / presentation.stepSize) *
                        presentation.stepSize);
                const verticalResidual = Math.abs(verticalDelta -
                    Math.round(verticalDelta / presentation.stepSize) *
                        presentation.stepSize);
                if (Math.hypot(horizontalResidual, verticalResidual) >
                    presentation.snapTolerance) {
                    add(path, 'Layer puzzle target is unreachable by step controls');
                }
            }
            if (!Number.isFinite(presentation.overlayOpacity) ||
                presentation.overlayOpacity <= 0 ||
                presentation.overlayOpacity > 1) {
                add(path, 'Layer puzzle overlay opacity must be above zero and at most one');
            }
            if (!['contain', 'cover'].includes(presentation.resizeMode)) {
                add(path, `Layer puzzle has invalid resize mode: ${presentation.resizeMode}`);
            }
        }
        else {
            add(path, `No registered puzzle renderer: ${node.puzzleKind}`);
        }
    }
    for (const node of definition.nodes.filter((candidate) => candidate.type === 'evidencePuzzle')) {
        if (!puzzlePresentation.some((presentation) => presentation.nodeId === node.id)) {
            add(`nodes.${node.id}`, 'Evidence puzzle has no puzzle presentation');
        }
    }
    const scenarioPresentation = definition.scenarioPresentation ?? [];
    for (const duplicate of duplicateIds(scenarioPresentation.map((presentation) => presentation.scenarioPackageId))) {
        add('scenarioPresentation', `Duplicate scenario presentation: ${duplicate}`);
    }
    for (const presentation of scenarioPresentation) {
        const path = `scenarioPresentation.${presentation.scenarioPackageId}`;
        if (!scenarioIds.has(presentation.scenarioPackageId)) {
            add(path, `Unknown presentation scenario: ${presentation.scenarioPackageId}`);
        }
        const strategyNode = nodeById.get(presentation.strategy?.nodeId);
        if (!strategyNode || strategyNode.type !== 'resourceDecision') {
            add(path, `Unknown strategy node: ${presentation.strategy?.nodeId}`);
        }
        else if (!strategyNode.decisions.some((decision) => decision.id === presentation.strategy.decisionId)) {
            add(path, `Unknown strategy decision: ${presentation.strategy.decisionId}`);
        }
        for (const evidenceId of presentation.strategy?.preparedEvidenceIds ?? []) {
            if (!evidenceIds.has(evidenceId)) {
                add(path, `Unknown prepared evidence: ${evidenceId}`);
            }
        }
        const testimonyRounds = getTestimonyPresentationRounds(presentation);
        for (const duplicate of duplicateIds(testimonyRounds.map((round) => round.nodeId))) {
            add(path, `Duplicate testimony presentation node: ${duplicate}`);
        }
        for (const round of testimonyRounds) {
            const roundPath = `${path}.testimony.${round.nodeId}`;
            const testimonyNode = nodeById.get(round.nodeId);
            if (!testimonyNode || testimonyNode.type !== 'testimony') {
                add(roundPath, `Unknown testimony presentation node: ${round.nodeId}`);
                continue;
            }
            if (!isNonEmptyString(round.focusSubject)) {
                add(roundPath, 'Testimony presentation requires a focus subject');
            }
            if (!isNonEmptyString(round.challenge?.witnessClaim)) {
                add(roundPath, 'Testimony challenge requires a witness claim');
            }
            if (!isNonEmptyString(round.challenge?.acceptedText)) {
                add(roundPath, 'Testimony challenge requires accepted text');
            }
        }
        for (const testimonyNode of definition.nodes.filter((candidate) => candidate.type === 'testimony' &&
            nodeAppliesToScenario(candidate, presentation.scenarioPackageId))) {
            if (!testimonyRounds.some((round) => round.nodeId === testimonyNode.id)) {
                add(path, `Missing testimony presentation: ${testimonyNode.id}`);
            }
        }
    }
    for (const scenario of definition.scenarioPackages) {
        if (!scenarioPresentation.some((presentation) => presentation.scenarioPackageId === scenario.id)) {
            add(`scenarioPackages.${scenario.id}`, 'Scenario has no presentation package');
        }
    }
    const reconstructionPresentation = definition.reconstructionPresentation ?? [];
    const reconstructionOverlayKinds = new Set([
        'frozenScreen',
        'doubleBadge',
        'reversedSeal',
        'cabinetPointer',
    ]);
    for (const duplicate of duplicateIds(reconstructionPresentation.map((presentation) => presentation.nodeId))) {
        add('reconstructionPresentation', `Duplicate reconstruction presentation: ${duplicate}`);
    }
    for (const presentation of reconstructionPresentation) {
        const path = `reconstructionPresentation.${presentation.nodeId}`;
        const node = nodeById.get(presentation.nodeId);
        if (!node) {
            add(path, `Unknown reconstruction node: ${presentation.nodeId}`);
            continue;
        }
        if (node.type !== 'argument') {
            add(path, `Presentation node is not an argument: ${presentation.nodeId}`);
            continue;
        }
        if (
          !['archiveSequence', 'theatreSequence'].includes(
            presentation.rendererKind,
          )
        ) {
            add(path, `No registered reconstruction renderer: ${presentation.rendererKind}`);
        }
        const packages = presentation.scenarioPackages ?? [];
        for (const duplicate of duplicateIds(packages.map((scenarioPackage) => scenarioPackage.scenarioPackageId))) {
            add(path, `Duplicate reconstruction scenario: ${duplicate}`);
        }
        for (const scenarioPackage of packages) {
            const packagePath = `${path}.${scenarioPackage.scenarioPackageId}`;
            if (!scenarioIds.has(scenarioPackage.scenarioPackageId)) {
                add(packagePath, `Unknown reconstruction scenario: ${scenarioPackage.scenarioPackageId}`);
            }
            const stages = scenarioPackage.stages ?? [];
            if (stages.length === 0) {
                add(packagePath, 'Reconstruction requires at least one stage');
            }
            for (const duplicate of duplicateIds(stages.map((stage) => stage.argumentLinkId))) {
                add(packagePath, `Duplicate reconstruction link: ${duplicate}`);
            }
            for (const stage of stages) {
                const stagePath = `${packagePath}.stages.${stage.argumentLinkId}`;
                const link = node.validLinks.find((candidate) => candidate.id === stage.argumentLinkId);
                if (!link) {
                    add(stagePath, `Unknown reconstruction argument link: ${stage.argumentLinkId}`);
                }
                else if (!(link.availableWhen ?? []).some((condition) => condition.type === 'scenarioPackageIs' &&
                    condition.scenarioPackageId === scenarioPackage.scenarioPackageId)) {
                    add(stagePath, `Argument link does not belong to scenario: ${stage.argumentLinkId}`);
                }
                validateHotspot(stagePath, stage.hotspot);
            }
            for (const overlay of scenarioPackage.overlays ?? []) {
                if (!reconstructionOverlayKinds.has(overlay.kind)) {
                    add(packagePath, `No registered reconstruction overlay: ${overlay.kind}`);
                }
                if (!Number.isInteger(overlay.afterStage) ||
                    overlay.afterStage < 1 ||
                    overlay.afterStage > stages.length) {
                    add(packagePath, `Invalid overlay stage: ${overlay.afterStage}`);
                }
            }
        }
        for (const scenario of definition.scenarioPackages) {
            if (!packages.some((scenarioPackage) => scenarioPackage.scenarioPackageId === scenario.id)) {
                add(path, `Missing reconstruction scenario: ${scenario.id}`);
            }
        }
    }
    for (const node of definition.nodes.filter((candidate) => candidate.type === 'argument')) {
        if (!reconstructionPresentation.some((presentation) => presentation.nodeId === node.id)) {
            add(`nodes.${node.id}`, 'Argument node has no reconstruction presentation');
        }
    }
    if (definition.scenarioPackages.every((scenario) => scenario.weight <= 0)) {
        add('scenarioPackages', 'At least one scenario must have positive weight');
    }
    for (const scenario of definition.scenarioPackages) {
        const path = `scenarioPackages.${scenario.id}`;
        if (!Number.isFinite(scenario.weight) || scenario.weight < 0) {
            add(path, 'Scenario weight must be a finite non-negative number');
        }
        if (!characterIds.has(scenario.culpritId)) {
            add(path, `Unknown culprit: ${scenario.culpritId}`);
        }
        else if (!characterById.get(scenario.culpritId)?.portraitAssetId) {
            add(path, `Culprit has no portrait asset: ${scenario.culpritId}`);
        }
        for (const witnessId of scenario.activeWitnessIds) {
            if (!characterIds.has(witnessId)) {
                add(path, `Unknown active witness: ${witnessId}`);
            }
            else if (!characterById.get(witnessId)?.portraitAssetId) {
                add(path, `Witness has no portrait asset: ${witnessId}`);
            }
        }
        for (const placement of scenario.evidencePlacements) {
            if (!evidenceIds.has(placement.evidenceId)) {
                add(path, `Unknown placed evidence: ${placement.evidenceId}`);
            }
            if (!sceneObjectIds.has(placement.sceneObjectId)) {
                add(path, `Unknown placement object: ${placement.sceneObjectId}`);
            }
        }
        for (const statementId of scenario.testimonyStatementIds) {
            if (!statementIds.has(statementId)) {
                add(path, `Unknown testimony statement: ${statementId}`);
            }
            else {
                const speakerId = statementById.get(statementId)?.speakerId;
                if (speakerId && !scenario.activeWitnessIds.includes(speakerId)) {
                    add(path, `Statement ${statementId} belongs to inactive witness: ${speakerId}`);
                }
            }
        }
        for (const contradictionId of scenario.contradictionRuleIds) {
            if (!contradictionIds.has(contradictionId)) {
                add(path, `Unknown contradiction rule: ${contradictionId}`);
            }
        }
        for (const testimonyNode of definition.nodes.filter((candidate) => candidate.type === 'testimony' &&
            nodeAppliesToScenario(candidate, scenario.id))) {
            const configuredStatementIds = testimonyNode.statementIds.length > 0
                ? testimonyNode.statementIds
                : scenario.testimonyStatementIds;
            const activeSpeakers = new Set(configuredStatementIds
                .map((statementId) => statementById.get(statementId))
                .filter((statement) => statement && nodeAppliesToScenario(statement, scenario.id))
                .map((statement) => statement.speakerId));
            if (activeSpeakers.size === 0) {
                add(path, `Testimony node has no active statements: ${testimonyNode.id}`);
            }
            if (activeSpeakers.size > 1) {
                add(path, `Testimony node mixes active witnesses: ${testimonyNode.id}`);
            }
            for (const speakerId of activeSpeakers) {
                if (!testimonyNode.witnessIds.includes(speakerId)) {
                    add(path, `Testimony speaker is not assigned to node ${testimonyNode.id}: ${speakerId}`);
                }
                if (!scenario.activeWitnessIds.includes(speakerId)) {
                    add(path, `Testimony speaker is inactive for scenario ${scenario.id}: ${speakerId}`);
                }
            }
        }
        const hasNonConvictionOutcome = definition.outcomes.some((outcome) => outcome.category !== 'conviction' &&
            outcome.conditions.some((condition) => condition.type === 'scenarioPackageIs' &&
                condition.scenarioPackageId === scenario.id));
        if (!hasNonConvictionOutcome) {
            add(path, 'No scenario-specific non-conviction outcome exists');
        }
    }
    for (const evidence of definition.evidence) {
        if (evidence.admissibility.status === 'conditional' &&
            !evidence.admissibility.requirementFlag) {
            add(`evidence.${evidence.id}`, 'Conditional evidence requires a non-empty flag');
        }
    }
    for (const statement of definition.statements) {
        const path = `statements.${statement.id}`;
        if (!characterIds.has(statement.speakerId)) {
            add(path, `Unknown speaker: ${statement.speakerId}`);
        }
        for (const condition of statement.availableWhen ?? []) {
            validateCondition(path, condition);
        }
        for (const effect of statement.pressEffects ?? []) {
            validateEffect(path, effect);
        }
    }
    for (const rule of definition.contradictionRules) {
        const path = `contradictionRules.${rule.id}`;
        if (!statementIds.has(rule.statementId)) {
            add(path, `Unknown statement: ${rule.statementId}`);
        }
        for (const evidenceId of rule.acceptedEvidenceIds) {
            if (!evidenceIds.has(evidenceId)) {
                add(path, `Unknown accepted evidence: ${evidenceId}`);
            }
        }
        if (!nodeIds.has(rule.successNextNodeId)) {
            add(path, `Unknown success node: ${rule.successNextNodeId}`);
        }
        for (const condition of [
            ...(rule.availableWhen ?? []),
            ...(rule.requires ?? []),
        ]) {
            validateCondition(path, condition);
        }
        for (const effect of rule.successEffects) {
            validateEffect(path, effect);
        }
    }
    for (const node of definition.nodes) {
        const path = `nodes.${node.id}`;
        for (const destination of collectNodeDestinations(node, definition)) {
            if (!nodeIds.has(destination)) {
                add(path, `Unknown destination node: ${destination}`);
            }
        }
        if (node.type === 'locationChoice') {
            for (const locationId of node.locationIds) {
                if (!locationIds.has(locationId)) {
                    add(path, `Unknown location: ${locationId}`);
                }
            }
        }
        if (node.type === 'visualScene') {
            if (!locationIds.has(node.locationId)) {
                add(path, `Unknown scene location: ${node.locationId}`);
            }
            if (!isNonEmptyString(node.backgroundAssetId)) {
                add(path, 'Visual scene requires a background asset ID');
            }
            for (const [scenarioId, requiredIds] of Object.entries(node.requiredDiscoveryIdsByScenario)) {
                if (!scenarioIds.has(scenarioId)) {
                    add(path, `Unknown required-discovery scenario: ${scenarioId}`);
                }
                for (const evidenceId of requiredIds) {
                    if (!evidenceIds.has(evidenceId)) {
                        add(path, `Unknown required evidence: ${evidenceId}`);
                    }
                }
            }
        }
        if (node.type === 'evidencePuzzle') {
            if (!evidenceIds.has(node.evidenceId)) {
                add(path, `Unknown puzzle evidence: ${node.evidenceId}`);
            }
            if (!node.fallbackMode) {
                add(path, 'Gesture puzzle has no accessible fallback');
            }
        }
        if (node.type === 'testimony') {
            for (const witnessId of node.witnessIds) {
                if (!characterIds.has(witnessId)) {
                    add(path, `Unknown witness: ${witnessId}`);
                }
            }
            for (const statementId of node.statementIds) {
                if (!statementIds.has(statementId)) {
                    add(path, `Unknown statement: ${statementId}`);
                }
                else {
                    const speakerId = statementById.get(statementId)?.speakerId;
                    if (speakerId && !node.witnessIds.includes(speakerId)) {
                        add(path, `Statement ${statementId} belongs to a different witness: ${speakerId}`);
                    }
                }
            }
            for (const ruleId of node.contradictionRuleIds) {
                if (!contradictionIds.has(ruleId)) {
                    add(path, `Unknown contradiction rule: ${ruleId}`);
                }
            }
        }
        if (node.type === 'argument') {
            const slotIds = new Set(node.slots.map((slot) => slot.id));
            const propositionIds = new Set(node.propositions.map((proposition) => proposition.id));
            for (const link of node.validLinks) {
                if (!slotIds.has(link.slotId)) {
                    add(path, `Unknown argument slot: ${link.slotId}`);
                }
                if (!propositionIds.has(link.propositionId)) {
                    add(path, `Unknown proposition: ${link.propositionId}`);
                }
                for (const evidenceId of link.evidenceIds) {
                    if (!evidenceIds.has(evidenceId)) {
                        add(path, `Unknown argument evidence: ${evidenceId}`);
                    }
                }
            }
        }
        for (const effect of collectEffects(node))
            validateEffect(path, effect);
        for (const condition of collectConditions(node)) {
            validateCondition(path, condition);
        }
    }
    for (const outcome of definition.outcomes) {
        for (const condition of outcome.conditions) {
            validateCondition(`outcomes.${outcome.id}`, condition);
        }
    }
    const hasFallback = definition.outcomes.some((outcome) => outcome.category === 'conviction' && outcome.conditions.length === 0);
    if (!hasFallback) {
        add('outcomes', 'A condition-free conviction fallback is required');
    }
    if (nodeIds.has(definition.startNodeId)) {
        const visited = new Set();
        const queue = [definition.startNodeId];
        while (queue.length > 0) {
            const nodeId = queue.shift();
            if (visited.has(nodeId))
                continue;
            visited.add(nodeId);
            const node = definition.nodes.find((candidate) => candidate.id === nodeId);
            if (!node)
                continue;
            for (const destination of collectNodeDestinations(node, definition)) {
                if (!visited.has(destination))
                    queue.push(destination);
            }
        }
        for (const node of definition.nodes) {
            if (!visited.has(node.id)) {
                add(`nodes.${node.id}`, 'Node is unreachable from the case start');
            }
        }
    }
    if (outcomeIds.size === 0)
        add('outcomes', 'At least one outcome is required');
    issues.push(...validateReasoningCase(definition));
    return issues;
}
export function assertCourtroomCaseValid(definition) {
    const issues = validateCourtroomCase(definition);
    if (issues.length === 0)
        return;
    const detail = issues
        .map((issue) => `${issue.path}: ${issue.message}`)
        .join('\n');
    throw new Error(`Invalid courtroom case:\n${detail}`);
}
