/**
 * Module: src/courtroom/components/BreakpointTrial.js
 *
 * Turns a completed investigation into one direct courtroom action: inspect a
 * visual exhibit, tap its impossible detail and fire the already-forged proof.
 * Required play is tap-only and contains no nested scrolling or proof menu.
 */
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useEffect, useMemo, useRef, useState } from 'react';

import { courtroomColors } from './CourtroomUI';
import {
  MotionReveal,
  hapticImpact,
  useCourtroomFeedback,
} from './CourtroomFeedback';
import { useCourtroomSfx } from './CourtroomSfx';

function ExhibitFact({ fact }) {
  return (
    <View style={styles.exhibitFact}>
      <View style={styles.factPin}>
        <Text style={styles.factPinText}>§</Text>
      </View>
      <Text style={styles.factLabel}>{fact.label}</Text>
      <Text numberOfLines={2} style={styles.factValue}>
        {fact.value}
      </Text>
    </View>
  );
}

function ContradictionTarget({ exhibit, locked, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        locked
          ? `Contradiction locked: ${exhibit.target.label}`
          : `Tap the contradiction between ${exhibit.left.value} and ${exhibit.right.value}`
      }
      accessibilityHint="Locks the impossible detail and prepares your objection"
      accessibilityState={{ selected: locked }}
      disabled={locked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.target,
        locked && styles.targetLocked,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.targetIcon, locked && styles.targetIconLocked]}>
        {locked ? exhibit.target.icon : '?'}
      </Text>
      <Text style={[styles.targetLabel, locked && styles.targetLabelLocked]}>
        {locked ? exhibit.target.label : 'TAP THE MISMATCH'}
      </Text>
      <Text style={styles.targetState}>
        {locked
          ? 'CONTRADICTION LOCKED'
          : 'THESE FACTS CANNOT BOTH SUPPORT THE CLAIM'}
      </Text>
    </Pressable>
  );
}

function LoadedProof({ item }) {
  const token = item.token ?? {
    icon: '§',
    label: 'COURT-READY PROOF',
    detail: item.statement,
  };

  return (
    <MotionReveal
      accessibilityLiveRegion="polite"
      triggerKey={item.id}
      variant="slam"
      style={styles.loadedProof}
    >
      <View style={styles.loadedProofDisc}>
        <Text style={styles.loadedProofDiscText}>{token.icon}</Text>
      </View>
      <View style={styles.loadedProofCopy}>
        <Text style={styles.loadedProofKicker}>YOUR CASE RESPONDS</Text>
        <Text style={styles.loadedProofLabel}>{token.label}</Text>
        <Text numberOfLines={2} style={styles.loadedProofDetail}>
          {token.detail}
        </Text>
      </View>
      <Text style={styles.loadedProofCheck}>✓</Text>
    </MotionReveal>
  );
}

