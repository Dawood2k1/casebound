/**
 * Module: src/courtroom/CourtroomInvestigationPhases.js
 *
 * Renders briefing, visual investigation and evidence-puzzle phases.
 * Mobile-safe touch controls resolve through the same case-driven engine transitions.
 */
import {
  Image,
  Pressable,
  Text,
  View,
} from 'react-native';
import { useState } from 'react';

import {
  CaseButton,
  CourtroomShell,
  InfoPanel,
  SectionLabel,
} from './components/CourtroomUI';
import { CourtroomInspection } from './components/CourtroomInspection';
import { useCourtroomSfx } from './components/CourtroomSfx';
import {
  MotionReveal,
  hapticImpact,
  useCourtroomFeedback,
} from './components/CourtroomFeedback';
import { styles } from './courtroomCaseStyles';
import {
  chooseTransition,
  completeEvidencePuzzle,
  completeReasoningEvidenceInteraction,
  conditionsMet,
  getAvailableTransitions,
  getCurrentCourtroomNode,
  interactWithSceneObject,
} from './engine';
import { createCaseCode } from './useCaseSession';
import {
  createInitialLayerPosition,
  isLayerAlignmentSolved,
  stepLayerPosition,
} from './puzzles/alignLayers';
import {
  getProducedObservations,
  getReasoningEvidenceItem,
} from './interactions/reasoningEvidence';
import {
  getBriefingPresentation,
  getEvidence,
  getInvestigationPresentation,
  getPuzzlePresentation,
} from './courtroomCaseSelectors';

// The briefing introduces any registered case using presentation data supplied by
// the definition; it contains no Case 1 or Case 2 branching.
function BriefingPhase({
  caseAssets,
  caseDefinition,
  progress,
  setProgress,
  onExit,
}) {
  const node = getCurrentCourtroomNode(caseDefinition, progress);
  const presentation = getBriefingPresentation(caseDefinition, node.id);
  const { play } = useCourtroomSfx();
  const [dialogueStep, setDialogueStep] = useState(0);
  const activeDialogue = presentation.dialogue[dialogueStep];
  const dialogueComplete =
    dialogueStep === presentation.dialogue.length - 1;

  const openArchive = () => {
    play('paper');
    hapticImpact();
    setProgress(
      chooseTransition(
        caseDefinition,
        progress,
        node.transitions[0].id,
      ),
    );
  };

  const continueBriefing = () => {
    if (dialogueComplete) {
      openArchive();
      return;
    }

    play('tick');
    hapticImpact();
    setDialogueStep((current) => current + 1);
  };

  return (
    <CourtroomShell
      eyebrow={presentation.eyebrow}
      title={presentation.title}
      step={0}
      onExit={onExit}
      footer={
        <CaseButton
          label={
            dialogueComplete
              ? presentation.actionLabel
              : `${presentation.continueLabel} · ${dialogueStep + 1}/${presentation.dialogue.length}`
          }
          onPress={continueBriefing}
        />
      }
    >
      <View style={styles.briefingHero}>
        <Image
          source={caseAssets[presentation.backgroundAssetId]}
          style={styles.briefingImage}
        />
        <View style={styles.briefingShade} />
        <View style={styles.caseNumber}>
          <Text style={styles.caseNumberLabel}>CASE CODE</Text>
          <Text style={styles.caseNumberValue}>
            {createCaseCode(progress.seed)}
          </Text>
        </View>
        <View style={styles.briefingHeroCopy}>
          <Text style={styles.briefingCourt}>{presentation.caseLabel}</Text>
          <Text style={styles.briefingClient}>{presentation.clientLabel}</Text>
        </View>
      </View>

      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.clientMessage,
          activeDialogue.avatar === 'YOU' && styles.lawyerMessage,
        ]}
      >
        <View
          style={[
            styles.clientAvatar,
            activeDialogue.avatar === 'YOU' && styles.lawyerAvatar,
          ]}
        >
          <Text style={styles.clientAvatarText}>{activeDialogue.avatar}</Text>
        </View>
        <View style={styles.clientMessageCopy}>
          <Text
            style={[
              styles.clientMessageName,
              activeDialogue.avatar === 'YOU' && styles.lawyerMessageName,
            ]}
          >
            {activeDialogue.speaker}
          </Text>
          <Text style={styles.clientMessageText}>
            “{activeDialogue.text}”
          </Text>
          <View style={styles.dialogueDots}>
            {presentation.dialogue.map((line, index) => (
              <View
                key={line.speaker + index}
                style={[
                  styles.dialogueDot,
                  index === dialogueStep && styles.dialogueDotActive,
                  index < dialogueStep && styles.dialogueDotComplete,
                ]}
              />
            ))}
          </View>
        </View>
      </View>

      {dialogueComplete ? (
        <>
          <View style={styles.storyBeats}>
            {presentation.storyBeats.map((beat, index) => (
              <View key={beat.title} style={styles.storyBeat}>
                <Text style={styles.storyBeatNumber}>{index + 1}</Text>
                <View style={styles.storyBeatCopy}>
                  <Text style={styles.storyBeatTitle}>{beat.title}</Text>
                  <Text style={styles.storyBeatText}>{beat.text}</Text>
                </View>
              </View>
            ))}
          </View>

          <InfoPanel title={presentation.missionTitle} tone="amber">
            {presentation.missionText}
          </InfoPanel>
        </>
      ) : (
        <View style={styles.conversationPrompt}>
          <Text style={styles.conversationPromptText}>
            {presentation.conversationPrompt}
          </Text>
        </View>
      )}
    </CourtroomShell>
  );
}

