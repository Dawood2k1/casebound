/**
 * Module: scripts/courtroom-test.cjs
 *
 * Runs behavioural tests for the generic engine and every released scenario package.
 * Pure modules are evaluated directly so seeded branches can be tested without mounting React Native.
 */
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const parser = require('@babel/parser');

// Hash executable tokens rather than raw bytes. This protects approved case data
// while allowing comments and formatting to improve without invalidating the guard.
const executableTokenHash = (path) => {
  const syntax = parser.parse(fs.readFileSync(path, 'utf8'), {
    sourceType: 'unambiguous',
    plugins: ['jsx'],
    tokens: true,
  });
  const tokens = syntax.tokens
    .filter(
      (token) =>
        !['CommentLine', 'CommentBlock'].includes(String(token.type)) &&
        token.type?.label !== 'eof',
    )
    .map((token) => [token.type?.label, token.value]);
  return crypto.createHash('sha256').update(JSON.stringify(tokens)).digest('hex');
};

const loadJavaScriptModule = (path) => {
  const moduleExports = {};
  const moduleSource = fs.readFileSync(path, 'utf8');
  const exportedNames = Array.from(
    moduleSource.matchAll(
      /\bexport\s+(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)/g,
    ),
    (match) => match[1],
  );
  const executableSource = moduleSource.replace(
    /\bexport\s+(?=(?:async\s+)?(?:function|const|let|class)\b)/g,
    '',
  );
  const exportAssignment = `\nObject.assign(exports, { ${exportedNames.join(', ')} });`;

  new Function('exports', 'require', executableSource + exportAssignment)(
    moduleExports,
    () => ({}),
  );
  return moduleExports;
};

const assertJsxSource = (path) => {
  const moduleSource = fs.readFileSync(path, 'utf8');
  assert.ok(moduleSource.length > 200, `${path} should not be empty`);
  assert.match(moduleSource, /\bexport\s+function\b/);
};

const engine = loadJavaScriptModule('src/courtroom/engine.js');
const validation = loadJavaScriptModule('src/courtroom/validation.js');
const reasoningTypes = loadJavaScriptModule('src/courtroom/types.js');
const alignment = loadJavaScriptModule(
  'src/courtroom/puzzles/alignLayers.js',
);
const reasoningEvidence = loadJavaScriptModule(
  'src/courtroom/interactions/reasoningEvidence.js',
);
const feedbackProfiles = loadJavaScriptModule(
  'src/courtroom/feedback/feedbackProfiles.js',
);
const cloudModel = loadJavaScriptModule('src/cloud/cloudModel.js');
const reasoningBoard = loadJavaScriptModule(
  'src/courtroom/interactions/reasoningBoard.js',
);
const reasoningCourtroom = loadJavaScriptModule(
  'src/courtroom/interactions/reasoningCourtroom.js',
);
const reasoningReconstruction = loadJavaScriptModule(
  'src/courtroom/interactions/reasoningReconstruction.js',
);
const counselAssistance = loadJavaScriptModule(
  'src/courtroom/interactions/counselAssistance.js',
);
const { firstObjectionCase } = loadJavaScriptModule(
  'src/courtroom/data/firstObjection.js',
);
const { genericFixtureCase } = loadJavaScriptModule(
  'src/courtroom/data/genericFixture.js',
);
const { lastEncoreCase } = loadJavaScriptModule(
  'src/courtroom/data/lastEncore.js',
);

assert.equal(
  executableTokenHash('src/courtroom/data/firstObjection.js'),
  'a0f15d63ade3450d3be6c60ca666460b0fbbb790fd94444cec2ecab86bb95683',
  'the experiment must retain the reviewed Case 1 live-simulation data',
);
assert.equal(
  executableTokenHash('src/courtroom/data/lastEncore.js'),
  'ad4c4fa1e8e9cff7ec4d0e022207025f4d3cb318ab7f603d47bf6c0686ce2754',
  'the experiment must retain all three Case 2 live-simulation routes',
);

for (const path of [
  'src/courtroom/CourtroomCaseScreen.js',
  'src/courtroom/components/CounselAssistance.js',
  'src/courtroom/components/CourtroomInspection.js',
  'src/courtroom/components/ReasoningEvidenceInteraction.js',
  'src/courtroom/components/ReasoningEvidenceBoard.js',
  'src/courtroom/components/ReasoningCourtroomChallenge.js',
  'src/courtroom/components/BreakpointTrial.js',
  'src/courtroom/components/BreakpointImpact.js',
  'src/courtroom/components/ReasoningReconstruction.js',
  'src/courtroom/components/LiveReconstruction.js',
  'src/courtroom/components/CourtroomSfx.js',
  'src/courtroom/components/CourtroomUI.js',
]) {
  assertJsxSource(path);
}

for (const path of [
  'assets/courtroom/archive-scene.jpg',
  'assets/courtroom/rowan-vale.jpg',
  'assets/courtroom/nia-ellis.jpg',
]) {
  assert.ok(
    fs.statSync(path).size > 10000,
    `${path} should be a non-empty production asset`,
  );
}

for (const path of [
  'assets/courtroom/last-encore/main-stage.jpg',
  'assets/courtroom/last-encore/control-booth.jpg',
  'assets/courtroom/last-encore/prompt-book.jpg',
  'assets/courtroom/last-encore/recovered-cue-strip.jpg',
  'assets/courtroom/last-encore/rehearsal-mark.jpg',
  'assets/courtroom/last-encore/current-stage-mark.jpg',
  'assets/courtroom/last-encore/current-weight-rail.jpg',
  'assets/courtroom/last-encore/signed-weight-manifest.jpg',
  'assets/courtroom/last-encore/ruth-calder.jpg',
  'assets/courtroom/last-encore/mara-venn.jpg',
  'assets/courtroom/last-encore/leo-ash.jpg',
  'assets/courtroom/last-encore/adrian-cross.jpg',
]) {
  assert.ok(
    fs.statSync(path).size > 100000,
    `${path} should be a non-empty final Case 2 asset`,
  );
}

for (const path of [
  'assets/courtroom/sfx/clue.wav',
  'assets/courtroom/sfx/error.wav',
  'assets/courtroom/sfx/impact.wav',
  'assets/courtroom/sfx/inspect.wav',
  'assets/courtroom/sfx/paper.wav',
  'assets/courtroom/sfx/reveal.wav',
  'assets/courtroom/sfx/solve.wav',
  'assets/courtroom/sfx/tick.wav',
]) {
  assert.ok(
    fs.statSync(path).size > 4000,
    `${path} should be a non-empty local sound effect`,
  );
}

for (const removedPath of [
  'src/courtroom/components/CourtroomVoice.js',
  'assets/courtroom/audio/briefing.mp3',
  'assets/courtroom/audio/archive.mp3',
  'assets/courtroom/audio/testimony.mp3',
]) {
  assert.equal(
    fs.existsSync(removedPath),
    false,
    `${removedPath} should remain removed`,
  );
}

const fixedTime = '2026-07-29T12:00:00.000Z';
const node = (id, expectedType) => {
  const result = firstObjectionCase.nodes.find((item) => item.id === id);
  assert.ok(result, `expected node ${id}`);
  assert.equal(result.type, expectedType, `${id} should be ${expectedType}`);
  return result;
};

const seedForScenario = (scenarioId) => {
  for (let seed = 0; seed < 10000; seed += 1) {
    if (
      engine.selectScenarioPackage(firstObjectionCase, seed).id === scenarioId
    ) {
      return seed;
    }
  }
  throw new Error(`No seed selected ${scenarioId}`);
};

const advanceToTestimony = (scenarioId) => {
  const seed = seedForScenario(scenarioId);
  let progress = engine.createCourtroomProgress(
    firstObjectionCase,
    seed,
    fixedTime,
  );
  progress = engine.chooseTransition(
    firstObjectionCase,
    progress,
    'open-archive',
    fixedTime,
  );

  const scene = node('archive-scene', 'visualScene');
  const objectIds =
    scenarioId === 'guard-coverup'
      ? [
          'access-terminal',
          'incident-report',
          'relay-indicator',
          'badge-fragment',
        ]
      : ['access-terminal', 'incident-report', 'seal-photo', 'seal-fibre'];
  for (const objectId of objectIds) {
    const inspection = firstObjectionCase.investigationPresentation[0]
      .inspections.find(
        (candidate) => candidate.sceneObjectId === objectId,
      );
    progress = engine.completeReasoningEvidenceInteraction(
      firstObjectionCase,
      progress,
      scene,
      objectId,
      inspection.evidenceId,
      fixedTime,
    );
  }

  const puzzleTransition =
    scenarioId === 'guard-coverup' ? 'analyse-timeline' : 'analyse-seal';
  progress = engine.chooseTransition(
    firstObjectionCase,
    progress,
    puzzleTransition,
    fixedTime,
  );
  if (scenarioId === 'guard-coverup') {
    const puzzle = node('timeline-puzzle', 'evidencePuzzle');
    progress = engine.completeEvidencePuzzle(progress, puzzle, fixedTime);
    progress = engine.chooseTransition(
      firstObjectionCase,
      progress,
      'prepare-guard-trial',
      fixedTime,
    );
  }

  const strategy = node('investigation-focus', 'resourceDecision');
  const conclusionInputs =
    scenarioId === 'guard-coverup'
      ? [
          [
            'observation-badge-used-not-person',
            'observation-copied-badge-no-identity',
          ],
          [
            'observation-camera-off-before-entry',
            'observation-report-unverified',
          ],
        ]
      : [
          [
            'observation-seal-original-direction',
            'observation-seal-replaced-backwards',
          ],
          [
            'conclusion-seal-was-replaced',
            'observation-report-unverified',
          ],
        ];
  for (const inputItemIds of conclusionInputs) {
    const result = engine.connectReasoningItems(
      firstObjectionCase,
      progress,
      strategy,
      inputItemIds,
      fixedTime,
    );
    assert.equal(result.accepted, true);
    progress = result.progress;
  }
  assert.equal(
    engine.reasoningCourtEntryMet(firstObjectionCase, progress),
    true,
    'the required player-created conclusions should unlock court',
  );
  progress = engine.chooseResourceDecision(
    firstObjectionCase,
    progress,
    strategy,
    scenarioId === 'guard-coverup'
      ? 'establish-timing'
      : 'establish-provenance',
    fixedTime,
  );
  return progress;
};

const exposeScenarioContradiction = (scenarioId) => {
  let progress = advanceToTestimony(scenarioId);
  const testimony = node('testimony', 'testimony');
  const statements = engine.getActiveStatements(
    firstObjectionCase,
    testimony,
    progress,
  );
  const expectedSpeaker = scenarioId === 'guard-coverup' ? 'vale' : 'ellis';
  assert.equal(statements.length, 3, 'each scenario needs three statements');
  assert.deepEqual(
    new Set(statements.map((statement) => statement.speakerId)),
    new Set([expectedSpeaker]),
    'a scenario must never mix witnesses',
  );

  const challenges =
    scenarioId === 'guard-coverup'
      ? [
          {
            statementId: 'vale-badge-claim',
            itemId: 'conclusion-badge-does-not-identify-amara',
            relationship: 'doesNotProve',
          },
          {
            statementId: 'vale-camera-claim',
            itemId: 'conclusion-camera-story-unreliable',
            relationship: 'sourceUnreliable',
          },
        ]
      : [
          {
            statementId: 'ellis-seal-claim',
            itemId: 'conclusion-seal-was-replaced',
            relationship: 'contradicts',
          },
          {
            statementId: 'ellis-response-time',
            itemId: 'conclusion-official-story-unreliable',
            relationship: 'sourceUnreliable',
          },
        ];

  for (const [index, challenge] of challenges.entries()) {
    const statement = statements.find(
      (candidate) => candidate.id === challenge.statementId,
    );
    assert.ok(statement, `${challenge.statementId} should be active`);
    progress = engine.pressReasoningClaim(
      firstObjectionCase,
      progress,
      testimony,
      challenge.statementId,
      fixedTime,
    ).progress;
    const result = engine.challengeReasoningClaim(
      firstObjectionCase,
      progress,
      testimony,
      challenge.statementId,
      [challenge.itemId],
      challenge.relationship,
      fixedTime,
    );
    assert.equal(result.accepted, true);
    assert.equal(result.strength, 'strong');
    assert.equal(result.confidenceChange, 20);
    assert.equal(result.roundComplete, index === challenges.length - 1);
    progress = result.progress;
  }

  assert.equal(progress.currentNodeId, 'argument-board');
  return progress;
};

const completeScenario = (scenarioId, linkCount) => {
  let progress = exposeScenarioContradiction(scenarioId);
  const argument = node('argument-board', 'argument');
  const prefix = scenarioId === 'guard-coverup' ? 'guard' : 'clerk';
  const linkIds = [
    `${prefix}-link-record`,
    `${prefix}-link-access`,
    `${prefix}-link-identity`,
  ];
  for (const linkId of linkIds.slice(0, linkCount)) {
    progress = engine.completeArgumentLink(
      progress,
      argument,
      linkId,
      fixedTime,
    );
  }
  progress = engine.chooseTransition(
    firstObjectionCase,
    progress,
    'present-closing-argument',
    fixedTime,
  );
  return engine.finalizeVerdict(firstObjectionCase, progress, fixedTime);
};

const prepareReasoningReconstruction = (scenarioId) => {
  let progress = exposeScenarioContradiction(scenarioId);
  const argument = node('argument-board', 'argument');
  const reconstruction = firstObjectionCase.reasoning.reconstruction;
  const eventCards = reasoningReconstruction
    .getActiveReconstructionEventCards(firstObjectionCase, progress);
  const slots = reconstruction.slots;
  const orderedCards = reasoningReconstruction
    .getOrderedReconstructionEventCards(firstObjectionCase, progress);

  assert.deepEqual(
    reasoningReconstruction.getOrderedReconstructionEventCards(
      firstObjectionCase,
      progress,
    ),
    orderedCards,
    'a reconstruction tray should be deterministic for one seed',
  );
  assert.equal(
    orderedCards.every(
      (eventCard, index) => eventCard.correctSlotId === slots[index].id,
    ),
    false,
    'the event tray must never hand the player an already-solved sequence',
  );

  for (const [index, eventCard] of eventCards.entries()) {
    progress = engine.placeReasoningReconstructionEvent(
      firstObjectionCase,
      progress,
      argument,
      eventCard.id,
      slots[(index + 1) % slots.length].id,
      fixedTime,
    );
  }
  const rejectedSequence =
    engine.confirmReasoningReconstructionSequence(
      firstObjectionCase,
      progress,
      argument,
      fixedTime,
    );
  assert.equal(rejectedSequence.complete, false);
  assert.ok(rejectedSequence.correctCount < eventCards.length);
  assert.equal(
    rejectedSequence.progress,
    progress,
    'a wrong sequence should explain progress without mutating the case',
  );

  for (const eventCard of eventCards) {
    progress = engine.placeReasoningReconstructionEvent(
      firstObjectionCase,
      progress,
      argument,
      eventCard.id,
      eventCard.correctSlotId,
      fixedTime,
    );
  }
  const acceptedSequence =
    engine.confirmReasoningReconstructionSequence(
      firstObjectionCase,
      progress,
      argument,
      fixedTime,
    );
  assert.equal(acceptedSequence.complete, true);
  assert.equal(acceptedSequence.correctCount, eventCards.length);
  progress = acceptedSequence.progress;
  assert.equal(progress.reasoningReconstructionSequenceComplete, true);
  assert.deepEqual(
    new Set(progress.completedReasoningReconstructionEventCardIds),
    new Set(eventCards.map((eventCard) => eventCard.id)),
  );

  return { progress, argument, eventCards };
};

const finishReasoningReconstruction = (
  scenarioId,
  evidenceLinkIds,
) => {
  let { progress, argument } =
    prepareReasoningReconstruction(scenarioId);
  const activeLinks = reasoningReconstruction
    .getActiveReconstructionEvidenceLinks(firstObjectionCase, progress);

  for (const linkId of evidenceLinkIds) {
    const link = activeLinks.find((candidate) => candidate.id === linkId);
    assert.ok(link, `${linkId} should be active for ${scenarioId}`);
    for (const itemId of link.itemIds) {
      progress = engine.toggleReasoningReconstructionEvidence(
        firstObjectionCase,
        progress,
        argument,
        link.eventCardId,
        itemId,
        fixedTime,
      );
    }
  }

  const submitted = engine.submitReasoningReconstruction(
    firstObjectionCase,
    progress,
    argument,
    fixedTime,
  );
  assert.equal(
    submitted.progress.submittedReasoningReconstructionId,
    'first-objection-reconstruction',
  );
  const repeatedSubmission = engine.submitReasoningReconstruction(
    firstObjectionCase,
    submitted.progress,
    argument,
    fixedTime,
  );
  assert.equal(repeatedSubmission.alreadySubmitted, true);
  assert.equal(repeatedSubmission.progress, submitted.progress);

  const moved = engine.chooseTransition(
    firstObjectionCase,
    submitted.progress,
    'present-closing-argument',
    fixedTime,
  );
  return engine.finalizeVerdict(firstObjectionCase, moved, fixedTime);
};

for (const scenarioId of ['guard-coverup', 'clerk-coverup']) {
  const { progress, argument, eventCards } =
    prepareReasoningReconstruction(scenarioId);
  assert.throws(
    () =>
      engine.submitReasoningReconstruction(
        firstObjectionCase,
        progress,
        argument,
        fixedTime,
      ),
    /At least one reconstruction event needs attached proof/,
    'a bare timeline must not be submitted without a proof link',
  );
  const foreignEventId =
    scenarioId === 'guard-coverup'
      ? 'event-clerk-open-cabinet'
      : 'event-guard-cut-camera';
  assert.throws(
    () =>
      engine.placeReasoningReconstructionEvent(
        firstObjectionCase,
        progress,
        argument,
        foreignEventId,
        firstObjectionCase.reasoning.reconstruction.slots[0].id,
        fixedTime,
      ),
    /not active/,
    'a seeded route must reject another package’s event card',
  );
  assert.throws(
    () =>
      engine.toggleReasoningReconstructionEvidence(
        firstObjectionCase,
        progress,
        argument,
        eventCards[0].id,
        'missing-reconstruction-proof',
        fixedTime,
      ),
    /was not earned/,
    'the reconstruction must reject proof the player never earned',
  );
}

const preSequenceProofProgress =
  exposeScenarioContradiction('guard-coverup');
assert.throws(
  () =>
    engine.toggleReasoningReconstructionEvidence(
      firstObjectionCase,
      preSequenceProofProgress,
      node('argument-board', 'argument'),
      'event-guard-copy-badge',
      'conclusion-badge-does-not-identify-amara',
      fixedTime,
    ),
  /sequence must be confirmed first/,
  'proof attachment must stay locked until the player solves the event order',
);

