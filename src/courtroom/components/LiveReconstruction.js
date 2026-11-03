/**
 * Module: src/courtroom/components/LiveReconstruction.js
 *
 * Turns the generic reconstruction contract into a tap-only scene simulation.
 * The component owns presentation animation only; the shared engine still owns
 * placement, proof validation, seeded outcomes and save-state transitions.
 */
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  CaseButton,
  InfoPanel,
  courtroomColors,
} from './CourtroomUI';
import { MotionReveal } from './CourtroomFeedback';

const RUN_STEP_MS = 430;

function getSceneAssetId(simulation, scenarioPackageId) {
  return (
    simulation.sceneAssetIdByScenario?.[scenarioPackageId] ??
    simulation.sceneAssetId
  );
}

function stationPosition(index, stationCount) {
  // Keep the final station above the fixed run readout. This geometry supports
  // both four- and five-point cases without overlapping either touch target.
  const usableHeight = 56;
  const top = stationCount === 1
    ? 38
    : 6 + (usableHeight * index) / (stationCount - 1);
  return index % 2 === 0
    ? { left: '4%', top: `${top}%` }
    : { right: '4%', top: `${top}%` };
}

function formatProofToken(item) {
  if (item.tokenLabel) return item.tokenLabel;
  const words = item.statement.split(/\s+/).filter(Boolean);
  return words.slice(0, 5).join(' ').replace(/[.;:,]$/, '');
}

function SimulationStation({
  index,
  slot,
  eventCard,
  selectedEventCardId,
  active,
  incorrect,
  sequenceComplete,
  proofState,
  focused,
  running,
  onSelectEvent,
  onPlaceEvent,
  onFocusEvent,
}) {
  const isTarget = Boolean(selectedEventCardId) && !sequenceComplete;
  const handlePress = () => {
    if (sequenceComplete && eventCard) {
      onFocusEvent(eventCard.id);
      return;
    }
    if (selectedEventCardId) {
      onPlaceEvent(slot.id);
      return;
    }
    if (eventCard) onSelectEvent(eventCard.id);
  };
  const accessibilityLabel = sequenceComplete
    ? `${slot.simulationLabel ?? slot.label}. ${proofState.label}`
    : selectedEventCardId
      ? `Place selected action at ${slot.simulationLabel ?? slot.label}`
      : eventCard
        ? `Select placed action at ${slot.simulationLabel ?? slot.label}: ${eventCard.label}`
        : `Empty scene point: ${slot.simulationLabel ?? slot.label}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{
        disabled: running || (!eventCard && !selectedEventCardId),
        selected: focused,
      }}
      disabled={running || (!eventCard && !selectedEventCardId)}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.station,
        stationPosition(index, proofState.stationCount),
        eventCard && styles.stationFilled,
        isTarget && styles.stationTarget,
        active && styles.stationActive,
        incorrect && styles.stationIncorrect,
        proofState.satisfied && styles.stationProved,
        proofState.partial && styles.stationPartial,
        focused && styles.stationFocused,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.stationBadge}>
        <Text style={styles.stationIcon}>
          {slot.simulationIcon ?? String(index + 1).padStart(2, '0')}
        </Text>
      </View>
      <View style={styles.stationCopy}>
        <Text style={styles.stationLabel} numberOfLines={1}>
          {slot.simulationLabel ?? slot.label}
        </Text>
        <Text
          style={[
            styles.stationAction,
            !eventCard && styles.stationEmpty,
          ]}
          numberOfLines={2}
        >
          {eventCard?.simulationLabel ??
            eventCard?.label ??
            (isTarget ? 'TAP TO PLACE' : 'EMPTY')}
        </Text>
        {sequenceComplete ? (
          <Text
            style={[
              styles.stationProof,
              proofState.satisfied && styles.stationProofComplete,
            ]}
          >
            {proofState.label}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

function TheoryToken({ eventCard, selected, placed, disabled, onSelect }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${selected ? 'Deselect' : 'Select'} action: ${eventCard.label}`}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={() => onSelect(eventCard.id)}
      style={({ pressed }) => [
        styles.theoryToken,
        placed && styles.theoryTokenPlaced,
        selected && styles.theoryTokenSelected,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.theoryTokenIcon}>
        {eventCard.simulationIcon ?? '◆'}
      </Text>
      <View style={styles.theoryTokenCopy}>
        <Text style={styles.theoryTokenState}>
          {selected ? 'IN HAND' : placed ? 'ON SCENE' : 'ACTION'}
        </Text>
        <Text style={styles.theoryTokenText} numberOfLines={2}>
          {eventCard.simulationLabel ?? eventCard.label}
        </Text>
      </View>
    </Pressable>
  );
}

