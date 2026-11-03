/**
 * Module: src/courtroom/components/ReasoningEvidenceInteraction.js
 *
 * Hosts the registered evidence mini-interactions used during close inspection.
 * Renderer IDs select mechanics while all scenario values remain in validated case data.
 */
import { useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  getHighlightLine,
  getInterpretationOption,
  getReasoningFact,
  getReasoningTimelineFactIndex,
  isCorrectHighlight,
  isCorrectFactSelection,
  isCorrectInterpretation,
  isCorrectTimelineFact,
  isReasoningRotationSolved,
  stepReasoningRotation,
} from '../interactions/reasoningEvidence';
import {
  CaseButton,
  SectionLabel,
  courtroomColors,
} from './CourtroomUI';
import { MotionReveal } from './CourtroomFeedback';

function Feedback({ text }) {
  if (!text) return null;

  return (
    <MotionReveal
      accessibilityLiveRegion="polite"
      style={styles.feedbackCard}
      triggerKey={text}
      variant="pop"
    >
      <Text style={styles.feedbackLabel}>CHECK YOUR REASONING</Text>
      <Text style={styles.feedbackText}>{text}</Text>
    </MotionReveal>
  );
}

function InterpretRecordInteraction({ evidenceItem, onComplete }) {
  const [selectedId, setSelectedId] = useState(null);
  const [feedback, setFeedback] = useState('');

  const chooseOption = (optionId) => {
    const option = getInterpretationOption(evidenceItem, optionId);
    setSelectedId(optionId);

    if (isCorrectInterpretation(evidenceItem, optionId)) {
      onComplete();
      return;
    }

    setFeedback(option.feedback ?? evidenceItem.interaction.incorrectText);
  };

  return (
    <View>
      <Text style={styles.interactionPrompt}>
        {evidenceItem.interaction.prompt}
      </Text>
      <View style={styles.optionList}>
        {evidenceItem.interaction.options.map((option) => (
          <Pressable
            key={option.id}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedId === option.id }}
            onPress={() => chooseOption(option.id)}
            style={({ pressed }) => [
              styles.reasoningOption,
              selectedId === option.id && styles.reasoningOptionSelected,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.optionMarker} />
            <Text style={styles.reasoningOptionText}>{option.label}</Text>
          </Pressable>
        ))}
      </View>
      <Feedback text={feedback} />
    </View>
  );
}