let replacementProof = prepareReasoningReconstruction(
  'guard-coverup',
);
replacementProof.progress =
  engine.toggleReasoningReconstructionEvidence(
    firstObjectionCase,
    replacementProof.progress,
    replacementProof.argument,
    'event-guard-copy-badge',
    'conclusion-badge-does-not-identify-amara',
    fixedTime,
  );
replacementProof.progress =
  engine.toggleReasoningReconstructionEvidence(
    firstObjectionCase,
    replacementProof.progress,
    replacementProof.argument,
    'event-guard-copy-badge',
    'observation-report-unverified',
    fixedTime,
  );
assert.deepEqual(
  replacementProof.progress
    .reasoningReconstructionEvidenceItemIdsByEventCardId[
      'event-guard-copy-badge'
    ],
  ['observation-report-unverified'],
  'choosing another proof card should replace the previous one-card attachment',
);
assert.equal(
  reasoningReconstruction.getSatisfiedReconstructionEvidenceLinkIds(
    firstObjectionCase,
    replacementProof.progress,
  ).includes('link-guard-access'),
  false,
  'replacing correct proof with a different finding should break that link',
);

const guardReconstructionLinks = reasoningReconstruction
  .getActiveReconstructionEvidenceLinks(
    firstObjectionCase,
    prepareReasoningReconstruction('guard-coverup').progress,
  );
const clerkReconstructionLinks = reasoningReconstruction
  .getActiveReconstructionEvidenceLinks(
    firstObjectionCase,
    prepareReasoningReconstruction('clerk-coverup').progress,
  );
assert.equal(
  finishReasoningReconstruction(
    'guard-coverup',
    guardReconstructionLinks.map((link) => link.id),
  ).outcomeId,
  'guard-acquittal',
  'a complete guard timeline with its proof chain should acquit Amara',
);
assert.equal(
  finishReasoningReconstruction(
    'clerk-coverup',
    clerkReconstructionLinks.map((link) => link.id),
  ).outcomeId,
  'clerk-acquittal',
  'a complete clerk timeline with its proof chain should acquit Amara',
);
assert.equal(
  finishReasoningReconstruction(
    'guard-coverup',
    ['link-guard-camera'],
  ).outcomeId,
  'guard-mistrial',
  'one decisive guard proof should create reasonable doubt without proving the culprit',
);
assert.equal(
  finishReasoningReconstruction(
    'clerk-coverup',
    ['link-clerk-drive'],
  ).outcomeId,
  'clerk-mistrial',
  'one decisive clerk proof should create reasonable doubt without proving the culprit',
);

let convictionReconstruction =
  prepareReasoningReconstruction('guard-coverup');
const wrongProofItem = 'observation-report-unverified';
convictionReconstruction.progress =
  engine.toggleReasoningReconstructionEvidence(
    firstObjectionCase,
    convictionReconstruction.progress,
    convictionReconstruction.argument,
    'event-guard-copy-badge',
    wrongProofItem,
    fixedTime,
  );
const convictionSubmission = engine.submitReasoningReconstruction(
  firstObjectionCase,
  convictionReconstruction.progress,
  convictionReconstruction.argument,
  fixedTime,
);
assert.equal(convictionSubmission.outcomeId, 'conviction');
const convictionMoved = engine.chooseTransition(
  firstObjectionCase,
  convictionSubmission.progress,
  'present-closing-argument',
  fixedTime,
);
assert.equal(
  engine.finalizeVerdict(
    firstObjectionCase,
    convictionMoved,
    fixedTime,
  ).outcomeId,
  'conviction',
  'a correctly ordered but unsupported theory should still be able to lose',
);

assert.deepEqual(
  validation.validateCourtroomCase(firstObjectionCase),
  [],
  'the flagship case definition should be structurally valid',
);
assert.ok(
  firstObjectionCase.reasoning,
  'R1.3 should keep Case 1 on the generic reasoning contract',
);
assert.deepEqual(
  lastEncoreCase.reasoning.activeModules,
  ['evidence', 'board', 'courtroom', 'reconstruction'],
  'R2.4 should activate Case 2 across the complete reasoning loop',
);
assert.deepEqual(
  validation.validateReasoningCase(lastEncoreCase),
  [],
  'the modular reasoning validator should accept Case 2 evidence-and-board activation',
);
assert.deepEqual(
  validation.validateReasoningCase(firstObjectionCase),
  [],
  'Case 1 should satisfy the opted-in reasoning contract',
);

const archiveScene = node('archive-scene', 'visualScene');
const archivePresentation = firstObjectionCase.investigationPresentation.find(
  (presentation) => presentation.sceneNodeId === archiveScene.id,
);
assert.ok(archivePresentation, 'the archive scene needs presentation data');
assert.deepEqual(
  {
    eyebrow: archivePresentation.eyebrow,
    title: archivePresentation.title,
    instructionTitle: archivePresentation.instructionTitle,
    instructionText: archivePresentation.instructionText,
    sceneAccessibilityLabel: archivePresentation.sceneAccessibilityLabel,
  },
  {
    eyebrow: 'Archive investigation',
    title: 'Walk the scene',
    instructionTitle: 'Build your own case',
    instructionText:
      'Open a gold focus point, inspect the raw record and perform the evidence test. A correct finding is recorded automatically.',
    sceneAccessibilityLabel:
      'Court archive containing several objects to inspect',
  },
  'Case 1 should use the concise R1.2 investigation instruction',
);
assert.deepEqual(
  new Set(
    archivePresentation.inspections.map(
      (inspectionDefinition) => inspectionDefinition.sceneObjectId,
    ),
  ),
  new Set(archiveScene.objects.map((object) => object.id)),
  'every archive object should have one supplied inspection definition',
);
for (const inspectionDefinition of archivePresentation.inspections) {
  const sceneObject = archiveScene.objects.find(
    (object) => object.id === inspectionDefinition.sceneObjectId,
  );
  assert.ok(sceneObject, 'inspection scene-object references must resolve');
  assert.ok(
    sceneObject.effects.some(
      (effect) => effect.evidenceId === inspectionDefinition.evidenceId,
    ),
    'inspection clue references must match the scene-object effect',
  );
}
const inspectionPresentationByObjectId = new Map(
  archivePresentation.inspections.map((inspectionDefinition) => [
    inspectionDefinition.sceneObjectId,
    inspectionDefinition,
  ]),
);
assert.equal(
  inspectionPresentationByObjectId.get('badge-fragment')
    .revealAfterEvidenceId,
  'incident-report',
  'the copied badge should still be revealed by reading the report',
);
assert.equal(
  inspectionPresentationByObjectId.get('seal-photo').revealAfterEvidenceId,
  'incident-report',
  'the original seal photograph should appear after the overlapping report is examined',
);
assert.equal(
  inspectionPresentationByObjectId.get('seal-fibre')
    .revealAfterEvidenceId,
  'seal-photo',
  'the recovered seal test should follow its photographic reference',
);

const caseOneReasoningEvidence = firstObjectionCase.reasoning.evidenceItems;
assert.equal(
  caseOneReasoningEvidence.length,
  archiveScene.objects.length,
  'every Case 1 archive object should use one reasoning interaction',
);
assert.deepEqual(
  new Set(
    caseOneReasoningEvidence.map((item) => item.interactionRendererId),
  ),
  new Set([
    'linkFacts',
    'documentTarget',
    'scrubTimeline',
    'rotateMatch',
  ]),
  'Case 1 should exercise direct fact-linking, timeline scrubbing, document attention and physical rotation',
);
assert.equal(
  reasoningEvidence.getReasoningEvidenceItem(
    firstObjectionCase,
    'relay-log',
    'guard-coverup',
  ).interactionRendererId,
  'scrubTimeline',
  'the guard package should resolve its relay interaction from case data',
);
assert.equal(
  reasoningEvidence.getReasoningEvidenceItem(
    firstObjectionCase,
    'relay-log',
    'clerk-coverup',
  ),
  null,
  'scenario-scoped raw evidence must not leak into another seed',
);
assert.ok(
  caseOneReasoningEvidence.every(
    (item) => item.interaction.motionControl === undefined,
  ),
  'no released Case 1 seed should expose unreliable tilt controls',
);
assert.ok(
  lastEncoreCase.puzzlePresentation.every(
    (presentation) => presentation.motionControl === undefined,
  ),
  'no released Case 2 seed should expose unreliable tilt controls',
);
const relayTouchItem = reasoningEvidence.getReasoningEvidenceItem(
  firstObjectionCase,
  'relay-log',
  'guard-coverup',
);
assert.equal(relayTouchItem.interaction.motionControl, undefined);
assert.equal(relayTouchItem.interaction.lockLabel, undefined);
const accessReasoningItem = reasoningEvidence.getReasoningEvidenceItem(
  firstObjectionCase,
  'access-log',
  'guard-coverup',
);
assert.equal(
  reasoningEvidence.isCorrectFactSelection(accessReasoningItem, [
    'access-badge',
    'access-sensor',
  ]),
  true,
  'the access record should accept the player-created credential-to-sensor link',
);
const relayReasoningItem = reasoningEvidence.getReasoningEvidenceItem(
  firstObjectionCase,
  'relay-log',
  'guard-coverup',
);
assert.equal(
  reasoningEvidence.isCorrectTimelineFact(relayReasoningItem, 'relay-cut'),
  true,
  'the relay scrubber should resolve the moment the live feed ended',
);
assert.equal(
  reasoningEvidence.isCorrectInterpretation(
    accessReasoningItem,
    'access-amara-entered',
  ),
  false,
  'the access record must reject identity as an unsupported inference',
);

const puzzlePresentationByNodeId = new Map(
  firstObjectionCase.puzzlePresentation.map((presentation) => [
    presentation.nodeId,
    presentation,
  ]),
);
const timelinePresentation = puzzlePresentationByNodeId.get(
  'timeline-puzzle',
);
assert.deepEqual(
  timelinePresentation.frames,
  [
    {
      id: 'frame-21-17-36',
      time: '21:17:36',
      figureLeft: '18%',
      crateTop: 30,
    },
    {
      id: 'frame-21-17-38',
      time: '21:17:38',
      figureLeft: '32%',
      crateTop: 27,
    },
    {
      id: 'frame-21-17-40',
      time: '21:17:40',
      figureLeft: '51%',
      crateTop: 24,
    },
    {
      id: 'frame-21-17-42',
      time: '21:17:42',
      figureLeft: '51%',
      crateTop: 24,
    },
    {
      id: 'frame-21-17-44',
      time: '21:17:44',
      figureLeft: '51%',
      crateTop: 24,
    },
  ],
  'the original five camera frames should be restored in case data',
);
assert.equal(timelinePresentation.successFrameId, 'frame-21-17-42');
assert.equal(
  puzzlePresentationByNodeId.has('seal-puzzle'),
  false,
  'the seal manipulation should happen once inside raw-evidence inspection',
);

assert.deepEqual(
  new Set(
    firstObjectionCase.scenarioPresentation.map(
      (presentation) => presentation.scenarioPackageId,
    ),
  ),
  new Set(['guard-coverup', 'clerk-coverup']),
  'every seeded scenario should supply its strategy and testimony presentation',
);
for (const presentation of firstObjectionCase.scenarioPresentation) {
  assert.equal(
    presentation.testimony.nodeId,
    'testimony',
    'Case 1 should retain its existing single testimony presentation',
  );
  assert.equal(
    presentation.testimonyRounds,
    undefined,
    'the repeated-round contract must not rewrite Case 1 data',
  );
}
const reconstructionPresentation =
  firstObjectionCase.reconstructionPresentation.find(
    (presentation) => presentation.nodeId === 'argument-board',
  );
assert.equal(reconstructionPresentation.rendererKind, 'archiveSequence');
for (const scenarioPackage of reconstructionPresentation.scenarioPackages) {
  assert.equal(scenarioPackage.stages.length, 3);
  for (const stage of scenarioPackage.stages) {
    assert.ok(
      node('argument-board', 'argument').validLinks.some(
        (link) => link.id === stage.argumentLinkId,
      ),
      'every reconstruction stage should complete a real argument link',
    );
  }
}

for (let seed = 0; seed < 100; seed += 1) {
  assert.equal(
    engine.selectScenarioPackage(firstObjectionCase, seed).id,
    engine.selectScenarioPackage(firstObjectionCase, seed).id,
    'the same seed must always select the same scenario package',
  );
}
assert.deepEqual(
  new Set(
    Array.from({ length: 100 }, (_, seed) =>
      engine.selectScenarioPackage(firstObjectionCase, seed).id,
    ),
  ),
  new Set(['guard-coverup', 'clerk-coverup']),
  'the seed range should exercise both coherent scenario packages',
);

const newProgress = engine.createCourtroomProgress(
  firstObjectionCase,
  seedForScenario('guard-coverup'),
  fixedTime,
);
assert.equal(newProgress.credibility, 60);
assert.equal(newProgress.investigationActions, 1);
assert.equal(newProgress.flags['truth.guardCoverup'], true);
assert.deepEqual(newProgress.completedEvidenceInteractionIds, []);
assert.deepEqual(newProgress.createdObservationIds, []);
assert.deepEqual(newProgress.createdConclusionIds, []);
assert.deepEqual(newProgress.completedReasoningClaimIds, []);
assert.deepEqual(newProgress.acceptedReasoningArgumentIds, []);
assert.deepEqual(newProgress.rejectedReasoningArgumentKeys, []);
assert.deepEqual(newProgress.reasoningReconstructionPlacementBySlotId, {});
assert.deepEqual(
  newProgress.reasoningReconstructionEvidenceItemIdsByEventCardId,
  {},
);
assert.equal(newProgress.reasoningReconstructionSequenceComplete, false);
assert.deepEqual(
  newProgress.completedReasoningReconstructionEventCardIds,
  [],
);
assert.deepEqual(
  newProgress.completedReasoningReconstructionEvidenceLinkIds,
  [],
);
assert.equal(newProgress.submittedReasoningReconstructionId, null);
assert.equal(
  newProgress.reasoningClaimStateById['reasoning-vale-camera-claim'],
  'calm',
);
assert.equal(
  Object.values(newProgress.evidenceStateById).every(
    (state) => state.discovered === false,
  ),
  true,
);

let reasoningProgress = engine.chooseTransition(
  firstObjectionCase,
  newProgress,
  'open-archive',
  fixedTime,
);
reasoningProgress = engine.completeReasoningEvidenceInteraction(
  firstObjectionCase,
  reasoningProgress,
  archiveScene,
  'access-terminal',
  'access-log',
  fixedTime,
);
assert.equal(reasoningProgress.evidenceStateById['access-log'].discovered, true);
assert.deepEqual(reasoningProgress.completedEvidenceInteractionIds, [
  'interpret-archive-access-log',
]);
assert.deepEqual(reasoningProgress.createdObservationIds, [
  'observation-badge-used-not-person',
]);
assert.equal(
  reasoningProgress.decisionHistory.at(-1).actionId,
  'reasoning-evidence:interpret-archive-access-log:complete',
  'one successful interaction should record evidence and observation together',
);
assert.equal(
  engine.completeReasoningEvidenceInteraction(
    firstObjectionCase,
    reasoningProgress,
    archiveScene,
    'access-terminal',
    'access-log',
    fixedTime,
  ),
  reasoningProgress,
  'repeating a completed interaction should be idempotent',
);
assert.throws(
  () =>
    engine.completeReasoningEvidenceInteraction(
      firstObjectionCase,
      reasoningProgress,
      archiveScene,
      'access-terminal',
      'incident-report',
      fixedTime,
    ),
  /Reasoning evidence does not match scene object/,
  'an interaction must not file evidence through the wrong scene object',
);
assert.throws(
  () =>
    engine.completeReasoningEvidenceInteraction(
      firstObjectionCase,
      reasoningProgress,
      archiveScene,
      'seal-fibre',
      'seal-fibre',
      fixedTime,
    ),
  /Scene object is not currently available/,
  'a guard seed must not complete the clerk-only seal interaction',
);

const lastEncoreProgress = engine.createCourtroomProgress(
  lastEncoreCase,
  0,
  fixedTime,
);
assert.deepEqual(
  lastEncoreProgress.completedEvidenceInteractionIds,
  [],
  'Case 2 should allocate raw-evidence interaction state',
);
assert.deepEqual(
  lastEncoreProgress.createdObservationIds,
  [],
  'Case 2 should allocate observation state',
);
assert.deepEqual(
  lastEncoreProgress.createdConclusionIds,
  [],
  'Case 2 should allocate reasoning-board conclusion state',
);
assert.equal(
  lastEncoreProgress.reasoningClaimStateById['reasoning-encore-ruth-change'],
  'calm',
  'Case 2 should allocate generic reasoning courtroom state',
);
assert.deepEqual(
  lastEncoreProgress.completedReasoningClaimIds,
  [],
  'Case 2 should allocate completed reasoning claim state',
);
assert.deepEqual(
  lastEncoreProgress.acceptedReasoningArgumentIds,
  [],
  'Case 2 should allocate accepted reasoning argument state',
);
assert.deepEqual(
  lastEncoreProgress.rejectedReasoningArgumentKeys,
  [],
  'Case 2 should allocate rejected reasoning argument state',
);
assert.deepEqual(
  lastEncoreProgress.reasoningReconstructionPlacementBySlotId,
  {},
  'Case 2 should allocate reconstruction placement state',
);
assert.deepEqual(
  lastEncoreProgress.reasoningReconstructionEvidenceItemIdsByEventCardId,
  {},
  'Case 2 should allocate reconstruction proof state',
);
assert.equal(
  lastEncoreProgress.reasoningReconstructionSequenceComplete,
  false,
  'Case 2 should start with an unconfirmed reconstruction',
);
assert.deepEqual(
  lastEncoreProgress.completedReasoningReconstructionEventCardIds,
  [],
  'Case 2 should start without completed reconstruction events',
);
assert.deepEqual(
  lastEncoreProgress.completedReasoningReconstructionEvidenceLinkIds,
  [],
  'Case 2 should start without completed reconstruction proof links',
);
assert.equal(
  lastEncoreProgress.submittedReasoningReconstructionId,
  null,
  'Case 2 should start without a submitted reconstruction',
);

