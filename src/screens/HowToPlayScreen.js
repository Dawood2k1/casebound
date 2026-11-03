/**
 * Module: src/screens/HowToPlayScreen.js
 *
 * Explains the Observe-to-Reconstruct loop and accessible interaction alternatives.
 * Instructions describe shared mechanics rather than one case solution.
 */
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '../components/Screen';
import { colors, radii, spacing } from '../theme';

const investigationSteps = Object.freeze([
  {
    number: '01',
    title: 'Observe',
    copy: 'Open a scene and inspect the details that look out of place.',
  },
  {
    number: '02',
    title: 'Test',
    copy: 'Manipulate, compare or examine raw evidence instead of accepting a ready-made answer.',
  },
  {
    number: '03',
    title: 'Connect',
    copy: 'Join observations on the evidence board to create your own conclusions.',
  },
  {
    number: '04',
    title: 'Challenge',
    copy: 'Target the exact phrase a witness cannot defend and present the relationship that breaks it.',
  },
  {
    number: '05',
    title: 'Reconstruct',
    copy: 'Put the decisive events in order and attach proof to the theory you built.',
  },
  {
    number: '06',
    title: 'Face the verdict',
    copy: 'A strong chain can expose the culprit; incomplete reasoning can still lead to a weaker or losing result.',
  },
]);

function InvestigationStep({ number, title, copy }) {
  return (
    <View style={styles.step}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{number}</Text>
      </View>
      <View style={styles.stepCopy}>
        <Text style={styles.stepTitle}>{title}</Text>
        <Text style={styles.stepDescription}>{copy}</Text>
      </View>
    </View>
  );
}

function ControlNote({ title, copy }) {
  return (
    <View style={styles.controlNote}>
      <Text style={styles.controlTitle}>{title}</Text>
      <Text style={styles.controlCopy}>{copy}</Text>
    </View>
  );
}

export function HowToPlayScreen() {
  return (
    <Screen eyebrow="Counsel briefing" title="How to play">
      <View style={styles.promiseCard}>
        <Text style={styles.promiseEyebrow}>NO LEGAL DEGREE REQUIRED</Text>
        <Text style={styles.promiseTitle}>Notice it. Understand it. Prove it.</Text>
        <Text style={styles.promiseCopy}>
          Casebound teaches each interaction when it first appears. Read the
          evidence itself—the game will not expect outside legal knowledge.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>THE INVESTIGATION LOOP</Text>
      <View style={styles.steps}>
        {investigationSteps.map((step) => (
          <InvestigationStep key={step.number} {...step} />
        ))}
      </View>

      <Text style={styles.sectionTitle}>YOUR CONTROLS</Text>
      <View style={styles.controlGrid}>
        <ControlNote
          title="Touch is the game"
          copy="Tap, compare, scrub and use explicit direction controls for every required action."
        />
        <ControlNote
          title="Feedback stays optional"
          copy="Animations, sound and haptics add impact, but never decide whether an answer works."
        />
        <ControlNote
          title="Pause anywhere"
          copy="Progress saves automatically, so leaving the app does not throw away your current case."
        />
        <ControlNote
          title="Explore without panic"
          copy="Relevant but incomplete arguments do not receive the same punishment as reckless accusations."
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  promiseCard: {
    borderWidth: 1,
    borderColor: '#725624',
    borderRadius: radii.lg,
    backgroundColor: colors.accentSoft,
    padding: spacing.lg,
    marginTop: -spacing.sm,
    marginBottom: spacing.xl,
  },
  promiseEyebrow: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.3,
  },
  promiseTitle: {
    color: colors.text,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '900',
    marginTop: spacing.xs,
  },
  promiseCopy: {
    color: '#D7DCE6',
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.sm,
  },
  sectionTitle: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
    marginBottom: spacing.md,
  },
  steps: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  step: {
    minHeight: 104,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    paddingVertical: spacing.md,
  },
  stepNumber: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 21,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: '#725624',
  },
  stepNumberText: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  stepCopy: {
    flex: 1,
  },
  stepTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
  },
  stepDescription: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  controlGrid: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  controlNote: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  controlTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  controlCopy: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
});
