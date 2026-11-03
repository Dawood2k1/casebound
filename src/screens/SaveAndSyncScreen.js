/**
 * Module: src/screens/SaveAndSyncScreen.js
 *
 * Explains and displays local-first save, anonymous sync and privacy behaviour.
 * The player can inspect or retry cloud state without making connectivity mandatory.
 */
import { StyleSheet, Text, View } from 'react-native';

import { CloudSyncStatusCard } from '../cloud/CloudSyncStatusCard';
import { useCaseboundCloud } from '../cloud/CaseboundCloud';
import { Screen } from '../components/Screen';
import { colors, radii, spacing } from '../theme';

function SaveStage({ number, title, copy }) {
  return (
    <View style={styles.saveStage}>
      <Text style={styles.saveStageNumber}>{number}</Text>
      <View style={styles.saveStageCopy}>
        <Text style={styles.saveStageTitle}>{title}</Text>
        <Text style={styles.saveStageDescription}>{copy}</Text>
      </View>
    </View>
  );
}

export function SaveAndSyncScreen() {
  const cloud = useCaseboundCloud();

  return (
    <Screen eyebrow="Case continuity" title="Save & sync">
      <View style={styles.localCard}>
        <View style={styles.localStatusRow}>
          <View style={styles.localDot} />
          <Text style={styles.localStatus}>AUTOMATIC DEVICE SAVE</Text>
        </View>
        <Text style={styles.localTitle}>Your case saves before anything goes online.</Text>
        <Text style={styles.localCopy}>
          You can close Casebound, lose connection or continue on a journey.
          The current installation remains the first and fastest save location.
        </Text>
      </View>

      {cloud.configured ? (
        <CloudSyncStatusCard />
      ) : (
        <View style={styles.offlineCard}>
          <Text style={styles.offlineTitle}>DEVICE-ONLY RELEASE</Text>
          <Text style={styles.offlineCopy}>
            Cloud backup is not configured in this build. Every case still
            saves and resumes normally on this device.
          </Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>HOW THE SAVE CHAIN WORKS</Text>
      <View style={styles.saveChain}>
        <SaveStage
          number="1"
          title="Save here"
          copy="Every meaningful action is written to this device immediately."
        />
        <SaveStage
          number="2"
          title="Retry quietly"
          copy="If you are offline, only the newest progress waits safely in a local queue."
        />
        <SaveStage
          number="3"
          title="Keep a private copy"
          copy="A random anonymous identity owns the cloud snapshot; other players cannot read it."
        />
      </View>

      <View style={styles.limitCard}>
        <Text style={styles.limitEyebrow}>ACCOUNT-FREE BY DESIGN</Text>
        <Text style={styles.limitTitle}>Private backup, not a login account.</Text>
        <Text style={styles.limitCopy}>
          Casebound does not ask for your name, email or password. That keeps
          play immediate, but it also means progress cannot currently be opened
          on a different phone or recovered after all app data is erased.
        </Text>
      </View>

      <View style={styles.verdictCard}>
        <Text style={styles.verdictTitle}>ANONYMOUS VERDICT NETWORK</Text>
        <Text style={styles.verdictCopy}>
          Completed cases contribute only the case and verdict category to a
          shared total. Seeds, evidence choices and personal details are not
          included in the public percentages.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  localCard: {
    borderWidth: 1,
    borderColor: '#285D54',
    borderRadius: radii.lg,
    backgroundColor: '#10201F',
    padding: spacing.lg,
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
  },
  localStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  localDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  localStatus: {
    color: colors.success,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  localTitle: {
    color: colors.text,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
    marginTop: spacing.sm,
  },
  localCopy: {
    color: '#D4D9E4',
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.sm,
  },
  offlineCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  offlineTitle: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  offlineCopy: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.xs,
  },
  sectionTitle: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  saveChain: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  saveStage: {
    minHeight: 96,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    paddingVertical: spacing.md,
  },
  saveStageNumber: {
    color: colors.ink,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.accent,
    textAlign: 'center',
    textAlignVertical: 'center',
    lineHeight: 32,
    fontSize: 12,
    fontWeight: '900',
  },
  saveStageCopy: {
    flex: 1,
  },
  saveStageTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  saveStageDescription: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  limitCard: {
    borderWidth: 1,
    borderColor: '#725624',
    borderRadius: radii.lg,
    backgroundColor: colors.accentSoft,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  limitEyebrow: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  limitTitle: {
    color: colors.text,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '900',
    marginTop: spacing.xs,
  },
  limitCopy: {
    color: '#D4D9E4',
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.sm,
  },
  verdictCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  verdictTitle: {
    color: colors.info,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  verdictCopy: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.sm,
  },
});