const strategyNode = node('investigation-focus', 'resourceDecision');
const guardBoardProgress = {
  ...newProgress,
  currentNodeId: strategyNode.id,
  visitedNodeIds: [...newProgress.visitedNodeIds, strategyNode.id],
  createdObservationIds: [
    'observation-badge-used-not-person',
    'observation-report-unverified',
    'observation-camera-off-before-entry',
    'observation-copied-badge-no-identity',
  ],
};
assert.equal(
  reasoningBoard.getReasoningBoardPresentation(
    firstObjectionCase,
    strategyNode.id,
  ).rendererId,
  'spatialConnections',
  'Case 1 should activate the generic spatial connection board at strategy',
);
assert.equal(
  reasoningBoard.getReasoningBoardItems(
    firstObjectionCase,
    guardBoardProgress,
  ).length,
  4,
  'the board should begin with the four observations earned in the scene',
);
assert.deepEqual(
  reasoningBoard.getRequiredReasoningConclusionIds(
    firstObjectionCase,
    guardBoardProgress,
  ),
  [
    'conclusion-badge-does-not-identify-amara',
    'conclusion-camera-story-unreliable',
  ],
  'the active seed should choose its own court-entry conclusions',
);
assert.equal(
  reasoningBoard.isReasoningBoardComplete(
    firstObjectionCase,
    guardBoardProgress,
  ),
  false,
);
assert.throws(
  () =>
    engine.chooseResourceDecision(
      firstObjectionCase,
      guardBoardProgress,
      strategyNode,
      'establish-timing',
      fixedTime,
    ),
  /Required reasoning conclusions/,
  'the engine must not let the UI skip the conclusion board',
);
const rejectedBoardLink = engine.connectReasoningItems(
  firstObjectionCase,
  guardBoardProgress,
  strategyNode,
  [
    'observation-badge-used-not-person',
    'observation-camera-off-before-entry',
  ],
  fixedTime,
);
assert.equal(rejectedBoardLink.accepted, false);
assert.equal(
  rejectedBoardLink.progress,
  guardBoardProgress,
  'an exploratory but unsupported link should not punish or mutate the player',
);
const badgeConclusionResult = engine.connectReasoningItems(
  firstObjectionCase,
  guardBoardProgress,
  strategyNode,
  [
    'observation-badge-used-not-person',
    'observation-copied-badge-no-identity',
  ],
  fixedTime,
);
assert.equal(badgeConclusionResult.accepted, true);
assert.equal(
  badgeConclusionResult.conclusionId,
  'conclusion-badge-does-not-identify-amara',
);
assert.deepEqual(badgeConclusionResult.progress.createdConclusionIds, [
  'conclusion-badge-does-not-identify-amara',
]);
assert.equal(
  badgeConclusionResult.progress.decisionHistory.at(-1).actionId,
  'reasoning-conclusion:conclusion-badge-does-not-identify-amara:complete',
);
assert.equal(
  reasoningBoard.getReasoningBoardItems(
    firstObjectionCase,
    badgeConclusionResult.progress,
  ).some(
    (item) =>
      item.id === 'conclusion-badge-does-not-identify-amara' &&
      item.kind === 'conclusion',
  ),
  true,
  'a created conclusion should become a reusable board item',
);
assert.equal(
  reasoningBoard.getReasoningBoardItems(
    firstObjectionCase,
    badgeConclusionResult.progress,
  )[0].id,
  'conclusion-badge-does-not-identify-amara',
  'a newly created conclusion should appear before raw observations so its next connection is obvious on a phone',
);
const repeatedBadgeConclusion = engine.connectReasoningItems(
  firstObjectionCase,
  badgeConclusionResult.progress,
  strategyNode,
  [
    'observation-copied-badge-no-identity',
    'observation-badge-used-not-person',
  ],
  fixedTime,
);
assert.equal(repeatedBadgeConclusion.alreadyCreated, true);
assert.equal(
  repeatedBadgeConclusion.progress,
  badgeConclusionResult.progress,
  'reconnecting the same inputs should be idempotent in either order',
);
const completeGuardBoard = engine.connectReasoningItems(
  firstObjectionCase,
  badgeConclusionResult.progress,
  strategyNode,
  [
    'observation-report-unverified',
    'observation-camera-off-before-entry',
  ],
  fixedTime,
).progress;
assert.equal(
  reasoningBoard.isReasoningBoardComplete(
    firstObjectionCase,
    completeGuardBoard,
  ),
  true,
  'both seed-specific conclusions should complete the guard board',
);
assert.equal(
  engine.reasoningCourtEntryMet(firstObjectionCase, completeGuardBoard),
  true,
);

const clerkSeedProgress = engine.createCourtroomProgress(
  firstObjectionCase,
  seedForScenario('clerk-coverup'),
  fixedTime,
);
const clerkBoardProgress = {
  ...clerkSeedProgress,
  currentNodeId: strategyNode.id,
  visitedNodeIds: [...clerkSeedProgress.visitedNodeIds, strategyNode.id],
  createdObservationIds: [
    'observation-badge-used-not-person',
    'observation-report-unverified',
    'observation-seal-original-direction',
    'observation-seal-replaced-backwards',
  ],
};
assert.throws(
  () =>
    engine.connectReasoningItems(
      firstObjectionCase,
      clerkBoardProgress,
      strategyNode,
      [
        'conclusion-seal-was-replaced',
        'observation-report-unverified',
      ],
      fixedTime,
    ),
  /unavailable item/,
  'a chained conclusion cannot be used before the player creates it',
);
const sealConclusionResult = engine.connectReasoningItems(
  firstObjectionCase,
  clerkBoardProgress,
  strategyNode,
  [
    'observation-seal-original-direction',
    'observation-seal-replaced-backwards',
  ],
  fixedTime,
);
const completeClerkBoard = engine.connectReasoningItems(
  firstObjectionCase,
  sealConclusionResult.progress,
  strategyNode,
  [
    'conclusion-seal-was-replaced',
    'observation-report-unverified',
  ],
  fixedTime,
).progress;
assert.deepEqual(completeClerkBoard.createdConclusionIds, [
  'conclusion-seal-was-replaced',
  'conclusion-official-story-unreliable',
]);
assert.equal(
  reasoningBoard.isReasoningBoardComplete(
    firstObjectionCase,
    completeClerkBoard,
  ),
  true,
  'the clerk route should support a conclusion built from an earlier conclusion',
);

let sealReasoningProgress = engine.createCourtroomProgress(
  firstObjectionCase,
  seedForScenario('clerk-coverup'),
  fixedTime,
);
sealReasoningProgress = engine.chooseTransition(
  firstObjectionCase,
  sealReasoningProgress,
  'open-archive',
  fixedTime,
);
for (const [objectId, evidenceId] of [
  ['seal-photo', 'seal-photo'],
  ['seal-fibre', 'seal-fibre'],
]) {
  sealReasoningProgress = engine.completeReasoningEvidenceInteraction(
    firstObjectionCase,
    sealReasoningProgress,
    archiveScene,
    objectId,
    evidenceId,
    fixedTime,
  );
}
assert.equal(
  sealReasoningProgress.evidenceStateById['reversed-seal'].examined,
  true,
  'the in-inspection seal test should create the existing courtroom proof',
);
assert.ok(
  sealReasoningProgress.createdObservationIds.includes(
    'observation-seal-replaced-backwards',
  ),
  'the seal test should automatically create its player-earned observation',
);

const guardAcquittal = completeScenario('guard-coverup', 3);
assert.equal(guardAcquittal.outcomeId, 'guard-acquittal');
const clerkAcquittal = completeScenario('clerk-coverup', 3);
assert.equal(clerkAcquittal.outcomeId, 'clerk-acquittal');
assert.equal(
  completeScenario('guard-coverup', 2).outcomeId,
  'guard-mistrial',
);
assert.equal(
  completeScenario('clerk-coverup', 2).outcomeId,
  'clerk-mistrial',
);

let losingProgress = advanceToTestimony('guard-coverup');
losingProgress = engine.chooseTransition(
  firstObjectionCase,
  losingProgress,
  'rest-with-current-record',
  fixedTime,
);
assert.equal(
  engine.finalizeVerdict(firstObjectionCase, losingProgress, fixedTime)
    .outcomeId,
  'conviction',
  'the player must be able to lose the case',
);

let failedPresentation = advanceToTestimony('guard-coverup');
const reasoningTestimony = node('testimony', 'testimony');
assert.equal(
  reasoningCourtroom.getReasoningCourtroomPresentation(
    firstObjectionCase,
    reasoningTestimony.id,
  ).rendererId,
  'breakpointTrial',
);
assert.deepEqual(
  reasoningCourtroom.getRequiredReasoningClaimIds(
    firstObjectionCase,
    failedPresentation,
    reasoningTestimony.id,
  ),
  [
    'reasoning-vale-camera-claim',
    'reasoning-vale-badge-claim',
  ],
);
const directCameraClaim = reasoningCourtroom.getReasoningClaimForStatement(
  firstObjectionCase,
  failedPresentation,
  'vale-camera-claim',
);
assert.equal(
  reasoningCourtroom.inferReasoningRelationship(
    firstObjectionCase,
    failedPresentation,
    directCameraClaim,
    ['conclusion-camera-story-unreliable'],
  ),
  'sourceUnreliable',
  'direct presentation should infer the accepted logical relationship from the claim and conclusion',
);
assert.equal(
  reasoningCourtroom.inferReasoningRelationship(
    firstObjectionCase,
    failedPresentation,
    directCameraClaim,
    ['conclusion-badge-does-not-identify-amara'],
  ),
  'doesNotProve',
  'a proof meant for another claim should retain its relationship so the engine can return wrongClaim',
);
assert.equal(
  reasoningCourtroom.inferReasoningRelationship(
    firstObjectionCase,
    failedPresentation,
    directCameraClaim,
    ['observation-report-unverified'],
  ),
  'directChallenge',
  'irrelevant direct proof should use a neutral sentinel rather than exposing relationship options',
);
const unpressedResult = engine.challengeReasoningClaim(
  firstObjectionCase,
  failedPresentation,
  reasoningTestimony,
  'vale-camera-claim',
  ['conclusion-camera-story-unreliable'],
  'sourceUnreliable',
  fixedTime,
);
assert.equal(unpressedResult.accepted, false);
assert.equal(unpressedResult.reason, 'pressRequired');
assert.equal(unpressedResult.progress, failedPresentation);
failedPresentation = engine.pressReasoningClaim(
  firstObjectionCase,
  failedPresentation,
  reasoningTestimony,
  'vale-camera-claim',
  fixedTime,
).progress;
const wrongRelationship = engine.challengeReasoningClaim(
  firstObjectionCase,
  failedPresentation,
  reasoningTestimony,
  'vale-camera-claim',
  ['conclusion-camera-story-unreliable'],
  'contradicts',
  fixedTime,
);
assert.equal(wrongRelationship.accepted, false);
assert.equal(wrongRelationship.reason, 'wrongRelationship');
assert.equal(wrongRelationship.confidenceChange, 0);
assert.equal(wrongRelationship.progress.credibility, 60);
const wrongClaim = engine.challengeReasoningClaim(
  firstObjectionCase,
  wrongRelationship.progress,
  reasoningTestimony,
  'vale-camera-claim',
  ['conclusion-badge-does-not-identify-amara'],
  'doesNotProve',
  fixedTime,
);
assert.equal(wrongClaim.accepted, false);
assert.equal(wrongClaim.reason, 'wrongClaim');
assert.equal(wrongClaim.confidenceChange, 0);
assert.equal(wrongClaim.progress.credibility, 60);
const irrelevantArgument = engine.challengeReasoningClaim(
  firstObjectionCase,
  wrongClaim.progress,
  reasoningTestimony,
  'vale-camera-claim',
  ['observation-report-unverified'],
  'contradicts',
  fixedTime,
);
assert.equal(irrelevantArgument.accepted, false);
assert.equal(irrelevantArgument.reason, 'irrelevant');
assert.equal(irrelevantArgument.confidenceChange, -5);
assert.equal(irrelevantArgument.progress.credibility, 55);
const repeatedIrrelevant = engine.challengeReasoningClaim(
  firstObjectionCase,
  irrelevantArgument.progress,
  reasoningTestimony,
  'vale-camera-claim',
  ['observation-report-unverified'],
  'contradicts',
  fixedTime,
);
assert.equal(repeatedIrrelevant.repeated, true);
assert.equal(repeatedIrrelevant.confidenceChange, -10);
assert.equal(repeatedIrrelevant.progress.credibility, 45);

let incompleteArgumentProgress = advanceToTestimony('guard-coverup');
incompleteArgumentProgress = engine.pressReasoningClaim(
  firstObjectionCase,
  incompleteArgumentProgress,
  reasoningTestimony,
  'vale-camera-claim',
  fixedTime,
).progress;
const incompleteArgument = engine.challengeReasoningClaim(
  firstObjectionCase,
  incompleteArgumentProgress,
  reasoningTestimony,
  'vale-camera-claim',
  ['observation-camera-off-before-entry'],
  'happenedLater',
  fixedTime,
);
assert.equal(incompleteArgument.accepted, true);
assert.equal(incompleteArgument.strength, 'incomplete');
assert.equal(incompleteArgument.claimState, 'pressed');
assert.equal(incompleteArgument.roundComplete, false);
assert.equal(incompleteArgument.progress.currentNodeId, 'testimony');
assert.equal(incompleteArgument.progress.credibility, 65);

let idempotentClaimProgress = advanceToTestimony('guard-coverup');
idempotentClaimProgress = engine.pressReasoningClaim(
  firstObjectionCase,
  idempotentClaimProgress,
  reasoningTestimony,
  'vale-badge-claim',
  fixedTime,
).progress;
const completedBadgeClaim = engine.challengeReasoningClaim(
  firstObjectionCase,
  idempotentClaimProgress,
  reasoningTestimony,
  'vale-badge-claim',
  ['conclusion-badge-does-not-identify-amara'],
  'doesNotProve',
  fixedTime,
);
assert.equal(completedBadgeClaim.accepted, true);
assert.equal(completedBadgeClaim.claimState, 'cornered');
assert.equal(completedBadgeClaim.roundComplete, false);
const repeatedBadgeClaim = engine.challengeReasoningClaim(
  firstObjectionCase,
  completedBadgeClaim.progress,
  reasoningTestimony,
  'vale-badge-claim',
  ['conclusion-badge-does-not-identify-amara'],
  'doesNotProve',
  fixedTime,
);
assert.equal(repeatedBadgeClaim.alreadyCompleted, true);
assert.equal(repeatedBadgeClaim.confidenceChange, 0);
assert.equal(
  repeatedBadgeClaim.progress,
  completedBadgeClaim.progress,
  'a defeated claim should not award confidence or history twice',
);

assert.deepEqual(
  completeScenario('clerk-coverup', 3),
  completeScenario('clerk-coverup', 3),
  'identical seed, actions, and timestamps must reproduce identical progress',
);

const invalidCase = structuredClone(firstObjectionCase);
invalidCase.nodes
  .find((item) => item.id === 'archive-scene')
  .objects[0].effects[0].evidenceId = 'missing-evidence';
invalidCase.outcomes = invalidCase.outcomes.filter(
  (outcome) => outcome.id !== 'conviction',
);
const invalidIssues = validation.validateCourtroomCase(invalidCase);
assert.ok(
  invalidIssues.some((issue) =>
    issue.message.includes('unknown evidence'),
  ),
  'validation should reject dangling evidence references',
);
assert.ok(
  invalidIssues.some((issue) =>
    issue.message.includes('condition-free conviction fallback'),
  ),
  'validation should enforce a losing fallback',
);

const invalidPresentationCase = structuredClone(firstObjectionCase);
const invalidInspection =
  invalidPresentationCase.investigationPresentation[0].inspections[0];
invalidPresentationCase.investigationPresentation[0].title = '   ';
invalidPresentationCase.nodes.find(
  (item) => item.id === 'archive-scene',
).backgroundAssetId = '';
invalidInspection.sceneObjectId = 'missing-scene-object';
invalidInspection.evidenceId = 'missing-inspection-evidence';
invalidInspection.revealAfterEvidenceId = 'missing-reveal-evidence';
invalidInspection.hotspot.left = 'not-a-percentage';
const invalidPresentationIssues = validation.validateCourtroomCase(
  invalidPresentationCase,
);
for (const expectedMessage of [
  'Scene presentation requires non-empty title',
  'Visual scene requires a background asset ID',
  'Unknown scene object',
  'Unknown inspection evidence',
  'Unknown reveal evidence',
  'Invalid hotspot left',
]) {
  assert.ok(
    invalidPresentationIssues.some((issue) =>
      issue.message.includes(expectedMessage),
    ),
    `validation should reject presentation error: ${expectedMessage}`,
  );
}

const invalidRendererCase = structuredClone(firstObjectionCase);
invalidRendererCase.puzzlePresentation.find(
  (presentation) => presentation.nodeId === 'timeline-puzzle',
).successFrameId = 'missing-frame';
invalidRendererCase.reasoning.evidenceItems.find(
  (item) => item.evidenceId === 'seal-fibre',
).interaction.stepDegrees = 0;
invalidRendererCase.scenarioPresentation[0].strategy.decisionId =
  'missing-decision';
const invalidReconstruction =
  invalidRendererCase.reconstructionPresentation[0];
invalidReconstruction.rendererKind = 'missing-renderer';
invalidReconstruction.scenarioPackages[0].stages[0].argumentLinkId =
  'missing-link';
invalidReconstruction.scenarioPackages[0].stages[0].hotspot.top =
  'not-a-percentage';
invalidReconstruction.scenarioPackages[0].overlays[0].kind =
  'missing-overlay';
const invalidRendererIssues = validation.validateCourtroomCase(
  invalidRendererCase,
);
for (const expectedMessage of [
  'Unknown success frame',
  'Rotation interaction step must be greater than zero',
  'Unknown strategy decision',
  'No registered reconstruction renderer',
  'Unknown reconstruction argument link',
  'Invalid hotspot top',
  'No registered reconstruction overlay',
]) {
  assert.ok(
    invalidRendererIssues.some((issue) =>
      issue.message.includes(expectedMessage),
    ),
    `validation should reject renderer error: ${expectedMessage}`,
  );
}

const invalidDirectContract = structuredClone(firstObjectionCase);
invalidDirectContract.reasoning.board.connectionSize = 1;
invalidDirectContract.reasoning.evidenceItems.find(
  (item) => item.evidenceId === 'access-log',
).interaction.successFactIds = ['access-badge', 'missing-fact'];
invalidDirectContract.reasoning.evidenceItems.find(
  (item) => item.evidenceId === 'relay-log',
).interaction.successFactId = 'missing-timeline-fact';
const invalidDirectIssues = validation.validateReasoningCase(
  invalidDirectContract,
);
for (const expectedMessage of [
  'Spatial reasoning board requires a connection size of at least two',
  'Unknown successful fact: missing-fact',
  'Unknown successful timeline fact: missing-timeline-fact',
]) {
  assert.ok(
    invalidDirectIssues.some((issue) =>
      issue.message.includes(expectedMessage),
    ),
    `R3.1 validation should reject direct-interaction error: ${expectedMessage}`,
  );
}

