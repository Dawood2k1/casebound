/**
 * Module: src/cloud/cloudModel.js
 *
 * Contains pure transformations for the offline cloud outbox and verdict statistics.
 * Keeping these operations side-effect free makes retry and idempotency behaviour deterministic.
 */
export const CLOUD_OUTBOX_VERSION = 1;
export const MAX_VERDICT_RECEIPTS = 80;

export function createEmptyCloudOutbox() {
  return {
    version: CLOUD_OUTBOX_VERSION,
    progressByKey: {},
    verdictEvents: [],
    verdictReceipts: [],
  };
}

export function normalizeCloudOutbox(value) {
  if (!value || value.version !== CLOUD_OUTBOX_VERSION) {
    return createEmptyCloudOutbox();
  }

  return {
    version: CLOUD_OUTBOX_VERSION,
    progressByKey:
      value.progressByKey &&
      typeof value.progressByKey === 'object' &&
      !Array.isArray(value.progressByKey)
        ? value.progressByKey
        : {},
    verdictEvents: Array.isArray(value.verdictEvents)
      ? value.verdictEvents
      : [],
    verdictReceipts: Array.isArray(value.verdictReceipts)
      ? value.verdictReceipts.slice(-MAX_VERDICT_RECEIPTS)
      : [],
  };
}

export function parseCloudOutbox(raw) {
  if (!raw) return createEmptyCloudOutbox();
  try {
    return normalizeCloudOutbox(JSON.parse(raw));
  } catch {
    return createEmptyCloudOutbox();
  }
}

export function getProgressCloudKey(caseId, saveKey) {
  return `${caseId}::${saveKey}`;
}

export function queueProgressSnapshot(outbox, snapshot) {
  const normalized = normalizeCloudOutbox(outbox);
  const key = getProgressCloudKey(snapshot.caseId, snapshot.saveKey);
  const existing = normalized.progressByKey[key];

  if (
    existing &&
    Date.parse(existing.clientUpdatedAt) > Date.parse(snapshot.clientUpdatedAt)
  ) {
    return normalized;
  }

  return {
    ...normalized,
    progressByKey: {
      ...normalized.progressByKey,
      [key]: snapshot,
    },
  };
}

export function removeProgressSnapshot(outbox, caseId, saveKey) {
  const normalized = normalizeCloudOutbox(outbox);
  const key = getProgressCloudKey(caseId, saveKey);
  if (!normalized.progressByKey[key]) return normalized;

  const progressByKey = { ...normalized.progressByKey };
  delete progressByKey[key];
  return { ...normalized, progressByKey };
}

export function queueVerdictEvent(outbox, fingerprint, event) {
  const normalized = normalizeCloudOutbox(outbox);
  if (normalized.verdictReceipts.includes(fingerprint)) {
    return { outbox: normalized, queued: false };
  }

  return {
    queued: true,
    outbox: {
      ...normalized,
      verdictEvents: [...normalized.verdictEvents, event],
      verdictReceipts: [
        ...normalized.verdictReceipts,
        fingerprint,
      ].slice(-MAX_VERDICT_RECEIPTS),
    },
  };
}

export function removeVerdictEvent(outbox, eventId) {
  const normalized = normalizeCloudOutbox(outbox);
  return {
    ...normalized,
    verdictEvents: normalized.verdictEvents.filter(
      (event) => event.eventId !== eventId,
    ),
  };
}

export function getCloudPendingCount(outbox) {
  const normalized = normalizeCloudOutbox(outbox);
  return (
    Object.keys(normalized.progressByKey).length +
    normalized.verdictEvents.length
  );
}

export function getVerdictFingerprint({
  caseId,
  seed,
  outcomeId,
  completedAt,
}) {
  return `${caseId}:${seed}:${outcomeId}:${completedAt}`;
}

export function normalizeVerdictStatistics(value, caseId) {
  const row = Array.isArray(value) ? value[0] : value;
  const total = Number(row?.total ?? 0);
  const counts = {
    acquittal: Number(row?.acquittal ?? 0),
    mistrial: Number(row?.mistrial ?? 0),
    conviction: Number(row?.conviction ?? 0),
  };

  return {
    caseId,
    total: Number.isFinite(total) ? total : 0,
    counts,
    percentages: Object.fromEntries(
      Object.entries(counts).map(([category, count]) => [
        category,
        total > 0 ? Math.round((count / total) * 100) : 0,
      ]),
    ),
  };
}

