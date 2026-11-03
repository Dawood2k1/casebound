/**
 * Module: src/courtroom/CourtroomTrialPhases.js
 *
 * Renders evidence strategy, witness testimony and challenge-result phases.
 * Legacy and reasoning cases share the shell while retaining their own validated interaction contracts.
 */
import {
  Animated,
  Image,
  PanResponder,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  CaseButton,
  CourtroomShell,
  EvidenceToken,
  InfoPanel,
  Meter,
  SectionLabel,
} from './components/CourtroomUI';
import { ReasoningEvidenceBoard } from './components/ReasoningEvidenceBoard';
import { ReasoningCourtroomChallenge } from './components/ReasoningCourtroomChallenge';
import { BreakpointImpact } from './components/BreakpointImpact';
import { useCourtroomSfx } from './components/CourtroomSfx';
import {
  MotionReveal,
  hapticImpact,
  useCourtroomFeedback,
} from './components/CourtroomFeedback';
import { styles } from './courtroomCaseStyles';
import {
  challengeReasoningClaim,
  chooseResourceDecision,
  chooseTransition,
  connectReasoningItems,
  finalizeVerdict,
  getActiveStatements,
  getCurrentCourtroomNode,
  presentEvidence,
  pressReasoningClaim,
  pressStatement,
} from './engine';
import {
  getActiveReasoningConclusions,
  getReasoningBoardItems,
  getReasoningBoardPresentation,
  getReasoningBoardSelectionLimit,
  getRequiredReasoningConclusionIds,
  isReasoningBoardComplete,
} from './interactions/reasoningBoard';
import {
  getReasoningClaimForStatement,
  getReasoningClaimProgress,
  getReasoningClaimState,
  getReasoningClaimText,
  getReasoningCourtroomItems,
  getReasoningCourtroomPresentation,
  getReasoningCourtroomPressureProfile,
  getReasoningCourtroomSelectionLimit,
  getReasoningWitnessPressureState,
  inferReasoningRelationship,
} from './interactions/reasoningCourtroom';
import {
  getDiscoveredEvidence,
  getEvidence,
  getScenario,
  getScenarioPresentation,
  getTestimonyPresentation,
} from './courtroomCaseSelectors';

// Legacy cases retain their packed-file strategy path while reasoning-enabled
// cases use the evidence board below; this keeps the generic player backward compatible.
function PackedCaseStrategy({ caseDefinition, progress, setProgress, onExit }) {
  const node = getCurrentCourtroomNode(caseDefinition, progress);
  const scenarioPresentation = getScenarioPresentation(
    caseDefinition,
    progress,
  );
  const presentation = scenarioPresentation.strategy;
  const { play } = useCourtroomSfx();
  const preparedClues = presentation.preparedEvidenceIds.map(
    (evidenceId) => getEvidence(caseDefinition, evidenceId).title,
  );

  const packCase = () => {
    play('paper');
    hapticImpact('medium');
    setProgress(
      chooseResourceDecision(
        caseDefinition,
        progress,
        node,
        presentation.decisionId,
      ),
    );
  };

  return (
    <CourtroomShell
      eyebrow="The hearing is about to begin"
      title="Pack your case"
      step={3}
      onExit={onExit}
      footer={
        <CaseButton label="Carry the file into court" onPress={packCase} />
      }
    >
      <InfoPanel title="No new question here">
        You solved the investigation. Take the exact trail you uncovered into
        court. The witness will try to explain it away.
      </InfoPanel>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close and pack the prepared case file"
        onPress={packCase}
        style={({ pressed }) => [
          styles.packedCaseFile,
          pressed && styles.strategyFilePressed,
        ]}
      >
        <View style={styles.packedCaseTab}>
          <Text style={styles.packedCaseTabText}>
            {presentation.fileTab}
          </Text>
        </View>
        <Text style={styles.packedCaseStamp}>READY FOR COURT</Text>
        <Text style={styles.packedCaseTitle}>{presentation.fileTitle}</Text>
        <View style={styles.packedClueList}>
          {preparedClues.map((clue, index) => (
            <View key={clue} style={styles.packedClueRow}>
              <Text style={styles.packedClueNumber}>
                {String(index + 1).padStart(2, '0')}
              </Text>
              <Text style={styles.packedClueText}>{clue}</Text>
              <Text style={styles.packedClueCheck}>✓</Text>
            </View>
          ))}
        </View>
        <Text style={styles.packedCaseHint}>TAP THE FILE TO CLOSE IT</Text>
      </Pressable>
    </CourtroomShell>
  );
}