function HighlightPhraseInteraction({ evidenceItem, onComplete }) {
  const [selectedId, setSelectedId] = useState(null);
  const [feedback, setFeedback] = useState('');

  const chooseLine = (lineId) => {
    const line = getHighlightLine(evidenceItem, lineId);
    setSelectedId(lineId);

    if (isCorrectHighlight(evidenceItem, lineId)) {
      onComplete();
      return;
    }

    setFeedback(line.feedback ?? evidenceItem.interaction.incorrectText);
  };

  return (
    <View>
      <Text style={styles.interactionPrompt}>
        {evidenceItem.interaction.prompt}
      </Text>
      <View style={styles.documentLines}>
        {evidenceItem.interaction.lines.map((line) => (
          <Pressable
            key={line.id}
            accessibilityRole="button"
            accessibilityLabel={`Highlight: ${line.text}`}
            accessibilityState={{ selected: selectedId === line.id }}
            onPress={() => chooseLine(line.id)}
            style={({ pressed }) => [
              styles.documentLine,
              selectedId === line.id && styles.documentLineSelected,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.documentLineText}>{line.text}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.tapInstruction}>Tap the exact line that matters.</Text>
      <Feedback text={feedback} />
    </View>
  );
}

function DocumentTargetInteraction({ evidenceItem, onComplete }) {
  const [selectedId, setSelectedId] = useState(null);
  const [feedback, setFeedback] = useState('');

  const inspectLine = (lineId) => {
    const line = getHighlightLine(evidenceItem, lineId);
    setSelectedId(lineId);

    if (isCorrectHighlight(evidenceItem, lineId)) {
      onComplete();
      return;
    }

    setFeedback(line.feedback ?? evidenceItem.interaction.incorrectText);
  };

  return (
    <View>
      <Text style={styles.interactionPrompt}>
        {evidenceItem.interaction.prompt}
      </Text>
      <View
        accessibilityLabel="Inspectable evidence document"
        style={styles.targetDocument}
      >
        <View style={styles.targetDocumentHeader}>
          <Text style={styles.targetDocumentStamp}>CASE EXHIBIT</Text>
          <Text style={styles.targetDocumentHint}>TOUCH THE WORDING</Text>
        </View>
        {evidenceItem.interaction.lines.map((line, index) => {
          const selected = selectedId === line.id;
          return (
            <Pressable
              key={line.id}
              accessibilityRole="button"
              accessibilityLabel={`Inspect document line: ${line.text}`}
              accessibilityState={{ selected }}
              onPress={() => inspectLine(line.id)}
              style={({ pressed }) => [
                styles.targetDocumentLine,
                selected && styles.targetDocumentLineSelected,
                pressed && styles.targetDocumentLinePressed,
              ]}
            >
              <Text style={styles.targetDocumentLineNumber}>
                {String(index + 1).padStart(2, '0')}
              </Text>
              <Text style={styles.targetDocumentLineText}>{line.text}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.tapInstruction}>
        Inspect the document itself—not an answer list.
      </Text>
      <Feedback text={feedback} />
    </View>
  );
}

function LinkFactsInteraction({ evidenceItem, onComplete }) {
  const [linkedFactIds, setLinkedFactIds] = useState([]);
  const [feedback, setFeedback] = useState('');
  const requiredCount = evidenceItem.interaction.successFactIds.length;

  useEffect(() => {
    setLinkedFactIds([]);
    setFeedback('');
  }, [evidenceItem.interactionId]);

  const placeFact = (factId) => {
    setFeedback('');
    if (linkedFactIds.includes(factId)) {
      setLinkedFactIds(linkedFactIds.filter((id) => id !== factId));
      return;
    }

    const nextIds = [...linkedFactIds, factId];
    if (nextIds.length < requiredCount) {
      setLinkedFactIds(nextIds);
      return;
    }

    if (isCorrectFactSelection(evidenceItem, nextIds)) {
      onComplete();
      return;
    }

    setLinkedFactIds([]);
    setFeedback(evidenceItem.interaction.incorrectText);
  };

  const linkedFacts = linkedFactIds.flatMap((factId) => {
    const fact = getReasoningFact(evidenceItem, factId);
    return fact ? [fact] : [];
  });

  return (
    <View>
      <Text style={styles.interactionPrompt}>
        {evidenceItem.interaction.prompt}
      </Text>
      <View style={styles.tapLinkPanel}>
        <Text style={styles.tapLinkLabel}>
          {linkedFacts.length === 0
            ? 'TAP TWO RAW FIELDS'
            : `EVIDENCE LINK · ${linkedFacts.length} / ${requiredCount}`}
        </Text>
        {linkedFacts.length === 0 ? (
          <Text style={styles.factLinkEmpty}>
            Choose the two fields that belong together. This step is tap-only.
          </Text>
        ) : (
          linkedFacts.map((fact, index) => (
            <Pressable
              key={fact.id}
              accessibilityRole="button"
              accessibilityLabel={`Remove linked fact: ${fact.label}, ${fact.value}`}
              onPress={() => placeFact(fact.id)}
              style={({ pressed }) => [
                styles.linkedFactRow,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.linkedFactIndex}>
                {String(index + 1).padStart(2, '0')}
              </Text>
              <View style={styles.linkedFactCopy}>
                <Text style={styles.linkedFactLabel}>{fact.label}</Text>
                <Text style={styles.linkedFactValue}>{fact.value}</Text>
              </View>
            </Pressable>
          ))
        )}
      </View>

      <Text style={styles.directActionLabel}>RAW FIELDS · TAP TO CONNECT</Text>
      <View style={styles.directFactGrid}>
        {evidenceItem.facts.map((fact) => {
          const linked = linkedFactIds.includes(fact.id);
          return (
            <Pressable
              key={fact.id}
              accessibilityLabel={`${linked ? 'Remove' : 'Connect'} fact: ${fact.label}, ${fact.value}`}
              onPress={() => placeFact(fact.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: linked }}
              style={({ pressed }) => [
                styles.directFactCard,
                linked && styles.directFactCardLinked,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.directFactBody}>
                <Text style={styles.directFactLabel}>{fact.label}</Text>
                <Text style={styles.directFactValue}>{fact.value}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      <Feedback text={feedback} />
    </View>
  );
}

function ScrubTimelineInteraction({ evidenceItem, onComplete }) {
  const initialIndex = Math.max(
    0,
    getReasoningTimelineFactIndex(
      evidenceItem,
      evidenceItem.interaction.startFactId,
    ),
  );
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    setActiveIndex(initialIndex);
    setFeedback('');
  }, [evidenceItem.interactionId, initialIndex]);

  const updateIndex = (nextIndex) => {
    const clamped = Math.max(
      0,
      Math.min(evidenceItem.facts.length - 1, nextIndex),
    );
    setActiveIndex(clamped);
  };

  const testFact = (factId) => {
    const index = getReasoningTimelineFactIndex(evidenceItem, factId);
    if (index >= 0) updateIndex(index);
    if (isCorrectTimelineFact(evidenceItem, factId)) {
      onComplete();
      return;
    }
    setFeedback(evidenceItem.interaction.incorrectText);
  };

  const activeFact = evidenceItem.facts[activeIndex];
  const position =
    evidenceItem.facts.length <= 1
      ? 0
      : (activeIndex / (evidenceItem.facts.length - 1)) * 100;

  return (
    <View>
      <Text style={styles.interactionPrompt}>
        {evidenceItem.interaction.prompt}
      </Text>
      <View style={styles.scrubReadout} accessibilityLiveRegion="polite">
        <Text style={styles.scrubReadoutLabel}>{activeFact?.label}</Text>
        <Text style={styles.scrubReadoutValue}>{activeFact?.value}</Text>
      </View>
      <View
        accessibilityLabel="Evidence timeline scrubber"
        accessibilityHint="Tap a timestamp below to inspect it"
        style={styles.scrubRailTouch}
      >
        <View style={styles.scrubRail} />
        {evidenceItem.facts.map((fact, index) => {
          const markerPosition =
            evidenceItem.facts.length <= 1
              ? 0
              : (index / (evidenceItem.facts.length - 1)) * 100;
          return (
            <View
              key={fact.id}
              style={[styles.scrubMarker, { left: `${markerPosition}%` }]}
            />
          );
        })}
        <View style={[styles.scrubThumb, { left: `${position}%` }]}>
          <View style={styles.scrubThumbCore} />
        </View>
      </View>
      <View style={styles.scrubFactLabels}>
        {evidenceItem.facts.map((fact, index) => (
          <Pressable
            key={fact.id}
            accessibilityRole="button"
            accessibilityLabel={`Inspect timeline event: ${fact.label}, ${fact.value}`}
            accessibilityState={{ selected: activeIndex === index }}
            onPress={() => testFact(fact.id)}
            style={({ pressed }) => [
              styles.scrubFactButton,
              activeIndex === index && styles.scrubFactButtonActive,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.scrubFactTime}>{fact.value}</Text>
            <Text style={styles.scrubFactName}>{fact.label}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.tapInstruction}>
        Tap the timestamp where the live feed stopped being reliable.
      </Text>
      <Feedback text={feedback} />
    </View>
  );
}

function RotateMatchInteraction({ evidenceItem, onComplete }) {
  const [rotation, setRotation] = useState(
    evidenceItem.interaction.initialRotation,
  );
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const initialRotation = evidenceItem.interaction.initialRotation;
    setRotation(initialRotation);
    setFeedback('');
  }, [evidenceItem.interactionId, evidenceItem.interaction.initialRotation]);

  const step = (direction) => {
    setFeedback('');
    setRotation((current) => {
      const next = stepReasoningRotation(
        evidenceItem,
        current,
        direction,
      );
      return next;
    });
  };

  const checkAlignment = () => {
    if (isReasoningRotationSolved(evidenceItem, rotation)) {
      onComplete();
      return;
    }

    setFeedback(evidenceItem.interaction.incorrectText);
  };

  return (
    <View>
      <Text style={styles.interactionPrompt}>
        {evidenceItem.interaction.prompt}
      </Text>
      <View
        accessibilityLabel={evidenceItem.interaction.canvasAccessibilityLabel}
        style={styles.rotationCanvas}
      >
        <View style={styles.referenceNotch} />
        <View style={styles.referenceRing}>
          <Text style={styles.referenceLabel}>
            {evidenceItem.interaction.referenceLabel}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={evidenceItem.interaction.tapLabel}
          onPress={() => step(1)}
          style={({ pressed }) => [
            styles.rotatingSeal,
            { transform: [{ rotate: `${rotation}deg` }] },
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.sealNotch} />
          <Text style={styles.rotatingSealMark}>
            {evidenceItem.interaction.symbol}
          </Text>
        </Pressable>
      <Text style={styles.rotationDragHint}>USE THE CONTROLS TO ROTATE</Text>
        <Text style={styles.rotationReadout}>{rotation}°</Text>
      </View>
      <View style={styles.rotationControls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={evidenceItem.interaction.leftLabel}
          onPress={() => step(-1)}
          style={({ pressed }) => [
            styles.rotationButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.rotationButtonText}>↶</Text>
          <Text style={styles.rotationButtonLabel}>TURN LEFT</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={evidenceItem.interaction.rightLabel}
          onPress={() => step(1)}
          style={({ pressed }) => [
            styles.rotationButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.rotationButtonText}>↷</Text>
          <Text style={styles.rotationButtonLabel}>TURN RIGHT</Text>
        </Pressable>
      </View>
      <Feedback text={feedback} />
      <CaseButton
        label={evidenceItem.interaction.checkLabel}
        onPress={checkAlignment}
      />
    </View>
  );
}

const evidenceInteractionRendererById = Object.freeze({
  interpretRecord: InterpretRecordInteraction,
  highlightPhrase: HighlightPhraseInteraction,
  documentTarget: DocumentTargetInteraction,
  linkFacts: LinkFactsInteraction,
  scrubTimeline: ScrubTimelineInteraction,
  rotateMatch: RotateMatchInteraction,
});

export function ReasoningEvidenceInteraction({
  evidenceItem,
  onComplete,
}) {
  const Renderer =
    evidenceInteractionRendererById[evidenceItem.interactionRendererId];

  if (!Renderer) return null;

  return (
    <View style={styles.interactionCard}>
      <SectionLabel>{evidenceItem.interaction.eyebrow}</SectionLabel>
      <Text style={styles.interactionTitle}>
        {evidenceItem.interaction.title}
      </Text>
      <Text style={styles.interactionInstruction}>
        {evidenceItem.interaction.instruction}
      </Text>

      {![
        'documentTarget',
        'linkFacts',
        'scrubTimeline',
      ].includes(
        evidenceItem.interactionRendererId,
      ) ? (
        <View style={styles.factGrid}>
          {evidenceItem.facts.map((fact) => (
            <View key={fact.id} style={styles.factRow}>
              <Text style={styles.factLabel}>{fact.label}</Text>
              <Text style={styles.factValue}>{fact.value}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <Renderer evidenceItem={evidenceItem} onComplete={onComplete} />
    </View>
  );
}

const styles = StyleSheet.create({
  interactionCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#405978',
    backgroundColor: '#0D1827',
    padding: 16,
    marginBottom: 12,
  },
  interactionTitle: {
    color: courtroomColors.text,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 5,
  },
  interactionInstruction: {
    color: courtroomColors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
    marginBottom: 14,
  },
  factGrid: {
    overflow: 'hidden',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#2B405A',
    marginBottom: 16,
  },
  factRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2B405A',
    backgroundColor: '#09131F',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  factLabel: {
    flex: 1,
    color: courtroomColors.muted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  factValue: {
    flex: 1.35,
    color: courtroomColors.text,
    fontSize: 11,
    fontWeight: '900',
    textAlign: 'right',
  },
  interactionPrompt: {
    color: courtroomColors.amber,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '900',
    marginBottom: 11,
  },
  optionList: {
    gap: 8,
  },
  reasoningOption: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#344A65',
    backgroundColor: '#111E2E',
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  reasoningOptionSelected: {
    borderColor: courtroomColors.danger,
    backgroundColor: '#28171D',
  },
  optionMarker: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: courtroomColors.amber,
  },
  reasoningOptionText: {
    flex: 1,
    color: courtroomColors.text,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
  },
  factLinkWell: {
    minHeight: 118,
    justifyContent: 'center',
    gap: 8,
    padding: 12,
  },
  tapLinkPanel: {
    gap: 9,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#775C2E',
    backgroundColor: '#171409',
    padding: 12,
    marginBottom: 12,
  },
  tapLinkLabel: {
    color: courtroomColors.amber,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  factLinkEmpty: {
    color: courtroomColors.muted,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  linkedFactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#775C2E',
    backgroundColor: courtroomColors.amberSoft,
    padding: 10,
  },
  linkedFactIndex: {
    width: 29,
    height: 29,
    borderRadius: 15,
    color: '#1B1206',
    backgroundColor: courtroomColors.amber,
    fontSize: 9,
    lineHeight: 29,
    fontWeight: '900',
    textAlign: 'center',
  },
  linkedFactCopy: {
    flex: 1,
  },
  linkedFactLabel: {
    color: courtroomColors.muted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  linkedFactValue: {
    color: courtroomColors.text,
    fontSize: 12,
    fontWeight: '900',
    marginTop: 2,
  },
  directActionLabel: {
    color: courtroomColors.muted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.1,
    marginTop: 15,
    marginBottom: 8,
  },
  directFactGrid: {
    gap: 9,
  },
  directFactCard: {
    overflow: 'hidden',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#344A65',
    backgroundColor: '#0A1421',
  },
  directFactCardLinked: {
    borderColor: courtroomColors.amber,
    backgroundColor: '#272010',
  },
  directFactBody: {
    minHeight: 58,
    justifyContent: 'center',
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  directFactLabel: {
    color: courtroomColors.muted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  directFactValue: {
    color: courtroomColors.text,
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '900',
    marginTop: 3,
  },
  scrubReadout: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#315D59',
    backgroundColor: courtroomColors.tealSoft,
    padding: 13,
  },
  scrubReadoutLabel: {
    color: courtroomColors.teal,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  scrubReadoutValue: {
    color: courtroomColors.text,
    fontSize: 17,
    fontWeight: '900',
    marginTop: 4,
  },
  scrubRailTouch: {
    height: 72,
    justifyContent: 'center',
    marginHorizontal: 14,
    marginTop: 8,
  },
  scrubRail: {
    height: 3,
    borderRadius: 2,
    backgroundColor: '#4D5B68',
  },
  scrubMarker: {
    position: 'absolute',
    width: 2,
    height: 17,
    borderRadius: 1,
    backgroundColor: '#708294',
    marginLeft: -1,
  },
  scrubThumb: {
    position: 'absolute',
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    borderWidth: 2,
    borderColor: courtroomColors.amber,
    backgroundColor: '#251D0F',
    marginLeft: -17,
  },
  scrubThumbCore: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: courtroomColors.amber,
  },
  scrubFactLabels: {
    flexDirection: 'row',
    gap: 6,
  },
  scrubFactButton: {
    minHeight: 65,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#35485B',
    backgroundColor: '#0B1520',
    padding: 7,
  },
  scrubFactButtonActive: {
    borderColor: courtroomColors.amber,
    backgroundColor: courtroomColors.amberSoft,
  },
  scrubFactTime: {
    color: courtroomColors.text,
    fontSize: 10,
    fontWeight: '900',
    textAlign: 'center',
  },
  scrubFactName: {
    color: courtroomColors.muted,
    fontSize: 7,
    lineHeight: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
    textAlign: 'center',
    marginTop: 4,
  },
  targetDocument: {
    overflow: 'hidden',
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#B08A51',
    backgroundColor: '#E8D6B1',
  },
  targetDocumentHeader: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 2,
    borderBottomColor: '#7C6038',
    backgroundColor: '#D1B67D',
    paddingHorizontal: 12,
  },
  targetDocumentStamp: {
    color: '#4C351A',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.15,
  },
  targetDocumentHint: {
    color: '#6A4C25',
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.85,
  },
  targetDocumentLine: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#A8946E',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  targetDocumentLineSelected: {
    backgroundColor: '#DFA8A1',
  },
  targetDocumentLinePressed: {
    backgroundColor: '#E8B94C',
  },
  targetDocumentLineNumber: {
    width: 24,
    color: '#806A43',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  targetDocumentLineText: {
    flex: 1,
    color: '#241B0F',
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '800',
  },
  documentLines: {
    overflow: 'hidden',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#B08A51',
    backgroundColor: '#E8D6B1',
    paddingVertical: 8,
  },
  documentLine: {
    minHeight: 48,
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#A8946E',
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  documentLineSelected: {
    backgroundColor: '#E8B94C',
  },
  documentLineText: {
    color: '#241B0F',
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '800',
  },
  tapInstruction: {
    color: courtroomColors.muted,
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 9,
  },
  feedbackCard: {
    borderLeftWidth: 3,
    borderLeftColor: courtroomColors.danger,
    backgroundColor: '#23151B',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 12,
    marginBottom: 3,
  },
  feedbackLabel: {
    color: courtroomColors.danger,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  feedbackText: {
    color: courtroomColors.text,
    fontSize: 11,
    lineHeight: 17,
    fontWeight: '700',
    marginTop: 4,
  },
  rotationCanvas: {
    height: 238,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#59402A',
    backgroundColor: '#17100E',
  },
  referenceRing: {
    position: 'absolute',
    width: 166,
    height: 166,
    borderRadius: 83,
    alignItems: 'center',
    justifyContent: 'flex-end',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: courtroomColors.blue,
    paddingBottom: 15,
  },
  referenceNotch: {
    position: 'absolute',
    top: 27,
    width: 8,
    height: 27,
    borderRadius: 4,
    backgroundColor: courtroomColors.blue,
  },
  referenceLabel: {
    color: courtroomColors.blue,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  rotatingSeal: {
    width: 128,
    height: 128,
    borderRadius: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 7,
    borderColor: '#B9433E',
    backgroundColor: '#5A1E1C',
  },
  sealNotch: {
    position: 'absolute',
    top: -9,
    width: 10,
    height: 30,
    borderRadius: 5,
    backgroundColor: '#F09079',
  },
  rotatingSealMark: {
    color: '#F09079',
    fontSize: 48,
    fontWeight: '900',
  },
  rotationReadout: {
    position: 'absolute',
    right: 13,
    bottom: 11,
    color: courtroomColors.amber,
    fontSize: 11,
    fontWeight: '900',
  },
  rotationDragHint: {
    position: 'absolute',
    left: 12,
    bottom: 11,
    color: courtroomColors.muted,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  rotationControls: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 11,
  },
  rotationButton: {
    minHeight: 54,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#405978',
    backgroundColor: '#111E2E',
  },
  rotationButtonText: {
    color: courtroomColors.amber,
    fontSize: 23,
    fontWeight: '900',
  },
  rotationButtonLabel: {
    color: courtroomColors.text,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  pressed: {
    opacity: 0.72,
  },
});