const invalidBreakpointContract = structuredClone(firstObjectionCase);
invalidBreakpointContract.reasoning.claims[0].breakpoint.linkLabel = '';
const invalidBreakpointIssues = validation.validateReasoningCase(
  invalidBreakpointContract,
);
assert.ok(
  invalidBreakpointIssues.some((issue) =>
    issue.message.includes('Breakpoint claim requires non-empty linkLabel'),
  ),
  'validation should reject an incomplete breakpoint theory chain',
);

const fixtureNode = (id, expectedType) => {
  const result = genericFixtureCase.nodes.find((item) => item.id === id);
  assert.ok(result, `expected fixture node ${id}`);
  assert.equal(
    result.type,
    expectedType,
    `${id} should be ${expectedType}`,
  );
  return result;
};

const fixtureAlignmentPresentations = genericFixtureCase.puzzlePresentation
  .filter((presentation) =>
    genericFixtureCase.nodes.some(
      (item) =>
        item.id === presentation.nodeId &&
        item.type === 'evidencePuzzle' &&
        item.puzzleKind === 'alignLayers',
    ),
  );
assert.equal(
  fixtureAlignmentPresentations.length,
  3,
  'the fixture should prove three data configurations through one renderer',
);
for (const presentation of fixtureAlignmentPresentations) {
  const initial = alignment.createInitialLayerPosition(presentation);
  assert.equal(
    alignment.isLayerAlignmentSolved(presentation, initial),
    false,
    `${presentation.nodeId} should not begin solved`,
  );

  let stepped = initial;
  for (let index = 0; index < 30; index += 1) {
    if (stepped.x < presentation.targetOffset.x) {
      stepped = alignment.stepLayerPosition(presentation, stepped, 'right');
    } else if (stepped.x > presentation.targetOffset.x) {
      stepped = alignment.stepLayerPosition(presentation, stepped, 'left');
    } else if (stepped.y < presentation.targetOffset.y) {
      stepped = alignment.stepLayerPosition(presentation, stepped, 'down');
    } else if (stepped.y > presentation.targetOffset.y) {
      stepped = alignment.stepLayerPosition(presentation, stepped, 'up');
    }
  }
  assert.deepEqual(
    stepped,
    presentation.targetOffset,
    `${presentation.nodeId} should be solvable using only equal step controls`,
  );
  assert.equal(
    alignment.isLayerAlignmentSolved(presentation, stepped),
    true,
  );

  const dragged = alignment.moveLayerBy(presentation, initial, {
    x: presentation.targetOffset.x - initial.x,
    y: presentation.targetOffset.y - initial.y,
  });
  assert.deepEqual(
    dragged,
    presentation.targetOffset,
    `${presentation.nodeId} should solve through the same drag-position logic`,
  );
  assert.deepEqual(
    alignment.clampLayerPosition(presentation, { x: 999, y: -999 }),
    { x: presentation.bounds.maxX, y: presentation.bounds.minY },
    `${presentation.nodeId} should clamp drag positions to supplied bounds`,
  );
}

assert.deepEqual(
  validation.validateCourtroomCase(genericFixtureCase),
  [],
  'the developer fixture should satisfy the same case validator',
);
assert.ok(
  genericFixtureCase.reasoning,
  'the hidden fixture should continue proving the R1 reasoning contract',
);
assert.deepEqual(
  validation.validateReasoningCase(genericFixtureCase),
  [],
  'the hidden fixture should satisfy the standalone reasoning validator',
);
assert.deepEqual(
  reasoningTypes.REASONING_EVIDENCE_ROLES,
  ['essential', 'supporting', 'optional', 'redHerring'],
  'the reasoning contract should expose its case-driven evidence roles',
);
assert.deepEqual(
  reasoningTypes.REASONING_EVIDENCE_RENDERERS,
  [
    'interpretRecord',
    'highlightPhrase',
    'documentTarget',
    'linkFacts',
    'scrubTimeline',
    'rotateMatch',
  ],
  'R3.1 should register direct evidence-link and timeline-scrub interactions without removing prior renderers',
);
assert.deepEqual(
  reasoningTypes.REASONING_MODULES,
  ['evidence', 'board', 'courtroom', 'reconstruction'],
  'the reasoning contract should expose four independently activated modules',
);
assert.deepEqual(
  reasoningTypes.REASONING_BOARD_RENDERERS,
  ['connectItems', 'spatialConnections'],
  'R3.1 should add a spatial board while preserving the released Case 2 board',
);
assert.deepEqual(
  reasoningTypes.REASONING_CONNECTION_RENDERERS,
  ['combineItems'],
  'R1.3 should keep conclusion creation on one generic connection mechanic',
);
assert.deepEqual(
  reasoningTypes.REASONING_COURTROOM_RENDERERS,
  ['buildArgument', 'breakpointTrial'],
  'the courtroom contract should expose only maintained renderers',
);
assert.deepEqual(
  reasoningTypes.REASONING_RECONSTRUCTION_RENDERERS,
  ['buildTimeline', 'liveSimulation'],
  'the contract should preserve the timeline fallback and expose live simulation',
);
assert.deepEqual(
  reasoningTypes.REASONING_RELATIONSHIPS,
  ['doesNotProve', 'contradicts', 'happenedLater', 'sourceUnreliable'],
  'the reasoning contract should keep the first relationship vocabulary small',
);
assert.deepEqual(
  reasoningTypes.REASONING_ARGUMENT_STRENGTHS,
  ['strong', 'incomplete'],
  'the reasoning contract should distinguish incomplete from invalid arguments',
);

const reasoningFixture = genericFixtureCase.reasoning;
assert.equal(reasoningFixture.board.rendererId, 'connectItems');
assert.equal(
  reasoningBoard.getReasoningBoardPresentation(
    genericFixtureCase,
    'fixture-strategy',
  ),
  reasoningFixture.board,
  'the hidden fixture should prove board selection without player-screen changes',
);
assert.deepEqual(
  new Set(
    reasoningFixture.evidenceItems.map(
      (evidenceItem) => evidenceItem.interactionRendererId,
    ),
  ),
  new Set(['interpretRecord', 'highlightPhrase', 'rotateMatch']),
  'fixture interactions should select renderers through case data',
);
assert.ok(
  reasoningFixture.evidenceItems.every(
    (evidenceItem) =>
      evidenceItem.facts.length > 0 &&
      evidenceItem.producesObservationIds.length > 0,
  ),
  'each reasoning evidence item should carry raw facts and its output observations',
);
const fixtureClockItem = reasoningFixture.evidenceItems.find(
  (item) => item.evidenceId === 'fixture-clock-note',
);
assert.equal(
  reasoningEvidence.isCorrectInterpretation(
    fixtureClockItem,
    'fixture-clock-fast',
  ),
  true,
  'record interpretation should resolve from case-supplied option IDs',
);
const fixtureRotationItem = reasoningFixture.evidenceItems.find(
  (item) => item.evidenceId === 'fixture-corrected-time',
);
assert.equal(
  reasoningEvidence.stepReasoningRotation(
    fixtureRotationItem,
    180,
    -1,
  ),
  135,
  'rotation steps should be calculated independently from the renderer',
);
assert.equal(
  reasoningEvidence.isReasoningRotationSolved(fixtureRotationItem, 360),
  true,
  'equivalent full rotations should satisfy the supplied target',
);
const inspectorReasoningClaim = reasoningFixture.claims.find(
  (claim) => claim.id === 'fixture-inspector-clock-reasoning-claim',
);
assert.equal(
  inspectorReasoningClaim.acceptedArguments.length,
  2,
  'one claim should accept more than one defensible argument path',
);
assert.deepEqual(
  new Set(
    inspectorReasoningClaim.acceptedArguments.map(
      (argument) => argument.relationship,
    ),
  ),
  new Set(['contradicts', 'sourceUnreliable']),
  'the alternate arguments should express different reasoning relationships',
);
const chainedConclusion = reasoningFixture.conclusions.find(
  (conclusion) => conclusion.id === 'fixture-form-does-not-identify-sam',
);
assert.ok(
  chainedConclusion.inputItemIds.includes('fixture-written-time-unreliable'),
  'a conclusion should be able to build on an earlier conclusion',
);
assert.deepEqual(
  new Set(
    reasoningFixture.claims.flatMap((claim) =>
      claim.acceptedArguments.map((argument) => argument.strength),
    ),
  ),
  new Set(['strong', 'incomplete']),
  'the fixture should prove both strong and incomplete argument paths',
);
const fixtureSceneNodes = genericFixtureCase.nodes.filter(
  (item) => item.type === 'visualScene',
);
assert.equal(
  fixtureSceneNodes.length,
  2,
  'the fixture should prove that one case can contain two visual scenes',
);
assert.deepEqual(
  new Set(
    genericFixtureCase.investigationPresentation.map(
      (presentation) => presentation.sceneNodeId,
    ),
  ),
  new Set(fixtureSceneNodes.map((item) => item.id)),
  'both fixture locations should supply their own scene presentation',
);
assert.equal(
  new Set(fixtureSceneNodes.map((item) => item.backgroundAssetId)).size,
  2,
  'each fixture location should resolve its own background asset ID',
);
assert.deepEqual(
  new Set(genericFixtureCase.nodes.map((item) => item.type)),
  new Set([
    'narrative',
    'visualScene',
    'evidencePuzzle',
    'resourceDecision',
    'testimony',
    'argument',
    'verdict',
  ]),
  'the fixture should exercise every active player phase',
);

const advanceFixtureToTestimony = () => {
  let progress = engine.createCourtroomProgress(
    genericFixtureCase,
    314159,
    fixedTime,
  );
  assert.equal(progress.currentNodeId, 'fixture-briefing');
  assert.equal(progress.scenarioPackageId, 'fixture-clock-swap');

  progress = engine.chooseTransition(
    genericFixtureCase,
    progress,
    'fixture-open-scene',
    fixedTime,
  );
  assert.equal(progress.currentNodeId, 'fixture-scene');

  progress = engine.completeReasoningEvidenceInteraction(
    genericFixtureCase,
    progress,
    fixtureNode('fixture-scene', 'visualScene'),
    'fixture-maintenance-note',
    'fixture-clock-note',
    fixedTime,
  );
  assert.equal(
    progress.evidenceStateById['fixture-clock-note'].discovered,
    true,
    'fixture inspection should discover its supplied clue',
  );

  progress = engine.chooseTransition(
    genericFixtureCase,
    progress,
    'fixture-review-form',
    fixedTime,
  );
  assert.equal(
    progress.currentNodeId,
    'fixture-review-scene',
    'the fixture should enter its second supplied visual scene',
  );
  progress = engine.completeReasoningEvidenceInteraction(
    genericFixtureCase,
    progress,
    fixtureNode('fixture-review-scene', 'visualScene'),
    'fixture-form-copy',
    'fixture-form-copy',
    fixedTime,
  );
  assert.equal(
    progress.evidenceStateById['fixture-form-copy'].discovered,
    true,
    'the second fixture location should discover its own supplied clue',
  );

  progress = engine.chooseTransition(
    genericFixtureCase,
    progress,
    'fixture-test-clock',
    fixedTime,
  );
  const alignmentSteps = [
    {
      nodeId: 'fixture-form-layer-puzzle',
      puzzleId: 'fixture-align-form-layer',
      transitionId: 'fixture-open-clock-layer',
    },
    {
      nodeId: 'fixture-clock-layer-puzzle',
      puzzleId: 'fixture-align-clock-layer',
      transitionId: 'fixture-open-route-layer',
    },
    {
      nodeId: 'fixture-route-layer-puzzle',
      puzzleId: 'fixture-align-route-layer',
      transitionId: 'fixture-open-clock-test',
    },
  ];
  for (const step of alignmentSteps) {
    assert.equal(progress.currentNodeId, step.nodeId);
    progress = engine.completeEvidencePuzzle(
      progress,
      fixtureNode(step.nodeId, 'evidencePuzzle'),
      fixedTime,
    );
    assert.ok(
      progress.completedPuzzleIds.includes(step.puzzleId),
      `${step.puzzleId} should complete through the common engine`,
    );
    progress = engine.chooseTransition(
      genericFixtureCase,
      progress,
      step.transitionId,
      fixedTime,
    );
  }
  const puzzle = fixtureNode(
    'fixture-clock-puzzle',
    'evidencePuzzle',
  );
  progress = engine.completeEvidencePuzzle(progress, puzzle, fixedTime);
  assert.equal(
    progress.evidenceStateById['fixture-corrected-time'].examined,
    true,
    'fixture puzzle should examine its derived evidence',
  );
  progress = engine.chooseTransition(
    genericFixtureCase,
    progress,
    'fixture-prepare-trial',
    fixedTime,
  );

  const fixtureBoardResult = engine.connectReasoningItems(
    genericFixtureCase,
    progress,
    fixtureNode('fixture-strategy', 'resourceDecision'),
    [
      'fixture-clock-offset-observation',
      'fixture-form-source-observation',
    ],
    fixedTime,
  );
  assert.equal(fixtureBoardResult.accepted, true);
  assert.equal(
    fixtureBoardResult.conclusionId,
    'fixture-written-time-unreliable',
  );
  progress = fixtureBoardResult.progress;

  progress = engine.chooseResourceDecision(
    genericFixtureCase,
    progress,
    fixtureNode('fixture-strategy', 'resourceDecision'),
    'fixture-pack-clock-file',
    fixedTime,
  );
  assert.equal(progress.currentNodeId, 'fixture-inspector-testimony');
  return progress;
};

const completeFixture = () => {
  let progress = advanceFixtureToTestimony();
  const inspectorTestimony = fixtureNode(
    'fixture-inspector-testimony',
    'testimony',
  );
  const inspectorStatements = engine.getActiveStatements(
    genericFixtureCase,
    inspectorTestimony,
    progress,
  );
  assert.equal(inspectorStatements.length, 3);
  assert.deepEqual(
    new Set(inspectorStatements.map((statement) => statement.speakerId)),
    new Set(['fixture-inspector']),
    'the first testimony round should contain only the inspector',
  );
  assert.equal(
    inspectorStatements.some((statement) =>
      statement.id.startsWith('fixture-office'),
    ),
    false,
    'culprit-witness statements must not leak into the first round',
  );

  const inspectorClaim = inspectorStatements.find(
    (statement) => statement.id === 'fixture-inspector-clock-claim',
  );
  progress = engine.pressReasoningClaim(
    genericFixtureCase,
    progress,
    inspectorTestimony,
    'fixture-inspector-clock-claim',
    fixedTime,
  ).progress;
  const inspectorResult = engine.challengeReasoningClaim(
    genericFixtureCase,
    progress,
    inspectorTestimony,
    'fixture-inspector-clock-claim',
    ['fixture-clock-offset-observation'],
    'contradicts',
    fixedTime,
  );
  assert.equal(inspectorResult.accepted, true);
  assert.equal(inspectorResult.strength, 'strong');
  progress = inspectorResult.progress;
  assert.equal(
    progress.currentNodeId,
    'fixture-testimony',
    'breaking the first witness should advance into another testimony node',
  );

  const culpritTestimony = fixtureNode('fixture-testimony', 'testimony');
  const culpritStatements = engine.getActiveStatements(
    genericFixtureCase,
    culpritTestimony,
    progress,
  );
  assert.equal(culpritStatements.length, 3);
  assert.deepEqual(
    new Set(culpritStatements.map((statement) => statement.speakerId)),
    new Set(['fixture-witness']),
    'the second testimony round should contain only the culprit-witness',
  );
  assert.equal(
    culpritStatements.some((statement) =>
      statement.id.startsWith('fixture-inspector'),
    ),
    false,
    'inspector statements must not leak into the culprit round',
  );
  assert.throws(
    () =>
      engine.challengeReasoningClaim(
        genericFixtureCase,
        progress,
        culpritTestimony,
        'fixture-inspector-clock-claim',
        ['fixture-clock-offset-observation'],
        'contradicts',
        fixedTime,
      ),
    /not challengeable/,
    'the inspector reasoning claim must not leak into the culprit round',
  );

  const centralStatement = culpritStatements.find(
    (statement) => statement.id === 'fixture-clock-claim',
  );
  progress = engine.pressReasoningClaim(
    genericFixtureCase,
    progress,
    culpritTestimony,
    'fixture-clock-claim',
    fixedTime,
  ).progress;
  const result = engine.challengeReasoningClaim(
    genericFixtureCase,
    progress,
    culpritTestimony,
    'fixture-clock-claim',
    ['fixture-written-time-unreliable'],
    'sourceUnreliable',
    fixedTime,
  );
  assert.equal(result.accepted, true);
  assert.equal(result.strength, 'strong');
  progress = result.progress;
  assert.equal(progress.currentNodeId, 'fixture-argument');

  const argument = fixtureNode('fixture-argument', 'argument');
  const reconstruction = genericFixtureCase.reasoning.reconstruction;
  const activeEvents = reasoningReconstruction
    .getActiveReconstructionEventCards(genericFixtureCase, progress);
  for (const eventCard of activeEvents) {
    progress = engine.placeReasoningReconstructionEvent(
      genericFixtureCase,
      progress,
      argument,
      eventCard.id,
      eventCard.correctSlotId,
      fixedTime,
    );
  }
  progress = engine.confirmReasoningReconstructionSequence(
    genericFixtureCase,
    progress,
    argument,
    fixedTime,
  ).progress;
  for (const link of reconstruction.evidenceLinks) {
    for (const itemId of link.itemIds) {
      progress = engine.toggleReasoningReconstructionEvidence(
        genericFixtureCase,
        progress,
        argument,
        link.eventCardId,
        itemId,
        fixedTime,
      );
    }
  }
  const fixtureSubmission = engine.submitReasoningReconstruction(
    genericFixtureCase,
    progress,
    argument,
    fixedTime,
  );
  assert.equal(fixtureSubmission.outcomeId, 'fixture-acquittal');
  progress = fixtureSubmission.progress;
  progress = engine.chooseTransition(
    genericFixtureCase,
    progress,
    'fixture-present-closing',
    fixedTime,
  );
  return engine.finalizeVerdict(
    genericFixtureCase,
    progress,
    fixedTime,
  );
};

const fixtureAcquittal = completeFixture();
assert.equal(
  fixtureAcquittal.outcomeId,
  'fixture-acquittal',
  'the second definition should complete from briefing to successful verdict',
);
assert.deepEqual(
  completeFixture(),
  fixtureAcquittal,
  'the fixture should preserve deterministic replay through the shared engine',
);

let fixtureLoss = advanceFixtureToTestimony();
fixtureLoss = engine.chooseTransition(
  genericFixtureCase,
  fixtureLoss,
  'fixture-inspector-rest-case',
  fixedTime,
);
assert.equal(
  engine.finalizeVerdict(genericFixtureCase, fixtureLoss, fixedTime)
    .outcomeId,
  'fixture-conviction',
  'the fixture should also reach its losing verdict through the shared engine',
);

