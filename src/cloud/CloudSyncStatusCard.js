/**
 * Module: src/cloud/CloudSyncStatusCard.js
 *
 * Presents cloud state in player language rather than exposing transport details.
 * The card never implies that local progress depends on the optional remote service.
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing } from '../theme';
import { useCaseboundCloud } from './CaseboundCloud';

const titleByStatus = Object.freeze({
  connecting: 'CONNECTING PRIVATE BACKUP',
  ready: 'LOCAL SAVE · CLOUD READY',
  queued: 'SAVED HERE · CLOUD RETRY QUEUED',
  syncing: 'SYNCING PRIVATE CASE FILE',
  synced: 'DEVICE + CLOUD IN SYNC',
});

export function CloudSyncStatusCard() {
  const cloud = useCaseboundCloud();
  if (!cloud.configured) return null;

  const queued = cloud.status === 'queued';
  const detail = queued
    ? cloud.pendingCount > 0
      ? `${cloud.pendingCount} update${cloud.pendingCount === 1 ? '' : 's'} safe on this device.`
      : 'No progress is at risk. The cloud connection will retry.'
    : cloud.status === 'ready'
      ? 'Progress saves here first. A private cloud copy begins with play.'
      : cloud.status === 'synced'
      ? 'Progress is local first, with a private anonymous cloud copy.'
      : 'Your local case remains playable while this finishes.';

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.card, queued && styles.cardQueued]}
    >
      <View style={styles.dot} />
      <View style={styles.copy}>
        <Text style={styles.title}>
          {titleByStatus[cloud.status] ?? 'LOCAL-FIRST CASE SAVE'}
        </Text>
        <Text style={styles.detail}>{detail}</Text>
      </View>
      {queued ? (
        <Pressable
          accessibilityRole="button"
          onPress={cloud.retry}
          style={({ pressed }) => [
            styles.retry,
            pressed && styles.retryPressed,
          ]}
        >
          <Text style={styles.retryText}>RETRY</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: '#285D54',
    backgroundColor: '#10201F',
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  cardQueued: {
    borderColor: '#76591F',
    backgroundColor: '#211B10',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  copy: { flex: 1 },
  title: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  detail: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  retry: {
    minHeight: 46,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
  },
  retryPressed: { opacity: 0.7 },
  retryText: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
});