function ObjectionButton({ proof, onObject }) {
  const { motionEnabled } = useCourtroomFeedback();
  const charge = useRef(new Animated.Value(0)).current;

  const startCharge = () => {
    hapticImpact('light');
    charge.stopAnimation();
    if (!motionEnabled) {
      charge.setValue(1);
      return;
    }
    Animated.timing(charge, {
      toValue: 1,
      duration: 420,
      useNativeDriver: true,
    }).start();
  };

  const releaseCharge = () => {
    charge.stopAnimation();
    Animated.spring(charge, {
      toValue: 0,
      speed: 26,
      bounciness: 5,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Object using ${proof.token?.label ?? proof.statement}`}
      accessibilityHint="Tap to present the automatically loaded proof"
      onPress={onObject}
      onPressIn={startCharge}
      onPressOut={releaseCharge}
      style={({ pressed }) => [
        styles.objectButton,
        pressed && styles.objectButtonPressed,
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.objectCharge,
          {
            opacity: charge,
            transform: [
              {
                scale: charge.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.75, 1.08],
                }),
              },
            ],
          },
        ]}
      />
      <Text style={styles.objectKicker}>PROOF LOADED · TAP TO STRIKE</Text>
      <Text style={styles.objectText}>OBJECT</Text>
    </Pressable>
  );
}

export function BreakpointTrial({
  breakpoint,
  claim,
  completeCount,
  totalCount,
  confidence,
  items,
  witness,
  witnessPortraitSource,
  onArmBreakpoint,
  onPresentItem,
  onWithdraw,
}) {
  const { width } = useWindowDimensions();
  const { motionEnabled } = useCourtroomFeedback();
  const { play } = useCourtroomSfx();
  const reveal = useRef(new Animated.Value(0)).current;
  const [locked, setLocked] = useState(false);
  const narrow = width < 350;
  const proof = useMemo(() => {
    const acceptedStrongItemIds = new Set(
      (claim.acceptedArguments ?? [])
        .filter((argument) => argument.strength === 'strong')
        .flatMap((argument) => argument.itemIds),
    );
    return (
      items.find(
        (item) =>
          item.kind === 'conclusion' &&
          acceptedStrongItemIds.has(item.id),
      ) ?? null
    );
  }, [claim.acceptedArguments, items]);

  useEffect(() => {
    reveal.stopAnimation();
    if (!motionEnabled) {
      reveal.setValue(1);
      return undefined;
    }
    reveal.setValue(0);
    const animation = Animated.spring(reveal, {
      toValue: 1,
      speed: 22,
      bounciness: 7,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [claim.id, motionEnabled, reveal]);

  const lockContradiction = () => {
    onArmBreakpoint();
    setLocked(true);
    play('reveal');
    hapticImpact('medium');
  };

  return (
    <>
      <View style={styles.statusBar}>
        <View>
          <Text style={styles.statusKicker}>{breakpoint.phaseLabel}</Text>
          <Text style={styles.statusValue}>
            STRIKE {Math.min(completeCount + 1, totalCount)} / {totalCount}
          </Text>
        </View>
        <View style={styles.confidenceBlock}>
          <Text style={styles.confidenceValue}>{confidence}%</Text>
          <Text style={styles.confidenceLabel}>JUDGE</Text>
        </View>
      </View>

      <Animated.View
        style={[
          styles.witnessStrip,
          {
            opacity: reveal,
            transform: [
              {
                translateY: reveal.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-10, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Image
          accessibilityLabel={`${witness.name}, ${witness.role}`}
          source={witnessPortraitSource}
          style={styles.witnessPortrait}
        />
        <View style={styles.witnessCopy}>
          <Text style={styles.witnessKicker}>WITNESS CLAIM</Text>
          <Text style={styles.witnessName}>{witness.name}</Text>
          <Text numberOfLines={3} style={styles.witnessLine}>
            “{breakpoint.openingLine}”
          </Text>
        </View>
      </Animated.View>

      <View style={styles.exhibit}>
        <View style={styles.exhibitHeader}>
          <View>
            <Text style={styles.exhibitKicker}>COURT EXHIBIT</Text>
            <Text style={styles.exhibitTitle}>{breakpoint.exhibit.title}</Text>
          </View>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>

        <Text style={styles.exhibitCaption}>{breakpoint.exhibit.caption}</Text>

        <View
          style={[
            styles.factComparison,
            narrow && styles.factComparisonNarrow,
          ]}
        >
          <ExhibitFact fact={breakpoint.exhibit.left} />
          <ContradictionTarget
            exhibit={breakpoint.exhibit}
            locked={locked}
            onPress={lockContradiction}
          />
          <ExhibitFact fact={breakpoint.exhibit.right} />
        </View>
      </View>

      {locked && proof ? (
        <>
          <LoadedProof item={proof} />
          <ObjectionButton
            proof={proof}
            onObject={() => onPresentItem(proof.id)}
          />
        </>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="End questioning and let the judge decide"
        onPress={onWithdraw}
        style={({ pressed }) => [
          styles.withdrawButton,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.withdrawText}>WITHDRAW FROM THIS CLAIM</Text>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  statusBar: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#704049',
    backgroundColor: '#2A151A',
    padding: 12,
  },
  statusKicker: {
    color: courtroomColors.danger,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  statusValue: {
    color: courtroomColors.text,
    fontSize: 15,
    fontWeight: '900',
    marginTop: 3,
  },
  confidenceBlock: { alignItems: 'flex-end' },
  confidenceValue: {
    color: courtroomColors.teal,
    fontSize: 20,
    fontWeight: '900',
  },
  confidenceLabel: {
    color: courtroomColors.muted,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  witnessStrip: {
    minHeight: 126,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    overflow: 'hidden',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#6D5128',
    backgroundColor: '#14110C',
    padding: 12,
    marginTop: 12,
  },
  witnessPortrait: {
    width: 88,
    height: 102,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: courtroomColors.amber,
  },
  witnessCopy: { flex: 1, minWidth: 0 },
  witnessKicker: {
    color: courtroomColors.amber,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  witnessName: {
    color: courtroomColors.text,
    fontSize: 17,
    fontWeight: '900',
    marginTop: 2,
  },
  witnessLine: {
    color: courtroomColors.text,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
    marginTop: 7,
  },
  exhibit: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#315D59',
    backgroundColor: '#0C191C',
    padding: 14,
    marginTop: 12,
  },
  exhibitHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  exhibitKicker: {
    color: courtroomColors.teal,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  exhibitTitle: {
    color: courtroomColors.text,
    fontSize: 17,
    lineHeight: 21,
    fontWeight: '900',
    marginTop: 3,
  },
  liveBadge: {
    minHeight: 25,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 13,
    backgroundColor: courtroomColors.dangerSoft,
    paddingHorizontal: 9,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: courtroomColors.danger,
  },
  liveText: {
    color: courtroomColors.danger,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  exhibitCaption: {
    color: courtroomColors.muted,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
    marginTop: 8,
  },
  factComparison: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
    marginTop: 13,
  },
  factComparisonNarrow: { flexDirection: 'column' },
  exhibitFact: {
    minWidth: 0,
    minHeight: 122,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#3E5368',
    backgroundColor: courtroomColors.panel,
    padding: 10,
  },
  factPin: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: courtroomColors.panelRaised,
  },
  factPinText: {
    color: courtroomColors.amber,
    fontSize: 16,
    fontWeight: '900',
  },
  factLabel: {
    color: courtroomColors.muted,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.7,
    textAlign: 'center',
    marginTop: 8,
  },
  factValue: {
    color: courtroomColors.text,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 5,
  },
  target: {
    width: 104,
    minHeight: 122,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    borderWidth: 2,
    borderColor: courtroomColors.amber,
    backgroundColor: courtroomColors.amberSoft,
    padding: 9,
  },
  targetLocked: {
    borderColor: courtroomColors.teal,
    backgroundColor: courtroomColors.tealSoft,
  },
  targetIcon: {
    color: courtroomColors.amber,
    fontSize: 29,
    lineHeight: 33,
    fontWeight: '900',
  },
  targetIconLocked: { color: courtroomColors.teal },
  targetLabel: {
    color: courtroomColors.text,
    fontSize: 8,
    lineHeight: 11,
    fontWeight: '900',
    letterSpacing: 0.4,
    textAlign: 'center',
    marginTop: 5,
  },
  targetLabelLocked: { color: courtroomColors.teal },
  targetState: {
    color: courtroomColors.muted,
    fontSize: 6,
    lineHeight: 9,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 7,
  },
  loadedProof: {
    minHeight: 82,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#2F756E',
    backgroundColor: courtroomColors.tealSoft,
    padding: 12,
    marginTop: 12,
  },
  loadedProofDisc: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    backgroundColor: courtroomColors.teal,
  },
  loadedProofDiscText: {
    color: courtroomColors.black,
    fontSize: 12,
    fontWeight: '900',
  },
  loadedProofCopy: { flex: 1, minWidth: 0 },
  loadedProofKicker: {
    color: courtroomColors.teal,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  loadedProofLabel: {
    color: courtroomColors.text,
    fontSize: 14,
    fontWeight: '900',
    marginTop: 3,
  },
  loadedProofDetail: {
    color: courtroomColors.muted,
    fontSize: 9,
    lineHeight: 13,
    marginTop: 3,
  },
  loadedProofCheck: {
    color: courtroomColors.teal,
    fontSize: 21,
    fontWeight: '900',
  },
  objectButton: {
    minHeight: 88,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: courtroomColors.amber,
    backgroundColor: '#4A1F12',
    marginTop: 12,
  },
  objectButtonPressed: { transform: [{ scale: 0.985 }] },
  objectCharge: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(244, 184, 74, 0.28)',
  },
  objectKicker: {
    color: courtroomColors.amber,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  objectText: {
    color: courtroomColors.text,
    fontSize: 31,
    lineHeight: 36,
    fontWeight: '900',
    letterSpacing: 2.4,
    marginTop: 2,
  },
  withdrawButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  withdrawText: {
    color: courtroomColors.muted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  pressed: { opacity: 0.76, transform: [{ scale: 0.985 }] },
});