// The reasoning board lets players create conclusions from observations before
// entering court, rather than receiving the finished interpretation automatically.
function ReasoningStrategy({
  caseDefinition,
  progress,
  setProgress,
  onExit,
  board,
}) {
  const node = getCurrentCourtroomNode(caseDefinition, progress);
  const scenarioPresentation = getScenarioPresentation(
    caseDefinition,
    progress,
  );
  const presentation = scenarioPresentation.strategy;
  const { play } = useCourtroomSfx();
  const { emit } = useCourtroomFeedback();
  const [selectedItemIds, setSelectedItemIds] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [lastConclusionId, setLastConclusionId] = useState(null);
  const activeConclusions = getActiveReasoningConclusions(
    caseDefinition,
    progress.scenarioPackageId,
  );
  const createdConclusionIdSet = new Set(
    progress.createdConclusionIds ?? [],
  );
  const createdConclusions = activeConclusions.filter((conclusion) =>
    createdConclusionIdSet.has(conclusion.id),
  );
  const requiredConclusionIds = getRequiredReasoningConclusionIds(
    caseDefinition,
    progress,
  );
  const complete = isReasoningBoardComplete(caseDefinition, progress);
  const selectionLimit = getReasoningBoardSelectionLimit(
    caseDefinition,
    progress,
  );
  const items = getReasoningBoardItems(caseDefinition, progress).map(
    (item) => ({
      ...item,
      sourceLabels: (item.sourceEvidenceIds ?? []).flatMap((evidenceId) => {
        const evidence = getEvidence(caseDefinition, evidenceId);
        return evidence ? [evidence.title] : [];
      }),
    }),
  );

  const toggleItem = (itemId) => {
    setFeedback(null);
    setLastConclusionId(null);
    if (selectedItemIds.includes(itemId)) {
      setSelectedItemIds(
        selectedItemIds.filter((selectedId) => selectedId !== itemId),
      );
      return;
    }
    if (selectedItemIds.length >= selectionLimit) {
      setFeedback(board.selectionLimitText);
      return;
    }
    setSelectedItemIds([...selectedItemIds, itemId]);
  };

  const connectItems = (inputItemIds = selectedItemIds) => {
    const result = connectReasoningItems(
      caseDefinition,
      progress,
      node,
      inputItemIds,
    );
    if (!result.accepted) {
      play('error');
      hapticImpact('light');
      setFeedback(board.incorrectText);
      // Release the magnetic sockets after a failed test so the next theory
      // starts cleanly; this changes presentation state, never engine state.
      setSelectedItemIds([]);
      return;
    }
    if (result.alreadyCreated) {
      setFeedback(board.alreadyConnectedText);
      setSelectedItemIds([]);
      return;
    }

    play('solve');
    emit('connectionBuilt');
    setFeedback(null);
    setSelectedItemIds([]);
    setLastConclusionId(result.conclusionId);
    setProgress(result.progress);
  };

  const packCase = () => {
    play('paper');
    hapticImpact('medium');
    setProgress(
      chooseResourceDecision(
        caseDefinition,
        progress,
        node,
        presentation.decisionId,
      ),
    );
  };

  return (
    <CourtroomShell
      eyebrow={board.eyebrow}
      title={board.title}
      step={3}
      onExit={onExit}
      footer={
        complete ? (
          <CaseButton label={board.courtActionLabel} onPress={packCase} />
        ) : null
      }
    >
      <ReasoningEvidenceBoard
        presentation={board}
        items={items}
        selectedItemIds={selectedItemIds}
        createdConclusions={createdConclusions}
        requiredConclusionIds={requiredConclusionIds}
        lastConclusionId={lastConclusionId}
        feedback={feedback}
        complete={complete}
        onToggleItem={toggleItem}
        onConnectItems={connectItems}
      />
    </CourtroomShell>
  );
}

function StrategyPhase({ caseDefinition, progress, setProgress, onExit }) {
  const node = getCurrentCourtroomNode(caseDefinition, progress);
  const board = getReasoningBoardPresentation(caseDefinition, node.id);

  if (board) {
    return (
      <ReasoningStrategy
        caseDefinition={caseDefinition}
        progress={progress}
        setProgress={setProgress}
        onExit={onExit}
        board={board}
      />
    );
  }

  return (
    <PackedCaseStrategy
      caseDefinition={caseDefinition}
      progress={progress}
      setProgress={setProgress}
      onExit={onExit}
    />
  );
}