let secondRoundLoss = advanceFixtureToTestimony();
const firstFixtureTestimony = fixtureNode(
  'fixture-inspector-testimony',
  'testimony',
);
const firstFixtureClaim = engine
  .getActiveStatements(genericFixtureCase, firstFixtureTestimony, secondRoundLoss)
  .find((statement) => statement.id === 'fixture-inspector-clock-claim');
secondRoundLoss = engine.pressReasoningClaim(
  genericFixtureCase,
  secondRoundLoss,
  firstFixtureTestimony,
  'fixture-inspector-clock-claim',
  fixedTime,
).progress;
secondRoundLoss = engine.challengeReasoningClaim(
  genericFixtureCase,
  secondRoundLoss,
  firstFixtureTestimony,
  'fixture-inspector-clock-claim',
  ['fixture-clock-offset-observation'],
  'contradicts',
  fixedTime,
).progress;
secondRoundLoss = engine.chooseTransition(
  genericFixtureCase,
  secondRoundLoss,
  'fixture-rest-case',
  fixedTime,
);
assert.equal(
  engine.finalizeVerdict(genericFixtureCase, secondRoundLoss, fixedTime)
    .outcomeId,
  'fixture-conviction',
  'winning only the first witness round should not satisfy the case outcome',
);

const invalidReasoningFixture = structuredClone(genericFixtureCase);
invalidReasoningFixture.reasoning.schemaVersion = 99;
invalidReasoningFixture.reasoning.board.rendererId =
  'missing-board-renderer';
invalidReasoningFixture.reasoning.board.nodeIds.push(
  'fixture-missing-board-node',
);
invalidReasoningFixture.reasoning.courtroom.rendererId =
  'missing-courtroom-renderer';
invalidReasoningFixture.reasoning.courtroom.nodeIds.push(
  'fixture-argument',
);
invalidReasoningFixture.reasoning.courtroom.rounds[0].rules[0]
  .requiredClaimIds = ['fixture-missing-courtroom-claim'];
invalidReasoningFixture.reasoning.courtroom.rounds[0].rules[0]
  .successNextNodeId = 'fixture-missing-success-node';
invalidReasoningFixture.reasoning.evidenceItems[0].evidenceId =
  'fixture-missing-role-evidence';
invalidReasoningFixture.reasoning.evidenceItems[0].interactionId = '';
invalidReasoningFixture.reasoning.evidenceItems[1].interactionRendererId =
  'missing-reasoning-renderer';
invalidReasoningFixture.reasoning.evidenceItems[1].completionEffects = [
  { type: 'examineEvidence', evidenceId: 'fixture-missing-completion-evidence' },
];
invalidReasoningFixture.reasoning.evidenceItems[2].producesObservationIds = [
  'fixture-missing-produced-observation',
];
invalidReasoningFixture.reasoning.observations[0].sourceEvidenceIds = [
  'fixture-missing-observation-evidence',
];
invalidReasoningFixture.reasoning.conclusions[0].inputItemIds = [
  'fixture-missing-reasoning-item',
  'fixture-written-time-unreliable',
];
invalidReasoningFixture.reasoning.conclusions[1].connectionRendererId =
  'missing-connection-renderer';
invalidReasoningFixture.reasoning.claims[0].acceptedArguments[0].relationship =
  'guessed';
invalidReasoningFixture.reasoning.claims[0].acceptedArguments[0].responseId =
  'fixture-missing-response';
invalidReasoningFixture.reasoning.reconstruction.eventCards[0].correctSlotId =
  'fixture-missing-slot';
invalidReasoningFixture.reasoning.reconstruction.rendererId =
  'fixture-missing-reconstruction-renderer';
invalidReasoningFixture.reasoning.reconstruction.nodeIds.push(
  'fixture-testimony',
);
invalidReasoningFixture.reasoning.reconstruction.presentation.title = '   ';
invalidReasoningFixture.reasoning.reconstruction.outcomeRules[0]
  .scenarioPackageIds = ['fixture-missing-reconstruction-scenario'];
invalidReasoningFixture.reasoning.hints[0].targetId =
  'fixture-missing-observation';
invalidReasoningFixture.reasoning.courtEntry.minimumConclusionIds = [
  'fixture-missing-conclusion',
];
const invalidReasoningIssues = validation.validateReasoningCase(
  invalidReasoningFixture,
);
const invalidReasoningCaseIssues = validation.validateCourtroomCase(
  invalidReasoningFixture,
);
assert.ok(
  invalidReasoningCaseIssues.some((issue) =>
    issue.message.includes('Reasoning schema version must be 1'),
  ),
  'the main case validator should include optional reasoning-contract issues',
);
for (const expectedMessage of [
  'Reasoning schema version must be 1',
  'Unknown reasoning board renderer',
  'Reasoning board node must be a resource decision',
  'Unknown reasoning courtroom renderer',
  'Reasoning courtroom node must be testimony',
  'Unknown required courtroom claim',
  'Unknown courtroom success node',
  'Unknown reasoning evidence',
  'Reasoning evidence requires an interaction ID',
  'Unknown reasoning evidence renderer',
  'Unknown reasoning completion evidence',
  'Unknown produced observation',
  'Observation is not produced by evidence interaction',
  'Unknown observation evidence',
  'Unknown conclusion input',
  'Conclusion cannot depend on itself',
  'Conclusion dependency cycle detected',
  'Unknown conclusion connection renderer',
  'Unknown reasoning relationship',
  'Unknown argument response',
  'Unknown reasoning reconstruction renderer',
  'Reasoning reconstruction node must be an argument',
  'Reasoning reconstruction requires non-empty title',
  'Unknown reconstruction outcome scenario',
  'Unknown correct slot',
  'Unknown hint target',
  'Unknown court-entry conclusion',
]) {
  assert.ok(
    invalidReasoningIssues.some((issue) =>
      issue.message.includes(expectedMessage),
    ),
    `the reasoning validator should reject contract error: ${expectedMessage}`,
  );
}

const invalidFixture = structuredClone(genericFixtureCase);
invalidFixture.nodes.find(
  (item) => item.id === 'fixture-clock-puzzle',
).puzzleKind = 'fixture-only-renderer';
invalidFixture.briefingPresentation = [];
invalidFixture.investigationPresentation =
  invalidFixture.investigationPresentation.filter(
    (presentation) =>
      presentation.sceneNodeId !== 'fixture-review-scene',
  );
invalidFixture.reconstructionPresentation[0].scenarioPackages[0]
  .stages[0].argumentLinkId = 'fixture-missing-link';
invalidFixture.scenarioPresentation[0].testimonyRounds.pop();
invalidFixture.nodes.find(
  (item) => item.id === 'fixture-inspector-testimony',
).statementIds.push('fixture-clock-claim');
const invalidFixtureIssues = validation.validateCourtroomCase(invalidFixture);
for (const expectedMessage of [
  'Narrative node has no briefing presentation',
  'Visual scene has no investigation presentation',
  'No registered puzzle renderer',
  'Unknown reconstruction argument link',
  'Missing testimony presentation',
  'belongs to a different witness',
]) {
  assert.ok(
    invalidFixtureIssues.some((issue) =>
      issue.message.includes(expectedMessage),
    ),
    `the generic validator should reject fixture error: ${expectedMessage}`,
  );
}

const invalidAlignmentFixture = structuredClone(genericFixtureCase);
const invalidAlignmentPresentations =
  invalidAlignmentFixture.puzzlePresentation.filter((presentation) =>
    presentation.nodeId.includes('layer-puzzle'),
  );
invalidAlignmentPresentations[0].baseAssetId = '';
invalidAlignmentPresentations[0].bounds.minX = 80;
invalidAlignmentPresentations[0].stepSize = 0;
invalidAlignmentPresentations[1].targetOffset.y = 5;
invalidAlignmentPresentations[1].snapTolerance = 1;
invalidAlignmentPresentations[2].targetOffset.x = 999;
invalidAlignmentPresentations[2].snapTolerance = -1;
invalidAlignmentPresentations[2].overlayOpacity = 2;
invalidAlignmentFixture.nodes.find(
  (item) => item.id === 'fixture-route-layer-puzzle',
).fallbackMode = 'slider';
const invalidAlignmentIssues = validation.validateCourtroomCase(
  invalidAlignmentFixture,
);
for (const expectedMessage of [
  'non-empty baseAssetId',
  'horizontal bounds are reversed',
  'step size must be greater than zero',
  'target is unreachable by step controls',
  'targetOffset.x is outside bounds',
  'snap tolerance must be non-negative',
  'overlay opacity must be above zero and at most one',
  'requires stepControls fallback mode',
]) {
  assert.ok(
    invalidAlignmentIssues.some((issue) =>
      issue.message.includes(expectedMessage),
    ),
    `the generic validator should reject layer error: ${expectedMessage}`,
  );
}

const encoreNode = (id, expectedType) => {
  const result = lastEncoreCase.nodes.find((item) => item.id === id);
  assert.ok(result, `expected Last Encore node ${id}`);
  assert.equal(result.type, expectedType, `${id} should be ${expectedType}`);
  return result;
};

assert.deepEqual(
  validation.validateCourtroomCase(lastEncoreCase),
  [],
  'all three Last Encore packages should satisfy the generic contract',
);
assert.equal(
  lastEncoreCase.reasoning.evidenceItems.length,
  14,
  'R2.1 should define one raw interaction for every Case 2 investigation object',
);
assert.equal(
  lastEncoreCase.reasoning.observations.length,
  14,
  'every Case 2 interaction should create one observation',
);
assert.equal(
  lastEncoreCase.reasoning.conclusions.length,
  6,
  'R2.2 should define two conclusions for each seeded Case 2 package',
);
assert.deepEqual(
  new Set(
    lastEncoreCase.reasoning.evidenceItems.map(
      (item) => item.interactionRendererId,
    ),
  ),
  new Set(['linkFacts', 'documentTarget']),
  'every Case 2 raw interaction should use a direct manipulation renderer',
);
assert.equal(
  lastEncoreCase.reasoning.observations.every(
    (observation) =>
      observation.sourceLocationId && observation.sourceLocationLabel,
  ),
  true,
  'every Case 2 observation should retain its stage or booth source',
);
const encoreObservationById = new Map(
  lastEncoreCase.reasoning.observations.map((observation) => [
    observation.id,
    observation,
  ]),
);
for (const conclusion of lastEncoreCase.reasoning.conclusions) {
  assert.equal(
    conclusion.inputItemIds.length,
    3,
    `${conclusion.id} should be a three-part proof chain`,
  );
  assert.deepEqual(
    new Set(
      conclusion.inputItemIds.map(
        (itemId) => encoreObservationById.get(itemId).sourceLocationId,
      ),
    ),
    new Set([
      'encore-main-stage-location',
      'encore-control-booth-location',
    ]),
    `${conclusion.id} should require evidence from both locations`,
  );
}
assert.equal(
  lastEncoreCase.reasoning.board.rendererId,
  'spatialConnections',
  'Case 2 should use the registered direct evidence board',
);
assert.equal(lastEncoreCase.reasoning.board.connectionSize, 3);
assert.equal(lastEncoreCase.reasoning.board.requiredSourceLocationCount, 2);
assert.deepEqual(
  lastEncoreCase.reasoning.board.nodeIds,
  ['encore-strategy'],
  'the evidence board should replace only the packed-file strategy node',
);
assert.equal(
  lastEncoreCase.reasoning.courtroom.rendererId,
  'breakpointTrial',
  'Case 2 should use the adversarial breakpoint courtroom presentation',
);
assert.deepEqual(
  lastEncoreCase.reasoning.courtroom.nodeIds,
  [
    'encore-ruth-testimony',
    'encore-mara-testimony',
    'encore-leo-testimony',
    'encore-adrian-testimony',
  ],
  'the generic courtroom should cover Ruth and every seeded culprit round',
);
assert.equal(
  lastEncoreCase.reasoning.courtroom.pressureProfiles.length,
  4,
  'R2.5 should define one generic pressure profile for Ruth and each seeded culprit',
);
assert.deepEqual(
  new Set(
    lastEncoreCase.reasoning.courtroom.pressureProfiles.map(
      (profile) => profile.nodeId,
    ),
  ),
  new Set([
    'encore-ruth-testimony',
    'encore-mara-testimony',
    'encore-leo-testimony',
    'encore-adrian-testimony',
  ]),
  'every Case 2 witness round should own its presentation data',
);
assert.equal(
  lastEncoreCase.reasoning.reconstruction.rendererId,
  'liveSimulation',
  'Case 2 should use the registered tap-safe live simulation renderer',
);
assert.deepEqual(
  lastEncoreCase.reasoning.reconstruction.nodeIds,
  ['encore-reconstruction'],
  'the generic theory builder should replace only Case 2’s closing node',
);
assert.equal(
  lastEncoreCase.reasoning.reconstruction.slots.length,
  5,
  'Case 2 should require a five-part causal chain',
);
const encoreSafetyReasoning = reasoningEvidence.getReasoningEvidenceItem(
  lastEncoreCase,
  'encore-safety-tag',
  'override-coverup',
);
assert.equal(encoreSafetyReasoning.interactionRendererId, 'linkFacts');
assert.equal(
  reasoningEvidence.isCorrectFactSelection(encoreSafetyReasoning, [
    'tag-status',
    'tag-time',
  ]),
  true,
  'fact selection should accept the declared pair in either order',
);
assert.equal(
  reasoningEvidence.isCorrectFactSelection(encoreSafetyReasoning, [
    'tag-signer',
    'tag-time',
  ]),
  false,
  'a plausible but incomplete fact pair should remain unsupported',
);
const invalidEncoreModules = structuredClone(lastEncoreCase);
invalidEncoreModules.reasoning.activeModules.push('automatic-story');
assert.ok(
  validation
    .validateReasoningCase(invalidEncoreModules)
    .some((issue) => issue.message.includes('Unknown reasoning module')),
  'the contract should reject invented reasoning modules',
);
const invalidEncoreFactSelection = structuredClone(lastEncoreCase);
invalidEncoreFactSelection.reasoning.evidenceItems.find(
  (item) => item.evidenceId === 'encore-safety-tag',
).interaction.successFactIds = ['tag-time', 'missing-fact'];
assert.ok(
  validation
    .validateReasoningCase(invalidEncoreFactSelection)
    .some((issue) => issue.message.includes('Unknown successful fact')),
  'the contract should reject a fact-selection answer outside its evidence',
);
const missingEncoreEvidenceModule = structuredClone(lastEncoreCase);
delete missingEncoreEvidenceModule.reasoning.evidenceItems;
assert.ok(
  validation
    .validateReasoningCase(missingEncoreEvidenceModule)
    .some((issue) =>
      issue.message.includes('Reasoning section must be an array'),
    ),
  'an active evidence module must still supply evidence interactions',
);
const missingEncoreBoardModule = structuredClone(lastEncoreCase);
delete missingEncoreBoardModule.reasoning.board;
assert.ok(
  validation
    .validateReasoningCase(missingEncoreBoardModule)
    .some((issue) => issue.message.includes('Reasoning board must be an object')),
  'an active board module must supply a registered board presentation',
);
const missingEncoreCourtroomModule = structuredClone(lastEncoreCase);
delete missingEncoreCourtroomModule.reasoning.courtroom;
assert.ok(
  validation
    .validateReasoningCase(missingEncoreCourtroomModule)
    .some((issue) =>
      issue.message.includes('Reasoning courtroom must be an object'),
    ),
  'an active courtroom module must supply a registered courtroom presentation',
);
const invalidEncorePressureProfile = structuredClone(lastEncoreCase);
invalidEncorePressureProfile.reasoning.courtroom.pressureProfiles[0]
  .states.pressed.reaction = '';
assert.ok(
  validation
    .validateReasoningCase(invalidEncorePressureProfile)
    .some((issue) =>
      issue.message.includes(
        'Pressure profile requires pressed label and reaction',
      ),
    ),
  'the generic contract should reject an incomplete witness pressure state',
);
const missingEncoreReconstructionModule = structuredClone(lastEncoreCase);
delete missingEncoreReconstructionModule.reasoning.reconstruction;
assert.ok(
  validation
    .validateReasoningCase(missingEncoreReconstructionModule)
    .some((issue) =>
      issue.message.includes('Reasoning reconstruction must be an object'),
    ),
  'an active reconstruction module must supply a registered theory builder',
);
const invalidEncoreReconstructionEvent = structuredClone(lastEncoreCase);
invalidEncoreReconstructionEvent.reasoning.reconstruction.eventCards[0]
  .correctSlotId = 'encore-missing-theory-slot';
assert.ok(
  validation
    .validateReasoningCase(invalidEncoreReconstructionEvent)
    .some((issue) => issue.message.includes('Unknown correct slot')),
  'a reconstruction event must target a registered causal position',
);
const invalidEncoreConclusion = structuredClone(lastEncoreCase);
invalidEncoreConclusion.reasoning.conclusions[0].inputItemIds.push(
  'observation-from-another-case',
);
assert.ok(
  validation
    .validateReasoningCase(invalidEncoreConclusion)
    .some((issue) => issue.message.includes('Unknown conclusion input')),
  'Case 2 conclusions must reference registered generic reasoning items',
);
const invalidEncoreSameRoomConclusion = structuredClone(lastEncoreCase);
invalidEncoreSameRoomConclusion.reasoning.conclusions[0].inputItemIds = [
  'observation-encore-safety-tag',
  'observation-encore-red-tool',
  'observation-encore-manual-override-trace',
];
assert.ok(
  validation
    .validateReasoningCase(invalidEncoreSameRoomConclusion)
    .some((issue) =>
      issue.message.includes('requires findings from 2 source locations'),
    ),
  'the generic contract should reject a same-room Case 2 conclusion',
);
assert.deepEqual(
  new Set(lastEncoreCase.scenarioPackages.map((scenario) => scenario.id)),
  new Set(['override-coverup', 'moved-mark', 'counterweight-fraud']),
  'C2.5 should contain exactly the three approved coherent packages',
);

