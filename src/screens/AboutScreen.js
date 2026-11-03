/**
 * Module: src/screens/AboutScreen.js
 *
 * Explains the product premise and accessibility commitments.
 * This screen contains no gameplay state and remains safe to open at any time.
 */
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '../components/Screen';
import { colors, radii, spacing } from '../theme';

function ProjectFact({ label, value }) {
  return (
    <View style={styles.factRow}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

export function AboutScreen() {
  return (
    <Screen eyebrow="Project file" title="About Casebound">
      <View style={styles.identityCard}>
        <Text style={styles.identityMark}>CB</Text>
        <View style={styles.identityCopy}>
          <Text style={styles.identityTitle}>CASEBOUND</Text>
          <Text style={styles.identitySubtitle}>Every story leaves a weak point.</Text>
        </View>
      </View>

      <Text style={styles.pitch}>
        Casebound is a mobile courtroom mystery in which you investigate raw
        evidence, build conclusions and use them to dismantle testimony. The
        verdict changes according to the case you can actually prove.
      </Text>

      <Text style={styles.sectionTitle}>DESIGN PROMISE</Text>
      <View style={styles.promiseGrid}>
        <View style={styles.promiseCard}>
          <Text style={styles.promiseTitle}>Player-made deductions</Text>
          <Text style={styles.promiseCopy}>
            Evidence should give you facts and tools—not simply announce the
            correct conclusion.
          </Text>
        </View>
        <View style={styles.promiseCard}>
          <Text style={styles.promiseTitle}>Mobile-first play</Text>
          <Text style={styles.promiseCopy}>
            Short instructions, large touch targets, automatic saving and
            optional sound and haptic feedback support quick sessions.
          </Text>
        </View>
        <View style={styles.promiseCard}>
          <Text style={styles.promiseTitle}>Cases with consequences</Text>
          <Text style={styles.promiseCopy}>
            A correct suspicion is not enough; the quality of the proof can
            still produce acquittal, rehearing or conviction.
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>PROJECT RECORD</Text>
      <View style={styles.recordCard}>
        <ProjectFact label="CREATED BY" value="Muhammad Dawood" />
        <ProjectFact label="PLATFORM" value="Expo · React Native" />
        <ProjectFact label="RELEASE" value="Two playable cases" />
        <ProjectFact label="STORAGE" value="Local-first · Supabase backup" />
        <ProjectFact label="VERSION" value="1.0 prototype" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: '#725624',
    borderRadius: radii.lg,
    backgroundColor: colors.accentSoft,
    padding: spacing.lg,
    marginTop: -spacing.sm,
  },
  identityMark: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.accent,
    color: colors.ink,
    textAlign: 'center',
    textAlignVertical: 'center',
    lineHeight: 58,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  identityCopy: {
    flex: 1,
  },
  identityTitle: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  identitySubtitle: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 3,
  },
  pitch: {
    color: colors.text,
    fontSize: 17,
    lineHeight: 26,
    fontWeight: '700',
    marginVertical: spacing.xl,
  },
  sectionTitle: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
    marginBottom: spacing.md,
  },
  promiseGrid: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  promiseCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  promiseTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  promiseCopy: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  recordCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  factRow: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    paddingVertical: spacing.sm,
  },
  factLabel: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  factValue: {
    flexShrink: 1,
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'right',
  },
});