function ProofToken({ item, selected, disabled, onToggle }) {
  const kindLabel = item.kind === 'conclusion' ? 'DEDUCTION' : 'CLUE';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${selected ? 'Detach' : 'Attach'} ${kindLabel.toLowerCase()}: ${item.statement}`}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={() => onToggle(item.id)}
      style={({ pressed }) => [
        styles.proofToken,
        item.kind === 'conclusion' && styles.proofTokenConclusion,
        selected && styles.proofTokenSelected,
        disabled && styles.proofTokenDisabled,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.proofTokenKind}>{kindLabel}</Text>
      <Text style={styles.proofTokenText} numberOfLines={2}>
        {formatProofToken(item)}
      </Text>
      <Text style={styles.proofTokenAction}>
        {selected ? 'LINKED ✓' : 'LINK +'}
      </Text>
    </Pressable>
  );
}

function FiledTheory({ presentation, summary, onHearVerdict }) {
  return (
    <View accessibilityLiveRegion="polite">
      <InfoPanel title={presentation.submittedTitle} tone="teal">
        {presentation.submittedText}
      </InfoPanel>
      <MotionReveal
        style={styles.filedCard}
        triggerKey={presentation.submittedTitle}
        variant="slam"
      >
        <Text style={styles.filedKicker}>
          {presentation.submittedKicker}
        </Text>
        <Text style={styles.filedTitle}>
          {presentation.submittedSummaryTitle}
        </Text>
        <View style={styles.filedStats}>
          <View style={styles.filedStat}>
            <Text style={styles.filedStatValue}>
              {summary.correctEventCount}/{summary.eventTotal}
            </Text>
            <Text style={styles.filedStatLabel}>SCENE ACTIONS</Text>
          </View>
          <View style={styles.filedDivider} />
          <View style={styles.filedStat}>
            <Text style={styles.filedStatValue}>
              {summary.satisfiedEvidenceLinkCount}/
              {summary.evidenceLinkTotal}
            </Text>
            <Text style={styles.filedStatLabel}>PROOF LOCKS</Text>
          </View>
        </View>
        <Text style={styles.filedText}>
          {presentation.submittedSummaryText}
        </Text>
      </MotionReveal>
      <CaseButton
        label={presentation.verdictActionLabel}
        onPress={onHearVerdict}
      />
    </View>
  );
}

export function LiveReconstruction({
  presentation,
  caseAssets,
  scenarioPackageId,
  slots,
  eventCards,
  items,
  placementBySlotId,
  attachedItemIdsByEventCardId,
  selectedEventCardId,
  focusedEventCardId,
  sequenceComplete,
  sequenceFeedback,
  submitted,
  summary,
  onSelectEvent,
  onPlaceEvent,
  onCheckSequence,
  onFocusEvent,
  onToggleProof,
  onSubmit,
  onHearVerdict,
}) {
  const simulation = presentation.simulation;
  const eventById = useMemo(
    () => new Map(eventCards.map((eventCard) => [eventCard.id, eventCard])),
    [eventCards],
  );
  const evidenceLinkByEventId = useMemo(
    () => new Map(
      summary.evidenceLinks.map((link) => [link.eventCardId, link]),
    ),
    [summary.evidenceLinks],
  );
  const satisfiedLinkIds = new Set(summary.satisfiedEvidenceLinkIds);
  const correctEventIds = new Set(summary.correctEventCardIds);
  const placedEventIds = new Set(Object.values(placementBySlotId));
  const sceneAssetId = getSceneAssetId(simulation, scenarioPackageId);
  const sceneSource = caseAssets?.[sceneAssetId];
  const [runMode, setRunMode] = useState(null);
  const [activeStationIndex, setActiveStationIndex] = useState(-1);
  const [lastRunFailed, setLastRunFailed] = useState(false);
  const runTimers = useRef([]);
  const placedCount = placedEventIds.size;
  const allPlaced = placedCount === slots.length;
  const focusedEvent = eventById.get(focusedEventCardId);
  const focusedLink = focusedEvent
    ? evidenceLinkByEventId.get(focusedEvent.id)
    : null;

  const clearRunTimers = () => {
    runTimers.current.forEach((timer) => clearTimeout(timer));
    runTimers.current = [];
  };

  useEffect(() => clearRunTimers, []);

  const runTheory = (mode) => {
    if (runMode) return;
    // Playback evaluates the currently displayed snapshot. Editing is locked
    // until it finishes so a delayed callback cannot restore an older theory.
    clearRunTimers();
    setRunMode(mode);
    setLastRunFailed(false);
    setActiveStationIndex(0);

    slots.forEach((slot, index) => {
      const timer = setTimeout(() => {
        if (index < slots.length - 1) {
          setActiveStationIndex(index + 1);
          return;
        }
        setActiveStationIndex(-1);
        setRunMode(null);
        if (mode === 'sequence') {
          const result = onCheckSequence();
          setLastRunFailed(!result?.complete);
          return;
        }
        onSubmit();
      }, RUN_STEP_MS * (index + 1));
      runTimers.current.push(timer);
    });
  };

  if (submitted) {
    return (
      <FiledTheory
        presentation={presentation}
        summary={summary}
        onHearVerdict={onHearVerdict}
      />
    );
  }

  return (
    <>
      <View style={styles.introRow}>
        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveBadgeText}>LIVE RECONSTRUCTION</Text>
        </View>
        <Text style={styles.introProgress}>
          {sequenceComplete ? 'PROVE' : 'BUILD'} ·{' '}
          {sequenceComplete
            ? `${summary.satisfiedEvidenceLinkCount}/${summary.evidenceLinkTotal}`
            : `${placedCount}/${slots.length}`}
        </Text>
      </View>

      <Text style={styles.liveTitle}>
        {sequenceComplete
          ? simulation.proofTitle
          : simulation.boardTitle}
      </Text>
      <Text style={styles.liveInstruction}>
        {sequenceComplete
          ? simulation.proofInstruction
          : simulation.boardInstruction}
      </Text>

      <View style={styles.sceneFrame}>
        {sceneSource ? (
          <ImageBackground
            accessibilityLabel={simulation.sceneAccessibilityLabel}
            imageStyle={styles.sceneImage}
            resizeMode="cover"
            source={sceneSource}
            style={styles.scene}
          >
            <View style={styles.sceneShade} />
            <View style={styles.causalLine} />
            {slots.map((slot, index) => {
              const eventCard = eventById.get(
                placementBySlotId[slot.id],
              );
              const evidenceLink = eventCard
                ? evidenceLinkByEventId.get(eventCard.id)
                : null;
              const attachedCount = eventCard
                ? (
                    attachedItemIdsByEventCardId[eventCard.id] ?? []
                  ).length
                : 0;
              const requiredCount = evidenceLink?.itemIds.length ?? 1;
              const satisfied = evidenceLink
                ? satisfiedLinkIds.has(evidenceLink.id)
                : false;
              const proofState = {
                label: satisfied
                  ? 'PROOF LOCKED'
                  : `${attachedCount}/${requiredCount} PROOF`,
                partial: attachedCount > 0 && !satisfied,
                satisfied,
                stationCount: slots.length,
              };
              return (
                <SimulationStation
                  key={slot.id}
                  index={index}
                  slot={slot}
                  eventCard={eventCard}
                  selectedEventCardId={selectedEventCardId}
                  active={activeStationIndex === index}
                  incorrect={
                    lastRunFailed &&
                    eventCard &&
                    !correctEventIds.has(eventCard.id)
                  }
                  sequenceComplete={sequenceComplete}
                  proofState={proofState}
                  focused={focusedEventCardId === eventCard?.id}
                  running={Boolean(runMode)}
                  onSelectEvent={onSelectEvent}
                  onPlaceEvent={onPlaceEvent}
                  onFocusEvent={onFocusEvent}
                />
              );
            })}
            <View style={styles.runReadout}>
              <Text style={styles.runReadoutLabel}>
                {runMode
                  ? simulation.runningLabel
                  : sequenceComplete
                    ? simulation.proofReadoutLabel
                    : simulation.readyLabel}
              </Text>
              <Text style={styles.runReadoutText} numberOfLines={2}>
                {runMode
                  ? slots[activeStationIndex]?.label ??
                    simulation.runningLabel
                  : sequenceComplete
                    ? `${summary.satisfiedEvidenceLinkCount} proof locks hold`
                    : `${placedCount} actions wired into the scene`}
              </Text>
            </View>
          </ImageBackground>
        ) : (
          <View style={[styles.scene, styles.sceneFallback]}>
            <Text style={styles.sceneFallbackText}>
              {simulation.sceneAccessibilityLabel}
            </Text>
          </View>
        )}
      </View>

      {!sequenceComplete ? (
        <>
          <Text style={styles.sectionLabel}>
            {simulation.piecesLabel}
          </Text>
          <View style={styles.tokenGrid}>
            {eventCards.map((eventCard) => (
              <TheoryToken
                key={eventCard.id}
                eventCard={eventCard}
                selected={selectedEventCardId === eventCard.id}
                placed={placedEventIds.has(eventCard.id)}
                disabled={Boolean(runMode)}
                onSelect={onSelectEvent}
              />
            ))}
          </View>
          {selectedEventCardId ? (
            <MotionReveal
              style={styles.selectionRail}
              triggerKey={selectedEventCardId}
              variant="pop"
            >
              <Text style={styles.selectionRailLabel}>ACTION ARMED</Text>
              <Text style={styles.selectionRailText}>
                Tap the point in the scene where this action belongs.
              </Text>
            </MotionReveal>
          ) : null}
          {sequenceFeedback ? (
            <MotionReveal
              triggerKey={`${sequenceFeedback.complete}:${sequenceFeedback.text}`}
              variant={sequenceFeedback.complete ? 'slam' : 'rise'}
            >
              <InfoPanel
                title={
                  sequenceFeedback.complete
                    ? simulation.successTitle
                    : simulation.failureTitle
                }
                tone={sequenceFeedback.complete ? 'teal' : 'danger'}
              >
                {sequenceFeedback.text}
              </InfoPanel>
            </MotionReveal>
          ) : null}
          <CaseButton
            disabled={!allPlaced || Boolean(runMode)}
            label={runMode ? simulation.runningLabel : simulation.runLabel}
            onPress={() => runTheory('sequence')}
          />
        </>
      ) : (
        <>
          <View style={styles.proofFocus}>
            <Text style={styles.proofFocusLabel}>
              {focusedEvent ? 'PROVING THIS ACTION' : 'CHOOSE A SCENE POINT'}
            </Text>
            <Text style={styles.proofFocusText}>
              {focusedEvent?.simulationLabel ??
                focusedEvent?.label ??
                simulation.chooseProofTargetText}
            </Text>
            {focusedLink ? (
              <Text style={styles.proofFocusRequirement}>
                Lock {focusedLink.itemIds.length}{' '}
                {focusedLink.itemIds.length === 1 ? 'finding' : 'findings'}
                {' '}to prove it.
              </Text>
            ) : null}
          </View>
          <Text style={styles.sectionLabel}>
            {simulation.proofPiecesLabel}
          </Text>
          <View style={styles.proofGrid}>
            {items.map((item) => (
              <ProofToken
                key={item.id}
                item={item}
                disabled={!focusedEvent || Boolean(runMode)}
                selected={Boolean(
                  focusedEvent &&
                  (
                    attachedItemIdsByEventCardId[focusedEvent.id] ?? []
                  ).includes(item.id)
                )}
                onToggle={onToggleProof}
              />
            ))}
          </View>
          {summary.attachedCount === 0 ? (
            <Text style={styles.proofWarning}>
              {presentation.minimumProofText}
            </Text>
          ) : summary.satisfiedEvidenceLinkCount <
            summary.evidenceLinkTotal ? (
            <Text style={styles.proofWarning}>
              You may run the theory now, but every unlocked point is a weakness
              the prosecution can attack.
            </Text>
          ) : (
            <Text style={styles.proofComplete}>
              Every scene action is locked to evidence. Run the final theory.
            </Text>
          )}
          <CaseButton
            disabled={summary.attachedCount === 0 || Boolean(runMode)}
            label={
              runMode
                ? simulation.runningLabel
                : simulation.runProofLabel
            }
            onPress={() => runTheory('proof')}
          />
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  introRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 4,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: courtroomColors.teal,
    backgroundColor: '#0D2625',
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: courtroomColors.teal,
  },
  liveBadgeText: {
    color: courtroomColors.teal,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  introProgress: {
    color: courtroomColors.muted,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  liveTitle: {
    color: courtroomColors.text,
    fontSize: 24,
    lineHeight: 29,
    fontWeight: '900',
    marginTop: 14,
  },
  liveInstruction: {
    color: courtroomColors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
    marginBottom: 14,
  },
  sceneFrame: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    aspectRatio: 0.72,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#5F4A26',
    overflow: 'hidden',
    backgroundColor: '#111722',
  },
  scene: { flex: 1, position: 'relative' },
  sceneImage: { borderRadius: 22 },
  sceneShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(3, 8, 15, 0.57)',
  },
  sceneFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  sceneFallbackText: {
    color: courtroomColors.muted,
    textAlign: 'center',
  },
  causalLine: {
    position: 'absolute',
    left: '49.7%',
    top: '8%',
    bottom: '22%',
    width: 2,
    backgroundColor: 'rgba(255, 184, 67, 0.35)',
  },
  station: {
    position: 'absolute',
    width: '68%',
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderRadius: 15,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(179, 188, 208, 0.62)',
    backgroundColor: 'rgba(8, 14, 25, 0.92)',
    padding: 9,
  },
  stationFilled: {
    borderStyle: 'solid',
    borderColor: '#86652D',
    backgroundColor: 'rgba(28, 22, 12, 0.95)',
  },
  stationTarget: {
    borderStyle: 'solid',
    borderColor: courtroomColors.amber,
    backgroundColor: 'rgba(70, 47, 10, 0.97)',
  },
  stationActive: {
    borderWidth: 3,
    borderColor: '#FFF0C9',
    backgroundColor: '#5B3C09',
  },
  stationIncorrect: {
    borderWidth: 2,
    borderColor: '#E6787F',
    backgroundColor: 'rgba(65, 25, 31, 0.97)',
  },
  stationFocused: { borderWidth: 3, borderColor: courtroomColors.teal },
  stationPartial: { borderColor: courtroomColors.amber },
  stationProved: {
    borderColor: courtroomColors.teal,
    backgroundColor: 'rgba(8, 49, 45, 0.96)',
  },
  stationBadge: {
    width: 37,
    height: 37,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#80612D',
    backgroundColor: '#20190C',
  },
  stationIcon: {
    color: courtroomColors.amber,
    fontSize: 10,
    fontWeight: '900',
  },
  stationCopy: { flex: 1, minWidth: 0 },
  stationLabel: {
    color: courtroomColors.muted,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  stationAction: {
    color: courtroomColors.text,
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '900',
    marginTop: 2,
  },
  stationEmpty: { color: '#9CA6B9' },
  stationProof: {
    color: courtroomColors.amber,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.7,
    marginTop: 3,
  },
  stationProofComplete: { color: courtroomColors.teal },
  runReadout: {
    position: 'absolute',
    left: '4%',
    right: '4%',
    bottom: '3.5%',
    minHeight: 66,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#53627A',
    backgroundColor: 'rgba(7, 12, 21, 0.96)',
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  runReadoutLabel: {
    color: courtroomColors.teal,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 1,
  },
  runReadoutText: {
    color: courtroomColors.text,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '800',
    marginTop: 3,
  },
  sectionLabel: {
    color: courtroomColors.amber,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginTop: 17,
    marginBottom: 9,
  },
  tokenGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  theoryToken: {
    flexGrow: 1,
    flexBasis: '47%',
    maxWidth: '100%',
    minWidth: 138,
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#4D5566',
    backgroundColor: '#121925',
    padding: 10,
  },
  theoryTokenPlaced: { opacity: 0.58 },
  theoryTokenSelected: {
    opacity: 1,
    borderWidth: 2,
    borderColor: courtroomColors.amber,
    backgroundColor: courtroomColors.amberSoft,
  },
  theoryTokenIcon: {
    width: 27,
    color: courtroomColors.amber,
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
  },
  theoryTokenCopy: { flex: 1, minWidth: 0 },
  theoryTokenState: {
    color: courtroomColors.muted,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  theoryTokenText: {
    color: courtroomColors.text,
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '800',
    marginTop: 3,
  },
  selectionRail: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: courtroomColors.amber,
    backgroundColor: courtroomColors.amberSoft,
    padding: 11,
    marginTop: 12,
  },
  selectionRailLabel: {
    color: courtroomColors.amber,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  selectionRailText: {
    color: courtroomColors.text,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  proofFocus: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: courtroomColors.teal,
    backgroundColor: '#0D2524',
    padding: 13,
    marginTop: 15,
  },
  proofFocusLabel: {
    color: courtroomColors.teal,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  proofFocusText: {
    color: courtroomColors.text,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '900',
    marginTop: 4,
  },
  proofFocusRequirement: {
    color: courtroomColors.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },
  proofGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  proofToken: {
    flexGrow: 1,
    flexBasis: '47%',
    minWidth: 138,
    minHeight: 91,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#43506A',
    backgroundColor: '#111A28',
    padding: 11,
  },
  proofTokenConclusion: { borderColor: '#6A542C' },
  proofTokenSelected: {
    borderWidth: 2,
    borderColor: courtroomColors.teal,
    backgroundColor: '#0D302D',
  },
  proofTokenDisabled: { opacity: 0.45 },
  proofTokenKind: {
    color: courtroomColors.muted,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  proofTokenText: {
    color: courtroomColors.text,
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '800',
    marginTop: 5,
  },
  proofTokenAction: {
    color: courtroomColors.teal,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginTop: 7,
  },
  proofWarning: {
    color: courtroomColors.amber,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 12,
  },
  proofComplete: {
    color: courtroomColors.teal,
    fontSize: 10,
    lineHeight: 15,
    fontWeight: '800',
    marginTop: 12,
  },
  filedCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: courtroomColors.teal,
    backgroundColor: '#0D2725',
    padding: 17,
    marginTop: 16,
    marginBottom: 16,
  },
  filedKicker: {
    color: courtroomColors.teal,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  filedTitle: {
    color: courtroomColors.text,
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '900',
    marginTop: 5,
  },
  filedStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 13,
  },
  filedStat: { flex: 1 },
  filedStatValue: {
    color: courtroomColors.teal,
    fontSize: 23,
    fontWeight: '900',
  },
  filedStatLabel: {
    color: courtroomColors.muted,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  filedDivider: {
    width: 1,
    height: 48,
    backgroundColor: '#2D6761',
    marginHorizontal: 12,
  },
  filedText: {
    color: courtroomColors.muted,
    fontSize: 11,
    lineHeight: 17,
  },
  pressed: { opacity: 0.76 },
});