// Scene hotspots expose raw facts and dispatch generic effects. Their artwork,
// placement, inspection copy and clue references all come from the current node.
function ScenePhase({
  caseAssets,
  caseDefinition,
  progress,
  setProgress,
  onExit,
}) {
  const node = getCurrentCourtroomNode(caseDefinition, progress);
  const { play } = useCourtroomSfx();
  const { emit } = useCourtroomFeedback();
  const [selectedObject, setSelectedObject] = useState(null);
  const [discovery, setDiscovery] = useState(null);
  const scenePresentation = getInvestigationPresentation(
    caseDefinition,
    node.id,
  );
  const inspectionByObjectId = new Map(
    scenePresentation.inspections.map((inspection) => [
      inspection.sceneObjectId,
      inspection,
    ]),
  );

  const scenarioObjects = node.objects.filter((object) =>
    conditionsMet(object.availableWhen, progress),
  );
  const undiscoveredObjects = scenarioObjects.filter((object) => {
    const inspection = inspectionByObjectId.get(object.id);
    const evidenceId = inspection.evidenceId;
    if (progress.evidenceStateById[evidenceId]?.discovered) return false;
    if (
      inspection.revealAfterEvidenceId &&
      !progress.evidenceStateById[inspection.revealAfterEvidenceId]
        ?.discovered
    ) {
      return false;
    }
    return true;
  });
  const selectedInspection = selectedObject
    ? inspectionByObjectId.get(selectedObject.id)
    : null;
  const selectedEvidenceId = selectedInspection?.evidenceId;
  const selectedEvidence = selectedEvidenceId
    ? getEvidence(caseDefinition, selectedEvidenceId)
    : null;
  const selectedReasoningEvidence = selectedEvidenceId
    ? getReasoningEvidenceItem(
        caseDefinition,
        selectedEvidenceId,
        progress.scenarioPackageId,
      )
    : null;
  const sceneEvidenceIds = new Set(
    scenarioObjects.flatMap((object) =>
      object.effects
        .filter((effect) =>
          ['discoverEvidence', 'examineEvidence'].includes(effect.type),
        )
        .map((effect) => effect.evidenceId),
    ),
  );
  const foundCount = Array.from(sceneEvidenceIds).filter(
    (evidenceId) =>
      progress.evidenceStateById[evidenceId]?.discovered === true,
  ).length;
  const requiredSceneEvidenceIds = new Set(
    node.requiredDiscoveryIdsByScenario?.[progress.scenarioPackageId] ??
      sceneEvidenceIds,
  );
  const requiredFoundCount = Array.from(requiredSceneEvidenceIds).filter(
    (evidenceId) =>
      progress.evidenceStateById[evidenceId]?.discovered === true,
  ).length;
  const optionalSceneEvidenceIds = new Set(
    Array.from(sceneEvidenceIds).filter(
      (evidenceId) => !requiredSceneEvidenceIds.has(evidenceId),
    ),
  );
  const optionalFoundCount = Array.from(optionalSceneEvidenceIds).filter(
    (evidenceId) =>
      progress.evidenceStateById[evidenceId]?.discovered === true,
  ).length;
  const hasOptionalDiscoveries = optionalSceneEvidenceIds.size > 0;

  const fileSelectedClue = () => {
    if (!selectedObject || !selectedEvidence) return;
    const next = interactWithSceneObject(
      progress,
      node,
      selectedObject.id,
    );
    setProgress(next);
    setDiscovery({ evidence: selectedEvidence, observationText: null });
    setSelectedObject(null);
    play('clue');
    emit('evidenceSolved');
  };

  const completeSelectedReasoning = () => {
    if (
      !selectedObject ||
      !selectedEvidence ||
      !selectedReasoningEvidence
    ) {
      return;
    }
    const next = completeReasoningEvidenceInteraction(
      caseDefinition,
      progress,
      node,
      selectedObject.id,
      selectedEvidence.id,
    );
    const observations = getProducedObservations(
      caseDefinition,
      selectedReasoningEvidence,
    );
    setProgress(next);
    setDiscovery({
      evidence: selectedEvidence,
      observationText: observations
        .map((observation) => observation.statement)
        .join(' '),
    });
    setSelectedObject(null);
    play('clue');
    emit('evidenceSolved');
  };

  const availableTransition = getAvailableTransitions(
    caseDefinition,
    progress,
  )[0];

  const continueToPuzzle = () => {
    if (!availableTransition) return;
    play('paper');
    hapticImpact('medium');
    setProgress(
      chooseTransition(
        caseDefinition,
        progress,
        availableTransition.id,
      ),
    );
  };

  return (
    <CourtroomShell
      eyebrow={scenePresentation.eyebrow}
      title={scenePresentation.title}
      step={1}
      onExit={onExit}
      footer={
        <CaseButton
          label={
            availableTransition
              ? availableTransition.label
              : hasOptionalDiscoveries
                ? `Find the essentials · ${requiredFoundCount}/${requiredSceneEvidenceIds.size}`
                : `Inspect the scene · ${foundCount}/${sceneEvidenceIds.size}`
          }
          disabled={!availableTransition}
          onPress={continueToPuzzle}
        />
      }
    >
      <InfoPanel title={scenePresentation.instructionTitle} tone="amber">
        {scenePresentation.instructionText}
      </InfoPanel>

      <View style={styles.sceneFrame}>
        <Image
          accessibilityLabel={scenePresentation.sceneAccessibilityLabel}
          source={caseAssets[node.backgroundAssetId]}
          style={styles.sceneImage}
        />
        <View style={styles.sceneVignette} pointerEvents="none" />
        {undiscoveredObjects.map((object) => (
          <Pressable
            key={object.id}
            accessibilityRole="button"
            accessibilityLabel={`Inspect ${object.label}`}
            accessibilityHint={object.accessibilityDescription}
            hitSlop={8}
            onPress={() => {
              setDiscovery(null);
              setSelectedObject(object);
              play('inspect');
              hapticImpact();
            }}
            style={({ pressed }) => [
              styles.inspectHotspot,
              inspectionByObjectId.get(object.id).hotspot,
              pressed && styles.hotspotPressed,
            ]}
          >
            <View style={styles.inspectRing}>
              <View style={styles.inspectRingInner}>
                <Text style={styles.inspectRingText}>⌕</Text>
              </View>
            </View>
          </Pressable>
        ))}
      </View>

      <View style={styles.sceneStatusRow}>
        <View style={styles.sceneStatusCopy}>
          <Text style={styles.sceneStatus}>
            {hasOptionalDiscoveries
              ? `${requiredFoundCount} / ${requiredSceneEvidenceIds.size} essentials · ${optionalFoundCount} / ${optionalSceneEvidenceIds.size} optional`
              : `${foundCount} / ${sceneEvidenceIds.size} ${
                  caseDefinition.reasoning?.evidenceItems?.length
                    ? 'observations created'
                    : 'clues understood'
                }`}
          </Text>
          <Text style={styles.sceneProgressCopy}>
            {availableTransition
              ? hasOptionalDiscoveries &&
                optionalFoundCount < optionalSceneEvidenceIds.size
                ? 'The route is open. Optional details can still strengthen the final verdict.'
                : 'The important parts of the room now connect.'
              : 'Gold rings mark objects you have not inspected yet.'}
          </Text>
        </View>
        <View
          style={[
            styles.sceneReadyBadge,
            availableTransition && styles.sceneReadyBadgeComplete,
          ]}
        >
          <Text style={styles.sceneReadyBadgeText}>
            {availableTransition ? 'READY' : 'SEARCH'}
          </Text>
        </View>
      </View>

      {discovery ? (
        <MotionReveal
          style={styles.discoveryCard}
          triggerKey={discovery.evidence.id}
          variant="pop"
        >
          <View style={styles.discoveryIcon}>
            <Text style={styles.discoveryIconText}>✓</Text>
          </View>
          <View style={styles.discoveryCopy}>
            <SectionLabel tone="teal">
              {discovery.observationText
                ? 'Observation created'
                : 'Clue filed'}
            </SectionLabel>
            <Text style={styles.discoveryTitle}>
              {discovery.evidence.title}
            </Text>
            <Text style={styles.discoverySummary}>
              {discovery.observationText ?? discovery.evidence.summary}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss clue notification"
            onPress={() => {
              play('tick');
              setDiscovery(null);
            }}
            hitSlop={6}
            style={({ pressed }) => [
              styles.discoveryCloseButton,
              pressed && styles.hotspotPressed,
            ]}
          >
            <Text style={styles.discoveryClose}>×</Text>
          </Pressable>
        </MotionReveal>
      ) : null}

      <CourtroomInspection
        evidence={selectedEvidence}
        inspection={selectedInspection}
        object={selectedObject}
        sceneImage={caseAssets[node.backgroundAssetId]}
        onClose={() => setSelectedObject(null)}
        onCompleteReasoning={completeSelectedReasoning}
        onFile={fileSelectedClue}
        reasoningEvidence={selectedReasoningEvidence}
        visible={Boolean(selectedObject)}
      />
    </CourtroomShell>
  );
}

