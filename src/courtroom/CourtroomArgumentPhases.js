/**
 * Module: src/courtroom/CourtroomArgumentPhases.js
 *
 * Renders legacy/reasoning reconstruction, closing argument and verdict phases.
 * All content comes from the selected case definition; this module must remain case-agnostic.
 */
import {
  Image,
  Pressable,
  Text,
  View,
} from 'react-native';
import { useEffect, useRef, useState } from 'react';

import { CloudVerdictStats } from '../cloud/CloudVerdictStats';
import {
  CaseButton,
  CourtroomShell,
  InfoPanel,
  SectionLabel,
  StatPill,
} from './components/CourtroomUI';
import { ReasoningReconstruction } from './components/ReasoningReconstruction';
import { useCourtroomSfx } from './components/CourtroomSfx';
import {
  MotionReveal,
  hapticImpact,
  hapticSuccess,
  useCourtroomFeedback,
} from './components/CourtroomFeedback';
import { styles } from './courtroomCaseStyles';
import {
  chooseTransition,
  completeArgumentLink,
  confirmReasoningReconstructionSequence,
  finalizeVerdict,
  getCurrentCourtroomNode,
  placeReasoningReconstructionEvent,
  submitReasoningReconstruction,
  toggleReasoningReconstructionEvidence,
} from './engine';
import { createCaseCode } from './useCaseSession';
import {
  getActiveReconstructionEventCards,
  getOrderedReconstructionEventCards,
  getReasoningReconstructionItems,
  getReasoningReconstructionPresentation,
  getReasoningReconstructionSummary,
} from './interactions/reasoningReconstruction';
import { getCounselAssistancePenalty } from './interactions/counselAssistance';
import {
  getCompletedReconstructionStepCount,
  getDiscoveredEvidence,
  getReconstructionPresentation,
  getReconstructionStageTotal,
  getScenario,
} from './courtroomCaseSelectors';

// Reconstruction overlays are registered visual layers. They receive case data and
// expose no navigation or verdict logic of their own.
function FrozenScreenOverlay({ definition }) {
  return (
    <View style={styles.frozenScreenOverlay} pointerEvents="none">
      <View style={styles.frozenScanline} />
      <Text style={styles.frozenScreenText}>{definition.label}</Text>
    </View>
  );
}

function DoubleBadgeOverlay({ definition }) {
  return (
    <View style={styles.doubleBadgeOverlay} pointerEvents="none">
      <View style={styles.miniBadge}>
        <Text style={styles.miniBadgeText}>{definition.leftLabel}</Text>
      </View>
      <Text style={styles.doubleBadgeMark}>{definition.operator}</Text>
      <View style={[styles.miniBadge, styles.miniBadgeCopy]}>
        <Text style={styles.miniBadgeText}>{definition.rightLabel}</Text>
      </View>
    </View>
  );
}

function ReversedSealOverlay({ definition }) {
  return (
    <View style={styles.reversedSealOverlay} pointerEvents="none">
      <Text style={styles.reversedSealSymbol}>{definition.symbol}</Text>
      <Text style={styles.reversedSealText}>{definition.label}</Text>
    </View>
  );
}

function CabinetPointerOverlay({ definition }) {
  return (
    <View style={styles.openCabinetOverlay} pointerEvents="none">
      <Text style={styles.openCabinetText}>{definition.label}</Text>
    </View>
  );
}

const reconstructionOverlayRendererByKind = Object.freeze({
  frozenScreen: FrozenScreenOverlay,
  doubleBadge: DoubleBadgeOverlay,
  reversedSeal: ReversedSealOverlay,
  cabinetPointer: CabinetPointerOverlay,
});

