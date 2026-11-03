/**
 * Module: src/courtroom/components/BreakpointImpact.js
 *
 * Pays off a successful engine-approved objection as a compact courtroom
 * collapse. The engine result remains authoritative; this component only
 * translates that result into dramatic, accessible game feedback.
 */
import {
  Animated,
  ImageBackground,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { CaseButton, CourtroomShell, courtroomColors } from './CourtroomUI';

export function BreakpointImpact({
  result,
  impactMotion,
  revealMotion,
  onContinue,
  onExit,
}) {
  const breakpoint = result.breakpoint;
  const token = result.proofItems[0]?.token ?? {
    icon: '§',
    label: 'COURT-READY PROOF',
  };

  return (
    <CourtroomShell
      eyebrow="Objection sustained"
      title={breakpoint.impactTitle}
      step={4}
      onExit={onExit}
      footer={
        <CaseButton
          label={breakpoint.nextLabel}
          onPress={onContinue}
        />
      }
    >
      <ImageBackground
        accessibilityLabel={breakpoint.sceneAccessibilityLabel}
        imageStyle={styles.backdropImage}
        source={result.backdropSource}
        style={styles.collapseStage}
      >
        <View style={styles.backdropShade} />
        <Animated.View
          style={[
            styles.objectionStamp,
            {
              opacity: impactMotion,
              transform: [
                {
                  scale: impactMotion.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1.35, 1],
                  }),
                },
                {
                  rotate: impactMotion.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['-8deg', '-2deg'],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.objectionText}>OBJECTION</Text>
        </Animated.View>

        <Animated.View
          accessibilityLiveRegion="assertive"
          style={[
            styles.brokenTheory,
            {
              opacity: revealMotion,
              transform: [
                {
                  translateY: revealMotion.interpolate({
                    inputRange: [0, 1],
                    outputRange: [18, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.brokenNode}>
            <Text style={styles.brokenNodeIcon}>
              {breakpoint.leftNode.icon}
            </Text>
            <Text numberOfLines={2} style={styles.brokenNodeText}>
              {breakpoint.leftNode.label}
            </Text>
          </View>
          <View style={styles.breakMark}>
            <Text style={styles.breakMarkText}>×</Text>
            <Text numberOfLines={1} style={styles.breakLabel}>
              {breakpoint.linkLabel}
            </Text>
          </View>
          <View style={styles.brokenNode}>
            <Text style={styles.brokenNodeIcon}>
              {breakpoint.rightNode.icon}
            </Text>
            <Text numberOfLines={2} style={styles.brokenNodeText}>
              {breakpoint.rightNode.label}
            </Text>
          </View>
        </Animated.View>
      </ImageBackground>

      <Animated.View
        style={[
          styles.proofImpact,
          {
            opacity: revealMotion,
            transform: [
              {
                scale: revealMotion.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.96, 1],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.proofDisc}>
          <Text style={styles.proofDiscText}>{token.icon}</Text>
        </View>
        <View style={styles.proofCopy}>
          <Text style={styles.proofKicker}>YOUR PROOF SURVIVED</Text>
          <Text style={styles.proofLabel}>{token.label}</Text>
          <Text style={styles.impactLine}>{breakpoint.impactLine}</Text>
        </View>
      </Animated.View>

      <View style={styles.judgeRuling}>
        <Text style={styles.judgeMark}>+{result.confidenceChange}</Text>
        <View style={styles.judgeCopy}>
          <Text style={styles.judgeKicker}>{"JUDGE'S CONFIDENCE"}</Text>
          <Text style={styles.judgeText}>{result.responseText}</Text>
        </View>
      </View>
    </CourtroomShell>
  );
}

const styles = StyleSheet.create({
  collapseStage: {
    minHeight: 310,
    overflow: 'hidden',
    justifyContent: 'space-between',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#7A5A27',
    padding: 18,
  },
  backdropImage: { borderRadius: 23 },
  backdropShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(3, 7, 13, 0.78)',
  },
  objectionStamp: {
    alignSelf: 'center',
    borderWidth: 3,
    borderColor: courtroomColors.danger,
    paddingHorizontal: 19,
    paddingVertical: 8,
    marginTop: 25,
  },
  objectionText: {
    color: courtroomColors.danger,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '900',
    letterSpacing: 2.5,
  },
  brokenTheory: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 34,
  },
  brokenNode: {
    flex: 1,
    minHeight: 92,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#713D44',
    backgroundColor: '#2D151A',
    padding: 9,
    opacity: 0.78,
  },
  brokenNodeIcon: {
    color: courtroomColors.danger,
    fontSize: 17,
    fontWeight: '900',
  },
  brokenNodeText: {
    color: courtroomColors.text,
    fontSize: 9,
    lineHeight: 12,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 5,
  },
  breakMark: { width: 68, alignItems: 'center' },
  breakMarkText: {
    color: courtroomColors.amber,
    fontSize: 45,
    lineHeight: 48,
    fontWeight: '900',
  },
  breakLabel: {
    color: courtroomColors.muted,
    fontSize: 7,
    fontWeight: '900',
    textDecorationLine: 'line-through',
  },
  proofImpact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#2F756E',
    backgroundColor: courtroomColors.tealSoft,
    padding: 16,
    marginTop: 14,
  },
  proofDisc: {
    width: 61,
    height: 61,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 31,
    backgroundColor: courtroomColors.teal,
  },
  proofDiscText: {
    color: courtroomColors.black,
    fontSize: 16,
    fontWeight: '900',
  },
  proofCopy: { flex: 1 },
  proofKicker: {
    color: courtroomColors.teal,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  proofLabel: {
    color: courtroomColors.text,
    fontSize: 17,
    lineHeight: 21,
    fontWeight: '900',
    marginTop: 3,
  },
  impactLine: {
    color: courtroomColors.muted,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
    marginTop: 5,
  },
  judgeRuling: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    borderRadius: 18,
    backgroundColor: '#111A2B',
    padding: 15,
    marginTop: 12,
  },
  judgeMark: {
    color: courtroomColors.teal,
    fontSize: 23,
    fontWeight: '900',
  },
  judgeCopy: { flex: 1 },
  judgeKicker: {
    color: courtroomColors.teal,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  judgeText: {
    color: courtroomColors.muted,
    fontSize: 10,
    lineHeight: 15,
    fontWeight: '700',
    marginTop: 4,
  },
});