const encoreScenarioConfig = {
  'override-coverup': {
    truthFlag: 'truth.encoreOverrideCoverup',
    stageObjectIds: [
      'encore-fallen-clamp',
      'encore-red-tool',
      'encore-safety-tag',
      'encore-override-cable',
    ],
    stageTransitionId: 'encore-enter-booth',
    boothObjectIds: [
      'encore-cue-console',
      'encore-booth-sight-line',
      'encore-torn-cue-strip',
      'encore-prompt-book',
    ],
    boothTransitionId: 'encore-restore-cue',
    puzzleNodeId: 'encore-override-puzzle',
    puzzleTransitionId: 'encore-prepare-trial',
    decisionId: 'encore-pack-override-file',
    conclusionInputSets: [
      [
        'observation-encore-safety-tag',
        'observation-encore-manual-override-trace',
        'observation-encore-cue-console-history',
      ],
      [
        'observation-encore-manual-override-trace',
        'observation-encore-torn-cue-strip',
        'observation-encore-cue-console-history',
      ],
    ],
    conclusionIds: [
      'conclusion-encore-override-after-check',
      'conclusion-encore-override-live-cue',
    ],
    timingObservationId: 'observation-encore-manual-override-trace',
    timingConclusionId: 'conclusion-encore-override-after-check',
    timingIncompleteArgumentId: 'argument-encore-override-trace-incomplete',
    timingStrongArgumentId: 'argument-encore-override-after-check',
    traceEvidenceId: 'encore-manual-override-trace',
    firstContradictionId: 'encore-post-inspection-change',
    secondTestimonyNodeId: 'encore-mara-testimony',
    pressureProfileId: 'encore-mara-pressure',
    motiveTitle: 'She chose the show over the warning',
    secondSpeakerId: 'venn',
    secondStatementId: 'encore-mara-override-claim',
    secondReasoningClaimId: 'reasoning-encore-mara-override',
    secondObservationId: 'observation-encore-cue-console-history',
    secondConclusionId: 'conclusion-encore-override-live-cue',
    secondIncompleteArgumentId: 'argument-encore-console-history-incomplete',
    secondStrongArgumentId: 'argument-encore-live-override-cue',
    decisiveEvidenceId: 'encore-inserted-override-cue',
    secondContradictionId: 'encore-inserted-override-contradiction',
    restTransitionId: 'encore-rest-after-mara',
    linkIds: [
      'encore-link-later-change',
      'encore-link-hidden-cue',
      'encore-link-mara-control',
      'encore-link-tool-misdirection',
    ],
    reconstructionEventIds: [
      'event-encore-override-safe-check',
      'event-encore-override-later-change',
      'event-encore-override-live-cue',
      'event-encore-override-mara-control',
      'event-encore-override-tool-frame',
    ],
    reconstructionProofIds: [
      'proof-encore-override-safe-check',
      'proof-encore-override-later-change',
      'proof-encore-override-live-cue',
      'proof-encore-override-mara-control',
      'proof-encore-override-tool-frame',
    ],
    mistrialProofIds: [
      'proof-encore-override-later-change',
      'proof-encore-override-live-cue',
    ],
    masterOutcomeId: 'encore-override-master',
    acquittalId: 'encore-override-acquittal',
    mistrialId: 'encore-override-mistrial',
  },
  'moved-mark': {
    truthFlag: 'truth.encoreMovedMark',
    stageObjectIds: [
      'encore-fallen-clamp',
      'encore-red-tool',
      'encore-safety-tag',
      'encore-doubled-stage-mark',
    ],
    stageTransitionId: 'encore-mark-enter-booth',
    boothObjectIds: [
      'encore-cue-console',
      'encore-booth-sight-line',
      'encore-rehearsal-photo',
      'encore-current-stage-photo',
    ],
    boothTransitionId: 'encore-compare-stage-marks',
    puzzleNodeId: 'encore-moved-mark-puzzle',
    puzzleTransitionId: 'encore-prepare-mark-trial',
    decisionId: 'encore-pack-moved-mark-file',
    conclusionInputSets: [
      [
        'observation-encore-safety-tag',
        'observation-encore-doubled-stage-mark',
        'observation-encore-current-stage-photo',
      ],
      [
        'observation-encore-doubled-stage-mark',
        'observation-encore-rehearsal-photo',
        'observation-encore-current-stage-photo',
      ],
    ],
    conclusionIds: [
      'conclusion-encore-mark-after-check',
      'conclusion-encore-mark-photo-shift',
    ],
    timingObservationId: 'observation-encore-doubled-stage-mark',
    timingConclusionId: 'conclusion-encore-mark-after-check',
    timingIncompleteArgumentId: 'argument-encore-mark-trace-incomplete',
    timingStrongArgumentId: 'argument-encore-mark-after-check',
    traceEvidenceId: 'encore-doubled-stage-mark',
    firstContradictionId: 'encore-moved-mark-post-inspection-change',
    secondTestimonyNodeId: 'encore-leo-testimony',
    pressureProfileId: 'encore-leo-pressure',
    motiveTitle: 'He wanted Celeste out of the role',
    secondSpeakerId: 'ash',
    secondStatementId: 'encore-leo-mark-claim',
    secondReasoningClaimId: 'reasoning-encore-leo-mark',
    secondObservationId: 'observation-encore-current-stage-photo',
    secondConclusionId: 'conclusion-encore-mark-photo-shift',
    secondIncompleteArgumentId: 'argument-encore-current-mark-incomplete',
    secondStrongArgumentId: 'argument-encore-mark-photo-shift',
    decisiveEvidenceId: 'encore-moved-stage-mark',
    secondContradictionId: 'encore-moved-mark-contradiction',
    restTransitionId: 'encore-rest-after-leo',
    linkIds: [
      'encore-mark-link-later-change',
      'encore-mark-link-comparison',
      'encore-mark-link-leo-control',
      'encore-mark-link-intent',
    ],
    reconstructionEventIds: [
      'event-encore-mark-safe-check',
      'event-encore-mark-later-change',
      'event-encore-mark-impact-path',
      'event-encore-mark-leo-control',
      'event-encore-mark-tool-frame',
    ],
    reconstructionProofIds: [
      'proof-encore-mark-safe-check',
      'proof-encore-mark-later-change',
      'proof-encore-mark-impact-path',
      'proof-encore-mark-leo-control',
      'proof-encore-mark-tool-frame',
    ],
    mistrialProofIds: [
      'proof-encore-mark-later-change',
      'proof-encore-mark-impact-path',
    ],
    masterOutcomeId: 'encore-mark-master',
    acquittalId: 'encore-mark-acquittal',
    mistrialId: 'encore-mark-mistrial',
  },
  'counterweight-fraud': {
    truthFlag: 'truth.encoreCounterweightFraud',
    stageObjectIds: [
      'encore-fallen-clamp',
      'encore-red-tool',
      'encore-safety-tag',
      'encore-counterweight-gap',
    ],
    stageTransitionId: 'encore-weight-enter-booth',
    boothObjectIds: [
      'encore-cue-console',
      'encore-booth-sight-line',
      'encore-signed-manifest',
      'encore-current-rail-photo',
    ],
    boothTransitionId: 'encore-audit-counterweights',
    puzzleNodeId: 'encore-counterweight-puzzle',
    puzzleTransitionId: 'encore-prepare-weight-trial',
    decisionId: 'encore-pack-counterweight-file',
    conclusionInputSets: [
      [
        'observation-encore-safety-tag',
        'observation-encore-counterweight-gap',
        'observation-encore-current-rail-photo',
      ],
      [
        'observation-encore-counterweight-gap',
        'observation-encore-signed-manifest',
        'observation-encore-current-rail-photo',
      ],
    ],
    conclusionIds: [
      'conclusion-encore-weight-after-check',
      'conclusion-encore-weight-manifest-mismatch',
    ],
    timingObservationId: 'observation-encore-counterweight-gap',
    timingConclusionId: 'conclusion-encore-weight-after-check',
    timingIncompleteArgumentId: 'argument-encore-weight-gap-incomplete',
    timingStrongArgumentId: 'argument-encore-weight-after-check',
    traceEvidenceId: 'encore-counterweight-gap',
    firstContradictionId: 'encore-counterweight-post-inspection-change',
    secondTestimonyNodeId: 'encore-adrian-testimony',
    pressureProfileId: 'encore-adrian-pressure',
    motiveTitle: 'A shutdown was worth more than the show',
    secondSpeakerId: 'cross',
    secondStatementId: 'encore-adrian-curtain-claim',
    secondReasoningClaimId: 'reasoning-encore-adrian-rail',
    secondObservationId: 'observation-encore-current-rail-photo',
    secondConclusionId: 'conclusion-encore-weight-manifest-mismatch',
    secondIncompleteArgumentId: 'argument-encore-current-rail-incomplete',
    secondStrongArgumentId: 'argument-encore-manifest-mismatch',
    decisiveEvidenceId: 'encore-missing-counterweight',
    secondContradictionId: 'encore-missing-counterweight-contradiction',
    restTransitionId: 'encore-rest-after-adrian',
    linkIds: [
      'encore-weight-link-later-change',
      'encore-weight-link-comparison',
      'encore-weight-link-adrian-control',
      'encore-weight-link-misdirection',
    ],
    reconstructionEventIds: [
      'event-encore-weight-safe-check',
      'event-encore-weight-later-change',
      'event-encore-weight-unstable-cue',
      'event-encore-weight-adrian-control',
      'event-encore-weight-tool-frame',
    ],
    reconstructionProofIds: [
      'proof-encore-weight-safe-check',
      'proof-encore-weight-later-change',
      'proof-encore-weight-unstable-cue',
      'proof-encore-weight-adrian-control',
      'proof-encore-weight-tool-frame',
    ],
    mistrialProofIds: [
      'proof-encore-weight-later-change',
      'proof-encore-weight-unstable-cue',
    ],
    masterOutcomeId: 'encore-weight-master',
    acquittalId: 'encore-weight-acquittal',
    mistrialId: 'encore-weight-mistrial',
  },
};

const encoreScenarioIds = Object.keys(encoreScenarioConfig);
const seedForEncoreScenario = (scenarioId) => {
  for (let seed = 0; seed < 10000; seed += 1) {
    if (engine.selectScenarioPackage(lastEncoreCase, seed).id === scenarioId) {
      return seed;
    }
  }
  throw new Error(`No Last Encore seed selected ${scenarioId}`);
};

assert.deepEqual(
  new Set(
    Array.from({ length: 300 }, (_, seed) =>
      engine.selectScenarioPackage(lastEncoreCase, seed).id,
    ),
  ),
  new Set(encoreScenarioIds),
  'representative seeds should select all three Last Encore packages',
);
for (const scenarioId of encoreScenarioIds) {
  const seed = seedForEncoreScenario(scenarioId);
  assert.equal(
    engine.selectScenarioPackage(lastEncoreCase, seed).id,
    engine.selectScenarioPackage(lastEncoreCase, seed).id,
    `${scenarioId} selection should be deterministic`,
  );
}

const encoreSceneNodes = lastEncoreCase.nodes.filter(
  (item) => item.type === 'visualScene',
);
assert.deepEqual(
  encoreSceneNodes.map((item) => item.id),
  ['encore-main-stage', 'encore-control-booth'],
  'the shared route should move through both approved theatre locations',
);
assert.equal(
  lastEncoreCase.nodes.filter((item) => item.type === 'testimony').length,
  4,
  'Ruth and each culprit-witness should have explicit testimony nodes',
);
assert.equal(
  lastEncoreCase.nodes.filter(
    (item) => item.type === 'evidencePuzzle' && item.puzzleKind === 'alignLayers',
  ).length,
  3,
  'each coherent truth should configure the same layer puzzle kind',
);
for (const scenario of Object.values(encoreScenarioConfig)) {
  const encoreAlignmentPresentation =
    lastEncoreCase.puzzlePresentation.find(
      (presentation) => presentation.nodeId === scenario.puzzleNodeId,
    );
  assert.ok(encoreAlignmentPresentation);
  assert.equal(
    alignment.isLayerAlignmentSolved(
      encoreAlignmentPresentation,
      alignment.createInitialLayerPosition(encoreAlignmentPresentation),
    ),
    false,
    `${scenario.puzzleNodeId} should not start solved`,
  );
  assert.equal(
    alignment.isLayerAlignmentSolved(
      encoreAlignmentPresentation,
      encoreAlignmentPresentation.targetOffset,
    ),
    true,
    `${scenario.puzzleNodeId} should recognise its supplied target`,
  );
}
const encoreReconstruction = lastEncoreCase.reconstructionPresentation.find(
  (presentation) => presentation.nodeId === 'encore-reconstruction',
);
assert.equal(encoreReconstruction.rendererKind, 'theatreSequence');
assert.deepEqual(
  new Set(
    encoreReconstruction.scenarioPackages.map(
      (scenario) => scenario.scenarioPackageId,
    ),
  ),
  new Set(encoreScenarioIds),
);
for (const scenario of encoreReconstruction.scenarioPackages) {
  assert.equal(
    scenario.stages.length,
    4,
    `${scenario.scenarioPackageId} should supply four closing stages`,
  );
}

const completeRequiredEncoreSceneInteractions = (
  progress,
  scene,
  activeObjects,
  includeOptional,
) => {
  const presentation = lastEncoreCase.investigationPresentation.find(
    (candidate) => candidate.sceneNodeId === scene.id,
  );
  const optionalEvidenceIds = [];

  for (const object of activeObjects) {
    const inspection = presentation.inspections.find(
      (candidate) => candidate.sceneObjectId === object.id,
    );
    const evidenceItem = reasoningEvidence.getReasoningEvidenceItem(
      lastEncoreCase,
      inspection.evidenceId,
      progress.scenarioPackageId,
    );
    assert.ok(evidenceItem, `${inspection.evidenceId} needs reasoning data`);
    if (evidenceItem.role !== 'essential' && !includeOptional) {
      optionalEvidenceIds.push(inspection.evidenceId);
      continue;
    }
    progress = engine.completeReasoningEvidenceInteraction(
      lastEncoreCase,
      progress,
      scene,
      object.id,
      inspection.evidenceId,
      fixedTime,
    );
  }

  if (!includeOptional) {
    for (const evidenceId of optionalEvidenceIds) {
      assert.equal(
        progress.evidenceStateById[evidenceId].discovered,
        false,
        `${evidenceId} should remain genuinely optional`,
      );
    }
  }
  return progress;
};

const advanceEncoreToRuth = (scenarioId, includeOptional = true) => {
  const scenario = encoreScenarioConfig[scenarioId];
  let progress = engine.createCourtroomProgress(
    lastEncoreCase,
    seedForEncoreScenario(scenarioId),
    fixedTime,
  );
  assert.equal(progress.currentNodeId, 'encore-briefing');
  assert.equal(progress.scenarioPackageId, scenarioId);
  assert.equal(progress.flags[scenario.truthFlag], true);

  progress = engine.chooseTransition(
    lastEncoreCase,
    progress,
    'encore-enter-stage',
    fixedTime,
  );
  const stage = encoreNode('encore-main-stage', 'visualScene');
  const activeStageObjects = stage.objects.filter((object) =>
    engine.conditionsMet(object.availableWhen, progress),
  );
  assert.deepEqual(
    new Set(activeStageObjects.map((object) => object.id)),
    new Set(scenario.stageObjectIds),
    `${scenarioId} should expose only its stage trace plus common objects`,
  );
  progress = completeRequiredEncoreSceneInteractions(
    progress,
    stage,
    activeStageObjects,
    includeOptional,
  );
  assert.deepEqual(
    engine
      .getAvailableTransitions(lastEncoreCase, progress)
      .map((transition) => transition.id),
    [scenario.stageTransitionId],
    `${scenarioId} should unlock only its route into the booth`,
  );

  progress = engine.chooseTransition(
    lastEncoreCase,
    progress,
    scenario.stageTransitionId,
    fixedTime,
  );
  const booth = encoreNode('encore-control-booth', 'visualScene');
  const activeBoothObjects = booth.objects.filter((object) =>
    engine.conditionsMet(object.availableWhen, progress),
  );
  assert.deepEqual(
    new Set(activeBoothObjects.map((object) => object.id)),
    new Set(scenario.boothObjectIds),
    `${scenarioId} should expose only its two booth records plus common objects`,
  );
  progress = completeRequiredEncoreSceneInteractions(
    progress,
    booth,
    activeBoothObjects,
    includeOptional,
  );
  assert.deepEqual(
    engine
      .getAvailableTransitions(lastEncoreCase, progress)
      .map((transition) => transition.id),
    [scenario.boothTransitionId],
    `${scenarioId} should unlock only its own comparison puzzle`,
  );

  progress = engine.chooseTransition(
    lastEncoreCase,
    progress,
    scenario.boothTransitionId,
    fixedTime,
  );
  const puzzle = encoreNode(scenario.puzzleNodeId, 'evidencePuzzle');
  progress = engine.completeEvidencePuzzle(progress, puzzle, fixedTime);
  assert.equal(
    progress.evidenceStateById[scenario.decisiveEvidenceId].examined,
    true,
    `${scenarioId} should create its own examined decisive clue`,
  );
  progress = engine.chooseTransition(
    lastEncoreCase,
    progress,
    scenario.puzzleTransitionId,
    fixedTime,
  );
  const strategy = encoreNode('encore-strategy', 'resourceDecision');
  assert.equal(
    reasoningBoard.getReasoningBoardPresentation(
      lastEncoreCase,
      strategy.id,
    ).rendererId,
    'spatialConnections',
    `${scenarioId} should mount the direct spatial evidence board`,
  );
  assert.deepEqual(
    reasoningBoard
      .getActiveReasoningConclusions(lastEncoreCase, scenarioId)
      .map((conclusion) => conclusion.id),
    scenario.conclusionIds,
    `${scenarioId} should expose only its own two conclusions`,
  );
  assert.deepEqual(
    reasoningBoard.getRequiredReasoningConclusionIds(
      lastEncoreCase,
      progress,
    ),
    scenario.conclusionIds,
    `${scenarioId} should require both of its conclusions before court`,
  );
  assert.equal(
    reasoningBoard.isReasoningBoardComplete(lastEncoreCase, progress),
    false,
    'the packed-file handoff must not bypass player-created conclusions',
  );
  assert.throws(
    () =>
      engine.chooseResourceDecision(
        lastEncoreCase,
        progress,
        strategy,
        scenario.decisionId,
        fixedTime,
      ),
    /Required reasoning conclusions have not been created/,
    `${scenarioId} must remain locked until the player builds its theory`,
  );

  const unsupportedConnection = engine.connectReasoningItems(
    lastEncoreCase,
    progress,
    strategy,
    [
      'observation-encore-safety-tag',
      scenario.timingObservationId,
      scenario.conclusionInputSets[1].find(
        (itemId) =>
          itemId !== 'observation-encore-safety-tag' &&
          itemId !== scenario.timingObservationId,
      ),
    ],
    fixedTime,
  );
  assert.equal(unsupportedConnection.accepted, false);
  assert.equal(
    unsupportedConnection.progress,
    progress,
    'an unsupported Case 2 theory must not mutate progress',
  );

  for (let conclusionIndex = 0;
    conclusionIndex < scenario.conclusionInputSets.length;
    conclusionIndex += 1) {
    const conclusionResult = engine.connectReasoningItems(
      lastEncoreCase,
      progress,
      strategy,
      [...scenario.conclusionInputSets[conclusionIndex]].reverse(),
      fixedTime,
    );
    assert.equal(conclusionResult.accepted, true);
    assert.equal(conclusionResult.alreadyCreated, false);
    assert.equal(
      conclusionResult.conclusionId,
      scenario.conclusionIds[conclusionIndex],
      `${scenarioId} should derive the declared conclusion regardless of item order`,
    );
    progress = conclusionResult.progress;
  }
  assert.deepEqual(progress.createdConclusionIds, scenario.conclusionIds);
  assert.equal(
    reasoningBoard.isReasoningBoardComplete(lastEncoreCase, progress),
    true,
    `${scenarioId} should unlock court only after both conclusions`,
  );
  assert.deepEqual(
    reasoningBoard
      .getReasoningBoardItems(lastEncoreCase, progress)
      .filter((item) => item.kind === 'conclusion')
      .map((item) => item.id),
    scenario.conclusionIds,
    'created conclusions should return to the generic board as reusable cards',
  );

  const availableDecisions = strategy.decisions.filter((decision) =>
    engine.conditionsMet(decision.availableWhen, progress),
  );
  assert.deepEqual(
    availableDecisions.map((decision) => decision.id),
    [scenario.decisionId],
    `${scenarioId} should expose only its prepared-file decision`,
  );
  const foreignDecision = Object.values(encoreScenarioConfig).find(
    (candidate) => candidate.decisionId !== scenario.decisionId,
  ).decisionId;
  assert.throws(
    () =>
      engine.chooseResourceDecision(
        lastEncoreCase,
        progress,
        strategy,
        foreignDecision,
        fixedTime,
      ),
    /Resource decision is not available/,
    `${scenarioId} must reject another package’s prepared file`,
  );
  progress = engine.chooseResourceDecision(
    lastEncoreCase,
    progress,
    strategy,
    scenario.decisionId,
    fixedTime,
  );
  assert.equal(progress.currentNodeId, 'encore-ruth-testimony');
  return progress;
};