// This renderer supports the original clue-presentation contract for fixture and
// legacy data without contaminating the richer claim-based path.
function LegacyTestimonyPhase({
  caseAssets,
  caseDefinition,
  progress,
  setProgress,
  setClaimResult,
  onExit,
}) {
  const node = getCurrentCourtroomNode(caseDefinition, progress);
  const { play } = useCourtroomSfx();
  const statements = getActiveStatements(
    caseDefinition,
    node,
    progress,
  );
  const scenario = getScenario(caseDefinition, progress);
  const testimonyPresentation = getTestimonyPresentation(
    caseDefinition,
    progress,
    node.id,
  );
  const activeSpeakerId = statements[0]?.speakerId;
  const witnessId =
    node.witnessIds.find((candidate) => candidate === activeSpeakerId) ??
    node.witnessIds.find((candidate) =>
      scenario.activeWitnessIds.includes(candidate),
    );
  const witness = caseDefinition.characters.find(
    (character) => character.id === witnessId,
  );
  const [statementIndex, setStatementIndex] = useState(0);
  const [selectedEvidenceId, setSelectedEvidenceId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const activeStatement = statements[statementIndex];
  const discoveredEvidence = getDiscoveredEvidence(
    caseDefinition,
    progress,
  );

  const moveStatement = useCallback((amount) => {
    play('tick');
    hapticImpact();
    setFeedback(null);
    setStatementIndex((current) => {
      const length = statements.length;
      return (current + amount + length) % length;
    });
  }, [play, statements.length]);

  const swipeResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 12,
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dx < -45) moveStatement(1);
          if (gesture.dx > 45) moveStatement(-1);
        },
      }),
    [moveStatement],
  );

  const pressActiveStatement = () => {
    const next = pressStatement(progress, activeStatement);
    setProgress(next);
    setFeedback({
      tone: 'neutral',
      title: 'Statement pressed',
      body: activeStatement.pressedText,
    });
    play('tick');
    hapticImpact();
  };

  const presentSelectedEvidence = () => {
    if (!selectedEvidenceId) {
      setFeedback({
        tone: 'danger',
        title: 'Pick a clue first',
        body: 'Choose one clue below, then use it against this sentence.',
      });
      play('error');
      return;
    }

    const selectedEvidence = getEvidence(
      caseDefinition,
      selectedEvidenceId,
    );
    const result = presentEvidence(
      caseDefinition,
      progress,
      node,
      activeStatement.id,
      selectedEvidenceId,
    );
    setProgress(result.progress);
    setSelectedEvidenceId(null);

    if (result.accepted) {
      play('impact');
      setClaimResult({
        statement: activeStatement,
        evidence: selectedEvidence,
        challenge: testimonyPresentation.challenge,
      });
      return;
    }

    play('error');
    hapticImpact('heavy');
    setFeedback({
      tone: 'danger',
      title: 'That clue does not break this sentence · −20 trust',
      body: `${selectedEvidence.title} does not make this exact sentence impossible. Read the sentence again and use the clue that proves it cannot be true.`,
    });
  };

  const restCase = () => {
    play('paper');
    const moved = chooseTransition(
      caseDefinition,
      progress,
      node.transitions[0].id,
    );
    setProgress(finalizeVerdict(caseDefinition, moved));
  };

  return (
    <CourtroomShell
      eyebrow="Cross-examination"
      title={witness.name}
      step={4}
      onExit={onExit}
    >
      <InfoPanel title="Your move">
        Swipe through three sentences. Find the one about the{' '}
        {testimonyPresentation.focusSubject}, press it to make the
        witness explain, then use your matching clue.
      </InfoPanel>

      <View style={styles.credibilityCard}>
        <View style={styles.credibilityTop}>
          <Text style={styles.credibilityLabel}>
            JUDGE’S TRUST
          </Text>
          <Text
            style={[
              styles.credibilityValue,
              progress.credibility <= 20 && styles.credibilityValueDanger,
            ]}
          >
            {progress.credibility}
          </Text>
        </View>
        <Meter
          label="How strongly the judge trusts your case"
          value={progress.credibility}
          tone={progress.credibility <= 20 ? 'danger' : 'teal'}
          showValue={false}
        />
      </View>

      <View style={styles.testimonyStage}>
        <Image
          accessibilityLabel={`${witness.name}, ${witness.role}`}
          source={caseAssets[witness.portraitAssetId]}
          style={styles.witnessPortrait}
        />
        <View style={styles.witnessGradient} />
        <View style={styles.witnessIdentity}>
          <Text style={styles.witnessRole}>WITNESS</Text>
          <Text style={styles.witnessName}>{witness.name}</Text>
          <Text style={styles.witnessJob}>{witness.role}</Text>
        </View>
      </View>

      <View
        {...swipeResponder.panHandlers}
        accessibilityLabel={`Statement ${statementIndex + 1} of ${statements.length}`}
        style={styles.statementCard}
      >
        <Text style={styles.statementQuote}>“</Text>
        <Text style={styles.statementText}>{activeStatement.text}</Text>
        <Text style={styles.statementQuoteEnd}>”</Text>
        <View style={styles.statementCounterRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous statement"
            onPress={() => moveStatement(-1)}
            style={styles.statementArrow}
          >
            <Text style={styles.statementArrowText}>‹</Text>
          </Pressable>
          <Text style={styles.statementCounter}>
            STATEMENT {statementIndex + 1} / {statements.length}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next statement"
            onPress={() => moveStatement(1)}
            style={styles.statementArrow}
          >
            <Text style={styles.statementArrowText}>›</Text>
          </Pressable>
        </View>
      </View>

      <CaseButton
        label={
          progress.pressedStatementIds.includes(activeStatement.id)
            ? 'Press statement again'
            : 'Press this statement'
        }
        variant="secondary"
        onPress={pressActiveStatement}
      />

      {feedback ? (
        <InfoPanel
          title={feedback.title}
          tone={feedback.tone}
          style={styles.testimonyFeedback}
        >
          {feedback.body}
        </InfoPanel>
      ) : null}

      <View style={styles.evidenceTrayHeader}>
        <View>
          <SectionLabel tone="teal">Your clues</SectionLabel>
          <Text style={styles.evidenceInstruction}>
            Choose one clue to use against the sentence above.
          </Text>
        </View>
        <Text style={styles.evidenceTrayCount}>
          {discoveredEvidence.length} CLUES
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.evidenceTray}
      >
        {discoveredEvidence.map((evidence) => (
          <EvidenceToken
            key={evidence.id}
            evidence={evidence}
            selected={selectedEvidenceId === evidence.id}
            admitted={
              progress.evidenceStateById[evidence.id]?.admitted === true
            }
            onPress={() => {
              play('tick');
              hapticImpact();
              setSelectedEvidenceId((current) =>
                current === evidence.id ? null : evidence.id,
              );
            }}
          />
        ))}
      </ScrollView>

      <CaseButton
        label={
          selectedEvidenceId
            ? `Use ${getEvidence(caseDefinition, selectedEvidenceId).title}`
            : 'Choose a clue first'
        }
        disabled={!selectedEvidenceId}
        onPress={presentSelectedEvidence}
      />

      <Pressable
        accessibilityRole="button"
        onPress={restCase}
        style={styles.restCaseButton}
      >
        <Text style={styles.restCaseText}>
          End questioning now and let the judge decide
        </Text>
      </Pressable>
    </CourtroomShell>
  );
}

