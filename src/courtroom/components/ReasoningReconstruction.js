/**
 * Module: src/courtroom/components/ReasoningReconstruction.js
 *
 * Renders timeline ordering and proof attachment for the player-created closing theory.
 * Every required action is tap-based so the interaction cannot fight a phone scroll view.
 */
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  CaseButton,
  InfoPanel,
  courtroomColors,
} from './CourtroomUI';
import { MotionReveal } from './CourtroomFeedback';
import { LiveReconstruction } from './LiveReconstruction';

function EventCard({ eventCard, selected, placed, onSelect }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${selected ? 'Deselect' : 'Select'} event: ${eventCard.label}`}
      accessibilityState={{ selected }}
      onPress={() => onSelect(eventCard.id)}
      style={({ pressed }) => [
        styles.eventCard,
        placed && styles.eventCardPlaced,
        selected && styles.eventCardSelected,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.cardTopRow}>
        <Text style={styles.eventCardKicker}>
          {placed ? 'ON TIMELINE' : 'EVENT CARD'}
        </Text>
        <View
          style={[
            styles.cardPin,
            selected && styles.cardPinSelected,
          ]}
        >
          <Text
            style={[
              styles.cardPinText,
              selected && styles.cardPinTextSelected,
            ]}
          >
            {selected ? '✓' : '+'}
          </Text>
        </View>
      </View>
      <Text style={styles.eventCardText}>{eventCard.label}</Text>
    </Pressable>
  );
}

function TimelineSlot({
  index,
  slot,
  eventCard,
  selectedEventCardId,
  onSelectEvent,
  onPlaceEvent,
}) {
  const hasSelectedEvent = Boolean(selectedEventCardId);
  const handlePress = () => {
    if (hasSelectedEvent) {
      onPlaceEvent(slot.id);
      return;
    }
    if (eventCard) onSelectEvent(eventCard.id);
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        hasSelectedEvent
          ? `Place selected event in ${slot.label}`
          : eventCard
            ? `Select placed event from ${slot.label}: ${eventCard.label}`
            : `Empty timeline position: ${slot.label}`
      }
      accessibilityState={{ disabled: !hasSelectedEvent && !eventCard }}
      disabled={!hasSelectedEvent && !eventCard}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.timelineSlot,
        eventCard && styles.timelineSlotFilled,
        hasSelectedEvent && styles.timelineSlotTarget,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.slotNumber}>
        <Text style={styles.slotNumberText}>
          {String(index + 1).padStart(2, '0')}
        </Text>
      </View>
      <View style={styles.slotCopy}>
        <Text style={styles.slotLabel}>{slot.label}</Text>
        <Text
          style={[
            styles.slotEventText,
            !eventCard && styles.slotEmptyText,
          ]}
        >
          {eventCard?.label ?? 'Place an event here'}
        </Text>
      </View>
      <Text style={styles.slotAction}>
        {hasSelectedEvent ? 'PLACE' : eventCard ? 'MOVE' : ''}
      </Text>
    </Pressable>
  );
}

function ProofTarget({
  index,
  eventCard,
  attachedItems,
  requiredCount,
  satisfied,
  focused,
  onFocus,
}) {
  const attachmentCount = attachedItems.length;
  const requirementLabel = `${attachmentCount}/${requiredCount} ${
    requiredCount === 1 ? 'FINDING' : 'FINDINGS'
  }`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Choose event ${index + 1} for proof: ${eventCard.label}. ${requirementLabel}${satisfied ? ', proof link complete' : ', proof link incomplete'}`}
      accessibilityState={{ selected: focused }}
      onPress={() => onFocus(eventCard.id)}
      style={({ pressed }) => [
        styles.proofTarget,
        focused && styles.proofTargetFocused,
        satisfied && styles.proofTargetSupported,
        attachmentCount > 0 && !satisfied && styles.proofTargetPartial,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.proofTargetHeading}>
        <Text style={styles.proofTargetNumber}>
          {String(index + 1).padStart(2, '0')}
        </Text>
        <Text style={styles.proofTargetState}>
          {satisfied
            ? 'LINK COMPLETE'
            : attachmentCount > 0
              ? requirementLabel
              : `NEEDS ${requiredCount} ${
                  requiredCount === 1 ? 'FINDING' : 'FINDINGS'
                }`}
        </Text>
      </View>
      <Text style={styles.proofTargetEvent}>{eventCard.label}</Text>
      {attachedItems.length > 0 ? (
        <MotionReveal
          style={styles.attachedProof}
          triggerKey={`${eventCard.id}:${attachedItems
            .map((item) => item.id)
            .join(':')}`}
          variant="pop"
        >
          <Text style={styles.attachedProofLabel}>
            {requiredCount === 1 ? 'YOUR FINDING' : 'YOUR FINDINGS'}
          </Text>
          <Text style={styles.attachedProofText}>
            {attachedItems.map((item) => item.statement).join(' + ')}
          </Text>
        </MotionReveal>
      ) : null}
    </Pressable>
  );
}