// Puzzle renderers own only interaction and feedback; the times, targets and
// resulting evidence remain scenario data.
function TimelinePuzzleRenderer({
  disabled,
  onChange,
  presentation,
  state,
}) {
  const selectedFrameIndex = presentation.frames.findIndex(
    (frame) => frame.id === state.selectedFrameId,
  );
  const selectedFrame = presentation.frames[selectedFrameIndex];

  return (
    <View style={styles.snapPuzzleCard}>
      <View style={styles.powerCutCard}>
        <View style={styles.powerCutIcon}>
          <Text style={styles.powerCutIconText}>
            {presentation.powerCut.icon}
          </Text>
        </View>
        <View style={styles.powerCutCopy}>
          <Text style={styles.powerCutLabel}>
            {presentation.powerCut.label}
          </Text>
          <Text style={styles.powerCutTime}>
            {presentation.powerCut.time}
          </Text>
        </View>
      </View>

      <Text style={styles.snapInstruction}>{presentation.instruction}</Text>

      <View style={styles.cameraFrameRow}>
        {presentation.frames.map((frame, index) => (
          <Pressable
            key={frame.id}
            accessibilityRole="button"
            accessibilityLabel={`Camera frame ${frame.time}`}
            accessibilityState={{ selected: selectedFrameIndex === index }}
            onPress={() => {
              if (!disabled) onChange({ selectedFrameId: frame.id });
            }}
            style={({ pressed }) => [
              styles.cameraFrame,
              selectedFrameIndex === index && styles.cameraFrameSelected,
              pressed && styles.argumentSlotPressed,
            ]}
          >
            <View style={styles.miniCamera}>
              <View style={styles.miniScanline} />
              <View style={[styles.miniFigure, { left: frame.figureLeft }]}>
                <View style={styles.miniFigureHead} />
                <View style={styles.miniFigureBody} />
              </View>
              <View style={[styles.miniCrate, { top: frame.crateTop }]} />
            </View>
            <Text
              style={[
                styles.cameraFrameTime,
                selectedFrameIndex === index &&
                  styles.cameraFrameTimeSelected,
              ]}
            >
              {frame.time.slice(-2)}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.selectedFrameReadout}>
        <Text style={styles.selectedFrameLabel}>
          {presentation.selectedLabel}
        </Text>
        <Text style={styles.selectedFrameTime}>{selectedFrame.time}</Text>
      </View>
    </View>
  );
}

function RotationPuzzleRenderer({
  disabled,
  onChange,
  presentation,
  ready,
  state,
}) {
  const turnSeal = (amount) => {
    if (disabled) return;
    onChange({
      rotation: (state.rotation + amount + 360) % 360,
    });
  };

  return (
    <View style={styles.snapPuzzleCard}>
      <Text style={styles.snapInstruction}>{presentation.instruction}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Seal rotated ${state.rotation} degrees. Tap to rotate right.`}
        onPress={() => turnSeal(presentation.stepDegrees)}
        style={styles.snapSealSurface}
      >
        <View style={styles.sealReference}>
          <View style={styles.sealReferenceNotch} />
        </View>
        <View
          style={[
            styles.sealLayer,
            { transform: [{ rotate: `${state.rotation}deg` }] },
          ]}
        >
          <View style={styles.sealLayerNotch} />
          <Text style={styles.sealLayerMark}>{presentation.symbol}</Text>
        </View>
        <View style={styles.tapSealBadge}>
          <Text style={styles.tapSealBadgeText}>{presentation.tapLabel}</Text>
        </View>
      </Pressable>
      <View style={styles.sealStepControls}>
        <CaseButton
          label={presentation.leftLabel}
          variant="secondary"
          onPress={() => turnSeal(-presentation.stepDegrees)}
          style={styles.stepControl}
        />
        <CaseButton
          label={presentation.rightLabel}
          variant="secondary"
          onPress={() => turnSeal(presentation.stepDegrees)}
          style={styles.stepControl}
        />
      </View>
      <Text style={styles.snapRotationReadout}>
        {state.rotation}° ·{' '}
        {ready ? presentation.matchedLabel : presentation.unmatchedLabel}
      </Text>
    </View>
  );
}

function AlignmentStepButton({ direction, disabled, label, onPress }) {
  const arrowByDirection = {
    up: '↑',
    down: '↓',
    left: '←',
    right: '→',
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.alignmentStepButton,
        disabled && styles.alignmentStepButtonDisabled,
        pressed && styles.alignmentStepButtonPressed,
      ]}
    >
      <Text style={styles.alignmentStepArrow}>
        {arrowByDirection[direction]}
      </Text>
      <Text style={styles.alignmentStepLabel}>{label}</Text>
    </Pressable>
  );
}

function AlignmentPuzzleRenderer({
  caseAssets,
  disabled,
  onChange,
  presentation,
  ready,
  state,
}) {
  const stepLayer = (direction) => {
    if (disabled) return;
    onChange((currentState) =>
      stepLayerPosition(presentation, currentState, direction),
    );
  };

  return (
    <View style={styles.snapPuzzleCard}>
      <Text style={styles.snapInstruction}>{presentation.instruction}</Text>

      <View style={styles.alignmentLegend}>
        <View style={styles.alignmentLegendItem}>
          <View style={styles.alignmentBaseSwatch} />
          <Text style={styles.alignmentLegendText}>
            {presentation.baseLabel}
          </Text>
        </View>
        <View style={styles.alignmentLegendItem}>
          <View style={styles.alignmentOverlaySwatch} />
          <Text style={styles.alignmentLegendText}>
            {presentation.overlayLabel}
          </Text>
        </View>
      </View>

      <View
        accessible
        accessibilityLabel={presentation.canvasAccessibilityLabel}
        accessibilityHint={presentation.controlHint}
        style={styles.alignmentCanvas}
      >
        <Image
          source={caseAssets[presentation.baseAssetId]}
          resizeMode={presentation.resizeMode}
          style={styles.alignmentBaseImage}
        />
        <View style={styles.alignmentShade} pointerEvents="none" />
        <View
          pointerEvents="none"
          style={[
            styles.alignmentTarget,
            {
              transform: [
                { translateX: presentation.targetOffset.x },
                { translateY: presentation.targetOffset.y },
              ],
            },
          ]}
        >
          <Text style={styles.alignmentTargetText}>
            {presentation.targetLabel}
          </Text>
        </View>
        <View
          style={[
            styles.alignmentMovable,
            ready && styles.alignmentMovableReady,
            {
              opacity: presentation.overlayOpacity,
              transform: [
                { translateX: state.x },
                { translateY: state.y },
              ],
            },
          ]}
        >
          <Image
            source={caseAssets[presentation.overlayAssetId]}
            resizeMode={presentation.resizeMode}
            style={styles.alignmentOverlayImage}
          />
          <View style={styles.alignmentHandle}>
            <Text style={styles.alignmentHandleText}>
              {presentation.dragLabel}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.alignmentControlHint}>
        {presentation.controlHint}
      </Text>
      <View style={styles.alignmentControlGrid}>
        {['left', 'up', 'down', 'right'].map((direction) => (
          <AlignmentStepButton
            key={direction}
            direction={direction}
            disabled={disabled}
            label={presentation.controlLabels[direction]}
            onPress={() => stepLayer(direction)}
          />
        ))}
      </View>

      <Text
        accessibilityLiveRegion="polite"
        style={[
          styles.alignmentReadout,
          ready && styles.alignmentReadoutReady,
        ]}
      >
        {ready ? presentation.alignedLabel : presentation.unmatchedLabel}
      </Text>
    </View>
  );
}

// The renderer registry is the extension point for mechanically distinct cases.
// Unknown kinds fail closed instead of silently showing the wrong interaction.
const puzzleRendererByKind = Object.freeze({
  scrubTimeline: Object.freeze({
    Renderer: TimelinePuzzleRenderer,
    createInitialState: (presentation) => ({
      selectedFrameId: presentation.initialFrameId,
    }),
    isSolved: (presentation, state) =>
      state.selectedFrameId === presentation.successFrameId,
  }),
  rotateMatch: Object.freeze({
    Renderer: RotationPuzzleRenderer,
    createInitialState: (presentation) => ({
      rotation: presentation.initialRotation,
    }),
    isSolved: (presentation, state) =>
      state.rotation % 360 === presentation.targetRotation % 360,
  }),
  alignLayers: Object.freeze({
    Renderer: AlignmentPuzzleRenderer,
    createInitialState: createInitialLayerPosition,
    isSolved: isLayerAlignmentSolved,
  }),
});

function getPuzzleRenderer(puzzleKind) {
  return puzzleRendererByKind[puzzleKind];
}

// PuzzlePhase is the shared adapter between a puzzle node, its registered renderer
// and the engine action that advances the case after a successful solve.
function PuzzlePhase({
  caseAssets,
  caseDefinition,
  progress,
  setProgress,
  onExit,
}) {
  const node = getCurrentCourtroomNode(caseDefinition, progress);
  const presentation = getPuzzlePresentation(caseDefinition, node.id);
  const renderer = getPuzzleRenderer(node.puzzleKind);
  const PuzzleRenderer = renderer.Renderer;
  const { play } = useCourtroomSfx();
  const { emit } = useCourtroomFeedback();
  const [puzzleState, setPuzzleState] = useState(() =>
    renderer.createInitialState(presentation),
  );
  const [feedback, setFeedback] = useState(null);
  const [solved, setSolved] = useState(false);
  const ready = renderer.isSolved(presentation, puzzleState);

  const updatePuzzleState = (nextState) => {
    if (solved) return;
    setPuzzleState((currentState) =>
      typeof nextState === 'function'
        ? nextState(currentState)
        : nextState,
    );
    setFeedback(null);
    play('tick');
    hapticImpact();
  };

  const checkEvidence = () => {
    if (solved) {
      let next = completeEvidencePuzzle(progress, node);
      next = chooseTransition(
        caseDefinition,
        next,
        node.transitions[0].id,
      );
      setProgress(next);
      play('paper');
      hapticImpact('medium');
      return;
    }

    if (!ready) {
      setFeedback(presentation.failureText);
      play('error');
      hapticImpact('heavy');
      return;
    }

    setSolved(true);
    setFeedback(null);
    play('solve');
    emit('evidenceSolved');
  };

  const actionLabel = solved
    ? 'Take this discovery to court'
    : presentation.checkLabel;

  return (
    <CourtroomShell
      eyebrow="Hands-on clue test"
      title={presentation.title}
      step={2}
      onExit={onExit}
    >
      <InfoPanel title="What you are proving" tone="amber">
        {presentation.explanation}
      </InfoPanel>

      <PuzzleRenderer
        caseAssets={caseAssets}
        disabled={solved}
        onChange={updatePuzzleState}
        presentation={presentation}
        ready={ready}
        state={puzzleState}
      />

      {feedback ? (
        <InfoPanel title="Look again" tone="danger">
          {feedback}
        </InfoPanel>
      ) : null}

      {solved ? (
        <MotionReveal
          style={styles.discoveryReveal}
          triggerKey={`${node.id}:solved`}
          variant="pop"
        >
          <Text style={styles.discoveryRevealKicker}>CASE THEORY UPDATED</Text>
          <Text style={styles.discoveryRevealTitle}>
            {presentation.successTitle}
          </Text>
          <Text style={styles.discoveryRevealText}>
            {presentation.successText}
          </Text>
        </MotionReveal>
      ) : null}

      <View style={styles.puzzleInlineAction}>
        <CaseButton label={actionLabel} onPress={checkEvidence} />
      </View>
    </CourtroomShell>
  );
}


export { BriefingPhase, PuzzlePhase, ScenePhase };