// Claims are challenged by targeting exact testimony language and presenting a
// defensible observation or conclusion; validation belongs to the engine.
function ReasoningTestimonyPhase({
  caseAssets,
  caseDefinition,
  progress,
  setProgress,
  setClaimResult,
  onExit,
  courtroomPresentation,
}) {
  const node = getCurrentCourtroomNode(caseDefinition, progress);
  const { play } = useCourtroomSfx();
  const { motionEnabled } = useCourtroomFeedback();
  const statements = getActiveStatements(
    caseDefinition,
    node,
    progress,
  );
  const scenario = getScenario(caseDefinition, progress);
  const activeSpeakerId = statements[0]?.speakerId;
  const witnessId =
    node.witnessIds.find((candidate) => candidate === activeSpeakerId) ??
    node.witnessIds.find((candidate) =>
      scenario.activeWitnessIds.includes(candidate),
    );
  const witness = caseDefinition.characters.find(
    (character) => character.id === witnessId,
  );
  const pressureProfile = getReasoningCourtroomPressureProfile(
    caseDefinition,
    progress,
    node.id,
  );
  const witnessPressureState = getReasoningWitnessPressureState(
    caseDefinition,
    progress,
    node.id,
  );
  const pressureStatePresentation =
    pressureProfile?.states?.[witnessPressureState] ?? null;
  const pressureMotion = useRef(new Animated.Value(0)).current;
  const breakpointCourtroom =
    courtroomPresentation.rendererId === 'breakpointTrial';
  const [statementIndex, setStatementIndex] = useState(() => {
    if (!breakpointCourtroom) return 0;
    const firstUnresolvedClaim = statements.findIndex((statement) => {
      const claim = getReasoningClaimForStatement(
        caseDefinition,
        progress,
        statement.id,
      );
      return (
        claim &&
        getReasoningClaimState(progress, claim.id) !== 'cornered'
      );
    });
    return firstUnresolvedClaim < 0 ? 0 : firstUnresolvedClaim;
  });
  const [selectedItemIds, setSelectedItemIds] = useState([]);
  const [selectedRelationshipId, setSelectedRelationshipId] =
    useState(null);
  const [feedback, setFeedback] = useState(null);
  const activeStatement = statements[statementIndex];
  const activeClaim = getReasoningClaimForStatement(
    caseDefinition,
    progress,
    activeStatement.id,
  );
  const claimState = activeClaim
    ? getReasoningClaimState(progress, activeClaim.id)
    : null;
  const statementText = activeClaim
    ? getReasoningClaimText(activeClaim, claimState)
    : activeStatement.text;
  const claimProgress = getReasoningClaimProgress(
    caseDefinition,
    progress,
    node.id,
  );
  const courtroomItems = getReasoningCourtroomItems(
    caseDefinition,
    progress,
  ).map((item) => ({
    ...item,
    sourceLabels: (item.sourceEvidenceIds ?? []).flatMap(
      (evidenceId) => {
        const evidence = getEvidence(caseDefinition, evidenceId);
        return evidence ? [evidence.title] : [];
      },
    ),
  }));
  const selectionLimit = getReasoningCourtroomSelectionLimit(
    caseDefinition,
    progress,
    activeClaim,
  );

  useEffect(() => {
    if (!pressureProfile) return;

    pressureMotion.setValue(0);
    if (!motionEnabled) {
      pressureMotion.setValue(3);
      return;
    }
    Animated.sequence([
      Animated.timing(pressureMotion, {
        toValue: 1,
        duration: witnessPressureState === 'calm' ? 220 : 90,
        useNativeDriver: true,
      }),
      Animated.timing(pressureMotion, {
        toValue: 2,
        duration: witnessPressureState === 'calm' ? 180 : 90,
        useNativeDriver: true,
      }),
      Animated.timing(pressureMotion, {
        toValue: 3,
        duration: witnessPressureState === 'calm' ? 180 : 110,
        useNativeDriver: true,
      }),
    ]).start();
  }, [
    pressureMotion,
    pressureProfile,
    motionEnabled,
    witnessPressureState,
  ]);

  const clearComposer = useCallback(() => {
    setSelectedItemIds([]);
    setSelectedRelationshipId(null);
  }, []);

  const moveStatement = useCallback((amount) => {
    play('tick');
    hapticImpact();
    setFeedback(null);
    clearComposer();
    setStatementIndex((current) => {
      const length = statements.length;
      return (current + amount + length) % length;
    });
  }, [clearComposer, play, statements.length]);

  const swipeResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 12,
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dx < -45) moveStatement(1);
          if (gesture.dx > 45) moveStatement(-1);
        },
      }),
    [moveStatement],
  );

  const pressActiveStatement = () => {
    clearComposer();

    if (!activeClaim) {
      setProgress(pressStatement(progress, activeStatement));
      setFeedback({
        tone: 'neutral',
        title: courtroomPresentation.contextTitle,
        body: activeStatement.pressedText,
      });
      play('reveal');
      hapticImpact('medium');
      return;
    }

    if (claimState === 'cornered') {
      setFeedback({
        tone: 'teal',
        title: courtroomPresentation.completedTitle,
        body: courtroomPresentation.completedText,
      });
      return;
    }

    const result = pressReasoningClaim(
      caseDefinition,
      progress,
      node,
      activeStatement.id,
    );
    setProgress(result.progress);
    // The direct autopsy already shows the changed wording and locked target.
    // Avoid inserting a second explanatory card between the phrase and proof.
    setFeedback(
      breakpointCourtroom
        ? null
        : {
            tone: 'neutral',
            title: courtroomPresentation.pressTitle,
            body: result.alreadyPressed
              ? activeClaim.textByState.pressed
              : courtroomPresentation.pressText,
          },
    );
    play(result.alreadyPressed ? 'tick' : 'reveal');
    hapticImpact(
      result.alreadyPressed
        ? 'light'
        : 'medium',
    );
  };

  const toggleReasoningItem = (itemId) => {
    setFeedback(null);
    if (selectedItemIds.includes(itemId)) {
      setSelectedItemIds(
        selectedItemIds.filter((selectedId) => selectedId !== itemId),
      );
      return;
    }
    if (selectedItemIds.length >= selectionLimit) {
      setFeedback({
        tone: 'danger',
        title: 'Keep the objection focused',
        body: courtroomPresentation.selectionLimitText,
      });
      return;
    }
    setSelectedItemIds([...selectedItemIds, itemId]);
    play('tick');
    hapticImpact();
  };

  const selectRelationship = (relationshipId) => {
    setFeedback(null);
    setSelectedRelationshipId(relationshipId);
    play('tick');
    hapticImpact();
  };

  const presentReasoningArgument = (
    itemIds = selectedItemIds,
    relationshipOverride = null,
  ) => {
    if (!activeClaim || claimState === 'calm') {
      setFeedback({
        tone: 'danger',
        title: courtroomPresentation.pressRequiredTitle,
        body: courtroomPresentation.pressRequiredText,
      });
      play('error');
      return;
    }

    const selectedItems = courtroomItems.filter((item) =>
      itemIds.includes(item.id),
    );
    const relationshipId =
      relationshipOverride ?? selectedRelationshipId;
    const selectedRelationship =
      courtroomPresentation.relationshipOptions.find(
        (option) => option.id === relationshipId,
      ) ?? {
        id: relationshipId,
        label: 'DIRECT EVIDENCE LINK',
        description: 'The proof was applied directly to the targeted words.',
      };
    const result = challengeReasoningClaim(
      caseDefinition,
      progress,
      node,
      activeStatement.id,
      itemIds,
      relationshipId,
    );
    setProgress(result.progress);

    if (result.accepted && result.strength === 'strong') {
      clearComposer();
      play('impact');
      setClaimResult({
        mode: 'reasoning',
        statement: activeStatement,
        claim: activeClaim,
        proofItems: selectedItems,
        relationship: selectedRelationship,
        responseText: result.responseText,
        confidenceChange: result.confidenceChange,
        roundComplete: result.roundComplete,
        presentation: courtroomPresentation,
        pressureReveal: pressureProfile?.reveal ?? null,
        witnessName: witness.name,
        breakpoint: breakpointCourtroom
          ? activeClaim.breakpoint
          : null,
        backdropSource: breakpointCourtroom
          ? caseAssets[activeClaim.breakpoint.backdropAssetId]
          : null,
      });
      return;
    }

    if (result.accepted) {
      clearComposer();
      play('tick');
      hapticImpact('medium');
      setFeedback({
        tone: 'amber',
        title: `${courtroomPresentation.incompleteTitle} · +${result.confidenceChange} confidence`,
        body: result.responseText,
      });
      return;
    }

    play('error');
    hapticImpact('light');
    const feedbackByReason = {
      pressRequired: {
        title: courtroomPresentation.pressRequiredTitle,
        body: courtroomPresentation.pressRequiredText,
      },
      wrongRelationship: {
        title: `${courtroomPresentation.wrongRelationshipTitle} · no penalty`,
        body: courtroomPresentation.wrongRelationshipText,
      },
      wrongClaim: {
        title: `${courtroomPresentation.wrongClaimTitle} · no penalty`,
        body: courtroomPresentation.wrongClaimText,
      },
      irrelevant: {
        title: `${courtroomPresentation.irrelevantTitle} · ${result.confidenceChange} confidence`,
        body: result.repeated
          ? courtroomPresentation.repeatedIrrelevantText
          : courtroomPresentation.irrelevantText,
      },
    };
    setFeedback({
      tone:
        result.reason === 'wrongClaim' ||
        result.reason === 'wrongRelationship'
          ? 'neutral'
          : 'danger',
      ...feedbackByReason[result.reason],
    });
  };

  const presentDirectItem = (itemId) => {
    if (!activeClaim || claimState !== 'pressed') {
      setFeedback({
        tone: 'danger',
        title: courtroomPresentation.pressRequiredTitle,
        body: courtroomPresentation.pressRequiredText,
      });
      play('error');
      return;
    }
    const itemIds = [itemId];
    const relationship = inferReasoningRelationship(
      caseDefinition,
      progress,
      activeClaim,
      itemIds,
    );
    presentReasoningArgument(itemIds, relationship);
  };

  const restCase = () => {
    play('paper');
    const moved = chooseTransition(
      caseDefinition,
      progress,
      node.transitions[0].id,
    );
    setProgress(finalizeVerdict(caseDefinition, moved));
  };

  // Released cases use a short visual boss-fight. The same engine calls below
  // still press and validate claims; only the interaction surface changes.
  if (breakpointCourtroom && activeClaim) {
    return (
      <CourtroomShell
        eyebrow={courtroomPresentation.eyebrow}
        title="Find the contradiction"
        step={4}
        onExit={onExit}
      >
        <ReasoningCourtroomChallenge
          presentation={courtroomPresentation}
          completeCount={claimProgress.completeCount}
          totalCount={claimProgress.totalCount}
          confidence={progress.credibility}
          claim={activeClaim}
          items={courtroomItems}
          breakpoint={activeClaim.breakpoint}
          witness={witness}
          witnessPortraitSource={caseAssets[witness.portraitAssetId]}
          onArmBreakpoint={pressActiveStatement}
          onPresentItem={presentDirectItem}
          onWithdraw={restCase}
        />
      </CourtroomShell>
    );
  }

  return (
    <CourtroomShell
      eyebrow={courtroomPresentation.eyebrow}
      title={witness.name}
      step={4}
      onExit={onExit}
    >
      <InfoPanel
        title={courtroomPresentation.instructionTitle}
        tone="amber"
      >
        {courtroomPresentation.instructionText}
      </InfoPanel>

      <View style={styles.credibilityCard}>
        <View style={styles.credibilityTop}>
          <Text style={styles.credibilityLabel}>JUDGE’S CONFIDENCE</Text>
          <Text
            style={[
              styles.credibilityValue,
              progress.credibility <= 20 &&
                styles.credibilityValueDanger,
            ]}
          >
            {progress.credibility}
          </Text>
        </View>
        <Meter
          label="How strongly your reasoning supports the defence"
          value={progress.credibility}
          tone={progress.credibility <= 20 ? 'danger' : 'teal'}
          showValue={false}
        />
      </View>

      <Animated.View
        style={[
          styles.testimonyStage,
          pressureProfile && {
            transform: [
              {
                translateX: pressureMotion.interpolate({
                  inputRange: [0, 1, 2, 3],
                  outputRange:
                    witnessPressureState === 'calm'
                      ? [0, 0, 0, 0]
                      : [0, -7, 5, 0],
                }),
              },
              {
                scale: pressureMotion.interpolate({
                  inputRange: [0, 1, 2, 3],
                  outputRange:
                    witnessPressureState === 'calm'
                      ? [0.985, 1, 1, 1]
                      : [1, 1.012, 0.996, 1],
                }),
              },
            ],
          },
          witnessPressureState === 'pressed' &&
            styles.testimonyStagePressed,
          witnessPressureState === 'cornered' &&
            styles.testimonyStageCornered,
        ]}
      >
        <Image
          accessibilityLabel={`${witness.name}, ${witness.role}`}
          source={caseAssets[witness.portraitAssetId]}
          style={styles.witnessPortrait}
        />
        <View style={styles.witnessGradient} />
        <View style={styles.witnessIdentity}>
          <Text style={styles.witnessRole}>WITNESS</Text>
          <Text style={styles.witnessName}>{witness.name}</Text>
          <Text style={styles.witnessJob}>{witness.role}</Text>
        </View>
        {pressureStatePresentation ? (
          <View
            accessibilityLiveRegion="polite"
            style={[
              styles.witnessPressureBadge,
              witnessPressureState === 'pressed' &&
                styles.witnessPressureBadgePressed,
              witnessPressureState === 'cornered' &&
                styles.witnessPressureBadgeCornered,
            ]}
          >
            <Text style={styles.witnessPressureBadgeKicker}>
              WITNESS PRESSURE
            </Text>
            <Text
              style={[
                styles.witnessPressureBadgeLabel,
                witnessPressureState === 'pressed' &&
                  styles.witnessPressureBadgeLabelPressed,
                witnessPressureState === 'cornered' &&
                  styles.witnessPressureBadgeLabelCornered,
              ]}
            >
              {pressureStatePresentation.label}
            </Text>
            <View style={styles.witnessPressureMeter}>
              {['calm', 'pressed', 'cornered'].map((state, index) => {
                const activeIndex = ['calm', 'pressed', 'cornered'].indexOf(
                  witnessPressureState,
                );
                return (
                  <View
                    key={state}
                    style={[
                      styles.witnessPressureMeterBar,
                      index <= activeIndex &&
                        styles.witnessPressureMeterBarActive,
                      witnessPressureState === 'cornered' &&
                        index <= activeIndex &&
                        styles.witnessPressureMeterBarCornered,
                    ]}
                  />
                );
              })}
            </View>
          </View>
        ) : null}
      </Animated.View>

      {pressureStatePresentation ? (
        <View
          accessibilityLiveRegion="polite"
          style={[
            styles.witnessReactionCard,
            witnessPressureState === 'pressed' &&
              styles.witnessReactionCardPressed,
            witnessPressureState === 'cornered' &&
              styles.witnessReactionCardCornered,
          ]}
        >
          <Text style={styles.witnessReactionKicker}>
            LIVE COURTROOM READ
          </Text>
          <Text style={styles.witnessReactionText}>
            {pressureStatePresentation.reaction}
          </Text>
        </View>
      ) : null}

      <View
        {...swipeResponder.panHandlers}
        accessibilityLabel={`Statement ${statementIndex + 1} of ${statements.length}`}
        style={styles.statementCard}
      >
        <View style={styles.reasoningStatementHeader}>
          <Text
            style={[
              styles.reasoningStatementKind,
              activeClaim && styles.reasoningStatementKindClaim,
            ]}
          >
            {activeClaim ? 'CHALLENGEABLE CLAIM' : 'CONTEXT'}
          </Text>
          {activeClaim ? (
            <Text
              style={[
                styles.reasoningClaimState,
                claimState === 'cornered' &&
                  styles.reasoningClaimStateCornered,
              ]}
            >
              {claimState.toUpperCase()}
            </Text>
          ) : null}
        </View>
        <Text style={styles.statementQuote}>“</Text>
        <Text style={styles.statementText}>{statementText}</Text>
        <Text style={styles.statementQuoteEnd}>”</Text>
        <View style={styles.statementCounterRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous statement"
            onPress={() => moveStatement(-1)}
            style={styles.statementArrow}
          >
            <Text style={styles.statementArrowText}>‹</Text>
          </Pressable>
          <Text style={styles.statementCounter}>
            STATEMENT {statementIndex + 1} / {statements.length}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next statement"
            onPress={() => moveStatement(1)}
            style={styles.statementArrow}
          >
            <Text style={styles.statementArrowText}>›</Text>
          </Pressable>
        </View>
      </View>

      <CaseButton
        label={
          !activeClaim
            ? 'Press for context'
            : claimState === 'cornered'
              ? 'Claim defeated'
              : claimState === 'pressed'
                ? 'Claim pressed'
                : 'Press this claim'
        }
        variant="secondary"
        onPress={pressActiveStatement}
      />

      {feedback ? (
        <InfoPanel
          title={feedback.title}
          tone={feedback.tone}
          style={styles.testimonyFeedback}
        >
          {feedback.body}
        </InfoPanel>
      ) : null}

      <ReasoningCourtroomChallenge
        presentation={courtroomPresentation}
        completeCount={claimProgress.completeCount}
        totalCount={claimProgress.totalCount}
        claim={activeClaim}
        claimState={claimState}
        items={courtroomItems}
        selectedItemIds={selectedItemIds}
        selectedRelationshipId={selectedRelationshipId}
        onToggleItem={toggleReasoningItem}
        onSelectRelationship={selectRelationship}
      />

      {activeClaim &&
      claimState === 'pressed' ? (
        <CaseButton
          label={courtroomPresentation.presentLabel}
          disabled={
            selectedItemIds.length === 0 || !selectedRelationshipId
          }
          onPress={() => presentReasoningArgument()}
        />
      ) : null}

      <Pressable
        accessibilityRole="button"
        onPress={restCase}
        style={styles.restCaseButton}
      >
        <Text style={styles.restCaseText}>
          End questioning now and let the judge decide
        </Text>
      </Pressable>
    </CourtroomShell>
  );
}