function ProofCard({ item, selected, onToggle }) {
  const kindLabel =
    item.kind === 'conclusion' ? 'YOUR CONCLUSION' : 'OBSERVATION';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${selected ? 'Detach' : 'Attach'} ${kindLabel.toLowerCase()}: ${item.statement}`}
      accessibilityState={{ selected }}
      onPress={() => onToggle(item.id)}
      style={({ pressed }) => [
        styles.proofCard,
        item.kind === 'conclusion' && styles.proofConclusionCard,
        selected && styles.proofCardSelected,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.cardTopRow}>
        <Text
          style={[
            styles.proofKind,
            item.kind === 'conclusion' && styles.proofConclusionKind,
          ]}
        >
          {kindLabel}
        </Text>
        <View
          style={[
            styles.cardPin,
            selected && styles.cardPinSelected,
          ]}
        >
          <Text
            style={[
              styles.cardPinText,
              selected && styles.cardPinTextSelected,
            ]}
          >
            {selected ? '✓' : '+'}
          </Text>
        </View>
      </View>
      <Text style={styles.proofText}>{item.statement}</Text>
      {item.sourceLabels?.length ? (
        <Text style={styles.proofSource}>
          SOURCE · {item.sourceLabels.join(' + ')}
        </Text>
      ) : null}
    </Pressable>
  );
}

function BuildTimelineReconstruction({
  presentation,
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
  const eventById = new Map(eventCards.map((eventCard) => [
    eventCard.id,
    eventCard,
  ]));
  const itemById = new Map(items.map((item) => [item.id, item]));
  const placedEventIds = new Set(Object.values(placementBySlotId));
  const selectedEvent = eventById.get(selectedEventCardId);
  const focusedEvent = eventById.get(focusedEventCardId);
  const evidenceLinkByEventId = new Map(
    summary.evidenceLinks.map((link) => [link.eventCardId, link]),
  );
  const satisfiedEvidenceLinkIds = new Set(
    summary.satisfiedEvidenceLinkIds,
  );
  const focusedEvidenceLink = focusedEvent
    ? evidenceLinkByEventId.get(focusedEvent.id)
    : null;
  const placedCount = placedEventIds.size;
  const allPlaced = placedCount === slots.length;
  const sequenceInstruction =
    'Tap an event card, then tap the timeline position where it belongs.';
  const evidenceInstruction =
    'Tap a claim, then attach the number of findings shown on its card.';
  const selectedEventHint =
    'Now tap a timeline position. Tap a placed claim whenever you want to move it.';

  if (submitted) {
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
              <Text style={styles.filedStatLabel}>EVENTS IN ORDER</Text>
            </View>
            <View style={styles.filedDivider} />
            <View style={styles.filedStat}>
              <Text style={styles.filedStatValue}>
                {summary.satisfiedEvidenceLinkCount}/{summary.evidenceLinkTotal}
              </Text>
              <Text style={styles.filedStatLabel}>PROOF LINKS</Text>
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

  return (
    <>
      <InfoPanel title={presentation.explanationTitle} tone="amber">
        {presentation.explanation}
      </InfoPanel>

      <View style={styles.phaseHeading}>
        <View style={styles.phaseNumber}>
          <Text style={styles.phaseNumberText}>
            {sequenceComplete ? '02' : '01'}
          </Text>
        </View>
        <View style={styles.phaseCopy}>
          <Text style={styles.phaseKicker}>
            {sequenceComplete
              ? presentation.evidenceKicker
              : presentation.sequenceKicker}
          </Text>
          <Text style={styles.phaseTitle}>
            {sequenceComplete
              ? presentation.evidenceTitle
              : presentation.sequenceTitle}
          </Text>
          <Text style={styles.phaseInstruction}>
            {sequenceComplete
              ? evidenceInstruction
              : sequenceInstruction}
          </Text>
        </View>
      </View>

      {!sequenceComplete ? (
        <>
          <View style={styles.progressLine}>
            <Text style={styles.progressLabel}>
              {presentation.sequenceProgressLabel}
            </Text>
            <Text style={styles.progressValue}>
              {placedCount} / {slots.length}
            </Text>
          </View>

          <View style={styles.timeline}>
            {slots.map((slot, index) => (
              <TimelineSlot
                key={slot.id}
                index={index}
                slot={slot}
                eventCard={eventById.get(placementBySlotId[slot.id])}
                selectedEventCardId={selectedEventCardId}
                onSelectEvent={onSelectEvent}
                onPlaceEvent={onPlaceEvent}
              />
            ))}
          </View>

          {selectedEvent ? (
            <MotionReveal
              style={styles.selectedEventRail}
              triggerKey={selectedEvent.id}
              variant="pop"
            >
              <Text style={styles.selectedEventLabel}>
                {presentation.selectedEventLabel}
              </Text>
              <Text style={styles.selectedEventText}>
                {selectedEvent.label}
              </Text>
              <Text style={styles.selectedEventHint}>
                {selectedEventHint}
              </Text>
            </MotionReveal>
          ) : null}

          <Text style={styles.sectionTitle}>
            {presentation.eventCardsLabel}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.cardTray}
          >
            {eventCards.map((eventCard) => (
              <EventCard
                key={eventCard.id}
                eventCard={eventCard}
                selected={selectedEventCardId === eventCard.id}
                placed={placedEventIds.has(eventCard.id)}
                onSelect={onSelectEvent}
              />
            ))}
          </ScrollView>

          {sequenceFeedback ? (
            <MotionReveal
              triggerKey={`${sequenceFeedback.complete}:${sequenceFeedback.text}`}
              variant={sequenceFeedback.complete ? 'pop' : 'rise'}
            >
              <InfoPanel
                title={
                  sequenceFeedback.complete
                    ? presentation.sequenceCompleteTitle
                    : presentation.sequenceIncompleteTitle
                }
                tone={sequenceFeedback.complete ? 'teal' : 'danger'}
              >
                {sequenceFeedback.text}
              </InfoPanel>
            </MotionReveal>
          ) : null}

          <CaseButton
            disabled={!allPlaced}
            label={presentation.checkSequenceLabel}
            onPress={onCheckSequence}
          />
        </>
      ) : (
        <>
          <View style={styles.proofTimeline}>
            {slots.map((slot, index) => {
              const eventCard = eventById.get(
                placementBySlotId[slot.id],
              );
              const evidenceLink = evidenceLinkByEventId.get(eventCard.id);
              const attachedItems = (
                attachedItemIdsByEventCardId[eventCard.id] ?? []
              ).flatMap((itemId) => {
                const item = itemById.get(itemId);
                return item ? [item] : [];
              });
              return (
                <ProofTarget
                  key={eventCard.id}
                  index={index}
                  eventCard={eventCard}
                  attachedItems={attachedItems}
                  requiredCount={evidenceLink?.itemIds.length ?? 1}
                  satisfied={
                    evidenceLink
                      ? satisfiedEvidenceLinkIds.has(evidenceLink.id)
                      : false
                  }
                  focused={focusedEventCardId === eventCard.id}
                  onFocus={onFocusEvent}
                />
              );
            })}
          </View>

          {focusedEvent ? (
            <MotionReveal
              style={styles.focusRail}
              triggerKey={focusedEvent.id}
              variant="pop"
            >
              <Text style={styles.focusLabel}>
                {presentation.focusedEventLabel}
              </Text>
              <Text style={styles.focusText}>{focusedEvent.label}</Text>
              <Text style={styles.focusRequirement}>
                {focusedEvidenceLink?.itemIds.length === 1
                  ? 'Attach 1 finding to complete this proof link.'
                  : `Attach all ${focusedEvidenceLink?.itemIds.length ?? 1} findings. One finding alone leaves this claim incomplete.`}
              </Text>
            </MotionReveal>
          ) : (
            <InfoPanel title={presentation.chooseEventTitle}>
              {presentation.chooseEventText}
            </InfoPanel>
          )}

          <Text style={styles.sectionTitle}>
            {presentation.proofCardsLabel}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.cardTray}
          >
            {items.map((item) => (
              <ProofCard
                key={item.id}
                item={item}
                selected={
                  focusedEvent
                    ? (
                        attachedItemIdsByEventCardId[
                          focusedEvent.id
                        ] ?? []
                      ).includes(item.id)
                    : false
                }
                onToggle={onToggleProof}
              />
            ))}
          </ScrollView>

          <View style={styles.submitStatus}>
            <Text style={styles.submitStatusLabel}>
              COMPLETE PROOF LINKS
            </Text>
            <Text style={styles.submitStatusValue}>
              {summary.satisfiedEvidenceLinkCount} / {summary.evidenceLinkTotal}
            </Text>
          </View>
          {summary.attachedCount === 0 ? (
            <Text style={styles.submitHint}>
              {presentation.minimumProofText}
            </Text>
          ) : summary.satisfiedEvidenceLinkCount <
            summary.evidenceLinkTotal ? (
            <Text style={styles.submitWarning}>
              You can file early, but incomplete links may cause a mistrial or
              conviction. Recheck cards that do not say LINK COMPLETE.
            </Text>
          ) : (
            <Text style={styles.submitComplete}>
              Every claim has the complete proof combination.
            </Text>
          )}
          <CaseButton
            disabled={summary.attachedCount === 0}
            label={presentation.submitLabel}
            onPress={onSubmit}
          />
        </>
      )}
    </>
  );
}

const reasoningReconstructionRendererById = Object.freeze({
  buildTimeline: BuildTimelineReconstruction,
  liveSimulation: LiveReconstruction,
});

export function ReasoningReconstruction({ presentation, ...props }) {
  const Renderer =
    reasoningReconstructionRendererById[presentation.rendererId];
  if (!Renderer) {
    throw new Error(
      `Unknown reasoning reconstruction renderer: ${presentation.rendererId}`,
    );
  }
  return <Renderer presentation={presentation} {...props} />;
}

const styles = StyleSheet.create({
  phaseHeading: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
    marginBottom: 16,
  },
  phaseNumber: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: courtroomColors.amber,
  },
  phaseNumberText: {
    color: '#1B1206',
    fontSize: 11,
    fontWeight: '900',
  },
  phaseCopy: { flex: 1 },
  phaseKicker: {
    color: courtroomColors.amber,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.3,
  },
  phaseTitle: {
    color: courtroomColors.text,
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '900',
    marginTop: 2,
  },
  phaseInstruction: {
    color: courtroomColors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  progressLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  progressLabel: {
    color: courtroomColors.muted,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  progressValue: {
    color: courtroomColors.teal,
    fontSize: 14,
    fontWeight: '900',
  },
  timeline: { gap: 9, marginBottom: 14 },
  timelineSlot: {
    minHeight: 82,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: 17,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#574A39',
    backgroundColor: '#15130F',
    padding: 12,
  },
  timelineSlotFilled: {
    borderStyle: 'solid',
    borderColor: '#745B2D',
    backgroundColor: '#1A160E',
  },
  timelineSlotTarget: {
    borderStyle: 'solid',
    borderColor: courtroomColors.amber,
    backgroundColor: courtroomColors.amberSoft,
  },
  slotNumber: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#685636',
  },
  slotNumberText: {
    color: courtroomColors.amber,
    fontSize: 9,
    fontWeight: '900',
  },
  slotCopy: { flex: 1 },
  slotLabel: {
    color: courtroomColors.muted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.05,
    textTransform: 'uppercase',
  },
  slotEventText: {
    color: courtroomColors.text,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '800',
    marginTop: 4,
  },
  slotEmptyText: { color: '#716B60', fontWeight: '600' },
  slotAction: {
    color: courtroomColors.teal,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  selectedEventRail: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: courtroomColors.amber,
    backgroundColor: courtroomColors.amberSoft,
    padding: 13,
    marginBottom: 14,
  },
  selectedEventLabel: {
    color: courtroomColors.amber,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  selectedEventText: {
    color: courtroomColors.text,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
    marginTop: 4,
  },
  selectedEventHint: {
    color: courtroomColors.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 5,
  },
  sectionTitle: {
    color: courtroomColors.muted,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.3,
    marginTop: 4,
    marginBottom: 9,
  },
  cardTray: { gap: 10, paddingRight: 18, paddingBottom: 14 },
  eventCard: {
    width: 238,
    minHeight: 116,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#5B4B32',
    backgroundColor: '#191713',
    padding: 14,
  },
  eventCardPlaced: { opacity: 0.62 },
  eventCardSelected: {
    opacity: 1,
    borderColor: courtroomColors.amber,
    backgroundColor: courtroomColors.amberSoft,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  eventCardKicker: {
    color: courtroomColors.amber,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.15,
  },
  cardPin: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#66563C',
  },
  cardPinSelected: {
    borderColor: courtroomColors.amber,
    backgroundColor: courtroomColors.amber,
  },
  cardPinText: { color: courtroomColors.muted, fontWeight: '900' },
  cardPinTextSelected: { color: '#191106' },
  eventCardText: {
    color: courtroomColors.text,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '800',
    marginTop: 12,
  },
  proofTimeline: { gap: 9, marginBottom: 15 },
  proofTarget: {
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#50483D',
    backgroundColor: '#171511',
    padding: 13,
  },
  proofTargetFocused: {
    borderColor: courtroomColors.amber,
    backgroundColor: courtroomColors.amberSoft,
  },
  proofTargetSupported: { borderColor: '#2F756E' },
  proofTargetPartial: { borderColor: courtroomColors.amber },
  proofTargetHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  proofTargetNumber: {
    color: courtroomColors.amber,
    fontSize: 9,
    fontWeight: '900',
  },
  proofTargetState: {
    color: courtroomColors.teal,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  proofTargetEvent: {
    color: courtroomColors.text,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
    marginTop: 7,
  },
  attachedProof: {
    borderTopWidth: 1,
    borderTopColor: '#345B57',
    marginTop: 10,
    paddingTop: 9,
  },
  attachedProofLabel: {
    color: courtroomColors.teal,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  attachedProofText: {
    color: '#B7E3DE',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  focusRail: {
    borderRadius: 15,
    borderWidth: 1,
    borderColor: courtroomColors.amber,
    backgroundColor: courtroomColors.amberSoft,
    padding: 12,
    marginBottom: 14,
  },
  focusLabel: {
    color: courtroomColors.amber,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.05,
  },
  focusText: {
    color: courtroomColors.text,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '800',
    marginTop: 4,
  },
  focusRequirement: {
    color: courtroomColors.muted,
    fontSize: 10,
    lineHeight: 15,
    fontWeight: '700',
    marginTop: 7,
  },
  proofCard: {
    width: 248,
    minHeight: 140,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#4F493F',
    backgroundColor: '#191713',
    padding: 14,
  },
  proofConclusionCard: {
    borderColor: '#725B2D',
    backgroundColor: '#1B170E',
  },
  proofCardSelected: {
    borderColor: courtroomColors.teal,
    backgroundColor: courtroomColors.tealSoft,
  },
  proofKind: {
    color: courtroomColors.muted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.05,
  },
  proofConclusionKind: { color: courtroomColors.amber },
  proofText: {
    color: courtroomColors.text,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '800',
    marginTop: 11,
  },
  proofSource: {
    color: courtroomColors.muted,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginTop: 10,
  },
  submitStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
    marginBottom: 6,
  },
  submitStatusLabel: {
    color: courtroomColors.muted,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  submitStatusValue: {
    color: courtroomColors.teal,
    fontSize: 15,
    fontWeight: '900',
  },
  submitHint: {
    color: courtroomColors.muted,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    marginBottom: 10,
  },
  submitWarning: {
    color: courtroomColors.amber,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    marginBottom: 10,
  },
  submitComplete: {
    color: courtroomColors.teal,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 10,
  },
  filedCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#39766F',
    backgroundColor: courtroomColors.tealSoft,
    padding: 18,
    marginTop: 16,
    marginBottom: 16,
  },
  filedKicker: {
    color: courtroomColors.teal,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  filedTitle: {
    color: courtroomColors.text,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '900',
    marginTop: 4,
  },
  filedStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 16,
  },
  filedStat: { flex: 1, alignItems: 'center' },
  filedStatValue: {
    color: courtroomColors.teal,
    fontSize: 25,
    fontWeight: '900',
  },
  filedStatLabel: {
    color: courtroomColors.muted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.9,
    marginTop: 3,
  },
  filedDivider: {
    width: 1,
    height: 44,
    backgroundColor: '#38635F',
  },
  filedText: {
    color: '#BDD7D3',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
});
