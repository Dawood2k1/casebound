/**
 * Module: src/cloud/CloudVerdictStats.js
 *
 * Records one anonymous verdict and renders aggregate outcomes for the completed case.
 * A bounded timeout keeps an unavailable Supabase project from delaying the verdict screen.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing } from '../theme';
import { useCaseboundCloud } from './CaseboundCloud';

const categories = [
  { id: 'acquittal', label: 'Acquittal', color: colors.success },
  { id: 'mistrial', label: 'Rehearing', color: colors.accent },
  { id: 'conviction', label: 'Conviction', color: colors.danger },
];

const CLOUD_VERDICT_TIMEOUT_MS = 4500;

async function runCloudVerdictRequest(task) {
  let timeoutId;
  try {
    return await Promise.race([
      task(),
      new Promise((resolve) => {
        timeoutId = setTimeout(
          () => resolve(null),
          CLOUD_VERDICT_TIMEOUT_MS,
        );
      }),
    ]);
  } catch {
    return null;
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

export function CloudVerdictStats({ caseDefinition, outcome, progress }) {
  const {
    configured: cloudConfigured,
    getVerdictStatistics,
    recordVerdict,
  } = useCaseboundCloud();
  const caseId = caseDefinition.id;
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(cloudConfigured);
  const requestId = useRef(0);

  const fetchVerdictStatistics = useCallback(
    () => runCloudVerdictRequest(async () => {
      if (!cloudConfigured) return null;
      await recordVerdict({
        caseId,
        seed: progress.seed,
        outcomeId: outcome.id,
        outcomeCategory: outcome.category,
        completedAt: progress.completedAt,
      });
      return getVerdictStatistics(caseId);
    }),
    [
      caseId,
      cloudConfigured,
      getVerdictStatistics,
      recordVerdict,
      outcome.category,
      outcome.id,
      progress.completedAt,
      progress.seed,
    ],
  );

  const load = useCallback(async () => {
    if (!cloudConfigured) return;
    const currentRequest = ++requestId.current;
    setLoading(true);
    setStatistics(null);
    const result = await fetchVerdictStatistics();
    // Ignore responses belonging to a previous verdict, retry or unmounted card.
    if (currentRequest !== requestId.current) return;
    setStatistics(result);
    setLoading(false);
  }, [cloudConfigured, fetchVerdictStatistics]);

  useEffect(() => {
    load();
    return () => {
      requestId.current += 1;
    };
  }, [load]);

  if (!cloudConfigured) return null;

  return (
    <View style={styles.card}>
      <View style={styles.headingRow}>
        <View style={styles.headingCopy}>
          <Text style={styles.eyebrow}>ANONYMOUS VERDICT NETWORK</Text>
          <Text style={styles.title}>How other advocates finished</Text>
        </View>
        <View style={styles.privatePill}>
          <Text style={styles.privateText}>NO NAME</Text>
        </View>
      </View>

      {statistics ? (
        <>
          <Text style={styles.total}>
            {statistics.total} verdict{statistics.total === 1 ? '' : 's'}
            {' '}recorded for this case
          </Text>
          <View style={styles.bar}>
            {categories.map((category) => {
              const percentage = statistics.percentages[category.id];
              if (percentage <= 0) return null;
              return (
                <View
                  key={category.id}
                  style={[
                    styles.barPart,
                    {
                      backgroundColor: category.color,
                      flex: percentage,
                    },
                  ]}
                />
              );
            })}
          </View>
          <View style={styles.statRows}>
            {categories.map((category) => (
              <View key={category.id} style={styles.statRow}>
                <View
                  style={[
                    styles.legendDot,
                    { backgroundColor: category.color },
                  ]}
                />
                <Text style={styles.statLabel}>{category.label}</Text>
                <Text style={styles.statValue}>
                  {statistics.percentages[category.id]}%
                </Text>
              </View>
            ))}
          </View>
          <Text style={styles.privacyCopy}>
            Only the case and verdict category join these totals. Your seed,
            evidence path and device identity are not published.
          </Text>
        </>
      ) : (
        <>
          <Text accessibilityLiveRegion="polite" style={styles.waitingCopy}>
            Your result is safe on this device. Community totals load in the
            background when the anonymous cloud record is reachable.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: loading, busy: loading }}
            disabled={loading}
            onPress={() => { load(); }}
            style={({ pressed }) => [
              styles.retryButton,
              pressed && styles.retryPressed,
            ]}
          >
            <Text style={styles.retryText}>
              {loading
                ? 'CHECKING COMMUNITY RECORD'
                : 'RETRY COMMUNITY RECORD'}
            </Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: '#285D54',
    backgroundColor: '#0E1C1B',
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  // Web flex items otherwise keep their intrinsic text width and can push the
  // privacy pill through the card edge on phone-sized viewports.
  headingCopy: {
    flex: 1,
    minWidth: 0,
  },
  eyebrow: {
    color: colors.success,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '900',
    marginTop: 4,
  },
  privatePill: {
    alignSelf: 'flex-start',
    flexShrink: 0,
    borderWidth: 1,
    borderColor: '#3B756A',
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  privateText: {
    color: colors.success,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  total: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: spacing.lg,
  },
  bar: {
    height: 10,
    flexDirection: 'row',
    overflow: 'hidden',
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceRaised,
    marginTop: spacing.sm,
  },
  barPart: { height: '100%' },
  statRows: { gap: spacing.sm, marginTop: spacing.md },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  statLabel: { color: colors.textMuted, fontSize: 12, flex: 1 },
  statValue: { color: colors.text, fontSize: 13, fontWeight: '900' },
  privacyCopy: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: spacing.md,
  },
  waitingCopy: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.lg,
  },
  retryButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.success,
    borderRadius: radii.md,
    marginTop: spacing.md,
  },
  retryPressed: { opacity: 0.7 },
  retryText: {
    color: colors.success,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
});