// Select the contract from case data rather than from a case ID.
function TestimonyPhase(props) {
  const node = getCurrentCourtroomNode(
    props.caseDefinition,
    props.progress,
  );
  const courtroomPresentation = getReasoningCourtroomPresentation(
    props.caseDefinition,
    node.id,
  );

  if (courtroomPresentation) {
    return (
      <ReasoningTestimonyPhase
        {...props}
        courtroomPresentation={courtroomPresentation}
      />
    );
  }

  return <LegacyTestimonyPhase {...props} />;
}

function ClaimChallenged({ result, onContinue, onExit }) {
  const { play } = useCourtroomSfx();
  const { emit } = useCourtroomFeedback();
  const feedbackFired = useRef(false);

  useEffect(() => {
    if (feedbackFired.current) return;
    feedbackFired.current = true;
    emit('objectionSustained');
  }, [emit]);

  return (
    <CourtroomShell
      eyebrow="The witness story cracks"
      title="You broke the lie"
      step={4}
      onExit={onExit}
      footer={
        <CaseButton
          label="Tell the judge what happened"
          onPress={() => {
            play('paper');
            onContinue();
          }}
        />
      }
    >
      <MotionReveal
        style={styles.challengeMark}
        triggerKey={result.statement.id}
        variant="slam"
      >
        <View style={styles.challengeRing}>
          <Text style={styles.challengeSymbol}>§</Text>
        </View>
        <Text style={styles.challengeEyebrow}>STORY BROKEN</Text>
        <Text style={styles.challengeStatement}>
          {result.statement.text}
        </Text>
      </MotionReveal>

      <View style={styles.challengeLink}>
        <View style={styles.challengeLinkNode}>
          <Text style={styles.challengeLinkLabel}>WHAT THE WITNESS SAID</Text>
          <Text style={styles.challengeLinkValue}>
            {result.challenge.witnessClaim}
          </Text>
        </View>
        <Text style={styles.challengeLinkArrow}>↓</Text>
        <View style={[styles.challengeLinkNode, styles.challengeEvidenceNode]}>
          <Text style={styles.challengeLinkLabel}>BROKEN BY YOUR CLUE</Text>
          <Text style={styles.challengeLinkValue}>
            {result.evidence.title}
          </Text>
        </View>
      </View>

      <InfoPanel title="The judge accepts your clue" tone="teal">
        {result.challenge.acceptedText}
      </InfoPanel>
    </CourtroomShell>
  );
}