const optionalEvidenceSkipped = advanceEncoreToRuth('moved-mark', false);
assert.equal(
  optionalEvidenceSkipped.evidenceStateById['encore-incident-geometry']
    .discovered,
  false,
  'the impact geometry should not block the main route',
);
assert.equal(
  optionalEvidenceSkipped.evidenceStateById['encore-booth-sight-line']
    .discovered,
  false,
  'the booth sight-line should remain optional supporting evidence',
);
assert.equal(
  optionalEvidenceSkipped.evidenceStateById['encore-red-tool'].discovered,
  false,
  'the planted tool should improve the final rank without blocking court entry',
);
assert.equal(
  optionalEvidenceSkipped.completedEvidenceInteractionIds.length,
  5,
  'Case 2 should reach court after five essential observations instead of eight compulsory clue screens',
);
assert.equal(
  optionalEvidenceSkipped.createdConclusionIds.length,
  2,
  'optional evidence should not be required to build the two court-ready conclusions',
);

const exposeEncoreContradictions = (scenarioId, includeOptional = true) => {
  const scenario = encoreScenarioConfig[scenarioId];
  let progress = advanceEncoreToRuth(scenarioId, includeOptional);
  const ruthTestimony = encoreNode('encore-ruth-testimony', 'testimony');
  const ruthPressureProfile =
    reasoningCourtroom.getReasoningCourtroomPressureProfile(
      lastEncoreCase,
      progress,
      ruthTestimony.id,
    );
  assert.equal(ruthPressureProfile.id, 'encore-ruth-pressure');
  assert.equal(ruthPressureProfile.witnessId, 'calder');
  assert.equal(
    reasoningCourtroom.getReasoningWitnessPressureState(
      lastEncoreCase,
      progress,
      ruthTestimony.id,
    ),
    'calm',
    'Ruth should enter court composed',
  );
  assert.equal(
    reasoningCourtroom.getReasoningCourtroomPresentation(
      lastEncoreCase,
      ruthTestimony.id,
    ).rendererId,
    'breakpointTrial',
  );
  assert.deepEqual(
    reasoningCourtroom.getRequiredReasoningClaimIds(
      lastEncoreCase,
      progress,
      ruthTestimony.id,
    ),
    ['reasoning-encore-ruth-change'],
  );
  const ruthStatements = engine.getActiveStatements(
    lastEncoreCase,
    ruthTestimony,
    progress,
  );
  assert.equal(ruthStatements.length, 3);
  assert.deepEqual(
    new Set(ruthStatements.map((statement) => statement.speakerId)),
    new Set(['calder']),
    'the first round should contain only Ruth Calder',
  );
  const ruthClaim = ruthStatements.find(
    (statement) => statement.id === 'encore-ruth-no-change-claim',
  );

  const tooEarly = engine.challengeReasoningClaim(
    lastEncoreCase,
    progress,
    ruthTestimony,
    ruthClaim.id,
    [scenario.timingConclusionId],
    'happenedLater',
    fixedTime,
  );
  assert.equal(tooEarly.accepted, false);
  assert.equal(tooEarly.reason, 'pressRequired');
  assert.equal(tooEarly.confidenceChange, 0);

  const ruthPress = engine.pressReasoningClaim(
    lastEncoreCase,
    progress,
    ruthTestimony,
    ruthClaim.id,
    fixedTime,
  );
  assert.equal(ruthPress.claimState, 'pressed');
  progress = ruthPress.progress;
  assert.equal(
    reasoningCourtroom.getReasoningWitnessPressureState(
      lastEncoreCase,
      progress,
      ruthTestimony.id,
    ),
    'pressed',
    'pressing the central timing claim should visibly pressure Ruth',
  );
  assert.equal(
    reasoningCourtroom.inferReasoningRelationship(
      lastEncoreCase,
      progress,
      reasoningCourtroom.getReasoningClaimForStatement(
        lastEncoreCase,
        progress,
        ruthClaim.id,
      ),
      [scenario.timingConclusionId],
    ),
    'happenedLater',
    'the direct target should infer the timing relationship from the selected conclusion',
  );

  const wrongTimingLogic = engine.challengeReasoningClaim(
    lastEncoreCase,
    progress,
    ruthTestimony,
    ruthClaim.id,
    [scenario.timingConclusionId],
    'contradicts',
    fixedTime,
  );
  assert.equal(wrongTimingLogic.accepted, false);
  assert.equal(wrongTimingLogic.reason, 'wrongRelationship');
  assert.equal(wrongTimingLogic.confidenceChange, 0);
  progress = wrongTimingLogic.progress;

  const incompleteTiming = engine.challengeReasoningClaim(
    lastEncoreCase,
    progress,
    ruthTestimony,
    ruthClaim.id,
    [scenario.timingObservationId],
    'happenedLater',
    fixedTime,
  );
  assert.equal(incompleteTiming.accepted, true);
  assert.equal(incompleteTiming.strength, 'incomplete');
  assert.equal(incompleteTiming.confidenceChange, 5);
  assert.equal(incompleteTiming.roundComplete, false);
  assert.equal(incompleteTiming.progress.currentNodeId, ruthTestimony.id);
  assert.ok(
    incompleteTiming.progress.acceptedReasoningArgumentIds.includes(
      scenario.timingIncompleteArgumentId,
    ),
  );
  progress = incompleteTiming.progress;

  const ruthResult = engine.challengeReasoningClaim(
    lastEncoreCase,
    progress,
    ruthTestimony,
    ruthClaim.id,
    [scenario.timingConclusionId],
    'happenedLater',
    fixedTime,
  );
  assert.equal(ruthResult.accepted, true);
  assert.equal(ruthResult.strength, 'strong');
  assert.equal(ruthResult.confidenceChange, 20);
  assert.equal(ruthResult.roundComplete, true);
  assert.equal(ruthResult.claimState, 'cornered');
  assert.equal(ruthResult.argumentId, scenario.timingStrongArgumentId);
  progress = ruthResult.progress;
  assert.equal(
    reasoningCourtroom.getReasoningWitnessPressureState(
      lastEncoreCase,
      progress,
      ruthTestimony.id,
    ),
    'cornered',
    'a strong timing argument should move Ruth to the corrected-record state',
  );
  assert.equal(progress.currentNodeId, scenario.secondTestimonyNodeId);
  assert.ok(
    progress.exposedContradictionIds.includes(scenario.firstContradictionId),
  );
  assert.equal(progress.evidenceStateById[scenario.traceEvidenceId].admitted, true);

  const culpritTestimony = encoreNode(
    scenario.secondTestimonyNodeId,
    'testimony',
  );
  const culpritPressureProfile =
    reasoningCourtroom.getReasoningCourtroomPressureProfile(
      lastEncoreCase,
      progress,
      culpritTestimony.id,
    );
  assert.equal(
    culpritPressureProfile.id,
    scenario.pressureProfileId,
    `${scenarioId} should resolve only its culprit pressure profile`,
  );
  assert.equal(culpritPressureProfile.witnessId, scenario.secondSpeakerId);
  assert.equal(culpritPressureProfile.reveal.kicker, 'MOTIVE EXPOSED');
  assert.equal(culpritPressureProfile.reveal.title, scenario.motiveTitle);
  assert.ok(
    culpritPressureProfile.reveal.text.length > 90,
    `${scenarioId} should reveal a complete emotional motive`,
  );
  assert.equal(
    reasoningCourtroom.getReasoningWitnessPressureState(
      lastEncoreCase,
      progress,
      culpritTestimony.id,
    ),
    'calm',
    'the culprit witness should begin the second round composed',
  );
  const culpritStatements = engine.getActiveStatements(
    lastEncoreCase,
    culpritTestimony,
    progress,
  );
  assert.equal(culpritStatements.length, 3);
  assert.deepEqual(
    new Set(culpritStatements.map((statement) => statement.speakerId)),
    new Set([scenario.secondSpeakerId]),
    `${scenarioId} should expose only its culprit-witness statements`,
  );
  assert.equal(
    culpritStatements.some((statement) => statement.speakerId === 'calder'),
    false,
    'Ruth statements must not leak into the culprit round',
  );
  const culpritClaim = culpritStatements.find(
    (statement) => statement.id === scenario.secondStatementId,
  );
  assert.deepEqual(
    reasoningCourtroom.getRequiredReasoningClaimIds(
      lastEncoreCase,
      progress,
      culpritTestimony.id,
    ),
    [scenario.secondReasoningClaimId],
  );
  progress = engine.pressReasoningClaim(
    lastEncoreCase,
    progress,
    culpritTestimony,
    culpritClaim.id,
    fixedTime,
  ).progress;
  assert.equal(
    reasoningCourtroom.getReasoningWitnessPressureState(
      lastEncoreCase,
      progress,
      culpritTestimony.id,
    ),
    'pressed',
    `${scenarioId} should react when its central denial is pinned down`,
  );

  const incompleteMechanism = engine.challengeReasoningClaim(
    lastEncoreCase,
    progress,
    culpritTestimony,
    culpritClaim.id,
    [scenario.secondObservationId],
    'contradicts',
    fixedTime,
  );
  assert.equal(incompleteMechanism.accepted, true);
  assert.equal(incompleteMechanism.strength, 'incomplete');
  assert.equal(incompleteMechanism.confidenceChange, 5);
  assert.equal(incompleteMechanism.roundComplete, false);
  assert.ok(
    incompleteMechanism.progress.acceptedReasoningArgumentIds.includes(
      scenario.secondIncompleteArgumentId,
    ),
  );
  progress = incompleteMechanism.progress;

  assert.equal(
    reasoningCourtroom.inferReasoningRelationship(
      lastEncoreCase,
      progress,
      reasoningCourtroom.getReasoningClaimForStatement(
        lastEncoreCase,
        progress,
        culpritClaim.id,
      ),
      [scenario.secondConclusionId],
    ),
    'contradicts',
    `${scenarioId} should infer the contradiction from its direct proof`,
  );

  const culpritResult = engine.challengeReasoningClaim(
    lastEncoreCase,
    progress,
    culpritTestimony,
    culpritClaim.id,
    [scenario.secondConclusionId],
    'contradicts',
    fixedTime,
  );
  assert.equal(culpritResult.accepted, true);
  assert.equal(culpritResult.strength, 'strong');
  assert.equal(culpritResult.confidenceChange, 20);
  assert.equal(culpritResult.roundComplete, true);
  assert.equal(culpritResult.argumentId, scenario.secondStrongArgumentId);
  assert.equal(culpritResult.progress.currentNodeId, 'encore-reconstruction');
  assert.equal(
    reasoningCourtroom.getReasoningWitnessPressureState(
      lastEncoreCase,
      culpritResult.progress,
      culpritTestimony.id,
    ),
    'cornered',
    `${scenarioId} should reach the final exposed witness state`,
  );
  assert.ok(
    culpritResult.progress.exposedContradictionIds.includes(
      scenario.secondContradictionId,
    ),
  );
  assert.equal(
    culpritResult.progress.evidenceStateById[scenario.decisiveEvidenceId]
      .admitted,
    true,
  );
  assert.deepEqual(
    new Set(culpritResult.progress.completedReasoningClaimIds),
    new Set(['reasoning-encore-ruth-change', scenario.secondReasoningClaimId]),
  );
  return culpritResult.progress;
};

const prepareEncoreReconstruction = (
  scenarioId,
  includeOptional = true,
) => {
  const scenario = encoreScenarioConfig[scenarioId];
  let progress = exposeEncoreContradictions(
    scenarioId,
    includeOptional,
  );
  const argument = encoreNode('encore-reconstruction', 'argument');
  const reconstruction = lastEncoreCase.reasoning.reconstruction;
  const eventCards = reasoningReconstruction
    .getActiveReconstructionEventCards(lastEncoreCase, progress);
  const proofLinks = reasoningReconstruction
    .getActiveReconstructionEvidenceLinks(lastEncoreCase, progress);
  const orderedCards = reasoningReconstruction
    .getOrderedReconstructionEventCards(lastEncoreCase, progress);

  assert.equal(
    reasoningReconstruction.getReasoningReconstructionPresentation(
      lastEncoreCase,
      progress,
      argument.id,
    ).rendererId,
    'liveSimulation',
  );
  assert.deepEqual(
    eventCards.map((eventCard) => eventCard.id),
    scenario.reconstructionEventIds,
    `${scenarioId} should expose exactly five scenario-owned event cards`,
  );
  assert.deepEqual(
    proofLinks.map((proofLink) => proofLink.id),
    scenario.reconstructionProofIds,
    `${scenarioId} should expose exactly five scenario-owned proof links`,
  );
  assert.deepEqual(
    reasoningReconstruction.getOrderedReconstructionEventCards(
      lastEncoreCase,
      progress,
    ),
    orderedCards,
    'the shuffled Case 2 claim tray should be deterministic for one seed',
  );
  assert.equal(
    orderedCards.every(
      (eventCard, index) =>
        eventCard.correctSlotId === reconstruction.slots[index].id,
    ),
    false,
    'the claim tray must never arrive already solved',
  );
  assert.throws(
    () =>
      engine.toggleReasoningReconstructionEvidence(
        lastEncoreCase,
        progress,
        argument,
        eventCards[0].id,
        'observation-encore-safety-tag',
        fixedTime,
      ),
    /sequence must be confirmed first/,
    'proof attachment must stay locked until the causal chain is solved',
  );

  for (const [index, eventCard] of eventCards.entries()) {
    progress = engine.placeReasoningReconstructionEvent(
      lastEncoreCase,
      progress,
      argument,
      eventCard.id,
      reconstruction.slots[(index + 1) % reconstruction.slots.length].id,
      fixedTime,
    );
  }
  const rejectedSequence = engine.confirmReasoningReconstructionSequence(
    lastEncoreCase,
    progress,
    argument,
    fixedTime,
  );
  assert.equal(rejectedSequence.complete, false);
  assert.ok(rejectedSequence.correctCount < eventCards.length);
  assert.equal(
    rejectedSequence.progress,
    progress,
    'an incorrect Case 2 chain should not mutate the session',
  );

  for (const eventCard of eventCards) {
    progress = engine.placeReasoningReconstructionEvent(
      lastEncoreCase,
      progress,
      argument,
      eventCard.id,
      eventCard.correctSlotId,
      fixedTime,
    );
  }
  const acceptedSequence = engine.confirmReasoningReconstructionSequence(
    lastEncoreCase,
    progress,
    argument,
    fixedTime,
  );
  assert.equal(acceptedSequence.complete, true);
  assert.equal(acceptedSequence.correctCount, 5);
  progress = acceptedSequence.progress;
  assert.deepEqual(
    new Set(progress.completedReasoningReconstructionEventCardIds),
    new Set(scenario.reconstructionEventIds),
  );

  return { progress, argument, eventCards, proofLinks };
};

const finishEncoreReconstruction = (
  scenarioId,
  proofLinkIds,
  includeOptional = true,
) => {
  let { progress, argument, proofLinks } = prepareEncoreReconstruction(
    scenarioId,
    includeOptional,
  );
  for (const proofLinkId of proofLinkIds) {
    const proofLink = proofLinks.find(
      (candidate) => candidate.id === proofLinkId,
    );
    assert.ok(proofLink, `${proofLinkId} should be active for ${scenarioId}`);
    for (const itemId of proofLink.itemIds) {
      progress = engine.toggleReasoningReconstructionEvidence(
        lastEncoreCase,
        progress,
        argument,
        proofLink.eventCardId,
        itemId,
        fixedTime,
      );
    }
  }

  const submitted = engine.submitReasoningReconstruction(
    lastEncoreCase,
    progress,
    argument,
    fixedTime,
  );
  assert.equal(
    submitted.progress.submittedReasoningReconstructionId,
    'last-encore-reconstruction',
  );
  const repeatedSubmission = engine.submitReasoningReconstruction(
    lastEncoreCase,
    submitted.progress,
    argument,
    fixedTime,
  );
  assert.equal(repeatedSubmission.alreadySubmitted, true);
  assert.equal(repeatedSubmission.progress, submitted.progress);

  const moved = engine.chooseTransition(
    lastEncoreCase,
    submitted.progress,
    'encore-present-closing',
    fixedTime,
  );
  return engine.finalizeVerdict(lastEncoreCase, moved, fixedTime);
};

const loseEncoreReconstruction = (scenarioId) => {
  let { progress, argument, eventCards } =
    prepareEncoreReconstruction(scenarioId);
  progress = engine.toggleReasoningReconstructionEvidence(
    lastEncoreCase,
    progress,
    argument,
    eventCards[0].id,
    'observation-encore-cue-console-history',
    fixedTime,
  );
  const submitted = engine.submitReasoningReconstruction(
    lastEncoreCase,
    progress,
    argument,
    fixedTime,
  );
  assert.equal(submitted.outcomeId, 'encore-conviction');
  const moved = engine.chooseTransition(
    lastEncoreCase,
    submitted.progress,
    'encore-present-closing',
    fixedTime,
  );
  return engine.finalizeVerdict(lastEncoreCase, moved, fixedTime);
};

