/**
 * Module: src/courtroom/components/ReasoningThreadBoard.js
 *
 * Presents the reasoning board as a tap-only magnetic thread puzzle.
 * Case-authored engine rules still decide which fact combinations form valid conclusions.
 */
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { CaseButton, courtroomColors } from './CourtroomUI';
import { MotionReveal } from './CourtroomFeedback';

function getItemLabel(item) {
  if (item.kind === 'conclusion') return 'FORGED CONCLUSION';
  if (item.sourceLocationLabel) return item.sourceLocationLabel.toUpperCase();
  return 'RAW FINDING';
}

function ThreadSocket({ index, item, onRemove }) {
  if (!item) {
    return (
      <View
        accessibilityLabel={`Empty evidence socket ${index + 1}`}
        style={styles.emptySocket}
      >
        <View style={styles.emptySocketPin}>
          <Text style={styles.emptySocketPinText}>
            {String(index + 1).padStart(2, '0')}
          </Text>
        </View>
        <Text style={styles.emptySocketText}>TAP A FACT TO PIN IT HERE</Text>
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Remove pinned fact: ${item.statement}`}
      accessibilityHint="Removes this fact from the connection being tested"
      onPress={() => onRemove(item.id)}
      style={({ pressed }) => [
        styles.filledSocket,
        item.kind === 'conclusion' && styles.filledConclusionSocket,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.filledSocketPin}>
        <Text style={styles.filledSocketPinText}>
          {String(index + 1).padStart(2, '0')}
        </Text>
      </View>
      <View style={styles.filledSocketCopy}>
        <Text style={styles.filledSocketKind}>{getItemLabel(item)}</Text>
        <Text numberOfLines={3} style={styles.filledSocketText}>
          {item.statement}
        </Text>
      </View>
      <Text style={styles.removeSocket}>×</Text>
    </Pressable>
  );
}

function ThreadConnector({ active }) {
  return (
    <View pointerEvents="none" style={styles.threadConnector}>
      <View
        style={[
          styles.threadLine,
          active && styles.threadLineActive,
        ]}
      />
      <View
        style={[
          styles.threadNode,
          active && styles.threadNodeActive,
        ]}
      />
      <View
        style={[
          styles.threadLine,
          active && styles.threadLineActive,
        ]}
      />
    </View>
  );
}

function FactTile({ index, item, selected, used, wide, onToggle }) {
  const conclusion = item.kind === 'conclusion';
  const statusText = selected
    ? 'PINNED TO THREAD'
    : conclusion
      ? 'REUSE IN NEXT LINK'
      : used
        ? 'USED · CAN REUSE'
        : 'TAP TO PIN';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${selected ? 'Remove' : 'Select'} ${getItemLabel(item).toLowerCase()}: ${item.statement}`}
      accessibilityHint="Builds a connection without dragging"
      accessibilityState={{ selected }}
      onPress={() => onToggle(item.id)}
      style={({ pressed }) => [
        styles.factTile,
        wide && styles.factTileWide,
        conclusion && styles.conclusionFactTile,
        used && !conclusion && styles.usedFactTile,
        selected && styles.selectedFactTile,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.factTileTopRow}>
        <View
          style={[
            styles.factNumber,
            conclusion && styles.conclusionFactNumber,
            selected && styles.selectedFactNumber,
          ]}
        >
          <Text style={styles.factNumberText}>
            {String(index + 1).padStart(2, '0')}
          </Text>
        </View>
        <View style={styles.factTileHeading}>
          <Text
            numberOfLines={1}
            style={[
              styles.factKind,
              conclusion && styles.conclusionFactKind,
            ]}
          >
            {getItemLabel(item)}
          </Text>
          <Text style={styles.factAction}>{statusText}</Text>
        </View>
        <View
          style={[
            styles.factPin,
            selected && styles.factPinSelected,
          ]}
        >
          <Text
            style={[
              styles.factPinText,
              selected && styles.factPinTextSelected,
            ]}
          >
            {selected ? '✓' : '+'}
          </Text>
        </View>
      </View>
      <Text numberOfLines={3} style={styles.factStatement}>
        {item.statement}
      </Text>
      {item.sourceLabels?.length ? (
        <Text numberOfLines={1} style={styles.factSource}>
          {item.sourceLabels.join(' + ')}
        </Text>
      ) : null}
    </Pressable>
  );
}

function ForgedConclusion({ conclusion, index, latest, presentation }) {
  return (
    <MotionReveal
      accessibilityLiveRegion={latest ? 'polite' : 'none'}
      triggerKey={latest ? `${conclusion.id}:forged` : conclusion.id}
      variant={latest ? 'pop' : 'rise'}
      style={[
        styles.forgedCard,
        latest && styles.forgedCardLatest,
      ]}
    >
      <View style={styles.forgedStamp}>
        <Text style={styles.forgedStampSymbol}>§</Text>
      </View>
      <View style={styles.forgedCopy}>
        <Text style={styles.forgedKicker}>
          {presentation.conclusionKicker ?? 'ARGUMENT FORGED'} ·{' '}
          {String(index + 1).padStart(2, '0')}
        </Text>
        <Text style={styles.forgedStatement}>{conclusion.statement}</Text>
        <Text style={styles.forgedHint}>READY TO DEPLOY IN COURT</Text>
      </View>
    </MotionReveal>
  );
}

export function ReasoningThreadBoard({
  presentation,
  items,
  selectedItemIds,
  createdConclusions,
  requiredConclusionIds,
  lastConclusionId,
  feedback,
  complete,
  onToggleItem,
  onConnectItems,
}) {
  const { width } = useWindowDimensions();
  const wide = width >= 720;
  const connectionSize = presentation.connectionSize ?? 2;
  const itemById = new Map(items.map((item) => [item.id, item]));
  const selectedItems = selectedItemIds.flatMap((itemId) => {
    const item = itemById.get(itemId);
    return item ? [item] : [];
  });
  const usedItemIds = new Set(
    createdConclusions.flatMap(
      (conclusion) => conclusion.inputItemIds ?? [],
    ),
  );
  const sockets = Array.from(
    { length: connectionSize },
    (_, index) => selectedItems[index] ?? null,
  );
  const readyToTest = selectedItems.length === connectionSize;
  const instruction =
    connectionSize === 2
      ? 'Pin two facts. Test whether they prove one claim.'
      : `Pin ${connectionSize} facts from across the case. Test the complete chain.`;

  return (
    <>
      <View style={styles.missionStrip}>
        <View style={styles.missionCopy}>
          <Text style={styles.missionKicker}>BUILD THE WEAPON</Text>
          <Text style={styles.missionText}>{instruction}</Text>
        </View>
        <View style={styles.progressBadge}>
          <Text style={styles.progressBadgeValue}>
            {createdConclusions.length}/{requiredConclusionIds.length}
          </Text>
          <Text style={styles.progressBadgeLabel}>FORGED</Text>
        </View>
      </View>

      <View style={styles.workbench}>
        <View style={styles.workbenchHeader}>
          <View>
            <Text style={styles.workbenchKicker}>MAGNETIC THREAD</Text>
            <Text style={styles.workbenchTitle}>
              {selectedItems.length === 0
                ? 'Build a proof chain'
                : `${selectedItems.length} of ${connectionSize} facts pinned`}
            </Text>
          </View>
          <Text style={styles.workbenchState}>
            {readyToTest ? 'LINK ARMED' : 'SELECT FACTS'}
          </Text>
        </View>

        <View style={styles.socketStack}>
          {sockets.map((item, index) => (
            <View key={item?.id ?? `empty-${index}`}>
              {index > 0 ? (
                <ThreadConnector active={Boolean(sockets[index - 1] && item)} />
              ) : null}
              <ThreadSocket
                index={index}
                item={item}
                onRemove={onToggleItem}
              />
            </View>
          ))}
        </View>

        <CaseButton
          disabled={!readyToTest}
          label={readyToTest ? 'TEST THIS LINK' : 'PIN THE FULL CHAIN'}
          onPress={() => onConnectItems(selectedItemIds)}
        />
      </View>

      {feedback ? (
        <MotionReveal
          accessibilityLiveRegion="polite"
          triggerKey={feedback}
          variant="pop"
          style={styles.rejectedLink}
        >
          <Text style={styles.rejectedSymbol}>×</Text>
          <View style={styles.rejectedCopy}>
            <Text style={styles.rejectedTitle}>
              {presentation.incorrectTitle ?? 'LINK REJECTED'}
            </Text>
            <Text style={styles.rejectedText}>{feedback}</Text>
          </View>
        </MotionReveal>
      ) : null}

      {createdConclusions.length > 0 ? (
        <View style={styles.forgedSection}>
          <Text style={styles.sectionTitle}>
            {presentation.conclusionsTitle ?? 'YOUR FORGED ARGUMENTS'}
          </Text>
          {createdConclusions.map((conclusion, index) => (
            <ForgedConclusion
              key={conclusion.id}
              conclusion={conclusion}
              index={index}
              latest={conclusion.id === lastConclusionId}
              presentation={presentation}
            />
          ))}
        </View>
      ) : null}

      {complete ? (
        <View style={styles.completePanel}>
          <Text style={styles.completeKicker}>PROOF CHAIN COMPLETE</Text>
          <Text style={styles.completeTitle}>{presentation.completeTitle}</Text>
          <Text style={styles.completeText}>{presentation.completeText}</Text>
        </View>
      ) : null}

      <View style={styles.factSectionHeader}>
        <Text style={styles.sectionTitle}>
          {presentation.itemsTitle ?? 'AVAILABLE FACTS'}
        </Text>
        <Text style={styles.factSectionHint}>TAP · SNAP · TEST</Text>
      </View>
      <View style={[styles.factGrid, wide && styles.factGridWide]}>
        {items.map((item, index) => (
          <FactTile
            key={item.id}
            index={index}
            item={item}
            selected={selectedItemIds.includes(item.id)}
            used={usedItemIds.has(item.id)}
            wide={wide}
            onToggle={onToggleItem}
          />
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  missionStrip: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#725A31',
    backgroundColor: courtroomColors.amberSoft,
    padding: 14,
  },
  missionCopy: { flex: 1 },
  missionKicker: {
    color: courtroomColors.amber,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  missionText: {
    color: courtroomColors.text,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
    marginTop: 4,
  },
  progressBadge: {
    width: 64,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: '#241A09',
  },
  progressBadgeValue: {
    color: courtroomColors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  progressBadgeLabel: {
    color: courtroomColors.teal,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginTop: 1,
  },
  workbench: {
    gap: 13,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#7B5C27',
    backgroundColor: '#151109',
    padding: 15,
    marginTop: 14,
  },
  workbenchHeader: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  workbenchKicker: {
    color: courtroomColors.amber,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.25,
  },
  workbenchTitle: {
    color: courtroomColors.text,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '900',
    marginTop: 2,
  },
  workbenchState: {
    color: courtroomColors.teal,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.9,
    textAlign: 'right',
  },
  socketStack: { gap: 0 },
  emptySocket: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#6B5734',
    backgroundColor: '#1C180F',
    padding: 11,
  },
  emptySocketPin: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#6B5734',
  },
  emptySocketPinText: {
    color: courtroomColors.muted,
    fontSize: 10,
    fontWeight: '900',
  },
  emptySocketText: {
    flex: 1,
    color: courtroomColors.muted,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  filledSocket: {
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: courtroomColors.amber,
    backgroundColor: '#2B200D',
    padding: 11,
  },
  filledConclusionSocket: {
    borderColor: courtroomColors.teal,
    backgroundColor: courtroomColors.tealSoft,
  },
  filledSocketPin: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 21,
    backgroundColor: courtroomColors.amber,
  },
  filledSocketPinText: {
    color: '#1A1105',
    fontSize: 10,
    fontWeight: '900',
  },
  filledSocketCopy: { flex: 1 },
  filledSocketKind: {
    color: courtroomColors.teal,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  filledSocketText: {
    color: courtroomColors.text,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '800',
    marginTop: 3,
  },
  removeSocket: {
    minWidth: 28,
    color: courtroomColors.muted,
    fontSize: 25,
    lineHeight: 30,
    textAlign: 'center',
  },
  threadConnector: {
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  threadLine: {
    width: 2,
    height: 9,
    backgroundColor: '#53462D',
  },
  threadLineActive: { backgroundColor: courtroomColors.amber },
  threadNode: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#53462D',
  },
  threadNodeActive: { backgroundColor: courtroomColors.teal },
  rejectedLink: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: courtroomColors.danger,
    backgroundColor: courtroomColors.dangerSoft,
    padding: 13,
    marginTop: 12,
  },
  rejectedSymbol: {
    width: 38,
    color: courtroomColors.danger,
    fontSize: 30,
    fontWeight: '400',
    textAlign: 'center',
  },
  rejectedCopy: { flex: 1 },
  rejectedTitle: {
    color: courtroomColors.danger,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  rejectedText: {
    color: courtroomColors.text,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
    marginTop: 3,
  },
  forgedSection: { marginTop: 17 },
  sectionTitle: {
    color: courtroomColors.amber,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.35,
  },
  forgedCard: {
    minHeight: 104,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#28655F',
    backgroundColor: courtroomColors.tealSoft,
    padding: 14,
    marginTop: 10,
  },
  forgedCardLatest: {
    borderWidth: 2,
    borderColor: courtroomColors.teal,
  },
  forgedStamp: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: courtroomColors.teal,
  },
  forgedStampSymbol: {
    color: '#051815',
    fontSize: 20,
    fontWeight: '900',
  },
  forgedCopy: { flex: 1 },
  forgedKicker: {
    color: courtroomColors.teal,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  forgedStatement: {
    color: courtroomColors.text,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '900',
    marginTop: 5,
  },
  forgedHint: {
    color: courtroomColors.muted,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginTop: 8,
  },
  completePanel: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: courtroomColors.teal,
    backgroundColor: '#0C2422',
    padding: 15,
    marginTop: 14,
  },
  completeKicker: {
    color: courtroomColors.teal,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  completeTitle: {
    color: courtroomColors.text,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '900',
    marginTop: 4,
  },
  completeText: {
    color: courtroomColors.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 5,
  },
  factSectionHeader: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 18,
    marginBottom: 9,
  },
  factSectionHint: {
    color: courtroomColors.teal,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  factGrid: { gap: 9, paddingBottom: 8 },
  factGridWide: { flexDirection: 'row', flexWrap: 'wrap' },
  factTile: {
    minHeight: 124,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: courtroomColors.border,
    backgroundColor: courtroomColors.panel,
    padding: 12,
  },
  factTileWide: { flexBasis: '48%', flexGrow: 1 },
  conclusionFactTile: {
    borderColor: '#28655F',
    backgroundColor: '#0C211F',
  },
  usedFactTile: { borderColor: '#3A4B63' },
  selectedFactTile: {
    borderWidth: 2,
    borderColor: courtroomColors.amber,
    backgroundColor: courtroomColors.amberSoft,
  },
  factTileTopRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  factNumber: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    backgroundColor: courtroomColors.panelRaised,
  },
  conclusionFactNumber: { backgroundColor: courtroomColors.tealSoft },
  selectedFactNumber: { backgroundColor: courtroomColors.amber },
  factNumberText: {
    color: courtroomColors.text,
    fontSize: 9,
    fontWeight: '900',
  },
  factTileHeading: { flex: 1 },
  factKind: {
    color: courtroomColors.muted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  conclusionFactKind: { color: courtroomColors.teal },
  factAction: {
    color: courtroomColors.amber,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.65,
    marginTop: 3,
  },
  factPin: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: courtroomColors.border,
    backgroundColor: courtroomColors.panelRaised,
  },
  factPinSelected: {
    borderColor: courtroomColors.amber,
    backgroundColor: courtroomColors.amber,
  },
  factPinText: {
    color: courtroomColors.amber,
    fontSize: 18,
    fontWeight: '900',
  },
  factPinTextSelected: { color: '#191106' },
  factStatement: {
    color: courtroomColors.text,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
    marginTop: 8,
  },
  factSource: {
    color: courtroomColors.muted,
    fontSize: 8,
    lineHeight: 11,
    fontWeight: '800',
    letterSpacing: 0.55,
    marginTop: 8,
  },
  pressed: { opacity: 0.76, transform: [{ scale: 0.985 }] },
});