function ArchiveSequenceRenderer({
  allComplete,
  backgroundSource,
  completeCount,
  currentStage,
  onReveal,
  presentation,
  reveal,
  scenarioPackage,
}) {
  return (
    <View style={styles.reconstructionScene}>
      <Image source={backgroundSource} style={styles.sceneImage} />
      <View style={styles.reconstructionShade} pointerEvents="none" />

      {scenarioPackage.overlays
        .filter((overlay) => completeCount >= overlay.afterStage)
        .map((overlay) => {
          const OverlayRenderer =
            reconstructionOverlayRendererByKind[overlay.kind];
          return (
            <OverlayRenderer
              key={`${overlay.kind}-${overlay.afterStage}`}
              definition={overlay}
            />
          );
        })}

      {!allComplete && !reveal ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={currentStage.instruction}
          onPress={onReveal}
          style={({ pressed }) => [
            styles.reconstructionHotspot,
            currentStage.hotspot,
            pressed && styles.hotspotPressed,
          ]}
        >
          <View style={styles.reconstructionPulse}>
            <Text style={styles.reconstructionPulseIcon}>✦</Text>
          </View>
          <Text style={styles.reconstructionMarker}>
            {currentStage.marker}
          </Text>
        </Pressable>
      ) : null}

      {allComplete ? (
        <View style={styles.finalTheoryStamp} pointerEvents="none">
          <Text style={styles.finalTheorySmall}>
            {scenarioPackage.finalStamp.kicker}
          </Text>
          <Text style={styles.finalTheoryLarge}>
            {scenarioPackage.finalStamp.statement}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const reconstructionRendererByKind = Object.freeze({
  archiveSequence: ArchiveSequenceRenderer,
  theatreSequence: ArchiveSequenceRenderer,
});

// Case definitions select a renderer by capability name, keeping the phase generic.
function getReconstructionRenderer(rendererKind) {
  return reconstructionRendererByKind[rendererKind];
}

function formatReconstructionFeedback(template, correct, total) {
  return template
    .replace('{correct}', String(correct))
    .replace('{total}', String(total));
}

// The reasoning path asks the player to construct and support a theory; the screen
// renders progress while the engine determines whether the chain is defensible.
function ReasoningArgumentPhase({
  caseDefinition,
  caseAssets,
  progress,
  setProgress,
  onExit,
}) {
  const node = getCurrentCourtroomNode(caseDefinition, progress);
  const presentation = getReasoningReconstructionPresentation(
    caseDefinition,
    progress,
    node.id,
  );
  const { play } = useCourtroomSfx();
  const { emit } = useCourtroomFeedback();
  const [selectedEventCardId, setSelectedEventCardId] =
    useState(null);
  const [focusedEventCardId, setFocusedEventCardId] = useState(null);
  const [sequenceFeedback, setSequenceFeedback] = useState(null);
  const slots = caseDefinition.reasoning.reconstruction.slots;
  const eventCards = getOrderedReconstructionEventCards(
    caseDefinition,
    progress,
  );
  const activeEventCards = getActiveReconstructionEventCards(
    caseDefinition,
    progress,
  );
  const items = getReasoningReconstructionItems(
    caseDefinition,
    progress,
  );
  const summary = getReasoningReconstructionSummary(
    caseDefinition,
    progress,
  );
  const placementBySlotId =
    progress.reasoningReconstructionPlacementBySlotId ?? {};
  const attachedItemIdsByEventCardId =
    progress.reasoningReconstructionEvidenceItemIdsByEventCardId ?? {};
  const submitted = Boolean(
    progress.submittedReasoningReconstructionId,
  );

  useEffect(() => {
    if (
      progress.reasoningReconstructionSequenceComplete &&
      !focusedEventCardId
    ) {
      setFocusedEventCardId(activeEventCards[0]?.id ?? null);
    }
  }, [
    activeEventCards,
    focusedEventCardId,
    progress.reasoningReconstructionSequenceComplete,
  ]);

  const selectEvent = (eventCardId) => {
    setSelectedEventCardId((current) =>
      current === eventCardId ? null : eventCardId,
    );
    setSequenceFeedback(null);
    play('tick');
    hapticImpact();
  };

  const placeSpecificEvent = (eventCardId, slotId) => {
    setProgress(
      placeReasoningReconstructionEvent(
        caseDefinition,
        progress,
        node,
        eventCardId,
        slotId,
      ),
    );
    setSelectedEventCardId(null);
    setSequenceFeedback(null);
    play('paper');
    hapticImpact();
  };

  const placeEvent = (slotId) => {
    if (!selectedEventCardId) return;
    placeSpecificEvent(selectedEventCardId, slotId);
  };

  const checkSequence = () => {
    const result = confirmReasoningReconstructionSequence(
      caseDefinition,
      progress,
      node,
    );
    const text = result.complete
      ? presentation.sequenceCompleteText
      : formatReconstructionFeedback(
          presentation.sequenceIncompleteText,
          result.correctCount,
          result.totalCount,
        );
    setSequenceFeedback({ complete: result.complete, text });
    if (result.complete) {
      setProgress(result.progress);
      setFocusedEventCardId(activeEventCards[0]?.id ?? null);
      play('solve');
      emit('chainLocked');
      return result;
    }
    play('error');
    hapticImpact('medium');
    return result;
  };

  const attachProofToEvent = (itemId, eventCardId) => {
    setProgress(
      toggleReasoningReconstructionEvidence(
        caseDefinition,
        progress,
        node,
        eventCardId,
        itemId,
      ),
    );
    setFocusedEventCardId(eventCardId);
    play('clue');
    hapticImpact();
  };

  const toggleProof = (itemId) => {
    if (!focusedEventCardId) return;
    attachProofToEvent(itemId, focusedEventCardId);
  };

  const submitTheory = () => {
    const result = submitReasoningReconstruction(
      caseDefinition,
      progress,
      node,
    );
    setProgress(result.progress);
    play('impact');
    emit('theoryFiled');
    return result;
  };

  const hearVerdict = () => {
    const moved = chooseTransition(
      caseDefinition,
      progress,
      node.transitions[0].id,
    );
    setProgress(finalizeVerdict(caseDefinition, moved));
    play('impact');
  };

  return (
    <CourtroomShell
      eyebrow={presentation.eyebrow}
      title={presentation.title}
      step={5}
      onExit={onExit}
    >
      <ReasoningReconstruction
        presentation={presentation}
        caseAssets={caseAssets}
        scenarioPackageId={progress.scenarioPackageId}
        slots={slots}
        eventCards={eventCards}
        items={items}
        placementBySlotId={placementBySlotId}
        attachedItemIdsByEventCardId={attachedItemIdsByEventCardId}
        selectedEventCardId={selectedEventCardId}
        focusedEventCardId={focusedEventCardId}
        sequenceComplete={
          progress.reasoningReconstructionSequenceComplete
        }
        sequenceFeedback={sequenceFeedback}
        submitted={submitted}
        summary={summary}
        onSelectEvent={selectEvent}
        onPlaceEvent={placeEvent}
        onCheckSequence={checkSequence}
        onFocusEvent={(eventCardId) => {
          setFocusedEventCardId(eventCardId);
          play('tick');
          hapticImpact();
        }}
        onToggleProof={toggleProof}
        onSubmit={submitTheory}
        onHearVerdict={hearVerdict}
      />
    </CourtroomShell>
  );
}

// Preserve the earlier ordered-link reconstruction for cases that do not opt into
// the reasoning reconstruction contract.
function LegacyArgumentPhase({
  caseAssets,
  caseDefinition,
  progress,
  setProgress,
  onExit,
}) {
  const node = getCurrentCourtroomNode(caseDefinition, progress);
  const scenario = getScenario(caseDefinition, progress);
  const { play } = useCourtroomSfx();
  const [reveal, setReveal] = useState(null);
  const { presentation, scenarioPackage } = getReconstructionPresentation(
    caseDefinition,
    progress,
    node.id,
  );
  const ReconstructionRenderer = getReconstructionRenderer(
    presentation.rendererKind,
  );
  const completeCount = scenarioPackage.stages.filter((stage) =>
    progress.completedArgumentLinkIds.includes(stage.argumentLinkId),
  ).length;
  const allComplete = completeCount === scenarioPackage.stages.length;
  const culprit = caseDefinition.characters.find(
    (character) => character.id === scenario.culpritId,
  );
  const currentStage =
    scenarioPackage.stages[
      Math.min(completeCount, scenarioPackage.stages.length - 1)
    ];

  const revealCurrentStage = () => {
    if (allComplete || reveal) return;
    if (!currentStage) return;
    setProgress(
      completeArgumentLink(
        progress,
        node,
        currentStage.argumentLinkId,
      ),
    );
    setReveal({
      title: currentStage.revealTitle,
      text: currentStage.revealText,
      number: completeCount + 1,
    });
    play('reveal');
    hapticSuccess();
  };

  const presentArgument = () => {
    const moved = chooseTransition(
      caseDefinition,
      progress,
      node.transitions[0].id,
    );
    setProgress(finalizeVerdict(caseDefinition, moved));
  };

  return (
    <CourtroomShell
      eyebrow={presentation.eyebrow}
      title={presentation.title}
      step={5}
      onExit={onExit}
      footer={
        reveal ? (
          <CaseButton
            label={
              allComplete
                ? presentation.completeRevealLabel
                : presentation.nextStageLabel
            }
            onPress={() => {
              play('tick');
              setReveal(null);
            }}
          />
        ) : allComplete ? (
          <CaseButton
            label={presentation.finalActionLabel}
            onPress={presentArgument}
          />
        ) : null
      }
    >
      <InfoPanel title={presentation.explanationTitle}>
        {presentation.explanation}
      </InfoPanel>

      <View style={styles.reconstructionProgress}>
        {scenarioPackage.stages.map((stage, index) => (
          <View
            key={stage.argumentLinkId}
            style={[
              styles.reconstructionProgressBar,
              index < completeCount &&
                styles.reconstructionProgressBarComplete,
              index === completeCount &&
                !allComplete &&
                styles.reconstructionProgressBarActive,
            ]}
          />
        ))}
      </View>

      {!allComplete ? (
        <View style={styles.reconstructionPrompt}>
          <Text style={styles.reconstructionKicker}>
            {currentStage.kicker}
          </Text>
          <Text style={styles.reconstructionTitle}>
            {currentStage.title}
          </Text>
          <Text style={styles.reconstructionInstruction}>
            {currentStage.instruction}
          </Text>
        </View>
      ) : null}

      <ReconstructionRenderer
        allComplete={allComplete}
        backgroundSource={caseAssets[presentation.backgroundAssetId]}
        completeCount={completeCount}
        currentStage={currentStage}
        onReveal={revealCurrentStage}
        presentation={presentation}
        reveal={reveal}
        scenarioPackage={scenarioPackage}
      />

      {reveal ? (
        <View style={styles.reconstructionReveal}>
          <Text style={styles.reconstructionRevealNumber}>
            0{reveal.number}
          </Text>
          <View style={styles.reconstructionRevealCopy}>
            <Text style={styles.reconstructionRevealKicker}>
              {presentation.revealKicker}
            </Text>
            <Text style={styles.reconstructionRevealTitle}>
              {reveal.title}
            </Text>
            <Text style={styles.reconstructionRevealText}>
              {reveal.text}
            </Text>
          </View>
        </View>
      ) : null}

      {allComplete && !reveal ? (
        <View style={styles.culpritRevealCard}>
          <Image
            accessibilityLabel={`${culprit.name}, revealed by the reconstruction`}
            source={caseAssets[culprit.portraitAssetId]}
            style={styles.culpritRevealPortrait}
          />
          <View style={styles.culpritRevealShade} />
          <View style={styles.culpritRevealCopy}>
            <Text style={styles.culpritRevealKicker}>
              {presentation.culpritKicker}
            </Text>
            <Text style={styles.culpritRevealName}>{culprit.name}</Text>
            <Text style={styles.culpritRevealText}>
              {scenarioPackage.culpritSummary}
            </Text>
          </View>
        </View>
      ) : null}

      {!allComplete && !reveal ? (
        <Pressable
          accessibilityRole="button"
          onPress={presentArgument}
          style={styles.earlyJudgmentButton}
        >
          <Text style={styles.earlyJudgmentText}>
            {presentation.earlyExitLabel}
          </Text>
        </Pressable>
      ) : null}
    </CourtroomShell>
  );
}

// Feature detection, not case identity, chooses the reconstruction experience.
function ArgumentPhase(props) {
  const node = getCurrentCourtroomNode(
    props.caseDefinition,
    props.progress,
  );
  const reasoningPresentation =
    getReasoningReconstructionPresentation(
      props.caseDefinition,
      props.progress,
      node.id,
    );

  if (reasoningPresentation) {
    return <ReasoningArgumentPhase {...props} />;
  }
  return <LegacyArgumentPhase {...props} />;
}

// Verdict presentation is a pure projection of the resolved outcome. Replay creates
// a new seed; retry deliberately preserves the current scenario and player context.
function VerdictPhase({
  caseDefinition,
  progress,
  onExit,
  onReplay,
  onNewVariation,
}) {
  const { play } = useCourtroomSfx();
  const { emit } = useCourtroomFeedback();
  const feedbackFired = useRef(false);
  const outcome = caseDefinition.outcomes.find(
    (candidate) => candidate.id === progress.outcomeId,
  );
  const scenario = getScenario(caseDefinition, progress);
  const storyStepTotal = getReconstructionStageTotal(
    caseDefinition,
    progress,
  );
  const completedStoryStepCount =
    getCompletedReconstructionStepCount(caseDefinition, progress);
  const discovered = getDiscoveredEvidence(caseDefinition, progress);
  const admitted = discovered.filter(
    (evidence) => progress.evidenceStateById[evidence.id]?.admitted,
  );
  const reasoningReconstructionSummary =
    caseDefinition.reasoning?.reconstruction?.rendererId
      ? getReasoningReconstructionSummary(caseDefinition, progress)
      : null;
  const courtroomClaimCount =
    progress.completedReasoningClaimIds?.length ?? 0;
  const legacyContradictionCount =
    progress.exposedContradictionIds.length;
  const defeatedClaimCount = Math.max(
    courtroomClaimCount,
    legacyContradictionCount,
  );
  const proofUsedCount = Math.max(
    admitted.length,
    progress.acceptedReasoningArgumentIds?.length ?? 0,
    defeatedClaimCount,
  );
  const proofChainValue = reasoningReconstructionSummary
    ? `${reasoningReconstructionSummary.satisfiedEvidenceLinkCount}/${reasoningReconstructionSummary.evidenceLinkTotal}`
    : `${admitted.length}/${storyStepTotal}`;
  const counselPenalty = getCounselAssistancePenalty(
    caseDefinition,
    progress,
  );
  // Case-defined rank awards can exceed 100; display points, not a percentage.
  const advocacyScore = Math.max(0, outcome.rank - counselPenalty);
  const outcomeTitle =
    counselPenalty > 0 && outcome.title.startsWith('Master Advocate')
      ? outcome.title.replace('Master Advocate', 'Assisted acquittal')
      : outcome.title;
  const tone =
    outcome.category === 'acquittal'
      ? 'teal'
      : outcome.category === 'conviction'
        ? 'danger'
        : 'amber';

  useEffect(() => {
    if (feedbackFired.current) return;
    feedbackFired.current = true;
    play('impact');
    emit(
      outcome.category === 'acquittal'
        ? 'verdictSuccess'
        : outcome.category === 'conviction'
          ? 'verdictFailure'
          : 'verdictWarning',
    );
  }, [emit, outcome.category, play]);

  return (
    <CourtroomShell
      eyebrow="Judgment delivered"
      title={outcomeTitle}
      step={6}
      onExit={onExit}
    >
      <MotionReveal
        triggerKey={outcome.id}
        variant="slam"
        style={[
          styles.verdictCard,
          tone === 'teal' && styles.verdictCardTeal,
          tone === 'danger' && styles.verdictCardDanger,
        ]}
      >
        <Text style={styles.verdictCategory}>
          {outcome.category.toUpperCase()}
        </Text>
        <View
          style={[
            styles.verdictStamp,
            tone === 'teal' && styles.verdictStampTeal,
            tone === 'danger' && styles.verdictStampDanger,
          ]}
        >
          <Text
            style={[
              styles.verdictStampText,
              tone === 'teal' && styles.verdictStampTextTeal,
              tone === 'danger' && styles.verdictStampTextDanger,
            ]}
          >
            {outcome.category === 'acquittal'
              ? 'NOT GUILTY'
              : outcome.category === 'conviction'
                ? 'GUILTY'
                : 'REHEARING'}
          </Text>
        </View>
        <Text style={styles.verdictSummary}>{outcome.summary}</Text>
      </MotionReveal>

      <MotionReveal
        delay={140}
        style={styles.verdictStats}
        triggerKey={`${outcome.id}:stats`}
        variant="pop"
      >
        <StatPill label="Clues found" value={discovered.length} />
        <StatPill
          label="Proof used"
          value={proofUsedCount}
          tone="teal"
        />
        <StatPill
          label="Proof chain"
          value={proofChainValue}
          tone={
            reasoningReconstructionSummary &&
            reasoningReconstructionSummary.satisfiedEvidenceLinkCount <
              reasoningReconstructionSummary.evidenceLinkTotal
              ? 'danger'
              : 'neutral'
          }
        />
        <StatPill
          label="Court confidence"
          value={progress.credibility}
          tone={progress.credibility <= 20 ? 'danger' : 'neutral'}
        />
        <StatPill
          label="Advocacy score"
          value={`${advocacyScore} pts`}
          tone={counselPenalty === 0 ? 'teal' : 'neutral'}
        />
      </MotionReveal>

      <CloudVerdictStats
        caseDefinition={caseDefinition}
        outcome={outcome}
        progress={progress}
      />

      <SectionLabel>How your case went</SectionLabel>
      <MotionReveal
        delay={220}
        style={styles.decisionRecord}
        triggerKey={`${outcome.id}:record`}
      >
        <View style={styles.decisionRow}>
          <Text style={styles.decisionLabel}>Case code</Text>
          <Text style={styles.decisionValue}>
            {createCaseCode(progress.seed)}
          </Text>
        </View>
        <View style={styles.decisionRow}>
          <Text style={styles.decisionLabel}>Court claims broken</Text>
          <Text style={styles.decisionValue}>
            {defeatedClaimCount}
          </Text>
        </View>
        <View style={styles.decisionRow}>
          <Text style={styles.decisionLabel}>Story steps finished</Text>
          <Text style={styles.decisionValue}>
            {completedStoryStepCount} / {storyStepTotal}
          </Text>
        </View>
        <View style={styles.decisionRow}>
          <Text style={styles.decisionLabel}>Counsel assistance</Text>
          <Text style={styles.decisionValue}>
            {counselPenalty === 0
              ? 'Unassisted'
              : `-${counselPenalty} rank points`}
          </Text>
        </View>
        <View style={styles.decisionRow}>
          <Text style={styles.decisionLabel}>Who actually did it</Text>
          <Text style={styles.decisionValue}>
            {outcome.category === 'acquittal'
              ? caseDefinition.characters.find(
                  (character) => character.id === scenario.culpritId,
                ).name
              : 'You did not prove it'}
          </Text>
        </View>
      </MotionReveal>

      <View style={styles.verdictActions}>
        <CaseButton
          label="Replay same case code"
          variant="secondary"
          onPress={() => {
            play('paper');
            onReplay();
          }}
        />
        <CaseButton
          label="Generate a different version"
          onPress={() => {
            play('paper');
            onNewVariation();
          }}
        />
        <Pressable
          accessibilityRole="button"
          onPress={onExit}
          style={styles.returnButton}
        >
          <Text style={styles.returnButtonText}>Return to case library</Text>
        </Pressable>
      </View>
    </CourtroomShell>
  );
}


export { ArgumentPhase, VerdictPhase };