for (const scenarioId of encoreScenarioIds) {
  const scenario = encoreScenarioConfig[scenarioId];
  const master = finishEncoreReconstruction(
    scenarioId,
    scenario.reconstructionProofIds,
  );
  assert.equal(master.outcomeId, scenario.masterOutcomeId);

  const acquittal = finishEncoreReconstruction(
    scenarioId,
    scenario.reconstructionProofIds.slice(0, 4),
  );
  assert.equal(acquittal.outcomeId, scenario.acquittalId);
  assert.equal(
    finishEncoreReconstruction(
      scenarioId,
      scenario.mistrialProofIds,
    ).outcomeId,
    scenario.mistrialId,
    `${scenarioId} should create reasonable doubt without a complete culprit chain`,
  );
  assert.equal(
    loseEncoreReconstruction(scenarioId).outcomeId,
    'encore-conviction',
    `${scenarioId} should remain losable when the attached proof supports none of the filed claims`,
  );
  assert.deepEqual(
    finishEncoreReconstruction(
      scenarioId,
      scenario.reconstructionProofIds.slice(0, 4),
    ),
    acquittal,
    `${scenarioId} should preserve deterministic reconstruction replay`,
  );

  const bareTheory = prepareEncoreReconstruction(scenarioId);
  assert.throws(
    () =>
      engine.submitReasoningReconstruction(
        lastEncoreCase,
        bareTheory.progress,
        bareTheory.argument,
        fixedTime,
      ),
    /At least one reconstruction event needs attached proof/,
    'a correctly ordered but completely unsupported theory must not be filed',
  );
  const twoItemProof = bareTheory.proofLinks.find(
    (proofLink) => proofLink.itemIds.length === 2,
  );
  const partialProof = engine.toggleReasoningReconstructionEvidence(
    lastEncoreCase,
    bareTheory.progress,
    bareTheory.argument,
    twoItemProof.eventCardId,
    twoItemProof.itemIds[0],
    fixedTime,
  );
  assert.equal(
    reasoningReconstruction
      .getSatisfiedReconstructionEvidenceLinkIds(
        lastEncoreCase,
        partialProof,
      )
      .includes(twoItemProof.id),
    false,
    'one half of a two-finding proof must not satisfy the claim',
  );

  const noOptionalTheory = prepareEncoreReconstruction(
    scenarioId,
    false,
  );
  assert.equal(
    reasoningReconstruction
      .getReasoningReconstructionItems(
        lastEncoreCase,
        noOptionalTheory.progress,
      )
      .some(
        (item) => item.id === 'observation-encore-booth-sight-line',
      ),
    false,
    'skipping the optional sight-line clue should remove only the master proof',
  );
  assert.throws(
    () =>
      engine.toggleReasoningReconstructionEvidence(
        lastEncoreCase,
        noOptionalTheory.progress,
        noOptionalTheory.argument,
        scenario.reconstructionEventIds[4],
        'observation-encore-booth-sight-line',
        fixedTime,
      ),
    /was not earned/,
    'the theory builder must reject an optional finding the player skipped',
  );
  assert.equal(
    finishEncoreReconstruction(
      scenarioId,
      scenario.reconstructionProofIds.slice(0, 4),
      false,
    ).outcomeId,
    scenario.acquittalId,
    'optional investigation should reward mastery without blocking acquittal',
  );

  let loss = advanceEncoreToRuth(scenarioId);
  loss = engine.chooseTransition(
    lastEncoreCase,
    loss,
    'encore-rest-after-ruth',
    fixedTime,
  );
  assert.equal(
    engine.finalizeVerdict(lastEncoreCase, loss, fixedTime).outcomeId,
    'encore-conviction',
    `${scenarioId} should convict when counsel rests after Ruth`,
  );

  let secondRoundLoss = advanceEncoreToRuth(scenarioId);
  const ruthTestimony = encoreNode('encore-ruth-testimony', 'testimony');
  const ruthClaim = engine
    .getActiveStatements(lastEncoreCase, ruthTestimony, secondRoundLoss)
    .find((statement) => statement.id === 'encore-ruth-no-change-claim');
  secondRoundLoss = engine.pressReasoningClaim(
    lastEncoreCase,
    secondRoundLoss,
    ruthTestimony,
    ruthClaim.id,
    fixedTime,
  ).progress;
  secondRoundLoss = engine.challengeReasoningClaim(
    lastEncoreCase,
    secondRoundLoss,
    ruthTestimony,
    ruthClaim.id,
    [scenario.timingConclusionId],
    'happenedLater',
    fixedTime,
  ).progress;
  secondRoundLoss = engine.chooseTransition(
    lastEncoreCase,
    secondRoundLoss,
    scenario.restTransitionId,
    fixedTime,
  );
  assert.equal(
    engine.finalizeVerdict(lastEncoreCase, secondRoundLoss, fixedTime)
      .outcomeId,
    'encore-conviction',
    `${scenarioId} should convict when counsel rests before the decisive contradiction`,
  );
}

for (let index = 0; index < encoreScenarioIds.length; index += 1) {
  const scenarioId = encoreScenarioIds[index];
  const scenario = encoreScenarioConfig[scenarioId];
  const foreignScenario = encoreScenarioConfig[
    encoreScenarioIds[(index + 1) % encoreScenarioIds.length]
  ];
  let progress = advanceEncoreToRuth(scenarioId);
  assert.equal(
    progress.evidenceStateById[foreignScenario.traceEvidenceId].discovered,
    false,
    `${scenarioId} must not discover another package’s stage trace`,
  );
  assert.equal(
    progress.evidenceStateById[foreignScenario.decisiveEvidenceId].discovered,
    false,
    `${scenarioId} must not derive another package’s decisive clue`,
  );
  const ruthTestimony = encoreNode('encore-ruth-testimony', 'testimony');
  const ruthClaim = engine
    .getActiveStatements(lastEncoreCase, ruthTestimony, progress)
    .find((statement) => statement.id === 'encore-ruth-no-change-claim');
  progress = engine.pressReasoningClaim(
    lastEncoreCase,
    progress,
    ruthTestimony,
    ruthClaim.id,
    fixedTime,
  ).progress;
  assert.equal(
    reasoningCourtroom
      .getReasoningCourtroomItems(lastEncoreCase, progress)
      .some((item) => item.id === foreignScenario.timingConclusionId),
    false,
    `${scenarioId} must not receive another package’s timing conclusion`,
  );
  assert.throws(
    () =>
      engine.challengeReasoningClaim(
        lastEncoreCase,
        progress,
        ruthTestimony,
        ruthClaim.id,
        [foreignScenario.timingConclusionId],
        'happenedLater',
        fixedTime,
      ),
    /unavailable item/,
    `${scenarioId} must reject another package’s Ruth conclusion`,
  );

  let culpritProgress = engine.challengeReasoningClaim(
    lastEncoreCase,
    progress,
    ruthTestimony,
    ruthClaim.id,
    [scenario.timingConclusionId],
    'happenedLater',
    fixedTime,
  ).progress;
  const culpritTestimony = encoreNode(
    scenario.secondTestimonyNodeId,
    'testimony',
  );
  const culpritClaim = engine
    .getActiveStatements(lastEncoreCase, culpritTestimony, culpritProgress)
    .find((statement) => statement.id === scenario.secondStatementId);
  culpritProgress = engine.pressReasoningClaim(
    lastEncoreCase,
    culpritProgress,
    culpritTestimony,
    culpritClaim.id,
    fixedTime,
  ).progress;
  assert.equal(
    reasoningCourtroom
      .getReasoningCourtroomItems(lastEncoreCase, culpritProgress)
      .some((item) => item.id === foreignScenario.secondConclusionId),
    false,
    `${scenarioId} must not receive another package’s culprit conclusion`,
  );
  assert.throws(
    () =>
      engine.challengeReasoningClaim(
        lastEncoreCase,
        culpritProgress,
        culpritTestimony,
        culpritClaim.id,
        [foreignScenario.secondConclusionId],
        'contradicts',
        fixedTime,
      ),
    /unavailable item/,
    `${scenarioId} must reject another package’s culprit conclusion`,
  );

  const foreignTheory = prepareEncoreReconstruction(scenarioId);
  assert.equal(
    foreignTheory.eventCards.some((eventCard) =>
      foreignScenario.reconstructionEventIds.includes(eventCard.id),
    ),
    false,
    `${scenarioId} must not render another package’s reconstruction events`,
  );
  assert.throws(
    () =>
      engine.placeReasoningReconstructionEvent(
        lastEncoreCase,
        foreignTheory.progress,
        foreignTheory.argument,
        foreignScenario.reconstructionEventIds[0],
        lastEncoreCase.reasoning.reconstruction.slots[0].id,
        fixedTime,
      ),
    /not active/,
    `${scenarioId} must reject another package’s reconstruction event`,
  );
  assert.throws(
    () =>
      engine.toggleReasoningReconstructionEvidence(
        lastEncoreCase,
        foreignTheory.progress,
        foreignTheory.argument,
        scenario.reconstructionEventIds[0],
        foreignScenario.secondConclusionId,
        fixedTime,
      ),
    /was not earned/,
    `${scenarioId} must reject another package’s reconstruction proof`,
  );
}

// RC2: assistance must remain optional, progressive, scenario-isolated and
// incapable of completing any piece of reasoning on the player's behalf.
const guardHintProgress = {
  ...engine.createCourtroomProgress(
    firstObjectionCase,
    seedForScenario('guard-coverup'),
    fixedTime,
  ),
  currentNodeId: 'archive-scene',
};
const guardSceneHints = counselAssistance.getAvailableCounselHints(
  firstObjectionCase,
  guardHintProgress,
  'archive-scene',
);
assert.ok(
  guardSceneHints.some((hint) => hint.id === 'access-record-hints'),
  'Case 1 should expose its authored access-record lead at the archive',
);
assert.equal(
  counselAssistance.getCounselAssistancePenalty(
    firstObjectionCase,
    guardHintProgress,
  ),
  0,
  'an untouched case should remain unassisted',
);

const freeLead = counselAssistance.revealNextCounselHint(
  firstObjectionCase,
  guardHintProgress,
  'archive-scene',
  'access-record-hints',
  fixedTime,
);
assert.equal(freeLead.level.id, 'access-hint-1');
assert.equal(freeLead.progress.counselAssistancePenalty, 0);
assert.deepEqual(
  freeLead.progress.evidenceStateById,
  guardHintProgress.evidenceStateById,
  'revealing a lead must not discover or examine evidence',
);
assert.equal(
  freeLead.progress.credibility,
  guardHintProgress.credibility,
  'revealing a lead must not change courtroom confidence',
);
assert.equal(
  freeLead.progress.currentNodeId,
  guardHintProgress.currentNodeId,
  'revealing a lead must not advance the case',
);

const strongerLead = counselAssistance.revealNextCounselHint(
  firstObjectionCase,
  freeLead.progress,
  'archive-scene',
  'access-record-hints',
  fixedTime,
);
assert.equal(strongerLead.level.id, 'access-hint-2');
assert.equal(
  strongerLead.progress.counselAssistancePenalty,
  2,
  'the strongest opened level should apply its authored cumulative cost',
);
assert.ok(
  strongerLead.progress.decisionHistory.at(-1).actionId.includes(
    'access-hint-2',
  ),
  'hint use should be auditable in the normal decision history',
);

const wrongNodeLead = counselAssistance.revealNextCounselHint(
  firstObjectionCase,
  strongerLead.progress,
  'testimony',
  'access-record-hints',
  fixedTime,
);
assert.equal(
  wrongNodeLead.progress,
  strongerLead.progress,
  'a hint must fail closed outside its authored node',
);
assert.equal(wrongNodeLead.level, null);

const completedObservationProgress = {
  ...strongerLead.progress,
  createdObservationIds: ['observation-badge-used-not-person'],
};
assert.equal(
  counselAssistance
    .getAvailableCounselHints(
      firstObjectionCase,
      completedObservationProgress,
      'archive-scene',
    )
    .some((hint) => hint.id === 'access-record-hints'),
  false,
  'assistance should disappear after the player completes its target',
);

for (const scenarioId of encoreScenarioIds) {
  const scenario = encoreScenarioConfig[scenarioId];
  const base = engine.createCourtroomProgress(
    lastEncoreCase,
    seedForEncoreScenario(scenarioId),
    fixedTime,
  );
  for (const nodeId of [
    'encore-main-stage',
    'encore-strategy',
    'encore-ruth-testimony',
    scenario.secondTestimonyNodeId,
    'encore-reconstruction',
  ]) {
    const hints = counselAssistance.getAvailableCounselHints(
      lastEncoreCase,
      { ...base, currentNodeId: nodeId },
      nodeId,
    );
    assert.ok(
      hints.length > 0,
      `${scenarioId} should provide bespoke counsel support at ${nodeId}`,
    );
    assert.ok(
      hints.every((hint) =>
        (hint.scenarioPackageIds ?? []).includes(scenarioId),
      ),
      `${scenarioId} must not receive another package's counsel wording`,
    );
  }

  let assisted = { ...base, currentNodeId: 'encore-strategy' };
  const boardHint = counselAssistance.getAvailableCounselHints(
    lastEncoreCase,
    assisted,
    'encore-strategy',
  )[0];
  for (const level of boardHint.levels) {
    const result = counselAssistance.revealNextCounselHint(
      lastEncoreCase,
      assisted,
      'encore-strategy',
      boardHint.id,
      fixedTime,
    );
    assert.equal(result.level.id, level.id);
    assisted = result.progress;
  }
  assert.equal(
    assisted.counselAssistancePenalty,
    boardHint.levels.at(-1).rankPenalty,
    `${scenarioId} should apply its deepest board lead cost exactly once`,
  );
  assert.deepEqual(
    assisted.createdConclusionIds,
    [],
    `${scenarioId} assistance must not create conclusions for the player`,
  );
}

const invalidCounselData = structuredClone(lastEncoreCase);
invalidCounselData.reasoning.hints[0].nodeIds = ['missing-counsel-node'];
invalidCounselData.reasoning.hints[0].scenarioPackageIds = [
  'missing-counsel-scenario',
];
const invalidCounselIssues = validation.validateReasoningCase(
  invalidCounselData,
);
for (const expectedMessage of [
  'Unknown hint node',
  'Unknown hint scenario',
]) {
  assert.ok(
    invalidCounselIssues.some((issue) =>
      issue.message.includes(expectedMessage),
    ),
    `the validator should reject malformed counsel data: ${expectedMessage}`,
  );
}

const invalidEncore = structuredClone(lastEncoreCase);
invalidEncore.scenarioPresentation[0].testimonyRounds.pop();
invalidEncore.reconstructionPresentation[0].rendererKind =
  'encore-only-renderer';
const invalidEncoreIssues = validation.validateCourtroomCase(invalidEncore);
for (const expectedMessage of [
  'Missing testimony presentation',
  'No registered reconstruction renderer',
]) {
  assert.ok(
    invalidEncoreIssues.some((issue) =>
      issue.message.includes(expectedMessage),
    ),
    `the validator should reject Last Encore error: ${expectedMessage}`,
  );
}

assert.equal(
  feedbackProfiles.getFeedbackCue('objectionSustained').haptic,
  'objectionSustained',
  'semantic courtroom cues should resolve through the shared feedback profile',
);
assert.equal(
  feedbackProfiles.getFeedbackCue('unknown-cue'),
  null,
  'unknown feedback cues should fail closed without affecting game state',
);

const emptyOutbox = cloudModel.createEmptyCloudOutbox();
assert.deepEqual(
  cloudModel.parseCloudOutbox('{not-json'),
  emptyOutbox,
  'a corrupt cloud outbox must recover without blocking local play',
);
const queuedProgress = cloudModel.queueProgressSnapshot(emptyOutbox, {
  caseId: firstObjectionCase.id,
  saveKey: '@casebound/test',
  snapshot: { caseId: firstObjectionCase.id, seed: 1 },
  clientUpdatedAt: '2026-08-09T10:00:00.000Z',
});
const replacedProgress = cloudModel.queueProgressSnapshot(queuedProgress, {
  caseId: firstObjectionCase.id,
  saveKey: '@casebound/test',
  snapshot: { caseId: firstObjectionCase.id, seed: 2 },
  clientUpdatedAt: '2026-08-09T10:01:00.000Z',
});
const ignoredStaleProgress = cloudModel.queueProgressSnapshot(
  replacedProgress,
  {
    caseId: firstObjectionCase.id,
    saveKey: '@casebound/test',
    snapshot: { caseId: firstObjectionCase.id, seed: 0 },
    clientUpdatedAt: '2026-08-09T09:59:00.000Z',
  },
);
assert.equal(
  Object.values(ignoredStaleProgress.progressByKey)[0].snapshot.seed,
  2,
  'the outbox must retain only the newest local snapshot for one case',
);

const verdictFingerprint = cloudModel.getVerdictFingerprint({
  caseId: firstObjectionCase.id,
  seed: 2,
  outcomeId: 'guard-acquittal',
  completedAt: fixedTime,
});
const verdictEvent = {
  eventId: '5594a7f9-7d4a-4f9c-b76d-60c362fd9302',
  caseId: firstObjectionCase.id,
  outcomeCategory: 'acquittal',
  completedAt: fixedTime,
};
const firstVerdictQueue = cloudModel.queueVerdictEvent(
  ignoredStaleProgress,
  verdictFingerprint,
  verdictEvent,
);
const duplicateVerdictQueue = cloudModel.queueVerdictEvent(
  firstVerdictQueue.outbox,
  verdictFingerprint,
  { ...verdictEvent, eventId: '2c792708-6876-46b4-bf19-df3030965486' },
);
assert.equal(firstVerdictQueue.queued, true);
assert.equal(duplicateVerdictQueue.queued, false);
assert.equal(
  duplicateVerdictQueue.outbox.verdictEvents.length,
  1,
  'a restored verdict screen must not publish the same outcome twice',
);
assert.equal(
  cloudModel.getCloudPendingCount(duplicateVerdictQueue.outbox),
  2,
  'one latest progress snapshot and one verdict event should remain queued',
);
assert.equal(
  cloudModel.getCloudPendingCount(
    cloudModel.removeVerdictEvent(
      cloudModel.removeProgressSnapshot(
        duplicateVerdictQueue.outbox,
        firstObjectionCase.id,
        '@casebound/test',
      ),
      verdictEvent.eventId,
    ),
  ),
  0,
  'successful cloud operations should clear only their matching queue items',
);

assert.deepEqual(
  cloudModel.normalizeVerdictStatistics(
    [{ total: 10, acquittal: 6, mistrial: 3, conviction: 1 }],
    firstObjectionCase.id,
  ).percentages,
  { acquittal: 60, mistrial: 30, conviction: 10 },
  'anonymous aggregate rows should become stable player-facing percentages',
);

console.log(
  'Courtroom engine tests passed: released seeded cases remain coherent with touch-only evidence controls and an optional local-first cloud outbox.',
);