// Feedback distinguishes strong, incomplete and irrelevant arguments so exploration
// is informative instead of being punished like a one-answer quiz.
function ReasoningClaimChallenged({ result, onContinue, onExit }) {
  const { play } = useCourtroomSfx();
  const { emit, motionEnabled } = useCourtroomFeedback();
  const impactMotion = useRef(new Animated.Value(0)).current;
  const revealMotion = useRef(new Animated.Value(0)).current;
  const feedbackFired = useRef(false);

  useEffect(() => {
    if (feedbackFired.current) return;
    feedbackFired.current = true;
    emit('objectionSustained');
  }, [emit]);

  useEffect(() => {
    impactMotion.stopAnimation();
    revealMotion.stopAnimation();
    if (!motionEnabled) {
      impactMotion.setValue(1);
      revealMotion.setValue(1);
      return undefined;
    }
    impactMotion.setValue(0);
    revealMotion.setValue(0);
    const animation = Animated.sequence([
      Animated.spring(impactMotion, {
        toValue: 1,
        speed: 24,
        bounciness: 9,
        useNativeDriver: true,
      }),
      Animated.timing(revealMotion, {
        toValue: 1,
        duration: 320,
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [impactMotion, motionEnabled, revealMotion]);

  if (result.breakpoint) {
    return (
      <BreakpointImpact
        result={result}
        impactMotion={impactMotion}
        revealMotion={revealMotion}
        onContinue={() => {
          play('paper');
          onContinue();
        }}
        onExit={onExit}
      />
    );
  }

  return (
    <CourtroomShell
      eyebrow="Objection sustained"
      title={result.presentation.strongTitle}
      step={4}
      onExit={onExit}
      footer={
        <CaseButton
          label={
            result.roundComplete
              ? result.presentation.finishLabel
              : result.presentation.continueLabel
          }
          onPress={() => {
            play('paper');
            onContinue();
          }}
        />
      }
    >
      <Animated.View
        style={[
          styles.challengeMark,
          {
            opacity: impactMotion,
            transform: [
              {
                scale: impactMotion.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1.12, 1],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.challengeRing}>
          <Text style={styles.challengeSymbol}>§</Text>
        </View>
        <Text style={styles.challengeEyebrow}>LOGIC ACCEPTED</Text>
        <Text style={styles.challengeStatement}>
          {result.claim.textByState.cornered}
        </Text>
      </Animated.View>

      <View style={styles.challengeLink}>
        <View style={styles.challengeLinkNode}>
          <Text style={styles.challengeLinkLabel}>PRESSED CLAIM</Text>
          <Text style={styles.challengeLinkValue}>
            {result.claim.textByState.pressed}
          </Text>
        </View>
        <View style={styles.reasoningAcceptedRelationship}>
          <View style={styles.reasoningAcceptedLine} />
          <Text style={styles.reasoningAcceptedRelationshipText}>
            {result.relationship.label}
          </Text>
          <View style={styles.reasoningAcceptedLine} />
        </View>
        <View
          style={[
            styles.challengeLinkNode,
            styles.challengeEvidenceNode,
          ]}
        >
          <Text style={styles.challengeLinkLabel}>YOUR PROOF</Text>
          <Text style={styles.challengeLinkValue}>
            {result.proofItems
              .map((item) => item.statement)
              .join(' + ')}
          </Text>
        </View>
      </View>

      <InfoPanel
        title={`Judge’s confidence +${result.confidenceChange}`}
        tone="teal"
      >
        {result.responseText}
      </InfoPanel>

      {result.pressureReveal ? (
        <Animated.View
          accessibilityLiveRegion="polite"
          style={[
            styles.pressureRevealCard,
            {
              opacity: revealMotion,
              transform: [
                {
                  translateY: revealMotion.interpolate({
                    inputRange: [0, 1],
                    outputRange: [24, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.pressureRevealKicker}>
            {result.pressureReveal.kicker}
          </Text>
          <Text style={styles.pressureRevealWitness}>
            {result.witnessName}
          </Text>
          <Text style={styles.pressureRevealTitle}>
            {result.pressureReveal.title}
          </Text>
          <Text style={styles.pressureRevealText}>
            {result.pressureReveal.text}
          </Text>
        </Animated.View>
      ) : null}
    </CourtroomShell>
  );
}


export {
  ClaimChallenged,
  ReasoningClaimChallenged,
  StrategyPhase,
  TestimonyPhase,
};
