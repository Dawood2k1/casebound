/**
 * Module: src/courtroom/components/ReasoningCourtroomChallenge.js
 *
 * Renders the evidence-and-relationship builder used to challenge a pressed claim.
 * The component gathers player intent; the engine remains responsible for judging validity.
 */
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { courtroomColors } from './CourtroomUI';
import { BreakpointTrial } from './BreakpointTrial';

function ClaimProgress({ presentation, completeCount, totalCount }) {
  return (
    <View style={styles.progressCard}>
      <View>
        <Text style={styles.progressKicker}>
          {presentation.progressLabel}
        </Text>
        <Text style={styles.progressValue}>
          {completeCount} / {totalCount}
        </Text>
      </View>
      <Text style={styles.progressHint}>
        {completeCount === totalCount
          ? presentation.progressCompleteText
          : presentation.progressHint}
      </Text>
    </View>
  );
}

function ReasoningItem({ item, selected, onToggle }) {
  const isConclusion = item.kind === 'conclusion';
  const kindLabel = isConclusion
    ? 'YOUR CONCLUSION'
    : 'RAW OBSERVATION';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${selected ? 'Remove' : 'Select'} ${kindLabel.toLowerCase()}: ${item.statement}`}
      accessibilityState={{ selected }}
      onPress={() => onToggle(item.id)}
      style={({ pressed }) => [
        styles.itemCard,
        isConclusion && styles.conclusionCard,
        selected && styles.itemCardSelected,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.itemHeading}>
        <Text
          style={[
            styles.itemKind,
            isConclusion && styles.conclusionKind,
          ]}
        >
          {kindLabel}
        </Text>
        <View
          style={[
            styles.itemCheck,
            selected && styles.itemCheckSelected,
          ]}
        >
          <Text
            style={[
              styles.itemCheckText,
              selected && styles.itemCheckTextSelected,
            ]}
          >
            {selected ? '✓' : '+'}
          </Text>
        </View>
      </View>
      <Text style={styles.itemText}>{item.statement}</Text>
      {item.sourceLabels?.length ? (
        <Text style={styles.itemSource}>
          SOURCE · {item.sourceLabels.join(' + ')}
        </Text>
      ) : null}
    </Pressable>
  );
}

function RelationshipOption({ option, selected, onSelect }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${option.label}: ${option.description}`}
      accessibilityState={{ selected }}
      onPress={() => onSelect(option.id)}
      style={({ pressed }) => [
        styles.relationshipCard,
        selected && styles.relationshipCardSelected,
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={[
          styles.relationshipLabel,
          selected && styles.relationshipLabelSelected,
        ]}
      >
        {option.label}
      </Text>
      <Text style={styles.relationshipDescription}>
        {option.description}
      </Text>
    </Pressable>
  );
}

function BuildArgumentCourtroom({
  presentation,
  completeCount,
  totalCount,
  claim,
  claimState,
  items,
  selectedItemIds,
  selectedRelationshipId,
  onToggleItem,
  onSelectRelationship,
}) {
  const selectedItems = items.filter((item) =>
    selectedItemIds.includes(item.id),
  );
  const selectedRelationship =
    presentation.relationshipOptions.find(
      (option) => option.id === selectedRelationshipId,
    );

  return (
    <>
      <ClaimProgress
        presentation={presentation}
        completeCount={completeCount}
        totalCount={totalCount}
      />

      {claim && claimState !== 'calm' && claimState !== 'cornered' ? (
        <View style={styles.builder}>
          <Text style={styles.builderKicker}>
            {presentation.builderLabel}
          </Text>

          <View style={styles.argumentRail}>
            <View style={styles.railNode}>
              <Text style={styles.railNodeLabel}>
                {presentation.claimLabel}
              </Text>
              <Text style={styles.railNodeText}>
                {claim.textByState[claimState]}
              </Text>
            </View>

            <View style={styles.railConnector}>
              <View style={styles.railLine} />
              <Text style={styles.railRelationship}>
                {selectedRelationship?.label ??
                  presentation.relationshipPlaceholder}
              </Text>
              <View style={styles.railLine} />
            </View>

            <View style={[styles.railNode, styles.proofNode]}>
              <Text style={styles.railNodeLabel}>
                {presentation.proofLabel}
              </Text>
              <Text style={styles.railNodeText}>
                {selectedItems.length > 0
                  ? selectedItems
                      .map((item) => item.statement)
                      .join(' + ')
                  : presentation.proofPlaceholder}
              </Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>
            {presentation.itemsLabel}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.itemTray}
          >
            {items.map((item) => (
              <ReasoningItem
                key={item.id}
                item={item}
                selected={selectedItemIds.includes(item.id)}
                onToggle={onToggleItem}
              />
            ))}
          </ScrollView>

          <Text style={styles.sectionTitle}>
            {presentation.relationshipsLabel}
          </Text>
          <View style={styles.relationshipGrid}>
            {presentation.relationshipOptions.map((option) => (
              <RelationshipOption
                key={option.id}
                option={option}
                selected={selectedRelationshipId === option.id}
                onSelect={onSelectRelationship}
              />
            ))}
          </View>
        </View>
      ) : null}
    </>
  );
}

