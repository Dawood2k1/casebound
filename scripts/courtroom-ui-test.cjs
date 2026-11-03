/**
 * Module: scripts/courtroom-ui-test.cjs
 *
 * Protects the active UI architecture and accessibility contracts through source-level assertions.
 * Behavioural engine tests remain separate; this suite guards wiring, ownership and renderer boundaries.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (relativePath) =>
  fs.readFileSync(path.join(root, relativePath), 'utf8');

// These source-contract tests complement rendered/manual checks by verifying that
// generic ownership and accessibility wiring cannot drift unnoticed.
const home = read('src/screens/HomeScreen.js');
const caseLibrary = read('src/screens/CaseLibraryScreen.js');
const howToPlay = read('src/screens/HowToPlayScreen.js');
const saveAndSync = read('src/screens/SaveAndSyncScreen.js');
const about = read('src/screens/AboutScreen.js');
const app = read('App.js');
const navigator = read('src/navigation/AppNavigator.js');
const caseScreenModule = read('src/courtroom/CourtroomCaseScreen.js');
const courtroomCaseStyles = read(
  'src/courtroom/courtroomCaseStyles.js',
);
const courtroomCaseSelectors = read(
  'src/courtroom/courtroomCaseSelectors.js',
);
const investigationPhases = read(
  'src/courtroom/CourtroomInvestigationPhases.js',
);
const trialPhases = read(
  'src/courtroom/CourtroomTrialPhases.js',
);
const argumentPhases = read(
  'src/courtroom/CourtroomArgumentPhases.js',
);
const caseScreen = [
  caseScreenModule,
  investigationPhases,
  trialPhases,
  argumentPhases,
  courtroomCaseSelectors,
  courtroomCaseStyles,
].join('\n');
const caseRegistry = read('src/courtroom/cases/caseRegistry.js');
const firstObjection = read('src/courtroom/data/firstObjection.js');
const genericFixture = read('src/courtroom/data/genericFixture.js');
const lastEncore = read('src/courtroom/data/lastEncore.js');
const caseSession = read('src/courtroom/useCaseSession.js');
const alignLayers = read('src/courtroom/puzzles/alignLayers.js');
const inspection = read(
  'src/courtroom/components/CourtroomInspection.js',
);
const reasoningInteraction = read(
  'src/courtroom/components/ReasoningEvidenceInteraction.js',
);
const reasoningEvidence = read(
  'src/courtroom/interactions/reasoningEvidence.js',
);
const reasoningBoardComponent = read(
  'src/courtroom/components/ReasoningEvidenceBoard.js',
);
const reasoningThreadBoard = read(
  'src/courtroom/components/ReasoningThreadBoard.js',
);
const reasoningBoard = read(
  'src/courtroom/interactions/reasoningBoard.js',
);
const reasoningCourtroomComponent = read(
  'src/courtroom/components/ReasoningCourtroomChallenge.js',
);
const breakpointTrial = read(
  'src/courtroom/components/BreakpointTrial.js',
);
const breakpointImpact = read(
  'src/courtroom/components/BreakpointImpact.js',
);
const reasoningCourtroom = read(
  'src/courtroom/interactions/reasoningCourtroom.js',
);
const reasoningReconstructionComponent = read(
  'src/courtroom/components/ReasoningReconstruction.js',
);
const liveReconstruction = read(
  'src/courtroom/components/LiveReconstruction.js',
);
const reasoningReconstruction = read(
  'src/courtroom/interactions/reasoningReconstruction.js',
);
const sfx = read('src/courtroom/components/CourtroomSfx.js');
const feedback = read(
  'src/courtroom/components/CourtroomFeedback.js',
);
const feedbackProfiles = read(
  'src/courtroom/feedback/feedbackProfiles.js',
);
const hapticDirector = read(
  'src/courtroom/feedback/hapticDirector.js',
);
const feedbackFlash = read(
  'src/courtroom/components/FeedbackFlash.js',
);
const courtroomUi = read('src/courtroom/components/CourtroomUI.js');
const cloudProvider = read('src/cloud/CaseboundCloud.js');
const cloudClient = read('src/cloud/supabaseClient.js');
const cloudGateway = read('src/cloud/cloudGateway.js');
const cloudModel = read('src/cloud/cloudModel.js');
const cloudStatus = read('src/cloud/CloudSyncStatusCard.js');
const cloudVerdict = read('src/cloud/CloudVerdictStats.js');
const cloudMigration = read(
  'supabase/migrations/20260809_casebound_cloud.sql',
);
const environmentExample = read('.env.example');
const appJson = JSON.parse(read('app.json'));
const packageJson = JSON.parse(read('package.json'));
const legacyTestimonySource = caseScreen.slice(
  caseScreen.indexOf('function LegacyTestimonyPhase'),
  caseScreen.indexOf('function ReasoningTestimonyPhase'),
);
const reasoningTestimonySource = caseScreen.slice(
  caseScreen.indexOf('function ReasoningTestimonyPhase'),
  caseScreen.indexOf('function TestimonyPhase'),
);

assert.doesNotMatch(
  `${home}\n${caseLibrary}`,
  /DAILY MISSION|Physical-space cases|CaseCard/,
);
assert.doesNotMatch(
  navigator,
  /name="(MissionSetup|PlayCase|Scanner|MotionPuzzle|Evidence|CaseComplete)"/,
);
assert.match(navigator, /name="CourtroomCase"/);
assert.match(navigator, /name="CaseLibrary"/);
assert.match(navigator, /name="HowToPlay"/);
assert.match(navigator, /name="SaveAndSync"/);
assert.match(navigator, /name="About"/);
assert.match(home, /navigation\.navigate\('CaseLibrary'\)/);
assert.match(home, /navigation\.navigate\('HowToPlay'\)/);
assert.match(home, /navigation\.navigate\('SaveAndSync'\)/);
assert.match(home, /navigation\.navigate\('About'\)/);
assert.doesNotMatch(home, /getPlayableCaseRegistrations|playableCases\.map/);
assert.match(caseLibrary, /getPlayableCaseRegistrations/);
assert.match(caseLibrary, /playableCases\.map/);
assert.match(caseLibrary, /caseId: id/);
assert.match(caseLibrary, /openedFromCaseLibrary: true/);
assert.match(caseLibrary, /definition\.difficulty/);
assert.match(caseLibrary, /definition\.durationMinutes/);
assert.match(caseLibrary, /definition\.scenarioPackages/);
assert.doesNotMatch(caseLibrary, /DEFAULT_CASE_ID|courtroomPreview/);
assert.match(howToPlay, /Observe/);
assert.match(howToPlay, /Reconstruct/);
assert.match(saveAndSync, /ACCOUNT-FREE BY DESIGN/);
assert.match(about, /Muhammad Dawood/);

assert.ok(
  caseScreenModule.split('\n').length < 400,
  'the public courtroom screen should remain a small orchestration layer',
);
assert.match(caseScreenModule, /from '.\/CourtroomInvestigationPhases'/);
assert.match(caseScreenModule, /from '.\/CourtroomTrialPhases'/);
assert.match(caseScreenModule, /from '.\/CourtroomArgumentPhases'/);
assert.match(caseScreenModule, /from '.\/courtroomCaseStyles'/);
assert.doesNotMatch(
  caseScreenModule,
  /function (?:BriefingPhase|ScenePhase|PuzzlePhase|StrategyPhase|TestimonyPhase|ArgumentPhase|VerdictPhase)\b/,
  'phase implementations should not return to the public screen module',
);
assert.match(investigationPhases, /export \{ BriefingPhase, PuzzlePhase, ScenePhase \}/);
assert.match(trialPhases, /StrategyPhase,[\s\S]*TestimonyPhase/);
assert.match(argumentPhases, /export \{ ArgumentPhase, VerdictPhase \}/);
assert.doesNotMatch(
  `${investigationPhases}\n${trialPhases}\n${argumentPhases}`,
  /data\/(?:firstObjection|lastEncore)/,
  'shared phase modules must remain independent of released case definitions',
);

assert.match(caseRegistry, /export const DEFAULT_CASE_ID/);
assert.match(caseRegistry, /getCaseRegistration/);
assert.match(caseRegistry, /getPlayableCaseRegistrations/);
assert.match(caseRegistry, /assets: firstObjectionAssets/);
assert.match(caseRegistry, /'portrait-rowan-vale'/);
assert.match(caseRegistry, /'portrait-nia-ellis'/);
assert.match(caseRegistry, /storageKey:\s*'@casebound\/courtroom\/first-objection\/v8'/);
assert.match(caseRegistry, /storageKey:\s*'@casebound\/courtroom\/last-encore\/v8'/);
assert.doesNotMatch(
  caseRegistry,
  /genericFixtureCase|fixture-scene|generic-contract-fixture/,
  'the developer fixture must not be imported or registered in production',
);
assert.doesNotMatch(
  `${home}\n${caseLibrary}`,
  /generic-contract-fixture|Generic Contract Fixture/,
);
assert.match(caseRegistry, /import \{ lastEncoreCase \}/);
assert.match(caseRegistry, /definition:\s*lastEncoreCase/);
assert.match(
  caseRegistry,
  /definition:\s*lastEncoreCase,[\s\S]{0,180}?playable:\s*true/,
  'C2.6 should release The Last Encore through the generic case library',
);
for (const provisionalAssetId of [
  'encore-scene-stage',
  'encore-scene-booth',
  'encore-layer-prompt-book',
  'encore-layer-cue-strip',
  'encore-layer-rehearsal-photo',
  'encore-layer-current-stage',
  'encore-layer-manifest',
  'encore-layer-weight-rail',
  'encore-portrait-ruth',
  'encore-portrait-mara',
  'encore-portrait-leo',
  'encore-portrait-adrian',
]) {
  assert.match(caseRegistry, new RegExp(`'${provisionalAssetId}'`));
}
for (const finalAssetPath of [
  'last-encore/main-stage.jpg',
  'last-encore/control-booth.jpg',
  'last-encore/prompt-book.jpg',
  'last-encore/recovered-cue-strip.jpg',
  'last-encore/rehearsal-mark.jpg',
  'last-encore/current-stage-mark.jpg',
  'last-encore/current-weight-rail.jpg',
  'last-encore/signed-weight-manifest.jpg',
  'last-encore/ruth-calder.jpg',
  'last-encore/mara-venn.jpg',
  'last-encore/leo-ash.jpg',
  'last-encore/adrian-cross.jpg',
]) {
  assert.match(
    caseRegistry,
    new RegExp(finalAssetPath.replace('.', '\\.')),
    `${finalAssetPath} should replace the C2.5 placeholder mapping`,
  );
}
assert.doesNotMatch(
  caseRegistry.match(
    /const lastEncoreAssets[\s\S]*?\n\}\);/,
  )?.[0] ?? '',
  /archive-scene|rowan-vale|nia-ellis/,
  'The released Case 2 asset map must not reuse Case 1 artwork',
);
assert.doesNotMatch(`${home}\n${caseLibrary}`, /last-encore|The Last Encore/);
assert.match(caseSession, /export function useCaseSession/);
assert.match(caseSession, /caseDefinition/);
assert.match(caseSession, /AsyncStorage\.getItem\(storageKey\)/);
assert.match(caseSession, /AsyncStorage\.setItem\(storageKey/);
assert.doesNotMatch(caseSession, /firstObjectionCase/);
assert.doesNotMatch(caseScreen, /useCourtroomSession/);
assert.match(caseScreen, /getCaseRegistration\(requestedCaseId\)/);
assert.match(caseScreen, /useCaseSession\(\{/);
assert.doesNotMatch(caseScreen, /firstObjectionCase|data\/firstObjection/);
assert.match(caseScreen, /function returnToCaseLibrary\b/);
assert.match(caseScreen, /route\.params\?\.openedFromCaseLibrary/);
assert.match(caseScreen, /navigation\.goBack\(\)/);
assert.match(caseScreen, /navigation\.replace\('CaseLibrary'\)/);
assert.doesNotMatch(caseScreen, /navigation\.popToTop\(\)/);
assert.match(caseScreen, /function CasePhaseRenderer\b/);
assert.match(caseScreen, /<CasePhaseRenderer\b/);
assert.match(caseScreen, /function getTestimonyPresentation\b/);
assert.match(caseScreen, /scenarioPresentation\.testimonyRounds\?\.find/);
assert.match(
  caseScreen,
  /<TestimonyPhase\s+caseDefinition=\{caseDefinition\}\s+key=\{node\.id\}/,
  'each witness round should reset testimony-local interaction state',
);
assert.match(caseScreen, /getInvestigationPresentation/);
assert.match(
  caseScreen,
  /function ScenePhase\(\{[\s\S]{0,120}?caseAssets[\s\S]{0,120}?caseDefinition/,
);
assert.match(caseScreen, /<ScenePhase\s+caseDefinition=\{caseDefinition\}/);
assert.match(
  caseScreen,
  /<ScenePhase\s+caseDefinition=\{caseDefinition\}\s+key=\{node\.id\}/,
  'each location should reset scene-local inspection state',
);
assert.match(caseScreen, /caseAssets=\{caseAssets\}/);
assert.match(caseScreen, /source=\{caseAssets\[node\.backgroundAssetId\]\}/);
assert.match(
  caseScreen,
  /sceneFrame:\s*\{[\s\S]*?aspectRatio:\s*4\s*\/\s*5/,
  'investigation artwork must stay phone-first instead of using a very tall fixed scene frame',
);
assert.match(
  caseScreen,
  /sceneStatusCopy:\s*\{[\s\S]*?flex:\s*1[\s\S]*?minWidth:\s*0/,
  'scene status copy must shrink/wrap beside the ready badge on phone widths',
);
assert.match(caseScreen, /eyebrow=\{scenePresentation\.eyebrow\}/);
assert.match(caseScreen, /title=\{scenePresentation\.title\}/);
assert.match(
  caseScreen,
  /title=\{scenePresentation\.instructionTitle\}/,
);
assert.match(caseScreen, /scenePresentation\.instructionText/);
assert.match(
  caseScreen,
  /accessibilityLabel=\{scenePresentation\.sceneAccessibilityLabel\}/,
);
assert.doesNotMatch(caseScreen, /archiveArt|assets\/courtroom\/archive-scene/);
assert.match(caseScreen, /inspectionByObjectId\.get\(object\.id\)\.hotspot/);
assert.match(caseScreen, /inspection=\{selectedInspection\}/);
assert.match(caseScreen, /inspection\.revealAfterEvidenceId/);
assert.doesNotMatch(caseScreen, /const hotspotLayoutById/);
assert.match(caseScreen, /const puzzleRendererByKind/);
assert.match(caseScreen, /scrubTimeline: Object\.freeze/);
assert.match(caseScreen, /rotateMatch: Object\.freeze/);
assert.match(caseScreen, /alignLayers: Object\.freeze/);
assert.match(caseScreen, /function AlignmentPuzzleRenderer\b/);
assert.match(caseScreen, /\{ translateX: state\.x \}/);
assert.match(
  caseScreen,
  /stepLayerPosition\([\s\S]{0,80}?presentation,[\s\S]{0,80}?currentState,[\s\S]{0,80}?direction/,
);
assert.match(caseScreen, /typeof nextState === 'function'/);
assert.match(caseScreen, /accessibilityState=\{\{ disabled \}\}/);
assert.match(caseScreen, /source=\{caseAssets\[presentation\.baseAssetId\]\}/);
assert.match(caseScreen, /source=\{caseAssets\[presentation\.overlayAssetId\]\}/);
assert.doesNotMatch(
  investigationPhases,
  /PanResponder|dragResponder|onPanResponder/,
  'scrollable evidence puzzles must use step controls rather than drag gestures',
);
assert.match(
  caseScreen,
  /<PuzzlePhase\s+caseDefinition=\{caseDefinition\}\s+key=\{node\.id\}\s+caseAssets=\{caseAssets\}/,
  'each consecutive puzzle should reset puzzle-local state',
);
assert.doesNotMatch(
  caseScreen,
  /override-coverup|moved-mark|counterweight-fraud|Ruth Calder|Mara Venn|Leo Ash|Adrian Cross/,
  'the shared renderer must not know any Last Encore scenario or character',
);
for (const exportedHelper of [
  'clampLayerPosition',
  'createInitialLayerPosition',
  'isLayerAlignmentSolved',
  'moveLayerBy',
  'stepLayerPosition',
]) {
  assert.match(
    alignLayers,
    new RegExp(`export function ${exportedHelper}\\b`),
    `${exportedHelper} should remain pure and independently testable`,
  );
}
assert.match(caseScreen, /const reconstructionRendererByKind/);
assert.match(caseScreen, /archiveSequence: ArchiveSequenceRenderer/);
assert.match(caseScreen, /theatreSequence: ArchiveSequenceRenderer/);
assert.match(caseScreen, /scenarioPackage\.stages/);
assert.match(caseScreen, /function ReasoningArgumentPhase\b/);
assert.match(caseScreen, /function LegacyArgumentPhase\b/);
assert.match(caseScreen, /function ArgumentPhase\(props\)/);
assert.match(
  caseScreen,
  /getReasoningReconstructionPresentation\([\s\S]{0,180}?<ReasoningArgumentPhase \{\.\.\.props\} \/>/,
  'reasoning-enabled cases should use the generic reconstruction branch',
);
assert.match(
  caseScreen,
  /return <LegacyArgumentPhase \{\.\.\.props\} \/>/,
  'cases without reasoning reconstruction should retain the legacy branch',
);
assert.match(caseScreen, /function getReconstructionStageTotal\b/);
assert.match(caseScreen, /function getCompletedReconstructionStepCount\b/);
assert.match(caseScreen, /\{storyStepTotal\}/);
assert.doesNotMatch(
  caseScreen,
  /completedArgumentLinkIds\.length\} \/ 3/,
  'the verdict should use the active reconstruction stage count',
);
assert.doesNotMatch(
  caseScreen,
  /guard-coverup|clerk-coverup|\bisGuard\b/,
);
assert.doesNotMatch(
  caseScreen,
  /generic-contract-fixture|fixture-clock-swap|fixture-clock-claim|Mira Stone/,
  'the shared player must not gain fixture-specific knowledge',
);

assert.match(caseScreen, /<CourtroomInspection/);
assert.match(firstObjection, /puzzlePresentation:/);
assert.match(firstObjection, /reconstructionPresentation:/);
assert.match(firstObjection, /Final courtroom reconstruction/);
assert.match(firstObjection, /Find the frozen picture/);
assert.match(firstObjection, /Match the torn edges/);
assert.doesNotMatch(firstObjection, /Rebuild the broken seal/);
assert.match(firstObjection, /BADGE ≠ AMARA/);
assert.match(firstObjection, /briefingPresentation:/);
assert.match(firstObjection, /Continue conversation/);
for (const preservedSceneCopy of [
  'Archive investigation',
  'Walk the scene',
  'Build your own case',
  'Court archive containing several objects to inspect',
]) {
  assert.match(firstObjection, new RegExp(preservedSceneCopy));
  assert.doesNotMatch(caseScreen, new RegExp(preservedSceneCopy));
}
assert.doesNotMatch(
  caseScreen,
  /Find the frozen picture|Match the torn edges|BADGE ≠ AMARA|21:17:42|AMARA|Rowan|Nia/,
);
assert.match(caseScreen, /CourtroomSfxProvider/);
assert.doesNotMatch(caseScreen, /CourtroomVoice|transcript|briefingAudio/);
assert.doesNotMatch(
  caseScreen,
  /\bLegacy(?:Scene|Puzzle|Strategy)Phase\b/,
);

assert.match(
  reasoningReconstructionComponent,
  /const reasoningReconstructionRendererById/,
);
assert.match(
  reasoningReconstructionComponent,
  /buildTimeline: BuildTimelineReconstruction/,
);
assert.match(
  reasoningReconstructionComponent,
  /liveSimulation: LiveReconstruction/,
);
assert.match(liveReconstruction, /function SimulationStation\b/);
assert.match(liveReconstruction, /function TheoryToken\b/);
assert.match(liveReconstruction, /function ProofToken\b/);
assert.match(liveReconstruction, /RUN_STEP_MS/);
assert.doesNotMatch(
  liveReconstruction,
  /ScrollView|PanResponder|Draggable|onDrag|onDrop/,
  'live reconstruction must remain tap-only and phone-scroll safe',
);
assert.doesNotMatch(
  liveReconstruction,
  /Amara|Rowan|Nia|Devon|Ruth|Mara|Leo|Adrian|guard-coverup|encore-/,
  'the generic live renderer must not contain released story knowledge',
);
assert.doesNotMatch(reasoningReconstructionComponent, /dragTimeline:/);
assert.doesNotMatch(reasoningReconstructionComponent, /DraggableCard|findDropTarget|PanResponder/);
assert.match(
  reasoningReconstructionComponent,
  /function TimelineSlot\b/,
);
assert.match(
  reasoningReconstructionComponent,
  /function ProofTarget\b/,
);
assert.match(
  reasoningReconstructionComponent,
  /`Place selected event in \$\{slot\.label\}`/,
);
assert.match(
  reasoningReconstructionComponent,
  /Attach.*kindLabel\.toLowerCase\(\)/s,
);
for (const exportedHelper of [
  'getReasoningReconstruction',
  'getReasoningReconstructionPresentation',
  'getActiveReconstructionEventCards',
  'getActiveReconstructionEvidenceLinks',
  'getOrderedReconstructionEventCards',
  'getReasoningReconstructionItems',
  'getCorrectReconstructionEventCardIds',
  'getSatisfiedReconstructionEvidenceLinkIds',
  'getReasoningReconstructionSummary',
  'getReasoningReconstructionOutcomeRule',
]) {
  assert.match(
    reasoningReconstruction,
    new RegExp(`export function ${exportedHelper}\\b`),
    `${exportedHelper} should remain pure and independently testable`,
  );
}
for (const forbiddenStoryTerm of [
  'Amara',
  'Rowan',
  'Nia',
  'guard-coverup',
  'clerk-coverup',
  'fixture-clock-swap',
  'Last Encore',
  'Devon',
  'Mara',
  'Leo',
  'Adrian',
  'encore-',
]) {
  assert.doesNotMatch(
    reasoningReconstructionComponent,
    new RegExp(forbiddenStoryTerm),
    'the shared reconstruction component must not contain story data',
  );
  assert.doesNotMatch(
    reasoningReconstruction,
    new RegExp(forbiddenStoryTerm),
    'the shared reconstruction helpers must not contain story data',
  );
}

for (const phaseName of [
  'BriefingPhase',
  'ScenePhase',
  'PuzzlePhase',
  'StrategyPhase',
  'VerdictPhase',
]) {
  assert.match(caseScreen, new RegExp(`function ${phaseName}\\b`));
  assert.match(caseScreen, new RegExp(`<${phaseName}\\b`));
  assert.match(
    caseScreen,
    new RegExp(
      `function ${phaseName}\\(\\{[\\s\\S]{0,120}?caseDefinition`,
    ),
  );
  assert.match(
    caseScreen,
    new RegExp(
      `<${phaseName}\\s+caseDefinition=\\{caseDefinition\\}`,
    ),
  );
}
assert.match(caseScreen, /function ArgumentPhase\(props\)/);
assert.match(
  caseScreen,
  /<ArgumentPhase\s+caseDefinition=\{caseDefinition\}/,
);
assert.match(caseScreen, /function TestimonyPhase\(props\)/);
assert.match(
  caseScreen,
  /<TestimonyPhase\s+caseDefinition=\{caseDefinition\}/,
);

assert.match(firstObjection, /investigationPresentation:/);
for (const presentationField of [
  'briefingPresentation',
  'investigationPresentation',
  'puzzlePresentation',
  'scenarioPresentation',
  'reconstructionPresentation',
]) {
  assert.match(
    genericFixture,
    new RegExp(`${presentationField}:`),
    `the fixture should supply ${presentationField}`,
  );
  assert.match(
    lastEncore,
    new RegExp(`${presentationField}:`),
    `The Last Encore should supply ${presentationField}`,
  );
}
for (const scenarioId of [
  'override-coverup',
  'moved-mark',
  'counterweight-fraud',
]) {
  assert.equal(
    (lastEncore.match(new RegExp(`id:\\s*'${scenarioId}'`, 'g')) ?? [])
      .length,
    1,
    `C2.5 should define exactly one ${scenarioId} package`,
  );
  assert.match(
    lastEncore,
    new RegExp(`scenarioPackageId: '${scenarioId}'`),
    `${scenarioId} should supply scenario presentation data`,
  );
}
assert.equal(
  (lastEncore.match(/type:\s*'visualScene'/g) ?? []).length,
  2,
);
assert.equal(
  (lastEncore.match(/type:\s*'testimony'/g) ?? []).length,
  4,
  'Ruth plus three isolated culprit-witness nodes should be defined',
);
assert.equal(
  (lastEncore.match(/puzzleKind:\s*'alignLayers'/g) ?? []).length,
  3,
  'all three truths should reuse the layer-alignment renderer',
);
assert.match(lastEncore, /rendererKind:\s*'theatreSequence'/);
for (const witnessName of ['Ruth Calder', 'Mara Venn', 'Leo Ash', 'Adrian Cross']) {
  assert.match(lastEncore, new RegExp(witnessName));
}
assert.match(genericFixture, /puzzleKind:\s*'rotateMatch'/);
assert.equal(
  (genericFixture.match(/puzzleKind:\s*'alignLayers'/g) ?? []).length,
  3,
  'the hidden fixture should configure the generic layer renderer three ways',
);
for (const layerAssetId of [
  'fixture-layer-base',
  'fixture-layer-form',
  'fixture-layer-clock',
  'fixture-layer-route',
]) {
  assert.match(genericFixture, new RegExp(`'${layerAssetId}'`));
}
assert.match(genericFixture, /rendererKind:\s*'archiveSequence'/);
assert.match(genericFixture, /testimonyRounds:\s*\[/);
assert.equal(
  (genericFixture.match(/type:\s*'testimony'/g) ?? []).length,
  2,
  'the hidden fixture should prove two consecutive testimony nodes',
);
assert.equal(
  (genericFixture.match(/type:\s*'visualScene'/g) ?? []).length,
  2,
  'the hidden fixture should contain two visual-scene nodes',
);
for (const sceneId of ['fixture-scene', 'fixture-review-scene']) {
  assert.match(
    genericFixture,
    new RegExp(`sceneNodeId: '${sceneId}'`),
    `${sceneId} should supply its own scene presentation`,
  );
}
for (const assetId of ['fixture-scene-records', 'fixture-scene-review']) {
  assert.match(
    genericFixture,
    new RegExp(`backgroundAssetId: '${assetId}'`),
    `${assetId} should be selected by scene data`,
  );
}
for (const nodeType of [
  'narrative',
  'visualScene',
  'evidencePuzzle',
  'resourceDecision',
  'testimony',
  'argument',
  'verdict',
]) {
  assert.match(genericFixture, new RegExp(`type: '${nodeType}'`));
  assert.match(caseScreen, new RegExp(`case '${nodeType}':`));
}
for (const objectId of [
  'access-terminal',
  'incident-report',
  'relay-indicator',
  'badge-fragment',
  'seal-photo',
  'seal-fibre',
]) {
  assert.match(firstObjection, new RegExp(`sceneObjectId: '${objectId}'`));
}

assert.doesNotMatch(
  inspection,
  /inspectionByObjectId|sceneObjectId|evidenceId|revealAfterEvidenceId/,
);
assert.doesNotMatch(inspection, /AQ-41|ARCHIVE ACCESS HISTORY|Amara/);
assert.match(inspection, /inspection,/);
assert.match(inspection, /definition=\{inspection\.artifact\}/);
assert.match(inspection, /Analyse what this means/);
assert.match(inspection, /Add this clue to the case/);
assert.match(inspection, /reasoningEvidence \?/);
assert.match(inspection, /<ReasoningEvidenceInteraction/);
assert.match(inspection, /source=\{sceneImage\}/);
assert.doesNotMatch(inspection, /archive-scene\.jpg|const archiveArt/);
assert.match(caseScreen, /sceneImage=\{caseAssets\[node\.backgroundAssetId\]\}/);
assert.match(caseScreen, /getReasoningEvidenceItem/);
assert.match(caseScreen, /completeReasoningEvidenceInteraction/);
assert.match(caseScreen, /Observation created/);
assert.match(caseScreen, /Find the essentials/);
assert.match(caseScreen, /Optional details can still strengthen the final verdict/);
assert.match(reasoningInteraction, /const evidenceInteractionRendererById/);
for (const rendererId of [
  'documentTarget',
  'linkFacts',
  'scrubTimeline',
  'rotateMatch',
]) {
  assert.match(reasoningInteraction, new RegExp(`${rendererId}:`));
  assert.match(firstObjection, new RegExp(`interactionRendererId: '${rendererId}'`));
}
assert.match(reasoningInteraction, /highlightPhrase: HighlightPhraseInteraction/);
assert.match(reasoningInteraction, /documentTarget: DocumentTargetInteraction/);
assert.doesNotMatch(reasoningInteraction, /selectFacts|SelectFactsInteraction/);
assert.match(reasoningInteraction, /linkFacts: LinkFactsInteraction/);
assert.match(reasoningInteraction, /scrubTimeline: ScrubTimelineInteraction/);
assert.match(reasoningInteraction, /TAP TWO RAW FIELDS/);
assert.match(reasoningInteraction, /This step is tap-only/);
assert.match(reasoningInteraction, /USE THE CONTROLS TO ROTATE/);
assert.match(reasoningEvidence, /export function isCorrectFactSelection/);
assert.match(lastEncore, /interactionRendererId,?\s*$/m);
assert.match(lastEncore, /'linkFacts'/);
assert.match(lastEncore, /'documentTarget'/);
assert.doesNotMatch(lastEncore, /'selectFacts'|'highlightPhrase'|'interpretRecord'/);
assert.match(reasoningInteraction, /accessibilityLiveRegion="polite"/);
assert.match(reasoningInteraction, /accessibilityState=\{\{ selected:/);
assert.match(reasoningEvidence, /export function getReasoningEvidenceItem/);
assert.match(reasoningEvidence, /export function isCorrectInterpretation/);
assert.match(reasoningEvidence, /export function isCorrectHighlight/);
assert.match(reasoningEvidence, /export function stepReasoningRotation/);
assert.match(caseScreen, /getReasoningBoardPresentation/);
assert.match(caseScreen, /connectReasoningItems/);
assert.match(caseScreen, /<ReasoningEvidenceBoard/);
assert.match(caseScreen, /function ReasoningStrategy\b/);
assert.match(caseScreen, /function PackedCaseStrategy\b/);
assert.match(reasoningBoardComponent, /const reasoningBoardRendererById/);
assert.match(reasoningBoardComponent, /connectItems: ReasoningThreadBoard/);
assert.match(
  reasoningBoardComponent,
  /spatialConnections: ReasoningThreadBoard/,
);
assert.match(
  reasoningThreadBoard,
  /FORGED CONCLUSION/,
  'created conclusions should clearly identify themselves as selectable inputs for the next connection',
);
assert.match(reasoningThreadBoard, /MAGNETIC THREAD/);
assert.match(reasoningThreadBoard, /TEST THIS LINK/);
assert.match(reasoningThreadBoard, /TAP · SNAP · TEST/);
assert.match(reasoningThreadBoard, /READY TO DEPLOY IN COURT/);
assert.match(reasoningThreadBoard, /accessibilityState=\{\{ selected \}\}/);
assert.match(reasoningThreadBoard, /accessibilityLiveRegion=/);
assert.match(reasoningThreadBoard, /useWindowDimensions/);
assert.doesNotMatch(
  reasoningThreadBoard,
  /PanResponder|DraggableCard|onDropItem/,
  'the magnetic thread board must remain tap-only on phone',
);
assert.match(reasoningBoard, /export function getReasoningBoardItems/);
assert.match(reasoningBoard, /export function isReasoningBoardComplete/);
assert.match(reasoningBoard, /export function getReasoningCourtEntryRule/);
assert.match(caseScreen, /getReasoningCourtroomPresentation/);
assert.match(caseScreen, /challengeReasoningClaim/);
assert.match(caseScreen, /pressReasoningClaim/);
assert.match(caseScreen, /<ReasoningCourtroomChallenge/);
assert.match(caseScreen, /function ReasoningTestimonyPhase\b/);
assert.match(caseScreen, /function LegacyTestimonyPhase\b/);
assert.doesNotMatch(
  legacyTestimonySource,
  /pressureProfile|pressureMotion|witnessPressureState/,
  'the optional pressure state must not alter the non-reasoning legacy testimony component',
);
assert.match(
  reasoningTestimonySource,
  /const pressureProfile = getReasoningCourtroomPressureProfile/,
  'the reasoning testimony component must own the pressure profile it renders',
);
assert.match(
  reasoningTestimonySource,
  /const pressureMotion = useRef\(new Animated\.Value\(0\)\)\.current/,
  'the reasoning testimony component must own its animation state',
);
assert.match(
  caseScreen,
  /if \(courtroomPresentation\)[\s\S]{0,180}?<ReasoningTestimonyPhase/,
  'reasoning-enabled testimony should use the generic argument builder',
);
assert.match(
  caseScreen,
  /return <LegacyTestimonyPhase \{\.\.\.props\} \/>/,
  'cases without the optional courtroom contract should retain the released testimony player',
);
assert.match(
  reasoningCourtroomComponent,
  /const reasoningCourtroomRendererById/,
);
assert.match(
  reasoningCourtroomComponent,
  /buildArgument: BuildArgumentCourtroom/,
);
assert.match(
  reasoningCourtroomComponent,
  /breakpointTrial: BreakpointTrial/,
);
assert.doesNotMatch(
  reasoningCourtroomComponent,
  /targetPhrase|TargetPhraseCourtroom|StatementAutopsy/,
  'obsolete phrase-autopsy presentation must stay outside the release candidate',
);
assert.match(breakpointTrial, /COURT EXHIBIT/);
assert.match(breakpointTrial, /TAP THE MISMATCH/);
assert.match(breakpointTrial, /CONTRADICTION LOCKED/);
assert.match(breakpointTrial, /YOUR CASE RESPONDS/);
assert.match(breakpointTrial, />OBJECT</);
assert.match(breakpointTrial, /accessibilityHint=/);
assert.match(breakpointTrial, /useWindowDimensions/);
assert.doesNotMatch(
  breakpointTrial,
  /PanResponder|DraggableCard|onDropItem|ScrollView/,
  'the courtroom strike must contain no dragging or nested scrolling',
);
assert.match(breakpointImpact, /OBJECTION/);
assert.match(breakpointImpact, /YOUR PROOF SURVIVED/);
assert.match(breakpointImpact, /JUDGE'S CONFIDENCE/);
assert.match(caseScreen, /const breakpointCourtroom =/);
assert.match(caseScreen, /<BreakpointImpact/);
assert.match(caseScreen, /inferReasoningRelationship/);
assert.doesNotMatch(caseScreen, /PhraseTargetText|const directCourtroom =/);
assert.match(
  reasoningThreadBoard,
  /accessibilityState=\{\{ selected \}\}/,
);
assert.match(
  reasoningCourtroom,
  /export function getReasoningClaimForStatement/,
);
assert.match(
  reasoningCourtroom,
  /export function getReasoningCourtroomItems/,
);
assert.match(
  reasoningCourtroom,
  /export function getReasoningCourtroomPressureProfile/,
);
assert.match(
  reasoningCourtroom,
  /export function getReasoningWitnessPressureState/,
);
assert.match(caseScreen, /Animated\.sequence/);
assert.match(caseScreen, /witnessPressureBadge/);
assert.match(caseScreen, /witnessReactionCard/);
assert.match(caseScreen, /pressureRevealCard/);
assert.match(caseScreen, /WITNESS PRESSURE/);
assert.match(caseScreen, /LIVE COURTROOM READ/);
assert.match(caseScreen, /accessibilityLiveRegion="polite"/);
assert.match(caseScreen, /play\(result\.alreadyPressed \? 'tick' : 'reveal'\)/);
assert.doesNotMatch(
  reasoningCourtroomComponent,
  /Amara|Rowan|Nia|AQ-41|guard-coverup|clerk-coverup/,
  'the generic courtroom renderer must not contain Case 1 answers',
);
assert.doesNotMatch(
  `${breakpointTrial}\n${breakpointImpact}`,
  /Amara|Rowan|Nia|AQ-41|guard-coverup|clerk-coverup|Devon|Ruth|Mara|Leo|Adrian|encore-/,
  'the generic breakpoint components must not contain released story knowledge',
);
assert.doesNotMatch(
  reasoningCourtroom,
  /encore-|Devon|Ruth|Mara|Leo|Adrian|Calder|Amara|Rowan|Nia/,
  'generic pressure helpers must not contain any released case story knowledge',
);
assert.match(firstObjection, /reasoning:\s*\{/);
assert.match(firstObjection, /rendererId: 'spatialConnections'/);
assert.match(firstObjection, /nodeIds: \['investigation-focus'\]/);
assert.match(firstObjection, /rendererId: 'breakpointTrial'/);
assert.match(firstObjection, /breakpoint:\s*\{/);
assert.match(firstObjection, /nodeIds: \['testimony'\]/);
assert.match(firstObjection, /rendererId: 'liveSimulation'/);
assert.match(firstObjection, /nodeIds: \['argument-board'\]/);
assert.match(firstObjection, /Build the archive break-in/);
assert.match(firstObjection, /Run the proven theory/);
assert.match(firstObjection, /id: 'guard-reasoning-round'/);
assert.match(firstObjection, /id: 'clerk-reasoning-round'/);
assert.match(lastEncore, /reasoning:\s*\{/);
assert.match(
  lastEncore,
  /activeModules:\s*\['evidence', 'board', 'courtroom', 'reconstruction'\]/,
);
assert.match(lastEncore, /rendererId:\s*'spatialConnections'/);
assert.match(lastEncore, /requiredSourceLocationCount:\s*2/);
assert.match(lastEncore, /connectionSize:\s*3/);
assert.match(lastEncore, /nodeIds:\s*\['encore-strategy'\]/);
assert.match(lastEncore, /Build two three-part proof chains/);
assert.match(lastEncore, /Take your theory into court/);
assert.match(lastEncore, /rendererId:\s*'breakpointTrial'/);
assert.match(lastEncore, /breakpoint:\s*\{/);
assert.doesNotMatch(lastEncore, /targetPhraseByState:\s*\{/);
for (const testimonyNodeId of [
  'encore-ruth-testimony',
  'encore-mara-testimony',
  'encore-leo-testimony',
  'encore-adrian-testimony',
]) {
  assert.match(lastEncore, new RegExp(`'${testimonyNodeId}'`));
}
assert.match(lastEncore, /id:\s*'encore-override-ruth-reasoning-round'/);
assert.match(lastEncore, /id:\s*'encore-mark-ruth-reasoning-round'/);
assert.match(lastEncore, /id:\s*'encore-weight-ruth-reasoning-round'/);
assert.match(lastEncore, /id:\s*'encore-mara-reasoning-round'/);
assert.match(lastEncore, /id:\s*'encore-leo-reasoning-round'/);
assert.match(lastEncore, /id:\s*'encore-adrian-reasoning-round'/);
assert.match(lastEncore, /pressureProfiles:\s*\[/);
for (const pressureProfileId of [
  'encore-ruth-pressure',
  'encore-mara-pressure',
  'encore-leo-pressure',
  'encore-adrian-pressure',
]) {
  assert.match(lastEncore, new RegExp(`id: '${pressureProfileId}'`));
}
for (const pressureStateLabel of [
  'COMPOSED',
  'RECHECKING',
  'CONTROLLED',
  'DEFENSIVE',
  'PERFORMING',
  'RATTLED',
  'AUTHORITATIVE',
  'HOSTILE',
  'CORNERED',
]) {
  assert.match(lastEncore, new RegExp(`label: '${pressureStateLabel}'`));
}
assert.match(lastEncore, /She chose the show over the warning/);
assert.match(lastEncore, /He wanted Celeste out of the role/);
assert.match(lastEncore, /A shutdown was worth more than the show/);
assert.match(lastEncore, /INDEPENDENT WITNESS SHIFT/);
assert.match(lastEncore, /MOTIVE EXPOSED/);
assert.match(lastEncore, /rendererId:\s*'liveSimulation'/);
assert.match(lastEncore, /id:\s*'last-encore-reconstruction'/);
assert.match(lastEncore, /Rebuild the fatal encore/);
assert.match(lastEncore, /Run the proven encore/);
assert.match(lastEncore, /WHEN · Establish the safe starting state/);
assert.match(lastEncore, /WHAT · Identify the later intervention/);
assert.match(lastEncore, /HOW · Explain the dangerous mechanism/);
assert.match(lastEncore, /WHO · Connect the culprit to control/);
assert.match(lastEncore, /FRAME · Answer the evidence against Devon/);
assert.match(lastEncore, /id:\s*'reasoning-encore-override-master'/);
assert.match(lastEncore, /id:\s*'reasoning-encore-mark-master'/);
assert.match(lastEncore, /id:\s*'reasoning-encore-weight-master'/);
assert.match(lastEncore, /Master Advocate · Full exposure/);
for (const reconstructionProgressField of [
  'reasoningReconstructionPlacementBySlotId',
  'reasoningReconstructionEvidenceItemIdsByEventCardId',
  'reasoningReconstructionSequenceComplete',
  'completedReasoningReconstructionEventCardIds',
  'completedReasoningReconstructionEvidenceLinkIds',
  'submittedReasoningReconstructionId',
]) {
  assert.match(
    caseSession,
    new RegExp(reconstructionProgressField),
    `${reconstructionProgressField} should be normalized for restored reasoning saves`,
  );
}
assert.match(firstObjection, /completionEffects:\s*\[/);
assert.match(reasoningThreadBoard, /factGrid/);
assert.doesNotMatch(reasoningThreadBoard, /<ScrollView\s+horizontal/);
assert.match(reasoningReconstructionComponent, /LINK COMPLETE/);
assert.match(reasoningReconstructionComponent, /NEEDS \$\{requiredCount\}/);
assert.match(
  reasoningReconstructionComponent,
  /One finding alone leaves this claim incomplete/,
  'multi-proof reconstruction must explain that every required finding is necessary',
);
assert.match(
  caseScreen,
  /accessibilityHint=\{object\.accessibilityDescription\}[\s\S]{0,80}?hitSlop=\{8\}/,
  'scene inspection targets should retain a generous narrow-phone touch margin',
);
assert.doesNotMatch(
  reasoningInteraction,
  /access-log|incident-report|seal-fibre|Amara|Rowan|Nia/,
  'the generic interaction renderer must not contain Case 1 data',
);
assert.doesNotMatch(
  reasoningBoardComponent,
  /access-log|incident-report|seal-fibre|AQ-41|Amara|Rowan|Nia/,
  'the generic evidence board must not contain Case 1 data',
);
assert.doesNotMatch(
  reasoningBoard,
  /access-log|incident-report|seal-fibre|AQ-41|Amara|Rowan|Nia/,
  'the generic evidence-board helpers must not contain Case 1 data',
);
assert.doesNotMatch(
  reasoningBoardComponent,
  /encore-|Devon|Ruth|Mara|Leo|Adrian|Calder/,
  'the generic evidence board must not contain Case 2 answers or characters',
);
assert.doesNotMatch(
  reasoningBoard,
  /encore-|Devon|Ruth|Mara|Leo|Adrian|Calder/,
  'the generic evidence-board helpers must not contain Case 2 data',
);
assert.match(sfx, /interruptionMode: 'mixWithOthers'/);
assert.match(sfx, /@casebound\/settings\/sfx\/v1/);
assert.match(courtroomUi, /accessibilityRole="switch"/);
assert.match(feedback, /export function CourtroomFeedbackProvider/);
assert.match(feedback, /export function MotionReveal/);
assert.match(feedback, /export function FeedbackToggle/);
assert.match(feedback, /@casebound\/settings\/feedback\/v1/);
assert.match(feedback, /AccessibilityInfo\.isReduceMotionEnabled/);
assert.match(feedback, /reduceMotionChanged/);
assert.match(feedbackProfiles, /OBJECTION SUSTAINED/);
assert.match(feedbackProfiles, /CAUSAL CHAIN LOCKED/);
assert.match(feedbackProfiles, /JUDGMENT DELIVERED/);
assert.match(hapticDirector, /Platform\.OS === 'web'/);
assert.match(hapticDirector, /Haptics\.impactAsync/);
assert.match(hapticDirector, /Haptics\.notificationAsync/);
assert.match(hapticDirector, /Haptics\.selectionAsync/);
assert.match(feedbackFlash, /pointerEvents: 'none'/);
assert.match(
  feedbackFlash,
  /layer:\s*\{[\s\S]*?overflow:\s*'hidden'/,
  'scaled milestone frames must not widen the page on phone-sized web views',
);
assert.match(feedbackFlash, /cue\.detail/);
assert.doesNotMatch(
  caseScreen,
  /Haptics\.(impactAsync|notificationAsync|selectionAsync)/,
  'native haptic calls must stay inside the reusable feedback boundary',
);
assert.match(
  caseScreen,
  /<CourtroomFeedbackProvider>[\s\S]{0,120}?<CourtroomSfxProvider>/,
);
for (const feedbackEvent of [
  'evidenceSolved',
  'connectionBuilt',
  'objectionSustained',
  'chainLocked',
  'theoryFiled',
  'verdictSuccess',
  'verdictFailure',
]) {
  assert.match(
    caseScreen,
    new RegExp(`['"]${feedbackEvent}['"]`),
    `${feedbackEvent} should participate in the shared feedback choreography`,
  );
}
assert.match(courtroomUi, /<FeedbackToggle compact \/>/);
assert.match(courtroomUi, /<MotionReveal/);
assert.match(courtroomUi, /Animated\.timing\(progressMotion/);
assert.match(courtroomUi, /Animated\.spring\(animatedValue/);
assert.match(
  courtroomUi,
  /meterLabel:\s*\{[\s\S]*?flexShrink:\s*1[\s\S]*?minWidth:\s*0/,
  'meter labels must shrink on phone widths instead of pushing percentage text outside the card',
);
assert.match(
  courtroomUi,
  /meterValue:\s*\{[\s\S]*?flexShrink:\s*0[\s\S]*?textAlign:\s*'right'/,
  'meter percentages must remain inside the card on narrow screens',
);
assert.equal(
  (trialPhases.match(/showValue=\{false\}/g) ?? []).length,
  2,
  'the large judge score must not be repeated as an overflowing meter percentage',
);
assert.match(
  courtroomUi,
  /safeArea:\s*\{[\s\S]*?overflow:\s*'hidden'/,
  'courtroom reveal animations must not create horizontal page overflow on narrow phones',
);
assert.match(reasoningInteraction, /<MotionReveal/);
assert.match(reasoningThreadBoard, /<MotionReveal/);
assert.match(breakpointTrial, /<MotionReveal/);
assert.match(reasoningReconstructionComponent, /<MotionReveal/);
assert.doesNotMatch(
  feedback,
  /Amara|Rowan|Nia|Last Encore|Devon|Ruth|Mara|Leo|Adrian|encore-/,
  'the reusable feedback layer must not contain released story data',
);

assert.equal(packageJson.dependencies['expo-sensors'], undefined);
assert.ok(
  !appJson.expo.plugins.some(
    (plugin) =>
      (Array.isArray(plugin) ? plugin[0] : plugin) === 'expo-sensors',
  ),
  'the released app should not register the removed sensor feature',
);
assert.ok(
  !(appJson.expo.android.permissions ?? []).includes(
    'android.permission.HIGH_SAMPLING_RATE_SENSORS',
  ),
  'the low-rate evidence control must not request high-sampling permission',
);
assert.doesNotMatch(
  firstObjection,
  /motionControl|tiltStep|ENABLE (?:TIMELINE|PHONE) TILT/,
  'released Case 1 seed data must not advertise the unreliable tilt control',
);
assert.doesNotMatch(
  lastEncore,
  /motionControl|tiltStep|ENABLE MOTION ALIGNMENT/,
  'released Case 2 seed data must not advertise the unreliable tilt control',
);
assert.doesNotMatch(
  `${caseScreen}\n${reasoningInteraction}\n${investigationPhases}`,
  /SensorEvidenceControl|DeviceMotion|Accelerometer|motionControl/,
  'released renderers should contain no dormant sensor integration',
);

assert.match(
  packageJson.dependencies['expo-crypto'],
  /^[~^]?\d+\.\d+\.\d+$/,
  'expo-crypto must remain an explicit versioned dependency after SDK upgrades',
);
assert.match(packageJson.dependencies['@supabase/supabase-js'], /^\^2\./);
assert.match(packageJson.dependencies['react-native-url-polyfill'], /^\^4\./);
assert.match(app, /<CaseboundCloudProvider>/);
assert.doesNotMatch(home, /CloudSyncStatusCard/);
assert.match(saveAndSync, /<CloudSyncStatusCard \/>/);
assert.match(caseScreen, /<CloudVerdictStats/);
assert.match(cloudClient, /import 'react-native-url-polyfill\/auto'/);
assert.match(cloudClient, /storage: AsyncStorage/);
assert.match(cloudClient, /persistSession: true/);
assert.match(cloudClient, /detectSessionInUrl: false/);
assert.match(cloudClient, /signInAnonymously\(\)/);
assert.match(cloudClient, /EXPO_PUBLIC_SUPABASE_URL/);
assert.match(cloudClient, /EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY/);
assert.doesNotMatch(
  `${cloudClient}\n${environmentExample}`,
  /service[_-]?role/i,
  'the mobile bundle must never contain or request a service-role secret',
);
assert.match(cloudProvider, /@casebound\/cloud\/outbox\/v1/);
assert.match(cloudProvider, /queueProgressSnapshot/);
assert.match(cloudProvider, /queueVerdictEvent/);
assert.match(cloudProvider, /mutationRef\.current/);
assert.match(cloudProvider, /FLUSH_DELAY_MS = 900/);
assert.match(cloudProvider, /AppState\.addEventListener/);
assert.match(cloudProvider, /startAutoRefresh\(\)/);
assert.match(cloudProvider, /stopAutoRefresh\(\)/);
assert.match(cloudProvider, /Crypto\.randomUUID\(\)/);
assert.match(cloudProvider, /if \(!configured\) return false/);
assert.match(caseSession, /AsyncStorage\.setItem\(storageKey/);
assert.match(caseSession, /queueProgress\(\{/);
assert.match(caseSession, /configured:\s*cloudConfigured/);
assert.match(caseSession, /CLOUD_RESTORE_TIMEOUT_MS = 1400/);
assert.match(caseSession, /canRestoreCaseProgress\(caseDefinition, restored\)/);
assert.match(cloudGateway, /from\('casebound_progress'\)/);
assert.match(cloudGateway, /from\('casebound_verdict_events'\)/);
assert.match(cloudGateway, /rpc\(\s*'casebound_verdict_statistics'/);
assert.match(cloudModel, /verdictReceipts/);
assert.match(cloudStatus, /SAVED HERE · CLOUD RETRY QUEUED/);
assert.match(cloudVerdict, /ANONYMOUS VERDICT NETWORK/);
assert.match(cloudVerdict, /Only the case and verdict category/);
assert.match(
  cloudVerdict,
  /headingCopy:\s*\{[\s\S]*?flex:\s*1,[\s\S]*?minWidth:\s*0/,
  'the verdict heading must be allowed to shrink before the privacy pill overflows',
);
assert.match(
  cloudVerdict,
  /privatePill:\s*\{[\s\S]*?flexShrink:\s*0/,
  'the privacy pill should retain its own width inside the responsive heading row',
);
assert.match(cloudMigration, /enable row level security/g);
assert.match(cloudMigration, /auth\.uid\(\)\) = user_id/g);
assert.match(cloudMigration, /security definer/);
assert.match(cloudMigration, /revoke all on public\.casebound_verdict_events from anon/);
assert.match(cloudMigration, /grant insert on public\.casebound_verdict_events to authenticated/);
assert.doesNotMatch(
  cloudMigration,
  /grant select[^;]*casebound_verdict_events/i,
  'raw anonymous verdict rows must not be readable by the mobile client',
);
assert.doesNotMatch(
  `${cloudProvider}\n${cloudGateway}\n${cloudModel}`,
  /Amara|Rowan|Nia|Last Encore|Devon|Ruth|Mara|Leo|Adrian|encore-/,
  'the cloud boundary must be generic and contain no released-case logic',
);

console.log(
  'Courtroom UI contract passed: released play uses mobile-safe touch controls, reusable native feedback and privacy-bounded local-first sync.',
);