const reasoningCourtroomRendererById = Object.freeze({
  buildArgument: BuildArgumentCourtroom,
  breakpointTrial: BreakpointTrial,
});

export function ReasoningCourtroomChallenge({
  presentation,
  ...props
}) {
  const Renderer =
    reasoningCourtroomRendererById[presentation.rendererId];

  if (!Renderer) {
    throw new Error(
      `Unknown reasoning courtroom renderer: ${presentation.rendererId}`,
    );
  }

  return <Renderer presentation={presentation} {...props} />;
}

const styles = StyleSheet.create({
  progressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#315D59',
    backgroundColor: courtroomColors.tealSoft,
    padding: 15,
    marginBottom: 16,
  },
  progressKicker: {
    color: courtroomColors.teal,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.25,
  },
  progressValue: {
    color: courtroomColors.text,
    fontSize: 25,
    fontWeight: '900',
    marginTop: 2,
  },
  progressHint: {
    flex: 1,
    color: courtroomColors.muted,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
    textAlign: 'right',
  },
  builder: {
    marginTop: 16,
  },
  builderKicker: {
    color: courtroomColors.amber,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  argumentRail: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#705528',
    backgroundColor: '#161309',
    padding: 14,
  },
  railNode: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#6E552D',
    backgroundColor: courtroomColors.amberSoft,
    padding: 13,
  },
  proofNode: {
    borderColor: '#27655E',
    backgroundColor: courtroomColors.tealSoft,
  },
  railNodeLabel: {
    color: courtroomColors.muted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginBottom: 5,
  },
  railNodeText: {
    color: courtroomColors.text,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '800',
  },
  railConnector: {
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  railLine: {
    width: 28,
    height: 1,
    backgroundColor: '#735A30',
  },
  railRelationship: {
    maxWidth: 170,
    color: courtroomColors.amber,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
  },
  sectionTitle: {
    color: courtroomColors.muted,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.3,
    marginTop: 18,
    marginBottom: 9,
  },
  itemTray: {
    gap: 10,
    paddingRight: 20,
  },
  itemCard: {
    width: 246,
    minHeight: 142,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: courtroomColors.border,
    backgroundColor: courtroomColors.panel,
    padding: 13,
  },
  conclusionCard: {
    borderColor: '#28655F',
    backgroundColor: '#0B2421',
  },
  itemCardSelected: {
    borderColor: courtroomColors.amber,
    borderWidth: 2,
  },
  itemHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  itemKind: {
    color: courtroomColors.muted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  conclusionKind: {
    color: courtroomColors.teal,
  },
  itemCheck: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: courtroomColors.border,
  },
  itemCheckSelected: {
    borderColor: courtroomColors.amber,
    backgroundColor: courtroomColors.amber,
  },
  itemCheckText: {
    color: courtroomColors.muted,
    fontSize: 15,
    fontWeight: '900',
  },
  itemCheckTextSelected: {
    color: '#191106',
  },
  itemText: {
    color: courtroomColors.text,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
    marginTop: 9,
  },
  itemSource: {
    color: courtroomColors.muted,
    fontSize: 8,
    lineHeight: 12,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginTop: 10,
  },
  itemLocation: {
    color: courtroomColors.amber,
    fontSize: 8,
    lineHeight: 12,
    fontWeight: '900',
    letterSpacing: 0.9,
    marginTop: 8,
  },
  relationshipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  relationshipCard: {
    width: '48%',
    minHeight: 96,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: courtroomColors.border,
    backgroundColor: courtroomColors.panel,
    padding: 12,
  },
  relationshipCardSelected: {
    borderColor: courtroomColors.amber,
    backgroundColor: courtroomColors.amberSoft,
  },
  relationshipLabel: {
    color: courtroomColors.muted,
    fontSize: 9,
    lineHeight: 13,
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  relationshipLabelSelected: {
    color: courtroomColors.amber,
  },
  relationshipDescription: {
    color: courtroomColors.text,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 6,
  },
  pressed: {
    opacity: 0.78,
  },
});
